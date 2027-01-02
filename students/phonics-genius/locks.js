// A lock owns its clues and controls. The journey owns retries, voice and rewards.
export const endings={a:'pictures',e:'repair',i:'echo',o:'rhyme',u:'wheels'};
export function puzzle(kind,{code,all,combos,repairWords,clues,picture,icon,sound,wordAudio,shuffle}){
 const keys=shuffle([...code]);
 const rows=repairWords??shuffle(combos);
 const candidates=shuffle(all.filter(w=>w.length===3&&all.some(x=>x!==w&&x.slice(1)===w.slice(1))));
 const distract=(c,pool)=>shuffle([c,...shuffle([...pool].filter(x=>x!==c)).slice(0,2)]);
 return i=>{
  const c=code[i],vowels='aeiou',pool=i===1?vowels:'pmntbsfg';
  if(kind==='repair'){
   const word=rows[i],letter=word[i];
   return {title:'Fix the broken word',face:word.slice(0,i)+'_'+word.slice(i+1),answer:letter,values:distract(letter,pool),audio:[wordAudio(word)],mark:'✓'};
  }
  if(kind==='echo'){
   return {title:'Copy the lights',face:icon('gem'),answer:c,values:keys,audio:[...code].map(x=>sound(x)),flash:true};
  }
  if(kind==='rhyme'){
   const word=candidates[i],tail=word.slice(1),answer=all.find(x=>x!==word&&x.slice(1)===tail);
   return {title:'Find a rhyme',face:word,answer,values:shuffle([answer,...shuffle(all.filter(w=>w.slice(1)!==tail)).slice(0,2)]),audio:[wordAudio(word)],mark:'✓'};
  }
  if(kind==='wheels'){
   const values=distract(c,pool).filter(x=>x!==c);
   values.splice(1+Math.floor(Math.random()*2),0,c);
   return {title:'Turn the glowing dial',face:[...code].map((x,j)=>j<i?x:'_').join(' '),answer:c,values,audio:[wordAudio(code),sound(c)],wheel:true};
  }
  return {title:clues[c]?'First sound • Crack the code':'Listen • Crack the code',face:clues[c]?picture(clues[c]):icon('sound'),answer:c,values:distract(c,pool),audio:[clues[c]?wordAudio(clues[c]):sound(c)]};
 };
}
