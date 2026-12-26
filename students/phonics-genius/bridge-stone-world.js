// The second river chapter uses the exact Forgotten River artwork and route.
// Twenty fixed stone addresses plus a long bridge over a real 1400-unit gap.
import {riverWorld} from './river-world.js?v=stone-springs1';
export const BRIDGE_START=2300,BRIDGE_END=3700,BRIDGE_DOCK=2228,BRIDGE_GOAL=4210,BRIDGE_DECK_ID=riverWorld.platforms.length,BRIDGE_BANK_ID=BRIDGE_DECK_ID+1;
export const bridgeRounds=[
 {
  "word": "rain",
  "team": "ai",
  "sound": "long_a"
 },
 {
  "word": "tree",
  "team": "ee",
  "sound": "long_e"
 },
 {
  "word": "boat",
  "team": "oa",
  "sound": "long_o"
 },
 {
  "word": "play",
  "team": "ay",
  "sound": "long_a"
 },
 {
  "word": "leaf",
  "team": "ea",
  "sound": "long_e"
 },
 {
  "word": "snow",
  "team": "ow",
  "sound": "long_o"
 },
 {
  "word": "train",
  "team": "ai",
  "sound": "long_a"
 },
 {
  "word": "green",
  "team": "ee",
  "sound": "long_e"
 },
 {
  "word": "coat",
  "team": "oa",
  "sound": "long_o"
 },
 {
  "word": "day",
  "team": "ay",
  "sound": "long_a"
 },
 {
  "word": "sea",
  "team": "ea",
  "sound": "long_e"
 },
 {
  "word": "grow",
  "team": "ow",
  "sound": "long_o"
 },
 {
  "word": "sail",
  "team": "ai",
  "sound": "long_a"
 },
 {
  "word": "sheep",
  "team": "ee",
  "sound": "long_e"
 },
 {
  "word": "road",
  "team": "oa",
  "sound": "long_o"
 },
 {
  "word": "stay",
  "team": "ay",
  "sound": "long_a"
 },
 {
  "word": "beach",
  "team": "ea",
  "sound": "long_e"
 },
 {
  "word": "show",
  "team": "ow",
  "sound": "long_o"
 },
 {
  "word": "feet",
  "team": "ee",
  "sound": "long_e"
 },
 {
  "word": "eat",
  "team": "ea",
  "sound": "long_e"
 }
];
const teamOrder=[2,0,5,1,4,3,8,6,11,7,9,10,14,12,15,13,17,16,19,18];
const stonePositions=[
 [0,195],[0,2025],[7,225],[17,162],[12,429],
 [18,557],[13,570],[2,750],[6,786],[14,958],
 [0,1080],[3,1240],[5,1200],[8,1335],[4,1555],
 [9,1715],[11,1800],[15,2000],[10,2130],[16,2200]
];
export const bridgeStones=stonePositions.map(([platform,x],i)=>({brick:'stone-'+(i+1),id:platform,x,letter:bridgeRounds[teamOrder[i]].team}));
const platforms=[...riverWorld.platforms,{a:BRIDGE_START-23,b:BRIDGE_END+15,y:1000,k:'bridge'},{a:BRIDGE_END,b:4440,y:1000,k:'earth'}];
const links=[...riverWorld.links,[0,BRIDGE_DECK_ID,2180,2380],[BRIDGE_DECK_ID,BRIDGE_BANK_ID,3630,3810]];
const height=(p,x)=>riverWorld.platforms.includes(p)?riverWorld.height(p,x):p.y;
export function currentBridgeStone(round,collected,placed){
 if(round!==placed||round<0||round>=bridgeRounds.length)return null;
 return bridgeStones.find(b=>b.letter===bridgeRounds[round].team&&!collected.includes(b.brick))||null;
}
export function bridgePlatformEnabled(id,placed){return id<BRIDGE_DECK_ID||placed===bridgeRounds.length}
export function validBridgeState(round,placed,collected){
 if(!Number.isInteger(round)||round<0||round>bridgeRounds.length||!Number.isInteger(placed)||placed<0||placed>round||round-placed>1||!Array.isArray(collected)||collected.length!==round||new Set(collected).size!==round)return false;
 const count={};for(const brick of collected){const s=bridgeStones.find(b=>b.brick===brick);if(!s)return false;count[s.letter]=(count[s.letter]||0)+1}
 const required={};for(const r of bridgeRounds.slice(0,round))required[r.team]=(required[r.team]||0)+1;
 return Object.keys({...count,...required}).every(k=>count[k]===required[k])
}
const path=d=>new Path2D(d),fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)},stroke=(g,p,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const overlaps=(l,r,a,b)=>l<=b&&r>=a,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const growth=['The broken crossing','First stones','Sandstone blocks','Carved runes','Foundation stones','The first arch','A growing bridge','The ravine sings','The ancient crossing','Golden mortar','More arches','Almost there','Bridge nearly ready','Bridge restored'];
function drawCliff(g,l,t,r,b){
 if(b<998||!overlaps(l,r,0,2300))return;
 // Continue the desert bank into the gorge, rather than ending the lake in
 // a rectangular cut-out. A weathered sandstone face descends below the
 // waterline, in front of the far mist and behind the new bridge.
 const mass=path('M-20 1100H1800Q2050 1060 2190 1021L2300 1000 2287 1090 2262 1120 2273 1175 2231 1220 2241 1290 2198 1340 2207 1430 2160 1530H-20Z');
 const stone=g.createLinearGradient(0,1000,0,1530);stone.addColorStop(0,'#bb895e');stone.addColorStop(.42,'#97624d');stone.addColorStop(1,'#6d565a');fill(g,mass,stone);g.save();g.clip(mass);
 for(let y=1060;y<1500;y+=52)stroke(g,path(`M${Math.max(1750,l-70)} ${y}Q2160 ${y-14} 2340 ${y+9}`),'#d6a5785c',2.8);
 fill(g,path('M2245 1010L2300 1000 2287 1090 2262 1120 2273 1175 2231 1220 2241 1290 2198 1340 2207 1430 2160 1530 2104 1530 2186 1331 2176 1265 2221 1157Z'),'#794f4b72');g.restore()
}
function drawFarBank(g,l,t,r,b){
 if(!overlaps(l,r,3670,4490))return;
 const plateau=path('M3690 1000L3732 977 3789 981 3819 944 3873 949 3895 876 3968 863 3982 909 4056 899 4090 855 4150 862 4170 923 4238 908 4300 940 4445 923 4490 1535H3835L3793 1441 3813 1382 3762 1320 3780 1257 3739 1194 3757 1133 3710 1074Z');
 const stone=g.createLinearGradient(3670,0,4460,0);stone.addColorStop(0,'#8c574a');stone.addColorStop(.45,'#b67d58');stone.addColorStop(.72,'#d4a16d');stone.addColorStop(1,'#9d6851');
 fill(g,plateau,stone);g.save();g.clip(plateau);
 for(let y=900;y<1530;y+=42)stroke(g,path(`M3650 ${y}Q4045 ${y-17} 4510 ${y+7}`),'#68464065',2.5);
 g.restore();
 // The walking plane is the same height as the completed bridge.
 fill(g,path('M3700 1000Q3850 997 3960 1000T4200 1000L4440 1000 4440 1039Q4140 1031 3950 1044L3730 1036Z'),'#c8a477');
 stroke(g,path('M3700 1000Q3850 997 3960 1000T4200 1000L4440 1000'),'#ecd0a0',3);
 for(const [x,y] of [[3760,998],[3880,997],[4030,999],[4340,999]]){
  fill(g,path(`M${x} ${y}Q${x-21} ${y-15} ${x-26} ${y-37}Q${x-6} ${y-30} ${x} ${y-8}Q${x+8} ${y-41} ${x+28} ${y-38}Q${x+21} ${y-7} ${x} ${y}Z`),'#799c79')
 }
 // Destination gate is rooted on the far bank and has a carved inset.
 fill(g,path(`M${BRIDGE_GOAL-63} 1000V875Q${BRIDGE_GOAL-63} 817 ${BRIDGE_GOAL} 792Q${BRIDGE_GOAL+63} 817 ${BRIDGE_GOAL+63} 875V1000Z`),'#9a644f');
 fill(g,path(`M${BRIDGE_GOAL-47} 1000V875Q${BRIDGE_GOAL-47} 831 ${BRIDGE_GOAL} 811Q${BRIDGE_GOAL+47} 831 ${BRIDGE_GOAL+47} 875V1000Z`),'#60494b');
 stroke(g,path(`M${BRIDGE_GOAL-47} 1000V875Q${BRIDGE_GOAL-47} 831 ${BRIDGE_GOAL} 811Q${BRIDGE_GOAL+47} 831 ${BRIDGE_GOAL+47} 875V1000`),'#e0ac78',4);
 // Low plant and desert-rock silhouettes at the portal's feet.
 fill(g,path(`M${BRIDGE_GOAL-81} 1000L${BRIDGE_GOAL-71} 976 ${BRIDGE_GOAL-50} 985 ${BRIDGE_GOAL-43} 1000Z`),'#b68962')
}
function createScenery(){
 const base=riverWorld.createScenery();
 return Object.assign((g,layer,l,t,r,b,stage)=>{
  if(layer<3){base(g,layer,l,t,r,b,13);return}
  if(l<2300){g.save();g.beginPath();g.rect(l,t,Math.max(0,Math.min(2300,r)-l),b-t);g.clip();base(g,layer,l,t,Math.min(2300,r),b,13);g.restore()}
  drawCliff(g,l,t,r,b);drawFarBank(g,l,t,r,b);
 },{coverNear:(x,y,on,to)=>x<2300&&base.coverNear(x,y,on,to),actorForeground:(g,stage,x,y,on,to)=>{if(x<2300)base.actorForeground(g,13,x,y,on,to)}})
}
// Repaint the complete edge tree after water; its canopy extends past the river clip.
const riverBankForeground=riverWorld.createScenery().actorForeground;
function drawLife(g,stage,t,cx,cy,w,h){
 if(cx<2300){g.save();g.beginPath();g.rect(cx,cy,Math.max(0,Math.min(cx+w,2300)-cx),h);g.clip();riverWorld.drawLife(g,13,t,cx,cy,w,h);g.restore()}
 // The river's back waterline reaches the brink around y=924, while
 // the shallow foreground bank reaches y=1000. Carry BOTH edges over
 // the cut (x=2300). No disconnected, rounded waterfall cap.
 if(cx-w>2450||cx+w<2240||cy>1540)return;
 const body=path('M2296 924C2315 924 2329 936 2330 958C2334 1014 2317 1055 2330 1110C2344 1235 2371 1400 2400 1540L2312 1540C2280 1404 2248 1260 2256 1140C2259 1074 2272 1027 2296 1000Z');
 // At the source use exactly the river channel gradient. Below the lip
 // the water aerates gradually and picks up the pale turquoise of the
 // existing spring falls. The small overlap prevents a hairline seam.
 const water=g.createLinearGradient(0,900,0,1540);
 water.addColorStop(0,'#7fc8bc');water.addColorStop(28/640,'#69b5ac');water.addColorStop(68/640,'#4b999d');water.addColorStop(100/640,'#337b87');
 // Aerated water turns nearly white across the entire width of the sheet.
 water.addColorStop(.205,'#b9e0d7');water.addColorStop(.32,'#e1f2e9');water.addColorStop(.53,'#c8e6df');water.addColorStop(.78,'#bcded9');water.addColorStop(1,'#e6f3e7');
 fill(g,body,water);
 // The foreground shallows visibly spill over the same lip. A soft
 // upstream edge matches the existing bank pools instead of starting as
 // a new solid pillar on top of the river.
 const shallow=path('M2266 987Q2284 984 2297 989C2311 995 2318 1013 2315 1036C2311 1088 2293 1138 2302 1216Q2317 1365 2355 1535L2321 1535Q2289 1375 2277 1253C2266 1148 2280 1091 2288 1043Q2294 1018 2284 1007Q2274 1002 2266 1000Z');
 const pool=g.createLinearGradient(2266,990,2317,990);pool.addColorStop(0,'#9ed5bd00');pool.addColorStop(.38,'#9ed5bd5c');pool.addColorStop(1,'#d0e9df9c');fill(g,shallow,pool);
 // Surface current lines turn continuously down the lip. Keep them
 // clipped to the actual fall after the curve so they never cross rock.
 g.save();g.clip(body);
 // Irregular, milky whitewater ribbons follow the sheet's curves.
 const spray=g.createLinearGradient(0,980,0,1540);
 spray.addColorStop(0,'#f5fff000');spray.addColorStop(.12,'#f5fff0ac');spray.addColorStop(.46,'#effbf0b8');spray.addColorStop(.8,'#f5fff091');spray.addColorStop(1,'#ffffff45');
 fill(g,path('M2298 986C2311 1014 2281 1091 2282 1151S2295 1320 2344 1540H2361C2317 1360 2299 1240 2301 1160S2322 1026 2306 986Z'),spray);
 fill(g,path('M2322 973Q2330 1009 2317 1070T2333 1240Q2353 1391 2390 1539L2378 1539Q2335 1405 2325 1260T2307 1073Q2310 1017 2322 973Z'),spray);
 const soft=g.createLinearGradient(0,1000,0,1540);soft.addColorStop(0,'#ffffff00');soft.addColorStop(.18,'#f7ffef8f');soft.addColorStop(.55,'#ffffff77');soft.addColorStop(1,'#e2f4ead0');
 stroke(g,path('M2297 1012C2280 1080 2272 1140 2287 1255S2322 1410 2346 1536'),soft,3.8);
 stroke(g,path('M2322 1010C2319 1080 2321 1158 2339 1250S2365 1410 2381 1528'),soft,3);
 for(let i=0;i<13;i++){
  const f=((t*.00027*(1+i%3*.065)+i/13)%1),yy=969+f*565,xx=2307+Math.pow(f,2)*53+Math.sin(i*2.8)*26;
  const len=9+f*32;stroke(g,path(`M${xx} ${yy}q-2 ${len*.35} 3 ${len}`),i%3===0?'#ffffffca':'#f8ffef85',i%3===0?2.2:1.15)
 }
 g.restore();
 // Sweeping curves at the lip, not a white outline around a new shape.
 stroke(g,path('M2264 950Q2288 950 2300 955Q2315 961 2318 979'),'#b7e4d58a',1.5);
 stroke(g,path('M2270 989Q2285 988 2299 994Q2311 1005 2308 1027'),'#e2f4db9c',1.6);
 stroke(g,path('M2283 1001Q2296 1005 2299 1021L2297 1040'),'#f3fff1ac',1.15);
 if(cy+h>1430){
  // A small plunge pool at the foot of the canyon receives the falling
  // water and the rejected blocks; leave it below the walking plane.
  const basin=path('M2195 1494Q2240 1467 2308 1464Q2370 1449 2432 1471Q2488 1480 2530 1535H2207Z');
  const deep=g.createLinearGradient(0,1460,0,1540);deep.addColorStop(0,'#72b9b4');deep.addColorStop(.42,'#50999b');deep.addColorStop(1,'#326f78');fill(g,basin,deep);
  g.save();g.clip(basin);
  for(let j=0;j<3;j++){const u=(t*.00054+j/3)%1;g.globalAlpha=(1-u)*.58;g.strokeStyle='#dbf3df';g.lineWidth=1.4;g.beginPath();g.ellipse(2334,1472,13+u*79,4+u*17,0,0,Math.PI*2);g.stroke()}g.restore()
 }
 if(cx+w>=2160&&cx<=2360&&cy+h>=895&&cy<=1020){
  // Full, uninterrupted leaf silhouettes in front of the spillway.
  riverBankForeground(g,13,2260,1000,0,0);
 }
}
const etch=['#cc9d76','#e0b189','#c78d64','#d7a87c'];
export function drawBridgeStone(g,o,t){
 const xx=o.x,yy=o.y;g.save();g.translate(xx,yy);
 const a=etch[Number(o.brick?.split('-').at(-1)||0)%etch.length];
 const top=path('M-29 -14L-20 -22 18 -22 30 -15 22 -6 -22 -7Z'),face=path('M-29 -14L-22 -7 22 -6 30 -15 28 15 21 22 -24 21 -30 14Z');
 fill(g,face,a);fill(g,top,'#efcda3');fill(g,path('M22 -6L30 -15 28 15 21 22 22 -8Z'),'#94664e');
 stroke(g,path('M-29 -14L-22 -7 22 -6M-29 14l7 7 43 1'),'#ead0ad',1.5);
 stroke(g,path('M-26 -11L-21 -16M23 14l4 -3M-24 18l5 -4'),'#9a6b5488',1.15);
 g.fillStyle='#76513f';g.font='600 23px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(o.letter,-2,5);g.strokeStyle='#f9dab6a0';g.lineWidth=.55;g.strokeText(o.letter,-2,5);
 g.restore()
}
export function drawBridgeConstruction(g,placed,cx,cy,w,h,t){
 if(cx+w<BRIDGE_START-100||cx>BRIDGE_GOAL+120)return;
 const N=bridgeRounds.length,span=(BRIDGE_END-BRIDGE_START)/N,top=1000;
 // Ghost sockets on the near abutment, not a fake walkable deck. Each
 // placed piece is structural stone. The entire crossing stays inactive
 // until the final keystone locks the continuous structure together.
 g.save();g.globalAlpha=.66;stroke(g,path(`M${BRIDGE_START} ${top}h${(BRIDGE_END-BRIDGE_START)*.08}`),'#e6c39f',2);g.restore();
 for(let a=0;a<Math.floor(placed/4);a++){
  const l=BRIDGE_START+a*4*span,r=l+4*span;if(!overlaps(cx,cx+w,l-5,r+5))continue;
  const arch=path(`M${l} 1042H${r}V1535H${r-22}V1236Q${(l+r)/2} 1050 ${l+22} 1236V1535H${l}Z`);
  const grad=g.createLinearGradient(l,1100,r,1400);grad.addColorStop(0,'#9d6e52');grad.addColorStop(.55,'#c5956b');grad.addColorStop(1,'#80544c');fill(g,arch,grad);
  stroke(g,path(`M${l+22} 1236Q${(l+r)/2} 1050 ${r-22} 1236`),'#e1b783',4);
  for(let y=1280;y<1510;y+=58){stroke(g,path(`M${l} ${y}h22M${r-22} ${y}h22`),'#d2a6766b',2)}
 }
 for(let i=0;i<placed;i++){
  const l=BRIDGE_START+i*span,r=l+span;if(!overlaps(cx,cx+w,l-5,r+5))continue;
  fill(g,path(`M${l} 1000H${r}V1041H${l}Z`),etch[i%etch.length]);fill(g,path(`M${l} 1000H${r}V1009H${l}Z`),'#edcb9f');
  fill(g,path(`M${l+span*.82} 1009H${r}V1041H${l+span*.82}Z`),'#9d6c55');stroke(g,path(`M${l} 1040H${r}`),'#815b49',2);
  g.save();g.fillStyle='#74503c';g.font='600 17px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(bridgeRounds[i].team,(l+r)/2,1024);g.restore()
 }
 // The east gate slowly glows once the last segment is placed.
 if(placed===N&&cx+w>BRIDGE_GOAL-90){const hglow=g.createRadialGradient(BRIDGE_GOAL,902,4,BRIDGE_GOAL,902,105);hglow.addColorStop(0,'#ffedb4cc');hglow.addColorStop(1,'#ffedb400');g.fillStyle=hglow;g.fillRect(BRIDGE_GOAL-105,797,210,210)}
 if(placed<N&&overlaps(cx,cx+w,BRIDGE_DOCK-60,BRIDGE_DOCK+50)){
  const x=BRIDGE_DOCK;fill(g,path(`M${x-39} 1000L${x-29} 968 ${x-17} 963 ${x+18} 963 ${x+29} 971 ${x+37} 1000Z`),'#977159');
  fill(g,path(`M${x-29} 968L${x-17} 961H${x+17}L${x+29} 969  ${x+20} 980H${x-20}Z`),'#e1ba8c');
  g.save();g.shadowBlur=10;g.shadowColor='#e9c88e';stroke(g,path(`M${x-17} 970h34M${x-11} 964v12M${x+11} 964v12`),'#faf0b7',2);g.restore()
 }
}
export const bridgeWorld={...riverWorld,platforms,links,height,growth,width:4440,worldHeight:1500,createScenery,drawLife,interactLife:(x,y)=>x<2300&&riverWorld.interactLife(x,y,13),bankWetness:(x,y)=>x<2260?riverWorld.bankWetness(x,y,13):0};
