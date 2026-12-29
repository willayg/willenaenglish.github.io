import {recordPractice,readPractice} from './achievement-ledger.js?v=account1';
// The first expedition teaches long A (a–consonant–e). Keep the course
// independent of the renderer so the other vowel worlds can reuse it.
import {VOWEL,REALM,VOWELS,COURSE,longSymbol} from './magic-e-realms.js?v=2';
export {VOWEL,REALM,VOWELS,longSymbol,formatVowel,blendSound} from './magic-e-realms.js?v=2';
import {sounds,letters} from './phonics.js?v=magic-words1';
import {registeredWordAudio,wordAudio} from './voices.js?v=magic-words1';
const base='https://get-audio-urls.willena.workers.dev/audio/';
const dedicated={
 cod:'bunny-fox-phonics-word-cod--1dd9417d21fa7215f3fba60531c76777de2ffea4ef55fae4dfabe8c03229104b.mp3',
 code:'bunny-fox-phonics-word-code--01cf99d6383c9cca08524b5901bf940277cb417ad1a087d6622f139f3af79517.mp3',
 cube:'bunny-fox-phonics-word-cube--9a775dfc925c8286087b5b8fd3364dc2713832fb553ed25563150fbc532b956d.mp3',
 cute:'bunny-fox-phonics-word-cute--68887cd1cb000c58c3ab7e28ddf4c0e8406a91a5440627fc092422fbb20feecd.mp3',
 home:'bunny-fox-phonics-word-home--a2e8d3cd7ab412a6043a02ba5c87d16c1542f8802a50244479056762a84cb335.mp3',
 hope:'bunny-fox-phonics-word-hope--3ef6a44dc99cb9b0fe4b1550491820766ab87ca433cf83ecf9f38a8a1a5ad0c7.mp3',
 kite:'bunny-fox-phonics-word-kite--3591a5f42988663e7622cfe68d9ddeae432b56d733cf287278b794df671a67f4.mp3',
 pine:'bunny-fox-phonics-word-pine--ca15958fbb9639945c1e2f2df639d431cec7d2f1efdea833eb77d3b37584c016.mp3',
 lake:'game_voice_worlds_beyond_13f795def9cff09076290f86f809d0e2499d50a6.mp3',
 cape:'game_voice_worlds_beyond_41554ffac628e56ebba5a6b8af48394586b279e9.mp3',
 tape:'bunny-fox-phonics-word-tape--517cce5353c30cecbf4c6f88c4a4a0b7a515e2c09a22faff16c701ad72d721ff.mp3',
 snake:'bunny-fox-phonics-word-snake--9898f80e1ec674afdec802292dddb728d430049bfde082c3772d16128035fee8.mp3'
};
export const wordClip=w=>dedicated[w]?base+dedicated[w]:registeredWordAudio(w)||wordAudio(w);
export const phoneme=id=>sounds[id].audio;
export const letterClip=c=>letters[c].sound;
const A_STAGES=[
 {id:1,title:'Crystal descent',caption:'Find the sounds',ko:'소리를 찾아 동굴 속으로',story:'A golden light is calling from deep inside the mountain.'},
 {id:2,title:'Crystal passage',caption:'Join the sounds',ko:'소리를 이어 호수까지 건너가요',story:'Jump from stone to stone and follow the cave to the hidden lake.'},
 {id:3,title:'Crystal Lake',caption:'Build a raft',ko:'뗏목을 만들어 호수를 건너요',story:'The underground lake is too wide to jump.'},
 {id:4,title:'The rushing river',caption:'Ride the rapids',ko:'급류를 타고 내려가요',story:'The water is moving faster now.'},
 {id:5,title:'The golden gate',caption:'Read and unlock',ko:'단어를 읽어 문을 열어요',story:'Six pictures hold the secret of the golden light.'}
];
// Repetition is mixed, not simply alternating. Early short/long A contrast
// broadens into other familiar short vowels without introducing new vowel teams.
const A_DESCENT=[
 {answer:'a',sound:'short_a',options:['a','a_e']},{answer:'a_e',sound:'long_a',options:['a','a_e']},
 {answer:'a_e',sound:'long_a',options:['a','a_e','i']},{answer:'a',sound:'short_a',options:['a','a_e','o']},
 {answer:'i',sound:'short_i',options:['a','a_e','i']},{answer:'a_e',sound:'long_a',options:['a','a_e','u']},
 {answer:'a',sound:'short_a',options:['a','a_e','e']},{answer:'a_e',sound:'long_a',options:['a','a_e','o']}
];
const A_BLENDS=[
 {word:'cap',onset:'c',end:'p',vowel:'a'}, {word:'cape',onset:'c',end:'p',vowel:'a_e'},
 {word:'tape',onset:'t',end:'p',vowel:'a_e'},{word:'can',onset:'c',end:'n',vowel:'a'},
 {word:'cane',onset:'c',end:'n',vowel:'a_e'}, {word:'cake',onset:'c',end:'k',vowel:'a_e'}
];
const vowels=['a','i','o','u'];
const A_CROSSINGS=[
 ['cape','cap',['cat','cup','can','cop']],['tape','tap',['tip','top','tan','tag']],
 ['cane','can',['cat','cap','pan','con']],['mate','mat',['man','map','met','mad']],
 ['cake','cak',['cat','cap','can','cok']],['lake','lak',['lap','lad','lat','lok']]
].map(([target,part,decoys])=>({target,parts:[part,'e'],audio:wordClip(target),decoys:[decoys,vowels]}));
const A_RAPIDS=[
 ['cape','cap','cope'],['tap','tape','top'],['cane','can','cone'],['cake','cap','coke'],
 ['gate','get','gap'],['lake','like','lack'],['tape','tap','type'],['cave','cap','cove']
];
const A_GATE=[
 ['cape','cap','cake'],['cake','cape','cane'],['tape','tap','type'],['cane','can','cape'],
 ['gate','gap','game'],['lake','like','cake']
];
const course=COURSE[VOWEL];
const other=VOWELS.filter(v=>v!==VOWEL);
export const STAGES=A_STAGES.map((s,i)=>({...s,...(i===2?{title:REALM.title}:i===4?{title:'The '+REALM.door.toLowerCase()+' door',story:'Six pictures hold the secret of the crystal door.'}:i===3&&REALM.ending==='geyser'?{title:'Steam river',story:'Follow the steaming water to the hidden geyser.'}:i===3&&REALM.ending==='rapids'?{title:'The rushing river',story:'Ride the current to the next crystal door.'}:i===0&&VOWEL!=='a'?{story:'Beyond the crystal door, the cave winds deeper underground.'}:{})}));
export const DESCENT=course?[0,1,1,0,2,1,0,1].map((n,i)=>{
 const v=n===2?other[0]:VOWEL,long=n===1;
 const answer=long?longSymbol:v,sound=(long?'long_':'short_')+v;
 const options=i<2?[VOWEL,longSymbol]:[VOWEL,longSymbol,n===2?v:other[(i-2)%other.length]];
 return {answer,sound:VOWEL==='u'&&i===7?'vowel_extra_oo_long':sound,options};
}):A_DESCENT;
export const BLENDS=course?course.blends.map(([word,onset,end,long,sound])=>({word,onset,end,vowel:long?longSymbol:VOWEL,sound})):A_BLENDS;
export const LONG_A_CROSSINGS=course?course.crossings.map(([target,part,decoys])=>({target,parts:[part,'e'],audio:wordClip(target),decoys:[decoys,['a','i','o','u']]})):A_CROSSINGS;
export const RAPIDS=course?course.rapids:A_RAPIDS;
export const GATE=course?course.gate:A_GATE;
export function profileId(){if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'}
function key(v=VOWEL){return 'willena:crystal-lake-long-'+v+':v1:'+profileId()}
export function raftKey(v=VOWEL){return 'willena:crystal-lake-long-'+v+'-raft:v1:'+profileId()}
export function stageKey(n,v=VOWEL){return 'willena:crystal-lake-stage-'+n+(v==='a'?'':'-'+v)+':v1:'+profileId()}
export function getJourney(v=VOWEL){const prior=readPractice(profileId()).stages,doneFromAccount=[1,2,3,4,5].filter(n=>prior.includes('long-'+v+':'+n));try{const r=JSON.parse(localStorage.getItem(key(v)));if(r&&Array.isArray(r.done)){const done=[...new Set([...doneFromAccount,...r.done.filter(n=>Number.isInteger(n)&&n>=1&&n<=5)])];return {done,stage:Math.max(1,Math.min(5,Number(r.stage)||1))}}}catch{}return {done:doneFromAccount,stage:[1,2,3,4,5].find(n=>!doneFromAccount.includes(n))||1}}
export function saveStage(stage){const r=getJourney();r.stage=stage;try{localStorage.setItem(key(),JSON.stringify(r))}catch{}}
export function completeStage(stage){const r=getJourney();if(!r.done.includes(stage))r.done.push(stage);r.stage=Math.min(5,stage+1);try{localStorage.setItem(key(),JSON.stringify(r))}catch{}const words=stage===2?BLENDS.map(x=>x.word):stage===3?LONG_A_CROSSINGS.map(x=>x.target):stage===4?RAPIDS.map(x=>x[0]):stage===5?GATE.map(x=>x[0]):[];recordPractice({realm:'long-'+VOWEL,words,stages:r.done,done:r.done.length===5,progress:r.done.length,total:5})}
export function resetJourney(){try{localStorage.removeItem(key());localStorage.removeItem(raftKey());for(const n of [1,2,4,5])localStorage.removeItem(stageKey(n))}catch{}}
export function stageHref(stage,flow=false,v=VOWEL){return './crystal-lake.html?stage='+stage+'&vowel='+v+'&v=36'+(flow?'&flow=1':'')}
export function allRealmsDone(){return VOWELS.every(v=>getJourney(v).done.length===5)}
export function firstIncompleteRealm(){return VOWELS.find(v=>getJourney(v).done.length!==5)||null}
export function resetAllRealms(){try{for(const v of VOWELS){localStorage.removeItem(key(v));localStorage.removeItem(raftKey(v));for(const n of [1,2,4,5])localStorage.removeItem(stageKey(n,v))}}catch{}}

