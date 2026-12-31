import {createLessonSpeaker,blendSteps,renderBlendWord,blendCss} from './word-blending.js?v=1';
import {lessonWordPicture} from './word-pictures.js?v=archive1';
import {wordClip,phoneme} from './long-a-data.js?v=progress1';
import {returnHome,navigationEpoch,onNavigation} from './phonics-navigation.js?v=nav1';
import {bindPhonicsFullscreen} from './phonics-display.js?v=pwa1';

// These are ordinary, decodable pairs, not a promise that every final e is silent.
const COURSES=Object.freeze({
 a:{accent:'#d8b3ff',deep:'#24233c',pairs:[['cap','cape'],['tap','tape']]},
 i:{accent:'#a0f4bd',deep:'#18383b',pairs:[['pin','pine'],['bit','bite']]},
 o:{accent:'#ffb19d',deep:'#3a222f',pairs:[['hop','hope'],['cod','code']]},
 u:{accent:'#a3e0ff',deep:'#202c4d',pairs:[['cub','cube'],['cut','cute'],['tub','tube']]}
});
const KOREAN=Object.freeze({
  "start": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_07b0d9db5c86995a171792609a85ad539216ea82.mp3",
  "add": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_143009214f08bbbea44e1102bf59e666ae6cb1f0.mp3",
  "sound": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_b934b8acc3ab0080fea1367639212cd4ac6e78a5.mp3",
  "word": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_a88196064e03a5a90af7c3dccf48084639759a3a.mp3",
  "praise": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_36808a2136cdfd919cf675a80454ef61b9e55725.mp3",
  "retry": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_cdb52484a92882e86bddc42a1ddae18c34c1dcfb.mp3",
  "rule_a": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_83219e7dacd70ce6bafa17942d26fc08ee38accf.mp3",
  "rule_i": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_2fb9c61678c3f6d02e8825d369ad16892aeafb31.mp3",
  "rule_o": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3ac294bbf9c2c7e769c0f893ca079cee0c8c1656.mp3",
  "rule_u": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_42533d38675a01a3e60d34d47529d7b294e6bef8.mp3",
  "rule_u_oo": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_ab92e91318a0f1803c22c3ca493ec0a202a49196.mp3"
});
const ICON={
 audio:'<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M5 18v-3a11 11 0 0 1 22 0v3M5 17H3v9h6v-9H5Zm22 0h2v9h-6v-9h4Z" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m14 5-7 7 7 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 silent:'<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4m12 0 5 6m0-6-5 6M3 3l18 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
function btn(cls,html,label){const b=node('button',cls);b.type='button';b.innerHTML=html;if(label)b.setAttribute('aria-label',label);return b}
const delay=t=>new Promise(res=>setTimeout(res,t));
const seenKey=v=>'willena:phonics-magic-e-lesson:v1:'+globalThis.__phonicsAccount?.id+':'+v;
export function hasSeenMagicE(v){try{return localStorage.getItem(seenKey(v))==='1'}catch{return false}}
const markSeen=v=>{try{localStorage.setItem(seenKey(v),'1')}catch{}};
function muted(){try{return localStorage.getItem('willena:phonics:forest-ambience-muted')==='1'}catch{return false}}
function art(word){
 const img=node('img','me-picture');img.alt='';img.draggable=false;img.decoding='async';
 const src=lessonWordPicture(word);img.src=src||new URL('./hiero/'+word+'.svg',import.meta.url).href;
 img.onerror=()=>{img.onerror=null;img.src=new URL('./hiero/'+word+'.svg',import.meta.url).href};
 return img
}
function installStyle(){
 if(document.getElementById('magic-e-micro-style'))return;
 const style=node('style');style.id='magic-e-micro-style';style.textContent=blendCss+CSS;document.head.append(style)
}
function makeCave(){
 const div=node('div','me-cave');div.setAttribute('aria-hidden','true');
 div.innerHTML='<svg viewBox="0 0 1000 650" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="me-rock" x2="0" y2="1"><stop stop-color="#14243b"/><stop offset="1" stop-color="#080e21"/></linearGradient><radialGradient id="me-halo"><stop stop-color="var(--me-accent)" stop-opacity=".23"/><stop offset="1" stop-color="var(--me-accent)" stop-opacity="0"/></radialGradient><linearGradient id="me-gem" x2="1" y2="1"><stop stop-color="#ecfffa" stop-opacity=".8"/><stop offset=".5" stop-color="var(--me-accent)" stop-opacity=".46"/><stop offset="1" stop-color="#1a2c41"/></linearGradient></defs><ellipse cx="500" cy="290" rx="460" ry="350" fill="url(#me-halo)"/><path fill="url(#me-rock)" d="M0 0H1000V132L929 175 883 110 830 150 789 66 694 111 627 45 558 75 473 27 401 63 331 37 249 115 185 75 116 183 0 220ZM0 650V524L100 490 190 535 260 490 349 549 460 522 568 552 682 491 762 535 862 485 1000 530V650Z"/>'+[0,1].map(side=>'<g transform="'+(side?'translate(1000 0) scale(-1 1)':'')+'">'+Array.from({length:6},(_,i)=>{const x=22+i*25,y=567+Math.sin(i)*19,h=80+(i%3)*30,w=24+i*3;return '<g transform="translate('+x+' '+y+') rotate('+(-24+i*9)+')"><path d="M-'+w+' 0L-'+w+' -'+(h-30)+' 0 -'+h+' '+w+' -'+(h-22)+' '+w+' 0Z" fill="url(#me-gem)" stroke="var(--me-accent)" stroke-opacity=".45"/><path d="M0 -'+h+'L0 0M-'+w+' -'+(h-30)+' 0 -'+(h-10)+' '+w+' -'+(h-22)+'" stroke="#e8ffff" stroke-opacity=".42" fill="none"/></g>'}).join('')+'</g>').join('')+'</svg>';
 for(let i=0;i<15;i++){const e=node('i');e.style.cssText='--x:'+((i*47+9)%100)+'%;--y:'+((i*67+13)%100)+'%;--delay:'+(-i*.53)+'s';div.append(e)}
 return div
}
export function openMagicELesson(v,next,{openWords}={}){
 const course=COURSES[v];if(!course){next();return}
 installStyle();
 const root=node('section');root.id='magic-e-micro';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Magic E micro-lesson');root.style.setProperty('--me-accent',course.accent);root.style.setProperty('--me-deep',course.deep);
 root.append(makeCave());const panel=node('div','me-panel'),head=node('div','me-head'),back=btn('me-icon',ICON.back,'Back to adventures'),full=btn('me-icon','','Fullscreen'),title=node('div','me-title','Magic e'),screen=node('div','me-screen'),foot=node('div','me-foot'),progress=node('div','me-progress'),message=node('div','me-message');
 const words=btn('me-icon me-words','<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5q5-3 9 1 4-4 9-1v14q-5-3-9 1-4-4-9-1ZM12 6v14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>','Word book · 단어책');words.title='단어책';head.append(back,title);if(openWords){head.classList.add('has-book');head.append(words)}head.append(full);panel.append(head,screen,foot);root.append(panel);document.body.append(root);
 const unbind=bindPhonicsFullscreen(full),speaker=createLessonSpeaker();let epoch=navigationEpoch();speaker.player.id='magic-e-lesson-speech';
 let closed=false,generation=0,step=0,busy=false,replayRoute=hasSeenMagicE(v)||globalThis.__phonicsAccount?.preview===true;
 const firstLong=Math.random()<.5;
 const quiz=[{pair:course.pairs[0],wantLong:firstLong,sound:true},{pair:course.pairs[course.pairs.length-1],wantLong:!firstLong,sound:false}];
 // Practice order differs between students, but every lesson contains both short and long.
 if(Math.random()<.5)quiz.reverse();
 const total=course.pairs.length+quiz.length,lessons=course.pairs.length;
 // Begin warming the small existing illustrations; no new asset generation.
 for(const w of course.pairs.flat()){const image=new Image();image.src=lessonWordPicture(w)||new URL('./hiero/'+w+'.svg',import.meta.url).href}
 const skip=btn('me-skip','Skip','Skip micro lesson');skip.hidden=!replayRoute;skip.onclick=()=>finish(false);
 const footerNext=btn('me-next','Next '+ICON.arrow,'Next example');footerNext.hidden=true;
 foot.append(progress,message,skip);
 let reviewDispose=null,reviewActive=false;
 function hideWords(){reviewDispose?.();reviewDispose=null;reviewActive=false;root.inert=false;root.removeAttribute('aria-hidden')}
 function showWords(push=true){if(!openWords||closed||reviewActive)return;if(busy)paint();else speaker.stop();if(push)history.pushState({...history.state,phonicsWordReview:true},'',location.href);reviewActive=true;root.inert=true;root.setAttribute('aria-hidden','true');reviewDispose=openWords(()=>{if(history.state?.phonicsWordReview)history.back();else hideWords()})}
 words.onclick=()=>showWords();const unnav=onNavigation(()=>{if(!reviewActive&&!history.state?.phonicsWordReview)return;epoch=navigationEpoch();if(history.state?.phonicsWordReview)showWords(false);else hideWords()});
 const alive=t=>!closed&&generation===t&&navigationEpoch()===epoch;
 function dispose(){if(closed)return false;closed=true;generation++;unnav();hideWords();speaker.destroy();unbind();root.remove();removeEventListener('pagehide',dispose);document.removeEventListener('visibilitychange',pause);return true}
 function finish(completed){if(completed)markSeen(v);if(dispose()&&navigationEpoch()===epoch)next()}
 back.onclick=()=>{if(dispose())returnHome()};addEventListener('pagehide',dispose,{once:true});
 function pause(){if(document.hidden)speaker.stop()}
 document.addEventListener('visibilitychange',pause);
 function dots(){progress.replaceChildren(...Array.from({length:total},(_,i)=>{const x=node('i',i<step?'done':i===step?'current':'');return x}));progress.setAttribute('aria-label','Step '+(step+1)+' of '+total)}
 function nextButton(label,fn){const current=screen.querySelector('.me-listen');if(current)current.hidden=true;footerNext.innerHTML=ICON.arrow+'<span>'+label+'</span>';footerNext.setAttribute('aria-label',label);footerNext.hidden=false;footerNext.disabled=false;footerNext.onclick=fn}
 function advance(){if(busy)return;step++;if(step>=total){finish(true);return}paint()}
 // Guidance uses the same cancellable speech player as the phonemes, so
 // Korean and English never overlap. A missing instruction cannot block play.
 async function narrate(key,button){
  if(muted()||document.hidden||!KOREAN[key])return;
  const t=generation;await speaker.play([{src:KOREAN[key]}],button,null);
  return alive(t)
 }
 async function play(word,wordEl,button,{whole=false,sound=null}={}){
  const t=generation;if(muted()||document.hidden){await delay(375);return false}
  let ended=0;const heard=()=>ended++;speaker.player.addEventListener('ended',heard);
  const steps=sound?[{src:phoneme(sound)}]:whole?[{src:wordClip(word)}]:blendSteps(word,wordClip(word),wordEl,button);
  try{await speaker.play(steps,button,wordEl)}finally{speaker.player.removeEventListener('ended',heard)}
  return alive(t)&&ended===steps.filter(x=>x.src).length
 }
 function stageWord(word){
  const w=renderBlendWord(word);w.classList.add('me-word');w.setAttribute('aria-label',word);
  if(word.length===3){const slot=node('span','me-empty','e');slot.setAttribute('aria-hidden','true');w.append(slot)}
  return w
 }
 function demonstrate(pair){
  const [short,long]=pair;let phase='short',listened=false;
  const scene=node('div','me-demo'),caption=node('div','me-caption','소리를 들어요'),picture=node('div','me-art'),pic=art(short),wordRow=node('div','me-word-row'),word=stageWord(short),portal=node('div','me-portal'),spark=btn('me-magic','<span>e</span>','Add silent e'),listen=btn('me-listen',ICON.audio,'Listen to '+short),compare=node('div','me-compare'),silent=node('span','me-silent',null);
  silent.innerHTML=ICON.silent+'<span>e는 소리가 없어요</span>';silent.hidden=true;
  portal.append(listen,spark,footerNext);spark.disabled=true;spark.hidden=true;picture.append(pic);wordRow.append(word);scene.append(caption,picture,wordRow,compare,silent,portal);screen.append(scene);
  message.textContent='';const t=generation;
  async function listenCurrent(){
   if(busy||!alive(t))return;busy=true;listen.disabled=true;
   const firstListen=!listened&&phase==='short';
   if(firstListen&&step===0)await narrate('start',listen);
   if(!alive(t))return;
   await play(phase==='short'?short:long,wordRow.firstElementChild,listen);
   if(!alive(t))return;busy=false;listen.disabled=false;listened=true;
   if(phase==='short'){listen.hidden=true;spark.hidden=false;caption.textContent='마법의 e를 눌러요!';spark.classList.add('ready');if(firstListen){busy=true;await narrate('add',spark);if(!alive(t))return;busy=false}spark.disabled=false}
  }
  listen.onclick=listenCurrent;
  spark.onclick=async()=>{
   if(busy||!listened||phase!=='short'||!alive(t))return;
   busy=true;listen.disabled=true;spark.disabled=true;speaker.stop();
   const slot=word.querySelector('.me-empty'),a=spark.getBoundingClientRect(),b=slot.getBoundingClientRect();
   spark.classList.remove('ready');spark.style.transform='translate3d('+(b.left+b.width/2-a.left-a.width/2)+'px,'+(b.top+b.height/2-a.top-a.height/2)+'px,0) scale(.94)';
   await delay(matchMedia('(prefers-reduced-motion: reduce)').matches?30:490);if(!alive(t))return;
   phase='long';const finalWord=stageWord(long);wordRow.replaceChildren(finalWord);scene.classList.add('transformed');picture.classList.add('changing');picture.replaceChildren(art(long));spark.hidden=true;listen.hidden=false;
   caption.textContent=v==='u'&&long==='tube'?'u–e는 또 다른 긴 소리도 나요!':v+'가 알파벳 이름처럼 소리 나요!';
   silent.hidden=false;const before=btn('me-word-listen',short,'Listen to '+short),after=btn('me-word-listen me-long-word',long,'Listen to '+long);
   const pattern=node('small');pattern.innerHTML=v+' '+ICON.arrow+' '+v+'·e';const arrow=node('span');arrow.innerHTML=ICON.arrow;
   compare.replaceChildren(before,arrow,after,pattern);
   const compareSound=async(w,b)=>{if(busy||!alive(t))return;busy=true;footerNext.disabled=true;await play(w,w===long?finalWord:null,b,{whole:true});if(!alive(t))return;busy=false;footerNext.disabled=false};
   before.onclick=()=>compareSound(short,before);after.onclick=()=>compareSound(long,after);
   // Draw the connection from the final e back across the consonant to the vowel.
   const ns='http://www.w3.org/2000/svg',arc=document.createElementNS(ns,'svg'),beam=document.createElementNS(ns,'path');
   const r=finalWord.getBoundingClientRect(),ve=finalWord.children[1].getBoundingClientRect(),ee=finalWord.children[3].getBoundingClientRect(),x1=ee.left+ee.width/2-r.left,x2=ve.left+ve.width/2-r.left;
   arc.setAttribute('viewBox','0 0 '+r.width+' 38');arc.setAttribute('aria-hidden','true');arc.classList.add('me-arc');arc.style.width=r.width+'px';
   beam.setAttribute('d','M'+x1+' 36 Q'+(x1+x2)/2+' -14 '+x2+' 36');beam.setAttribute('pathLength','1');arc.append(beam);wordRow.append(arc);
   const flash=node('i','me-flash');wordRow.append(flash);setTimeout(()=>flash.remove(),850);
   listen.setAttribute('aria-label','Listen to '+long);
   await delay(370);if(!alive(t))return;
   if(v==='u'&&long==='tube')await narrate('rule_u_oo',listen);else if(step===0)await narrate('rule_'+v,listen);if(!alive(t))return;
   await play(long,finalWord,listen);if(!alive(t))return;
   busy=false;listen.disabled=false;nextButton('Next',advance);
  };
 }
 function practice(q){
  const [short,long]=q.pair,target=q.wantLong?long:short;const t=generation;const symbol=w=>w===long?v+'·e':v;
  const scene=node('div','me-practice'),cap=node('div','me-caption',q.sound?'어떤 모음 소리가 들리나요?':'어떤 단어가 들리나요?'),listen=btn('me-listen me-quiz-listen',ICON.audio,'Listen to the word'),choices=node('div','me-choices'),clue=node('div','me-clue');let answered=false,heard=false;
  const options=Math.random()<.5?[short,long]:[long,short];
  for(const w of options){const b=btn('me-choice','',w);if(q.sound){b.append(node('span','me-symbol',symbol(w)));b.setAttribute('aria-label',symbol(w))}else b.append(stageWord(w));b.dataset.word=w;b.disabled=true;choices.append(b)}
  const action=node('div','me-portal me-quiz-action');action.append(listen,footerNext);scene.append(cap,action,clue,choices);screen.append(scene);message.textContent='';
  async function prompt(retry=false){
   if(busy||answered||!alive(t))return;busy=true;listen.disabled=true;for(const b of choices.children)b.disabled=true;
   if(retry)await narrate('retry',listen);else if(!heard)await narrate(q.sound?'sound':'word',listen);
   if(!alive(t))return;
   const ok=await play(target,null,listen,{whole:true,sound:q.sound?(q.wantLong?'long_':'short_')+v:null});if(!alive(t))return;
   busy=false;listen.disabled=false;heard=true;for(const b of choices.children)b.disabled=false;
   // An inaudible prompt becomes an unscored visual match, never a dead end.
   if(!ok){clue.replaceChildren(...(q.sound?[node('span','me-symbol',symbol(target))]:[art(target),node('span','',target)]));cap.textContent=q.sound?'같은 모양을 찾아요':'같은 단어를 찾아요'}
  }
  listen.onclick=()=>prompt(false);
  for(const b of choices.children)b.onclick=async()=>{
   if(busy||!heard||answered||!alive(t))return;
   if(b.dataset.word!==target){b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),430);message.textContent='다시 들어봐요';await prompt(true);return}
   answered=true;busy=true;for(const x of choices.children)x.disabled=true;listen.disabled=true;
   b.classList.add('correct');clue.replaceChildren(art(target));cap.textContent='잘했어요!';message.textContent='';
   await narrate('praise',listen);if(!alive(t))return;
   await play(target,b.querySelector('.me-word'),listen,{whole:false,sound:q.sound?(q.wantLong?'long_':'short_')+v:null});
   if(!alive(t))return;busy=false;nextButton(step===total-1?'Start':'Next',advance)
  };
 }
 function paint(){generation++;speaker.stop();busy=false;screen.replaceChildren();footerNext.hidden=true;dots();if(step<lessons)demonstrate(course.pairs[step]);else practice(quiz[step-lessons])}
 paint();if(history.state?.phonicsWordReview)showWords(false);
 return {close:dispose}
}
const CSS=`
#magic-e-micro{position:fixed;inset:0;z-index:2147483600;display:grid;place-items:center;padding:max(9px,env(safe-area-inset-top)) max(9px,env(safe-area-inset-right)) max(9px,env(safe-area-inset-bottom)) max(9px,env(safe-area-inset-left));overflow:hidden;background:radial-gradient(ellipse at 50% 28%,color-mix(in srgb,var(--me-accent) 18%,var(--me-deep)),var(--me-deep) 76%);color:#fff6e6;font:600 16px Poppins,system-ui,sans-serif;text-align:center;overscroll-behavior:none;touch-action:manipulation}
#magic-e-micro *{box-sizing:border-box}#magic-e-micro [hidden]{display:none!important}#magic-e-micro button{all:unset;box-sizing:border-box;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;color:inherit}#magic-e-micro button:disabled{cursor:default;opacity:.48}#magic-e-micro button:focus-visible{outline:3px solid #fff;outline-offset:3px}#magic-e-micro button svg{width:25px;height:25px}
#magic-e-micro .me-cave{position:absolute;inset:0;pointer-events:none;overflow:hidden}#magic-e-micro .me-cave svg{height:100%;width:100%;opacity:.86}#magic-e-micro .me-cave i{position:absolute;top:var(--y);left:var(--x);width:4px;height:4px;border-radius:50%;background:var(--me-accent);box-shadow:0 0 9px var(--me-accent);animation:me-mote 4s var(--delay) infinite alternate}
#magic-e-micro .me-panel{z-index:1;position:relative;width:min(100%,690px);height:min(100%,650px);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(4px,1.1vh,10px);padding:clamp(8px,2vw,23px);border:1px solid color-mix(in srgb,var(--me-accent) 55%,transparent);background:linear-gradient(155deg,#202d43e8,color-mix(in srgb,var(--me-deep) 86%,transparent));border-radius:clamp(18px,4vw,38px);box-shadow:0 18px 55px #06091c95,inset 0 0 32px #bfe7ff0b;overflow:hidden}
 #magic-e-micro .me-head.has-book{grid-template-columns:44px 1fr 44px 44px}#magic-e-micro .me-head{display:grid;grid-template-columns:44px 1fr 44px;align-items:center;gap:8px}#magic-e-micro .me-icon{width:44px;height:44px;border-radius:50%;border:1px solid #e5f2e852;background:#08182d66}#magic-e-micro .me-title{font-size:clamp(22px,5.3vmin,39px);font-weight:700;letter-spacing:.015em;color:var(--me-accent);text-shadow:0 0 15px #ccefff35}
#magic-e-micro .me-screen{min-height:0;min-width:0;display:grid;place-items:center}#magic-e-micro .me-demo,#magic-e-micro .me-practice{width:100%;height:100%;min-height:0;display:grid;grid-template-rows:auto minmax(45px,1fr) auto auto auto auto;gap:clamp(3px,.8vh,9px);align-items:center;justify-items:center}
#magic-e-micro .me-demo .me-caption{grid-row:1}#magic-e-micro .me-demo .me-art{grid-row:2}#magic-e-micro .me-demo .me-word-row{grid-row:3}#magic-e-micro .me-demo .me-compare{grid-row:4}#magic-e-micro .me-demo .me-silent{grid-row:5}#magic-e-micro .me-demo .me-portal{grid-row:6}
#magic-e-micro .me-caption{font-size:clamp(14px,3.9vmin,23px);color:#fff5df;font-weight:700;line-height:1.2}
#magic-e-micro .me-art,#magic-e-micro .me-clue{display:grid;place-items:center;min-width:0;min-height:0;width:100%;height:100%}#magic-e-micro .me-art img,#magic-e-micro .me-clue img{height:100%;width:100%;max-width:180px;max-height:180px;object-fit:contain;filter:drop-shadow(0 7px 8px #0005)}#magic-e-micro .changing{animation:me-picture .6s ease-out both}
#magic-e-micro .me-word-row{position:relative;display:grid;place-items:center;width:100%}
#magic-e-micro .me-word{display:inline-flex;gap:clamp(3px,1.5vw,10px);align-items:center;justify-content:center;max-width:100%;font-size:clamp(34px,10vmin,72px);line-height:1;text-transform:lowercase;font-weight:700;letter-spacing:0}
#magic-e-micro .me-word>.phonics-blend-unit,#magic-e-micro .me-empty{position:relative;display:grid;place-items:center;width:clamp(48px,15vmin,83px);height:clamp(56px,16vmin,89px);border:1px solid #e8dec6a0;border-radius:12px;color:#273c45;background:linear-gradient(150deg,#fff3db,#c8d4c8);box-shadow:inset 0 2px #fff9,0 4px 0 #101e39;transition:background .3s,box-shadow .3s}
#magic-e-micro .me-empty{color:#c1bed84d;background:#101e3333;border:2px dashed #a9c5dd55;box-shadow:none;font-size:.9em}
#magic-e-micro .transformed .me-word>.phonics-blend-unit:nth-child(2),#magic-e-micro .me-word>.silent-e{background:linear-gradient(150deg,#faffec,var(--me-accent));color:#18343b;box-shadow:0 0 18px color-mix(in srgb,var(--me-accent) 65%,transparent),inset 0 2px #fff;opacity:1}
#magic-e-micro .me-word.phonics-blending>.phonics-blend-unit{opacity:.54}#magic-e-micro .me-word.phonics-blending>.phonics-lit{opacity:1;background:#fffdf0;box-shadow:0 0 18px var(--me-accent);text-shadow:none;color:#274455;transform:translateY(-3px)}
#magic-e-micro .me-portal{height:clamp(68px,17vmin,100px);width:100%;display:grid;grid-template-areas:'action';place-items:center;position:relative}#magic-e-micro .me-portal>button{grid-area:action}
#magic-e-micro .me-magic{width:clamp(68px,17vmin,100px);height:clamp(68px,17vmin,100px);border-radius:16px;background:linear-gradient(150deg,#fff7df,var(--me-accent));border:2px solid #fff5d6;color:#294558;font-size:clamp(38px,10.5vmin,67px);font-weight:700;box-shadow:0 0 19px var(--me-accent);transition:transform .49s cubic-bezier(.25,.8,.28,1);z-index:4;opacity:1!important}#magic-e-micro .me-magic.ready{animation:me-glow 1s infinite alternate}
#magic-e-micro .me-compare{display:flex;align-items:center;justify-content:center;gap:9px;font-size:clamp(19px,4.6vmin,30px);line-height:1}#magic-e-micro .me-compare:empty{display:none}#magic-e-micro .me-compare .me-word-listen{display:inline-flex;color:#ffeedb;padding:3px 8px;border-radius:10px;border:1px solid #e8f4e34d;background:#ffffff12}#magic-e-micro .me-compare .me-long-word{color:var(--me-accent)}#magic-e-micro .me-compare .listening{box-shadow:0 0 12px var(--me-accent)}#magic-e-micro .me-arc{pointer-events:none;position:absolute;left:50%;bottom:100%;transform:translateX(-50%);height:38px;overflow:visible;filter:drop-shadow(0 0 5px var(--me-accent))}#magic-e-micro .me-arc path{stroke:var(--me-accent);stroke-width:2.8;stroke-linecap:round;fill:none;stroke-dasharray:1;stroke-dashoffset:0;animation:me-link .6s ease-out both;opacity:.87}@keyframes me-link{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}#magic-e-micro .me-compare small{font-size:clamp(12px,2.8vmin,17px);color:#e3f8ed;display:flex;align-items:center;gap:3px;padding:4px 7px;border-radius:12px;background:#ffffff15}#magic-e-micro .me-compare small svg{width:14px;height:14px}#magic-e-micro .me-symbol{font-size:clamp(36px,10vmin,67px);font-weight:700;color:var(--me-accent);line-height:1}#magic-e-micro .me-compare svg{height:22px;width:22px}
#magic-e-micro .me-silent{display:flex;align-items:center;gap:6px;justify-content:center;color:#d7eced;font-size:clamp(13px,3.1vmin,18px);line-height:1.15}#magic-e-micro .me-silent svg{width:23px;height:23px;color:var(--me-accent)}
#magic-e-micro .me-listen{display:grid;place-items:center;width:clamp(68px,17vmin,100px);height:clamp(68px,17vmin,100px);aspect-ratio:1;border-radius:50%;background:#fffdf7;color:#25404a;border:2px solid #93dce4;box-shadow:0 3px 0 #10223c,0 0 14px #98e4ec44}#magic-e-micro .me-listen svg{width:56%;height:56%}#magic-e-micro .me-listen.listening{box-shadow:0 0 18px var(--me-accent)}
#magic-e-micro .me-flash{position:absolute;pointer-events:none;width:62%;height:4px;top:12%;background:white;box-shadow:0 0 22px 7px var(--me-accent);animation:me-beam .8s ease-out both}
#magic-e-micro .me-foot{display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:auto 56px;gap:0 6px;align-items:center;min-height:56px}#magic-e-micro .me-progress{grid-row:2;grid-column:1;display:flex;gap:5px;justify-content:flex-start}#magic-e-micro .me-progress i{width:10px;height:10px;border-radius:50%;border:1px solid #a7c3c9;box-shadow:none}#magic-e-micro .me-progress .done,#magic-e-micro .me-progress .current{background:var(--me-accent)}#magic-e-micro .me-progress .current{box-shadow:0 0 9px var(--me-accent)}
#magic-e-micro .me-message{font-size:12px;color:#ffdac7;grid-column:1/-1;grid-row:1;min-height:0;pointer-events:none;text-align:center}#magic-e-micro .me-message:empty{display:none}#magic-e-micro .me-next{display:flex;flex-direction:column;gap:2px;justify-content:center;align-items:center;width:clamp(68px,17vmin,100px);height:clamp(68px,17vmin,100px);aspect-ratio:1;border-radius:50%;background:#f3c3da;border:2px solid #ffeff4;color:#39414c;box-shadow:0 0 14px #f8aac866;font-size:clamp(13px,3.8vmin,19px);font-weight:700;line-height:1.05}#magic-e-micro .me-next svg{width:41%;height:41%}#magic-e-micro .me-skip{grid-row:2;grid-column:3;justify-self:end;border-radius:18px;border:1px solid #c7d7d65c;padding:10px;color:#dfeced;font-size:12px}
#magic-e-micro .me-practice{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;justify-content:stretch}#magic-e-micro .me-quiz-action,#magic-e-micro .me-quiz-listen,#magic-e-micro .me-quiz-action .me-next{width:clamp(74px,18vmin,108px);height:clamp(74px,18vmin,108px)}#magic-e-micro .me-clue:empty{min-height:0}#magic-e-micro .me-clue span{color:var(--me-accent);font-size:24px}#magic-e-micro .me-choices{width:100%;display:flex;gap:10px;justify-content:center;align-items:center}#magic-e-micro .me-choice{width:46%;max-width:260px;min-height:82px;border:1px solid #d4e9e8a0;border-radius:17px;background:#13283c99;padding:10px 4px;box-shadow:0 4px 0 #08192c}#magic-e-micro .me-choice .me-word{font-size:clamp(23px,6.6vmin,45px);gap:1px}#magic-e-micro .me-choice .me-word>.phonics-blend-unit{height:auto;min-height:45px;width:auto;min-width:0;padding:3px;border:none;background:none;box-shadow:none;color:#fff5e1}#magic-e-micro .me-choice .me-empty{display:none}#magic-e-micro .me-choice.correct{background:#355d54;box-shadow:0 0 19px #ace3b8;border-color:#c9ffe0;opacity:1}#magic-e-micro .me-choice.wrong{animation:me-shake .4s;border-color:#f4a3b2}
@keyframes me-mote{from{transform:translateY(6px);opacity:.25}to{transform:translateY(-12px);opacity:.7}}@keyframes me-glow{to{box-shadow:0 0 30px 5px var(--me-accent)}}@keyframes me-picture{from{opacity:.2;transform:scale(.88)}to{opacity:1;transform:scale(1)}}@keyframes me-beam{from{opacity:1;transform:scaleX(.12)}to{opacity:0;transform:scaleX(1.3)}}@keyframes me-shake{25%,75%{translate:-5px 0}50%{translate:5px 0}}
@media(max-height:460px) and (min-width:540px){#magic-e-micro .me-panel{width:min(95vw,880px);padding:6px 18px;gap:3px}#magic-e-micro .me-head{grid-template-columns:37px 1fr 37px}#magic-e-micro .me-head.has-book{grid-template-columns:37px 1fr 37px 37px}#magic-e-micro .me-icon{width:37px;height:37px}#magic-e-micro .me-demo{grid-template-columns:35% 1fr;grid-template-rows:auto auto auto minmax(28px,1fr);gap:4px 10px}#magic-e-micro .me-art{grid-column:1;grid-row:1/5}#magic-e-micro .me-caption,#magic-e-micro .me-word-row,#magic-e-micro .me-portal,#magic-e-micro .me-compare,#magic-e-micro .me-silent,#magic-e-micro .me-listen{grid-column:2}#magic-e-micro .me-demo .me-caption{grid-row:1}#magic-e-micro .me-demo .me-word-row{grid-row:2}#magic-e-micro .me-demo .me-compare{grid-row:3}#magic-e-micro .me-demo .me-portal{grid-row:4;grid-column:2;justify-self:end;align-self:end;width:64px;height:64px}#magic-e-micro .me-demo .me-silent{grid-row:4;justify-self:start;margin-right:72px}#magic-e-micro .me-demo .me-listen,#magic-e-micro .me-demo .me-next{grid-area:action;justify-self:center;width:62px;height:62px;padding:0;font-size:13px}#magic-e-micro .me-word>.phonics-blend-unit,#magic-e-micro .me-empty{width:54px;height:59px;font-size:39px}#magic-e-micro .me-magic{width:62px;height:62px;font-size:39px}#magic-e-micro .me-art img{max-height:145px}#magic-e-micro .me-practice{grid-template-columns:35% 1fr;grid-template-rows:auto auto 1fr;gap:6px}#magic-e-micro .me-practice .me-caption{grid-column:1/-1}#magic-e-micro .me-practice .me-quiz-action{grid-column:1;grid-row:2;width:74px;height:74px}#magic-e-micro .me-quiz-action .me-listen,#magic-e-micro .me-quiz-action .me-next{width:74px;height:74px}#magic-e-micro .me-practice .me-clue{grid-column:1;grid-row:3}#magic-e-micro .me-choices{grid-column:2;grid-row:2/4}#magic-e-micro .me-clue img{max-height:85px}#magic-e-micro .me-foot{min-height:44px;grid-template-rows:auto 44px}#magic-e-micro .me-next{padding:0;font-size:13px}}
@media(prefers-reduced-motion:reduce){#magic-e-micro *,#magic-e-micro *:before{animation:none!important;transition:none!important}}
`;
