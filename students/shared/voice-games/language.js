// Shared, deterministic language layer for voice-controlled games.
// Game-specific names, vocabulary and intents belong in the calling game's configuration.
const escapeRegex=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function normalizeSpeech(raw){return String(raw??'').toLowerCase().replace(/\b(?:f|s)\*{2,}(?:ing)?(?=\s|$|[,.!?])/g,' ').replace(/\b(?:fucking|damn|bloody)\b/g,' ').replace(/['’]/g,'').replace(/[^\w\s]/g,' ').replace(/\s+/g,' ').trim();}
export function isNegated(t){return /\b(?:dont|do not|not|never|cannot|cant|wont|shouldnt|should not)\b/.test(normalizeSpeech(t));}
export function createLanguage({names=[],nounAliases={},verbs={},targets=[],colours=[],sizes=[],filler=[]}={}){
 const namePattern=names.length?names.map(n=>escapeRegex(normalizeSpeech(n)).replace(/ /g,'\\s*')).join('|'):'(?!)';
 const leading=new RegExp('^(?:(?:hey|okay|ok|well|so|now|then|please|and|just|yes|yeah|sure)\\s+|(?:'+namePattern+')\\s+|(?:can|could|would|will)\\s+you\\s+|(?:i want you to|id like you to|i would like you to|you can|you have to|you should|you need to)\\s+)');
 const trailing=new RegExp('\\s+(?:again|once more|one more time|please|(?:'+namePattern+')|for me|right now|now|over there|over here|bro|buddy|mate|dude)$');
 const addresses=new RegExp('\\b(?:'+namePattern+')\\b','g');
 const targetSet=new Set(targets),colourSet=new Set(colours),sizeSet=new Set(sizes),fillSet=new Set(filler);
 function clean(raw){let t=normalizeSpeech(raw);if(isNegated(t))return '';for(let i=0;i<8;i++){const b=t;t=t.replace(leading,'').trim().replace(trailing,'').trim();if(b===t)break;}t=t.replace(/^(?:(?:go|come)\s+(?:and\s+)?|(?:go|come)\s+to\s+)(?=(?:get|take|grab|pick|collect|fetch|bring|open|close|read|give|eat|use|look)\b)/,'');return t.replace(/\b(?:a|an|the|this|that|these|those)\s+/g,'').trim();}
 function intentRule(stage,t){const tokens=t.split(' ').map(w=>nounAliases[w]||w),words=new Set(tokens),accepted=[];
 for(const rule of stage.rules||[]){const i=rule.intent;if(!i)continue;const verbWords=verbs[i.verb]||[i.verb];if(!verbWords.some(v=>words.has(v)))continue;const target=i.target||[],rec=i.recipient||[],tool=i.tool||[],q=i.qualifier||[];
 const hasTarget=target.some(v=>words.has(v))||(i.qualifierImpliesTarget===true&&q.some(v=>words.has(v)))||(target.includes('self')&&i.verb==='wake');if(!hasTarget)continue;
 if(rec.length&&!rec.some(v=>words.has(v))||tool.length&&!tool.some(v=>words.has(v))||q.length&&!q.some(v=>words.has(v)))continue;
 const allowed=new Set([...verbWords,...target,...rec,...tool,...q,...fillSet]);if(tokens.some(w=>!allowed.has(w)))continue;
 if(tokens.some(w=>targetSet.has(w)&&!target.includes(w)&&!rec.includes(w)&&!tool.includes(w)))continue;
 if(tokens.some(w=>(colourSet.has(w)||sizeSet.has(w))&&!q.includes(w)))continue;
 accepted.push(rule);}
 return accepted.length===1?accepted[0]:null;}
 function resolveAddressed(raw,resolve,ready=()=>true){const t=normalizeSpeech(raw);if(!t||isNegated(t))return null;const parts=t.split(addresses).filter(x=>x.trim());if(parts.length&&t.search(addresses)>=0){const d=resolve(parts.at(-1).trim());if(d&&ready(d))return {...d,contextual:'addressed command'};}
 const words=clean(raw).split(' ');for(let i=1;i<=Math.floor(words.length/2);i++){const first=words.slice(0,i).join(' '),second=words.slice(i).join(' ');if(first===second){const d=resolve(first);if(d&&ready(d))return {...d,contextual:'repeated command'};}}return null;}
 return {clean,intentRule,resolveAddressed};
}
export function resolveAffirmation(raw,offer,{stage,findRule,ready=()=>true,now=Date.now()}={}){
 if(!offer||offer.stage!==stage||offer.until<now)return null;
 const t=normalizeSpeech(raw);if(!/^(?:(?:now|okay|ok|well) )*(?:yes(?: i can| i will| sure| please)?|sure|of course|okay|ok|i can|i will|alright|all right|no problem|lets do it)$/.test(t))return null;
 const rule=findRule(offer.rule);return rule&&ready({rule})?{rule,text:raw,contextual:'affirmation'}:null;
}
