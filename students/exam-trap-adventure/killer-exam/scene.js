/* Standalone classroom scenery. Cache the room and skyline; animate the disaster and actors separately. */
(function(g){'use strict';
const ASSET_ROOT=new URL('./',document.currentScript.src);const W=1000,H=520,win={x:341,y:48,w:635,h:236};
const make=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c};
const R=(c,x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)}, L=(c,x,y,X,Y,k,w=1)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}, P=(c,pts,k)=>{c.fillStyle=k;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}, E=(c,x,y,rx,ry,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}, T=(c,t,x,y,k='#fff0d8',s=14)=>{c.fillStyle=k;c.font='bold '+s+'px system-ui,sans-serif';c.fillText(t,x,y)}, grad=(c,x,y,X,Y,st)=>{const z=c.createLinearGradient(x,y,X,Y);st.forEach(([n,k])=>z.addColorStop(n,k));return z}, rnd=n=>{const t=Math.sin(n*127.1+31)*43758.5453;return t-Math.floor(t)}, clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const room=make(),outside=make(),skyline=make(),c=room.getContext('2d');let o=outside.getContext('2d');
R(c,0,0,W,H,grad(c,0,0,0,H,[[0,'#eddfc9'],[.57,'#dfd7c3'],[.58,'#a7b6a4'],[1,'#869e97']]));
R(c,0,0,W,22,'#b4a5a0');R(c,0,22,W,5,'#fff0d4');R(c,0,281,W,10,'#9f9585');R(c,0,291,W,9,'#c0aa8e');
// Soft daylight, architectural trim and floor shadows remain cached.
R(c,0,27,331,5,'#f7ebcf');R(c,0,32,331,3,'#b8aa98');R(c,317,39,5,240,'#c0b8a5');
R(c,0,300,W,220,grad(c,0,300,0,520,[[0,'#a59685'],[.42,'#d4b99a'],[1,'#e7c5a0']]));P(c,[[338,300],[950,300],[1000,420],[625,520],[290,520]],'#fff0cb24');
for(let y=311;y<520;y+=26){L(c,0,y,W,y,'#8a7c7650');for(let x=-60;x<1100;x+=120)L(c,x,y,x+17,y+26,'#8b7b7140')}
R(c,25,42,288,174,'#7e7268');R(c,30,47,278,164,'#bda98a');R(c,35,52,268,151,grad(c,35,52,35,203,[[0,'#426658'],[1,'#315447']]));
T(c,'기말고사',103,101,'#f5ecd2',26);T(c,'영어 · 45분',107,132,'#e7e6cb',17);T(c,'킬러문항 15개',104,161,'#f1d4a9',16);
R(c,51,206,244,5,'#8c7b68');R(c,42,57,254,2,'#628374');R(c,42,59,2,139,'#527368');for(let i=0;i<8;i++)L(c,45,184+i*2,297,184+i*2,'#87a48a09');R(c,72,203,22,3,'#e5d8bd');
R(c,16,232,115,68,'#9a7767');R(c,18,230,112,7,'#dbc2a0');R(c,23,239,100,56,'#b49171');R(c,24,242,3,51,'#e0bd96');
R(c,271,231,48,63,'#b5a995');R(c,274,235,42,55,'#d5d1be');T(c,'교무',281,253,'#6f817b',11);for(let y=262;y<287;y+=8)L(c,280,y,309,y,'#a0a99c');
R(c,332,39,651,254,'#807c77');R(c,336,43,643,246,'#e6ddc6');c.clearRect(win.x,win.y,win.w,win.h);
// Window mullions, reflections and sill are composited after the exterior.
R(c,332,286,651,9,'#c3b3a0');R(c,332,286,651,3,'#f3e6cd');
for(let i=0;i<6;i++){let x=42+i*167;R(c,x,8,108,7,'#f8edcf');R(c,x,15,108,2,'#b5a79a')}
for(let i=0;i<280;i++){let x=rnd(i*7)*W,y=30+rnd(i*13)*250;if(x>330&&y<292)continue;R(c,x,y,1,1,i%2?'#fff7e850':'#94877a22')}
R(o,0,0,W,H,grad(o,0,0,0,285,[[0,'#7bb0d3'],[.55,'#c5dfe1'],[1,'#f6e1b7']]));
for(let i=0;i<7;i++){let x=340+i*101,y=66+rnd(i+10)*55;E(o,x,y,31,8,'#fff7df85');E(o,x+18,y-7,19,9,'#fff7df75')}
P(o,[[330,215],[330,164],[412,120],[470,153],[553,105],[625,151],[725,118],[829,159],[901,111],[985,145],[985,280],[330,280]],'#a2b5b0');
o=skyline.getContext('2d');
for(let i=0;i<10;i++){let x=349+i*69,w=43+rnd(i+13)*20,h=62+rnd(i*7)*102,y=226-h;const facade=['#e7d5c0','#cbd5d3','#e8dcd0','#d0c3bd'][i%4];R(o,x,y,w,h,facade);R(o,x+w-9,y,9,h,'#9daeb9');R(o,x-1,y-4,w+2,4,'#eee2cc');R(o,x+w*.4,y-9,10,5,'#b6b1a8');R(o,x+3,y+3,2,h-3,'#f7e9d6');for(let yy=y+9;yy<219;yy+=11){R(o,x+3,yy+8,w-12,1,'#b8b0a5');for(let xx=x+5;xx<x+w-10;xx+=12){R(o,xx,yy,7,7,'#7d99ad');R(o,xx,yy,7,2,'#b7ced4');R(o,xx+3,yy,1,7,'#dde0d5')}}if(i%2===0)T(o,''+(101+i),x+4,y+7,'#817d78',8)}
P(o,[[335,227],[432,214],[516,229],[627,220],[722,231],[827,217],[978,223],[978,285],[335,285]],'#8fa990');
R(o,341,240,635,44,'#c5a382');P(o,[[407,248],[708,248],[776,282],[368,282]],'#789f78');L(o,407,249,708,249,'#e4e4cd',1.4);L(o,407,249,369,282,'#e4e4cd',1.4);L(o,708,249,776,282,'#e4e4cd',1.4);L(o,559,249,571,282,'#dce8cb',1.2);E(o,565,267,20,6,'#dce8cb');E(o,565,267,18,5,'#789f78');R(o,800,235,150,9,'#9f9290');R(o,797,233,156,2,'#e1c5a1');for(let x=800;x<950;x+=18){R(o,x,225,2,16,'#a09c90');L(o,x,227,x+18,227,'#b3b1a7')}for(let i=0;i<15;i++){let x=350+i*44;R(o,x,228,3,13,'#6b836d');E(o,x+1,226,11,9,'#8aaf82')}
// Preserve opaque building/ground silhouettes as a separate depth layer.
const load=url=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Shared art load failed'));im.src=url});
function split(im,cell,cols){return Array.from({length:Math.floor(im.naturalHeight/cell)*cols},(_,i)=>{let a=document.createElement('canvas');a.width=a.height=cell;const k=a.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(im,i%cols*cell,Math.floor(i/cols)*cell,cell,cell,0,0,cell,cell);return a})}
let art={},heli=null,examFrames=[],alienFrames=[],teacherPos={x:174,dir:1,step:0,last:null,pause:2.4,target:174};
const silhouette=new WeakMap();
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const strips=Object.freeze({girl:range(0,7),boy:range(8,15),jimin:range(16,23),subin:range(24,31),think:range(32,35),look:range(36,41),talk:range(42,49),idle:range(50,53),walk:range(54,69),...Object.fromEntries(Array.from({length:8},(_,i)=>['classmate'+(i+1),range(70+i*8,77+i*8)]))});
const alienStrips=Object.freeze({idle:range(0,6),walk:range(8,14),run:range(16,22),hit:range(24,26),death:range(32,39),approach:range(40,43),ufo:[48],alert:range(56,62),swipe:range(65,70),beam:range(72,76),hover:[80,81,82,83,84,86,87]});
async function prepare(){
 const [sheet,girl,boy,h,invaderAtlas]=await Promise.all([load(new URL('exam-classroom-atlas.png?v=2',ASSET_ROOT).href),load(g.YERIN_ATLAS).then(im=>g.EXAM_YERIN_PASS1.load(split(im,48,4))),g.EXAM_JIHOON_REFRESH.load(),load(g.EXAM_HELI_HD).catch(()=>null),load(new URL('alien-a-atlas.png?v=2',ASSET_ROOT).href)]);
 if(invaderAtlas.naturalWidth!==1024||invaderAtlas.naturalHeight!==1408)throw Error('Alien A atlas dimensions do not match 8 x 11 cells');
 alienFrames=split(invaderAtlas,128,8);
 if(sheet.naturalWidth!==768||sheet.naturalHeight!==1632)throw Error('Classroom atlas dimensions do not match 8 x 17 cells');
 examFrames=split(sheet,96,8).slice(0,134);
 if(examFrames.length!==134)throw Error('Classroom atlas is incomplete');
 art={girl:{idle:[girl[4]]},boy:{idle:[boy[0]]}};
 if(h){heli=document.createElement('canvas');heli.width=160;heli.height=81;const k=heli.getContext('2d');k.drawImage(h,0,0);k.clearRect(25,0,135,27);R(k,96,18,5,12,'#59434b');R(k,96,18,2,11,'#ad897a')}
 return true
}
function frameAt(seq,t,fps,phase=0){return seq[((Math.floor(t*fps+phase)%seq.length)+seq.length)%seq.length]}
function paintFrame(c,index,x,y,scale,mirror=false){
 const im=examFrames[index];if(!im)return;
 c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(mirror)c.scale(-1,1);
 // All complete sprite frames have their bottom contact at row 92, never rescale per frame.
 const w=Math.round(96*scale);c.drawImage(im,-Math.round(w/2),-Math.round(92*scale),w,w);c.restore()
}
function aircraft(c,x,y,s,t,dir=1){c.save();c.translate(x,y);c.scale(s*dir,s);if(heli)c.drawImage(heli,-80,-40,160,81);else{E(c,11,0,37,17,'#64716d');R(c,-70,-4,58,6,'#64716d');R(c,-71,-18,5,22,'#64716d');E(c,30,-4,19,12,'#b3cbd0');L(c,-16,22,43,22,'#4b565d',3)}const a=t*31;L(c,18-Math.cos(a)*61,-27,18+Math.cos(a)*61,-27,'#4a545b',2);L(c,18-Math.sin(a)*48,-25,18+Math.sin(a)*48,-25,'#e3dfd1a0',1.6);c.restore()}
// Approved illustrated A-faction sprites. One immutable bottom-contact
// anchor per atlas cell; only the complete sprite may be mirrored or scaled.
function paintAlien(c,index,x,y,scale,mirror=false){const im=alienFrames[index];if(!im)return;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(mirror)c.scale(-1,1);const size=Math.round(128*scale);c.drawImage(im,-Math.round(size/2),-Math.round(120*scale),size,size);c.restore()}
function alien(c,x,y,s,t,walk=false,dir=1,phase=''){const seq=alienStrips[phase]||alienStrips[walk?'walk':'idle'],i=frameAt(seq,t,walk?7:3);E(c,x,y,9*s,2*s,'#243b4960');paintAlien(c,i,x,y,s,dir<0)}
function ufo(c,x,y,s,t){const float=Math.sin(t*2.1+x*.03)*1.8*s;E(c,x,y+8*s,76*s,12*s,'#31475455');paintAlien(c,s<.62?frameAt(alienStrips.hover,t,5):alienStrips.ufo[0],x,y+9*s+float,1.47*s);const glow=.11+.06*Math.sin(t*3);E(c,x,y+5*s+float,31*s,4*s,'rgba(89,255,210,'+glow+')')}
function smoke(c,x,y,t,s=1){for(let i=0;i<14;i++){let age=(t*.16+i/14)%1;let xx=x+age*48+Math.sin(i*2+age*6)*7,yy=y-age*109*s;E(c,xx,yy,(7+age*24)*s,(8+age*17)*s,'rgba(81,85,93,'+(.33*(1-age)+.05)+')')}}
function fire(c,x,y,t,s=1){for(let i=0;i<7;i++){let f=5+Math.sin(t*7+i*2)*3+i%3*3;P(c,[[x+i*4*s,y],[x+i*4*s+3*s,y-f*s],[x+i*4*s+7*s,y]],i%2?'#e7874f':'#f2c36f')}}
function explosion(c,x,y,t,s=1){const p=t*.55;if(p<0||p>.42)return;let r=(5+p*96)*s;let a=1-p/.42;c.save();c.globalAlpha=a*.85;E(c,x,y,r,r*.65,'#efb166');E(c,x,y,r*.55,r*.36,'#ffe0a2');c.restore();}
// Fixed seated composition: use the approved standing upper-body crops; desk occludes the legs.
// The generated writing sheets include hands, pencil, paper and tabletop. Draw only
// chair and lower desk structure here, then overlay the complete illustrated frame.
// Each named character appears exactly once, regardless of player selection.
const seats=[
 {x:165,y:352,s:69,k:'classmate1',role:'genius'},
 {x:303,y:352,s:69,k:'jimin',role:'genius'},
 {x:441,y:352,s:69,k:'classmate2',role:'nervous'},
 {x:579,y:352,s:69,k:'classmate3',role:'watcher'},
 {x:717,y:352,s:69,k:'subin',role:'watcher'},
 {x:855,y:352,s:69,k:'classmate4',role:'nervous'},
 {x:95,y:464,s:91,k:'classmate5',role:'sleeper'},
 {x:240,y:464,s:91,k:'other',role:'nervous'},
 {x:385,y:464,s:91,k:'classmate6',role:'genius'},
 {x:530,y:464,s:91,k:'player',role:'player'},
 {x:715,y:464,s:91,k:'classmate7',role:'watcher'},
 {x:900,y:464,s:91,k:'classmate8',role:'nervous'}
];
function seatIdentity(q,selected){return q.k==='player'?selected:q.k==='other'?(selected==='girl'?'boy':'girl'):q.k}
function emptyDesk(c,q){const scale=q.s/68,w=64*scale,x=q.x,y=q.y;deskBase(c,x,y,scale);P(c,[[x-w*.48,y-3],[x-w*.39,y-13*scale],[x+w*.39,y-13*scale],[x+w*.48,y-3]],'#d2ad81');L(c,x-w*.45,y-3,x+w*.45,y-3,'#efd0a2',1.4*scale);R(c,x-w*.48,y-2,w*.96,4*scale,'#a47e60')}
function deskBase(c,x,y,scale){
 const w=64*scale,foot=y+31*scale;
 E(c,x,foot,w*.52,4*scale,'#6a5b5440');
 R(c,x-w*.24,y-14*scale,w*.48,23*scale,'#697e7e');R(c,x-w*.21,y-12*scale,w*.42,17*scale,'#9daaa1');
 L(c,x-w*.39,y-2,x-w*.34,foot,'#655e59',3*scale);L(c,x+w*.39,y-2,x+w*.34,foot,'#655e59',3*scale);
 L(c,x-w*.33,foot-12*scale,x+w*.33,foot-12*scale,'#82766d',2*scale);
 R(c,x-w*.43,y-1,w*.86,8*scale,'#a47e60');R(c,x-w*.43,y-1,w*.86,2*scale,'#d2ad81');
}
function student(c,q,i,n,t,selected,ending){
 const k=seatIdentity(q,selected);if(k==='empty'){emptyDesk(c,q);return}const r=q.role,seq=strips[k],scale=q.s/68,phase=i*2.73;
 // Only Jihoon has a matching dedicated think/look strip in this artwork.
 // Other characters pause on their own complete frames rather than swap faces.
 const react=ending||r==='watcher'&&[2,3,4,5,6,9,14].includes(n)&&age(n,t)<2.4+i*.13||r==='nervous'&&[2,8,11,15].includes(n)&&age(n,t)<1.5;
 const pause=!ending&&!react&&r==='nervous'&&Math.floor(t*.45+i)%5===2;
 const asleep=!ending&&r==='sleeper'&&n>=9&&n<12;
 let idx=frameAt(seq,t,r==='nervous'?6:4.2,phase);
 if(k==='boy'&&react)idx=strips.look[Math.min(5,Math.floor((ending?3:Math.max(0,age(n,t)))*3))];
 else if(k==='boy'&&pause)idx=frameAt(strips.think,t,2,phase);
 else if(asleep)idx=seq[3];else if(react||pause)idx=seq[0];
 deskBase(c,q.x,q.y,scale);paintFrame(c,idx,q.x,q.y,scale);
 if(asleep)T(c,'z',q.x+20*scale,q.y-48*scale,'#e3e1cc',12);
 if(r==='nervous'&&n>=10&&!ending&&Math.sin(t*2+i)>.4)R(c,q.x+18*scale,q.y-43*scale,2,4,'#94d8e9');
 if(q.k==='player'){R(c,q.x-22,q.y+10,44,13,'#394954');T(c,selected==='girl'?'예린':'지훈',q.x-13,q.y+20,'#fff0d4',10)}
}
function lectern(c,x,y){
 E(c,x,y+2,27,4,'#5d554d55');R(c,x-26,y-38,52,38,'#997c62');R(c,x-23,y-34,46,32,'#b79571');R(c,x-20,y-31,2,26,'#d2ae83');R(c,x-28,y-41,56,5,'#dac098');R(c,x-28,y-37,56,2,'#816b58')
}
function teacher(c,t,ending,speaking){
 const p=teacherPos,dt=p.last===null?0:clamp(t-p.last,0,.10);p.last=t;
 const home=174,y=298,side=260,walkingScale=1.45,deskScale=1.25;
 // One physical lectern, fixed in world space. Talk and desk-idle sprites
 // are aligned to its top and contain no baked-in furniture.
 if(speaking||ending){p.target=home;p.pause=2.4;}
 else if(Math.abs(p.x-p.target)<.6&&p.pause<=0){p.target=p.target===home?side:home;p.pause=p.target===home?.45:2.4;}
 let moving=false;
 if(!speaking&&!ending&&p.pause>0)p.pause=Math.max(0,p.pause-dt);
 else {const dx=p.target-p.x;if(Math.abs(dx)>.5){const step=Math.min(Math.abs(dx),40*dt);p.dir=Math.sign(dx);p.x+=step*p.dir;p.step+=step;moving=step>.01;}else p.x=p.target;}
 if(Math.abs(p.x-home)<.6){
  p.x=home;
  const strip=speaking?strips.talk:strips.idle;
  paintFrame(c,frameAt(strip,t,speaking?6:2),home,y-39,deskScale);
 }else{
  const idx=moving?strips.walk[Math.floor(p.step/5)%strips.walk.length]:strips.walk[0];
  E(c,p.x,y+1,15,3,'#5d554d55');paintFrame(c,idx,p.x,y,walkingScale,p.dir<0);
 }
 // Foreground furniture always occludes the teacher's lower body when he
 // walks behind it. It cannot move or be mirrored with the actor.
 lectern(c,home,y);
}
let eventAt={},previous=0,previousTime=-1,collectionAt=null;
function reset(){eventAt={};previous=0;previousTime=-1;collectionAt=null;teacherPos={x:174,dir:1,step:0,last:null,pause:2.4,target:174};}
function advance(n,t){if(n<previous||t<previousTime)reset();for(let q=previous+1;q<=n;q++)eventAt[q]=q===n||previous>0&&n===previous+1?t:t-30;previous=n;previousTime=t;}
const age=(q,t)=>t-(eventAt[q]??t),progress=(q,t,d)=>clamp(age(q,t)/d),smooth=p=>p*p*(3-2*p);
// Minimum duration matches the authored one-shot motions. Ambient cycles are not gates.
const beatSeconds=Object.freeze([0,1.1,1.8,2.4,4,7,6,7,5,5.5,5.5,7.2,3.8,3,4.5,6]);
const phoneSeconds=1.9;

// Deterministic stage-relative choreography: civilians flee, reinforcements
// arrive, invaders disperse and retreat in smoke. No damage to buildings.
// The renderer uses the same authored complete pixel frames as the rest of this scene.
function battle(c,n,t,reduced){
 if(n<6)return;
 const a=g.ExamTrapKillerArt,actors=[];
 const move=(seq,x,y,w,h,dir,phase)=>{actors.push({y,draw(){c.save();c.translate(x,y);if(dir<0)c.scale(-1,1);a.draw(c,seq[((Math.floor(phase*8)%seq.length)+seq.length)%seq.length],0,0,w,h);c.restore()}})};
 const still=(im,x,y,w,h,dir=1)=>move([im],x,y,w,h,dir,0);
 // Civilians flee in two waves, visibly exit at the sides of the yard.
 for(let i=0;i<12;i++){const dir=i%2?1:-1,elapsed=age(6,t)-i*.16;if(elapsed<0||elapsed>5.8)continue;const x=655+(i%3-1)*45+dir*elapsed*(55+i%4*7),y=248+i%4*8;move(a.civilian,x,y,10,17,dir,elapsed+i)}
 if(n>=8&&age(8,t)<4.5){for(let i=0;i<4;i++){const e=age(8,t)-i*.2;if(e<0)continue;move(a.civilian,835+e*48,252+i*7,10,17,1,e+i)}}
 // Invaders emerge in waves. A defeated alien disappears only during its
 // designated field impact, never snaps back when the next question appears.
 const invaders=Array.from({length:15},(_,i)=>({i,x:469+(i*73)%395,y:248+(i%4)*9,enter:i<8?6:i<12?8:10,exit:i<4?8:i<8?9:i<11?10:i<14?11:15,delay:.55+(i%4)*.65}));
 for(const q of invaders){if(n<q.enter||n>q.exit)continue;const dying=n===q.exit?age(q.exit,t)-q.delay:-1;if(dying>=1.22)continue;const p=smooth(clamp((age(q.enter,t)-q.i%4*.22)/2.7)),x=679+(q.x-679)*p+(dying>=0?0:Math.sin(t*1.1+q.i)*7),y=272+(q.y-272)*p,scale=.34+(y-248)*.004,dir=q.x<679?-1:1;actors.push({y,draw:()=>{if(dying>=0){const strip=alienStrips.death;paintAlien(c,strip[Math.min(strip.length-1,Math.floor(dying*7))],x,y,scale,dir<0)}else {const cycle=((t*.45+q.i*.37)%1+1)%1;const phase=p<.99?'run':n>=7&&cycle>.78?'beam':n>=7&&cycle>.60?'alert':'idle';alien(c,x,y,scale,t+q.i,p<.99,dir,phase)}}})}
 // Ground reinforcements stream in from the edges and continue moving.
 if(n>=7){for(let i=0;i<11;i++){const elapsed=age(7,t)-i*.19;if(elapsed<0)continue;const dir=i%2?1:-1,p=clamp(elapsed/4.1),x=(dir>0?345:976)+dir*p*(80+(i*27)%170)+Math.sin(t*1.3+i)*9,y=249+i%4*9;move(a.soldier,x,y,12,19,dir,elapsed+i)}}
 if(n>=9){for(let i=0;i<2;i++){const dir=i===0?1:-1,p=smooth(clamp((age(9,t)-i*.65)/4.7)),x=(dir>0?320:990)+dir*p*(140+i*32),y=279-i*12,loss=11+i,delay=i===0?5.4:2.1,e=n>=loss?age(loss,t)-delay:-1;
 if(e<0){still(a.tank,x,y,65-i*10,23-i*3,dir);if(Math.floor(t*1.1+i*2)%4===0){const pulse=.5+.5*Math.cos(t*6+i);E(c,x+dir*28,y-16,3+pulse*4,2,'#ffdd9a60')}}
 else {still(a.tankWreck,x,y,65-i*10,23-i*3,dir);actors.push({y:y+.1,draw:()=>{fire(c,x-12,y-6,t,.75);smoke(c,x,y-7,t,.55);explosion(c,x,y-10,e,1.05)}})}}}
 if(n>=10){for(let i=0;i<4;i++){const dir=i%2?1:-1,p=smooth(clamp((age(10,t)-i*.3)/3)),x=(dir>0?355:965)+dir*p*(130+i*13),y=255+i%3*9;still(a.launcher,x,y,18,19,dir)}}
 // Draw by foot contact so distant bodies never float in front of nearer actors.
 actors.sort((x,y)=>x.y-y.y).forEach(q=>q.draw());
 const impacts=invaders.filter(q=>n>=q.exit);
 for(const q of impacts){const elapsed=age(q.exit,t)-q.delay;if(elapsed<0)continue;const x=q.x,y=q.y;explosion(c,x,y-7,elapsed,.55);if(elapsed<1.5)for(let i=0;i<6;i++){const p=clamp(elapsed/1.5),xx=x+(rnd(q.i*31+i)-.5)*48*p,yy=y-p*15-rnd(i+q.i)*12*p;E(c,xx,yy,2+p*4,1+p*3,'rgba(148,137,115,'+(.37*(1-p))+')')}if(elapsed>.4){E(c,x,y,9,2.5,'#514b43a0');if(q.i%3===0)smoke(c,x,y,t+q.i,.28)}}
 if(n>=10){const q=n>=15?15:n>=11?11:10,e=age(q,t);for(let i=0;i<3;i++){const p=clamp((e-.3-i*.6)/.85);if(p>0&&p<1){const x=410+p*(220+i*45),y=256-Math.sin(p*Math.PI)*32+i*4;L(c,x-10,y+2,x,y,'#d8d4c8a0',1.5);E(c,x,y,2.4,1.3,'#ffe3a2')}}}
}

const perfectCrashSeconds=3.6;
function render(c,n,t,selected,ending=false,dialogue=null,phoneStart=undefined,perfectElapsed=null){const reduced=!!g.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const speaking=!!dialogue&&dialogue.speaker==='teacher';advance(n,t);c.clearRect(0,0,W,H);c.save();const hit=Math.max(0,...[8,11,15].map(q=>n>=q?1-age(q,t)*2:0).concat(n===11?[1.95,2.65,3.35].map(at=>{const e=age(11,t)-at;return e>=0?Math.max(0,1-e*2.2):0}):[]));if(hit>0&&!reduced)c.translate(Math.sin(t*80)*hit*4,Math.cos(t*62)*hit*2);c.drawImage(outside,0,0);c.save();c.beginPath();c.rect(win.x,win.y,win.w,win.h);c.clip();c.drawImage(skyline,0,0);
 // Story stages are question-driven; only ambience and idle animations repeat.
 const dark=n>=2?.60*smooth(progress(2,t,1.5)):0;
 if(dark)R(c,341,48,635,236,'rgba(18,30,53,'+dark+')');
 if(n<3||n>=3&&age(3,t)<2.4){for(let i=0;i<6;i++){const x=n<3?355+(t*17+i*91)%580:470+age(3,t)*155+i*42,y=72+i*9-(n>=3?age(3,t)*13:0),f=reduced?2:2+Math.sin(t*8+i)*3;L(c,x-5,y-f,x,y,'#343c4f',1.5);L(c,x,y,x+5,y-f,'#343c4f',1.5)}}
 // Restrained, one-shot lightning. Reduced motion substitutes a steady faint bolt.
 const flash=Math.max(0,...[2,3].map(q=>n>=q?1-age(q,t)/.7:0));
 if(flash>0){const x=n===2?450:845;const alpha=reduced?.14:.22*flash;R(c,341,48,635,236,'rgba(211,224,255,'+alpha+')');if(!reduced){P(c,[[x,48],[x+17,48],[x-7,94],[x+8,94],[x-22,143],[x-11,105],[x-25,105]],'rgba(227,234,255,'+flash*.76+')')}}
 if(n===4){const p=smooth(progress(4,t,4));E(c,660,52+p*35,65,10,'#171e31c0');E(c,660,60+p*35,43,4,'#72939b66');}
 if(n>=5){for(const [x,y0,y1,scale,delay] of [[420,62,155,.36,0],[859,55,146,.48,.8],[679,82,232,.86,1.5]]){const drop=smooth(clamp((age(5,t)-delay)/5.5));const y=y0+drop*(y1-y0);
 // The two airborne craft are lost in separate authored spectacle beats.
 const loss=x===420?10:x===859?11:99,trigger=x===420?2.1:4.6,e=n>=loss?age(loss,t)-trigger:-1;
 if(x===679&&ending&&Number.isFinite(perfectElapsed)&&perfectElapsed>=0){const p=smooth(clamp(perfectElapsed/2.1)),xx=x+20*p,yy=y+(277-y)*p;E(c,xx,279,63*p,6*p,'#171b22a0');c.save();c.translate(xx,yy);c.rotate(-.20*p);if(p<1){ufo(c,0,0,scale,t);smoke(c,-24,-15,t,.34)}else{c.globalAlpha=.86;paintAlien(c,alienStrips.ufo[0],0,0,1.47*scale);c.globalAlpha=1}c.restore();if(perfectElapsed>=2.1){const elapsed=perfectElapsed-2.1;explosion(c,699,250,elapsed,1.25);fire(c,657,277,t,1.05);smoke(c,690,269,t,.73);smoke(c,725,271,t+.6,.42)} }
 else if(e<0){ufo(c,x,y,scale,t);if(x===679&&drop<.99)P(c,[[657,y],[701,y],[745,270],[608,270]],'rgba(148,242,212,.11)')}
 else if(x===420){const p=clamp(e/1.9),xx=x+p*72,yy=y+p*(268-y);if(e<1.9){c.save();c.translate(xx,yy);c.rotate(p*.85);ufo(c,0,0,scale,t);c.restore();smoke(c,xx,yy,t,.25)}else{c.save();c.translate(492,269);c.rotate(.17);paintAlien(c,alienStrips.ufo[0],0,0,.44);c.restore();fire(c,480,269,t,.75);smoke(c,492,269,t,.5);explosion(c,492,258,e-1.9,1.15)}}
 else {explosion(c,x,y,e,.95);const p=clamp(e/1.5);if(e<1.5){for(let j=0;j<7;j++){const xx=x+(rnd(j+44)-.5)*104*p,yy=y+p*(90+rnd(j)*32);R(c,xx,yy,3,2,'#c0c7b6')}}else{E(c,858,271,15,3,'#44443da0');smoke(c,858,271,t,.35)}}}}
 // The field is the stage for the battle. Apartment facades remain unchanged.
 battle(c,n,t,reduced);
 if(n>=7&&age(7,t)<7){aircraft(c,205+progress(7,t,7)*940,91,.49,t);const p=clamp((age(7,t)-.7)/6.3);aircraft(c,190+p*950,65,.33,t+.4)}
 // Fictional airstrike spectacle; fixed stage animation, not simulated ballistics.
 if(n>=10){const e=age(10,t);for(let i=0;i<2;i++){const p=(e-i*.5)/3.5;if(p>=0&&p<=1){const x=190+p*930,y=88-i*21;g.ExamTrapKillerArt.draw(c,g.ExamTrapKillerArt.jet,x,y,105-i*15,36-i*5);L(c,x-110,y-13,x-48,y-13,'#d3dbe26a',2)}}}
 if(n===11){const e=age(11,t);for(let i=0;i<2;i++){const p=(e-i*.6)/3.4;if(p>=0&&p<=1)g.ExamTrapKillerArt.draw(c,g.ExamTrapKillerArt.jet,180+p*950,78-i*20,115,39)}
 for(let i=0;i<3;i++){const p=clamp((e-1.05-i*.7)/.9);if(p>0&&p<1){const x=[505,664,805][i],y=105+p*154;E(c,x,y,2.6,5,'#303b42');L(c,x,y-11,x,y-5,'#d9dfdf76',1)}}}
 if(n>=11){for(let i=0;i<3;i++){const x=[505,664,805][i],e=age(11,t)-(1.95+i*.7);if(e<0)continue;E(c,x,273-i%2*9,24,5,'#3c403baf');if(e<1.2){const p=e/1.2,r=12+p*68;E(c,x,258,r,r*.62,'rgba(255,144,65,'+(.88*(1-p))+')');E(c,x,258,r*.53,r*.37,'rgba(255,230,153,'+(.95*(1-p))+')');if(!reduced)E(c,x,258,r*.25,r*.19,'rgba(255,251,224,'+(1-p)+')')}smoke(c,x,274,t+i,.65)}}
 // A stationary close-up rises from below the physical windowsill.
 // The window mask naturally occludes the body; no walking or scaling.
 if(n>=14){const p=n===14?smooth(progress(14,t,4.2))*.25:.25+smooth(progress(15,t,4.8))*.75;
 const scale=2.55,base=win.y+win.h+128*scale*(.92-p*.73);
 paintAlien(c,alienStrips.approach[0],855,base,scale,false)}
 // One consistent blast-light envelope illuminates exterior and interior.
 const blasts=n===11?[1.95,2.65,3.35,4.6,5.4]:n===10?[2.1,4.0]:n===8||n===9?[.55,1.2,1.85]:n===12?[2.1]:n>=13?[.8,3.2]:[];
 const crashGlow=ending&&Number.isFinite(perfectElapsed)&&perfectElapsed>=2.1?Math.exp(-(perfectElapsed-2.1)*2.8):0;
 const burst=Math.max(crashGlow,...blasts.map(at=>{const e=age(n,t)-at;return e<0?0:Math.exp(-e*2.8)}));
 if(n>=12)R(c,win.x,win.y,win.w,win.h,'#101a38aa');
 if(burst){const glow=c.createRadialGradient(665,252,8,665,252,320);glow.addColorStop(0,'rgba(255,206,145,'+burst*(reduced?.13:.52)+')');glow.addColorStop(1,'#ffaf5300');R(c,win.x,win.y,win.w,win.h,glow)}
 c.restore();c.drawImage(room,0,0);
 for(let x=win.x+win.w/4;x<win.x+win.w-1;x+=win.w/4){R(c,x-3,win.y,6,win.h,'#d7d5c4');R(c,x-3,win.y,1,win.h,'#f8f0da')}
 R(c,win.x,win.y+win.h*.63,win.w,4,'#d3d4c5');
 if(n>=8){const pts=[[927,125],[914,105],[904,72],[895,59],[919,110],[950,106],[974,88],[927,125],[939,152],[965,169],[927,125],[911,160],[883,195]];for(let i=1;i<pts.length;i++)L(c,...pts[i-1],...pts[i],'#f0e7daac',1.5);if(n>=14){P(c,[[928,126],[950,106],[974,88],[973,154],[951,163]],'#27394d45');L(c,928,126,951,163,'#e9e3d7',1.5)}}
 // Curtain folds and emergency illumination stay behind the actors.
 for(const x of [333,962]){for(let i=0;i<5;i++)P(c,[[x+i*4,44],[x+i*4+4,44],[x+i*4+7+Math.sin(t*1.4+i)*2,284],[x+i*4+1,284]],i%2?'#c5a994':'#dfc2a2')}
 if(n>=12){for(let i=0;i<22;i++){let a=(t*.17+rnd(i))%1,x=rnd(i*11+13)*W;R(c,x,28+a*210,1.5,1.5,'rgba(215,196,170,'+(.30*(1-a))+')')}}
if(n===0){P(c,[[344,48],[363,48],[344,129]],'#fff6df28');P(c,[[535,48],[549,48],[503,196],[491,196]],'#fff6df18')}
 // Analog classroom clock is deliberately ordinary while everything outside escalates.
 E(c,301,32,19,19,'#776e6b');E(c,301,32,16,16,'#f3ebd8');for(let i=0;i<12;i++){let a=i*Math.PI/6;L(c,301+Math.sin(a)*13,32-Math.cos(a)*13,301+Math.sin(a)*15,32-Math.cos(a)*15,'#79736b')}
 L(c,301,32,301+Math.sin(n/15*2)*8,32-Math.cos(n/15*2)*8,'#4e565a',2);L(c,301,32,301+Math.sin(t*.3)*11,32-Math.cos(t*.3)*11,'#536069',1.5);E(c,301,32,2,2,'#77716a');
 teacher(c,t,ending,speaking);
 for(let i=0;i<seats.length;i++)student(c,seats[i],i,n,t,selected,ending);
 // Same exterior colour temperature reflected on interior surfaces. Retain
 // window detail and use a graded room light, not a uniform grey veil.
 const interior=n>=12?.79:n>=2?.29*smooth(progress(2,t,1.5)):0;
 const flicker=n===11?(reduced?.04:.12*(.5+.5*Math.cos(Math.min(age(11,t),3)*Math.PI*1.1))):0;
 const shade=interior+flicker;
 if(shade){const k=grad(c,0,0,W,H,[[0,'rgba(15,22,43,'+shade+')'],[.52,'rgba(22,36,58,'+shade*.88+')'],[1,'rgba(12,23,43,'+shade*.98+')']]);R(c,0,0,W,win.y,k);R(c,0,win.y,win.x,win.h,k);R(c,win.x+win.w,win.y,W-win.x-win.w,win.h,k);R(c,0,win.y+win.h,W,H-win.y-win.h,k);
 // Window spill: broad soft illumination from the storm sky onto desks and floor.
 c.save();c.beginPath();c.rect(0,win.y+win.h,W,H-win.y-win.h);c.clip();
 const spill=c.createRadialGradient(700,280,5,700,280,320);spill.addColorStop(0,n>=12?'#a9c9ef42':'#b3d2f02d');spill.addColorStop(.5,'#83b7e119');spill.addColorStop(1,'#83b7e100');R(c,0,285,W,235,spill);c.restore();
 const lightning=Math.max(0,...[2,3].map(q=>n===q?1-age(q,t)/.7:0));if(lightning>0)R(c,0,0,W,H,'rgba(213,229,255,'+(reduced?.035:.13*lightning)+')');
 if(burst){const glow=c.createRadialGradient(665,280,5,665,280,540);glow.addColorStop(0,'rgba(255,192,129,'+burst*(reduced?.10:.46)+')');glow.addColorStop(.5,'rgba(255,192,129,'+burst*(reduced?.035:.19)+')');glow.addColorStop(1,'#ffc08400');R(c,0,0,W,H,glow)}

 }
 if(n>=12)R(c,957,17,19,5,'#243c35');
 if(n>=13&&phoneStart!==null){const elapsed=phoneStart===undefined?age(13,t):t-phoneStart;for(const [i,q] of seats.entries()){const delay=i*.135;if(elapsed<delay)continue;const z=q.s/68,x=q.x+17*z,y=q.y-8*z;c.save();c.globalAlpha=clamp((elapsed-delay)/.25);E(c,x-9*z,y-6*z,26*z,17*z,'#e1efff12');E(c,x-8*z,y-5*z,17*z,10*z,'#e1efff28');R(c,x,y,7*z,12*z,'#111924');R(c,x+1*z,y+1*z,5*z,8*z,'#d2edff');R(c,x+1*z,y+1*z,2*z,2*z,'#fff7e2');c.restore()}}
 if(ending&&!dialogue){if(collectionAt===null)collectionAt=t;const count=Math.min(12,Math.floor((t-collectionAt)*6)+1);for(let i=0;i<count;i++){R(c,157+i%3*6,255-i*.55,19,8,'#e6e3d3');for(let j=0;j<3;j++)R(c,160+i%3*6+j*4,257-i*.55,2,2,'#6c8395')}}
 c.restore();
 // Same bubble renderer as the bus, subway and review-walk levels. Only the
 // world-space anchor and the dialogue data are classroom-specific.
 if(dialogue?.text){const student=dialogue.speaker!=='teacher',q=seats.find(q=>dialogue.speaker==='jihoon'?seatIdentity(q,selected)==='boy':q.k===(dialogue.speaker==='jimin'?'jimin':'player'));g.ExamTrapUI.speechBubble(c,student?q.x:teacherPos.x,student?q.y-112:158,dialogue.text,{fontSize:23,maxWidth:385,bounds:{x:0,y:0,width:W,height:H}})}
}
// Read-only designer adapter exposes the exact frames and scene renderer used live.
// No duplicated art or simulation, no student progress or reward calls.
function designer(){
 const groups={examYerin:{write:strips.girl},examJihoon:{write:strips.boy,think:strips.think,look:strips.look},examJimin:{write:strips.jimin},examSubin:{write:strips.subin},examTeacher:{idle:strips.idle,talk:strips.talk,walk:strips.walk},...Object.fromEntries(Array.from({length:8},(_,i)=>['examClassmate'+(i+1),{write:strips['classmate'+(i+1)]}]))};
 const frames={},sequences={},animationFPS={};
 for(const [id,animations] of Object.entries(groups)){frames[id]=[];sequences[id]={};animationFPS[id]={};for(const [name,indices] of Object.entries(animations)){const first=frames[id].length;frames[id].push(...indices.map(i=>examFrames[i]));sequences[id][name]=indices.map((_,i)=>first+i);animationFPS[id][name]=({write:4.2,think:2,look:3,idle:2,talk:6,walk:8})[name]}}
 const alienGroups={alienATrooper:{idle:alienStrips.idle,walk:alienStrips.walk,run:alienStrips.run,hit:alienStrips.hit,death:alienStrips.death,alert:alienStrips.alert,swipe:alienStrips.swipe,beam:alienStrips.beam},alienAWindow:{approach:alienStrips.approach},alienAUFO:{idle:alienStrips.ufo,hover:alienStrips.hover}};
 for(const [id,animations] of Object.entries(alienGroups)){groups[id]=animations;frames[id]=[];sequences[id]={};animationFPS[id]={};for(const [name,indices] of Object.entries(animations)){const first=frames[id].length;frames[id].push(...indices.map(i=>alienFrames[i]));sequences[id][name]=indices.map((_,i)=>first+i);animationFPS[id][name]=({idle:3,walk:7,run:8,hit:6,death:7,approach:2,hover:5,alert:5,swipe:7,beam:6})[name]}}
 const labels=['01 · Sky darkens','02 · Thunder','03 · Birds flee','04 · Unknown object','05 · Multiple UFOs','06 · Evacuation and invaders','07 · Helicopters and soldiers','08 · Field explosions','09 · Tanks arrive','10 · Jet flyby','11 · Airstrike','12 · Blackout','13 · Phone flashlights','14 · Something beneath the sill','15 · Alien peeks through window','OMR collection'];
 const checkpoints=labels.map((title,i)=>({title,x:500,y:260,f:0})),world=make(),out=document.createElement('canvas');let previousStage=-1,previousPhase=-1;
 return {metadata:()=>({artRevision:'Classroom · 12 unique students · illustrated Alien A atlas',width:W,height:H,top:0,roomHeight:H,checkpoints,routes:labels.slice(0,-1).map(title=>({title})),assets:Object.keys(groups),sequences,animationFPS,floorLabels:[],school:false}),getFrames:id=>frames[id]||[],duration:()=>12000,liftCamera:()=>null,render(o){const stage=Math.max(0,Math.min(15,o.stage)),phase=Math.max(0,Math.min(1,o.phase||0));if(stage!==previousStage||phase<previousPhase){reset();render(world.getContext('2d'),Math.min(15,stage+1),0,o.character==='boy'?'boy':'girl',stage===15);previousStage=stage}previousPhase=phase;render(world.getContext('2d'),Math.min(15,stage+1),phase*12,o.character==='boy'?'boy':'girl',stage===15);out.width=o.width;out.height=o.height;const ctx=out.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.fillStyle='#111b21';ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(world,-o.x*o.scale,-o.y*o.scale,W*o.scale,H*o.scale);return out}}
}
g.ExamTrapKillerScene=Object.freeze({prepare,render,reset,designer,beatSeconds:n=>beatSeconds[n]||0,phoneSeconds,perfectCrashSeconds,roster:selected=>seats.map(q=>seatIdentity(q,selected)).filter(k=>k!=='empty')});
})(window);
