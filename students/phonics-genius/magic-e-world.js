// Magic E: the alien planet. Geometry and learning data are independent
// from the shared Phonics Genius exploration engine.
const BASE='https://get-audio-urls.willena.workers.dev/audio/';
export const MAGIC_INTRO=BASE+'bunny-fox-phonics-magic-e-intro--607972338deba989aa6db91abeb162777736127a67d2f3d0206ab6baba6afb8.mp3';
export const MAGIC_PAIRS=[
 {short:'cap',long:'cape',power:'glide',platform:0,x:285,shortAudio:BASE+'game_voice_worlds_beyond_15065d78fb525a774667be9d05a964615617d620.mp3',longAudio:BASE+'bunny-fox-phonics-word-cape--67deffe3b46e566c5c18ed4fd39b2e03f9757dfc04ffd48ab43da571676e735d.mp3'},
 {short:'kit',long:'kite',power:'lift',platform:1,x:1210,shortAudio:BASE+'game_voice_worlds_beyond_0a188cb09d748e61ddfcb19a82d100f115067cfd.mp3',longAudio:BASE+'bunny-fox-phonics-word-kite--3591a5f42988663e7622cfe68d9ddeae432b56d733cf287278b794df671a67f4.mp3'},
 {short:'pin',long:'pine',power:'grow',platform:2,x:1500,shortAudio:BASE+'game_voice_worlds_beyond_a8f3d37f7d464342b4be438f0e277df3dd1a54e1.mp3',longAudio:BASE+'bunny-fox-phonics-word-pine--ca15958fbb9639945c1e2f2df639d431cec7d2f1efdea833eb77d3b37584c016.mp3'}
];
const platforms=[
 {a:0,b:475,y:1000,k:'earth'}, {a:1110,b:1480,y:1000,k:'earth'},
 {a:1370,b:1685,y:705,k:'stone'}, {a:1730,b:1970,y:465,k:'branch'},
 {a:2050,b:2540,y:465,k:'stone'}
];
const links=[[0,1,433,1180],[1,2,1320,1490],[2,3,1630,1830],[3,4,1930,2110]];
export const MAGIC_GOAL=2380;
export function magicPlatformEnabled(id,round){return id===0||id===1&&round>=1||id===2&&round>=2||id>=3&&round>=3}
export function magicPowerForJump(from,to,round){
 const a=Math.min(from,to),b=Math.max(from,to);
 if(a===0&&b===1&&round>=1)return 'glide';
 if(a===1&&b===2&&round>=2)return 'lift';
 if(a===2&&b===3&&round>=3)return 'grow';
 return '';
}
export function magicChoiceCorrect(pair,phase,withE){return !!pair&&(phase===0&&!withE||phase===1&&withE)}
const path=d=>new Path2D(d),fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?path(d):d)},stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(typeof d==='string'?path(d):d)};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const overlap=(l,r,a,b)=>l<=b&&r>=a;
const sky=Array.from({length:14},(_,i)=>i<5?'#c88665':i<9?'#dc946b':'#e9ad78');
const growth=['Dormant planet','First spark','Amber energy','Magic E','Cape unlocked','Wind returns','Crystal lift','Kite unlocked','Living seed','New branches','Pine unlocked','Lights awaken','Almost home','Magic restored'];
function halo(g,x,y,r,c,alpha=1){g.save();g.globalAlpha=alpha;const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c);z.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const distant=[
 path('M-500 1120L-80 810Q70 720 180 725L280 665 455 700 522 840 715 900 885 766 993 654 1130 670 1235 825 1420 848 1545 690 1710 672 1828 770 1960 740 2080 610 2250 650 2430 810 2700 770V1600H-500Z'),
 path('M-300 1200L-50 955 170 930 245 820 355 815 440 905 680 940 805 809 950 822 1080 920 1220 875 1335 745 1480 770 1590 910 1840 920 1930 799 2090 782 2200 870 2420 850 2640 973V1600H-300Z')
];
const rockForms=[
 {d:'M-40 1000H475L468 1057 442 1081 450 1160 404 1215 381 1410H-40Z',a:-40,b:476,y:1000},
 {d:'M1110 1000H1480L1470 1092 1452 1150 1463 1240 1400 1410H1080L1094 1270 1117 1160 1103 1085Z',a:1075,b:1480,y:1000},
 {d:'M1370 705H1685L1672 769 1620 804 1630 880 1604 944 1510 1000H1394L1410 926 1398 862 1379 795Z',a:1370,b:1685,y:705},
 {d:'M2050 465H2548V1450H2020L2057 1300 2040 1180 2070 1055 2038 925 2060 790 2038 645Z',a:2020,b:2548,y:465}
].map(q=>({...q,p:path(q.d)}));
function rock(g,q){
 const c=g.createLinearGradient(0,q.y,0,q.y+800);c.addColorStop(0,'#d58452');c.addColorStop(.19,'#ab5c45');c.addColorStop(.57,'#82444b');c.addColorStop(1,'#563949');fill(g,q.p,c);g.save();g.clip(q.p);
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
function drawRockGate(g,x,y,enabled){g.save();g.translate(x,y);fill(g,'M-68 0V-107Q-68 -153 0 -184Q68 -153 68 -107V0H44V-107Q44 -137 0 -155Q-44 -137 -44 -107V0Z','#b16d58');stroke(g,'M-68 0V-107Q-68 -153 0 -184Q68 -153 68 -107V0','#e4ad79',3);
 fill(g,'M-44 0V-107Q-44 -137 0 -155Q44 -137 44 -107V0Z',enabled?'#528c8d':'#5b4957');stroke(g,'M-36 -12V-106Q-36 -128 0 -145Q36 -128 36 -106V-12',enabled?'#c8f9d5':'#9a7976',3);fill(g,'M-9 -169L0 -181 9 -169 0 -157Z','#ffe29e');g.restore()}
function createScenery(){
 return Object.assign((g,layer,l,top,r,b,stage)=>{
  if(layer===0){
   if(overlap(l,r,-100,2100)&&b>80&&top<650){
    // The great amber gas giant and a small violet moon.
    halo(g,720,310,255,'#ffd19e36',.75);g.fillStyle='#e5aa84';g.beginPath();g.arc(720,310,142,0,Math.PI*2);g.fill();
    g.save();g.beginPath();g.arc(720,310,142,0,Math.PI*2);g.clip();fill(g,'M550 283Q700 250 883 304L883 342Q700 294 550 325Z','#c68782');fill(g,'M550 360Q720 327 890 374L890 394Q715 365 550 390Z','#f5ce9a');g.restore();
    g.fillStyle='#9b84aa';g.beginPath();g.arc(1060,172,39,0,Math.PI*2);g.fill();g.fillStyle='#cfacb1';g.beginPath();g.ellipse(1051,159,10,5,.5,0,Math.PI*2);g.fill()
   }return
  }
  if(layer===1){fill(g,distant[0],'#9c616e');return}
  if(layer===2){fill(g,distant[1],'#b97b70');return}
  for(const q of rockForms)if(overlap(l,r,q.a-60,q.b+20)&&b>=q.y)rock(g,q);
  // The fissure below the cape crossing glows with warm plasma, never a hazard.
  if(overlap(l,r,430,1120)&&b>1290){fill(g,'M420 1365Q600 1338 771 1368Q929 1339 1120 1365V1450H420Z','#b45a4b');stroke(g,'M420 1365Q600 1338 771 1368Q929 1339 1120 1365','#f7a773',4)}
  for(const [x,y,s] of [[75,1000,.9],[405,1000,.55],[1141,1000,.8],[1430,1000,.5],[1396,705,.7],[1650,705,.75],[2080,465,.75],[2470,465,1.2]])if(overlap(l,r,x-45,x+48)&&overlap(top,b,y-90,y+5)){crystal(g,x,y,s,stage>8);alienGrass(g,x-26,y,s*.75)}
  if(overlap(l,r,MAGIC_GOAL-75,MAGIC_GOAL+75)&&overlap(top,b,281,466))drawRockGate(g,MAGIC_GOAL,465,stage>=13);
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
 }else{
  if(!long){fill(g,pin,'#d9e2c9');g.fillStyle=peach;g.beginPath();g.arc(0,-26,13,0,Math.PI*2);g.fill();stroke(g,'M-4 -33Q-8 -27 -5 -23','#fff0ce',2.2)}
  else {stroke(g,'M0 34V-24','#bf916b',6);fill(g,'M0 -48L-18 -21H-8L-30 3H-16L-39 25H39L16 3H30L8 -21H18Z','#7fb9a3');stroke(g,'M0 -40V19','#d3e1b1',1.6)}
 }g.restore()
}
const fxTimes=[-Infinity,-Infinity,-Infinity];
export function triggerMagicTransform(index,t=performance.now()){if(index>=0&&index<3)fxTimes[index]=t}
export function resetMagicWorld(){fxTimes.fill(-Infinity)}
function unlocked(stage,i){return stage>=[4,8,13][i]}
function phase(stage,i,t){return unlocked(stage,i)?clamp((t-fxTimes[i])/1100,0,1):0}
function station(g,q,i,stage,t){
 const yy=platforms[q.platform].y,xx=q.x,z=phase(stage,i,t);
 g.save();g.translate(xx,yy);
 fill(g,'M-58 0L-47 -17H47L58 0Z','#9e6657');fill(g,'M-47 -17L-34 -27H34L47 -17Z','#dc986c');stroke(g,'M-47 -17H47','#ffddaa',2.2);
 const active=unlocked(stage,i)||i===0&&stage<4||i===1&&stage>=4&&stage<8||i===2&&stage>=8&&stage<13;
 if(active){halo(g,0,-57,78,unlocked(stage,i)?'#a1ffdc62':'#ffd29a52',.7+.17*Math.sin(t/700+i));g.strokeStyle=unlocked(stage,i)?'#b4f3d0':'#ffe2ab';g.globalAlpha=.8;g.beginPath();g.ellipse(0,-22,34,8,0,0,Math.PI*2);g.stroke();g.globalAlpha=1}
 g.save();g.translate(0,-64);const oldAlpha=1-z;if(oldAlpha>.01){g.globalAlpha=oldAlpha;objectArt(g,q.power,false,.73*(1-z*.35))}
 if(z>.01){g.globalAlpha=z;objectArt(g,q.power,true,.62+.13*z)}
 g.restore();
 const name=z>.5?q.long:q.short;
 g.font='600 20px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f8e7c5';g.fillText(name,0,-118);
 if(!unlocked(stage,i)&&active){const bob=Math.sin(t/450)*3;halo(g,49,-103+bob,23,'#bdf8e69c',.8);g.fillStyle='#5b9b9a';g.beginPath();g.arc(49,-103+bob,14,0,Math.PI*2);g.fill();g.fillStyle='#f1fff2';g.font='600 19px Poppins,sans-serif';g.fillText('e',49,-103+bob)}
 if(z>0&&z<1){halo(g,0,-64,92,'#fff0bca0',Math.sin(z*Math.PI));g.strokeStyle='#fff1c4';g.globalAlpha=(1-z)*.8;g.lineWidth=2;g.beginPath();g.arc(0,-64,24+z*64,0,Math.PI*2);g.stroke();g.globalAlpha=1}
 g.restore()
}
// A pine-like alien plant grows from the upper ledge into an actual traversable branch.
function tree(g,stage,t){
 if(stage<13)return;const u=phase(stage,2,t),s=1-Math.pow(1-u,3);if(s<=0)return;
 g.save();g.beginPath();g.rect(1510,705-260*s,490,270*s);g.clip();
 fill(g,'M1598 705Q1616 666 1611 618Q1625 568 1668 536Q1710 499 1744 466Q1766 453 1812 456L1970 460 1970 479 1811 484Q1750 493 1704 546Q1667 584 1654 632Q1648 677 1641 705Z','#685f61');
 fill(g,'M1605 705Q1634 666 1624 620Q1638 570 1677 540Q1718 503 1752 471Q1805 461 1970 465V474Q1808 477 1754 484Q1701 531 1660 592Q1641 676 1637 705Z','#80ab8d');
 stroke(g,'M1620 699Q1638 670 1631 624Q1642 566 1700 525T1755 470H1970','#c5e0ac',3);
 // Pine-like layered blades anchor into the trunk, not floating platforms.
 for(const [xx,yy,z] of [[1648,616,.62],[1683,563,.75],[1720,522,.83],[1758,463,.9],[1878,465,.67]]){g.save();g.translate(xx,yy);g.scale(z,z);fill(g,'M0 0Q-28 -15 -50 -17Q-36 -33 -8 -20Q-14 -59 0 -76Q12 -51 10 -20Q40 -37 52 -16Q27 -8 0 0Z','#78999a');stroke(g,'M0 -1V-68M0 -7L-42 -17M0 -7L44 -16','#a4d6bf',1.5);g.restore()}
 g.restore()
}
function drawLife(g,stage,t,cx,cy,w,h){
 if(cx+w>1500&&cx<2000)tree(g,stage,t);
 for(let i=0;i<MAGIC_PAIRS.length;i++){const q=MAGIC_PAIRS[i],yy=platforms[q.platform].y;if(overlap(cx,cx+w,q.x-92,q.x+92)&&overlap(cy,cy+h,yy-155,yy+30))station(g,q,i,stage,t)}
 for(let j=0;j<18;j++){const xx=(j*173.3+40)%2540+Math.sin(t/1900+j)*12,yy=430+(j*137.4)%640;if(xx<cx-20||xx>cx+w+20||yy<cy||yy>cy+h)continue;g.save();g.globalAlpha=.23+.36*(.5+.5*Math.sin(t/650+j));g.fillStyle=j%3?'#ffe0ab':'#b6f5dc';g.beginPath();g.arc(xx,yy,1.6+j%2,0,Math.PI*2);g.fill();g.restore()}
 if(stage>=13&&overlap(cx,cx+w,MAGIC_GOAL-100,MAGIC_GOAL+100))halo(g,MAGIC_GOAL,385,95,'#aff9d06e',.55+.12*Math.sin(t/780))
}
// E is a constant small companion. Each unlocked traversal visibly uses its power.
export function drawMagicTravel(g,x,y,face,jump,t,finished){
 if(finished)return;
 if(jump?.magicPower==='glide'){
  g.save();g.translate(x-face*9,y-37);g.scale(face,1);const flap=Math.sin(t/90)*5;
  fill(g,`M-5 -4Q-33 -6 -63 ${6+flap}Q-52 24 -69 27Q-29 23 -5 11Z`,'#db8eaf');stroke(g,`M-6 1Q-35 0 -60 ${8+flap}`,'#ffe2bd',2);g.restore()
 }else if(jump?.magicPower==='lift'){
  g.save();g.translate(x+Math.sin(t/250)*5,y-100);stroke(g,`M0 27L${x-(x+Math.sin(t/250)*5)} 67`,'#fff0be',1.7);objectArt(g,'lift',true,.46);g.restore()
 }else if(jump?.magicPower==='grow'){halo(g,x,y-20,33,'#aff3ca54',.75)}
 const xx=x-face*40,yy=y-59+Math.sin(t/420)*5;halo(g,xx,yy,26,'#c0ffdf85',.85);g.fillStyle='#579f9b';g.beginPath();g.arc(xx,yy,12,0,Math.PI*2);g.fill();stroke(g,`M${xx-8} ${yy-5}q8 -8 16 0`,'#e1fff0',1.1);g.fillStyle='#f4fff1';g.font='600 18px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('e',xx,yy)
}
export const magicWorld={platforms,links,locations:{},height:p=>p.y,growth,width:2540,worldHeight:1450,sky,skyTop:'#59405f',skyMiddle:'#b96e63',createScenery,drawLife,interactLife:()=>false,resetLife:resetMagicWorld,bankWetness:()=>0};
