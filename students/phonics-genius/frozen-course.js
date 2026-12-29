// Balanced, genuinely decodable three-letter words with dedicated Bunny Fox audio.
// Use a single saved course per profile; allow the previous five-word course
// to reach its ending before a replay draws a fresh ten-word course.
import {registeredWordAudio} from './voices.js?v=lesson1';
export const FROZEN_LEGACY=Object.freeze(['cat','bed','pig','dog','sun']);
const banks=[
 ['cat','sat','bat','hat','mat','pat','rat','tap','cap','map','nap','man','can','pan','fan','jam','dam','gap'],
 ['bed','red','led','pet','net','jet','wet','ten','pen','men','den','hen','leg','peg','beg','web'],
 ['sit','hit','pit','fit','bit','kit','pin','bin','fin','win','tin','pig','big','dig','wig','fig','lip','tip'],
 ['pot','dot','hot','cot','lot','dog','fog','log','jog','hop','mop','pop'],
 ['sun','run','fun','bug','hug','mug','jug','rug','cut','hut','nut','tub','cub','rub','cup']
];
export const FROZEN_FAMILIES=Object.freeze(banks.map(row=>Object.freeze(row.filter(w=>registeredWordAudio(w)))));
const bank=FROZEN_FAMILIES.flat();
export function validFrozenWords(words){
 if(!Array.isArray(words)||words.length!==10||new Set(words).size!==10||!words.every(w=>bank.includes(w)))return false;
 return FROZEN_FAMILIES.every(f=>words.filter(w=>f.includes(w)).length===2)
}
export const legacyFrozenWords=words=>Array.isArray(words)&&words.join('|')===FROZEN_LEGACY.join('|');
export function chooseFrozenWords(previous=[],rng=Math.random){
 const chosen=[];
 for(const family of FROZEN_FAMILIES){
  const fresh=family.filter(w=>!previous.includes(w)),pool=[...fresh];while(pool.length<2)pool.push(...family.filter(w=>!pool.includes(w)));
  for(let j=0;j<2;j++){const pick=Math.min(pool.length-1,Math.floor(rng()*pool.length));chosen.push(pool.splice(pick,1)[0])}
 }
 for(let j=chosen.length-1;j>0;j--){const k=Math.min(j,Math.floor(rng()*(j+1)));[chosen[j],chosen[k]]=[chosen[k],chosen[j]]}
 return chosen
}
function validProgress(s,words){
 return Number.isInteger(s?.round)&&s.round>=0&&s.round<=words.join('').length&&s.sequence===words.join('')&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=13&&Number.isInteger(s.wordDone)&&s.wordDone>=0&&s.wordDone<=words.length&&s.round>=s.wordDone*3&&s.round<=Math.min(words.length*3,(s.wordDone+1)*3)
}
export function getFrozenRun(saved,legacy,rng=Math.random){
 if((validFrozenWords(saved?.words)||legacyFrozenWords(saved?.words))&&validProgress(saved,saved.words))return {words:saved.words.slice(),progress:saved};
 if(validProgress(legacy,FROZEN_LEGACY)&&legacy.round>0)return {words:FROZEN_LEGACY.slice(),progress:legacy};
 return {words:chooseFrozenWords([],rng),progress:null}
}
export function explicitFrozenWords(query){
 const requested=(query||'').toLowerCase().split(/[ ,]+/).filter(Boolean);
 return requested.length&&requested.length<=10&&new Set(requested).size===requested.length&&requested.every(w=>bank.includes(w))?requested:null
}
