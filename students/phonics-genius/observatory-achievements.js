import * as ledger from './achievement-ledger.js?v=stars1';
const {readPractice,recordPractice}=ledger;
import {WORLD_IDS} from './observatory-data.js?v=sky1';
import {COURSE as wind} from './windcliff-data.js?v=5';
import {COURSE as woods} from './whispering-woods-data.js?v=2';
import {LONG,REVIEW} from './echo-temple-course.js?v=4';
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const bounded=(v,n)=>Math.max(0,Math.min(n,Number.isInteger(v)?v:0));
function chapterStages(course,row){const completed=[];for(let i=0;i<5;i++){const end=course.reduce((last,r,n)=>r.chapter===i?n:last,-1)+1;if(end>0&&row>=end)completed.push(i+1)}return completed}
export function achievementsFor(profile){
 const id=profile.id,scope=':'+id,keys=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.endsWith(scope)||k.endsWith(scope+':direct-preview'))&&k.startsWith('willena:'))keys.push(k)}}catch{}
 // Backfill only real local saves for this profile. QA/ending/stage preview
 // keys never count. A shorter custom word set practices words, not a whole realm.
 for(const k of keys){const s=read(k);if(!s||typeof s!=='object')continue;
  const realm=k.split(':')[1];
  if(realm==='forest'||realm==='river'){
   const seq=typeof s.sequence==='string'&&/^[a-z]{1,26}$/.test(s.sequence)?s.sequence:'';
   const n=bounded(s.round,seq.length),done=seq===(realm==='forest'?'satpmindgocke':'urhbfljvwxyzq')&&n===seq.length;
   if(seq)recordPractice({realm,letters:[...seq.slice(0,n)],done,stages:done?[1]:[],progress:n,total:seq.length},id)
  }else if(['frozen','tombs','alien'].includes(realm)){
   const list=Array.isArray(s.words)?s.words:k.match(/:words-v1:([a-z-]+):/)?.[1]?.split('-');
   if(!Array.isArray(list)||!list.every(w=>/^[a-z]{2,15}$/.test(w)))continue;
   const n=bounded(s.wordDone,list.length),canonical=realm==='frozen'?list.length===5:realm==='tombs'?k.includes('words-random-v2')&&list.length===6:k.includes('words-random-v3')&&list.length===10,done=canonical&&n===list.length;
   recordPractice({realm,words:list.slice(0,n),done,stages:done?[1]:[],progress:n,total:list.length},id)
  }else if(realm==='bridge'){
   const n=bounded(s.placed,10),done=s.crossed===true&&n===10;recordPractice({realm,done,stages:done?[1]:[],progress:n,total:10},id)
  }
 }
 for(const [realm,course,key,wordModes] of [['windcliff',wind,'willena:windcliff:v1:',new Set(['word','picture'])],['whisper',woods,'willena:whispering-woods:v1:',new Set(['build','hear','read','seed'])]]){
  const row=bounded(read(key+id)?.row,course.length);recordPractice({realm,words:course.slice(0,row).filter(w=>wordModes.has(w.mode)).map(w=>w.word),stages:chapterStages(course,row),done:row===course.length,progress:row,total:course.length},id);
 }
 for(const [realm,route,words] of [['echo-long','long',LONG],['echo-review','review',REVIEW]]){
  const row=bounded(read('willena:echo-temple:tower1:'+route+':'+id)?.row,words.length),stages=[];
  for(let i=0;i<4;i++){const end=words.reduce((last,w,n)=>w.stage===i?n:last,-1)+1;if(end&&row>=end)stages.push(i+1)}
  recordPractice({realm,words:words.slice(0,row).map(w=>w.word),stages,done:row===words.length,progress:row,total:words.length},id);
 }
 for(const v of ['a','i','o','u']){
  const raw=read('willena:crystal-lake-long-'+v+':v1:'+id),done=[...new Set((Array.isArray(raw?.done)?raw.done:[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=5))];recordPractice({realm:'long-'+v,stages:done,done:done.length===5,progress:done.length,total:5},id);
 }
 const data=readPractice(id),mastery=Object.keys(profile.mastery||{}).filter(k=>profile.mastery[k]>0);
 const letters=[...new Set([...data.letters,...(profile.learned||[]),...mastery.filter(k=>/^letter:[a-z]$/.test(k)).map(k=>k.slice(7))])].filter(x=>/^[a-z]$/.test(x));
 const words=[...new Set([...data.words,...mastery.filter(k=>/^word:[a-z]+$/.test(k)).map(k=>k.slice(5))])];
 const catalog=[...WORLD_IDS,'lost-isles'];
 const worldIds=data.worlds.filter(k=>catalog.includes(k));
 return {letters,words,mastery,soundLessons:mastery.filter(k=>k.startsWith('sound:')).length,worldIds,totalWorlds:catalog.length,stages:data.stages.filter(k=>catalog.includes(k.split(':')[0])),progress:data.progress,stars:ledger.readStars?.(id)||{}}
}
