import {initNavigation} from './phonics-navigation.js?v=nav1';
import {phonicsAccount,loginUrl} from './phonics-account.js?v=starsgate1';
import {library,blendPage} from './library.js?v=blend-hunt2';
import {mountGarden} from './garden.js?v=sky1';
import {mountRegionMap} from './region-map.js?v=realmportraits1';
import {mountDesigner,renderAvatar,normalizeAvatar,defaultAvatar} from './designer.js?v=3';
import {icon} from './icons.js?v=3';
import {mascot,glitter,meadow,picture,chest} from './art.js?v=3';
import {guide} from './phonics.js?v=magic-words1';
import {classicSwim,courses,resolveCourse,sceneFor,migrateMastery,award,nextUnit} from './course.js?v=vowel-words2';
import {mountJourney,label} from './journey.js?v=vowel-words2';
import {reef} from './swim.js?v=3';
import {setSound,silence,speak,chime,warm} from './audio.js?v=3';
import {mountRewardScreen,showRewardNumbers} from '/students/bunny-fox/reward-screen.js';
import {createMenuMusic} from './menu-music.js?v=bamboo1';
import {createBunnyAudio} from '../bunny-fox/audio.js?v=bookturn1';

const $=id=>document.getElementById(id),screen=$('screen'),dialog=$('profiles');
const explore=phonicsAccount()?.preview!==true||new URLSearchParams(location.search).get('classic')!=='1';
document.body.classList.toggle('explore',explore);
const preset=new URLSearchParams(location.search).get('course');
const route=resolveCourse(Object.prototype.hasOwnProperty.call(courses,preset)?courses[preset]:courses.garden).map(u=>!explore&&u.kind==='review'&&u.scene==='reef'?classicSwim:u);
const signedAccount=phonicsAccount();
// Alternative maps are only reachable from the preview account.
const [{mapView},{mountObservatory},{mountStarTrail},{mountIslandGarden}]=signedAccount.preview
 ?await Promise.all([import('./map.js?v=vowel-words2'),import('./observatory.js?v=sky1'),import('./startrail.js?v=sky1'),import('./island-garden.js?v=sky1')])
 :[{},{},{},{}];
const storageKey=signedAccount.preview?'willena-phonics-test-profile:v1':'willena-phonics-genius:v1';
function loadState(){
 const raw=(()=>{try{return JSON.parse(localStorage.getItem(storageKey))||{}}catch{return {}}})();
 const p=Array.isArray(raw.profiles)?raw.profiles.find(p=>p?.id===signedAccount.id):null;
 const profile={...p,id:signedAccount.id,name:String(signedAccount.name||'Player').slice(0,40),avatar:normalizeAvatar(p?.avatar||defaultAvatar()),
   learned:[...new Set((Array.isArray(p?.learned)?p.learned:[]).filter(l=>typeof l==='string'&&/^[a-z]$/.test(l)))],runner:p?.runner===true,swim:p?.swim===true,mastery:migrateMastery(p||{})};
 return {profiles:[profile],active:profile.id,sound:raw.sound!==false};
}
const state=loadState();
const menuMusic=createMenuMusic();menuMusic.sound(state.sound);
// Reuse the existing Bunny Fox effects engine without starting a second score.
let hubFx;
function unlockHubFx(){
 if(!state.sound||document.body.dataset.view!=='home'||document.hidden)return;
 if(!hubFx){hubFx=createBunnyAudio({muteKey:'willena:phonics:hub-fx-muted',fxGain:2.4});if(hubFx.muted)hubFx.setMuted(false)}
 hubFx.unlock();
}
function hubMotionSound(name){
 if(!state.sound||document.hidden||document.body.dataset.view!=='home'||!hubFx)return;
 const at=performance.now();
 Promise.resolve(hubFx.unlock()).then(ready=>{
  if(ready!==false&&performance.now()-at<250&&state.sound&&!document.hidden&&document.body.dataset.view==='home'){
   hubFx.play(name);
   document.body.dataset.hubSfx=name;
   document.body.dataset.hubSfxReady=ready===true?'1':'legacy';
   document.body.dataset.hubSfxCount=String(Number(document.body.dataset.hubSfxCount||0)+1);
  }
 });
}
for(const event of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(event,unlockHubFx,{passive:true,capture:true});
const player=()=>state.profiles.find(p=>p.id===state.active);
const passed=u=>!!player().mastery[u.id];
const pending=()=>nextUnit(route,player().mastery);
let current,serial=0;
function save(){
 try{const old=JSON.parse(localStorage.getItem(storageKey)||'{}');const profiles=Array.isArray(old.profiles)?old.profiles.filter(p=>p?.id!==signedAccount.id):[];localStorage.setItem(storageKey,JSON.stringify({...old,profiles:[...profiles,player()],active:signedAccount.id,sound:state.sound}))}
 catch{$('live').className='notice';$('live').textContent='Saving is off on this device.'}
}
function toolbar(){
 $('profile-name').textContent=player().name;
 $('profile-avatar').innerHTML=renderAvatar(player().avatar);
 $('sound').innerHTML=icon(state.sound?'sound':'mute');
 $('sound').setAttribute('aria-label',state.sound?'Turn sound off':'Turn sound on');
}
function show(name,scene='garden',title=''){
 serial++;
 current?.cancel?.();current=null;silence();
 document.body.dataset.view=name;
 menuMusic.view(name);
 document.body.dataset.scene=scene;
 $('location').textContent=title;
 $('home').hidden=name==='home';
 $('designer').hidden=true;
 $('profile').hidden=true;
 $('sky').style.backgroundPositionX='';
 $('sky').innerHTML=(scene==='reef'?reef():'')+glitter();
 screen.replaceChildren();
 screen.focus({preventScroll:true});
 toolbar();
 return serial;
}

function pager(page,count){
 return `<div class="pager"><button data-page="-1" aria-label="Previous page" ${page===0?'disabled':''}>${icon('prev')}</button>
 <span>${page+1} / ${count}</span>
 <button data-page="1" aria-label="Next page" ${page>=count-1?'disabled':''}>${icon('next')}</button></div>`;
}
function profiles(){
 const list=$('players');list.hidden=false;$('create').hidden=true;$('profiles-title').textContent=signedAccount.preview?'Test mode · no school points':'Willena account';list.replaceChildren();
 const card=document.createElement('div');card.className='person';card.innerHTML=renderAvatar(player().avatar)+'<span></span>';card.querySelector('span').textContent=player().name;list.append(card);
 const link=document.createElement('a');link.className='primary';link.href=signedAccount.preview?'./?student=1&temple=1':loginUrl();link.textContent=signedAccount.preview?'Exit test mode':'Sign in as another student';list.append(link);
}
// Use the ordinary student sign-in page, not a second login form.
// All reward queues are durable and scoped to the account that earned them.
const STUDENT_TREE='/students/phonics-genius/?temple=1';
let switchingStudent=false;
async function switchAccount(onStatus=()=>{}){
 if(switchingStudent)return false;
 if(signedAccount.preview){location.replace(STUDENT_TREE+'&student=1');return true}
 switchingStudent=true;
 save();silence();
 try{
  if(signedAccount.reward_eligible){
   onStatus('진행 상황 저장 중…');
   let timer;
   // Never discard a queued attempt or block a family on a slow connection.
   // Any unconfirmed events stay in that student's local outbox.
   const flush=Promise.allSettled([
    import('./phonics-stage-rewards.js?v=starsgate1').then(m=>m.flushStageRewards()),
    import('./phonics-rewards.js?v=starsgate1').then(m=>m.recoverLostRewards('lost-isles',signedAccount.id))
   ]);
   await Promise.race([flush,new Promise(resolve=>{timer=setTimeout(resolve,4000)})]).finally(()=>clearTimeout(timer));
  }
  onStatus('로그아웃 중…');
  const api=window.WillenaAPI;
  if(!api?.fetch||!api.clearLocalTokens)throw Error('Sign-in service unavailable');
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),10000);
  let response,data;
  try{
   response=await api.fetch('/.netlify/functions/supabase_auth?action=logout',{method:'POST',cache:'no-store',signal:abort.signal});
   data=await response.json();
  }finally{clearTimeout(timeout)}
  if(!response.ok||data?.success!==true)throw Error('Sign-out failed');
  api.clearLocalTokens();
  try{localStorage.setItem('user_logged_out',String(Date.now()))}catch{}
  try{sessionStorage.removeItem('missionModalShownV3');sessionStorage.removeItem('willena:phonics-region-return')}catch{}
  // Replace the switch panel; the shared history controller rehydrates cached pages on Back.
  location.replace('/students/signin.html?next='+encodeURIComponent(STUDENT_TREE));
  return true;
 }catch(e){
  switchingStudent=false;
  onStatus('로그아웃하지 못했어요. 다시 시도해 주세요.');
  return false;
 }
}
function designer(){
 show('studio');
 current={cancel:mountDesigner(screen,{profile:player(),saveAvatar(avatar){
  player().avatar=avatar;save();toolbar();
 },back:home})};
}

function prepare(unit){
 if(!unit)return;
 warm([unit.name,unit.audio,...(unit.examples||unit.units||[]).map(item=>item.audio),
       guide(sceneFor(unit)==='garden'?'What is it?':'Off we go!')]);
}
const replayStops=new WeakMap();
function home(){
 show('home');
 const next=pending()||(explore?replayStops.get(player()):null);
 prepare(next||route[0]);
 if(explore){
  $('location').innerHTML='<img class="pg-hub-logo" src="./phonics-genius-logo.svg?v=1" alt="Phonics Genius" width="718" height="419" decoding="async">';
  const query=new URLSearchParams(location.search),explicit=query.get('temple')==='1'?'temple':query.get('regions')==='1'?'regions':query.get('trail')==='1'?'startrail':query.get('observatory')==='1'?'observatory':query.get('islands')==='1'?'islands':query.get('garden')==='1'?'garden':null;
  let mode=explicit||'temple';try{if(explicit)sessionStorage.setItem('willena:phonics-home',explicit);else mode=sessionStorage.getItem('willena:phonics-home')||mode}catch{}
  const args={profile:player(),route,next,passed,play,soundMap,levels,designer,switchAccount,motionSound:hubMotionSound,soundEnabled:()=>state.sound,toggleSound:()=>{$('sound').click();return state.sound}};
  if(!signedAccount.preview){current=mountRegionMap(screen,args);return;}
  current=query.get('map')==='1'?mapView(screen,{route,next,lap:!pending(),passed,play,soundMap,levels,avatar:renderAvatar(player().avatar)}):(mode==='regions'||mode==='temple')?mountRegionMap(screen,args):mode==='startrail'?mountStarTrail(screen,args):mode==='islands'?mountIslandGarden(screen,args):mode==='garden'?mountGarden(screen,args):mountObservatory(screen,args);
  return;
 }
 screen.innerHTML=`<section class="welcome">
  <div class="title-scene">
   <h1 class="pg-welcome-logo" aria-label="Phonics Genius"><img src="./phonics-genius-logo.svg?v=1" alt="" width="718" height="419" decoding="async"></h1>
   <div class="hill">${meadow()}</div>
   <div class="hero">${mascot('garden')}</div>
   <div class="firefly">${icon('sparkle')}</div>
  </div>
  <nav class="paths" aria-label="Choose how to play">
   <button id="adventure" class="primary"><span class="playmark">${icon('play')}</span><span>Adventure</span>
    <span class="badges">${route.map(u=>`<i class="${passed(u)?'done':u===next?'focus':''}"></i>`).join('')}</span>
   </button>
   <button id="letters" class="sign"><span class="portrait"><img src="./bunny-fox.png" alt=""></span>Letters</button>
   <button id="words" class="sign"><span class="portrait">${mascot('reef')}</span>Words</button>
  </nav>
 </section>`;
 $('adventure').onclick=()=>play(next||route[0],{guided:true,lap:!next});
 $('letters').onclick=()=>levels('garden');
 $('words').onclick=()=>levels('reef');
}
function soundMap(group=-1){
 library({show,screen,play,levels,passed,pager},group);
}
function levels(scene,page=0){
 const water=scene==='reef';
 const list=route.filter(u=>sceneFor(u)===scene);
 const standard=list.filter(u=>u.kind!=='review'),reviews=list.filter(u=>u.kind==='review');
 const pages=Math.ceil(standard.length/4);
 const choices=standard.slice(page*4,page*4+4);
 const review=reviews[0];
 prepare(standard.find(u=>!passed(u))||standard[0]);
 show('levels',scene,water?'Words':'Letters');
 screen.innerHTML=`<section class="levels">
  <div class="host"><h2>${water?'Pigfish Bay':'Bunny Fox’s Garden'}</h2>${explore?`<button class="preview" aria-label="Listen to these ${water?'words':'sounds'}">${mascot(scene)}${icon('sound')}</button>`:mascot(scene)}</div>
  <div class="picks"><div class="tiles">
  ${choices.map((unit,i)=>`<button class="tile" data-level="${i}" aria-label="Play ${unit.text}">
   <span>${label(unit)}</span>
   ${unit.examples?.length?picture(unit.examples[0].word):''}
   ${passed(unit)?icon('star'):''}</button>`).join('')}
  </div><div class="level-foot">${explore&&water?'<button class="primary" id="blend">Blending</button>':''}${pages>1?pager(page,pages):''}
  ${review?`<button id="review" class="primary">${icon(passed(review)?'star':'play')}${review.text}</button>`:''}
  </div></div>
 </section>`;
 const go=unit=>play(unit,{scene,page,direct:explore&&!water});
 screen.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>go(choices[+b.dataset.level]));
 screen.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>levels(scene,page+Number(b.dataset.page)));
 if($('blend'))$('blend').onclick=()=>soundMap(blendPage);
 if(review)$('review').onclick=()=>go(review);
 if(!explore)return void speak([guide(water?'There is something shiny inside.':'Off we go!')]);
 const tiles=[...screen.querySelectorAll('[data-level]')];
 const preview=choices.map((unit,i)=>({src:unit.audio,el:tiles[i]}));
 const next=preview[choices.findIndex(unit=>!passed(unit))];
 next?.el.classList.add('next-stop');
 if(tiles.length===4)screen.querySelector('.tiles').insertAdjacentHTML('afterbegin',
   '<svg class="trail-line" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M24 20 Q50 9 76 30 C112 54 -9 42 24 70 Q50 92 76 80" fill="none" stroke="#fff4be" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10" vector-effect="non-scaling-stroke"/></svg>');
 current={replay:()=>speak(preview)};
 screen.querySelector('.preview').onclick=current.replay;
 if(next)void speak([next]);
}
function play(unit,mode){
 const p=player(),scene=sceneFor(unit),water=scene==='reef';
 const n=show('play',scene,unit.kind==='review'?unit.text:water?'Pigfish Bay':'Bunny Fox’s Garden');
 const back=mode.back||(mode.guided?home:()=>levels(mode.scene,mode.page));
 const wasDone=!pending();
 current=mountJourney(screen,{
  route:mode.pool||route,unit,direct:mode.direct,profile:p,avatar:renderAvatar(p.avatar),guided:mode.guided,paused:()=>dialog.open,back,
  complete(){
   if(serial!==n||p!==player())return;
   award(p,unit);save();
   if(explore&&mode.guided&&mode.lap)replayStops.set(p,route[route.indexOf(unit)+1]);
   reward(unit,mode,back,!wasDone&&!pending());
  }
 });
}
function reward(unit,mode,back,completed){
 const scene=sceneFor(unit),water=scene==='reef';
 const next=mode.lap?route[route.indexOf(unit)+1]:pending();
 const end=completed||mode.guided&&!next;
 show('reward',scene);
 screen.innerHTML=`<section class="celebrate">
 <div class="gift">${mascot(scene)}${water||end?chest:picture(unit.examples?.[0]?.word||'sun')}</div>
 <div class="proud"><h2>${end?'World 1 complete!':unit.kind==='review'?'You did it!':label(unit)}</h2>
 <div id="stars"></div><div class="actions">
 <button id="repeat" aria-label="Play again">${icon('again')}</button>
 <button id="continue" class="primary"></button>
 </div></div></section>`;
 const gift=screen.querySelector('.gift');
 gift.classList.add('open');
 // Worlds Beyond's presentation only. Never touch points, Jelly or rewards APIs.
 mountRewardScreen($('stars'));
 showRewardNumbers({stars:3});
 $('rewardCelebration').hidden=false;
 $('rewardScore').hidden=true;$('endJelly').hidden=true;
 const onward=mode.guided&&next;
 if(onward)prepare(next);
 $('continue').innerHTML=onward?`${next.kind==='review'?next.text:'Next '+next.text}${icon('next')}`:
   mode.guided?`${icon('home')} Home`:`${icon('map')} ${water?'Words':'Letters'}`;
 $('continue').onclick=onward?()=>play(next,mode):back;
 if(mode.library)$('continue').innerHTML=icon('map')+' Map';
 if(explore&&mode.guided){
  $('continue').innerHTML=icon('map')+' Journey';
  $('continue').onclick=home;
 }
 $('repeat').onclick=()=>play(unit,mode);
 chime('complete');
 const cue=guide(end?'You saved the day. Well done!':unit.kind==='review'?'You completed the mission!':'Wonderful.');
 current={replay:()=>speak(explore&&unit.audio&&!end?[unit.audio,...(water?[guide('There it is!')]:[])]:unit.audio?[cue,unit.audio]:[cue])};
 current.replay();
}

$('profile').onclick=()=>{silence();profiles();dialog.showModal()};
$('close').innerHTML=icon('close');
$('close').onclick=()=>dialog.close();
$('home').innerHTML=icon('home');$('home').onclick=home;
$('designer').innerHTML=icon('pencil')+'<span>Me Designer</span>';
$('designer').onclick=designer;
$('sound').onclick=()=>{
 state.sound=!state.sound;save();setSound(state.sound);menuMusic.sound(state.sound);hubFx?.setMuted(!state.sound);if(state.sound)unlockHubFx();toolbar();
 if(state.sound){if(current?.replay)current.replay();else{chime();prepare(pending())}}
 else current?.muted?.();
};
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)silence();
 else if(!dialog.open)current?.replay?.();
});
window.addEventListener('pagehide',silence);
initNavigation('hub');setSound(state.sound);save();home();


export const firstPaint=current?.firstPaint;
