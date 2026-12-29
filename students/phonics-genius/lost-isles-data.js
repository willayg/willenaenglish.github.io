// Learning data is deliberately independent of the world renderer. The same
// written OO has two sounds; never grade them as different printed letters.
import {sounds} from './phonics.js?v=vowel-words2';
import {registeredWordAudio} from './voices.js?v=magic-words1';
import {LOST_VOICES,LOST_NARRATION} from './lost-isles-voices.js?v=1';
export const CHAPTERS=[
 {name:'Sunken Causeway',ko:'잠긴 돌길',color:'#b4eedf'},
 {name:'Tidal Gardens',ko:'밀물의 정원',color:'#e7e5a3'},
 {name:'Drifting Isles',ko:'떠다니는 섬',color:'#c6eff5'},
 {name:'Temple of the Tide',ko:'파도의 신전',color:'#f2d5ab'},
 {name:'The Lost Island',ko:'잃어버린 섬',color:'#f4b6c6'}
];
const words={
  igh:['night','light','right','bright','high','fight'],
  ie:['pie','tie','lie','die'],
  ue:['blue','glue','clue','true'],
  ew:['new','chew','flew','stew'],
  ooShort:['book','look','cook','foot','good','wood'],
  ooLong:['moon','soon','food','room','pool','spoon']
};
const pictureWords={igh:['night','light'],ie:['pie','tie'],ue:['blue','glue'],ew:['chew','stew'],ooShort:['book','foot','wood'],ooLong:['moon','pool','spoon']};
const families=Object.keys(words);
export const GLYPHS={igh:'igh',ie:'ie',ue:'ue',ew:'ew',ooShort:'oo',ooLong:'oo'};
const soundIDs={igh:'long_i',ie:'long_i',ue:'vowel_extra_oo_long',ew:'vowel_extra_oo_long',ooShort:'vowel_extra_oo_short',ooLong:'vowel_extra_oo_long'};
export const EXAMPLES={igh:'light',ie:'pie',ue:'blue',ew:'chew',ooShort:'book',ooLong:'moon'};
export const wordClip=w=>LOST_VOICES[w]||registeredWordAudio(w)||'https://get-audio-urls.willena.workers.dev/audio/'+encodeURIComponent(w)+'.mp3';
export const soundClip=f=>sounds[soundIDs[f]]?.audio;
export const narration=LOST_NARRATION;
export const COUNT=6, TOTAL=CHAPTERS.length*COUNT, STEP=870;
export const base=row=>Math.min(row,TOTAL)*STEP;
export const chapterOf=row=>Math.min(4,Math.floor(row/COUNT));
const pick=(arr,rng)=>arr[Math.floor(rng()*arr.length)%arr.length];
export function newRun(rng=Math.random){
 const seen={};return CHAPTERS.flatMap((_,stage)=>families.map(f=>{
  const list=stage===0?[EXAMPLES[f]]:stage===4?pictureWords[f]:words[f];
  const available=list.filter(w=>!(seen[f]||[]).includes(w));
  const word=pick(available.length?available:list,rng);
  (seen[f]??=[]).push(word);
  return {f,word,stage};
 }));
}
export function validRun(run){return Array.isArray(run)&&run.length===TOTAL&&run.every((r,i)=>r?.stage===chapterOf(i)&&r.f===families[i%COUNT]&&words[r.f].includes(r.word)&&(r.stage!==0||r.word===EXAMPLES[r.f])&&(r.stage!==4||pictureWords[r.f].includes(r.word)))}
export function decompose(word,f){const glyph=GLYPHS[f],i=word.indexOf(glyph);if(i<0)throw Error('Invalid vowel group: '+word);return [word.slice(0,i),glyph,word.slice(i+glyph.length)].filter(Boolean)}
export function maskWord(r){const glyph=GLYPHS[r.f],i=r.word.indexOf(glyph);return [r.word.slice(0,i),r.word.slice(i+glyph.length)]}
export function shuffled(a,rng=Math.random){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export function choicesFor(r,part=0,rng=Math.random){
 let answer, options;
 if(r.stage===0){
  // Teach both OO variants by their whole example words. For an isolated
  // phoneme, exclude all other spellings producing the very same sound.
  answer=r.f.startsWith('oo')?r.word:GLYPHS[r.f];
  if(r.f.startsWith('oo'))options=[answer,r.f==='ooShort'?'moon':'book','light'];
  else options=[answer,r.f==='igh'||r.f==='ie'?'ue':'igh',r.f==='igh'||r.f==='ie'?'oo':'ai'];
 }else if(r.stage===1){
  answer=GLYPHS[r.f];const fillers=['igh','ie','ue','ew','oo','oa','ee'].filter(x=>x!==answer&&!(r.word==='blue'&&x==='ew')&&!(r.word==='flew'&&x==='ue'));
  options=[answer,...shuffled(fillers,rng).slice(0,3)];
 }else if(r.stage===3){
  const units=decompose(r.word,r.f);answer=units[part];
  let distractors=answer===GLYPHS[r.f]?['igh','ie','ue','ew','oo','oa','ee'].filter(x=>x!==answer&&!(r.word==='blue'&&x==='ew')&&!(r.word==='flew'&&x==='ue')):['b','l','m','n','p','t','k','r','f','d','g','s','sp','ch','bl','fl','st'].filter(x=>x!==answer);
  options=[answer,...shuffled(distractors,rng).slice(0,2)];
 }else{
  answer=r.word;const pool=words[r.f].filter(w=>w!==answer);
  // Mix close neighbours with other sound families; no homophones as
  // incorrect answers (e.g. blue/blew, right/write).
  const other=families.filter(f=>f!==r.f).flatMap(f=>words[f]).filter(w=>w!==answer);
  const avoid=new Set(['blue:flew','blue:chew','blue:stew','right:write']);
  options=[answer,pick(pool,rng),pick(other.filter(w=>!avoid.has(answer+':'+w)),rng)];
 }
 return {answer,values:shuffled([...new Set(options)],rng)};
}
export const firstRow=stage=>(stage-1)*COUNT;
export const rating=(correct,wrong)=>{const p=correct/Math.max(1,correct+wrong);return p>=.9?5:p>=.8?4:p>=.65?3:p>=.5?2:1};
