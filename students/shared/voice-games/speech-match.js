// Contextual, local-only speech recovery. Never changes an already understood command.
const negation=/\b(?:dont|do not|not|never|cannot|cant|wont|shouldnt|should not)\b/;
const normal=t=>String(t||'').toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
const action=/\b(?:get|take|pick|grab|collect|eat|swallow|give|hand|pass|offer|bring|return|deliver|open|unlock|close|wear|use|read|wake|tickle|talk|ask|look|put|squeeze|squeak)\b/;
const replaceToken=(t,from,to)=>t.replace(new RegExp('\\b'+from+'\\b','g'),to);
function repairs(raw,context,aliases,allowCorrection){
 const known=new Set(Object.keys(aliases));
 const t=normal(raw);if(!t||negation.test(t)||!action.test(t)||t.split(' ').length>12)return [];
 const allowed=new Set(context||[]),output=[];
 for(const word of t.split(' ')){
  if(known.has(word))continue;
  for(const target of allowed){
   if(!allowCorrection(target,t))continue;
   if(aliases[target]?.includes(word))output.push({text:replaceToken(t,word,target),from:word,to:target});
  }
 }
 return output;
}
const signature=d=>d?.rule?'rule:'+d.rule.id:d?.cmd?'cmd:'+d.cmd+':'+(d.item||''):'';
export function chooseSpeech(alternatives,{resolve,ready=()=>true,context=[],aliases={},allowCorrection=()=>true}){
 const list=alternatives.map(a=>typeof a==='string'?{text:a}:a).filter(a=>String(a.text||'').trim());
 if(!list.length)return {method:'ignored',reason:'empty'};
 if(negation.test(normal(list[0].text)))return {method:'ignored',reason:'negated'};
 const exact=list.map((a,index)=>({text:a.text,index,decision:resolve(a.text),method:index?'alternative':'exact'})).filter(v=>v.decision);
 const direct=exact.find(v=>ready(v.decision));if(direct)return direct;
 // Allow a single plausible object-word correction, only when the current world supports the resulting action.
 for(let index=0;index<list.length;index++){
  const candidates=repairs(list[index].text,context,aliases,allowCorrection).map(p=>({...p,index,decision:resolve(p.text),method:'context-correction'})).filter(v=>v.decision&&ready(v.decision));
  const unique=new Set(candidates.map(c=>signature(c.decision)));
  if(unique.size===1)return candidates[0];
 }
 // A valid command whose object is not available can still get a gentle contextual response.
 if(exact.length)return {...exact[0],method:'blocked'};
 return {method:'ignored',reason:'unrecognized'};
}
