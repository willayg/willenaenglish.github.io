import {wordAudio} from './voices.js?v=woods-voice1';
// Reviewed material only. The silent-e combinations stay in two spelling pieces;
// pupils hear the complete word before finding pieces, never a false sound for silent e.
const REVIEW=[
 {word:'cat',pieces:['c','a','t'],stage:0},
 {word:'ship',pieces:['sh','i','p'],stage:0},
 {word:'frog',pieces:['fr','o','g'],stage:0},
 {word:'cake',pieces:['cak','e'],stage:1},
 {word:'kite',pieces:['kit','e'],stage:1},
 {word:'hope',pieces:['hop','e'],stage:1},
 {word:'cube',pieces:['cub','e'],stage:1},
 {word:'rain',pieces:['r','ai','n'],stage:2},
 {word:'boat',pieces:['b','oa','t'],stage:2},
 {word:'brush',pieces:['br','u','sh'],stage:3},
 {word:'train',pieces:['tr','ai','n'],stage:3}
];
const LONG=[
 {word:'cake',pieces:['cak','e'],stage:0},{word:'tree',pieces:['tr','ee'],stage:0},{word:'boat',pieces:['b','oa','t'],stage:0},
 {word:'kite',pieces:['kit','e'],stage:1},{word:'rain',pieces:['r','ai','n'],stage:1},{word:'cube',pieces:['cub','e'],stage:1},
 {word:'hope',pieces:['hop','e'],stage:2},{word:'leaf',pieces:['l','ea','f'],stage:2},{word:'play',pieces:['pl','ay'],stage:2},
 {word:'pine',pieces:['pin','e'],stage:3},{word:'snow',pieces:['sn','ow'],stage:3},{word:'tube',pieces:['tub','e'],stage:3}
];
export const ROUTE=new URLSearchParams(globalThis.location?.search||'').get('route')==='review'?'review':'long';
export const CHAPTERS=ROUTE==='long'?['The courtyard','The archway','The fountains','The sanctuary']:['First echoes','Magic E','Twin vowels','Final echoes'];
export const WORDS=(ROUTE==='long'?LONG:REVIEW).map(x=>({...x,audio:wordAudio(x.word)}));
export const STARTS=CHAPTERS.map((_,i)=>WORDS.findIndex(w=>w.stage===i));
const letters='abcdefghijklmnopqrstuvwxyz'.split('');
const groups=[
 ['a','e','i','o','u'],['b','d','g','p','q','k','t'],['m','n','r','l','w','v'],['s','z','f','h','j','c','x','y'],['sh','ch','th','ng','ck'],['fr','br','tr','dr','gr','cr','fl','sl','pl','cl','st','sp','sk','sn'],['ai','oa','ee','ea','ay','ow'],['cak','kit','hop','cub','pin','tub','cap','tap','rip','hid','cod','cut','mat','pet']
];
export const SITES=[
 [-5,-3],[-2,-6],[2,-6],[5,-3],[6,1],[3,5],[-2,6],[-6,2],[-4,4],[4,-5]
].map(([x,y],id)=>({x,y,id}));
const choose=(xs,salt,n)=>Array.from({length:n},(_,i)=>xs[(i+salt)%xs.length]);
export function getOptions(row,part){
 const w=WORDS[row],answer=w.pieces[part],pool=(groups.find(a=>a.includes(answer))||letters).filter(x=>x!==answer);
 const extras=answer.length===1?letters.filter(x=>x!==answer&&!pool.includes(x)):groups.flat().filter(x=>x!==answer&&!pool.includes(x)&&x.length===answer.length);
 const decoys=choose(pool,(row*3+part*7)%pool.length,Math.min(3,pool.length));
 const spare=(extras.length?extras:pool).filter(x=>x!==answer&&!decoys.includes(x));
 if(spare.length)decoys.push(spare[(row+part*5)%spare.length]);
 const all=[answer,...new Set(decoys)].slice(0,5),target=(row*7+part*3+1)%all.length;
 all.splice(all.indexOf(answer),1);all.splice(target,0,answer);
 // A deterministic different site per choice; no immediate target reappearance.
 const spacing=[0,3,5,7,9];return all.map((value,i)=>({...SITES[(spacing[i]+row*2+part*3)%SITES.length],value}))
}
export function validateSave(s,start=0){if(!s||!Number.isInteger(s.row)||s.row<start||s.row>WORDS.length)return {row:start,part:0};const n=WORDS[s.row]?.pieces.length||0;return {row:s.row,part:Math.max(0,Math.min(n,Number.isInteger(s.part)?s.part:0))}}
