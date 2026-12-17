import {getModelAudio,prefetchAudio,getBunnyModelAudio,prefetchBunnyAudio} from '../sentence-genius/speech.js?v=bunny-audio2';
const customSentences=new Set(["A beaver can make a nest.","A butterfly is smaller than an eagle.","A cheetah is faster than a lion.","Add some sugar to the bowl.","An eagle can fly high.","Are we going to see a show?","Are you going to take a camera?","Did she wash the dishes?","Did you clear the table?","Did you see the town hall?","Do you eat vegetables?","Do you want to do a puzzle?","Don't run inside the hallway.","He didn't find any coins.","He didn't water the plants.","He is going to make a card.","He isn't going to go snorkeling.","He sometimes goes swimming.","How many tomatoes do we need?","How much butter do we need?","How often do you exercise?","I always wash my hands.","I cleaned my room yesterday.","I don't like scary dramas.","I drink water every day.","I go to school by car.","I like watching cartoons.","I saw an old stone wall.","I'm going to pack my swimsuit.","I'm going to visit a castle.","Let's make some lemonade.","Mix the flour and milk.","My grandma had an old comb.","My parents prepared food.","Our gym is next to the field.","Please chop the onions.","Please don't shout.","She bought a wooden bowl.","She can make a bracelet.","She goes to bed early.","She goes to school on foot.","She washed the car.","She's going to take a boat trip.","The giant tortoise is very slow.","The lion is stronger than the sloth.","The octopus has eight arms.","There are some mushrooms.","There isn't any milk.","There was a theater in the town.","They are going to stay at a campsite.","They decorated the house.","This puzzle is difficult.","We are going to go hiking.","We invited our grandparents.","We must be kind at school.","We need some flour.","We play outside after school.","We should share our things.","We walked through the gate.","We went for a walk yesterday.","We went to the market yesterday.","Which animal is the fastest?","You must listen in class.","You should be careful."]);
const hasCustom=text=>customSentences.has(String(text||'').trim());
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
 function prefetch(items){prefetchBunnyAudio(items.filter(x=>hasCustom(x?.en)));prefetchAudio(items.filter(x=>!hasCustom(x?.en)))}
 async function speak(text){
  stop();const id=ticket;onActive(true);
  return new Promise(resolve=>{
   let done=false,timer;
   function finish(ok){if(done)return;done=true;clearTimeout(timer);player.onended=null;player.onerror=null;player.onpause=null;if(pending===finish){pending=null;try{player.pause()}catch{}onActive(false)}resolve(ok)}
   pending=finish;timer=setTimeout(()=>finish(false),15000);
   void (async()=>{try{const ready=await (hasCustom(text)?getBunnyModelAudio(text):getModelAudio(text));if(done||id!==ticket)return;player.src=ready.url;player.onended=()=>finish(true);player.onerror=()=>finish(false);await player.play()}catch(e){console.warn('[Bunny Fox] sentence MP3 unavailable',e);finish(false)}})();
  });
 }
 return {unlock,stop,speak,prefetch};
}
