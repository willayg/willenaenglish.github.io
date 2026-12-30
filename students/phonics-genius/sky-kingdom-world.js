// Sky Kingdom: shared hunt traversal, entirely new suspended garden scenery.
// Collision surfaces remain the proven platform graph. Painting is cached by
// the shared engine; only drifting lights, cloud ribbons and the gate animate.
// Each region is a real, stable platform network. Only the firefly lifts
// link the three elevations; no ordinary jump can cross their gaps.
const platforms=[
 {a:0,b:1040,y:1000,k:'stone',zone:0},{a:140,b:495,y:846,k:'stone',zone:0},{a:520,b:825,y:705,k:'stone',zone:0},
 {a:780,b:1030,y:845,k:'stone',zone:0},{a:65,b:330,y:648,k:'stone',zone:0},{a:350,b:620,y:560,k:'stone',zone:0},
 {a:520,b:1660,y:260,k:'stone',zone:1},{a:640,b:958,y:105,k:'stone',zone:1},{a:1030,b:1370,y:65,k:'stone',zone:1},
 {a:1400,b:1690,y:-95,k:'stone',zone:1},{a:1130,b:1440,y:-255,k:'stone',zone:1},{a:680,b:965,y:-165,k:'stone',zone:1},
 {a:1380,b:2225,y:-535,k:'stone',zone:2},{a:1410,b:1715,y:-710,k:'stone',zone:2},{a:1790,b:2190,y:-690,k:'stone',zone:2},
 {a:1190,b:1495,y:-905,k:'stone',zone:2},{a:1610,b:1880,y:-995,k:'stone',zone:2},{a:1915,b:2290,y:-880,k:'stone',zone:2}
];
const lifts=Object.freeze([{id:0,a:0,b:6,ax:845,bx:845,kind:'fireflies',unlockWords:5},{id:1,a:6,b:12,ax:1535,bx:1650,kind:'fireflies',unlockWords:10}]);
const links=[[0,1,190,325],[0,3,785,920],[1,2,430,570],[2,3,715,880],[1,4,300,160],[2,5,565,430],[4,5,240,430],
[6,7,640,780],[6,8,1000,1160],[6,9,1450,1610],[7,8,880,1090],[7,11,850,730],[8,10,1200,1325],[9,10,1570,1380],[11,10,900,1200],
[12,13,1450,1590],[12,14,1790,2050],[13,15,1450,1320],[13,16,1650,1770],[14,17,2110,2220],[14,16,1920,1780],[15,16,1440,1710],[16,17,1800,2080],...lifts.map(f=>[f.a,f.b,f.ax,f.bx])];
const height=p=>p.y,locations={};
const tier=index=>index<5?0:index<10?1:2;
const gates=[{id:0,x:300,y:1000},{id:6,x:1040,y:260},{id:12,x:1970,y:-535}];
const portalSite=index=>gates[tier(index)];
const platformUnlocked=(id,words)=>platforms[id].zone<=tier(words);
const canJump=(from,to)=>platforms[from]?.zone===platforms[to]?.zone;
const sites=[
 [[0,170],[1,355],[0,540],[3,930],[2,650],[4,200],[5,480],[1,225],[0,720],[2,760]],
 [[6,690],[7,795],[6,1260],[8,1190],[9,1570],[11,835],[10,1290],[6,1470],[7,680],[8,1065]],
 [[12,1480],[13,1530],[14,2035],[15,1330],[16,1745],[17,2120],[12,2160],[14,1830],[13,1670],[16,1840]]
];
function syllableSites(index,labels){
 const list=sites[tier(index)],offset=index===0?0:(index*3)%list.length;
 return labels.map((letter,i)=>{const [id,x]=list[(offset+i)%list.length];return {letter,id,x,y:height(platforms[id])-44,slot:i}});
}
const TAU=2*Math.PI, W=2400;
const r=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c,rot=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);g.fill()};
const gradient=(g,x,y,xx,yy,stops)=>{const a=g.createLinearGradient(x,y,xx,yy);stops.forEach(([p,c])=>a.addColorStop(p,c));return a};
const glow=(g,x,y,rad,col,alpha=.7)=>{g.save();g.globalAlpha=alpha;const q=g.createRadialGradient(x,y,0,x,y,rad);q.addColorStop(0,col);q.addColorStop(.18,col+'a0');q.addColorStop(.48,col+'25');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(x-rad,y-rad,rad*2,rad*2);g.restore()};
const palette=['#ffdf89','#bbffc0','#f5b9ec','#a6edff'];
const growth=['A kingdom asleep','First little light','The clouds stir','A golden spark','Gardens wake','To the cloud castle','The lantern halls','The towers glimmer','The sky sings','The royal lights','Beyond the kingdom','Constellations awaken','A new dawn','The kingdom shines!'];
const stages=Array.from({length:14},(_,i)=>i/13);
function clouds(g,l,t,rr,b,layer,stage){
 const tint=layer===0?'#d5c6e925':layer===1?'#d8e9db26':'#c4c6e540';
 for(let i=0;i<22;i++){let x=-180+r(i*9+layer*43)*2800,y=-100+r(i*13+layer*89)*1550,rx=100+r(i+layer)*250,ry=12+r(i*4)*30;
  if(x+rx<l||x-rx>rr||y+ry*2<t||y-ry*2>b)continue;
  oval(g,x,y,rx,ry,tint);oval(g,x-rx*.22,y-ry*.35,rx*.65,ry*.8,tint);oval(g,x+rx*.36,y+ry*.1,rx*.52,ry*.55,tint)
 }
}
function distantIsland(g,x,y,w,h,layer){
 const c=layer===1?'#666d9530':'#5a74856c',light=layer===1?'#a2adba40':'#a3c3bd65';
 path(g,`M${x-w/2} ${y} Q${x-w*.24} ${y-26} ${x+w/2} ${y} L${x+w*.26} ${y+h*.54} ${x+w*.03} ${y+h} ${x-w*.22} ${y+h*.65}Z`,c);
 stroke(g,`M${x-w/2} ${y}Q${x-w*.16} ${y-26} ${x+w/2} ${y}`,light,5);
 for(let j=0;j<3;j++){let xx=x+(j-1)*w*.22,hh=24+r(j+x)*56;path(g,`M${xx-6} ${y-5}v-${hh}l6 -13 6 13v${hh}Z`,c)}
}
function tree(g,x,y,scale,seed,stage){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const q=stage/13,wood='#58687b',bark='#a3bca8',leaf=mix('#527e80','#83c09b',q),edge=mix('#9bb9ac','#d9e8a7',q);
 const d='M-12 0C-8 -18 -7 -32 -3 -52Q-7 -68 -19 -84L-13 -90Q4 -82 7 -63Q15 -78 27 -85L31 -78Q12 -66 12 -43Q13 -20 19 0Z';
 path(g,d,gradient(g,-19,0,26,-65,[[0,wood],[.6,'#788e8d'],[1,bark]]));
 stroke(g,'M-5 -2Q-2 -36 4 -54T23 -80','#c0d5b34c',2.3);
 for(let i=0;i<11;i++){const u=r(seed+i*13),v=r(seed+i*17),cx=(u-.5)*109,cy=-80-v*52,rx=22+r(seed+i)*20;oval(g,cx,cy,rx,rx*.61,leaf,-.35+r(seed+i+3)*.7);oval(g,cx-4,cy-5,rx*.68,rx*.34,edge,-.25)}
 for(let i=0;i<5+(stage>6?5:0);i++){const xx=(r(seed+i*81)-.5)*95,yy=-101-r(seed+i*73)*22;oval(g,xx,yy,3.2,2.6,palette[i%4]);oval(g,xx+2,yy-2,1.2,1.2,'#fff5d6')}
 g.restore()
}
function flowers(g,x,y,seed,stage){
 const q=stage/13;
 for(let j=0;j<4;j++){const xx=x+(j-1.5)*9,hh=9+r(seed+j*7)*21;
  stroke(g,`M${xx} ${y}q${(j-1)*4} ${-hh*.7} ${(j-1)*3} ${-hh}`,'#b2c7a2',1.8);
  const yy=y-hh;oval(g,xx+(j-1)*3,yy,3.5,5.8,mix('#b4c3c8',palette[(seed+j)%4],q),.35);oval(g,xx+(j-1)*3,yy-2,1.6,1.6,'#fffbd1');
 }
}
function ruins(g,x,y,w,seed,stage){
 const h=60+r(seed)*43,col='#8f99a6',light='#c6c5c0';
 for(let i=0;i<2;i++){let xx=x+(i?1:-1)*w*.37;
  path(g,`M${xx-11} ${y}v-10h4v-${h-14}l7 -9 7 9v${h-14}h4v10Z`,gradient(g,xx-11,y,xx+11,y,[[0,'#55677e'],[.42,col],[1,'#6e8094']]));
  stroke(g,`M${xx-5} ${y-12}v-${h-14}`,light+'99',1.6);oval(g,xx,y-h+7,3,5,stage>4?palette[seed%4]:'#a2aab1');
 }
 stroke(g,`M${x-w*.37} ${y-h+3}Q${x} ${y-h-45} ${x+w*.37} ${y-h+3}`,'#586c80',9);
 stroke(g,`M${x-w*.37} ${y-h}Q${x} ${y-h-45} ${x+w*.37} ${y-h}`,light,2.5);
}
function island(g,p,id,stage,l,t,rr,b){
 const a=p.a,z=p.b,w=z-a,y=p.y;if(z<l-120||a>rr+120||y+Math.max(280,w*.28)<t||y-180>b)return;
 const pts=Array.from({length:19},(_,i)=>{let xx=a+w*i/18;return [xx,height(p,xx)]});
 const top='M'+pts.map(v=>v.join(' ')).join('L'),deep=id===0?310:Math.min(218,Math.max(65,w*.35)),q=stage/13;
 const zone=p.zone||0;
 // A drifting cloud skirt integrates the rock and floating foundations.
 if(w>260){for(let i=0;i<Math.ceil(w/160);i++){let xx=a+70+i*160,yy=y+deep*.55+Math.sin(i*1.8+id)*13;if(xx<l-210||xx>rr+210)continue;cloudSilhouette(g,xx,yy,235,36,zone===2?'#aeb8e77b':'#b9d4d77b',zone===2?'#f2d7fb90':'#f9e7d790',id*19+i)}}
 const tip=.32+r(id*41)*.38,side=.23+r(id*17)*.11;
 const body=top+`L${z-12} ${y+27}Q${a+w*.87} ${y+deep*.34} ${a+w*.69} ${y+deep*.53}L${a+w*(tip+.12)} ${y+deep*.77} ${a+w*tip} ${y+deep}Q${a+w*(tip-.16)} ${y+deep*.82} ${a+w*side} ${y+deep*.58}L${a+w*.11} ${y+deep*.35} ${a+8} ${y+23}Z`;
 path(g,body,gradient(g,a,y-15,a+w*.45,y+deep,zone===1?[[0,'#bbc8c5'],[.26,'#819ead'],[1,'#4d5b87']]:zone===2?[[0,'#9cacce'],[.26,'#6e85b6'],[1,'#394b7a']]:[[0,'#7c9e9e'],[.26,'#557687'],[1,'#303c62']]));
 g.save();g.clip(new Path2D(body));
 for(let j=0;j<Math.min(20,Math.ceil(w/52));j++){let xx=a+r(id*31+j*11)*w,dx=(r(j+id)-.5)*w*.34,yy=y+12+r(j*4+id)*45;
  path(g,`M${xx} ${yy}l${22+r(j)*35} 8 ${dx} ${deep*.73}Z`,j%2?'#c9c9b214':'#1b385b1c');
  stroke(g,`M${xx} ${yy}q${dx*.3} ${deep*.28} ${dx} ${deep*.62}`,'#b3cbd12b',1.5);
 }
 g.restore();
 const moss=top+'L'+pts.slice().reverse().map(([xx,yy])=>[xx,yy+11+3*Math.sin(xx*.037)].join(' ')).join('L')+'Z';
 path(g,moss,gradient(g,a,y-12,a,y+19,[[0,mix('#adcbb6','#dce8b9',q)],[1,mix('#709d93','#7ea98f',q)]]));
 stroke(g,top,mix('#c7d6d9','#eaf0d8',q),2.1);
 for(let j=0;j<Math.floor(w/46);j++){let xx=a+24+j*46+(r(j+id*7)-.5)*17;if(xx>z-15||xx<l-60||xx>rr+60)continue;let yy=height(p,xx)-1;
  if(id===0&&Math.abs(xx-300)<132)continue;
  if(j%4===0)flowers(g,xx,yy,id*113+j,stage);
  else{stroke(g,`M${xx} ${yy}q-5 -8 -10 -12M${xx} ${yy}q5 -12 12 -19M${xx} ${yy}v-15`,mix('#b0c3c3','#c7dfae',q),1.8)}
 }
 if(w>250&&id!==0&&zone!==1){let xx=a+w*(.30+r(id)*.4);if(id%3===0&&zone===0)ruins(g,xx,height(p,xx),Math.min(120,w*.48),id,stage);else if(id!==16)tree(g,xx,height(p,xx),.62+r(id*27)*.42,id*199,stage)}
 if(id===0||id===12){for(let j=0;j<4;j++){let xx=a+525+j*315;if(xx>=z-100)break;if(xx<l-120||xx>rr+120)continue;tree(g,xx,height(p,xx),.86+r(j*17)*.4,100+j*47,stage)}}
 for(let j=0;j<Math.min(8,Math.floor(w/64));j++){let xx=a+w*(j+.5)/Math.min(8,Math.floor(w/64));if(xx<l-50||xx>rr+50)continue;let yy=height(p,xx)+13,hh=22+r(id*5+j)*58;
  stroke(g,`M${xx} ${yy}q-12 ${hh*.5} 5 ${hh}`,'#8cb4a590',1.5);
  for(let k=1;k<4;k++){let u=k/4;oval(g,xx+Math.sin(u*3.14)*-5+(k%2?5:-5),yy+hh*u,5,2.4,'#9dbaa5',k%2?.55:-.55)}
 }
}

const visible=(l,t,rr,b,x1,y1,x2,y2)=>x2>=l&&x1<=rr&&y2>=t&&y1<=b;
function cloudSilhouette(g,x,y,w,h,shade,highlight,seed){
 g.save();g.translate(x,y);g.scale(w/200,h/70);
 const d='M-96 15C-99 -2 -80 -15 -61 -11C-64 -35 -30 -48 -8 -29C5 -60 51 -47 54 -19C79 -28 101 -7 98 13C92 34 48 38 -40 34C-78 32 -97 27 -96 15Z';
 path(g,d,gradient(g,0,-42,0,40,[[0,highlight],[.45,shade],[1,shade.slice(0,7)+'00']]));
 g.restore()
}
function distantClouds(g,l,t,rr,b,layer,stage){
 for(let i=0;i<28;i++){
  let x=r(i*79+layer*29)*3000-300,y=r(i*83+layer*45)*2300-1110,w=170+r(i*39+1)*345,h=28+r(i*19+4)*75;
  if(!visible(l,t,rr,b,x-w*.6,y-h,x+w*.6,y+h))continue;
  const col=layer===1?'#c6d0e126':'#d0e1dd45',hi=layer===1?'#efddf33d':'#f7e2c65b';
  cloudSilhouette(g,x,y,w,h,col,hi,i);
 }
}
function aurora(g,l,t,rr,b,stage){
 if(!visible(l,t,rr,b,-1000,-900,3200,450))return;
 g.save();g.globalAlpha=.14+stage*.008;const a=gradient(g,0,-830,0,420,[[0,'#55dabb00'],[.32,'#70d6e8'],[.62,'#c5b3f9'],[1,'#b7ddf700']]);g.fillStyle=a;
 g.fill(new Path2D('M-500 -620C20 -980 580 -470 970 -680S1910 -1080 3050 -640L3050 -310C2090 -830 1540 -490 1010 -330S100 -660 -500 -190Z'));g.restore()
}
function skySpire(g,x,y,w,h,stage,family='castle'){
 g.save();g.translate(x,y);const q=stage/13,star=family==='star';
 const stoneA=star?'#526d96':'#9eb4bd',stoneB=star?'#91acc6':'#e3dfce',stoneC=star?'#354766':'#788ea2';
 const h2=h*.77;
 path(g,`M${-w*.5} 0L${-w*.45} ${-h2}Q0 ${-h*.9} ${w*.45} ${-h2}L${w*.5} 0Z`,gradient(g,-w/2,0,w/2,0,[[0,stoneA],[.30,stoneB],[.72,stoneA],[1,stoneC]]));
 // Tall buttressed masonry with an inlaid arch and faceted cornices.
 const bx=w*.39;
 for(let j of [-1,1]){const xx=bx*j;path(g,`M${xx-w*.07} 0V${-h2*.83}L${xx} ${-h2*.96}L${xx+w*.07} ${-h2*.83}V0Z`,stoneC);stroke(g,`M${xx+j*w*.025} -5V${-h2*.82}`,'#ebdfb9aa',2)}
 const roof=star?['#8ed9d9','#4a7b9e','#274965']:['#accac8','#678aab','#475d86'];
 path(g,`M${-w*.58} ${-h2+2}Q${-w*.45} ${-h2-32} 0 ${-h}Q${w*.45} ${-h2-32} ${w*.58} ${-h2+2}Q0 ${-h2+23} ${-w*.58} ${-h2+2}Z`,gradient(g,-w*.6,-h2,w*.3,-h,[[0,roof[0]],[.46,roof[1]],[1,roof[2]]]));
 for(let j=1;j<6;j++){let t=j/6,yy=-h+(h-h2)*t,rx=w*.54*t;stroke(g,`M${-rx} ${yy}Q0 ${yy+8*t} ${rx} ${yy}`,'#d9dac53a',1.2)}
 for(let j=-3;j<=3;j++){if(!j)continue;const xx=w*j*.145;stroke(g,`M0 ${-h+9}Q${xx*.61} ${-h2-24} ${xx} ${-h2+5}`,'#e0e7de33',1.5)}
 stroke(g,`M${-w*.54} ${-h2+2}Q0 ${-h2+19} ${w*.54} ${-h2+2}`,'#dfcda0',3);
 for(let j=0;j<9;j++){let xx=-w*.45+j*w*.112,yy=-h2+5+11*Math.sin(Math.PI*j/8);oval(g,xx,yy+3,2.1,3.3,'#f1ddb6')}
 stroke(g,`M0 ${-h}V${-h-23}`,'#ddc991',2.7);oval(g,0,-h-27,4.5,4.5,'#ffe4a7');
 for(let j=0;j<Math.floor(h2/62);j++){
  const yy=-h2+36+j*63,hw=Math.min(18,w*.19),wh=39,lit=q>.2||star;
  path(g,`M${-hw-3} ${yy+wh}V${yy+13}Q${-hw-3} ${yy+2} 0 ${yy-8}Q${hw+3} ${yy+2} ${hw+3} ${yy+13}V${yy+wh}Z`, '#e4d2ac99');
  path(g,`M${-hw} ${yy+wh-3}V${yy+13}Q${-hw} ${yy+5} 0 ${yy-3}Q${hw} ${yy+5} ${hw} ${yy+13}V${yy+wh-3}Z`,lit?gradient(g,0,yy,0,yy+wh,[[0,star?'#c2f5ef':'#fff1bc'],[1,star?'#489db8':'#be8e83']]):'#506782');
  stroke(g,`M0 ${yy+5}V${yy+wh-4}M${-hw} ${yy+22}H${hw}`,'#75869a80',1.5);
 if(lit){glow(g,0,yy+19,hw*2,star?'#b4dfe5':'#ffdf9b',.16);stroke(g,`M${-hw-4} ${yy+wh+1}H${hw+4}`,'#e6d4ae',2.8)}
 stroke(g,`M${-hw*.75} ${yy+9}L0 ${yy+18} ${hw*.75} ${yy+9}`,'#f4ecd0a0',1.2);
 }
 for(let yy=-15,j=0;yy>-h2+60;yy-=37,j++){stroke(g,`M${-w*.47} ${yy}H${w*.47}`,'#5068802d',1.1);for(let x=-w*.42+(j%2)*21;x<w*.42;x+=42){if(Math.abs(x)>w*.21)stroke(g,`M${x} ${yy}v-36`,'#50688025',1.1)}}
 stroke(g,`M${-w*.52} -3H${w*.52}M${-w*.49} ${-h2+19}H${w*.49}`,'#e8d8b2',4);g.restore()
}
function courtArch(g,x,y,w,h,stage){
 g.save();g.translate(x,y);const q=stage/13;
 path(g,`M${-w/2} 0V${-h*.72}Q0 ${-h*1.36} ${w/2} ${-h*.72}V0Z`,gradient(g,-w/2,0,w/2,0,[[0,'#7787a4'],[.34,'#d7ddce'],[.58,'#c1c8c5'],[1,'#8da9b7']]));
 path(g,`M${-w*.33} 0V${-h*.68}Q0 ${-h*1.07} ${w*.33} ${-h*.68}V0Z`,gradient(g,0,-h,0,0,[[0,'#353f69'],[.6,'#526b87'],[1,'#90a8b4']]));
 stroke(g,`M${-w*.38} 0V${-h*.69}Q0 ${-h*1.16} ${w*.38} ${-h*.69}V0`,'#f1d8aa',3);
 path(g,`M-11 ${-h*.96}L0 ${-h*1.05} 11 ${-h*.96} 0 ${-h*.87}Z`,q>.35?'#baf3db':'#8e97b2');
 g.restore()
}
function palace(g,stage,l,t,rr,b){
 if(!visible(l,t,rr,b,520,-390,1720,285))return;
 // Garden courtyard and six buttressed towers, one continuous foundation.
 path(g,'M590 255V55Q770 3 923 70V-44Q1110 -110 1300 -43V65Q1490 -1 1613 57V255Z',gradient(g,520,0,1715,140,[[0,'#778da9'],[.34,'#acbec5'],[.65,'#91a8b7'],[1,'#61799b']]));
 for(let i=0;i<7;i++)courtArch(g,665+i*145,255,120,171,stage);
 skySpire(g,720,104,142,278,stage);
 skySpire(g,1550,-95,136,272,stage);
 skySpire(g,835,-165,114,183,stage);
 skySpire(g,1220,-255,160,178,stage);
 skySpire(g,1080,65,188,361,stage);
 skySpire(g,1440,260,120,205,stage);
 for(let i=0;i<9;i++){const xx=610+i*118,yy=254,dy=63+r(i*9)*38;stroke(g,`M${xx} ${yy-10}Q${xx-27} ${yy-dy*.45} ${xx+16} ${yy-dy}`,'#648f83',2.5);for(let j=0;j<6;j++){const v=j/6,x=xx+16*v-18*Math.sin(v*Math.PI),y=yy-10-(dy-10)*v;oval(g,x-9,y,10,4,'#97bfa9',-.64);oval(g,x+5,y-8,8,3,'#a4c3ad',.5);if((i+j)%3===0)oval(g,x+8,y-1,3.5,5,palette[(i+j)%4])}}
 // Gold bridge motifs make the different physical platforms feel like rooms.
 for(const p of platforms.filter(p=>p.zone===1&&p.a!==520)){
  stroke(g,`M${p.a+9} ${p.y-6}H${p.b-9}`,'#d8c99e',3.2);
  for(let j=0;j<Math.floor((p.b-p.a)/42);j++)oval(g,p.a+20+j*42,p.y-9,2,3,'#f0d9a7')
 }
}
function observatory(g,stage,l,t,rr,b){
 if(!visible(l,t,rr,b,1150,-1280,2330,-516))return;
 // A distant lunar throne above the stone-and-cloud gardens.
 const q=stage/13;
 glow(g,1760,-1060,240,'#d5baf5',.42);
 oval(g,1760,-1052,101,101,'#d1cde988');oval(g,1786,-1072,98,98,'#7a8eb8');
 g.save();g.translate(1745,-995);
 stroke(g,'M-138 0Q-132 -156 0 -188Q131 -156 138 0','#a6cad5',10);
 stroke(g,'M-130 0Q-121 -144 0 -178Q121 -144 130 0','#f5dcb0',2.2);
 for(let j=0;j<13;j++){const a=Math.PI*j/12;const x=Math.cos(a)*137,y=-Math.sin(a)*173;oval(g,x,y,6,6,stage>=j?'#fff0ad':'#8dafc8');if(stage>=j)glow(g,x,y,18,'#fce3a7',.6)}
 path(g,'M-48 -2H48L27 -43L0 -72L-27 -43Z',gradient(g,-44,0,36,-72,[[0,'#4e7a93'],[.5,'#d1e4de'],[1,'#78b9be']]));
 path(g,'M0 -75L20 -50L0 -37L-20 -50Z','#e8f4df');stroke(g,'M0 -75V-37L20 -50','#f9f5d4',1.6);g.restore();
 skySpire(g,1335,-905,106,232,stage,'star');skySpire(g,2130,-880,118,221,stage,'star');
 // Constellation lines are airy luminous filigree, never gameplay paths.
 g.save();g.globalAlpha=.13+.2*q;let points=[[1200,-1170],[1320,-1095],[1460,-1190],[1570,-1100],[1950,-1185],[2110,-1120],[2260,-1175]];
 for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i&&i!==4)stroke(g,`M${points[i-1][0]} ${points[i-1][1]}L${x} ${y}`,'#e0e9e8',1.5);oval(g,x,y,3,3,'#fff5ce')}g.restore()
}

function createScenery(){return Object.assign((g,layer,l,t,rr,b,stage)=>{
 if(layer===0){
  aurora(g,l,t,rr,b,stage);const x=695,y=-68;if(visible(l,t,rr,b,x-290,y-290,x+290,y+290)){glow(g,x,y,285,'#efd9bc',.52);oval(g,x,y,82,82,'#f6e6d0');oval(g,x+27,y-19,76,76,'#a7abc9')}
  for(let i=0;i<280;i++){let xx=r(i*11)*2700-110,yy=r(i*19)*2300-1100;if(xx<l||xx>rr||yy<t||yy>b)continue;const d=.65+r(i+1)*1.2;oval(g,xx,yy,d,d,'#f0e7e7a0')}distantClouds(g,l,t,rr,b,layer,stage);return
 }
 if(layer<3){for(let i=0;i<18;i++){let xx=r(i*13+layer*9)*2700-120,yy=r(i*5+layer*11)*1900-840,w=90+r(i*33)*270,h=70+r(i*43)*180;if(xx+w<l||xx-w>rr||yy+h<t||yy-70>b)continue;distantIsland(g,xx,yy,w,h,layer)}distantClouds(g,l,t,rr,b,layer,stage);return}
 // Palace art is behind its actual terraces; the observatory is tied to
 // the high celestial platform, with clear collision surfaces in front.
 palace(g,stage,l,t,rr,b);observatory(g,stage,l,t,rr,b);
 platforms.map((p,id)=>({p,id})).sort((a,b)=>a.p.y-b.p.y).forEach(({p,id})=>island(g,p,id,stage,l,t,rr,b));
},{coverNear:()=>false,actorForeground:()=>{}})}
let spriteCache=new Map(),hits=[],burst=null,clock=0;
function lightSprite(color){
 if(spriteCache.has(color))return spriteCache.get(color);
 const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d'),a=g.createRadialGradient(20,20,0,20,20,20);a.addColorStop(0,'#fffbdc');a.addColorStop(.12,color);a.addColorStop(.28,color+'66');a.addColorStop(1,color+'00');g.fillStyle=a;g.fillRect(0,0,40,40);spriteCache.set(color,c);return c
}
const lights=Array.from({length:360},(_,i)=>({x:20+r(i*17+2)*(W-40),y:-1160+r(i*31+3)*2210,phase:r(i*9)*TAU,speed:.6+r(i*7)*.7,c:palette[i%4],size:18+r(i*3)*20}));
function drawLife(g,stage,t,cx,cy,w,h){
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches,tt=reduced?0:t*.001;clock=t;hits=[];
 g.save();
 for(let i=0;i<lights.length;i++){let f=lights[i],x=f.x+Math.sin(tt*f.speed+f.phase)*47+Math.cos(tt*.62+f.phase*3)*16,y=f.y+Math.cos(tt*f.speed*.8+f.phase)*31+Math.sin(tt*.46+f.phase)*20;
  if(x<cx-45||x>cx+w+45||y<cy-45||y>cy+h+45)continue;
  const pulse=.25+.75*(.5+.5*Math.sin(tt*2.6+f.phase)),size=f.size*(.75+stage*.025);
  g.globalAlpha=pulse*(.85+stage*.011);g.drawImage(lightSprite(f.c),x-size/2,y-size/2,size,size);
  g.globalAlpha=pulse*.85;oval(g,x,y,1.8,2.1,'#fff8c2');
  if(i%3===0&&!reduced){const wing=.4+2.2*Math.abs(Math.sin(tt*30+f.phase));oval(g,x-2.1,y-1.4,wing,.9,'#dbf8f580',-.5);oval(g,x+2.1,y-1.4,wing,.9,'#dbf8f580',.5)}
  hits.push({x,y});
 }
 if(burst){const u=(t-burst.t)/1400;if(u>=1)burst=null;else for(let i=0;i<16;i++){let a=i*2.399,rr=10+90*u,xx=burst.x+Math.cos(a)*rr,yy=burst.y+Math.sin(a)*rr*.65-35*u;g.globalAlpha=(1-u)*.85;g.drawImage(lightSprite(palette[i%4]),xx-11,yy-11,22,22)}}
 g.restore()
}

function motesAt(g,x,y,t,color,active,seed){
 g.save();g.translate(x,y);const speed=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:t*.001;
 // A living swarm becomes a gleaming, stable platform at Bunny Fox's feet.
 // No opaque disc or solid elevator: arcs are light trails, the deck is
 // made of tightly packed individual fireflies.
 const count=active?68:42;
 glow(g,0,5,86,color,active?.52:.27);
 g.save();g.globalAlpha=active?.36:.23;stroke(g,'M-73 3Q-43 23 0 24Q43 23 73 3',color,3.2);stroke(g,'M-57 -5Q0 -24 57 -5',color,2);g.restore();
 for(let i=0;i<count;i++){
  const a=i*2.399+speed*.75,rad=Math.sqrt(r(seed+i*23))*67,xx=Math.cos(a)*rad,yy=Math.sin(a)*rad*.19+7+Math.sin(speed*4+i)*3;
  const blink=.72+.26*Math.sin(speed*4.4+i*1.7),d=9+r(i*11+seed)*9;
  g.globalAlpha=blink;g.drawImage(lightSprite(i%5===0?'#bffcf5':color),xx-d*.5,yy-d*.5,d,d);
  g.globalAlpha=.9;oval(g,xx,yy,1.8+r(i+seed)*1.1,1.8,'#fffad0');if(i%4===0){const wing=2.4+Math.sin(speed*28+i)*.7;oval(g,xx-2.5,yy-1.1,wing,1.2,'#f1fff08d',-.6);oval(g,xx+2.5,yy-1.1,wing,1.2,'#f1fff08d',.6)}
 }
 if(active)for(let i=0;i<32;i++){const a=i*2.399+speed*1.1,u=(i*.071+speed*.50)%1,xx=Math.cos(a)*(.4+.6*u)*66,yy=20+u*170,sz=12+r(i*29)*9;g.globalAlpha=(1-u)*.85;g.drawImage(lightSprite(color),xx-sz/2,yy-sz/2,sz,sz)}
 g.restore()
}
function drawLifts(g,stage,t,cx,cy,w,h,state={}){
 for(const f of lifts){
  const a=platforms[f.a].y,b=platforms[f.b].y,unlocked=(state.wordDone??0)>=f.unlockWords,col=f.id?'#c8c6ff':'#ffdf89';
  if(Math.max(f.ax,f.bx)<cx-100||Math.min(f.ax,f.bx)>cx+w+100||a<cy-110||b>cy+h+100)continue;
  // Visible vertical strands of light hint at the route; unlocked streams
  // are bright and drift upward, locked ones glimmer faintly.
  g.save();g.globalAlpha=unlocked?.26:.07;let p=new Path2D(`M${f.ax-38} ${a-2}Q${f.ax+70} ${(a+b)/2} ${f.bx-38} ${b+1}`);g.strokeStyle=col;g.lineWidth=2.5;g.stroke(p);
  stroke(g,`M${f.ax+36} ${a-2}Q${f.ax-35} ${(a+b)/2} ${f.bx+36} ${b+1}`,col,2);g.restore();
  if(unlocked){const tm=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:t;for(let i=0;i<22;i++){const v=(i/22+tm*.00011)%1,yy=a+(b-a)*v,xx=f.ax+(f.bx-f.ax)*v+Math.sin(v*13+i)*27;
   if(yy<cy-25||yy>cy+h+25)continue;const d=13+r(i*53+f.id)*8;g.globalAlpha=.65;g.drawImage(lightSprite(col),xx-d*.5,yy-d*.5,d,d);g.globalAlpha=1}}
  if(state.active&&state.id===f.id)motesAt(g,state.x,state.y-4,t,col,true,f.id*42+1);
  else{g.save();g.globalAlpha=unlocked?1:.25;motesAt(g,f.ax,a-3,t,col,false,f.id*42+1);motesAt(g,f.bx,b-3,t,col,false,f.id*42+16);g.restore()}
 }
}

function interactLife(x,y){if(!hits.some(f=>Math.hypot(f.x-x,f.y-y)<12))return false;burst={x,y,t:clock};return true}
function resetLife(){hits=[];burst=null}
function missionGrowth(stage){return '<g class="mission-growth">'+Array.from({length:Math.min(13,stage)},(_,i)=>{let a=Math.PI*(.1+.8*i/12),x=180+Math.cos(a)*144,y=166+Math.sin(a)*82,c=palette[i%4];return '<circle cx="'+x+'" cy="'+y+'" r="8" fill="'+c+'" opacity=".22"/><circle cx="'+x+'" cy="'+y+'" r="3.2" fill="'+c+'"/>'}).join('')+'</g>'}
function drawPortal(g,t,stage,ready,word,wordDone=0){
 for(let i=0;i<gates.length;i++){const gate=gates[i],live=i===tier(wordDone);drawSingleGate(g,t,stage,ready&&live,word,gate,i,live)}
}
function drawSingleGate(g,t,stage,ready,word,gate,index,live){
 g.save();g.translate(gate.x,gate.y);let q=stage/13, c=palette[(stage+index)%4];
 glow(g,0,-92,155,c,(ready?.7:live?.28+.24*q:.08)*(.9+.1*Math.sin(t*.002)));
 path(g,'M-88 0L-80 -15 -66 -15 -65 -103Q-65 -158 0 -191Q65 -158 65 -103L66 -15 80 -15 88 0Z',gradient(g,-80,-70,80,-100,[[0,'#465d77'],[.35,'#aab4c5'],[.6,'#d2d2cb'],[1,'#647d88']]));
 path(g,'M-49 -10L-49 -103Q-48 -150 0 -171Q48 -150 49 -103L49 -10Z',gradient(g,0,-170,0,0,[[0,'#1f355b'],[.5,'#556d92'],[1,'#99b7b9']]));
 stroke(g,'M-54 -12V-103Q-54 -148 0 -176Q54 -148 54 -103V-12',ready?'#fff0ab':'#d4ddbcb0',3);
 for(let i=0;i<13;i++){let a=Math.PI*(i/12),xx=Math.cos(a)*64,yy=-96-Math.sin(a)*80;oval(g,xx,yy,4,5,live&&(stage>i||ready)?palette[i%4]:'#677d8c',a)}
 for(let i=0;i<10;i++){let yy=-20-r(i*17)*130,xx=(r(i*31)-.5)*68+Math.sin(t*.001+i)*5;g.drawImage(lightSprite(palette[i%4]),xx-8,yy-8,16,16)}
 if(ready){g.fillStyle='#fff6dc';g.font='600 '+(word.length>9?15:19)+'px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-90)}
 path(g,'M-85 0L-75 -9H75L85 0Z','#c3ccc1');g.restore()
}
export const skyWorld={platforms,links,height,locations,lifts,drawLifts,syllableSites,portalSite,platformUnlocked,canJump,width:W,worldHeight:1360,minY:-1280,skyTop:'#333b66',skyTopStages:stages.map(q=>mix('#252c54','#434779',q)),skyMiddle:'#707fa4',skyMiddleStages:stages.map(q=>mix('#4f668b','#92a7bf',q)),sky:stages.map(q=>mix('#99c4c7','#f1d9bd',q)),growth,createScenery,drawLife,interactLife,resetLife,missionGrowth,drawPortal};

export const SKY_INTRO=[
 {en:'Bunny Fox, the Sky Kingdom has been sleeping for a thousand years. Join the little sounds to make big words and wake the fireflies.',audio:'https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_e005b946b756fab8c9763432ccb64ce62cafc913.mp3',ko:'바니폭스, 하늘 왕국은 천 년 동안 잠들어 있었어요. 작은 소리들을 모아 큰 단어를 만들고 반딧불이를 깨워 주세요.',from:[310,930],to:[630,565],ms:6800}
];
export const SKY_TRANSITIONS={
 5:[{en:'Look! The fireflies have come to carry you above the clouds. Step onto their light and discover the castle in the sky.',audio:'https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_48cfda0bfe7f9b449f04f1d19d2917da92c40656.mp3',ko:'보세요! 반딧불이가 구름 위로 데려다 줄 거예요. 빛 위에 올라 하늘 성을 발견해요.',from:[845,970],to:[1090,90],ms:6500}],
 10:[{en:'The castle is awake, but there is more beyond its towers. Let the fireflies carry you to the stars.',audio:'https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_913c92b31a54f13249c3742c8694d996a921baf3.mp3',ko:'성이 깨어났지만 탑 너머에는 또 다른 세상이 있어요. 반딧불이를 타고 별들로 떠나요.',from:[1535,170],to:[1745,-890],ms:6100}]
};
export const SKY_END=[{en:'You have joined every sound and lit the whole kingdom. Look at the sky, Bunny Fox! The stars are shining because of you.',audio:'https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_2f08cc099fd425b6d631d0776524cbc8aa184782.mp3',ko:'모든 소리를 모아 왕국을 밝혔어요. 하늘을 봐요, 바니폭스! 당신 덕분에 별들이 빛나고 있어요.',from:[1600,-535],to:[1750,-1130],ms:6800}];
