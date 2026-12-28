// Whispering Woods: one grapheme can have two letters but still be one sound.
// th has two pronunciations; ck shares /k/ and is never tested against c/k by ear.
import {sounds,letters} from './phonics.js?v=bridge-hunt1';
import {wordAudio} from './voices.js?v=woods-voice1';
export const DIGRAPHS={
 sh:{text:'sh',id:'digraph_sh',example:'ship'},ch:{text:'ch',id:'digraph_ch',example:'chin'},
 thin:{text:'th',id:'digraph_th_voiceless',example:'thin'},this:{text:'th',id:'digraph_th_voiced',example:'this'},
 ng:{text:'ng',id:'digraph_ng',example:'sing'},ck:{text:'ck',id:'consonant_k',example:'sock'}
};
export const digraphKeys=['sh','ch','thin','this','ng','ck'];
const single=c=>({text:c,id:letters[c].id,audio:letters[c].sound});
const chunk=k=>({...DIGRAPHS[k],audio:sounds[DIGRAPHS[k].id].audio});
const segmentation={
 ship:['sh','i','p'],chin:['ch','i','n'],thin:['thin','i','n'],this:['this','i','s'],sing:['s','i','ng'],sock:['s','o','ck'],
 fish:['f','i','sh'],chat:['ch','a','t'],ring:['r','i','ng'],duck:['d','u','ck'],shop:['sh','o','p'],chip:['ch','i','p'],rock:['r','o','ck'],lock:['l','o','ck'],song:['s','o','ng'],kick:['k','i','ck'],king:['k','i','ng'],neck:['n','e','ck'],chick:['ch','i','ck'],dish:['d','i','sh']
};
export function units(word){const a=segmentation[word];if(!a)throw Error('Missing segmentation '+word);const out=a.map(k=>DIGRAPHS[k]?chunk(k):single(k));if(out.map(x=>x.text).join('')!==word)throw Error('Bad grapheme segmentation '+word);return out}
export const wordClip=word=>wordAudio(word);
const sound=k=>({mode:'sound',key:k,word:DIGRAPHS[k].example});
const build=word=>({mode:'build',word,units:units(word)});
const seed=(word,key)=>({mode:'seed',word,key,units:units(word)});
const hear=(word,options)=>({mode:'hear',word,options});
const read=(word,options)=>({mode:'read',word,options});
export const CHAPTERS=[
 {title:'The whispering spores',ko:'속삭이는 포자',rounds:digraphKeys.map(sound)},
 {title:'The living paths',ko:'살아 있는 길',rounds:['ship','chin','thin','this','sing','sock'].map(build)},
 {title:'The sleeping brood',ko:'잠든 알',rounds:[seed('fish','sh'),seed('chat','ch'),seed('thin','thin'),seed('this','this'),seed('ring','ng'),seed('duck','ck')]},
 {title:'The luminous marsh',ko:'빛나는 늪',rounds:[hear('shop',['shop','chip','ship']),hear('chick',['chick','kick','chip']),hear('song',['song','sing','sock']),hear('neck',['neck','lock','rock']),hear('dish',['dish','fish','duck'])]},
 {title:'The voice of the woods',ko:'숲의 목소리',rounds:[read('ship',['ship','shop','chip']),read('fish',['fish','dish','ship']),read('ring',['ring','sing','king']),read('duck',['duck','lock','sock'])]}
];
export const COURSE=CHAPTERS.flatMap((s,chapter)=>s.rounds.map(r=>({...r,chapter})));
export const STARTS=CHAPTERS.map((_,i)=>COURSE.findIndex(r=>r.chapter===i));
export const inBrood=i=>i>=STARTS[2]&&i<STARTS[3];
export const countParts=r=>r.mode==='build'?r.units.length:1;
const pool=['sh','ch','th','ng','ck'];
const singles='bdgfhjklmnprstvw'.split('');
const VOWELS=['a','e','i','o','u'];
function rotated(list,salt,n){if(list.length<n)throw Error('Not enough distractors');return Array.from({length:n},(_,i)=>list[(i+salt)%list.length])}
export function choices(r,part,row){
 if(r.mode==='hear'||r.mode==='read')return {answer:r.word,options:r.options};
 if(r.mode==='sound'||r.mode==='seed'){const answer=DIGRAPHS[r.key].text;const ds=pool.filter(x=>x!==answer);
 return {answer,options:[answer,...rotated(ds,row%ds.length,r.mode==='seed'?4:3)]}}
 const unit=r.units[part],answer=unit.text;
 const candidates=answer.length>1?pool.filter(x=>x!==answer):VOWELS.includes(answer)?VOWELS.filter(x=>x!==answer):singles.filter(x=>x!==answer&&letters[x].id!==unit.id);
 return {answer,options:[answer,...rotated(candidates,(row*3+part*5)%candidates.length,2)]}
}
export function prompt(r,part){
 if(r.mode==='sound')return [chunk(r.key).audio];
 if(r.mode==='build')return [r.units[part].audio];
 return [wordClip(r.word)]
}
export const BASES=[];let x=0;
for(let i=0;i<COURSE.length;i++){const r=COURSE[i];BASES.push(x);if(inBrood(i)){if(i===STARTS[3]-1)x+=1340}else x+=(countParts(r)-1)*520+1200}
export const END=x;
export const origin=(row,part=0)=>row>=COURSE.length?END:BASES[row]+(inBrood(row)?0:part*520);
export const berth=row=>({x:origin(row)+160,y:row>=COURSE.length?490:inBrood(row)?480:470+[0,28,-24,12,-14][row%5]});
export function optionSpots(row,part){
 const b=origin(row,part),r=COURSE[row];
 if(r.mode==='seed')return [{x:b+400,y:345},{x:b+670,y:310},{x:b+850,y:460},{x:b+475,y:570},{x:b+735,y:595}];
 if(r.mode==='sound')return [{x:b+490,y:345},{x:b+805,y:380},{x:b+470,y:560},{x:b+805,y:575}];
 if(r.mode==='hear')return [{x:b+610,y:330},{x:b+770,y:450},{x:b+570,y:575}];
 return [{x:b+520,y:335},{x:b+820,y:440},{x:b+640,y:575}];
}
export const seedCharge=row=>Math.max(0,Math.min(STARTS[3]-STARTS[2],row-STARTS[2]));
export function mask(r){const k=DIGRAPHS[r.key].text,i=r.word.indexOf(k);return {left:r.word.slice(0,i),right:r.word.slice(i+k.length)}}
