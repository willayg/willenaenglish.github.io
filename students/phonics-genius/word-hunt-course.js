// Shared word-bank selection. Tombs samples long vowels; Sporelands is
// exclusively consonant-cluster practice, with five onset and five ending
// blend words per run. All alien clips refer to existing Bunny Fox recordings.
export const TOMB_DEFAULT=['cake','kite','hope','cube','rain','boat'];
export const ALIEN_DEFAULT=['black','frog','spin','spring','twin','jump','milk','nest','hand','belt'];
const magicA=['cake','cape','cane','cave','gate','lake','mate','tape','snake'];
const magicI=['bike','bite','hide','kite','pine','ride','time'];
const magicO=['bone','code','cone','home','hope','nose','note','rope','rose'];
const magicU=['cube','cute','fuse','mule','tube','tune'];
const teams=['rain','sail','train','day','stay','play','tree','green','sheep','feet','sea','eat','leaf','beach','boat','coat','road','grow','show','snow'];
const initialL=['black','clap','flag','glad','plant','slide'];
const initialR=['brush','crab','drum','frog','grin','press','trip'];
const initialS=['scab','skip','smile','snail','spin','stop','swim'];
const initialTriple=['scrub','splash','spring','street','squid','shrimp','three'];
const initialMixed=['twin','train','tree','green','grow','play','stay','snake','snow'];
const finalNasal=['jump','hand','sink','tent','bench'];
const finalLiquid=['bulb','cold','elf','milk','film','help','belt'];
const finalStop=['act','lift','kept','desk','crisp','nest'];
const finalAll=[...finalNasal,...finalLiquid,...finalStop];
export const TOMB_GROUPS=[magicA,magicI,magicO,magicU,teams,teams];
export const ALIEN_GROUPS=[initialL,initialR,initialS,initialTriple,initialMixed,finalNasal,finalLiquid,finalStop,finalAll,finalAll];
export const TOMB_WORDS=[...new Set(TOMB_GROUPS.flat())];
export const ALIEN_WORDS=[...new Set(ALIEN_GROUPS.flat())];
// Every example below was verified as an existing R2 Bunny Fox recording.
export const ALIEN_WORD_AUDIO=Object.freeze({
 "black": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_bl.mp3",
 "clap": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_cl.mp3",
 "flag": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_fl.mp3",
 "glad": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_gl.mp3",
 "plant": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_pl.mp3",
 "slide": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sl.mp3",
 "brush": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_br.mp3",
 "crab": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_cr.mp3",
 "drum": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_dr.mp3",
 "frog": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_fr.mp3",
 "grin": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_gr.mp3",
 "press": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_pr.mp3",
 "trip": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_tr.mp3",
 "scab": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sc.mp3",
 "skip": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sk.mp3",
 "smile": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sm.mp3",
 "snail": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sn.mp3",
 "spin": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sp.mp3",
 "stop": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_st.mp3",
 "swim": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_sw.mp3",
 "twin": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_tw.mp3",
 "scrub": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_scr.mp3",
 "splash": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_spl.mp3",
 "spring": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_spr.mp3",
 "street": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_str.mp3",
 "squid": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_squ.mp3",
 "shrimp": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_shr.mp3",
 "three": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_initial_blend_thr.mp3",
 "act": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_ct.mp3",
 "lift": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_ft.mp3",
 "bulb": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lb.mp3",
 "cold": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_ld.mp3",
 "elf": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lf.mp3",
 "milk": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lk.mp3",
 "film": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lm.mp3",
 "help": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lp.mp3",
 "belt": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_lt.mp3",
 "jump": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_85f8bd02213891bfc48898c469d4c46c013ce347.mp3",
 "hand": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_nd.mp3",
 "sink": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_nk.mp3",
 "tent": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_3f2bfa863dcf4e02f970601a3f20db04ec3cad1e.mp3",
 "kept": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_pt.mp3",
 "desk": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_sk.mp3",
 "crisp": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_sp.mp3",
 "nest": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_st.mp3",
 "bench": "https://get-audio-urls.willena.workers.dev/audio/bunny_fox_v4_phonics_final_blend_nch.mp3",
 "train": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_02f65abee29468168575722f89a445622e8a2bde.mp3",
 "tree": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-tree--c06aef87ce63bdf95ce1907805111a3e56328fd30e629502bc83f732acef3900.mp3",
 "green": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_cd6ec2b3c39c9634459374d0a406c9205b23899d.mp3",
 "grow": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_843114df1d2df2d23e8f8317b2aced7ef76b1551.mp3",
 "play": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-play--12423179f3ad127141beec427c3d23dd1bda4b05f3392a8c966cb24e6782f031.mp3",
 "stay": "https://get-audio-urls.willena.workers.dev/audio/game_voice_worlds_beyond_d318ab76f230553b550d57c308fcc9cf00715118.mp3",
 "snake": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-snake--9898f80e1ec674afdec802292dddb728d430049bfde082c3772d16128035fee8.mp3",
 "snow": "https://get-audio-urls.willena.workers.dev/audio/bunny-fox-phonics-word-snow--d7cea470ba3299c8e17cc38ec897a8de9afc062b3e157dab54091d39d1d399c9.mp3"
});
export function explicitHuntWords(query,groups){
 const requested=(query||'').toLowerCase().split(/[ ,]+/).filter(Boolean);
 const bank=groups?groups.flat():[...TOMB_WORDS,...ALIEN_WORDS];
 return requested.length&&requested.length<=10&&requested.every(w=>bank.includes(w))?requested:null;
}
export function validHuntRun(words,groups){
 return Array.isArray(words)&&words.length===groups.length&&new Set(words).size===groups.length&&words.every(w=>groups.flat().includes(w))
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
