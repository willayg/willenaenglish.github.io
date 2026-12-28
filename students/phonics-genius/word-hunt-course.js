// Shared word-bank selection. All entries use the existing Bunny Fox recording
// catalogue. Six per run; one word from each magic-e family plus two vowel
// teams, or two each of CVC, digraph and consonant-blend words.
export const TOMB_DEFAULT=['cake','kite','hope','cube','rain','boat'];
export const ALIEN_DEFAULT=['ship','ring','jump','train','duck','fish'];
const magicA=['cake','cape','cane','cave','gate','lake','mate','tape','snake'];
const magicI=['bike','bite','hide','kite','pine','ride','time'];
const magicO=['bone','code','cone','home','hope','nose','note','rope','rose'];
const magicU=['cube','cute','fuse','mule','tube','tune'];
const teams=['rain','sail','train','day','stay','play','tree','green','sheep','feet','sea','eat','leaf','beach','boat','coat','road','grow','show','snow'];
const cvc=['cat','map','hat','bat','fan','jam','bed','red','pen','net','pet','pig','sit','pin','win','lip','dog','hot','pot','log','sun','cup','bug','run','hug'];
const digraph=['ship','shop','fish','dish','chip','chin','chat','chick','thin','this','ring','sing','song','king','duck','neck','kick'];
const blends=['jump','tent','train','green','snake','grow','stay','play'];
export const TOMB_GROUPS=[magicA,magicI,magicO,magicU,teams,teams];
export const ALIEN_GROUPS=[cvc,cvc,digraph,digraph,blends,blends];
export const TOMB_WORDS=[...new Set(TOMB_GROUPS.flat())];
export const ALIEN_WORDS=[...new Set(ALIEN_GROUPS.flat())];
export function explicitHuntWords(query){
 const requested=(query||'').toLowerCase().split(/[ ,]+/).filter(Boolean);
 return requested.length&&requested.length<=8&&requested.every(w=>TOMB_WORDS.includes(w)||ALIEN_WORDS.includes(w))?requested:null;
}
export function validHuntRun(words,groups){
 return Array.isArray(words)&&words.length===6&&new Set(words).size===6&&words.every(w=>groups.flat().includes(w))
}
function pick(list,rng){return list[Math.min(list.length-1,Math.floor(rng()*list.length))]}
export function chooseHuntWords(groups,previous=[],rng=Math.random){
 const chosen=[];for(const family of groups){
  const available=family.filter(w=>!chosen.includes(w));
  const fresh=available.filter(w=>!previous.includes(w));
  chosen.push(pick(fresh.length?fresh:available,rng))
 }return chosen
}
// Save the chosen run and progress in one record under the profile's realm key.
// Never roll the dice again on refresh. Legacy fixed-run progress can migrate.
export function getHuntRun(saved,legacy,groups,defaultWords,rng=Math.random){
 if(validHuntRun(saved?.words,groups))return {words:saved.words.slice(),progress:saved};
 if(Number.isInteger(legacy?.round)&&legacy.round>0&&legacy.sequence===defaultWords.join('')&&legacy.round<=defaultWords.join('').length&&Number.isInteger(legacy.wordDone)&&legacy.wordDone>=0&&legacy.wordDone<=defaultWords.length)return {words:defaultWords.slice(),progress:legacy};
 return {words:chooseHuntWords(groups,[],rng),progress:null}
}
// Keep collected duplicate letters deterministic on reload. A matching
// letter is valid regardless of which identical orb was chosen.
export function validatedTaken(word,amount,taken){
 const fallback=Array.from({length:amount},(_,i)=>i);
 if(!Array.isArray(taken)||taken.length!==amount||new Set(taken).size!==amount||taken.some(i=>!Number.isInteger(i)||i<0||i>=word.length))return fallback;
 const sorted=s=>[...s].sort().join('');
 return sorted(taken.map(i=>word[i]))===sorted(word.slice(0,amount))?taken.slice():fallback
}
