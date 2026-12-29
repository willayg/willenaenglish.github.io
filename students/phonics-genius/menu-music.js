// One reusable menu music element: v1 and v2 play in sequence, not simultaneously.
const TRACKS=[
 "https://get-audio-urls.willena.workers.dev/audio/awakening-v1--dde302584b34dc361cec69c3b0420e0ec8787dba541f86effa49f5848e7a4f63.mp3",
 'https://get-audio-urls.willena.workers.dev/audio/awakening-v2.mp3'
];
export function createMenuMusic(){
 const audio=new Audio();
 audio.id='phonics-menu-music';audio.hidden=true;audio.playsInline=true;
 audio.preload='none';audio.loop=false;audio.volume=.17;
 document.body.append(audio);
 let index=0,active=false,enabled=true,away=false,failed=0,pending=null,loaded=false;
 const wanted=()=>active&&enabled&&!away&&!document.hidden;
 function loadTrack(){
  audio.src=TRACKS[index];audio.dataset.track=String(index+1);loaded=true;
 }
 function sync(){
  if(!wanted()){audio.pause();return}
  if(!loaded)loadTrack();
  if(!audio.paused||pending)return;
  try{
   const attempt=audio.play();pending=attempt;
   Promise.resolve(attempt).catch(()=>{}).finally(()=>{
    if(pending===attempt)pending=null;
    if(!wanted())audio.pause();
   });
  }catch{pending=null}
 }
 function advance(){index=(index+1)%TRACKS.length;pending=null;loadTrack();sync()}
 audio.addEventListener('ended',()=>{failed=0;advance()});
 audio.addEventListener('playing',()=>{failed=0;if(!wanted())audio.pause()});
 // If a file fails, try the other once. Do not spin if the network is offline.
 audio.addEventListener('error',()=>{pending=null;if(wanted()&&++failed<TRACKS.length)advance()});
 const retry=()=>{if(wanted()&&audio.error){failed=0;pending=null;loadTrack()}sync()};
 // Mobile browsers require a trusted gesture to start audio. Reuse the same
 // unlocked element when it advances; blocked autoplay never blocks the hub.
 for(const type of ['pointerdown','touchend','click','keydown'])document.addEventListener(type,retry,{passive:true,capture:true});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',()=>{away=true;sync()});
 window.addEventListener('pageshow',()=>{away=false;sync()});
 return {view(name){active=name==='home';sync()},sound(on){enabled=!!on;sync()}};
}
