export function fresh(m){return {version:1,mission:m.id,stage:0,flags:m.stages.map(s=>({...s.initial})),inventory:[],delivered:[],secrets:[],eaten:null,last:null,complete:false};}
export function load(m,storage){try{const d=JSON.parse(storage.getItem('pigfish-mission-'+m.id)||'null');if(d?.version===1&&d.mission===m.id&&Number.isInteger(d.stage)&&d.stage>=0&&d.stage<m.stages.length&&Array.isArray(d.flags)&&d.flags.length===m.stages.length&&Array.isArray(d.inventory)&&Array.isArray(d.secrets))return {...d,delivered:Array.isArray(d.delivered)?d.delivered:[]};}catch{}return fresh(m);}
export function save(s,storage){try{storage.setItem('pigfish-mission-'+s.mission,JSON.stringify(s));}catch{}}
export function check(s,c){if(c.startsWith('!'))return !check(s,c.slice(1));if(c.startsWith('has:'))return s.inventory.includes(c.slice(4));return Boolean(s.flags[s.stage][c]);}
export function hint(m,s){if(s.eaten)return 'Something is inside Pigfish. Can you get it back?';if(s.complete)return 'Well done! You can keep exploring.';return m.stages[s.stage].hints.find(([c])=>check(s,c))?.[1]||'Look around. What can you do?';}
export function clean(raw){let t=String(raw).toLowerCase().replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();if(/\b(dont|do not|not|never|cannot|cant|wont)\b/.test(t))return '';for(let i=0;i<8;i++){const b=t;t=t.replace(/^(?:(?:hey|okay|ok|well|so|now|then|please|and|just|yes|yeah|sure)\s+|(?:pig|pick|big)\s*fish\s+|(?:can|could|would|will)\s+you\s+|(?:i want you to|id like you to|i would like you to|you can|you have to|you should|you need to)\s+)/,'').trim().replace(/\s+(?:again|once more|one more time|please|(?:pig|pick|big)\s*fish|for me|right now|now)$/,'').trim();if(b===t)break;}return t.replace(/\b(?:a|an|the|this|that|these|those)\s+/g,'').trim();}
const nounAliases={socks:'sock',stocking:'sock',stockings:'sock',crabs:'crab',pirates:'pirate',boxes:'box',chest:'box',chests:'box',doors:'door',keys:'key',ducks:'duck',letters:'letter',maps:'map',crowns:'crown',octopuses:'octopus',octopi:'octopus',kings:'king'};
const verbs={give:['give','gives','giving','offer','offers','hand','hands','pass','passes','bring','return','deliver'],take:['take','takes','taking','get','gets','getting','grab','grabs','pick','collect','accept'],open:['open','opens','opening','unlock'],read:['read','reads','reading'],wake:['wake','wakes','waking','wakeup','awaken','tickle'],unlock:['use','uses','using','unlock','open','put'],talk:['talk','speak','ask','tell','greet'],wear:['wear','wearing','put','try'],bow:['bow','bowing']};
const targets=new Set(['sock','duck','key','letter','crown','map','door','box','octopus','king','pirate','crab','him','poop','poo','self']);
const colours=new Set(['red','blue','yellow','green','purple','pink','black','white','orange','brown']);
const sizes=new Set(['small','little','big','large','medium','middle','tiny','huge']);
const filler=new Set(['to','for','with','in','on','at','up','back','over','out','of','and','my','your','his','her','our','their','it','that','this','there','one','some','other','gold','golden','rubber','smelly','treasure','please','now','pigfish','pig','fish','want','you','me','i','have','can','should','need','the','a','an']);
export function intentRule(stage,t){
 const tokens=t.split(' ').map(w=>nounAliases[w]||w), words=new Set(tokens);
 // Unfamiliar nouns/verbs are not silently discarded; ambiguous or conflicting commands do not advance puzzles.
 const accepted=[];
 for(const rule of stage.rules){
  const i=rule.intent;if(!i)continue;
  const verbWords=verbs[i.verb]||[i.verb];if(!verbWords.some(v=>words.has(v)))continue;
  const target=i.target||[],rec=i.recipient||[],tool=i.tool||[],q=i.qualifier||[];
  const hasTarget=target.some(v=>words.has(v))||(target.includes('box')&&q.some(v=>words.has(v)))||(target.includes('self')&&i.verb==='wake');
  if(!hasTarget)continue;
  if(rec.length&&!rec.some(v=>words.has(v)))continue;
  if(tool.length&&!tool.some(v=>words.has(v)))continue;
  if(q.length&&!q.some(v=>words.has(v)))continue;
  const allowed=new Set([...verbWords,...target,...rec,...tool,...q,...filler]);
  // Permit only the words needed for this intent, including benign connectors.
  if(tokens.some(w=>!allowed.has(w)))continue;
  if(tokens.some(w=>targets.has(w)&&!target.includes(w)&&!rec.includes(w)&&!tool.includes(w)))continue;
  if(tokens.some(w=>(colours.has(w)||sizes.has(w))&&!q.includes(w)))continue;
  accepted.push(rule);
 }
 return accepted.length===1?accepted[0]:null;
}
export function findRule(m,s,raw){const t=clean(raw);if(!t)return null;const stage=m.stages[s.stage];return stage.rules.find(r=>new RegExp('^(?:'+r.p+')$','i').test(t))||intentRule(stage,t);}
export function unlock(s,id){if(id&&!s.secrets.includes(id)){s.secrets.push(id);return true;}return false;}
export function apply(m,s,r){if(!r||r.need?.some(c=>!check(s,c)))return {ok:false,line:hint(m,s)};if(r.give?.some(i=>s.eaten===i))return {ok:false,line:'That is inside Pigfish. Can you get it back?'};if(r.give?.some(i=>s.delivered.includes(i)))return {ok:false,line:'You already gave that away.'};Object.assign(s.flags[s.stage],r.set||{});for(const item of r.give||[])if(!s.inventory.includes(item))s.inventory.push(item);for(const item of r.take||[]){s.inventory=s.inventory.filter(x=>x!==item);if(!s.delivered.includes(item))s.delivered.push(item);}const secret=unlock(s,r.secret)?r.secret:null;if(Number.isInteger(r.next))s.stage=r.next;if(r.complete)s.complete=true;return {ok:true,line:r.line,speaker:r.speaker,anim:r.anim,target:r.target,secret,travel:Number.isInteger(r.next)};}
