// Scene-scoped recognition of clear beginner English. No arbitrary keyword commands.
const norm=raw=>String(raw||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9\s?!.,]/g,' ').replace(/\s+/g,' ').trim();
const words=t=>t.replace(/[?!.,]/g,' ').replace(/\s+/g,' ').trim();
const invalid=/\b(?:dont|do not|never|cannot|cant|wont|shouldnt|not|if|unless|imagine|pretend|suppose|said|says|what if|maybe we could)\b/;
const intro=/^(?:(?:oh|ok|okay|hi|hello|hey|please|pigfish|king|shark|pirate|octopus|me|i|we|you|lets|let us)\s+)+/;
const polish=t=>words(t).replace(intro,'').replace(/\b(?:now|please|pigfish)\b$/,'').trim();
function passage(s){const f=s.flags[3];if(f.octopusAngry)return {hint:'She is upset. Say sorry first.',speaker:'octopus'};if(!f.octopusAwake)return {hint:'We cannot sneak past her. She is guarding the locked door. Wake her and ask her to move.',speaker:'narrator'};if(!f.octopusMoved)return {rule:'moveOctopus'};if(!f.doorOpen)return {hint:s.inventory.includes('key')?'The door is locked. Try your key.':'The door is locked. We need the golden key.',speaker:'octopus'};if(!s.inventory.includes('crown'))return {hint:s.eaten==='crown'?'The crown is inside Pigfish! Can you get it back?':'The door is open. Take the crown.',speaker:'narrator'};return {rule:'leave'};}
export function beginnerIntent(raw,s){
 const full=norm(raw),t=words(full),f=s.flags[s.stage],has=id=>s.inventory.includes(id),p=polish(full);
 // Sneaking is a proposed alternative, never silently converted into waking her.
 if(s.stage===3&&!f.octopusAwake&&/^(?:shh|shush|quiet|be quiet)\b/.test(t)&&/^(?:(?:shh|shush|quiet|be quiet)\s+)+(?:go quiet dont wake|(?:go|swim|sneak) past (?:her|the octopus)(?: please)?|dont wake(?: her| the octopus)?)$/.test(t))return passage(s);
 if(invalid.test(t)||/["“”‘]|(?:^|\s)'[^']+'(?:\s|$)/.test(String(raw)))return null;
 // Normalize short repetitions without dropping meaningful words.
 const repeat=p.replace(/\b(\w+)(?:\s+\1\b)+/g,'$1').trim();
 if(s.stage===0){
  if(/^(?:open (?:the )?door|door open)$/.test(repeat))return {rule:'door'};
  if(/^(?:letter (?:gimme|give me)|(?:gimme|give me) (?:the )?letter|take (?:the )?letter)$/.test(repeat))return {rule:'takeLetter'};
  if(/^(?:read|reed) (?:(?:the |king |kings )?letter|it(?: (?:the |king |kings )?letter)?)$/.test(repeat)){
   if(has('letter'))return {rule:'readLetter'};
   if(f.doorOpen)return {hint:'Take the letter first, then read it.',speaker:'narrator'};
  }
 }
 if(s.stage===1||s.stage===2||s.stage===3){
  if(/^(?:go|swim) (?:go )?(?:forward|onward|onwards|forwards|on)$/.test(repeat))return {rule:'leave'};
 }
 if(s.stage===2){
  if(/^(?:go|swim) (?:to )?(?:the )?(?:magic )?cave$/.test(repeat))return {rule:'leave'};
  if(/^(?:here (?:is )?(?:your |the )?(?:stinky |smelly |other )?sock(?: i give you)?|give (?:you |shark |pirate )?(?:the |your )?(?:stinky |smelly )?sock)$/.test(repeat))return {rule:'giveSock'};
  if(/^(?:take|get|collect) (?:the )?map$/.test(repeat))return {rule:'takeMap'};
  const clauses=full.split(/[?!.,]+/).map(polish).filter(Boolean);
  if(clauses.some(c=>/^(?:take|get|collect) (?:the )?map$/.test(c))&&clauses.every(c=>/^(?:map for me|thank you|thanks|(?:take|get|collect) (?:the )?map|crown on map maybe)$/.test(c)))return {rule:'takeMap'};
 }
 if(s.stage===3){
  // Pass requests can include a short explanation of the mission, but not other actions.
  const base='(?:excuse me(?: octopus)?|(?:(?:me|i|we) (?:need|want)(?: to)? |(?:me|i|we) |(?:can|could|may|would) (?:i|we) )?(?:go|get|swim|walk) (?:past (?:you|her|the octopus)|through(?: the door)?|into (?:the )?cave)|(?:can|could|would) you (?:please )?(?:let (?:me|us) (?:pass|past|through)|move(?: (?:a )?little| aside| over)?)|you move(?: (?:a )?little| aside| over)?|let (?:me|us) (?:pass|past|through))';
  const passageRE=new RegExp('^(?:'+base+')(?: please| now)?$');
  const clauses=full.split(/[?!.,]+/).map(words).filter(Boolean);
  const reason=/^(?:(?:me|i|we|pigfish) )?(?:(?:need|want)(?: to)? )?(?:help (?:the )?king|(?:find|look for) (?:the )?(?:king|kings) crown|look for (?:the )?crown|(?:need|want) (?:the )?crown)(?: please)?$/;
  if(clauses.some(c=>passageRE.test(c))&&clauses.every(c=>passageRE.test(c)||reason.test(c)||/^(?:hi|hello|thanks|thank you)$/.test(c)))return passage(s);
  if(/^excuse me(?: octopus)? (?:(?:me|i|we|pigfish) )?(?:need|want)(?: to)? help (?:the )?king$/.test(t))return passage(s);
  if(/^(?:use|try) (?:the )?(?:gold|golden )?key$/.test(repeat)||/^(?:use|try) (?:the )?gold key$/.test(repeat))return {rule:'unlock'};
  if(/^(?:hello )?(?:crown )?(?:king |kings )?crown where$/.test(t))return {hint:!f.octopusMoved?'The crown may be behind this door. Ask the octopus to move aside.':!f.doorOpen?'The crown may be behind the locked door. Try your key.':'Look inside the cave for the crown.',speaker:'octopus'};
 }
 if(s.stage===4){
  if(/^(?:give (?:you |the king )?(?:your |the )?crown(?: back)?|here (?:is )?(?:your |the )?crown)$/.test(repeat))return {rule:'finish'};
  const clauses=full.split(/[?!.,]+/).map(words).filter(Boolean);
  const offer=/^(?:(?:i|me|pigfish) )?give (?:you )?(?:your |the )?crown(?: back)?$/;
  if(clauses.some(c=>offer.test(c))&&clauses.every(c=>offer.test(c)||/^(?:king hello|hello king|king|here|it in cave|it was in the cave|you like my duck too|you like my duck)$/.test(c)))return {rule:'finish'};
 }
 return null;
}
