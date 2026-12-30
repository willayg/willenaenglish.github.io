// Lost Isles is a normal realm hunt again. Collision coordinates, authored
// shortcuts, sound-orb addresses and art all refer to the real shared engine.
import {createIslesScenery,createIslesLife,paintIslesPortal} from './lost-isles-platform-art.js?v=platform1';
import {LOST_NARRATION} from './lost-isles-voices.js?v=1';
const P=(a,b,y,k,root)=>Object.freeze({a,b,y,k,root});
const platforms=Object.freeze([
 P(0,610,1000,'earth',0), P(45,540,840,'stone',0), P(180,570,675,'stone',0),
 P(30,250,520,'branch',0), P(290,605,415,'stone',0), P(70,395,260,'stone',0),
 P(638,802,1000,'boat',-1),
 P(820,1380,1000,'earth',1), P(850,1275,835,'stone',1), P(920,1400,675,'stone',1),
 P(790,1150,515,'branch',1), P(1080,1415,350,'stone',1), P(870,1210,190,'stone',1),
 P(1400,1580,1000,'raft',-1),
 P(1600,2300,1000,'earth',2), P(1630,2060,840,'stone',2), P(1850,2290,690,'stone',2),
 P(1510,1835,510,'branch',2), P(1810,2260,365,'stone',2), P(1610,1940,205,'stone',2),
 P(650,800,740,'stone',3),P(1420,1580,710,'stone',4)
]);
const links=Object.freeze([
 [0,1,160,330],[1,2,195,390],[2,3,310,135],[2,4,300,480],[3,4,150,340],[4,5,480,270],[3,5,150,275],
 [0,6,555,720],[6,7,715,865],[7,8,925,1120],[8,9,995,1190],[9,10,1170,955],[9,11,1150,1340],
 [10,11,970,1210],[11,12,1320,1100],[10,12,1000,1160],
 [7,13,1330,1490],[13,14,1490,1650],[14,15,1650,1880],[15,16,1780,2050],[16,18,2020,2190],
 [16,17,1920,1680],[17,18,1670,1940],[18,19,2080,1800],[17,19,1655,1830],
 [6,20,665,778],[2,20,505,715],[20,8,757,930],[13,21,1420,1550],[9,21,1330,1490],[21,15,1540,1745]
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function height(p,x){
 if(['earth','boat','raft'].includes(p.k))return p.y;
 const u=clamp((x-p.a)/(p.b-p.a),0,1),span=p.b-p.a;
 return p.y+Math.min(1,span/210)*(8*Math.sin(Math.PI*u+Math.PI*.5)-12*Math.sin(Math.PI*u)+3*Math.sin(2*Math.PI*u+span*.01))
}
// Every site is aligned to an actual shelf. Later missions explore different
// islands and return to the same tidal shrine. Boat decks and living rafts
// are genuine navigable surfaces, not decorative shortcuts painted on water.
const sites=[
 [0,170],[1,350],[2,500],[3,135],[4,495],[5,235],[6,720],[20,735],
 [7,940],[8,1140],[9,1280],[10,900],[11,1330],[12,1015],
 [13,1490],[21,1490],[14,2200],[15,1750],[16,2100],[17,1640],[18,2145],[19,1820],
 [0,525],[14,1680],[11,1150],[1,115]
];
const zones=[
 [0,1,2,3,4,5,6,7,22,25],
 [6,7,8,9,10,11,12,13,24,2,4],
 [14,15,16,17,18,19,20,21,23,10,13],
 [4,5,7,9,11,13,15,17,19,21,24],
 [0,22,1,3,8,9,12,14,16,18,20,25],
 [2,6,7,10,12,13,14,15,17,19,21,23]
];
const locations=Object.freeze(Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c,i)=>[c,[sites[i],sites[(i+11)%sites.length]]])));
export function islesWordOrbs(wordOrUnits,index,platformHeight=height,Px=platforms){
 const units=Array.isArray(wordOrUnits)?wordOrUnits.slice():String(wordOrUnits).match(/igh|ie|ue|ew|oo|./g)||[];
 const groups=['igh','ie','ue','ew','oo','oa','ai','ee'],singles=[...'aeioubdptrmgnshckflwxyzqv'];
 const decoys=[...groups.filter(c=>!units.includes(c)),...singles.filter(c=>!units.includes(c))];
 const pool=zones[index%zones.length];
 // Stride chosen coprime to length when rotating across an island's levels.
 const step=pool.length===12?5:3,offset=(Math.floor(index/zones.length)*3)%pool.length;
 const clusterDecoys=decoys.filter(c=>c.length>1),singleDecoys=decoys.filter(c=>c.length===1);
 const rotate=(arr,n)=>arr.map((_,i)=>arr[(i+n)%arr.length]);
 const distractors=[...rotate(clusterDecoys,index%Math.max(1,clusterDecoys.length)).slice(0,2),...rotate(singleDecoys,index%Math.max(1,singleDecoys.length)).slice(0,2)];
 const letters=[...units,...distractors].slice(0,pool.length);
 return letters.map((letter,slot)=>{
  const [id,x]=sites[pool[(offset+slot*step)%pool.length]];
  return {letter,id,x,y:platformHeight(Px[id],x)-44,slot}
 })
}
const growth=['Islands asleep','A ripple wakes','Stone remembers','Sea glass shines','Tide pools stir','Roots turn green','First flowers','Coral lights','The lagoon sings','Vines awaken','The wind returns','Fairy boats','The tide glows','The Lost Isles awaken!'];
const mix=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
const tones=(a,b)=>Array.from({length:14},(_,i)=>mix(a,b,i/13));
const missionGrowth=stage=>'<g class="mission-growth">'+Array.from({length:stage},(_,i)=>{
 const a=Math.PI*(.08+i/Math.max(1,stage-1)*.84),x=180+Math.cos(a)*142,y=175+Math.sin(a)*91,c=['#abe4da','#f3dfaf','#f3b3bf','#d0eaa7'][i%4];
 return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'"><circle cx="'+x+'" cy="'+y+'" r="13" fill="'+c+'" opacity=".18"/><path transform="translate('+x+' '+y+')" d="M0 -8L6 -4 8 1 0 9 -8 1 -6 -4Z" fill="'+c+'"/></g>'
}).join('')+'</g>';
export const islesWorld={width:2300,worldHeight:1100,platforms,links,height,locations,growth,
 skyTop:'#476b88',skyMiddle:'#82b9bd',sky:tones('#97cecb','#efdbac'),
 skyTopStages:tones('#476b88','#55758f'),skyMiddleStages:tones('#82b9bd','#b9d9c8'),
 createScenery:()=>createIslesScenery(platforms,height),...createIslesLife(platforms,height),
 missionGrowth,drawPortal:paintIslesPortal
};
export const ISLES_INTRO=[{
 en:'Beyond the sea, the old islands lie sleeping beneath the waves. Listen for their hidden sounds, and bring the Lost Isles back to the light.',
 ko:'바다 너머 오래된 섬들이 파도 아래 잠들어 있어요. 숨겨진 소리를 잘 듣고 잃어버린 섬들을 빛으로 되돌려 주세요.',
 from:[295,850],to:[1435,460],ms:10400,audio:LOST_NARRATION.intro
}];
export const ISLES_END=[{
 en:'You have called the islands home. The tide is calm, and the sea remembers your magic. Well done, Bunny Fox!',
 ko:'섬들이 다시 돌아왔어요. 잔잔한 바다가 너의 마법을 기억해요. 잘했어, 바니 폭스!',
 from:[1650,430],to:[300,850],ms:8500,audio:LOST_NARRATION.outro
}];
