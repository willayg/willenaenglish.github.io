// The second river chapter uses the exact Forgotten River artwork and route.
// Ten deliveries across the original 1400-unit gap, with twenty reusable stone locations.
import {riverWorld} from './river-world.js?v=stone-springs1';
export const BRIDGE_START=2300,BRIDGE_END=3700,BRIDGE_DOCK=2228,BRIDGE_GOAL=4210,BRIDGE_DECK_ID=riverWorld.platforms.length,BRIDGE_BANK_ID=BRIDGE_DECK_ID+1;
const allBridgeRounds=[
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
// Keep the old addresses and sequence for existing saves and varied distractors.
export const bridgeRounds=allBridgeRounds.slice(0,10);
export const legacyBridgeSequence=allBridgeRounds.map(q=>q.team).join('|');
const teamOrder=[2,0,5,1,4,3,8,6,11,7,9,10,14,12,15,13,17,16,19,18];
const stonePositions=[
 [0,195],[0,2025],[7,225],[17,162],[12,429],
 [18,557],[13,570],[2,750],[6,786],[14,958],
 [0,1080],[3,1240],[5,1200],[8,1335],[4,1555],
 [9,1715],[11,1800],[15,2000],[10,2130],[16,2200]
];
export const bridgeStones=stonePositions.map(([platform,x],i)=>({brick:'stone-'+(i+1),id:platform,x,letter:allBridgeRounds[teamOrder[i]].team}));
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
const growth=['The broken crossing','First stones','Sandstone blocks','Carved runes','Foundation stones','Vines take root','A growing bridge','The ravine sings','The ancient crossing','Woven roots','Flowering vines','Almost there','Bridge nearly ready','Bridge restored'];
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
function stoneArt(g,letter,seed,glyphScale=1){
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
  g.scale(glyphScale,1);
  g.font='600 23px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='#f0d6ae';g.fillText(letter,-2,6.4);
  g.fillStyle='#674a38';g.fillText(letter,-2,5);
  g.fillStyle='#785740';g.globalAlpha=.46;g.fillText(letter,-2,4.55);g.globalAlpha=1;
 }
}
export function drawBridgeStone(g,o,t){
 g.save();g.translate(o.x,o.y);stoneArt(g,o.letter,stoneSeed(o.brick));g.restore()
}
// Living bridge: a thick root spine binds the actual sandstone pieces.
// Broad U-shaped hanging vines form over two stones, with branches that
// climb back to the deck and gradually curl around each individual stone.
const STONE_SPAN=(BRIDGE_END-BRIDGE_START)/bridgeRounds.length;
const leafShape=path('M0 0Q-10 -11 -5 -18Q7 -17 10 -6Q6 -1 0 0Z');
const leafVein=path('M0 0Q2 -8 -3 -14');
const rootColors=['#6b7151','#55704f','#7a8358','#567b54','#8d9a65'];
const leafColors=['#86a06b','#648e65','#a5b57a','#739c77','#b1bd85'];
const sagDepth=[92,122,102,146,116];
function sagY(i,x,offset=0){
 const group=Math.floor(i/2),from=BRIDGE_START+group*2*STONE_SPAN,f=clamp((x-from)/(2*STONE_SPAN),0,1);
 return 1046+sagDepth[group]*Math.sin(Math.PI*f)+8*Math.sin(2*Math.PI*f)+offset*Math.sin(Math.PI*f);
}
function curveLine(from,to,evaluate){
 const p=new Path2D();p.moveTo(from,evaluate(from));
 for(let j=1;j<=14;j++){const x=from+(to-from)*j/14;p.lineTo(x,evaluate(x))}
 return p;
}
const vineGeometry=bridgeRounds.map((_,i)=>{
 const l=BRIDGE_START+i*STONE_SPAN,r=l+STONE_SPAN,m=(l+r)/2,y=sagY(i,m),a=sagY(i,l),z=sagY(i,r);
 const sway=Math.sin(i*2.9),group=Math.floor(i/2),dir=i%2?1:-1;
 return {l,r,m,
  spine:path(`M${l-2} 1036Q${m-12} ${1042+sway*3} ${m} 1039T${r+2} 1036L${r+2} 1052Q${m+5} ${1059+sway*5} ${m-5} 1052T${l-2} 1052Z`),
  bark:path(`M${l} 1043Q${m-15} 1048 ${m} 1044T${r} 1043`),
  main:curveLine(l,r,x=>sagY(i,x)),
  braided:curveLine(l,r,x=>sagY(i,x,13+3*Math.sin(group*2.4)+5*Math.sin((x-BRIDGE_START-group*2*STONE_SPAN)/(2*STONE_SPAN)*Math.PI))),
  tie:path(`M${m-9} ${y+3}C${m-23*dir} ${y-14} ${m+18*dir} 1058 ${m+16*dir} 1040`),
  seam:path(`M${l+5} 1050Q${l-8} 1034 ${l+1} 1020Q${l+8} 1011 ${l+5} 1005`),
  foot:path(`M${l+4} 1049Q${l+14} 1040 ${l+21} 1042M${r-17} 1043Q${r-12} 1035 ${r-3} 1038`),
  leaves:[[l+17,sagY(i,l+17),-48,0.72],[m+6,y+8,132,.84],[r-9,sagY(i,r-9)+2,66,.65],[m-8,1048,-120,.56]]
 };
});
function livingLeaf(g,x,y,rotation,size,color,progress=1){
 if(progress<=0)return;
 g.save();g.translate(x,y);g.rotate(rotation*Math.PI/180);g.scale(size*progress,size*progress);
 fill(g,leafShape,color);stroke(g,leafVein,'#d0d8a361',1);
 g.restore()
}
const nearRoot=path('M2225 1005Q2243 995 2259 1008Q2280 1020 2305 1037L2305 1051Q2282 1038 2255 1021Q2241 1010 2225 1005Z');
const farRoot=path('M3693 1038Q3721 1021 3741 1009Q3760 998 3783 1000Q3750 1010 3736 1031Q3722 1049 3693 1053Z');
function continuousVineStroke(g,p,color,width){g.strokeStyle=color;g.lineWidth=width;g.lineCap='butt';g.lineJoin='round';g.stroke(p)}
function vineBud(g,x,y,amount){if(amount<=0)return;g.save();g.translate(x,y);g.scale(amount,amount);g.fillStyle='#e9bd9a';for(let j=0;j<4;j++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(0,-3.7,2.7,4.1,0,0,Math.PI*2);g.fill()}g.fillStyle='#f5d18a';g.beginPath();g.arc(0,0,2.1,0,Math.PI*2);g.fill();g.restore()}
function drawLivingSupport(g,i,progress){
 if(progress<=0)return;const v=vineGeometry[i],p=clamp(progress,0,1),cut=v.l+(v.r-v.l)*p;
 g.save();
 if(p<1){g.beginPath();g.rect(v.l-4,995,(cut-v.l)+8,220);g.clip()}
 // Broad, irregular wooden spine holds the stone sockets together.
 fill(g,v.spine,'#645e43');stroke(g,v.bark,'#a4a07475',1.7);
 // Two living vines weave in a sagging U, not stone arches.
 continuousVineStroke(g,v.main,'#51563e',13.5);continuousVineStroke(g,v.main,rootColors[Math.floor(i/2)%5],9);
 continuousVineStroke(g,v.braided,'#536749',7.2);continuousVineStroke(g,v.braided,'#8c9d68',3.2);
 stroke(g,v.tie,'#5b704c',5.5);stroke(g,v.tie,'#a6b16b83',1.3);
 for(let j=0;j<v.leaves.length;j++){
  const [x,y,rot,size]=v.leaves[j],leafProgress=p===1?1:clamp((cut-x+5)/19,0,1);
  livingLeaf(g,x,y,rot+i%3*9,size,leafColors[(i+j)%5],leafProgress);
 }
 if(i%5===3)vineBud(g,v.m+7,sagY(i,v.m+7)+11,clamp((cut-v.m-6)/20,0,1));
 g.restore();
 if(p<1&&p>.03){
  const yy=sagY(i,cut),halo=g.createRadialGradient(cut,yy,0,cut,yy,19);
  halo.addColorStop(0,'#d2f6bcad');halo.addColorStop(.55,'#a6dda154');halo.addColorStop(1,'#a6dda100');g.fillStyle=halo;g.fillRect(cut-19,yy-19,38,38);
  g.fillStyle='#d9f3b2';g.beginPath();g.arc(cut,yy,2.2,0,Math.PI*2);g.fill();
 }
}
function vineProgress(animation,t,i){
 if(!animation||animation.index!==i)return 1;
 const elapsed=t-animation.start,u=clamp((elapsed-animation.flight*.68)/animation.grow,0,1);
 return u*u*(3-2*u);
}
// Real block travels from Bunny Fox's carried position to the next socket.
export function bridgeStoneMotion(animation,t){
 const u=clamp((t-animation.start)/animation.flight,0,1),ease=u*u*(3-2*u),px=animation.fromX+(animation.toX-animation.fromX)*ease;
 return {x:px,y:animation.fromY+(1021.3-animation.fromY)*ease-68*Math.sin(Math.PI*u),scale:.56+(.89-.56)*ease,scaleX:.56+((STONE_SPAN-2)/64-.56)*ease,rotation:.16*Math.sin(Math.PI*u)*(animation.index%2?-1:1),u};
}
export function drawBridgeFlight(g,animation,t){
 if(!animation)return;
 const p=bridgeStoneMotion(animation,t);if(p.u>=1)return;
 g.save();g.translate(p.x,p.y);g.rotate(p.rotation);g.scale(p.scaleX,p.scale);
 stoneArt(g,bridgeRounds[animation.index].team,stoneSeed(animation.brick),p.scale/p.scaleX);g.restore();
 const halo=g.createRadialGradient(p.x,p.y,3,p.x,p.y,45);halo.addColorStop(0,'#c0e3a634');halo.addColorStop(1,'#b0e7c600');
 g.fillStyle=halo;g.fillRect(p.x-45,p.y-45,90,90)
}
export function drawBridgeConstruction(g,placed,cx,cy,w,h,t,animation=null,collected=[]){
 if(cx+w<BRIDGE_START-130||cx>BRIDGE_GOAL+120)return;
 const N=bridgeRounds.length,span=STONE_SPAN,top=1000,supportCount=Math.min(N,Math.max(placed,animation?animation.index+1:0));
 // Delicate rooted sockets emerge from the bank, not an artificial
 // solid platform. Every new segment grows out of the preceding one.
 if(supportCount>0&&overlaps(cx,cx+w,2220,2307)){
  const p=vineProgress(animation,t,0);if(p>0){g.save();g.globalAlpha=Math.min(1,p*3);fill(g,nearRoot,'#6d6848');stroke(g,path('M2242 1006Q2270 1015 2303 1042'),'#9a9c66',2);livingLeaf(g,2278,1026,-82,.8,'#91a96d',Math.min(1,p*2));g.restore()}
 }
 if(placed===N&&overlaps(cx,cx+w,3690,3785)){
  fill(g,farRoot,'#6d6848');livingLeaf(g,3741,1009,32,.7,'#9eab73');
 }
 for(let i=0;i<supportCount;i++){
  const l=BRIDGE_START+i*span,r=l+span;if(!overlaps(cx,cx+w,l-12,r+12))continue;
  drawLivingSupport(g,i,vineProgress(animation,t,i))
 }
 for(let i=0;i<placed;i++){
  const v=vineGeometry[i];if(!overlaps(cx,cx+w,v.l-10,v.r+10))continue;
  // The etched face is held in a living socket. The front-facing
  // tendrils hug the outside edges, keeping the letters clear.
  g.save();g.translate(v.m,1021.3);g.scale((span-2)/64,.89);stoneArt(g,bridgeRounds[i].team,stoneSeed(collected[i]||'stone-'+(i+1)),.89*64/(span-2));g.restore();
  const p=vineProgress(animation,t,i);if(p>0){
   g.save();g.globalAlpha=Math.min(1,p*1.6);stroke(g,v.seam,'#6c7c4c',4.1);stroke(g,v.foot,'#718c57',3.1);
   if(p>.65)livingLeaf(g,v.l+7,1038,-28,.62,leafColors[i%5],(p-.65)/.35);g.restore()
  }
 }
 // Glowing destination only after the crossing is complete.
 if(placed===N&&cx+w>BRIDGE_GOAL-90){const hglow=g.createRadialGradient(BRIDGE_GOAL,902,4,BRIDGE_GOAL,902,105);hglow.addColorStop(0,'#ffedb4cc');hglow.addColorStop(1,'#ffedb400');g.fillStyle=hglow;g.fillRect(BRIDGE_GOAL-105,797,210,210)}
 if(placed<N&&overlaps(cx,cx+w,BRIDGE_DOCK-60,BRIDGE_DOCK+50)){
  const x=BRIDGE_DOCK;g.save();g.translate(x,978);g.scale(1.18,.94);stoneArt(g,'',2);g.restore();
  g.save();g.shadowBlur=10;g.shadowColor='#e9c88e';stroke(g,path(`M${x-17} 970h34M${x-11} 964v12M${x+11} 964v12`),'#faf0b7',2);g.restore()
 }
}
export const bridgeWorld={...riverWorld,platforms,links,height,growth,width:4440,worldHeight:1500,createScenery,drawLife,interactLife:(x,y)=>x<2300&&riverWorld.interactLife(x,y,13),bankWetness:(x,y)=>x<2260?riverWorld.bankWetness(x,y,13):0};
