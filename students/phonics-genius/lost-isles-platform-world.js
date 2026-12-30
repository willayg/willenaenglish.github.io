// Lost Isles is a normal realm hunt again. Collision coordinates, authored
// shortcuts, sound-orb addresses and art all refer to the real shared engine.
import {createIslesScenery,createIslesLife,paintIslesPortal,drawIslesFerries} from './lost-isles-platform-art.js?v=explore2';
import {LOST_NARRATION} from './lost-isles-voices.js?v=1';
const P=(a,b,y,k,root)=>Object.freeze({a,b,y,k,root});
// Three broad islands, with no physical jump targets anywhere in the
// 1410- and 1420-unit sea channels. Preserve all island platform IDs for
// normal shared-engine movement; only the two marked links are ferries.
const platforms=Object.freeze([
 P(0,610,1000,'earth',0),P(45,540,840,'stone',0),P(180,570,675,'stone',0),
 P(30,250,520,'branch',0),P(290,605,415,'stone',0),P(70,395,260,'stone',0),
 P(495,610,915,'stone',0),
 P(2020,2580,1000,'earth',1),P(2050,2475,835,'stone',1),P(2120,2600,675,'stone',1),
 P(1990,2350,515,'branch',1),P(2280,2615,350,'stone',1),P(2070,2410,190,'stone',1),
 P(2480,2630,920,'stone',1),
 P(4000,4700,1000,'earth',2),P(4030,4460,840,'stone',2),P(4250,4690,690,'stone',2),
 P(3910,4235,510,'branch',2),P(4210,4660,365,'stone',2),P(4010,4340,205,'stone',2),
 P(510,655,575,'stone',0),P(3910,4055,730,'stone',2)
]);
export const ferries=Object.freeze([
 Object.freeze({id:0,a:0,b:7,ax:565,bx:2070,kind:'boat',name:'West Sea'}),
 Object.freeze({id:1,a:7,b:14,ax:2530,bx:4050,kind:'boat',name:'East Sea'})
]);
const links=Object.freeze([
 [0,1,160,330],[1,2,195,390],[2,3,310,135],[2,4,300,480],[3,4,150,340],[4,5,480,270],[3,5,150,275],
 [0,6,400,570],[6,1,565,410],[6,20,510,630],[2,20,420,585],[20,4,600,460],
 [7,8,2125,2320],[8,9,2195,2390],[9,10,2370,2155],[9,11,2350,2540],
 [10,11,2170,2410],[11,12,2520,2300],[10,12,2200,2360],
 [7,13,2360,2550],[13,8,2570,2420],[13,9,2540,2440],
 [14,15,4050,4280],[15,16,4180,4450],[16,18,4420,4590],
 [16,17,4320,4080],[17,18,4070,4340],[18,19,4480,4200],[17,19,4055,4230],
 [14,21,4160,3975],[21,15,3990,4195],[21,17,3990,4105],
 ...ferries.map(f=>[f.a,f.b,f.ax,f.bx])
]);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function height(p,x){
 if(['earth','boat','raft'].includes(p.k))return p.y;
 const u=clamp((x-p.a)/(p.b-p.a),0,1),span=p.b-p.a;
 return p.y+Math.min(1,span/210)*(8*Math.sin(Math.PI*u+Math.PI*.5)-12*Math.sin(Math.PI*u)+3*Math.sin(2*Math.PI*u+span*.01))
}
// Every orb lives on land. The first word sends the student across the
// west sea to a real island terrace. Later missions include the third island,
// with decoys on the same shore as the word to avoid pointless ferry trips.
const sites=[
 [0,170],[1,350],[2,500],[3,135],[4,495],[5,235],[6,555],[20,585],
 [7,2140],[8,2340],[9,2480],[10,2100],[11,2530],[12,2215],
 [13,2550],[21,3990],[14,4600],[15,4150],[16,4500],[17,4040],[18,4545],[19,4220],
 [0,525],[14,4080],[11,2350],[1,115]
];
const west=[0,1,2,3,4,5,6,7,22,25],middle=[8,9,10,11,12,13,14,24],east=[15,16,17,18,19,20,21,23];
const orderFor=index=>{
 const n=index%12;
 if(n===0)return [0,3,8,25,2,5,22,6,1,4];
 // Alternate shore-local hunts. More demanding words at the end visit
 // the eastern island beyond BOTH open-water ferry routes.
 const a=[west,west,west,middle,west,middle,west,middle,east,west,middle,east][n];
 const offset=(index*3)%a.length;
 return Array.from({length:a.length},(_,i)=>a[(offset+i*3)%a.length])
};
const locations=Object.freeze(Object.fromEntries([...'abcdefghijklmnopqrstuvwxyz'].map((c,i)=>[c,[sites[i],sites[(i+11)%sites.length]]])));
export function islesWordOrbs(wordOrUnits,index,platformHeight=height,Px=platforms){
 const units=Array.isArray(wordOrUnits)?wordOrUnits.slice():String(wordOrUnits).match(/igh|ie|ue|ew|oo|./g)||[];
 const groups=['igh','ie','ue','ew','oo','oa','ai','ee'],singles=[...'aeioubdptrmgnshckflwxyzqv'];
 const decoys=[...groups.filter(c=>!units.includes(c)),...singles.filter(c=>!units.includes(c))];
 const pool=orderFor(index);
 const clusterDecoys=decoys.filter(c=>c.length>1),singleDecoys=decoys.filter(c=>c.length===1);
 const rotate=(arr,n)=>arr.map((_,i)=>arr[(i+n)%arr.length]);
 const distractors=[...rotate(clusterDecoys,index%Math.max(1,clusterDecoys.length)).slice(0,2),...rotate(singleDecoys,index%Math.max(1,singleDecoys.length)).slice(0,2)];
 const letters=[...units,...distractors].slice(0,pool.length);
 return letters.map((letter,slot)=>{
  const [id,x]=sites[pool[slot]];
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
export const islesWorld={width:4700,worldHeight:1100,platforms,links,height,locations,growth,ferries,
 skyTop:'#476b88',skyMiddle:'#82b9bd',sky:tones('#97cecb','#efdbac'),
 skyTopStages:tones('#476b88','#55758f'),skyMiddleStages:tones('#82b9bd','#b9d9c8'),
 createScenery:()=>createIslesScenery(platforms,height),...createIslesLife(platforms,height),
 missionGrowth,drawPortal:paintIslesPortal,drawFerries:(g,stage,t,cx,cy,w,h,state)=>drawIslesFerries(g,stage,t,cx,cy,w,h,state,ferries)
};
export const ISLES_INTRO=[{
 en:'Beyond the sea, the old islands lie sleeping beneath the waves. Listen for their hidden sounds, and bring the Lost Isles back to the light.',
 ko:'바다 너머 오래된 섬들이 파도 아래 잠들어 있어요. 숨겨진 소리를 잘 듣고 잃어버린 섬들을 빛으로 되돌려 주세요.',
 from:[295,850],to:[2450,460],ms:10400,audio:LOST_NARRATION.intro
}];
export const ISLES_END=[{
 en:'You have called the islands home. The tide is calm, and the sea remembers your magic. Well done, Bunny Fox!',
 ko:'섬들이 다시 돌아왔어요. 잔잔한 바다가 너의 마법을 기억해요. 잘했어, 바니 폭스!',
 from:[4290,430],to:[300,850],ms:8500,audio:LOST_NARRATION.outro
}];
