// Deterministic conversational language. World adapters supply executable candidates.
export function conversationalText(raw){
 let t=String(raw??'').toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
 // Positive suggestions are not negation; remove only this specific construction.
 t=t.replace(/^(?:(?:okay|ok|well|so|yes|yeah|right|now|please) )*why dont (?:we|you) /,'')
 .replace(/ why dont (?:we|you)$/,'').replace(/ shall we$/,'').replace(/ shall i$/,'');
 if(/\b(?:dont|do not|not|never|cannot|cant|wont|shouldnt|should not|didnt)\b/.test(t))return '';
 if(/\b(?:said|says|told|asked|pretend|if|whether|instead of)\b/.test(t))return '';
 for(let i=0;i<5;i++){const prev=t;t=t.replace(/^(?:okay|ok|well|so|yes|yeah|right|now|please|then|just|oh|hey|pigfish|pig fish|pick fish|big fish) /,'')
 .replace(/^(?:lets|let us|shall we|shall i|can we|could we|should we|can i|could i|may i|can you|could you|would you mind|do you mind|would you|will you|how about|what about|i think (?:we should|ill|i will)|i think|i would like to|id like to|i want to|i need to|i will|ill|we should|we can|we could|perhaps we should|maybe we should|perhaps|maybe|you should|you can|you need to|let me|let him|let her) /,'')
 .replace(/ (?:please|together|for me|right now|shall we|why dont we|pigfish|pig fish)$/,'').trim();if(prev===t)break;}
 return t;
}
export function createContextMemory(){
 let scene=null,focus=[],partner=null,pending=null;
 return {
  sync(id){if(scene!==id){scene=id;focus=[];partner=null;pending=null;}},
  clear(){scene=null;focus=[];partner=null;pending=null;},
  mention(ids,who){for(const id of ids.filter(Boolean)){focus=focus.filter(x=>x!==id);focus.unshift(id);}if(who&&who!=='narrator')partner=who;},
  focus(){return focus.slice(0,8);},partner(){return partner;},
  clarify(value){pending=value?{...value,until:Date.now()+60000}:null;},
  pending(){return pending&&pending.until>Date.now()?pending:null;}
 };
}
const families=[
 ['acquire',/^(?:(?:give|hand|pass|bring|send) (?:me|us) (.+)|(?:give|hand|pass|bring|send) (.+) to (?:me|us)|(?:have|take|grab|get|collect|fetch|accept|receive|pick up|taking|getting|grabbing|collecting|picking up) (.+)|pick (.+) up|(?:hand|handing|pass|passing) (.+) over|(?:hand|pass) over (.+)|(?:want|need) (.+))$/],
 ['inspect',/^(?:(?:have|take) a (?:look|peek) (?:at|inside|in) (.+)|(?:look at|look inside|look in|check out|check|inspect|examine|see|read|reading|looking at) (.+)|(?:see|find out) what(?:s| is) (?:inside|in) (.+)|(?:wonder|i wonder) what(?:s| is) (?:inside|in) (.+)|what does (.+) say)$/],
 ['open',/^(?:open|opening|opens|unlock) (.+)$/],
 ['transfer',/^(?:give|giving|gives|hand|pass|deliver|return|offer) (.+)$/],
 ['eat',/^(?:eat|eating|swallow) (.+)$/],
 ['wear',/^(?:wear|wearing|put on|try on) (.+)$/],
 ['wake',/^(?:wake up|wake|waking up|awaken) (.+?)(?: up)?$/],
 ['travel',/^(?:go|head|swim|move|walk) (?:back|back there|back to (?:the )?(?:forest|boxes|kelp forest))$/]
];
export function parseContextSpeech(raw){
 const t=conversationalText(raw);if(!t)return null;
 for(const [intent,re] of [...families].sort((a,b)=>(a[0]==='inspect'?-1:0)-(b[0]==='inspect'?-1:0))){const m=t.match(re);if(m)return {intent,reference:(m.slice(1).find(Boolean)||'').trim(),text:t};}
 if(/^(?:have a look|take a look|have a peek|look inside|read it|see whats inside|see what is inside)$/.test(t))return {intent:'inspect',reference:'it',text:t};
 return null;
}
const tidy=t=>t.replace(/\b(?:the|a|an|my|your|his|her|our|some|please)\b/g,' ').replace(/\s+/g,' ').trim();
const pronoun=/^(?:it|that|this|one|that one|this one|him|her|them|those|these|those ones|these ones)$/;
const plural=/^(?:all(?: of)? (?:the )?(?:boxes|chests|them|those|these)|(?:boxes|chests|them|those|these)(?: all| one by one)?|all|(?:the )?rest|remaining (?:boxes|chests)|other (?:boxes|chests)|both(?: of them)?|all the rest)$/;
export function resolveContextSpeech(raw,{memory,candidates,group,clarify}){
 const q=parseContextSpeech(raw),t=conversationalText(raw);if(!t)return null;
 const pending=memory.pending();
 if(pending){const name=tidy(t).replace(/ one$/,'');const match=pending.options.filter(c=>c.aliases.some(a=>tidy(a)===name||tidy(a).split(' ').includes(name)));if(match.length===1&&candidates.some(c=>c.id===match[0].id&&c.key===match[0].key))return {...candidates.find(c=>c.id===match[0].id&&c.key===match[0].key).decision,text:raw,contextual:'clarification answer'};}
 if(!q)return null;
 let ref=tidy(q.reference),intent=q.intent;
 let options=candidates.filter(c=>c.intents.includes(intent));
 if(intent==='travel')return options.length===1?{...options[0].decision,text:raw,contextual:'context travel'}:null;
 // Transfer direction is explicit: to me/us = acquire, to him/her/actor = transfer.
 if(intent==='transfer'){
  const suffix=ref.match(/^(.+?) (?:back )?to (.+)$/);
  if(suffix){ref=suffix[1];const recipient=suffix[2];options=options.filter(c=>c.recipients?.includes(recipient));}
  else {const prefix=ref.match(/^(him|her|pirate|crab|king|messenger) (.+)$/);if(prefix){ref=prefix[2];options=options.filter(c=>c.recipients?.includes(prefix[1]));}}
 }
 if(!options.length)return null;
 if(intent==='open'&&/\band\b/.test(ref)){
  const names=ref.split(/\s+and\s+/).map(x=>x.replace(/\s+(?:boxes|chests|box|chest)$/,'').trim());
  if(names.length>=2&&names.length<=4){
   const found=names.map(n=>options.filter(c=>c.group==='box'&&c.aliases.includes(n)));
   if(found.every(a=>a.length===1)&&new Set(found.map(a=>a[0].id)).size===found.length)return group(found.map(a=>a[0]).filter(c=>!c.done),raw);
  }
 }
 if(intent==='open'&&plural.test(ref)){
  const all=options.filter(c=>c.group==='box'&&!c.done);
  if(/^both/.test(ref)&&all.length!==2)return null;
  if(all.length||options.some(c=>c.group==='box'))return group(all,raw);
 }
 if(intent==='open'&&/^(?:another|next|other|different) (?:one|box|chest)$/.test(ref)){
  const rest=options.filter(c=>c.group==='box'&&!c.done);return rest.length?{...rest[0].decision,text:raw,contextual:'another object'}:group([],raw);
 }
 const isRef=pronoun.test(ref);
 if(isRef){options=options.filter(c=>!c.done);const f=memory.focus();const best=f.map(id=>options.filter(c=>c.id===id)).find(a=>a.length===1);
  // Group/plural references must never resolve to a single object.
  if(/^(them|those|these|those ones|these ones)$/.test(ref))return null;
  if(best)options=best;
 }else{
  // Match complete noun phrases, not arbitrary substrings.
  const matches=options.filter(c=>c.aliases.some(a=>tidy(a)===ref));
  if(matches.length)options=matches;else if(intent==='open'||intent==='inspect'){const color=ref.match(/^(?:red|blue|yellow|gold|golden|small|little|big|large|medium|middle)(?: one| box| chest)?$/);if(color)options=options.filter(c=>c.aliases.includes(color[0].split(' ')[0]));else return null;}else return null;
 }
 if(options.length===1)return {...options[0].decision,text:raw,contextual:'semantic context'};
 if(options.length>1&&(isRef||/^(?:box|chest)$/.test(ref)))return clarify(options.filter(c=>!c.done).length?options.filter(c=>!c.done):options,raw);
 return null;
}

// Only split explicit action clauses; "red and blue boxes" is a single noun phrase.
export function splitActionClauses(raw){
 const text=conversationalText(raw);if(!text||text.split(' ').length>36)return null;
 const chunks=text.split(/\s+(?:and then|then|and)\s+(?=(?:please |just |lets |let us |we should |i will |ill )?(?:open|unlock|take|pick|get|grab|collect|fetch|read|look|inspect|check|give|hand|pass|return|go|swim|move|wake|eat|wear|put|use|dance|sing|close|stop)\b)/);
 return chunks.length>1&&chunks.length<=4?chunks:null;
}
