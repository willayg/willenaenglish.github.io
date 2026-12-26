import {createTrail} from './trail.js?v=4';
import {mountRunner,jump,warmBunny} from './runner.js?v=3';
import {mountSwim,swim,JEWEL,seabed} from './swim.js?v=3';
import {challenges} from './modules.js?v=vowel-words2';
import {sceneFor} from './course.js?v=vowel-words2';
import {icon} from './icons.js?v=3';
import {mascot,picture,meadow,chest,flower} from './art.js?v=3';
import {guide} from './phonics.js?v=vowel-words2';
import {speak,silence,chime,warm} from './audio.js?v=3';

export function label(unit){
 if(unit.kind==='letter')return unit.text.toUpperCase()+'<em>'+unit.text+'</em>';
 return unit.text;
}

// Both environments wait for a selection. A tap names a destination, never a
// jump time, speed or steering direction. Keep a single lifecycle per outing.
export function mountJourney(root,ctx){
 const {unit,route,profile,avatar,complete,back}=ctx;
 const water=sceneFor(unit)==='reef', word=unit.kind==='word';
 const rounds=challenges(unit,route,profile.mastery);
 const $=sel=>root.querySelector(sel);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let trail;
 const explore=document.body.classList.contains("explore");
 let alive=true,locked=true,round=0,renderer,frameId,animation=null;
 let replay=()=>{},hintTimer,autoTimer,stopWait;
 const timers=new Set();
 function later(fn,delay){
  const id=setTimeout(()=>{timers.delete(id);if(alive)fn()},delay);
  timers.add(id);return id;
 }
 function wait(ms){return new Promise(resolve=>{stopWait=resolve;later(resolve,ms)})}
 function feedback(text){if($('.cue'))$('.cue').textContent=text}
 function lightHint(){
  if(locked||!alive)return;
  const i=rounds[round].choices.indexOf(rounds[round].answer);
  $('.choices').children[i]?.classList.add('hint');
 }
 function demo(){
  const examples=unit.examples||[];
  root.innerHTML=`<section class="intro ${water?'sea':''}">
   <div class="showcase">
    <div class="guide">${mascot(sceneFor(unit))}</div>
    <div class="lesson">
     <button id="hear" class="sample activity-audio ${unit.text.length>=3&&!word?'cluster':''}"  aria-label="Hear ${unit.text}">
       <strong>${word?unit.units.map(p=>`<span>${p.text}</span>`).join(''):label(unit)}</strong>
       <small>${icon('sound')}${word?'Listen':unit.exampleOnly?'Word':'Sound'}</small>
     </button>
     ${unit.name?`<button id="name">${icon('sound')} Name</button>`:''}
     ${unit.exampleAudio?`<button type="button" class="context vowel-example" id="vowel-example" aria-label="Hear example word ${unit.example}">${icon('sound')}${unit.example}</button>`:unit.example?`<b class="context">${unit.example||''}</b>`:''}
    </div>
   </div>
   <div class="lesson-foot"><div class="examples">
   ${word?unit.units.map((p,i)=>`<button data-example="${i}" aria-label="Hear sound ${i+1}">${p.text}</button>`).join(''):
     examples.map(({word:w},i)=>`<button data-example="${i}">${picture(w)}<span><em>${w[0]}</em>${w.slice(1)}</span></button>`).join('')}
   </div><button class="primary" id="start">${icon('play')}${word?'Let’s swim!':'Let’s jump!'}</button></div>
  </section>`;
  const buttons=[...root.querySelectorAll('[data-example]')];
  const target={src:unit.audio,el:$('#hear')};
  const steps=buttons.map((el,i)=>({el,src:(word?unit.units:examples)[i].audio}));
  const exampleStep=unit.exampleAudio?{src:unit.exampleAudio,el:$('#vowel-example')}:null;
  const sequence=word?[...steps,target]:[...(unit.name?[{src:unit.name,el:$('#name')}]:[]),target,...(exampleStep?[exampleStep]:[]),...steps,target];
  function hear(parts,automatic=false){
   clearTimeout(autoTimer);
   $('#hear').classList.add('has-played');
   speak(parts).then(ok=>{
    // A failed example never strands the child. Deliberate replay or
    // navigation cancels the sequence. Give visual-only learners more time.
    if(alive&&automatic&&ok!==null&&ctx.guided)autoTimer=later(start,ok?1050:4200);
   });
  }
  replay=()=>hear(sequence);
  $('#hear').onclick=()=>hear(word?[...steps,target]:[target]);
  if($('#name'))$('#name').onclick=()=>hear([sequence[0]]);
  if(exampleStep)exampleStep.el.onclick=()=>hear([exampleStep]);
  buttons.forEach((b,i)=>b.onclick=()=>hear([steps[i]]));
  $('#start').onclick=start;
  hear(sequence,true);
  warm(sequence.slice(1).map(e=>e.src));
  if(!water)warmBunny();
 }

 const rest={x:.17,y:.75};
 let pos=rest;
 function travel(to,pose,duration){
  if(reduced){pos=to;return wait(80)}
  return new Promise(resolve=>{animation={from:pos,to,pose,duration,resolve,time:performance.now()}});
 }
 function tick(now){
  if(!alive)return;
  const a=animation;
  const t=a?Math.max(0,Math.min(1,(now-a.time)/a.duration)):1;
  if(a){
   if(a.pose==='run'){
    pos={x:a.from.x+(a.to.x-a.from.x)*(1-(1-t)**2),y:a.to.y-.02*Math.abs(Math.sin(3*Math.PI*t))};
   }else pos=(water?swim:jump)(a.from,a.to,t);
   if(t===1){pos=a.to;animation=null;a.resolve()}
  }
  const actor=$('.actor');
  actor.style.left=(pos.x*100)+'%';
  actor.style.top=(pos.y*100)+'%';
  renderer.frame(a?.pose||'idle',reduced?0:(a?(now-a.time)/1000:now/1000),t,a?a.to.x-a.from.x:0,a?a.to.y-a.from.y:0);
  frameId=requestAnimationFrame(tick);
 }
 async function start(){
  if(!alive||renderer)return;
  clearTimeout(autoTimer);
  silence();
  const ground=water?seabed():meadow();
  root.innerHTML=`<section class="playfield ${water?'sea':''}">
   <div class="challenge">
    <button class="activity-audio" id="again" aria-label="Listen again"><img src="/students/study-v3/headphones.svg" alt=""></button>
    <div class="status"><div class="cue" role="status"></div>
    <div class="tracker" role="progressbar" aria-label="Collected" aria-valuemin="0" aria-valuemax="${rounds.length}"></div></div>
    <button class="return" aria-label="Back to ${ctx.guided?'home':'levels'}">${icon('map')}</button>
   </div>
   <div class="field">
    <div class="travel">${ground}${ground}</div>
    <div class="choices"></div>
    <div class="model" aria-hidden="true" hidden></div>
    <div class="actor" aria-hidden="true"></div>
    <div class="prize">${water?chest:flower}</div>
    ${water?'':`<button class="skin" aria-label="Play as me" aria-pressed="false">${avatar}</button>`}
   </div>
  </section>`;
  $('.return').onclick=back;
  $('#again').onclick=()=>{if(!locked)replay()};
  renderer=water?mountSwim($('.actor')):mountRunner($('.actor'),avatar);
  if(!water)$('.skin').onclick=()=>{
   const me=renderer.toggle();
   $('.skin').innerHTML=me?mascot('garden'):avatar;
   $('.skin').setAttribute('aria-pressed',String(me));
   $('.skin').setAttribute('aria-label',me?'Play as Bunny Fox':'Play as me');
  };
  pos={x:-.12,y:rest.y};
  if(explore)trail=createTrail($('.field'),water,reduced,renderer);
  else frameId=requestAnimationFrame(tick);
  feedback(word?'Find the sounds':'Listen carefully');
  track();
  const voice=speak([guide(water?'Off we go!':'What is it?')]);
  warm([rounds[0].answer.audio,...(unit.units||[]).map(s=>s.audio)]);
  await Promise.all([trail?trail.enter():travel(rest,'run',820),Promise.race([voice,wait(2700)])]);
  if(alive)ask();
 }
 function track(){
  const bar=$('.tracker');
  bar.setAttribute('aria-valuenow',String(round));
  if(word){
   bar.className='tracker slots';
   bar.innerHTML=unit.units.map((u,i)=>`<span class="${i<round?'full':i===round?'now':''}">${i<round?u.text:''}</span>`).join('');
  }else bar.innerHTML=rounds.map((_,i)=>`<i class="${i<round?'full':''}">${icon(water?'gem':'star')}</i>`).join('');
 }
 function ask(){
  if(!alive)return;
  const q=rounds[round];
  $('#again').disabled=false;
  const blend=q.mode==='blend',image=q.mode==='picture';
  $('.prize').classList.toggle('arrival',round===rounds.length-1);
  const choices=$('.choices');
  choices.className='choices '+(q.mode==='listenWord'?'blend':q.mode);
  choices.replaceChildren();
  track();
  const instruction={listenWord:'Find the word',picture:'Find the picture',piece:'Find the next sound',big:'Find the big letter',small:'Find the little letter',blend:'Blend the sounds'};
  feedback(instruction[q.mode]);
  function showChoices(){
   if(!alive)return;
   locked=false;
   choices.innerHTML=q.choices.map(c=>{
    const text=q.mode==='big'?c.text.toUpperCase():c.text;
    return `<button aria-label="Choose ${text}" class="orb ${!image&&text.length>3?'extra':!image&&text.length>1?'long cluster':''}">${image?picture(text):water&&!blend&&q.mode!=='listenWord'?JEWEL:''}${image?'':`<span>${text}</span>`}</button>`;
   }).join('');
   [...choices.children].forEach((button,i)=>button.onclick=()=>choose(i));
   trail?.layout(q);
   hintTimer=later(lightHint,6500);
  }
  async function prompt(full=false){
   const listen=$('#again');
   listen.classList.add('has-played');
   const model=$('.model');
   const demonstrating=blend&&full&&locked;
   if(demonstrating){
    model.hidden=false;
    model.innerHTML=unit.units.map(u=>`<b>${u.text}</b>`).join('');
   }
   if(blend&&full)$('.tracker').classList.remove('covered');
   const highlight=demonstrating?model:$('.tracker');
   const parts=blend&&full?unit.units.map((p,i)=>({src:p.audio,el:highlight.children[i]})):[];
   const seq=[...parts,...(q.cue?[q.cue]:[]),{src:q.answer.audio,el:listen,
     start:()=>{if(demonstrating)model.classList.add('joined')}
   }];
   const ok=await speak(seq);
   if(!alive||q!==rounds[round]||ok===null)return;
   if(blend&&full&&!locked)$('.tracker').classList.add('covered');
   if(!locked&&!ok)lightHint();
   return ok;
  }
  replay=()=>prompt(blend);
  if(blend){
   // Sweep across the collected sounds, play the real whole word, then
   // hide the model before asking for independent word recognition.
   (async()=>{
    const ok=await prompt(true);
    if(!alive||q!==rounds[round])return;
    if(!ok){
     $('.model').classList.add('joined');
     await wait(600);
    }
    if(!alive)return;
    $('.model').hidden=true;
    $('.tracker').classList.add('covered');
    feedback('Find the word');
    showChoices();
    if(!ok)lightHint();
   })();
  }else{
   showChoices();
   void prompt();
  }
 }
 async function choose(i){
  if(!alive||locked||ctx.paused())return;
  const q=rounds[round],picked=q.choices[i],btn=$('.choices').children[i];
  if(!btn||btn.disabled)return;
  const correct=picked===q.answer;
  silence();clearTimeout(hintTimer);
  if(!correct){
   if(trail){
    locked=true;
    btn.classList.add('soft');
    const response=speak([picked.audio]);
    await Promise.all([trail.take(i,false),response]);
    if(!alive)return;
    locked=false;
   }
   btn.classList.add('soft');
   btn.disabled=true;
   feedback('Try another one');
   lightHint();
   const wrong=picked.audio;
   void speak([trail?null:wrong,q.cue,q.answer.audio].filter(Boolean));
   return;
  }
  locked=true;
  $('#again').disabled=true;
  const scene=$('.field'),box=scene.getBoundingClientRect(),r=btn.getBoundingClientRect();
  const to={x:(r.left+r.width/2-box.left)/box.width,y:(r.top+r.height/2-box.top)/box.height};
  btn.classList.add('chosen');
  $('.choices').classList.add('solved');
  const echo=speak([q.answer.audio]);
  if(trail)await trail.take(i,true);
  else await travel(to,'jump',570);
  if(!alive)return;
  chime();
  btn.classList.add('taken');
  scene.classList.add('burst');
  round++;track();
  feedback(q.mode==='picture'?q.answer.text:word&&q.mode==='blend'?unit.text:'You got it!');
  if(round===rounds.length)$('.prize').classList.add('open');
  await Promise.all([echo,wait(reduced?90:200)]);
  if(!alive)return;
  $('.choices').replaceChildren();
  scene.classList.remove('burst');
  const last=round===rounds.length;
  if(trail){
   await trail.advance(last);
   if(!alive)return;
   if(last){await wait(reduced?60:420);if(alive)complete()}
   else ask();
   return;
  }
  // Land ahead of the pickup. The foreground then overtakes the player
  // as the camera catches up. No repeated teleport back to the first island.
  await travel({x:last ? .695 : Math.min(.81,to.x+.08),y:rest.y},'jump',475);
  if(!alive)return;
  if(last){await wait(reduced?100:390);if(alive)complete();return}
  const ground=$('.travel');
  if(!reduced){
   ground.classList.remove('passing');
   void ground.offsetWidth;
   ground.classList.add('passing');
   const view=document.getElementById('sky');
   view.style.backgroundPositionX=(42+round*30/rounds.length)+'%';
  }
  await travel(rest,'run',810);
  if(alive)ask();
 }
 function key(event){
  if(locked||!alive||ctx.paused()||event.repeat)return;
  if(/^[1-3]$/.test(event.key))choose(Number(event.key)-1);
  else if(/^[a-z]$/i.test(event.key))choose(rounds[round].choices.findIndex(c=>c.text===event.key.toLowerCase()));
 }
 document.addEventListener('keydown',key);
 if(unit.kind==='review'||ctx.direct)start();else demo();
 return {
  replay(){if(alive&&(!locked||!renderer))replay()},
  muted(){if(!locked)lightHint()},
  cancel(){
   alive=false;
   document.removeEventListener('keydown',key);
   cancelAnimationFrame(frameId);animation?.resolve();stopWait?.();
   timers.forEach(clearTimeout);timers.clear();
   trail?.close();renderer?.close();silence();
  }
 };
}
