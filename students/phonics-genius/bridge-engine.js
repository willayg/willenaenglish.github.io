// Reusable bridge controller. Course data defines the grapheme, word,
// distractors and sound, while bridge animation/progress is independent.
import {bridgeCourse as course,validateCourse,makeOrbs,chooseOrb,restoreProgress,progressRecord} from './bridge-course.js?v=1';
import {mountRunner,jump} from './runner.js?v=3';
import {registeredWordAudio as wordAudio} from './voices.js?v=bridge-words1';
import {sounds} from './phonics.js?v=bridge-words1';
import {speak,warm,silence,setSound,chime} from './audio.js?v=3';
import {createBunnyAudio} from '../bunny-fox/audio.js?v=clockwork-mix-20261220';
import {icon} from './icons.js?v=3';

validateCourse(course);
for(const r of course.rounds)if(!wordAudio(r.word)||!sounds[r.sound]?.audio)throw Error('Missing verified bridge audio: '+r.id);
const $=id=>document.getElementById(id),scene=$('bridge-scene'),bank=$('bridge-orbs'),actor=$('bridge-actor'),deck=$('bridge-deck');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const runner=mountRunner(actor,''),effects=createBunnyAudio();
const intro='https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-bridge-intro--82762270016bf2f58d790522edc66cdb23317e353645cb26b89828d0f1954945.mp3';
const victory='https://get-audio-urls.willena.workers.dev/audio/bunny-fox-victory-1--d4b30e5af398bd4e5952b57d09f05a320a6b74d64a6bbad9ab83058eeffb2722.mp3';
const total=course.rounds.length,startX=.20,endX=.80,walkY=.74;
let profile='guest';try{profile=JSON.parse(localStorage.getItem('willena-phonics-genius:v1')||'{}')?.active||'guest'}catch{}
const preview=new URLSearchParams(location.search).get('qa')==='1';
const storage='willena-phonics-bridge:v1:'+profile+':'+course.id+(preview?':qa':'');
let record;try{record=JSON.parse(localStorage.getItem(storage)||'null')}catch{}
let index=restoreProgress(course,record),picked=[],orbs=[],positions={},mode='cover',busy=false,muted=false,turn=0,wrong=0,hintTimer=0,exploreBusy=false;
const tip=i=>startX+(endX-startX)*i/total,socket=i=>(tip(i)+tip(i+1))/2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),sleep=ms=>new Promise(r=>setTimeout(r,reduced?Math.min(ms,60):ms));
let at={x:index?tip(index):.14,y:walkY},tween=null,raf=0,poseSince=0,pose='idle',face=1,closed=false;
function save(){try{localStorage.setItem(storage,JSON.stringify(progressRecord(course,index)))}catch{}}
function placeActor(){actor.style.left=at.x*100+'%';actor.style.top=at.y*100+'%';actor.style.setProperty('--face',String(face))}
function frame(now){
 if(closed)return;
 if(tween){const p=clamp((now-tween.start)/tween.duration,0,1),a=tween.from,b=tween.to;
  at=tween.pose==='jump'?jump(a,b,p):{x:a.x+(b.x-a.x)*p,y:a.y+(b.y-a.y)*p-.008*Math.abs(Math.sin(p*4*Math.PI))};
  if(p>=1){at={...b};const done=tween.resolve;tween=null;pose='idle';poseSince=now;done()}
 }
 placeActor();runner.frame(pose,(now-poseSince)/1000,tween&&pose==='jump'?clamp((now-tween.start)/tween.duration,0,1):undefined);
 raf=requestAnimationFrame(frame)
}
raf=requestAnimationFrame(frame);
function move(to,kind='jump',ms=550){
 if(closed)return Promise.resolve();
 if(tween){tween.resolve();tween=null}
 const from={...at};if(Math.abs(to.x-from.x)>.01)face=to.x>from.x?1:-1;
 pose=kind;poseSince=performance.now();return new Promise(resolve=>{tween={from,to:{...to},pose:kind,start:poseSince,duration:reduced?55:ms,resolve}})
}
function cue(name){if(!muted){if(effects.muted)chime(name==='spell-word'?'complete':'star');else effects.play(name)}}
function meter(){
 const m=$('bridge-meter');m.setAttribute('aria-valuenow',String(index));m.setAttribute('aria-valuemax',String(total));
 m.innerHTML=course.rounds.map((_,k)=>`<i class="${k<index?'lit':k===index?'current':''}" aria-hidden="true"></i>`).join('');
 document.documentElement.style.setProperty('--bridge-progress',String(index/total));document.body.dataset.bridgeComplete=String(index===total)
}
// A bridge socket always occupies the same physical position; after
// activation it stays there and becomes a walkable segment. No floating
// platforms or camera tricks are needed to manufacture progress.
const panelArt=(round,i)=>`<svg viewBox="0 0 100 72" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5H100V16H0Z" fill="#eef0bd"/><path fill-rule="evenodd" d="M0 16H100V58H0Z M18 58V43C18 20 82 20 82 43V58Z" fill="${i%2?'#85a59a':'#77998e'}"/><path d="M0 16H100V24H0Z" fill="#b6c5a2"/><path d="M0 24H13V58H0Z M87 24H100V58H87Z" fill="#577c7d"/><path d="M0 5H100" stroke="#fff1c5" stroke-width="2.5"/><path d="M18 49V43C18 20 82 20 82 43V49" fill="none" stroke="#bbd3b8" stroke-width="1.4"/><circle cx="50" cy="22" r="4.3" fill="${['#f6cf92','#f9dfab','#b0e6cb','#aee1d8','#f0bcd2','#efc4b1'][i%6]}"/><path d="M0 56H13M87 56H100" stroke="#9db9a9" stroke-width="2"/><g fill="#99bf88"><path d="M9 5q-5-7 1-10q6 4 1 10Z M89 5q2-9 7-9q2 7-5 9Z"/></g></svg>`;
deck.style.setProperty('--segments',String(total));
deck.innerHTML=course.rounds.map((r,i)=>`<button type="button" class="bridge-segment ${i<index?'built':''}" data-index="${i}" aria-label="Bridge section ${i+1}, ${r.word}" tabindex="-1" disabled>${panelArt(r,i)}</button>`).join('');
const panels=[...deck.children];
function built(i,fresh=false){panels[i].classList.add('built');if(fresh)panels[i].classList.add('fresh')}
function syncPanels(){panels.forEach((p,i)=>{p.classList.toggle('built',i<index);p.classList.remove('fresh');p.disabled=true;p.tabIndex=-1});deck.classList.remove('explore')}
meter();placeActor();
const emblem=(won=false)=>`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="bh"><stop stop-color="#f9ebbd" stop-opacity=".7"/><stop offset="1" stop-color="#f9ebbd" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="98" fill="url(#bh)"/><circle cx="100" cy="100" r="67" fill="#698e91" stroke="#f4dfaf" stroke-width="1.9"/><path d="M37 129l25-10 15 14-9 22-24-10ZM163 129l-25-10-15 14 9 22 24-10Z" fill="#4b7080"/><path d="M34 126l27-8 17 12-12 6-27-3ZM166 126l-27-8-17 12 12 6 27-3Z" fill="#b9cf9f"/><path d="M62 132H138V140H62Z" fill="${won?'#f3daa4':'#95b9af'}"/><path d="M64 140l8 14h11l4 11h26l4-11h11l8-14Z" fill="#789d94"/><path d="M64 132h72" stroke="#fff1c6" stroke-width="2"/><g fill="#e3f3c0">${Array.from({length:24},(_,i)=>{const a=i*2.4,r=76+i%3*7,x=100+Math.cos(a)*r,y=100+Math.sin(a)*r;return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i%4===0?3.7:2.5}" fill="${['#fad6a4','#a6e4ca','#e7afd2','#b6e3ec'][i%4]}"/>`}).join('')}</g></svg><img src="bunny-fox.png" alt="">`;
function card(kind,title,sub,art,actions){
 const c=$('bridge-card');c.className='bridge-card bridge-'+kind;
 $('card-title').textContent=title;$('card-subtitle').textContent=sub||'';$('card-subtitle').hidden=!sub;
 $('bridge-card-art').innerHTML=art;$('bridge-card-actions').replaceChildren();
 for(const a of actions){const b=document.createElement('button');b.type='button';b.className=a.secondary?'secondary':'';b.innerHTML=(a.icon?icon(a.icon):'')+'<span>'+a.text+'</span>';b.onclick=a.fn;$('bridge-card-actions').append(b)}
 $('bridge-overlay').hidden=false
}
function closeCard(){$('bridge-overlay').hidden=true}
function status(text){$('bridge-status').textContent=text}
function reset(){turn++;clearTimeout(hintTimer);silence();index=0;picked=[];orbs=[];bank.replaceChildren();$('bridge-dock').hidden=true;busy=false;wrong=0;at={x:.14,y:walkY};placeActor();syncPanels();meter();save();showMission()}
function start(){
 if(mode!=='cover')return;effects.unlock();setSound(!muted);
 warm(course.rounds.flatMap(r=>[wordAudio(r.word),sounds[r.sound].audio]));warm([intro,victory]);
 if(index>=total){showVictory(false);return}
 $('bridge-hud').hidden=false;
 if(index===0){
  mode='intro';closeCard();
  // First visit: a short, skippable voice-guided explanation, then a real
  // mission word. No additional interface or lengthy instructions.
  card('intro','Twin Vowel Islands','Find the two letters. Build the bridge.',emblem(false),[{text:'Skip',secondary:true,fn:()=>{if(mode==='intro'){silence();showMission()}}}]);
  const t=++turn;speak([intro]).then(()=>{if(mode==='intro'&&turn===t)showMission()})
 }else showMission()
}
function welcome(){
 mode='cover';$('bridge-hud').hidden=true;syncPanels();meter();
 card('intro',course.title,index>=total?'Bridge complete':index?'Continue your bridge':course.subtitle,emblem(index>=total),[{text:index&&index<total?'Continue':index>=total?'View bridge':'Play',icon:'play',fn:start}])
}
function showMission(){
 if(index>=total){showVictory(false);return}
 mode='mission';busy=false;turn++;clearTimeout(hintTimer);picked=[];wrong=0;bank.replaceChildren();$('bridge-dock').hidden=true;$('bridge-hud').hidden=false;setSlots();
 const r=course.rounds[index],t=turn;
 const art=`<span class="mission-label">WORD ${index+1} / ${total}</span><button class="bridge-word-reveal" type="button" aria-label="Hear ${r.word}">${r.before}<span class="team">${r.team.join('')}</span>${r.after}</button>`;
 card('mission','Listen','Find the two letters',art,[{text:'Go',icon:'play',fn:()=>{if(mode==='mission'&&turn===t){silence();beginRound()}}}]);
 $('bridge-card-art').querySelector('button').onclick=()=>{if(mode==='mission')void speak([wordAudio(r.word)])};
 void speak([wordAudio(r.word)])
}
function setSlots(){
 const hud=$('bridge-word');hud.replaceChildren();const r=course.rounds[Math.min(index,total-1)];
 const part=(t,cls)=>{const b=document.createElement('span');b.className=cls;b.textContent=t;return b};
 if(r.before)hud.append(part(r.before,'part'));
 for(let i=0;i<r.team.length;i++)hud.append(part(i<picked.length?r.team[i]:'','slot'+(i<picked.length?' fill':'')));
 if(r.after)hud.append(part(r.after,'part'))
}
// Four orbs are deliberately spaced across the visible sky. Six or fewer
// are supported for later grapheme types, without changing game logic.
function orbPoints(n){
 const xs=n===4?[.18,.39,.61,.82]:Array.from({length:n},(_,i)=>.15+.70*i/(Math.max(1,n-1)));
 return xs.map((x,i)=>({x,y:n===4?[.39,.47,.35,.46][i]:.35+(i%2)*.11}))
}
function dockPoint(){return {x:clamp(tip(index),.22,.78),y:.61}}
function drawDock(joined=false){
 const d=$('bridge-dock'),el=$('dock-letters'),r=course.rounds[index];d.hidden=false;d.style.setProperty('--dock-x',(dockPoint().x*100)+'%');el.replaceChildren();
 if(joined){const b=document.createElement('div');b.className='dock-orb joined';b.textContent=r.team.join('');el.append(b);return b}
 for(let i=0;i<r.team.length;i++){const b=document.createElement('div');b.className='dock-orb'+(i<picked.length?'':' empty');b.textContent=i<picked.length?r.team[i]:'·';el.append(b)}return el
}
function hint(){
 if(mode!=='hunt'||busy)return;
 const q=course.rounds[index],letter=q.team[picked.length];
 for(const b of bank.children)b.classList.toggle('hint',!b.disabled&&b.dataset.letter===letter)
}
function replay(){if(mode==='hunt'&&!busy)void speak([wordAudio(course.rounds[index].word)])}
$('bridge-hear').onclick=()=>{if(mode==='hunt'){replay();clearTimeout(hintTimer);hintTimer=setTimeout(hint,6500)}else if(mode==='explore')void speak([wordAudio(course.rounds[Math.min(total-1,Math.max(0,Math.floor((at.x-startX)/(endX-startX)*total)))].word)])};
function beginRound(){
 if(mode!=='mission')return;closeCard();mode='hunt';busy=false;picked=[];wrong=0;const current=++turn;
 const r=course.rounds[index];orbs=makeOrbs(r);positions={};const points=orbPoints(orbs.length);bank.replaceChildren();
 orbs.forEach((o,i)=>{
  const pt=points[i],b=document.createElement('button');positions[o.id]=pt;
  b.type='button';b.className='bridge-orb';b.textContent=o.letter;b.dataset.letter=o.letter;b.style.setProperty('--px',pt.x*100+'%');b.style.setProperty('--py',pt.y*100+'%');b.setAttribute('aria-label','Collect '+o.letter);
  b.onclick=()=>choose(o.id,b,current);bank.append(b)
 });
 setSlots();$('bridge-dock').hidden=true;status('Find the letters for '+r.word);clearTimeout(hintTimer);hintTimer=setTimeout(hint,11000)
}
function fxFly(letter,from,to){
 const f=document.createElement('div');f.className='fly';f.textContent=letter;f.style.left=from.x*100+'%';f.style.top=from.y*100+'%';$('bridge-fx').append(f);
 const w=scene.clientWidth,h=scene.clientHeight;
 if(reduced){f.remove();return Promise.resolve()}
 const a=f.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${(to.x-from.x)*w}px),calc(-50% + ${(to.y-from.y)*h}px)) scale(.72)`,opacity:.75}],{duration:490,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards'});
 return a.finished.catch(()=>{}).then(()=>f.remove())
}
function burst(pt){
 const e=document.createElement('div');e.className='bridge-resonance';e.style.left=pt.x*100+'%';e.style.top=pt.y*100+'%';$('bridge-fx').append(e);setTimeout(()=>e.remove(),900)
}
async function choose(id,b,capturedTurn){
 if(capturedTurn!==turn||mode!=='hunt'||busy||b.disabled)return;
 const r=course.rounds[index],result=chooseOrb(r,orbs,picked,id);
 for(const btn of bank.children)btn.classList.remove('hint');
 if(!result.ok){
  busy=true;b.classList.remove('wrong');void b.offsetWidth;b.classList.add('wrong');status('Try another letter');wrong++;
  if(!muted)chime('wrong');try{if(!reduced)navigator.vibrate?.(45)}catch{}
  await sleep(400);b.classList.remove('wrong');busy=false;
  void speak([wordAudio(r.word)]);if(wrong>=2)hint();return
 }
 busy=true;clearTimeout(hintTimer);silence();b.disabled=true;
 const p=positions[id];await move({x:p.x,y:p.y+(b.clientHeight*.43)/scene.clientHeight},'jump',570);
 if(mode!=='hunt'||capturedTurn!==turn)return;
 b.classList.add('collected');picked=result.picked;cue('spell-note');setSlots();
 drawDock();await fxFly(b.dataset.letter,p,dockPoint());
 if(result.complete){await merge();return}
 busy=false;status('Find the next letter');hintTimer=setTimeout(hint,9500)
}
async function merge(){
 mode='merge';busy=true;clearTimeout(hintTimer);bank.replaceChildren();
 const r=course.rounds[index],pt=dockPoint();
 const merged=drawDock(true);burst(pt);cue('spell-note');
 status(r.team.join('')+' makes one sound');
 // One audible grapheme, never two independent vowel pronunciations.
 await Promise.all([speak([{src:sounds[r.sound].audio,el:merged},wordAudio(r.word)]),move({x:tip(index),y:walkY},'jump',600)]);
 await sleep(200);await fxFly(r.team.join(''),pt,{x:socket(index),y:walkY});
 $('bridge-dock').hidden=true;built(index,true);burst({x:socket(index),y:walkY});cue('spell-word');
 await sleep(390);
 // Only after the segment is physically built is it used and checkpointed.
 await move({x:tip(index+1),y:walkY},'run',500);index++;save();meter();
 if(index>=total){await move({x:.88,y:walkY},'run',500);showVictory(true)}
 else showMission()
}
function showVictory(playAudio){
 mode='victory';busy=false;index=total;save();meter();$('bridge-hud').hidden=true;bank.replaceChildren();$('bridge-dock').hidden=true;
 panels.forEach((_,i)=>built(i));
 card('victory','Bridge alive!','',emblem(true),[{text:'Explore',icon:'map',secondary:true,fn:explore},{text:'Play again',icon:'again',fn:reset}]);if(playAudio)void speak([victory])
}
function explore(){
 mode='explore';closeCard();silence();$('bridge-hud').hidden=false;
 $('bridge-word').textContent='Explore';deck.classList.add('explore');panels.forEach(p=>{p.disabled=false;p.tabIndex=0});
 const active=++turn;
 panels.forEach((p,i)=>p.onclick=async()=>{
  if(mode!=='explore'||exploreBusy||active!==turn)return;exploreBusy=true;const r=course.rounds[i];
  $('bridge-word').textContent=r.word;void speak([wordAudio(r.word)]);
  await move({x:socket(i),y:walkY},'run',Math.max(280,Math.abs(at.x-socket(i))*1100));exploreBusy=false
 });
 // Tap either island to walk to the end of the finished bridge.
 scene.onclick=e=>{if(mode!=='explore'||exploreBusy||e.target.closest('button'))return;const bounds=scene.getBoundingClientRect(),x=(e.clientX-bounds.left)/bounds.width;if(x>.8||x<.2){exploreBusy=true;void move({x:clamp(x,.10,.90),y:walkY},'run',Math.max(280,Math.abs(at.x-x)*1000)).then(()=>{exploreBusy=false})}}
}
$('bridge-home').innerHTML=icon('home');$('bridge-home').onclick=()=>location.assign('./');
$('bridge-mute').innerHTML=icon('sound');$('bridge-mute').onclick=()=>{muted=!muted;setSound(!muted);$('bridge-mute').innerHTML=icon(muted?'mute':'sound');$('bridge-mute').setAttribute('aria-label',muted?'Unmute sound':'Mute sound');if(!muted){effects.unlock();if(mode==='hunt')replay()}else if(mode==='hunt')hint()};
const fs=$('bridge-fullscreen');fs.innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10V4h6M14 4h6v6M20 14v6h-6M10 20H4v-6"/></svg>';
if(!document.documentElement.requestFullscreen)fs.hidden=true;
fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>fs.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'));
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
addEventListener('pagehide',()=>{closed=true;cancelAnimationFrame(raf);tween?.resolve();clearTimeout(hintTimer);silence();runner.close();effects.stop?.()},{once:true});
welcome();
