import {getModelAudio,prefetchAudio} from '../sentence-genius/speech.js?v=bunny-audio1';
// One reusable HTML audio element, unlocked on the game's Start gesture.
// Audio comes from the existing Sentence Genius MP3 cache, not browser TTS.
export function createSentencePlayer(onActive=()=>{}){
 const player=new Audio();player.preload='auto';player.setAttribute('playsinline','');let ticket=0,pending=null,primed=false;
 function stop(){ticket++;if(pending)pending(false);try{player.pause();player.currentTime=0}catch{}onActive(false)}
 function unlock(){if(primed)return;primed=true;
  // A short silent PCM clip unlocks the reusable media element without audible output.
  player.src='data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQQAAACAgICA';
  try{void player.play().catch(()=>{primed=false})}catch{primed=false}
 }
 function prefetch(items){prefetchAudio(items)}
 async function speak(text){
  stop();const id=ticket;onActive(true);
  return new Promise(resolve=>{
   let done=false,timer;
   function finish(ok){if(done)return;done=true;clearTimeout(timer);player.onended=null;player.onerror=null;player.onpause=null;if(pending===finish){pending=null;try{player.pause()}catch{}onActive(false)}resolve(ok)}
   pending=finish;timer=setTimeout(()=>finish(false),15000);
   void (async()=>{try{const ready=await getModelAudio(text);if(done||id!==ticket)return;player.src=ready.url;player.onended=()=>finish(true);player.onerror=()=>finish(false);await player.play()}catch(e){console.warn('[Bunny Fox] sentence MP3 unavailable',e);finish(false)}})();
  });
 }
 return {unlock,stop,speak,prefetch};
}
