import {letters,sounds,words} from './phonics.js?v=vowel-words2';

// One id per learning objective. A letter-name lesson and a sound with
// multiple possible spellings have independent records.
export const modules = {};
for (const [text,data] of Object.entries(letters)) {
  const id='letter:'+text;
  modules[id]={id,kind:'letter',text,audio:data.sound,name:data.name,
    examples:data.examples,soundId:data.id,exampleOnly:sounds[data.id].kind==='example_word'};
}
for (const sound of Object.values(sounds)) {
  const id='sound:'+sound.id;
  modules[id]={id,kind:'sound',text:sound.text,audio:sound.audio,soundId:sound.id,
    exampleOnly:sound.kind==='example_word',examples:[],example:sound.example,exampleAudio:sound.exampleAudio};
}
for (const word of Object.values(words)) modules[word.id]=word;

export const shuffle = array => {
  const a=[...array];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
};

// Resolve tasks before either scene starts. The runner and reef never look
// up a course index or use a level number to work out the next sound.
function options(answer, pool, limit=3) {
  const seen=new Set([answer.text]);
  const others=shuffle(pool).filter(item=>{
    if (seen.has(item.text) || item.audio===answer.audio) return false;
    seen.add(item.text);
    return true;
  });
  return shuffle([answer,...others.slice(0,limit-1)]);
}
function question(answer,pool,mode,limit) {
  return {mode,answer,choices:options(answer,pool,limit)};
}

export function challenges(unit, route, mastery) {
  const group=route.filter(x=>['letter','sound'].includes(x.kind));
  const practice=group.filter(x=>mastery[x.id]);
  const pool=practice.some(x=>x.text!==unit.text)?practice:group;
  if (unit.kind==='review') {
    const set=unit.members.map(id=>modules[id]);
    if(set.every(u=>u.kind==='word')){
      return [...shuffle(set),...shuffle(set)].map((item,i)=>question(item,set,'listenWord',i<2?2:3));
    }
    return [...shuffle(set),...shuffle(set)].map((item,i)=>
      question(item,set,i<set.length?'small':'big',i<2?2:3));
  }
  if (unit.kind==='word') {
    const candidates=route.filter(x=>x.kind==='word');
    const pieces=candidates.flatMap(w=>w.units);
    const rounds=unit.units.map((part,i)=>question(part,[...pieces,...group.filter(m=>!m.exampleOnly)],'piece',i?3:2));
    return [...rounds,question(unit,candidates,'blend',3)];
  }
  const rounds=[question(unit,pool,'big',2),question(unit,pool,'small')];
  const images=group.filter(x=>x.text!==unit.text && x.audio!==unit.audio && x.examples.length);
  if(unit.examples.length && images.length) {
    const picture=shuffle(unit.examples)[0];
    const image=x=>({text:x.word,audio:x.audio});
    const other=images.map(x=>image(shuffle(x.examples)[0]));
    rounds.push({...question(image(picture),other,'picture',2),cue:unit.audio});
  } else rounds.push(question(unit,pool,'small'));
  return rounds;
}
