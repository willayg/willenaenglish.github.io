import {worlds,worldOne,letterOrder,getUnlocked,isWorldOneComplete,distractorsFor,shuffle} from './course.js?v=1';
import {mountDesigner,renderAvatar,defaultAvatar} from './designer.js?v=2';
import {mountRunner} from './runner.js?v=1';
import {mountSwim} from './swim.js?v=1';
import {PIGFISH_ART,BUNNY_FOX_ART} from '/students/free-talking-genius/character-art.js';
const $=id=>document.getElementById(id), screen=$('screen'), dialog=$('profile-dialog');
const storageKey='willena-phonics-genius:v1';
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const makeId=()=>globalThis.crypto?.randomUUID?.()||'p-'+Date.now()+'-'+Math.random().toString(36).slice(2);
const createProfile=name=>({id:makeId(),name,avatar:defaultAvatar(),learned:[],runner:false,swim:false});
function loadState(){
 try{
  const raw=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(raw?.profiles)&&raw.profiles.length){
   const profiles=raw.profiles.filter(p=>p&&typeof p.id==='string'&&typeof p.name==='string').map(p=>({id:p.id,name:p.name.slice(0,20)||'Player',avatar:p.avatar||defaultAvatar(),learned:[...new Set((Array.isArray(p.learned)?p.learned:[]).filter(l=>letterOrder.includes(l)))],runner:p.runner===true,swim:p.swim===true}));
   if(profiles.length)return {profiles,active:profiles.some(p=>p.id===raw.active)?raw.active:profiles[0].id,sound:raw.sound!==false};
  }
 }catch{}
 const p=createProfile('Player 1');return {profiles:[p],active:p.id,sound:true};
}
let state=loadState(), mode='adventure', activeScreen='home', cleanup=()=>{}, screenGeneration=0;
const profile=()=>state.profiles.find(p=>p.id===state.active)||state.profiles[0];
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{$('live').textContent='Saving is unavailable in this browser.'}}
save();
function updateToolbar(){$('profile-name').textContent=profile().name;$('profile-avatar').innerHTML=renderAvatar(profile().avatar);$('sound').textContent=state.sound?'🔊':'🔇';$('sound').setAttribute('aria-label',state.sound?'Turn sound off':'Turn sound on')}
let audio=new Audio(), finishAudio=null;
audio.preload='none';
function cancelAudio(){
 if(finishAudio)finishAudio();
 audio.pause();audio.removeAttribute('src');
 if('speechSynthesis' in window)window.speechSynthesis.cancel();
}
async function clip(url){
 if(!state.sound)return;
 cancelAudio();
 return new Promise(resolve=>{
  let settled=false;let timer;
  const done=()=>{if(settled)return;settled=true;clearTimeout(timer);audio.onended=null;audio.onerror=null;if(finishAudio===done)finishAudio=null;resolve();};
  finishAudio=done;audio.src=url;audio.onended=done;audio.onerror=done;timer=setTimeout(done,10000);
  audio.play().catch(done);
 });
}
// Native browser narration is just for UI directions. All letter sounds/names
// and example words use the existing R2 recordings; never substitute browser
// speech for a phoneme (it might pronounce a letter name instead).
async function say(text){
 if(!state.sound||!('speechSynthesis' in window))return;
 cancelAudio();
 return new Promise(resolve=>{
  let settled=false,timer;
  const done=()=>{if(settled)return;settled=true;clearTimeout(timer);if(finishAudio===done)finishAudio=null;resolve();};
  const utt=new SpeechSynthesisUtterance(text);utt.lang='en-US';utt.rate=.8;utt.pitch=1.12;utt.onend=done;utt.onerror=done;finishAudio=done;timer=setTimeout(done,Math.max(2400,text.length*145));speechSynthesis.speak(utt);
 });
}
function play(letter){return worldOne[letter]?clip(worldOne[letter].sound):Promise.resolve()}
function speakForScreen(text){const n=screenGeneration;return say(text).then(()=>n===screenGeneration)}
async function hear(letter){const n=screenGeneration;await play(letter);return n===screenGeneration}
function show(name,className=''){
 screenGeneration++;try{cleanup()}catch{}cleanup=()=>{};cancelAudio();activeScreen=name;screen.className=className;screen.replaceChildren();window.scrollTo(0,0);return screenGeneration;
}
function profileDialog(){renderProfiles();if(!dialog.open)dialog.showModal()}
function renderProfiles(){
 $('profile-list').replaceChildren(...state.profiles.map(p=>{
  const b=document.createElement('button');b.type='button';b.className='profile-row'+(p.id===state.active?' selected':'');
  b.innerHTML=renderAvatar(p.avatar)+'<span>'+escape(p.name)+'</span><span style="margin-left:auto">'+p.learned.length+'/4</span>';
  b.onclick=()=>{state.active=p.id;mode='adventure';save();updateToolbar();dialog.close();home()};return b;
 }));
}
$('profile').onclick=profileDialog;$('close-profiles').onclick=()=>dialog.close();$('home').onclick=()=>home();
$('new-profile-form').onsubmit=e=>{e.preventDefault();let name=$('new-name').value.trim().slice(0,20);if(!name)return;let p=createProfile(name);state.profiles.push(p);state.active=p.id;mode='adventure';save();$('new-name').value='';dialog.close();updateToolbar();home();void say('Welcome! Let’s make your character.')};
$('sound').onclick=()=>{state.sound=!state.sound;save();updateToolbar();if(!state.sound)cancelAudio();else void say('Sound on')};
function home(){
 show('home');updateToolbar();
 const p=profile(), adventure=mode==='adventure', unlocked=getUnlocked(p), learned=letterOrder.filter(l=>p.learned.includes(l)), all=learned.length===4, done=isWorldOneComplete(p);
 const lessons=letterOrder.map(l=>{
  const enabled=adventure?unlocked.includes(l):p.learned.includes(l),complete=p.learned.includes(l),example=worldOne[l].examples[0];
  return '<button class="letter-card" data-letter="'+l+'" '+(enabled?'':'disabled')+' aria-label="Learn '+l.toUpperCase()+'">'+(complete?'<span class="complete-badge">★</span>':'')+'<span class="letter-pair">'+l.toUpperCase()+l+'</span><span class="example-icon">'+example.icon+'</span><span class="little-status">'+(enabled?(complete?'Play again':'Learn'):'🔒')+'</span></button>';
 }).join('');
 const activityEnabled=adventure?all:learned.length>0;
 screen.innerHTML='<section class="hero"><div class="hero-copy"><span class="eyebrow">'+(done?'★ World complete':'WORLD 1 · GARDEN')+'</span><h1>Bunny Fox’s<br>Garden</h1><p>Listen, learn and play!</p></div><img class="hero-mascot" src="./bunny-fox.png" alt="Bunny Fox"></section>'+
  '<div class="mode-switch" role="group" aria-label="Play mode"><button id="adventure" class="'+(adventure?'active':'')+'" aria-pressed="'+adventure+'">🌱 Adventure</button><button id="freeplay" class="'+(!adventure?'active':'')+'" aria-pressed="'+!adventure+'">🎈 Free play</button></div>'+
  '<section class="home-section"><div class="section-header"><h2>🔤 Learn the letters</h2><div class="progress-pills">'+letterOrder.map(l=>'<span class="'+(p.learned.includes(l)?'earned':'')+'">'+l.toUpperCase()+'</span>').join('')+'</div></div><div class="lesson-grid">'+lessons+'</div></section>'+
  '<section class="home-section"><div class="section-header"><h2>🎮 Time to play</h2></div><div class="activity-grid">'+
  '<button class="activity-card runner" id="runner" '+(activityEnabled?'':'disabled')+'><span class="card-icon">🏃</span><span class="card-state">'+(p.runner?'★':activityEnabled?'▶':'🔒')+'</span><img src="./bunny-fox.png" alt=""><div class="act-text"><h3>Letter Runner</h3><p>Jump to sounds</p></div></button>'+
  '<button class="activity-card swim" id="swim" '+(activityEnabled?'':'disabled')+'><span class="card-icon">🌊</span><span class="card-state">'+(p.swim?'★':activityEnabled?'▶':'🔒')+'</span><span class="activity-avatar" aria-hidden="true">'+PIGFISH_ART+'</span><div class="act-text"><h3>Pigfish Hunt</h3><p>Swim to sounds</p></div></button>'+
  '<button class="activity-card designer" id="designer"><span class="card-icon">🎨</span><span class="card-state">▶</span><span class="activity-avatar" aria-hidden="true">'+renderAvatar(p.avatar)+'</span><div class="act-text"><h3>Me Designer</h3><p>Make your character</p></div></button></div></section>'+
  '<section class="home-section"><div class="section-header"><h2>🌍 Our worlds</h2></div><div class="world-list">'+worlds.map((w,i)=>'<div class="world-card '+(i===0?'active':'locked')+'"><span class="world-icon">'+w.icon+'</span><div><strong>'+escape(w.name)+'</strong><span>'+w.letters.map(l=>l.toUpperCase()).join(' · ')+(i?' · 🔒 Coming next':done?' · Complete':'')+'</span></div></div>').join('')+'</div></section>';
 $('adventure').onclick=()=>{mode='adventure';home()};$('freeplay').onclick=()=>{mode='free';home();if(!learned.length)void say('Learn your first letter in Adventure first.')};
 screen.querySelectorAll('[data-letter]:not(:disabled)').forEach(b=>b.onclick=()=>openLesson(b.dataset.letter));
 $('runner').onclick=()=>openGame('runner');$('swim').onclick=()=>openGame('swim');$('designer').onclick=()=>openDesigner();
 if(!adventure&&!learned.length){const n=document.createElement('p');n.style.cssText='text-align:center;margin:10px;font-weight:700;color:#438c84';n.textContent='Learn your first letter in Adventure!';screen.querySelector('.lesson-grid').after(n)}
}
function openDesigner(){
 const generation=show('designer','studio');
 cleanup=mountDesigner(screen,{profile:profile(),saveAvatar(settings){if(generation!==screenGeneration)return;profile().avatar=settings;save();updateToolbar()},back:home})||(()=>{});
 void say('Make your very own character.');
}
function openLesson(letter){
 if(!worldOne[letter])return;const generation=show('lesson');
 const l=worldOne[letter],upper=letter.toUpperCase();
 screen.innerHTML='<div class="lesson-screen"><div class="lesson-top"><button class="secondary-button" id="lesson-home">⌂ Garden</button><h2>Letter '+upper+' <span style="color:#e16d9e">'+letter+'</span></h2><span></span></div>'+
 '<div class="lesson-hero"><div class="letter-pair">'+upper+' '+letter+'</div><div style="width:100%;height:100%;display:grid;place-items:center">'+BUNNY_FOX_ART+'</div></div>'+
 '<div class="lesson-actions"><button id="name-audio" class="secondary-button">🔊 Letter name</button><button id="sound-audio" class="big-button">🔊 Letter sound</button></div>'+
 '<h2>Listen to the words</h2><div class="example-grid">'+l.examples.map((ex,i)=>'<button class="example-card" data-example="'+i+'"><span aria-hidden="true">'+ex.icon+'</span><span><span class="highlight">'+escape(ex.word[0])+'</span>'+escape(ex.word.slice(1))+' 🔊</span></button>').join('')+'</div>'+
 '<button id="listen-start" class="big-button lesson-start">▶ Let’s play!</button></div>';
 const svg=screen.querySelector('.lesson-hero svg');if(svg){svg.style.width='100%';svg.style.maxHeight='185px'}
 $('lesson-home').onclick=home;$('name-audio').onclick=()=>clip(l.name);$('sound-audio').onclick=()=>play(letter);
 screen.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>clip(l.examples[Number(b.dataset.example)].audio));
 $('listen-start').onclick=()=>lessonQuiz(letter);
 // Voice prompts only after a user opens a lesson.
 void(async()=>{await say('This is the letter '+upper+'. Listen to its sound.');if(generation===screenGeneration)await play(letter)})();
}
function lessonQuiz(letter){
 const generation=show('quiz'),p=profile(),l=worldOne[letter],upper=letter.toUpperCase();
 const qs=[{prompt:'Listen and find the letter!',upper:true},{prompt:'Find the little letter!',upper:false},{prompt:'Listen one more time!',upper:Math.random()<.5}];
 let i=0,locked=false,timer=null;cleanup=()=>clearTimeout(timer);
 const draw=()=>{
  if(generation!==screenGeneration)return;
  if(i>=qs.length){finishLesson(letter);return}
  locked=false;let q=qs[i],choices=distractorsFor(letter,p.learned);
  screen.innerHTML='<div class="lesson-screen"><div class="lesson-top"><button id="quiz-back" class="secondary-button">← Lesson</button><div class="progress-pills">'+qs.map((_,n)=>'<span class="'+(n<i?'earned':'')+'">'+(n<i?'★':n+1)+'</span>').join('')+'</div></div>'+
  '<div class="quiz"><div class="question-title">'+q.prompt+'</div><button class="sound-big" id="quiz-hear" aria-label="Hear letter sound">🔊</button><div class="orb-grid">'+choices.map(c=>'<button class="pg-orb" data-answer="'+c+'" aria-label="Choose '+(q.upper?c.toUpperCase():c)+'">'+(q.upper?c.toUpperCase():c)+'</button>').join('')+'</div><p class="quiz-msg" id="quiz-msg">Tap a letter orb</p></div></div>';
  $('quiz-back').onclick=()=>openLesson(letter);$('quiz-hear').onclick=()=>play(letter);
  screen.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
   if(locked)return;
   if(b.dataset.answer!==letter){b.classList.remove('retry');void b.offsetWidth;b.classList.add('retry');$('quiz-msg').textContent='Try another one!';$('live').textContent='Try another letter.';void play(letter);return}
   locked=true;b.classList.add('correct');$('quiz-msg').textContent='Great job! ★';$('live').textContent='Correct!';
   screen.querySelectorAll('[data-answer]').forEach(a=>a.disabled=true);
   void say('Great job!');timer=setTimeout(()=>{if(generation===screenGeneration){i++;draw()}},850)
  });
  void(async()=>{await say(q.prompt);if(generation===screenGeneration&&!locked)await play(letter)})();
 };draw()
}
function finishLesson(letter){
 let p=profile();if(!p.learned.includes(letter)){p.learned.push(letter);save()}
 show('lesson-finished');const next=letterOrder.find(l=>!p.learned.includes(l));let complete=p.learned.length===4;
 screen.innerHTML='<div class="lesson-screen"><div class="lesson-success"><div class="stars">★★★</div><img src="./bunny-fox.png" alt=""><h1>Great job!</h1><h2>You learned '+letter.toUpperCase()+letter+'!</h2><div class="progress-pills">'+letterOrder.map(l=>'<span class="'+(p.learned.includes(l)?'earned':'')+'">'+l.toUpperCase()+'</span>').join('')+'</div><div class="success-actions">'+(next&&mode==='adventure'?'<button id="next-letter" class="big-button">Next '+next.toUpperCase()+' ▶</button>':'')+'<button id="garden-back" class="'+(complete?'big-button':'secondary-button')+'">⌂ Garden</button></div></div></div>';
 if($('next-letter'))$('next-letter').onclick=()=>openLesson(next);$('garden-back').onclick=home;void say(complete?'Amazing! All four letters. Let’s play!':'Great job! You learned the letter '+letter.toUpperCase()+'.')
}
function openGame(which){
 const p=profile(),free=mode==='free',letters=free?letterOrder.filter(l=>p.learned.includes(l)):letterOrder.slice();
 if(!letters.length||(!free&&!letterOrder.every(l=>p.learned.includes(l))))return;
 const generation=show(which,'game-screen');
 const ctx={letters,profile:p,renderAvatar,play,say,freePlay:free,complete(){if(generation!==screenGeneration)return;if(!free){p[which]=true;save()}gameFinished(which,free)}};
 cleanup=(which==='runner'?mountRunner:mountSwim)(screen,ctx)||(()=>{});
}
function gameFinished(which,free){
 show('game-finished');const p=profile(),done=isWorldOneComplete(p);
 screen.innerHTML='<div class="lesson-screen"><div class="lesson-success"><div class="stars">★★★</div>'+(which==='runner'?'<img src="./bunny-fox.png" alt="">':'<div style="width:45%;max-width:200px">'+PIGFISH_ART+'</div>')+'<h1>'+ (done&&!free?'World 1 complete!':'Fantastic!')+'</h1><p>'+ (free?'Keep practising your sounds.':done?'You finished Bunny Fox’s Garden! Pigfish Bay is coming next.':'You collected all the sounds.')+'</p><div class="success-actions"><button id="game-home" class="big-button">⌂ Garden</button><button id="game-again" class="secondary-button">↻ Play again</button></div></div></div>';
 $('game-home').onclick=home;$('game-again').onclick=()=>openGame(which);void say(done&&!free?'Fantastic! You finished Bunny Fox’s Garden!':'Fantastic! You collected all the sounds.')
}
updateToolbar();home();
