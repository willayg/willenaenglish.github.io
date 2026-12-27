// Magic E: the alien planet. Geometry and learning data are independent
// from the shared Phonics Genius exploration engine.
const BASE='https://get-audio-urls.willena.workers.dev/audio/';
export const MAGIC_INTRO=BASE+'bunny-fox-phonics-magic-e-intro--607972338deba989aa6db91abeb162777736127a67d2f3d0206ab6baba6afb8.mp3';
export const MAGIC_PAIRS=[
 {short:'cap',long:'cape',power:'glide',platform:0,x:60,choices:[['cat',-380],['cap',60],['cup',420]],letters:[['a',-210],['o',250],['e',455]],shortAudio:BASE+'game_voice_worlds_beyond_15065d78fb525a774667be9d05a964615617d620.mp3',longAudio:BASE+'bunny-fox-phonics-word-cape--67deffe3b46e566c5c18ed4fd39b2e03f9757dfc04ffd48ab43da571676e735d.mp3'},
 {short:'kit',long:'kite',power:'lift',platform:2,x:1600,choices:[['kid',1150],['cut',1380],['kit',1600]],letters:[['e',1120],['i',1490],['a',1680]],shortAudio:BASE+'game_voice_worlds_beyond_0a188cb09d748e61ddfcb19a82d100f115067cfd.mp3',longAudio:BASE+'bunny-fox-phonics-word-kite--3591a5f42988663e7622cfe68d9ddeae432b56d733cf287278b794df671a67f4.mp3'},
 {short:'pin',long:'pine',power:'grow',platform:4,x:2350,choices:[['pin',2350],['pen',2550],['pan',2750]],letters:[['i',2360],['e',2560],['o',2780]],shortAudio:BASE+'game_voice_worlds_beyond_a8f3d37f7d464342b4be438f0e277df3dd1a54e1.mp3',longAudio:BASE+'bunny-fox-phonics-word-pine--ca15958fbb9639945c1e2f2df639d431cec7d2f1efdea833eb77d3b37584c016.mp3'},
 {short:'cub',long:'cube',power:'push',platform:8,x:3750,choices:[['cup',3500],['cub',3750],['cab',3980]],letters:[['o',3490],['a',3760],['e',4020]],shortAudio:BASE+'game_voice_worlds_beyond_f7b78141b5e7398459834d33d6251affe5947e1d.mp3',longAudio:BASE+'bunny-fox-phonics-word-cube--9a775dfc925c8286087b5b8fd3364dc2713832fb553ed25563150fbc532b956d.mp3'}
];
const platforms=[
 {a:-520,b:520,y:1450,k:'earth'}, {a:700,b:950,y:1160,k:'stone'},
 {a:1080,b:1750,y:1330,k:'earth'}, {a:1880,b:2080,y:950,k:'stone'},
 {a:2180,b:2880,y:740,k:'stone'}, {a:2980,b:3160,y:560,k:'branch'},
 {a:3260,b:3440,y:400,k:'branch'}, {a:3540,b:3690,y:260,k:'branch'},
 {a:3400,b:4120,y:180,k:'stone'}, {a:4280,b:4680,y:90,k:'stone'}
];
const links=[[0,1,470,760],[1,2,900,1140],[2,3,1690,1960],[3,4,2030,2240],[4,5,2820,3060],[5,6,3120,3340],[6,7,3400,3600],[7,8,3620,3660],[8,9,4060,4340]];
const unlock=[0,1,1,2,2,3,3,3,3,4];
export const MAGIC_GOAL=4520,MAGIC_FINAL_PLATFORM=9,MAGIC_CUBE_X=3750,MAGIC_SOCKETS=[{x:3905,correct:false},{x:4050,correct:true}];
export function magicPlatformEnabled(id,round,solved=false){return unlock[id]!==undefined&&round>=unlock[id]&&(id!==9||solved)}
export function magicCanTraverse(from,to,round,solved=false){return magicPlatformEnabled(from,round,solved)&&magicPlatformEnabled(to,round,solved)&&links.some(([a,b])=>a===from&&b===to||a===to&&b===from)}
export function magicPowerForJump(from,to,round){
 const a=Math.min(from,to),b=Math.max(from,to);
 if(b===a+1&&a<2&&round>=1)return 'glide';
 if(b===a+1&&a>=2&&a<=3&&round>=2)return 'lift';
 if(b===a+1&&a>=4&&a<=7&&round>=3)return 'grow';
 return '';
}
export function magicAction(round,phase,label){
 const q=MAGIC_PAIRS[round];if(!q)return 'none';
 if(phase==='hunt')return label===q.short?'found':'wrong';
 if(phase==='fetch')return label==='e'?'carried':'wrong';
 if(phase==='return')return label===q.short?'transformed':'none';
 return 'none';
}
export function magicChoiceCorrect(pair,phase,withE){return !!pair&&(phase===0&&!withE||phase===1&&withE)}
const path=d=>new Path2D(d),fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?path(d):d)},stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(typeof d==='string'?path(d):d)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const overlap=(l,r,a,b)=>l<=b&&r>=a;
const sky=Array.from({length:14},(_,i)=>i<5?'#c88665':i<9?'#dc946b':'#e9ad78');
const growth=['Dormant planet','First spark','Amber energy','Cape unlocked','Wind returns','Crystal lift','Kite unlocked','Living seed','New branches','Pine unlocked','Lights awaken','Stone magic','Almost home','Magic restored'];
function halo(g,x,y,r,c,alpha=1){g.save();g.globalAlpha=alpha;const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const distant=[
 path('M-500 1120L-80 810Q70 720 180 725L280 665 455 700 522 840 715 900 885 766 993 654 1130 670 1235 825 1420 848 1545 690 1710 672 1828 770 1960 740 2080 610 2250 650 2430 810 2700 770V1600H-500Z'),
 path('M-300 1200L-50 955 170 930 245 820 355 815 440 905 680 940 805 809 950 822 1080 920 1220 875 1335 745 1480 770 1590 910 1840 920 1930 799 2090 782 2200 870 2420 850 2640 973V1600H-300Z')
];
const rockForms=platforms.flatMap((p,i)=>{
 if(p.k==='branch')return [];
 const {a,b,y}=p,ww=b-a,drift=i%2?18:-22;
 // Jagged strata with a sculpted base. Upper plateaux remain independently walkable.
 const d='M'+a+' '+y+' H'+b+' L'+(b-9)+' '+(y+28)+' '+(b-26)+' '+(y+47)+' '+(b-15)+' '+(y+83)+' '+(b-ww*.16)+' '+(y+159)+' '+(b-ww*.09)+' '+(y+243)+' '+(b-ww*.29)+' 1550 H'+(a+ww*.16+drift)+' L'+(a+ww*.10)+' '+(y+260)+' '+(a+ww*.05)+' '+(y+170)+' '+(a+25)+' '+(y+88)+' '+(a+8)+' '+(y+40)+' Z';
 return [{d,a,b,y,p:path(d)}]
});
function rock(g,q){
 const c=g.createLinearGradient(0,q.y,0,q.y+800);c.addColorStop(0,'#dc8b53');c.addColorStop(.19,'#ab5c45');c.addColorStop(.57,'#82444b');c.addColorStop(1,'#563949');fill(g,q.p,c);g.save();g.clip(q.p);
 for(let yy=q.y+35;yy<1450;yy+=49)stroke(g,`M${q.a-12} ${yy}Q${(q.a+q.b)/2} ${yy+Math.sin(yy*.024)*14} ${q.b+17} ${yy-7}`,'#f6af7650',2.1);
 fill(g,`M${q.b-22} ${q.y}Q${q.b-75} ${q.y+180} ${q.b-68} ${q.y+340}L${q.b-150} 1450H${q.b+20}V${q.y}Z`,'#80424b66');g.restore();
 stroke(g,`M${q.a<0?0:q.a} ${q.y}H${q.b}`,'#ffd39b',3.6)
}
function crystal(g,x,y,s,phase=0){g.save();g.translate(x,y);g.scale(s,s);
 fill(g,'M-20 0L-23 -29 -13 -43 -3 -27 0 0Z','#697b9a');
 fill(g,'M-10 0L-9 -47 5 -69 22 -42 16 0Z',phase?'#64c5b3':'#7e9bb2');
 fill(g,'M-9 -47L5 -69 5 -12 -10 0Z',phase?'#b8eee0':'#c1d5c4');
 fill(g,'M5 -12L22 -42 16 0 -10 0Z',phase?'#3c8d8f':'#546b91');
 fill(g,'M17 0L18 -21 28 -36 37 -17 33 0Z','#b58da6');
 stroke(g,'M5 -69V-12L16 0','#e9fff0a0',1);g.restore()}
function alienGrass(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);
 fill(g,'M-31 0Q-26 -24 -19 -30Q-13 -13 -9 -4Q-9 -40 0 -46Q6 -27 4 -4Q18 -34 31 -31Q27 -11 16 0Z','#607d79');
 stroke(g,'M-8 -2Q-4 -26 0 -41M14 -3Q20 -17 29 -28','#9cc4a1',1.4);g.restore()}
function drawRockGate(g,x,y,enabled){g.save();g.translate(x,y);
 fill(g,'M-77 0V-104L-43-152 0-174 43-152 77-104V0H50V-99L27-129 0-143-27-129-50-99V0Z','#8e626d');
 stroke(g,'M-77 0V-104L-43-152 0-174 43-152 77-104V0','#e9b67d',3.5);
 fill(g,'M-50 0V-99L-27-129 0-143 27-129 50-99V0Z',enabled?'#4c929c':'#5b4957');
 if(enabled){halo(g,0,-70,63,'#a4f6c86d',.85);for(let i=0;i<4;i++){const yy=-100+i*22;stroke(g,'M-32 '+yy+'H32','#c0e9bf66',1.7)}}
 stroke(g,'M-40-12V-96L-22-120 0-133 22-120 40-96V-12',enabled?'#c9f9d5':'#a97a7e',3.5);
 fill(g,'M-8-158L0-169 8-158 0-147Z','#ffe29e');g.restore()}
// Individually placed silhouettes behind the actual walkable surfaces. Their bases
// overlap the terrain, so the rocks and alien plants belong to the landscape.
function spire(g,x,y,s,variant=0){
 g.save();g.translate(x,y);g.scale(s,s);
 if(variant===0){
  fill(g,'M-105 0Q-84-32-76-82L-56-103-63-159-33-203-15-262 20-290 39-252 34-195 61-179 70-113 91-64 110 0Z','#bc785f');
  fill(g,'M-15-262L20-290 39-252 34-195 61-179 70-113 91-64 110 0H24L24-72 13-132 28-182Z','#965d62');
  stroke(g,'M-56-103Q-10-111 55-119M-63-159Q-19-162 45-175M-30-204L33-210','#d9a078',4)
 }else if(variant===1){
  fill(g,'M-103 0L-88-128-73-145-69-226-37-260 0-245 19-188 36-166 25-117 49-89 62 0Z','#936575');
  fill(g,'M-69-226L-37-260 0-245 19-188-22-173-33-111-63 0H-103L-88-128-73-145Z','#c17e72');
  stroke(g,'M-85-122Q-22-134 37-143M-71-202L9-212','#dda491',3)
 }else{
  fill(g,'M-126 0L-104-64-72-83-74-142-23-194 0-231 22-206 34-123 76-90 87-42 124 0Z','#ad6f65');
  fill(g,'M-23-194L0-231 22-206 34-123 76-90 87-42 124 0H27L2-59-11-111 0-162Z','#8b5969');
  stroke(g,'M-75-142Q-21-146 28-154M-102-64Q-5-72 74-86','#dfa27e',3.8)
 }
 g.restore()
}
function alienPlant(g,x,y,s,tone=0){
 g.save();g.translate(x,y);g.scale(s,s);const stem=tone?'#967d9b':'#688f8f',edge=tone?'#e7b7a5':'#acd9b1';
 stroke(g,'M0 0Q-19-43-5-92Q5-144-13-191M-5-67Q22-91 41-119M-4-126Q-26-138-44-160',stem,13);
 for(const [xx,yy,z] of [[-13,-191,1],[41,-119,.75],[-44,-160,.65]]){
  g.save();g.translate(xx,yy);g.scale(z,z);fill(g,'M0 0Q-43-3-51-33Q-29-41-5-22Q-13-68 5-87Q24-55 12-23Q43-45 52-28Q42-2 0 0Z',stem);stroke(g,'M0 0L5-75M2-9L-40-30M3-10L43-26',edge,1.6);g.restore()
 }
 stroke(g,'M0 0Q-17-46-3-93Q7-144-13-191',edge,2);
 g.restore()
}
function relic(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);fill(g,'M-60 0L-54-135-36-173 7-190 45-165 59-126 60 0H34V-121L20-142-3-148-25-134-34-111V0Z','#a77268');
 stroke(g,'M-60 0L-54-135-36-173 7-190 45-165 59-126 60 0','#e2aa82',2.5);
 fill(g,'M-31-1V-111L-22-132-3-144 19-139 30-120V-1Z','#77576a');
 stroke(g,'M-20-113L-7-130 17-121M-16-96H16M-16-76H16','#be968b',2.2);g.restore()
}
const landmarks=[
 [-1080,1000,.9,'relic',0],[-640,1000,.62,'plant',1],[-240,1000,.55,'spire',2],
 [55,1000,.80,'spire',0],[752,1000,.52,'plant',1],
 [1285,890,.48,'spire',1],[1980,1000,.58,'plant',0],[2680,1000,.8,'relic',0],
 [2910,735,.63,'spire',2],[3244,465,.58,'plant',1],[3910,465,.54,'spire',0],
 [4900,125,.75,'relic',0],[5690,125,.85,'spire',1],[6240,125,.7,'plant',0]
];
function createScenery(){
 return Object.assign((g,layer,l,top,r,b,stage)=>{
  if(layer===0){
   if(overlap(l,r,-100,4500)&&b>80&&top<650){
    // The great amber gas giant and a small violet moon.
    halo(g,720,310,255,'#ffd19e36',.75);g.fillStyle='#e5aa84';g.beginPath();g.arc(720,310,142,0,Math.PI*2);g.fill();
    g.save();g.beginPath();g.arc(720,310,142,0,Math.PI*2);g.clip();fill(g,'M550 283Q700 250 883 304L883 342Q700 294 550 325Z','#c68782');fill(g,'M550 360Q720 327 890 374L890 394Q715 365 550 390Z','#f5ce9a');g.restore();
    g.fillStyle='#9b84aa';g.beginPath();g.arc(1060,172,39,0,Math.PI*2);g.fill();g.fillStyle='#cfacb1';g.beginPath();g.ellipse(1051,159,10,5,.5,0,Math.PI*2);g.fill()
   }
   if(overlap(l,r,1610,2420)&&overlap(top,b,-30,450)){g.save();g.translate(2010,220);g.rotate(-.28);stroke(g,'M-207 0Q0 53 207 0','#d8b5b66b',7);g.fillStyle='#cb9c97';g.beginPath();g.arc(0,0,87,0,6.283);g.fill();g.save();g.beginPath();g.arc(0,0,87,0,6.283);g.clip();fill(g,'M-96-18Q0-30 96-15V15Q0-4-96 20Z','#edc1a1');g.restore();stroke(g,'M-207 0Q0-53 207 0','#f0d0b47b',6);g.restore()}
   // Floating isles with upward waterfalls — this planet does not do gravity properly.
   for(const [ix,iy,iw] of [[-700,420,210],[300,300,150],[1500,380,190],[2450,290,140],[3600,340,200],[5100,260,160]]){
    if(!overlap(l,r,ix-iw,ix+iw)||!overlap(top,b,iy-90,iy+260))continue;
    const bobY=iy+Math.sin(performance.now()/2400+ix)*7;
    fill(g,`M${ix-iw} ${bobY}Q${ix} ${bobY-34} ${ix+iw} ${bobY}L${ix+iw*.55} ${bobY+52}Q${ix} ${bobY+96} ${ix-iw*.55} ${bobY+52}Z`,'#a86a72');
    fill(g,`M${ix-iw} ${bobY}Q${ix} ${bobY-34} ${ix+iw} ${bobY}L${ix+iw*.8} ${bobY+12}Q${ix} ${bobY-12} ${ix-iw*.8} ${bobY+12}Z`,'#7fb9a3');
    for(const wx of [ix-iw*.4,ix+iw*.25]){
     g.save();g.globalAlpha=.5;
     stroke(g,`M${wx} ${bobY+40}Q${wx+8} ${bobY+120} ${wx-4} ${bobY+205}`,'#bdf3e6',5);
     stroke(g,`M${wx+14} ${bobY+36}Q${wx+20} ${bobY+105} ${wx+10} ${bobY+175}`,'#e6fff6',2.4);
     g.restore();
    }
    // eyeball flower watching from the isle
    const ex=ix+iw*.45,ey=bobY-38;
    stroke(g,`M${ex} ${bobY-8}Q${ex+6} ${ey+16} ${ex} ${ey+8}`,'#688f8f',5);
    g.fillStyle='#f6ecd8';g.beginPath();g.arc(ex,ey,15,0,6.283);g.fill();
    g.fillStyle='#7a4a72';g.beginPath();g.arc(ex+3,ey+1,7,0,6.283);g.fill();
    g.fillStyle='#241a2e';g.beginPath();g.arc(ex+4,ey+1,3.4,0,6.283);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(ex+1,ey-4,2.2,0,6.283);g.fill();
   }
   return
  }
  if(layer===1||layer===2){
   const col=layer===1?'#996272':'#b77a72';
   for(let j=0;j<4;j++){g.save();g.translate(j*1770,layer===2?65:0);fill(g,distant[layer-1],col);g.restore()}
   // Strange beacon-shaped distant silhouettes, with quiet rust-coloured depths.
   for(const xx of [1650,2730,3830]){if(!overlap(l,r,xx-180,xx+180))continue;fill(g,'M'+(xx-100)+' 1200L'+(xx-58)+' 840Q'+(xx-72)+' 690 '+xx+' 622Q'+(xx+65)+' 690 '+(xx+45)+' 840L'+(xx+110)+' 1200Z',layer===1?'#8f6170':'#ae7478')}
   return
  }
  for(const [x,y,s,type,variant] of landmarks){if(!overlap(l,r,x-140*s,x+140*s)||!overlap(top,b,y-300*s,y+35))continue;if(type==='spire')spire(g,x,y,s,variant);else if(type==='plant')alienPlant(g,x,y,s,variant);else relic(g,x,y,s)}
  for(const q of rockForms)if(overlap(l,r,q.a-100,q.b+100)&&b>=q.y)rock(g,q);
  // Tentacle arches curling out of the ground, suckers glowing.
  for(const [ax,ay,ah] of [[-950,1000,300],[-120,1000,240],[900,1000,0],[2150,1000,280],[3450,465,220],[5050,125,200]]){
   if(!ah||!overlap(l,r,ax-160,ax+260)||!overlap(top,b,ay-ah-60,ay+20))continue;
   const sway=Math.sin(performance.now()/1900+ax)*9;
   stroke(g,`M${ax} ${ay}Q${ax-30} ${ay-ah*.62} ${ax+70+sway} ${ay-ah}Q${ax+150+sway} ${ay-ah*.9} ${ax+165+sway} ${ay-ah*.55}`,'#8a5f83',26);
   stroke(g,`M${ax} ${ay}Q${ax-30} ${ay-ah*.62} ${ax+70+sway} ${ay-ah}`,'#b98bb0',9);
   for(let i=1;i<=5;i++){
    const u=i/6,sx=ax-30*u+100*u*u+sway*u,sy=ay-ah*(u*1.55-u*u*.62);
    g.fillStyle='#ffd9ec';g.beginPath();g.arc(sx+12,sy,5.5-u*2,0,6.283);g.fill();
   }
  }
  // Giant glowing mushrooms.
  for(const [mx,my,ms] of [[-420,1000,1.15],[560,1000,.8],[1850,1000,1.0],[2620,1000,.75],[3320,465,.9],[4950,125,.8]]){
   if(!overlap(l,r,mx-120*ms,mx+120*ms)||!overlap(top,b,my-190*ms,my+20))continue;
   g.save();g.translate(mx,my);g.scale(ms,ms);
   fill(g,'M-17 0Q-12-70-7-118H9Q14-66 19 0Z','#e8d3c0');
   const capGrad=g.createRadialGradient(-24,-150,8,0,-118,105);
   capGrad.addColorStop(0,'#c98bb8');capGrad.addColorStop(.65,'#9a5f92');capGrad.addColorStop(1,'#6f4470');
   fill(g,'M-104-112Q-92-176 0-184Q94-176 104-112Q52-92 0-98Q-54-92-104-112Z',capGrad);
   for(const [dx,dy,dr] of [[-56,-140,13],[-12,-162,17],[38,-146,12],[68,-124,9],[-82,-120,8]]){
    g.fillStyle='rgba(190,255,230,.9)';g.beginPath();g.arc(dx,dy,dr,0,6.283);g.fill();
   }
   halo(g,0,-128,120,'#bdf8e633',.8);
   g.restore();
  }
  for(const [a,z] of [[780,1260],[1430,1950]])if(overlap(l,r,a,z)&&b>1300){fill(g,'M'+(a-20)+' 1365Q'+((a+z)/2)+' 1331 '+(z+20)+' 1365V1500H'+(a-20)+'Z','#b45a4b');stroke(g,'M'+a+' 1365Q'+((a+z)/2)+' 1331 '+z+' 1365','#f7a773',4)}
  for(let i=0;i<platforms.length;i++){const p=platforms[i];if(p.k==='branch')continue;for(const [x,sz] of [[p.a+46,.76],[p.b-42,.95]])if(overlap(l,r,x-45,x+48)&&overlap(top,b,p.y-90,p.y+5)){crystal(g,x,p.y,sz,stage>8);alienGrass(g,x-26,p.y,sz*.75)}}
  if(overlap(l,r,MAGIC_GOAL-75,MAGIC_GOAL+75)&&overlap(top,b,-60,126))drawRockGate(g,MAGIC_GOAL,125,stage>=13);

 },{coverNear:()=>false,actorForeground:()=>{}})
}
const cap=path('M-32 4Q-30 -24 -4 -29Q20 -31 29 -8L30 3L42 11Q24 19 -3 12L-32 12Z');
const cape=path('M-15 -35Q0 -28 15 -35Q26 -5 39 34Q18 45 0 34Q-20 45 -40 34Q-23 -2 -15 -35Z');
const kite=path('M0 -39L34 0 0 46 -34 0Z');
const kit=path('M-32 -21H32V25H-32Z');
const pin=path('M-6 -24Q0 -39 7 -24L5 -2 0 34 -5 -2Z');
function objectArt(g,kind,long,scale=1){g.save();g.scale(scale,scale);const peach='#f3b07f',blue='#78cfc9',edge='#fce3b0';
 if(kind==='glide'){
  if(!long){fill(g,cap,'#cc815f');stroke(g,'M-27 3Q0 -4 29 3',edge,2);fill(g,'M-14 -24Q0 -38 11 -23Z','#f9ca85')}
  else {fill(g,cape,'#b56883');fill(g,'M-12 -31Q0 -26 12 -31L16 -15Q1 -9 -16 -15Z','#f9ca86');stroke(g,'M-13 -17Q-13 13 -28 33M12 -17Q14 10 28 33','#dfabb1',2)}
 }else if(kind==='lift'){
  if(!long){fill(g,kit,'#b9815d');fill(g,'M-32 -21L-22 -29H26L32 -21Z','#e5bf8e');stroke(g,'M-32 -4H32M-16 -21V25M17 -21V25','#d9aa7b',2);fill(g,'M-6 -7H7V6H-6Z',edge)}
  else{fill(g,kite,blue);fill(g,'M0 -39L34 0 0 14Z','#b4ead6');fill(g,'M0 14L-34 0 0 46Z','#91aaa9');stroke(g,'M0 -39V46M-34 0H34',edge,1.8);stroke(g,'M0 46Q17 58 -3 71T-10 91',edge,2)}
 }else if(kind==='push'){
  if(!long){fill(g,'M-34 10Q-37-12-18-24L-31-43Q-17-48-9-27Q0-31 10-26Q18-49 32-42L20-18Q38-11 34 10Q30 27 0 28Q-30 27-34 10Z','#d7a17e');fill(g,'M-10 5Q0-6 10 5Q12 22 0 23Q-12 22-10 5Z','#fbe3b3');g.fillStyle='#655665';for(const x of [-15,15]){g.beginPath();g.arc(x,-7,3.8,0,Math.PI*2);g.fill()}}else{fill(g,'M-35-18L0-40 35-18 0 3Z','#bdf2cd');fill(g,'M-35-18L0 3V37L-35 15Z','#6b9ba4');fill(g,'M0 3L35-18V15L0 37Z','#86bfc0');stroke(g,'M-35-18L0 3 35-18M0 3V37','#e4ffe0',2)}
 }else{
  if(!long){fill(g,pin,'#d9e2c9');g.fillStyle=peach;g.beginPath();g.arc(0,-26,13,0,Math.PI*2);g.fill();stroke(g,'M-4 -33Q-8 -27 -5 -23','#fff0ce',2.2)}
  else {stroke(g,'M0 34V-24','#bf916b',6);fill(g,'M0 -48L-18 -21H-8L-30 3H-16L-39 25H39L16 3H30L8 -21H18Z','#7fb9a3');stroke(g,'M0 -40V19','#d3e1b1',1.6)}
 }g.restore()
}
const fxTimes=[-Infinity,-Infinity,-Infinity,-Infinity];
const STARS=[
 {x:600,y:1280},{x:760,y:1200},{x:920,y:1220},{x:1040,y:1280},
 {x:1800,y:1180},{x:1920,y:1040},{x:2020,y:920},{x:2140,y:820}
];
const starGot=new Set();
export function magicStarsGot(){return starGot.size}
export function magicStarsTotal(){return STARS.length}
export function triggerMagicTransform(index,t=performance.now()){if(index>=0&&index<4)fxTimes[index]=t}
export function resetMagicWorld(){fxTimes.fill(-Infinity);starGot.clear()}
function unlocked(stage,i){return stage>=[3,6,9,13][i]}
function phase(stage,i,t){return unlocked(stage,i)?clamp((t-fxTimes[i])/1100,0,1):0}
function decoy(g,name){
 g.save();g.scale(.82,.82);const warm='#d8a77b',dark='#896478';
 if(name==='cat'){fill(g,'M-32 12V-28L-15-11Q0-20 15-11L32-28V12Q32 29 0 29Q-32 29-32 12Z',warm);for(const x of [-12,12]){g.fillStyle=dark;g.beginPath();g.arc(x,3,3,0,Math.PI*2);g.fill()}stroke(g,'M-5 11L0 16 5 11M-22 12H-35M22 12H35',dark,2)}
 else if(name==='cup'){fill(g,'M-29-24H21L15 26H-20Z',warm);stroke(g,'M21-16Q47-21 40 4Q36 13 18 12','#e8bf8d',7);stroke(g,'M-27-24H20','#fbe1b8',3)}
 else if(name==='kid'){g.fillStyle=warm;g.beginPath();g.arc(0,-21,17,0,Math.PI*2);g.fill();fill(g,'M-18-2Q0-9 18-2L22 30H-22Z','#8cb5ab');stroke(g,'M-13 27L-18 43M13 27L18 43',dark,6)}
 else if(name==='cut'){stroke(g,'M-19-22L25 28M19-22L-25 28','#ebe2bc',5);g.strokeStyle=warm;g.lineWidth=5;for(const x of [-19,19]){g.beginPath();g.arc(x,-22,12,0,6.283);g.stroke()}}
 else if(name==='pen'){g.rotate(.45);fill(g,'M-5-38H5V24L0 38-5 24Z','#88c5c0');stroke(g,'M-5-28H5','#fff0bd',3)}
 else if(name==='pan'){fill(g,'M-35-8Q0-25 35-8L28 18Q0 32-28 18Z','#b2bcc0');stroke(g,'M29 0L51-17','#8a6c6b',8);stroke(g,'M-35-8Q0-25 35-8','#e5d8b8',3)}
 else if(name==='cab'){fill(g,'M-46 6L-37-9-17-12-9-31H19L33-10 46-5V23H-46Z','#ecb277');fill(g,'M-6-28H17L25-12H-13Z','#6a9fa7');for(const x of [-26,27]){g.fillStyle=dark;g.beginPath();g.arc(x,23,12,0,6.283);g.fill()}}
 g.restore()
}
function altar(g,xx,yy,lit){
 g.save();g.translate(xx,yy);fill(g,'M-47 0L-38-14H38L47 0Z','#9b6758');fill(g,'M-38-14L-25-23H25L38-14Z','#d19467');stroke(g,'M-38-14H38',lit?'#d7f7c8':'#f5c595',2);g.restore()
}
function wordLabel(g,word,x,y,lit=false){
 g.fillStyle=lit?'#e4ffdb':'#f9e8c4';g.font='600 23px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(word,x,y)
}
function rune(g,label,x,y,t,on=true){
 const bob=Math.sin(t/430+x)*4;g.save();g.translate(x,y+bob);
 halo(g,0,0,38,on?'#bdf8e68d':'#f7b58f55',.9);g.fillStyle='#437e88';g.beginPath();g.arc(0,0,21,0,6.283);g.fill();g.strokeStyle='#baf2d8';g.lineWidth=1.8;g.stroke();stroke(g,'M-14-9Q-8-17 7-15','#edfce4',2);
 wordLabel(g,label,0,1,true);g.restore()
}
function station(g,q,i,stage,t){
 const yy=platforms[q.platform].y,xx=q.x,z=phase(stage,i,t);
 if(!unlocked(stage,i))return;
 // The cube leaves its pedestal, becoming a movable object.
 altar(g,xx,yy,true);
 if(i===3&&z>=1)return;
 g.save();g.translate(xx,yy-61);if(1-z>.01){g.globalAlpha=1-z;objectArt(g,q.power,false,.78)}if(z>.01){g.globalAlpha=z;objectArt(g,q.power,true,.76)}g.restore();
 wordLabel(g,z>.5?q.long:q.short,xx,yy-116,true);
 if(z>0&&z<1){halo(g,xx,yy-64,93,'#fff0bca0',Math.sin(z*Math.PI));g.strokeStyle='#fff1c4';g.lineWidth=2;g.beginPath();g.arc(xx,yy-64,23+z*64,0,6.283);g.stroke()}
}
function tree(g,stage,t){
 if(stage<9)return;const u=phase(stage,2,t),s=1-Math.pow(1-u,3);if(s<=0)return;
 // One continuous alien pine trunk. Its three angled limbs line up with the actual collision ledges.
 g.save();g.beginPath();g.rect(3800,465-365*s,1060,380*s);g.clip();
 fill(g,'M3825 465Q3873 414 3902 376Q3939 315 4045 299Q4110 273 4165 242Q4245 181 4337 180Q4420 152 4490 126Q4560 95 4640 111L4750 122V139H4630Q4520 146 4458 179Q4364 211 4253 252Q4197 295 4085 329Q3995 369 3960 465Z','#796b72');
 fill(g,'M3840 465Q3901 416 3927 366Q3972 321 4058 319Q4137 268 4180 249Q4243 213 4341 197Q4418 163 4501 138Q4574 114 4644 124L4750 125V133H4630Q4550 139 4501 154Q4388 191 4260 264Q4196 304 4089 344Q4009 384 3949 465Z','#79ad98');
 for(const [a,b,y] of [[4050,4230,350],[4320,4510,240],[4600,4750,125]]){
  fill(g,'M'+(a-36)+' '+(y+41)+'Q'+(a-20)+' '+(y+3)+' '+a+' '+y+'Q'+((a+b)/2)+' '+(y-7)+' '+b+' '+y+'L'+(b-5)+' '+(y+17)+'Q'+((a+b)/2)+' '+(y+25)+' '+(a-20)+' '+(y+43)+'Z','#638b82');
  stroke(g,'M'+a+' '+y+'H'+b,'#d4edac',3);
  for(const xx of [a+28,b-35]){g.save();g.translate(xx,y);fill(g,'M0 1Q-25-12-38-18Q-17-30-3-14Q-7-47 4-56Q11-37 9-14Q29-28 39-15Q22-4 0 1Z','#77a6a0');stroke(g,'M0-1L3-49M2-8L-31-17M3-8L33-15','#b2d7b8',1.4);g.restore()}
 }
 g.restore()
}
function drawLife(g,stage,t,cx,cy,w,h){
 if(cx+w>3750&&cx<4800)tree(g,stage,t);
 for(let i=0;i<MAGIC_PAIRS.length;i++){const q=MAGIC_PAIRS[i],yy=platforms[q.platform].y;if(overlap(cx,cx+w,q.x-92,q.x+92)&&overlap(cy,cy+h,yy-155,yy+30))station(g,q,i,stage,t)}
 for(let j=0;j<36;j++){const xx=(j*173.3+40)%6300+Math.sin(t/1900+j)*12,yy=80+(j*137.4)%1040;if(xx<cx-20||xx>cx+w+20||yy<cy||yy>cy+h)continue;g.save();g.globalAlpha=.23+.36*(.5+.5*Math.sin(t/650+j));g.fillStyle=j%3?'#ffe0ab':'#b6f5dc';g.beginPath();g.arc(xx,yy,1.6+j%2,0,Math.PI*2);g.fill();g.restore()}
 for(let i=0;i<STARS.length;i++){
  const st=STARS[i];if(starGot.has(i)||!overlap(cx,cx+w,st.x-40,st.x+40))continue;
  const bob=Math.sin(t/380+i*1.7)*5,spin=t/700+i;
  halo(g,st.x,st.y+bob,34,'#ffe9a877',.8);
  g.save();g.translate(st.x,st.y+bob);g.rotate(Math.sin(spin)*.35);
  g.beginPath();
  for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=k%2?7:16;
   const px=Math.cos(a)*r,py=Math.sin(a)*r;k?g.lineTo(px,py):g.moveTo(px,py)}
  g.closePath();g.fillStyle='#ffd75e';g.fill();
  g.strokeStyle='#fff3c4';g.lineWidth=1.6;g.stroke();g.restore();
 }
 if(stage>=13&&overlap(cx,cx+w,MAGIC_GOAL-100,MAGIC_GOAL+100))halo(g,MAGIC_GOAL,45,95,'#aff9d06e',.55+.12*Math.sin(t/780))
 // Visible wind paths through the canyon, and updraft columns for the kite.
 if(stage>=3){for(const [a,b,y] of [[780,1260,1000],[1430,1950,890]]){if(!overlap(cx,cx+w,a,b))continue;g.save();g.globalAlpha=.42;for(let j=0;j<3;j++){const xx=a+((t*.08+j*150)%(b-a));stroke(g,'M'+(xx-24)+' '+(y-70-j*21)+'q24 -15 52 -4','#f6d7a7',2)}g.restore()}}
 if(stage>=6){for(const [a,y] of [[2800,975],[3140,720]]){if(!overlap(cx,cx+w,a-140,a+140))continue;g.save();g.globalAlpha=.37;for(let j=0;j<5;j++){const yy=y-((t*.11+j*68)%330);stroke(g,'M'+(a-42)+' '+yy+'q-20 -22 38 -37t38 -36','#d5f5db',2.5)}g.restore()}}
}
export function magicQuestObjects(round,phase){
 const q=MAGIC_PAIRS[round];if(!q)return [];
 const yy=platforms[q.platform].y;
 const data=phase==='fetch'?q.letters:phase==='return'?[[q.short,q.x]]:q.choices;
 return data.map(([label,x])=>({label,x,y:yy-(phase==='fetch'?67:72),platform:q.platform,kind:phase==='fetch'?'rune':'word'}))
}
export function drawMagicQuest(g,round,phase,t,cx,cy,w,h,held,cubeX,solved,selected){
 if(round<4){
  const q=MAGIC_PAIRS[round];
  for(const o of magicQuestObjects(round,phase)){if(!overlap(cx,cx+w,o.x-65,o.x+65)||!overlap(cy,cy+h,o.y-80,o.y+85))continue;
   if(o.kind==='rune'){rune(g,o.label,o.x,o.y,t);continue}
   const yy=platforms[o.platform].y;altar(g,o.x,yy,phase==='return');g.save();g.translate(o.x,yy-60);
   if(o.label===q.short)objectArt(g,q.power,false,.82);else decoy(g,o.label);g.restore();
   wordLabel(g,o.label,o.x,yy-117,phase==='return');
   if(phase==='return'){halo(g,o.x,yy-67,67,'#c6ffd179',.68+.2*Math.sin(t/360));stroke(g,'M'+(o.x-53)+' '+(yy-16)+'q53 14 106 0','#c7ffe2',2)}
  }
 }else{
  if(overlap(cx,cx+w,4900,5800)){
   // Alien magnetic lock: the triangular socket repels the cube. The square socket completes the circuit.
   for(const sock of MAGIC_SOCKETS){
    const x=sock.x,y=125;const lit=solved&&sock.correct;
    if(lit)halo(g,x,y-14,82,'#d5ffc9aa',.95);
    fill(g,'M'+(x-53)+' '+y+'L'+(x-42)+' '+(y-12)+'H'+(x+42)+'L'+(x+53)+' '+y+'Z',lit?'#91d0a5':'#846479');
    stroke(g,'M'+(x-39)+' '+(y-8)+'H'+(x+39),lit?'#d5ffce':'#f8c5a1',3);
    g.save();g.translate(x,y-32);g.strokeStyle=lit?'#ccffdd':'#f8d2a9';g.lineWidth=2.4;
    if(sock.correct){g.strokeRect(-12,-12,24,24)}else{stroke(g,'M0-15L14 10H-14Z','#f8d2a9',2.4)}g.restore()
   }
   g.save();g.translate(cubeX,99);if(selected||solved)halo(g,0,0,68,'#b2ffd0a0',.8);objectArt(g,'push',true,.68);g.restore();
   if(!solved){stroke(g,'M5655 125V-46Q5700-67 5720-46V125','#d6a181',5);g.save();g.globalAlpha=.65;stroke(g,'M5670 104L5707 80M5670 72L5707 48M5670 40L5707 16M5670 8L5707-16','#ed8997',4);g.restore()}
   else{halo(g,5694,18,70,'#c1ffe17b',.8);stroke(g,'M5655 125V-46Q5700-67 5720-46V125','#b8e9b5',4)}
  }
 }
}
export function drawMagicAirRing(g,x,y,t,kind){
 const r=27+3*Math.sin(t/180);halo(g,x,y,57,kind==='lift'?'#b3f3dd8a':'#ffe3b68a',.9);g.strokeStyle='#e1fed0';g.lineWidth=2.5;g.beginPath();g.arc(x,y,r,0,6.283);g.stroke();stroke(g,'M'+(x-11)+' '+(y+4)+'q11 -12 22 0M'+(x-7)+' '+(y-3)+'l7 -7 7 7','#fff4c6',2.7);
}
// E is a constant small companion. Each unlocked traversal visibly uses its power.
export function drawMagicTravel(g,x,y,face,jump,t,finished,held=false){
 if(finished)return;
 if(jump&&(jump.magicPower==='glide'||jump.magicPower==='lift')){
  for(let i=0;i<STARS.length;i++){
   if(!starGot.has(i)&&Math.hypot(STARS[i].x-x,STARS[i].y-(y-30))<58){
    starGot.add(i);halo(g,STARS[i].x,STARS[i].y,60,'#ffe9a8aa',1);
   }
  }
 }
 if(jump?.magicPower==='glide'){
  // Cape worn from her neck: collar at the throat, cloth hanging
  // down her back and trailing below her body as she glides.
  g.save();g.translate(x,y);g.scale(face,1);const flap=Math.sin(t/90)*4;
  fill(g,`M14 -34Q2 -40 -12 -34Q-30 -20 -52 ${-6+flap}Q-66 8 -78 ${16+flap}Q-44 14 -26 4Q-14 -4 -4 -2Q8 -8 14 -20Z`,'#db8eaf');
  fill(g,`M14 -34Q2 -40 -12 -34Q-6 -26 4 -24Q12 -27 14 -34Z`,'#f9ca86');
  stroke(g,`M-8 -26Q-34 -16 -62 ${4+flap}`,'#ffe2bd',2);
  stroke(g,`M-4 -14Q-28 -6 -52 ${10+flap}`,'#c4749a',2);
  g.fillStyle='#ffd75e';g.beginPath();g.arc(11,-29,3.6,0,6.283);g.fill();
  g.strokeStyle='#c98f1b';g.lineWidth=1.2;g.stroke();
  g.restore()
 }else if(jump?.magicPower==='lift'){
  g.save();g.translate(x+Math.sin(t/250)*5,y-100);stroke(g,`M0 27L${x-(x+Math.sin(t/250)*5)} 67`,'#fff0be',1.7);objectArt(g,'lift',true,.46);g.restore()
 }else if(jump?.magicPower==='grow'){halo(g,x,y-20,33,'#aff3ca54',.75)}
 if(!held)return;const xx=x-face*40,yy=y-59+Math.sin(t/420)*5;halo(g,xx,yy,26,'#c0ffdf85',.85);g.fillStyle='#579f9b';g.beginPath();g.arc(xx,yy,12,0,Math.PI*2);g.fill();stroke(g,`M${xx-8} ${yy-5}q8 -8 16 0`,'#e1fff0',1.1);g.fillStyle='#f4fff1';g.font='600 18px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('e',xx,yy)
}
export const magicWorld={platforms,links,locations:{},height:p=>p.y,growth,width:4750,worldHeight:1750,sky,skyTop:'#59405f',skyMiddle:'#b96e63',createScenery,drawLife,interactLife:()=>false,resetLife:resetMagicWorld,bankWetness:()=>0};
