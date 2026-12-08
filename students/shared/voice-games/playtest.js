// Explicitly opt-in text diagnostics; optional transport receives only newly recorded events.
export function createPlaytest({storage,context,version='shared1',gameId='voice-game',storageKey,format='voice-game-playtest-v1',limit=700,maxAgeMs=Infinity,onChange=()=>{},onEntry=()=>{}}){
 const key=storageKey||gameId+'-playtest-transcript-v1';
 let enabled=false,entries=[],seq=0,lastSaveOk=true;
 const prune=()=>{if(maxAgeMs!==Infinity)entries=entries.filter(e=>Date.parse(e.time)>Date.now()-maxAgeMs);};
 try{const saved=JSON.parse(storage.getItem(key)||'[]');if(Array.isArray(saved))entries=saved.slice(-limit);seq=entries.reduce((n,e)=>Math.max(n,Number(e.id)||0),0);prune();}catch{}
 function persist(){prune();try{storage.setItem(key,JSON.stringify(entries));lastSaveOk=true;}catch{lastSaveOk=false;}onChange({enabled,count:entries.length,last:entries.at(-1)});}
 function add(type,data={},explicit=false){if(!enabled&&!explicit)return null;const entry={id:++seq,time:new Date().toISOString(),type,...context(),...data};entries.push(entry);if(entries.length>limit)entries=entries.slice(-limit);persist();if(enabled)try{onEntry(entry);}catch{}return entry.id;}
 function toggle(){if(enabled){add('session-stop');enabled=false;persist();}else{enabled=true;add('session-start',{version});}return enabled;}
 function clear(){entries=[];seq=0;try{storage.removeItem(key);}catch{}persist();}
 function exportText(){prune();return JSON.stringify({format,gameId,version,exportedAt:new Date().toISOString(),note:'Browser STT text only; unrecognized sounds may have no transcript. Review before sharing.',entries},null,2);}
 return {add,addExplicit:(type,data)=>add(type,data,true),toggle,clear,exportText,get lastSaveOk(){return lastSaveOk;},get enabled(){return enabled;},get count(){prune();return entries.length;},refresh:persist};
}
