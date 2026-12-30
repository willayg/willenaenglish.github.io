// Roaring Canyons — one graded word hunt per row. Each row is its own
// disjoint bank, so a resumed course never changes its server objective.
import {BOOK_PRONUNCIATIONS} from './skill-book-pronunciations.js?v=pages1';
export const ROARING_GROUPS = Object.freeze([["car","star","jar"],["farm","cart","park"],["fork","corn","horn"],["horse","storm","short"],["bird","girl","shirt"],["hurt","turn","fern"],["hair","chair","fair","pair"],["near","ear","hear","deer","clear","cheer"],["bear","pear"],["teacher","sister","brother","farmer","baker","painter"]].map(Object.freeze));
export const ROARING_DEFAULT=Object.freeze(ROARING_GROUPS.map(words=>words[0]));
export const ROARING_WORD_AUDIO=Object.freeze(Object.fromEntries(ROARING_GROUPS.flat().map(w=>[w,BOOK_PRONUNCIATIONS[w]])));
if(Object.values(ROARING_WORD_AUDIO).some(a=>!a))throw new Error('Missing Roaring Canyons word recording');
export const ROARING_FOCUS=Object.freeze([
 {id:'r_controlled_ar',label:'ar',example:'car'},
 {id:'r_controlled_or',label:'or',example:'fork'},
 {id:'r_controlled_er',label:'er',example:'fern'},
 {id:'r_controlled_er',label:'ir',example:'bird'},
 {id:'r_controlled_er',label:'ur',example:'turn'},
 {id:'r_controlled_air',label:'air',example:'chair'},
 {id:'r_controlled_ear',label:'ear',example:'ear'},
 {id:'r_controlled_air',label:'ear',example:'bear'},
 {id:'r_controlled_ear',label:'eer',example:'deer'},
 {id:'r_controlled_unstressed_er',label:'er',example:'teacher'}
]);
