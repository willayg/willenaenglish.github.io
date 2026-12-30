// Lost Isles platform hunt. Disjoint word banks preserve one exact immutable
// objective per ranked row. Old Lost Isles V1 recordings remain unchanged.
import {LOST_VOICES} from './lost-isles-voices.js?v=1';
export const ISLES_GROUPS=Object.freeze([["night","light","right"],["bright","high","fight"],["pie","tie"],["lie","die"],["blue","glue"],["clue","true"],["new","chew"],["flew","stew"],["book","look","cook"],["foot","good","wood"],["moon","soon","food"],["room","pool","spoon"]].map(Object.freeze));
export const ISLES_DEFAULT=Object.freeze(ISLES_GROUPS.map(g=>g[0]));
export const ISLES_WORD_AUDIO=Object.freeze(Object.fromEntries(ISLES_GROUPS.flat().map(w=>[w,LOST_VOICES[w]])));
if(Object.values(ISLES_WORD_AUDIO).some(a=>!a))throw new Error('Missing Lost Isles word recording');
export const ISLES_FOCUS=Object.freeze([
 {id:'long_i',label:'igh',example:'light'},
 {id:'long_i',label:'ie',example:'pie'},
 {id:'vowel_extra_oo_long',label:'ue',example:'blue'},
 {id:'vowel_extra_oo_long',label:'ew',example:'chew'},
 {id:'vowel_extra_oo_short',label:'oo',example:'book'},
 {id:'vowel_extra_oo_long',label:'oo',example:'moon'}
]);
