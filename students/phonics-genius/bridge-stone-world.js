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
// Weathered ashlar: softly chipped hand-cut sandstone shapes, muted
// strata, and incised glyphs. The exact same stone artist is used for
// collectable blocks, carried blocks and masonry in the bridge.
const stonePalettes=[
 ['#d8b68d','#c6a078','#aa805e','#e2c39b','#8d684f'],
 ['#d9bb9a','#cbaa83','#ae8768','#e7cba6','#936e54'],
 ['#cfa786','#b99271','#9c7257','#d9b997','#88624e'],
 ['#dfbd93','#caa47e','#af855f','#e8cba3','#947053']
];
const stoneShapes=[
 {outer:'M-31 -12L-25 -20Q-19 -24 -12 -23L9 -24 23 -21Q30 -18 32 -11L31 10 27 19 19 23 -12 23 -25 20 -31 14Z',
  front:'M-30 -11L-22 -14 -10 -13 7 -14 24 -11 26 0 24 16 19 22 -12 23 -25 20 -31 14Z',
  cap:'M-31 -12L-25 -20Q-19 -24 -12 -23L9 -24 23 -21Q30 -18 32 -11L24 -11 7 -14 -10 -13 -22 -14Z',
  side:'M24 -11L32 -11 31 10 27 19 19 23 24 16 26 0Z'},
 {outer:'M-32 -10L-30 -16 -22 -22 -5 -24 15 -23 27 -18 31 -10 30 15 23 21 7 23 -14 22 -28 18 -32 9Z',
  front:'M-32 -10L-20 -13 -4 -14 12 -12 24 -12 26 -3 24 15 23 21 7 23 -14 22 -28 18 -32 9Z',
  cap:'M-32 -10L-30 -16 -22 -22 -5 -24 15 -23 27 -18 31 -10 24 -12 12 -12 -4 -14 -20 -13Z',
  side:'M24 -12L31 -10 30 15 23 21 24 15 26 -3Z'},
 {outer:'M-32 -9L-27 -19 -18 -24 2 -22 20 -24 29 -17 32 -8 30 11 24 20 10 23 -15 22 -25 19 -32 11Z',
  front:'M-32 -9L-20 -14 -6 -13 6 -12 22 -13 26 -7 25 13 24 20 10 23 -15 22 -25 19 -32 11Z',
  cap:'M-32 -9L-27 -19 -18 -24 2 -22 20 -24 29 -17 32 -8 26 -7 22 -13 6 -12 -6 -13 -20 -14Z',
  side:'M26 -7L32 -8 30 11 24 20 25 13Z'},
 {outer:'M-32 -8L-28 -17 -20 -22 -4 -24 14 -24 25 -20 31 -13 32 3 29 16 21 23 3 22 -16 23 -27 18 -30 12Z',
  front:'M-32 -8L-23 -13 -8 -13 8 -14 22 -12 26 -5 25 12 21 23 3 22 -16 23 -27 18 -30 12Z',
  cap:'M-32 -8L-28 -17 -20 -22 -4 -24 14 -24 25 -20 31 -13 32 3 26 -5 22 -12 8 -14 -8 -13 -23 -13Z',
  side:'M26 -5L32 3 29 16 21 23 25 12Z'}
].map(v=>Object.fromEntries(Object.entries(v).map(([k,d])=>[k,path(d)])));
const stoneGrain=[path('M-30 -9Q-14 -13 -2 -9T27 -11'),path('M-30 19Q-14 15 -2 19T27 17')];
const stoneDetails=[
 path('M-29 -7q6 2 10 1M13 -10l8 2 4 3M-28 15l6 2 6 -1M13 19l7 -3 5 1'),
 path('M-27 -7l5 1 3 3M18 -10l4 3 -1 4M-26 12l4 3 5 0M10 20l8 -2'),
 path('M-28 -8q6 4 12 3M17 -9l5 1 2 3M-28 13l5 4 7 -1M14 19l5 -4 3 1'),
 path('M-28 -6l6 -2 5 3M18 -10l3 3 1 5M-26 15l8 1 3 4M11 20l10 -3')
];
function stoneSeed(id){const n=Number(String(id||'0').split('-').at(-1));return Number.isFinite(n)?Math.abs(Math.floor(n)):0}
function stoneArt(g,letter,seed,deck=false){
 const i=seed%stoneShapes.length,shape=stoneShapes[i],[light,mid,dark,highlight,shade]=stonePalettes[i];
 const front=g.createLinearGradient(-14,-14,12,23);front.addColorStop(0,light);front.addColorStop(.55,mid);front.addColorStop(1,dark);
 fill(g,shape.outer,shade);fill(g,shape.front,front);
 const top=g.createLinearGradient(0,-24,0,-7);top.addColorStop(0,highlight);top.addColorStop(1,light);fill(g,shape.cap,top);
 fill(g,shape.side,shade);stroke(g,shape.outer,'#79553c88',.8);
 g.save();g.clip(shape.front);
 // Broad sediment traces and small worn pits stay outside the glyph.
 for(const line of stoneGrain)stroke(g,line,'#f4d7ac42',.9);
 stroke(g,stoneDetails[i],'#76513a62',.95);
 for(let j=0;j<8;j++){
  const q=Math.sin((j+1)*13.7+seed*4.1),u=Math.sin((j+2)*9.8+seed*1.7),xx=q*(j%2?4:5)+(j%2?20:-21),yy=u*11+4;
  g.fillStyle=j%3===0?'#ebcfa65e':'#72513b43';g.beginPath();g.ellipse(xx,yy,.55+(j%3)*.23,.5,0,0,Math.PI*2);g.fill()
 }
 g.restore();
 // The lower edge catches light, while the upper wall of the incision
 // is dark. Avoid an outlined printed-letter look.
 if(letter){
  g.font='600 '+(deck?20:23)+'px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f0d6ae';g.fillText(letter,-2,6.4);
  g.fillStyle='#674a38';g.fillText(letter,-2,5);
  g.fillStyle='#785740';g.globalAlpha=.46;g.fillText(letter,-2,4.55);g.globalAlpha=1;
 }
}
export function drawBridgeStone(g,o,t){
 g.save();g.translate(o.x,o.y);stoneArt(g,o.letter,stoneSeed(o.brick));g.restore()
}
// Arch art is static after a four-stone span is laid. Bake the vector
// masonry once per span, retaining the existing game rendering budget.
const archCache=new Map();
function paintBridgeArch(g,l,r){const arch=path(`M${l} 1042H${r}V1535H${r-22}V1236Q${(l+r)/2} 1050 ${l+22} 1236V1535H${l}Z`);
  const grad=g.createLinearGradient(l,1100,r,1400);grad.addColorStop(0,'#9d6e52');grad.addColorStop(.55,'#c5956b');grad.addColorStop(1,'#80544c');fill(g,arch,grad);
  g.save();g.clip(arch);
  // Individually jointed sandstone courses with staggered mortar seams.
  for(let yy=1065,row=0;yy<1535;yy+=37,row++){
   stroke(g,path(`M${l-2} ${yy}Q${(l+r)/2} ${yy+2} ${r+2} ${yy}`),'#77543d69',1.5);
   stroke(g,path(`M${l-2} ${yy+1.5}Q${(l+r)/2} ${yy+3.5} ${r+2} ${yy+1.5}`),'#dfb69054',.9);
   for(let xx=l+(row%2?24:48);xx<r;xx+=48){stroke(g,path(`M${xx} ${yy-37}l${Math.sin(row+xx)*2} 37`),'#79513d50',1)}
  }
  const rim=path(`M${l+22} 1236Q${(l+r)/2} 1050 ${r-22} 1236`);
  stroke(g,rim,'#78533e',22);stroke(g,rim,'#dbb58d',17);stroke(g,rim,'#e6c29b',2);
  // Radial joints around the stone arch, nested in the silhouette.
  for(let j=0;j<=12;j++){
   const u=j/12,v=1-u,x=v*v*(l+22)+2*u*v*(l+r)/2+u*u*(r-22),y=v*v*1236+2*u*v*1050+u*u*1236;
   const dx=r-l-44,dy=372*(2*u-1),len=Math.hypot(dx,dy);stroke(g,path(`M${x} ${y}l${dy/len*14} ${-dx/len*14}`),'#8b6047b0',1.5)
  }
  g.restore();stroke(g,rim,'#a37856',1.5);
}
function drawCachedArch(g,l,r){
 if(typeof document==='undefined'){paintBridgeArch(g,l,r);return}
 let tile=archCache.get(l);if(!tile){
  tile=document.createElement('canvas');tile.width=Math.ceil((r-l+4)*2);tile.height=1000;
  const ctx=tile.getContext('2d');ctx.scale(2,2);ctx.translate(-(l-2),-1040);
  paintBridgeArch(ctx,l,r);archCache.set(l,tile);
 }
 g.drawImage(tile,l-2,1040,tile.width/2,tile.height/2);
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
  drawCachedArch(g,l,r);
 }
 for(let i=0;i<placed;i++){
  const l=BRIDGE_START+i*span,r=l+span;if(!overlaps(cx,cx+w,l-5,r+5))continue;
  // Dark mortar joins the same sculpted stone faces into the flat deck.
  if(i>0)fill(g,path(`M${l-4} 1008L${l+3} 1010 ${l+5} 1035 ${l-1} 1042 ${l-5} 1036Z`),'#89634f');
  g.save();g.translate((l+r)/2,1021.3);g.scale((span-2)/64,.89);stoneArt(g,bridgeRounds[i].team,i+1,true);g.restore();
 }
 // The east gate slowly glows once the last segment is placed.
 if(placed===N&&cx+w>BRIDGE_GOAL-90){const hglow=g.createRadialGradient(BRIDGE_GOAL,902,4,BRIDGE_GOAL,902,105);hglow.addColorStop(0,'#ffedb4cc');hglow.addColorStop(1,'#ffedb400');g.fillStyle=hglow;g.fillRect(BRIDGE_GOAL-105,797,210,210)}
 if(placed<N&&overlaps(cx,cx+w,BRIDGE_DOCK-60,BRIDGE_DOCK+50)){
  const x=BRIDGE_DOCK;g.save();g.translate(x,978);g.scale(1.18,.94);stoneArt(g,'',2);g.restore();
  g.save();g.shadowBlur=10;g.shadowColor='#e9c88e';stroke(g,path(`M${x-17} 970h34M${x-11} 964v12M${x+11} 964v12`),'#faf0b7',2);g.restore()
 }
}
export const bridgeWorld={...riverWorld,platforms,links,height,growth,width:4440,worldHeight:1500,createScenery,drawLife,interactLife:(x,y)=>x<2300&&riverWorld.interactLife(x,y,13),bankWetness:(x,y)=>x<2260?riverWorld.bankWetness(x,y,13):0};
