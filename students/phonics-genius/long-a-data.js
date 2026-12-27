// The first expedition teaches long A (a–consonant–e). Keep the course
// independent of the renderer so the other vowel worlds can reuse it.
import {sounds,letters} from './phonics.js?v=vowel-words2';
import {registeredWordAudio,wordAudio} from './voices.js?v=vowel-words2';
const base='https://get-audio-urls.willena.workers.dev/audio/';
const dedicated={
 lake:'game_voice_worlds_beyond_13f795def9cff09076290f86f809d0e2499d50a6.mp3',
 cape:'bunny-fox-phonics-word-cape--67deffe3b46e566c5c18ed4fd39b2e03f9757dfc04ffd48ab43da571676e735d.mp3',
 tape:'bunny-fox-phonics-word-tape--517cce5353c30cecbf4c6f88c4a4a0b7a515e2c09a22faff16c701ad72d721ff.mp3',
 snake:'bunny-fox-phonics-word-snake--9898f80e1ec674afdec802292dddb728d430049bfde082c3772d16128035fee8.mp3'
};
export const wordClip=w=>dedicated[w]?base+dedicated[w]:registeredWordAudio(w)||wordAudio(w);
export const phoneme=id=>sounds[id].audio;
export const letterClip=c=>letters[c].sound;
export const STAGES=[
 {id:1,title:'Crystal descent',caption:'Find the sounds',ko:'소리를 찾아 동굴 속으로',story:'A golden light is calling from deep inside the mountain.'},
 {id:2,title:'Crystal passage',caption:'Join the sounds',ko:'소리를 이어 호수까지 건너가요',story:'Jump from stone to stone and follow the cave to the hidden lake.'},
 {id:3,title:'Crystal Lake',caption:'Build a raft',ko:'뗏목을 만들어 호수를 건너요',story:'The underground lake is too wide to jump.'},
 {id:4,title:'The rushing river',caption:'Ride the rapids',ko:'급류를 타고 내려가요',story:'The water is moving faster now.'},
 {id:5,title:'The golden gate',caption:'Read and unlock',ko:'단어를 읽어 문을 열어요',story:'Six pictures hold the secret of the golden light.'}
];
// Repetition is mixed, not simply alternating. Early short/long A contrast
// broadens into other familiar short vowels without introducing new vowel teams.
export const DESCENT=[
 {answer:'a',sound:'short_a',options:['a','a_e']},{answer:'a_e',sound:'long_a',options:['a','a_e']},
 {answer:'a_e',sound:'long_a',options:['a','a_e','i']},{answer:'a',sound:'short_a',options:['a','a_e','o']},
 {answer:'i',sound:'short_i',options:['a','a_e','i']},{answer:'a_e',sound:'long_a',options:['a','a_e','u']},
 {answer:'a',sound:'short_a',options:['a','a_e','e']},{answer:'a_e',sound:'long_a',options:['a','a_e','o']}
];
export const BLENDS=[
 {word:'cap',onset:'c',end:'p',vowel:'a'}, {word:'cape',onset:'c',end:'p',vowel:'a_e'},
 {word:'tape',onset:'t',end:'p',vowel:'a_e'},{word:'can',onset:'c',end:'n',vowel:'a'},
 {word:'cane',onset:'c',end:'n',vowel:'a_e'}, {word:'cake',onset:'c',end:'k',vowel:'a_e'}
];
const vowels=['a','i','o','u'];
export const LONG_A_CROSSINGS=[
 ['cape','cap',['cat','cup','can','cop']],['tape','tap',['tip','top','tan','tag']],
 ['cane','can',['cat','cap','pan','con']],['mate','mat',['man','map','met','mad']],
 ['cake','cak',['cat','cap','can','cok']],['lake','lak',['lap','lad','lat','lok']]
].map(([target,part,decoys])=>({target,parts:[part,'e'],audio:wordClip(target),decoys:[decoys,vowels]}));
export const RAPIDS=[
 ['cape','cap','cope'],['tap','tape','top'],['cane','can','cone'],['cake','cap','coke'],
 ['gate','get','gap'],['lake','like','lack'],['tape','tap','type'],['cave','cap','cove']
];
export const GATE=[
 ['cape','cap','cake'],['cake','cape','cane'],['tape','tap','type'],['cane','can','cape'],
 ['gate','gap','game'],['lake','like','cake']
];
export function profileId(){try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'}
function key(){return 'willena:crystal-lake-long-a:v1:'+profileId()}
export function getJourney(){try{const r=JSON.parse(localStorage.getItem(key()));if(r&&Array.isArray(r.done))return {done:r.done.filter(n=>Number.isInteger(n)&&n>=1&&n<=5),stage:Math.max(1,Math.min(5,Number(r.stage)||1))}}catch{}return {done:[],stage:1}}
export function saveStage(stage){const r=getJourney();r.stage=stage;try{localStorage.setItem(key(),JSON.stringify(r))}catch{}}
export function completeStage(stage){const r=getJourney();if(!r.done.includes(stage))r.done.push(stage);r.stage=Math.min(5,stage+1);try{localStorage.setItem(key(),JSON.stringify(r))}catch{}}
export function resetJourney(){try{localStorage.removeItem(key());localStorage.removeItem('willena:crystal-lake-long-a-raft:v1:'+profileId())}catch{}}
export function stageHref(stage,flow=false){return './crystal-lake.html?stage='+stage+'&v=18'+(flow?'&flow=1':'')}
