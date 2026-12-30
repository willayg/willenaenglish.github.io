// The three expansion worlds teach one target grapheme per spoken word.
// Only that pattern is one collectable unit; other characters retain the
// original single-letter orb. The realm's immutable row catalogue uses the
// same units on the server (target by row, last er in the unstressed row).
export function huntFocus(realm,word,row){
 let glyph,id,last=false;
 if(realm==='lost-isles'){
  glyph=['igh','igh','ie','ie','ue','ue','ew','ew','oo','oo','oo','oo'][row];
  id=row<4?'long_i':row<8?'vowel_extra_oo_long':row<10?'vowel_extra_oo_short':'vowel_extra_oo_long';
 }else if(realm==='roaring'){
  glyph=['ar','ar','or','or','ir',word==='fern'?'er':'ur','air',['deer','cheer'].includes(word)?'eer':'ear','ear','er'][row];
  id=['r_controlled_ar','r_controlled_ar','r_controlled_or','r_controlled_or','r_controlled_er','r_controlled_er','r_controlled_air','r_controlled_ear','r_controlled_air','r_controlled_unstressed_er'][row];last=row===9;
 }else if(realm==='dunes'){
  glyph=['aw','aw','au','oi','oy','ou','ow','ou','ow',word==='point'?'oi':'oy'][row];
  id=row<3?'vowel_extra_aw':row<5||row===9?'vowel_extra_oi':'vowel_extra_ou';
 }
 if(!glyph)return null;
 const at=last?word.lastIndexOf(glyph):word.indexOf(glyph);
 if(at<0)throw new Error('Invalid target grapheme '+realm+'/'+row+'/'+word);
 return {glyph,id,at};
}
export const huntUnits=(word,focus)=>!focus?[...word]:[...word.slice(0,focus.at),focus.glyph,...word.slice(focus.at+focus.glyph.length)];
export function huntDecoys(units,focus,focusCards,index=0){
 const used=new Set(units), blocked=new Set(units.join(''));
 const soundFamily=id=>id==='r_controlled_unstressed_er'?'r_controlled_er':id;
 const available=[...new Set(focusCards.filter(f=>soundFamily(f.id)!==soundFamily(focus.id)&&f.label!==focus.glyph&&!used.has(f.label)).map(f=>f.label))];
 const pick=(list,n,offset)=>Array.from({length:Math.min(n,list.length)},(_,i)=>list[(i+offset)%list.length]);
 const patterns=pick(available,2,index),singles=pick([...'aeioubdptrmgnshckflwxyzqv'].filter(c=>!blocked.has(c)),4-patterns.length,index);
 return [...patterns,...singles];
}
export function validatedUnitTaken(units,amount,taken){
 const fallback=Array.from({length:amount},(_,i)=>i);
 if(!Array.isArray(taken)||taken.length!==amount||new Set(taken).size!==amount||taken.some(i=>!Number.isInteger(i)||i<0||i>=units.length))return fallback;
 const sorted=a=>a.slice().sort().join('|');
 return sorted(taken.map(i=>units[i]))===sorted(units.slice(0,amount))?taken.slice():fallback;
}
