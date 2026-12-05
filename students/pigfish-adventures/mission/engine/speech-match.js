// Contextual, local-only speech recovery. Never changes an already understood command.
const negation=/\b(?:dont|do not|not|never|cannot|cant|wont|shouldnt|should not)\b/;
const normal=t=>String(t||'').toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();
const aliases={
 sock:['song','songs','fox','foxes','sok','socks','stock','stocks','suck','shock','sack','sox','soc'],
 box:['fox','foxes','blocks','bocks','bock','books','book','boxes','bucks'],
 key:['kee','tea','ki','keys','k e y','knee'],
 crown:['clown','crowns','clowns','cown','crown'],
 crab:['clab','clap','crabs','grab','crap'],
 duck:['duk','ducks','dock','dog'],
 letter:['later','letters','leter'],
 map:['mop','maps','mat'],
 door:['dore','doors','doll'],
 octopus:['octupus','octopuss','octopuses','octopus'],
 king:['kings','kin','qing']
};
const known=new Set(Object.keys(aliases));
const action=/\b(?:get|take|pick|grab|collect|eat|swallow|give|hand|pass|offer|bring|return|deliver|open|unlock|close|wear|use|read|wake|tickle|talk|ask|look|put|squeeze|squeak)\b/;
const replaceToken=(t,from,to)=>t.replace(new RegExp('\\b'+from+'\\b','g'),to);
function repairs(raw,context){
 const t=normal(raw);if(!t||negation.test(t)||!action.test(t)||t.split(' ').length>12)return [];
 const allowed=new Set(context||[]),output=[];
 // Fox is an ambiguous recognition result: the verb decides whether box or sock is plausible.
 const boxAction=/\b(?:open|close|unlock)\b/.test(t);
 const sockAction=/\b(?:get|take|pick|grab|collect|eat|swallow|give|hand|pass|offer|bring|wear)\b/.test(t);
 for(const word of t.split(' ')){
  if(known.has(word))continue;
  for(const target of allowed){
   if(target==='box'&&!boxAction)continue;
   if(target==='sock'&&!sockAction)continue;
   if(aliases[target]?.includes(word))output.push({text:replaceToken(t,word,target),from:word,to:target});
  }
 }
 return output;
}
const signature=d=>d?.rule?'rule:'+d.rule.id:d?.cmd?'cmd:'+d.cmd+':'+(d.item||''):'';
export function chooseSpeech(alternatives,{resolve,ready=()=>true,context=[]}){
 const list=alternatives.map(a=>typeof a==='string'?{text:a}:a).filter(a=>String(a.text||'').trim());
 if(!list.length)return {method:'ignored',reason:'empty'};
 if(negation.test(normal(list[0].text)))return {method:'ignored',reason:'negated'};
 const exact=list.map((a,index)=>({text:a.text,index,decision:resolve(a.text),method:index?'alternative':'exact'})).filter(v=>v.decision);
 const direct=exact.find(v=>ready(v.decision));if(direct)return direct;
 // Allow a single plausible object-word correction, only when the current world supports the resulting action.
 for(let index=0;index<list.length;index++){
  const candidates=repairs(list[index].text,context).map(p=>({...p,index,decision:resolve(p.text),method:'context-correction'})).filter(v=>v.decision&&ready(v.decision));
  const unique=new Set(candidates.map(c=>signature(c.decision)));
  if(unique.size===1)return candidates[0];
 }
 // A valid command whose object is not available can still get a gentle contextual response.
 if(exact.length)return {...exact[0],method:'blocked'};
 return {method:'ignored',reason:'unrecognized'};
}
