import {normalizeSpeech,isNegated} from './language.js?v=2';

// Declarative keyword groups: each group needs one of its phrases, but unrelated words are free.
// Match whole words only; never invent a missing verb, recipient, tool, or conflicting target.
const words=t=>normalizeSpeech(t).replace(/\b(?:a|an|the|this|that|these|those)\s+/g,'').trim();
const has=(t,p)=>(' '+t+' ').includes(' '+words(p)+' ');
const matches=(t,group)=>group.some(p=>has(t,p));
export function recoverKeywordIntent(raw,{specs=[],resolve,ready=()=>true,targets=[],clean=words}={}){
 const t=words(raw);
 if(!t||isNegated(raw)||/\b(?:didnt|did not|wasnt|isnt|arent|couldnt|wouldnt|no)\b/.test(t)||/\b(?:said|told|heard|quoted|means|meaning|how do you say|what does|what if|why did)\b/.test(t))return null;
 // If the player gives two distinct instructions, execute the first available clause only.
 // Do not split compound verbs such as "go and get", or combined colours/objects.
 const split=t.match(/^(.+?) (?:and then|then|and) (?=(?:wake|wakes|open|opens|unlock|take|takes|get|gets|grab|collect|pick|fetch|give|gives|hand|pass|read|reads|eat|swallow|use|wear|put|punch|hit|hug|kiss|tickle|dance|sing|go|swim|move|fart|poop)\b)/);
 if(split&&!/\b(?:go|come)$/.test(split[1])){
  const first=resolve(split[1]);
  if(first&&ready(first))return {decision:{...first,text:raw,contextual:'keyword intent',matchedIntent:'first-clause'},blocked:false};
  const recovered=recoverKeywordIntent(split[1],{specs,resolve,ready,targets,clean});
  if(recovered?.decision&&!recovered.blocked)return {...recovered,decision:{...recovered.decision,text:raw}};
 }
 const input=clean(raw)||t,mentioned=targets.filter(p=>has(t,p));
 const found=[];
 for(const spec of specs){
  if(!spec.groups.every(group=>matches(t,group)||matches(input,group)))continue;
  if(spec.exclude?.some(p=>has(t,p)))continue;
  if(mentioned.some(p=>!(spec.targets||[]).includes(p)))continue;
  const d=resolve(spec.command);
  if(!d)continue;
  found.push({spec,d});
 }
 if(!found.length)return null;
 const unique=new Map();
 for(const f of found)if(!unique.has(f.spec.id))unique.set(f.spec.id,f);
 const all=[...unique.values()];
 const surviving=all.filter(f=>!all.some(other=>other!==f&&other.spec.supersedes?.includes(f.spec.id)));
 if(surviving.length!==1)return {ambiguous:true};
 const {spec,d}=surviving[0];
 return {decision:{...d,text:raw,contextual:'keyword intent',matchedIntent:spec.id},blocked:!ready(d)};
}

// Bounded exact-phrase recovery for existing tricks and character interactions.
// A recognized multiword command can have a conversational prefix or suffix.
export function recoverEmbeddedCommand(raw,{resolve,ready=()=>true,clean=words,accept=()=>true,signature=d=>d.rule?.id||d.cmd}={}){
 const t=words(raw);if(!t||isNegated(raw)||/\b(?:didnt|did not|wasnt|isnt|arent|couldnt|wouldnt|no|said|told|heard|quoted|means|meaning|what if|what does)\b/.test(t))return null;
 const q=clean(raw)||t,parts=q.split(' ');
 if(parts.length>24||parts.length<2)return null;
 const candidates=[];
 for(let len=parts.length-1;len>=1;len--){
  for(let i=0;i+len<=parts.length;i++){
   const phrase=parts.slice(i,i+len).join(' '),d=resolve(phrase);
   if(d&&ready(d)&&accept({decision:d,phrase,full:q,before:parts.slice(0,i).join(' '),after:parts.slice(i+len).join(' ')}))candidates.push({d,phrase,len});
  }
 }
 if(!candidates.length)return null;
 const longest=Math.max(...candidates.map(c=>c.len));
 const best=candidates.filter(c=>c.len===longest);
 if(new Set(best.map(c=>signature(c.d))).size!==1)return null;
 // Do not let a shorter, separate instruction be mistaken for extra wording.
 const chosen=best[0];
 if(candidates.some(c=>signature(c.d)!==signature(chosen.d)&&!has(chosen.phrase,c.phrase)))return null;
 return {...chosen.d,text:raw,contextual:'embedded command',matchedPhrase:chosen.phrase};
}
