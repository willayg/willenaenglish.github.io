// The learning targets are separate from the art and movement. These
// catalogue recordings contain example words, not spoken letter names.
import {sounds,letters} from './phonics.js?v=magic-words1';
import {registeredWordAudio} from './voices.js?v=magic-words1';
const start=(blend,word,options)=>({blend,word,clip:'initial_blend_'+blend,options,where:'initial'});
const end=(blend,word)=>({blend,word,clip:'final_blend_'+blend,where:'final'});
const bl=start('bl','black',['bl','cl','fl']),cl=start('cl','clap',['cl','bl','pl']),st=start('st','stop',['st','sp','sk']),fr=start('fr','frog',['fr','gr','tr']);
const fl=start('fl','flag'),dr=start('dr','drum'),sp=start('sp','spin'),sw=start('sw','swim');
const nt=end('nt','tent'),mp=end('mp','jump'),nd=end('nd','hand'),ns=end('st','nest'),ft=end('ft','lift'),lk=end('lk','milk'),gr=start('gr','grin');
export const CHAPTERS=[
 {title:'The first winds',ko:'첫 번째 바람',name:'Listen for the blend',color:'#86ddc9',rounds:[bl,cl,st,fr].map(x=>({...x,mode:'recognize'}))},
 {title:'Wind crystal steps',ko:'바람의 수정 계단',name:'Build the starting blend',color:'#82d8ed',rounds:[fl,dr,sp,sw].map(x=>({...x,mode:'pair'}))},
 {title:'The high ravine',ko:'깊은 협곡',name:'Build the ending blend',color:'#c3a9ee',rounds:[nt,mp,nd,ns].map(x=>({...x,mode:'pair'}))},
 {title:'The cloud current',ko:'구름의 물결',name:'Listen for the word',color:'#f0c895',rounds:[[fl,cl,bl],[fr,dr,gr],[nt,ns,nd],[mp,ft,lk]].map(([x,...decoys])=>({...x,options:[x.word,...decoys.map(v=>v.word)],mode:'word'}))},
 {title:'The summit gate',ko:'정상의 문',name:'Find the picture word',color:'#f9b9b8',rounds:[[fr,fl,bl],[nt,ns,nd],[fl,fr,cl]].map(([x,...decoys])=>({...x,options:[x.word,...decoys.map(v=>v.word)],mode:'picture'}))}
];
export const COURSE=CHAPTERS.flatMap((s,chapter)=>s.rounds.map((r)=>({...r,chapter})));
export const countParts=r=>r.mode==='pair'?2:1;
export const wordClip=r=>registeredWordAudio(r.word)||sounds[r.clip]?.audio;
export const phoneme=c=>letters[c].sound;
export {blendClip} from './blend-audio.js?v=2';
const consonants=['b','d','f','g','h','l','m','n','p','r','s','t','w','c','k'];
export function targets(r,part){
 if(r.mode!=='pair')return {answer:r.mode==='recognize'?r.blend:r.word,options:r.options};
 const answer=r.blend[part];
 const pool=consonants.filter(c=>c!==answer&&letters[c].id!==letters[answer].id);
 const salt=(r.word.charCodeAt(0)+part*5)%pool.length;
 if(r.chapter===2)return {answer,options:[answer,...Array.from({length:8},(_,i)=>pool[(salt+i)%pool.length])]};
 return {answer,options:[answer,pool[salt],pool[(salt+6)%pool.length]]};
}
export const BASES=[];let x=0;
export const ARENA_START=COURSE.findIndex(r=>r.chapter===2),ARENA_END=COURSE.findIndex(r=>r.chapter===3);
export const inArena=round=>round>=ARENA_START&&round<ARENA_END;
export const arenaCharge=(round,chosen=[])=>Math.max(0,Math.min((ARENA_END-ARENA_START)*2,(round-ARENA_START)*2+chosen.filter(Boolean).length));
for(let i=0;i<COURSE.length;i++){const r=COURSE[i];BASES.push(x);if(inArena(i)){if(i===ARENA_END-1)x+=1920}else x+=(countParts(r)-1)*500+1430}
export const SUMMIT_X=x+180;
export function spots(round,part){
 if(inArena(round)){const b=BASES[round];return Array.from({length:9},(_,i)=>({x:b+[395,645,862][i%3]+[0,12,-9][Math.floor(i/3)],y:[285,438,591][Math.floor(i/3)]+[0,16,-15][i%3]}))}
 const base=BASES[round]+part*500;const shift=[-24,18,-5,32,-18][round%5];return [{x:base+562,y:337+shift},{x:base+803,y:455+shift*.5},{x:base+665,y:575+shift*.7}]}
export const origin=(round,part=0)=>round===COURSE.length?SUMMIT_X-180:BASES[round]+(inArena(round)?0:part*500);
export const berth=round=>({x:origin(round)+180,y:inArena(round)?480:480+(round%3-1)*17});
