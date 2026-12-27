// Phonics Genius owns guest playback. Student assignment/audio sessions require
// authentication and track attempts. Only play existing files, on one reusable
// element so the first tap also unlocks subsequent prompts in mobile browsers.
import {playStudentSfx} from '/students/shared/student-sfx.js';
const player=new Audio();
// Keep the single reusable speech element attached so mobile playback and
// live media events are observable. No visible control or student data.
player.id='phonics-speech';player.hidden=true;player.preload='auto';player.playsInline=true;document.body?.append(player);
player.dataset.status='idle';
let generation=0,finish,focus,enabled=true;
const buffer=new Map();
export function warm(urls){
 if(!enabled)return;
 for(const src of new Set(urls)){
  if(!src || buffer.has(src))continue;
  const clip=new Audio();
  clip.preload='auto';
  clip.src=src;
  buffer.set(src,clip);
  if(buffer.size>14)buffer.delete(buffer.keys().next().value);
 }
}
export function silence(){
 generation++;
 focus?.classList.remove('speaking');focus=null;
 document.body.classList.remove('talking');
 finish?.(false);
 player.pause();
}
export function setSound(on){enabled=on;silence()}
export function chime(name='star'){if(enabled)playStudentSfx(name,{volume:.25})}

function clip(src){
 player.dataset.clip=src.startsWith('data:')?'inline-audio':src;player.dataset.status='loading';player.dataset.time='0';
 return new Promise(resolve=>{
  const done=ok=>{
   if(finish!==done)return;
   clearTimeout(timer);
   player.onended=player.onerror=player.onplaying=player.ontimeupdate=null;
   player.dataset.time=String(player.currentTime||0);player.dataset.status=ok?'ended':player.dataset.status==='error'?'error':'interrupted';
   finish=null;
   if(!ok)player.pause();
   resolve(ok);
  };
  // Allow a cold mobile connection to finish. Track playback separately
  // from the network wait so an arriving clip is never cut off mid-sound.
  let timer=setTimeout(()=>done(false),12000);
  player.onplaying=()=>{
   player.dataset.status='playing';
   clearTimeout(timer);
   timer=setTimeout(()=>done(false),Math.max(4200,(player.duration||0)*1000+1000));
  };
  finish=done;
  player.src=src;
  player.onended=()=>done(true);
  player.onerror=()=>{player.dataset.status='error';done(false)};player.ontimeupdate=()=>{player.dataset.time=String(player.currentTime||0)};
  try{player.play().catch(()=>{if(finish===done){player.dataset.status='error';done(false)}})}catch{player.dataset.status='error';done(false)}
 });
}
// Completion is separate from cancellation. A missing clip reveals the visual
// cue. A cancelled sequence cannot play or advance a newer screen.
export async function speak(steps){
 silence();
 const token=generation;
 let ok=enabled;
 for(const step of steps){
  if(!enabled)break;
  const {src,el}=typeof step==='string'?{src:step}:step;
  if(!src)continue;
  step.start?.();
  focus=el;
  el?.classList.add('speaking');
  document.body.classList.add('talking');
  const played=await clip(src);
  if(token!==generation)return null;
  el?.classList.remove('speaking');focus=null;
  document.body.classList.remove('talking');
  ok=ok&&played;
 }
 return ok;
}
