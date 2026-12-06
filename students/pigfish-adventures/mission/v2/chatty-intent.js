// Conservative scene-aware action clauses: chatter cannot create an action by keyword alone.
const norm=s=>String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const imperative={
 0:{wake:"wake up(?: pigfish)?|get (?:up|out of bed)",door:"open (?:the )?door|come in",takeLetter:"(?:take|collect|pick up|give me|may i have) (?:the |a )?letter",readLetter:"read (?:the )?letter(?: (?:out loud|together))?|read it(?: (?:out loud|together))?",leave:"(?:go|swim) (?:forward|onward|on|out|outside)|go find (?:the |a )?crown|go"},
 1:{red:"open (?:the )?(?:big |large )?red (?:box|chest)",blue:"open (?:the )?(?:little |small )?blue (?:box|chest)",yellow:"open (?:the )?yellow (?:box|chest)",takeDuck:"(?:take|collect|pick up|put) (?:the |my )?(?:rubber |toy )?duck(?: in (?:my|our|the) bag)?|put (?:him|it) in (?:my|our|the) bag",takeKey:"(?:take|collect|pick up) (?:the )?(?:golden )?key",takeSock:"(?:take|collect|pick up) (?:the )?(?:smelly |stinky )?sock",leave:"(?:go|swim) (?:forward|onward|on|out|outside)|go"},
 2:{giveSock:"give (?:the |my |your )?(?:smelly |stinky )?sock to (?:the )?(?:pirate|shark|captain)|give (?:the )?(?:pirate|shark) (?:the |my |your )?sock|here(?:'s| is) (?:your |the )?(?:other |smelly |stinky )?sock|you can have it|you can have (?:the |your )?sock|give it to you",takeMap:"(?:take|collect|pick up|look at|read) (?:the |your )?(?:treasure )?map",goBack:"go back(?: to (?:the )?(?:forest|kelp forest))?",leave:"(?:go|swim) (?:forward|onward|on)|go to (?:the )?(?:magic )?cave|follow (?:the )?map|go"},
 3:{wakeOctopus:"wake (?:up )?(?:the )?octopus|wake (?:her|the octopus) up",moveOctopus:"excuse me|(?:let|allow) (?:me|us) (?:pass|past|through|in)|(?:get|go|swim) past you|move (?:aside|over|out of (?:the )?way)|go into (?:the )?cave",unlock:"use (?:the )?(?:golden )?key(?: to open (?:the )?door)?|unlock (?:the )?door|open (?:the )?door with (?:the )?key",takeCrown:"(?:take|collect|pick up) (?:the )?(?:golden )?crown",leave:"(?:go|swim) (?:forward|onward|on)|go (?:back )?to (?:the )?(?:palace|king)|go"},
 4:{finish:"give (?:the |your )?(?:golden )?crown to (?:the )?king|give (?:the )?king (?:the |his )?crown|here(?:'s| is) (?:your |the )?crown|return (?:the |your )?crown|give it back(?: to you)?|give it to you|you can have (?:your |the )?crown"}
};
const lead=/^(?:(?:oh|okay|ok|well|please|then|now|also|pigfish|buddy|pirate|shark|captain|your majesty|messenger|octopus|hey|hi|hello)\s+)+/;
const request=/^(?:(?:can|could|would|may) (?:you|i|we) (?:please )?|i (?:want|need|would like) (?:you )?to |let's |let us |we can |please )/;
const unsafe=/\b(?:if|unless|suppose|imagine|pretend|what if|might|maybe we could|would have|should have|said|says|say the words|tell me to|asked me to|example|quote)\b/;
const negative=/\b(?:don't|do not|never|cannot|can't|won't|shouldn't|mustn't|not|no longer)\b/;
const quoted=/["“”‘]|(?:^|\s)'[^']+'(?:\s|$)/;
export function unsafeCommand(raw){const t=norm(raw);return quoted.test(String(raw))||(/^(?:if|unless|suppose|imagine|pretend|what if|don't|do not|never|please don't|please do not|please never)\b/.test(t))||/^(?:i|he|she|they|you) (?:said|says|say|asked|told)\b/.test(t)||t.split(/[.!?;]+/).some(sentence=>/\b(?:if|unless|suppose|imagine|pretend|what if|i wonder if|i was told|he told me|she told me|i heard someone say)\b/.test(sentence)&&sentence.includes(','));}
function parts(raw){return norm(raw).replace(/\b(and then|then)\b/g,';').replace(/\s+(?=(?:wow(?: wow)?|buddy we can|thank you|thanks mister|i hope it)\b)/g,';').split(/[.!?;,]+|\band\s+(?=(?:let's|let us|please|can you|could you|read it|read the letter|give it back|give the crown|take the|open the|use the|go to)\b)/).map(x=>x.trim()).filter(Boolean);}
function strip(t){return t.replace(lead,'').replace(request,'').replace(lead,'').replace(/\s+(?:please|buddy|pigfish|captain|mister|your majesty)$/,'').trim();}
function ruleAt(t,stage){for(const [id,p] of Object.entries(imperative[stage]||{}))if(new RegExp('^(?:'+p+')$').test(t))return id;return null;}
export function chatPlan(raw,s,{duckVisible=false}={}){
 if(unsafeCommand(raw))return {unsafe:true};
 const pieces=parts(raw),hits=[],seen=new Set();let stage=s.stage,duckMention=false,sockMention=false,crownMention=s.inventory.includes('crown');
 for(const original of pieces){
  const t=strip(original);if(unsafe.test(original)||negative.test(original)||quoted.test(original))continue;
  duckMention ||= /\b(?:duck|quackers)\b/.test(original);sockMention ||= /\bsock\b/.test(original);crownMention ||= /\bcrown\b/.test(original);
  let id=ruleAt(t,stage);
  // A pronoun needs a unique, currently relevant referent.
  if(id==='takeDuck'&&/^put (?:him|it)\b/.test(t)&&(!duckMention||!duckVisible))id=null;
  if(id==='giveSock'&&/^(?:you can have it|give it to you)$/.test(t)&&(!sockMention||!s.inventory.includes('sock')))id=null;
  if(id==='finish'&&/\bit\b/.test(t)&&!crownMention)id=null;
  if(!id)continue;
  if(stage===0&&id==='readLetter'&&/^read it/.test(t)&&!s.inventory.includes('letter')&&!hits.some(x=>x.rule==='takeLetter'))continue;
  // Excuse me + a more specific request are one action, not two.
  const k=stage+':'+id;if(seen.has(k))continue;
  hits.push({stage,rule:id,phrase:original});seen.add(k);
  if(id==='leave')stage++;
  if(id==='goBack')stage=1;
  if(hits.length===3)break;
 }
 // Do not route a command after a contradictory negation of the same action.
 for(const p of pieces){if(!negative.test(p))continue;const q=p.replace(/^(?:please )?(?:don't|do not|never)\s+/,'');if(q!==p&&hits.some(h=>ruleAt(strip(q),h.stage)===h.rule))return {unsafe:true};}
 return hits.length?{hits}:null;
}
export function sceneAside(raw,s,duckVisible){const t=norm(raw),has=x=>s.inventory.includes(x);if(s.stage===1&&(has('duck')||duckVisible)&&/\b(?:duck|quackers|squeak|quack)\b/.test(t)&&/\b(?:name|squeak|quack|swim|funny|cute)\b/.test(t))return {speaker:'narrator',line:/\bname\b/.test(t)?'A fine name for a rubber duck! Squeak!':'Squeak! This duck is very good at floating.'};if(/\b(?:pizza|bacon|donuts?|doughnuts?)\b/.test(t)&&/\b(?:like|dream|eat|love|want)\b/.test(t)&&t.length<180)return {speaker:s.stage===2?'pirate':s.stage===3?'octopus':s.stage===4?'king':'narrator',line:s.stage===2?'Pizza? Only if it comes with extra seaweed!':s.stage===3?'I prefer a lovely nap to a doughnut.':'A delicious thought! Even fish can dream.'};if(s.stage===2&&/\b(?:treasure map|where (?:is|the) (?:the )?palace)\b/.test(t))return {speaker:'pirate',line:s.flags[2].friend?'Follow my map to the cave, then take the crown to the palace.':'Find my sock and I will show you the way.'};if(s.stage===4&&/\b(?:how did|how come)\b.*\bcrown\b|\bhow did it get\b/.test(t))return {speaker:'king',line:'A strong current swept it away. I am very glad you found it.'};return null;}
