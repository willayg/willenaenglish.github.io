// Lightweight, deterministic assistance. State and hint content belong to each story.
export function repairJoinedWords(raw){
 return String(raw??'').replace(/\b(red|blue|yellow|green|purple|pink|black|white|orange|brown|golden|small|little|big|large|medium)(box|boxes|chest|chests)\b/gi,'$1 $2');
}
export function createNarrativeGuide({clock=Date.now,threshold=2,cooldown=8000}={}){
 let key='',misses=0,level=0,last=-Infinity,question=null;
 function sync(next){if(next!==key){key=next;misses=0;level=0;last=-Infinity;question=null;}}
 return {
 sync,clear(){key='';misses=0;level=0;last=-Infinity;question=null;},
 miss(){misses++;return misses>=threshold&&clock()-last>=cooldown;},
 hint(explicit=false){if(!explicit&&clock()-last<cooldown)return null;last=clock();misses=0;return level++;},
 ask(value){question=value?{...value,until:clock()+60000}:null;},
 answer(text){if(!question||question.until<clock())return null;const t=String(text??'').toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim().replace(/^(?:(?:well|okay|ok|oh|yes|yeah|i think|i guess|its|it is|thats) )+/,'').replace(/ (?:i think|i guess|of course|right)$/,'');if(!t||/\b(?:not|dont|never|cant|cannot|no)\b/.test(t))return null;return question.answers?.find(a=>new RegExp('^(?:'+a.p+')$','i').test(t))||null;}
 };
}
export function likelyAttempt(raw){
 const t=String(raw??'').toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
 return t.length>0&&t.split(' ').length<=30&&!/\b(?:dont|do not|not|never|cant|cannot|wont|didnt|said|told)\b/.test(t)&&/^(?:(?:okay|ok|well|oh|so|hey|please|pigfish|pig fish|pick fish|big fish|lets|let us|can you|can i|could you|could we|would you|shall we|should we|how about we|i want to|i think|i will|ill|we should|we can|you should|just) )*(?:what|where|who|which|why|how|open|close|give|take|get|pick|grab|eat|wake|read|go|swim|look|find|move|run|put|use|help|sleep|inspect|check|ask|talk|return|bring|unlock|kick|punch|kiss|hug)\b/.test(t);
}
