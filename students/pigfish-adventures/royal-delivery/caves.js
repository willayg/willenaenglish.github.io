const inStory=new URLSearchParams(location.search).has('story');
import {drawSharkFrame} from '../mission/assets/shark-pose-v9.js?v=sock3';
import{PIGFISH_ART}from'../../free-talking-genius/character-art.js';
const rooms=[['Entrance',90,240,85,65],['Crystal Gate',340,240,130,105],['The Hollow',340,620,230,190],['Amethyst Hall',870,420,220,170],['The Descent',650,900,95,210],['Crystal Cathedral',330,1330,250,200],['The Abyss',1120,1390,270,230],['Lost vault',780,105,95,70],['Hidden well',970,840,95,100],['Lost shrine',650,1720,105,85],['Creature nest',1310,280,115,95],['Sunken treasury',120,950,85,90],['Obsidian chamber',1370,900,110,130]];const main=[[0,1],[1,2],[2,3],[2,4],[4,5],[4,6]];const secret=[[1,7],[7,3],[3,10],[10,12],[12,6],[3,8],[8,4],[2,11],[11,5],[5,9],[9,6],[5,6]];
const c=document.querySelector('canvas'),g=c.getContext('2d'),pig=document.querySelector('#pig');pig.innerHTML=PIGFISH_ART;
const S=3,W=4650,H=5700;const mask=document.createElement('canvas');mask.width=1550;mask.height=1900;const m=mask.getContext('2d',{willReadFrequently:true});let seed=82;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}const lights=[];function passage(ctx,a,z,width){const A=rooms[a],B=rooms[z];ctx.beginPath();ctx.moveTo(A[1],A[2]);ctx.bezierCurveTo(A[1]+(B[1]-A[1])*.7,A[2],B[1]-(B[1]-A[1])*.7,B[2],B[1],B[2]);ctx.lineCap='round';ctx.lineWidth=width;ctx.stroke();}
m.strokeStyle='#fff';for(const [a,z] of main)passage(m,a,z,84);for(const [a,z] of secret)passage(m,a,z,31);m.fillStyle='#fff';for(const [name,x,y,rx,ry] of rooms){m.beginPath();for(let j=0;j<64;j++){const a=j*Math.PI*2/64,k=.91+rnd()*.16;const px=x+Math.cos(a)*rx*k,py=y+Math.sin(a)*ry*k;j?m.lineTo(px,py):m.moveTo(px,py);}m.closePath();m.fill();}
const pixels=m.getImageData(0,0,1550,1900).data;function open(x,y){const a=Math.floor(x/S),z=Math.floor(y/S);return a>=0&&z>=0&&a<1550&&z<1900&&pixels[(z*1550+a)*4+3]>180;}function fits(x,y){return open(x,y)&&open(x-9,y)&&open(x+9,y)&&open(x,y-9)&&open(x,y+9);}

// Paint water and rock texture only within the traversable mask.
const water=document.createElement('canvas');// Story mode needs room for animated actors. Keep the same art under
// the 4096px texture limit and skip the full-size WebP bake on tablets.
const quality=inStory?.6:1;water.width=W*quality;water.height=H*quality;
const q=water.getContext('2d');q.scale(quality,quality);q.fillStyle='#0d192b';q.fillRect(0,0,W,H);for(let i=0;i<3800;i++){const x=rnd()*W,y=rnd()*H;if(!open(x,y))continue;q.fillStyle='rgba(91,118,151,'+(rnd()*.09)+')';q.beginPath();q.ellipse(x,y,20+rnd()*120,5+rnd()*30,rnd()*6.28,0,6.28);q.fill();}
// The Abyss: abandoned prison, painted into the existing background.
q.save();const ax=1120*S,ay=1390*S;const gloom=q.createRadialGradient(ax,ay,180,ax,ay,850);gloom.addColorStop(0,'#160b15');gloom.addColorStop(.7,'#210d19');gloom.addColorStop(1,'#210d1900');q.fillStyle=gloom;q.fillRect(ax-850,ay-850,1700,1700);
for(const [dx,dy,rad] of [[-350,-180,68],[0,-310,85],[350,-150,70],[200,170,52]]){const px=ax+dx,py=ay+dy;q.save();q.translate(px,py);q.fillStyle='#08070c';q.strokeStyle='#50343c';q.lineWidth=17;q.beginPath();q.arc(0,0,rad,0,6.283);q.fill();q.stroke();q.save();q.clip();q.strokeStyle='#6b5054';q.lineWidth=9;for(let j=-2;j<=2;j++){q.beginPath();q.moveTo(j*rad*.35,-rad);q.lineTo(j*rad*.35,rad);q.stroke();}q.strokeStyle='#34262e';q.lineWidth=8;q.beginPath();q.moveTo(-rad,0);q.lineTo(rad,0);q.stroke();q.restore();q.strokeStyle='#a45c60';q.lineWidth=2;q.beginPath();q.arc(0,0,rad+8,3.4,5.6);q.stroke();q.restore();}
for(const [dx,dy,k,a] of [[-390,390,1.2,-.3],[-260,480,.8,.5],[110,510,1.1,-.2],[350,400,.9,.4],[470,290,.7,-.4]]){q.save();let groundY=ay;while(groundY<ay+740&&open(ax+dx,groundY+5))groundY+=5;q.translate(ax+dx,groundY-25*k);q.rotate(a);q.scale(k,k);q.fillStyle='#a69a91';q.beginPath();q.ellipse(0,-10,23,20,0,0,6.283);q.fill();q.fillRect(-13,1,26,18);q.fillStyle='#291820';for(const ex of [-9,9]){q.beginPath();q.ellipse(ex,-9,6,8,0,0,6.283);q.fill();}q.beginPath();q.moveTo(0,-2);q.lineTo(-4,5);q.lineTo(4,5);q.fill();q.strokeStyle='#55434a';q.lineWidth=2;for(let j=-2;j<=2;j++){q.beginPath();q.moveTo(j*5,11);q.lineTo(j*5,19);q.stroke();}q.restore();}q.restore();

// Volcanic fissures and hydrothermal vents in the Abyss.
const vents=[];{
const X=1120*S,Y=1390*S;
for(let i=0;i<13;i++){const a=i*6.283/13+.17,dx=Math.cos(a),dy=Math.sin(a);let px=X,py=Y,d=0;while(d<850&&open(px+dx*7,py+dy*7)){px+=dx*7;py+=dy*7;d+=7;}if(d>830)continue;
const pts=[];for(let j=0;j<8;j++){const k=j*19;pts.push([px-dx*k-dy*Math.sin(j*2.1+i)*18,py-dy*k+dx*Math.sin(j*2.1+i)*18]);}
q.save();q.lineJoin='round';q.lineCap='round';for(const [w,col] of [[32,'#3d0b20'],[15,'#9d142d'],[7,'#ff4937'],[2,'#ffc078']]){q.strokeStyle=col;q.lineWidth=w;q.beginPath();pts.forEach(([xx,yy],j)=>j?q.lineTo(xx,yy):q.moveTo(xx,yy));q.stroke();}q.strokeStyle='#b92332';q.lineWidth=4;for(let j=2;j<7;j+=2){const [xx,yy]=pts[j];q.beginPath();q.moveTo(xx,yy);q.lineTo(xx-dx*22+dy*24,yy-dy*22-dx*24);q.lineTo(xx-dx*39+dy*39,yy-dy*39-dx*39);q.stroke();}q.restore();lights.push({x:pts[3][0],y:pts[3][1],r:160,color:'#ff4937'});}
for(const dx of [-420,-180,240,420]){let px=X+dx,py=Y;while(py<Y+650&&open(px,py+5))py+=5;if(!open(px,py-30))continue;py-=12;q.fillStyle='#392b32';q.beginPath();q.moveTo(px-35,py+12);q.lineTo(px-17,py-34);q.lineTo(px+13,py-39);q.lineTo(px+34,py+12);q.fill();q.fillStyle='#160d16';q.beginPath();q.ellipse(px,py-34,15,6,0,0,6.283);q.fill();q.strokeStyle='#ad4940';q.lineWidth=3;q.stroke();vents.push({x:px,y:py-35});}
}
// Sunken city: weathered masonry, broken colonnades and marine growth.
q.save();const ux=330*S,uy=1330*S;
function cityFloor(px){let py=uy;while(py<H-5&&open(px,py+4))py+=4;return py;}function cityFits(px,py,w,h){for(let xx=px-w/2;xx<=px+w/2;xx+=12)for(let yy=py-h;yy<=py-12;yy+=12)if(!open(xx,yy))return false;return open(px+w/2,py-h)&&open(px-w/2,py-h); }
const cityGlow=q.createRadialGradient(ux,uy,20,ux,uy,700);cityGlow.addColorStop(0,'#537b7966');cityGlow.addColorStop(1,'#537b7900');q.fillStyle=cityGlow;q.fillRect(ux-700,uy-700,1400,1400);
let citySeed=351;function cr(){citySeed=(Math.imul(citySeed,1664525)+1013904223)>>>0;return citySeed/4294967296;}
function stone(x,y,w,h){const gr=q.createLinearGradient(x,y,x+w,y+h);gr.addColorStop(0,'#728a80');gr.addColorStop(.45,'#465f5c');gr.addColorStop(1,'#253d43');q.fillStyle=gr;q.beginPath();q.moveTo(x+3,y+2);q.lineTo(x+w-5,y);q.lineTo(x+w,y+6);q.lineTo(x+w-2,y+h-3);q.lineTo(x+5,y+h);q.lineTo(x,y+h-5);q.closePath();q.fill();q.strokeStyle='#263e42';q.lineWidth=2;q.stroke();for(let n=0;n<5;n++){q.fillStyle=n%2?'#7c9c7155':'#172f3544';q.beginPath();q.ellipse(x+cr()*w,y+cr()*h,3+cr()*9,2+cr()*4,cr()*3,0,6.283);q.fill();}}
function column(x,y,h,w){stone(x-w*.8,y-15,w*1.6,15);for(let yy=y-15;yy>y-h;yy-=25){stone(x-w/2,Math.max(y-h,yy-25),w,Math.min(25,yy-(y-h)));}q.strokeStyle='#263e4277';q.lineWidth=3;for(let j=-1;j<=1;j++){q.beginPath();q.moveTo(x+j*w*.25,y-h+5);q.lineTo(x+j*w*.25,y-18);q.stroke();}stone(x-w*.72,y-h-12,w*1.44,12);}
function building(px,w,h,broken){let py=Math.min(cityFloor(px-w/2),cityFloor(px),cityFloor(px+w/2))-8;while(h>65&&!cityFits(px,py,w,h))h-=12;if(!cityFits(px,py,w,h))return;for(let xx=px-w/2;xx<px+w/2;xx+=12){const bottom=Math.max(py,cityFloor(xx+6)+8);for(let yy=py;yy<bottom;yy+=24)stone(xx,yy,13,25);}const left=px-w/2,top=py-h;q.save();q.beginPath();q.moveTo(left,py);q.lineTo(left,top+18);q.lineTo(left+w*.23,top);q.lineTo(left+w*.45,top+(broken?65:0));q.lineTo(left+w*.7,top+12);q.lineTo(left+w,top+(broken?42:0));q.lineTo(left+w,py);q.closePath();q.clip();for(let yy=py-24;yy>top-25;yy-=24){for(let xx=left-25+(Math.round((py-yy)/24)%2)*22;xx<left+w;xx+=45)stone(xx,yy,44,23);}for(let j=0;j<2;j++){const xx=left+w*(.3+j*.4),yy=py-h*.58;q.fillStyle='#102a32';q.beginPath();q.moveTo(xx-16,yy+35);q.lineTo(xx-16,yy);q.arc(xx,yy,16,Math.PI,0);q.lineTo(xx+16,yy+35);q.closePath();q.fill();q.strokeStyle='#80918a';q.lineWidth=4;q.stroke();}q.restore();q.fillStyle='#142c32';q.beginPath();q.moveTo(px-23,py);q.lineTo(px-23,py-65);q.arc(px,py-65,23,Math.PI,0);q.lineTo(px+23,py);q.fill();}
for(const [dx,w,h,br] of [[-510,150,170,true],[-335,155,240,false],[365,170,225,true],[520,105,145,true]])building(ux+dx,w,h,br);
const ty=Math.min(cityFloor(ux-210),cityFloor(ux),cityFloor(ux+210))-8;for(let xx=ux-210;xx<ux+210;xx+=20){const bottom=Math.max(ty,cityFloor(xx+10)+8);for(let yy=ty;yy<bottom;yy+=24)stone(xx,yy,21,25);}for(let j=0;j<3;j++)stone(ux-210+j*18,ty-18*(j+1),420-j*36,18);
for(const [dx,h] of [[-145,275],[-75,275],[0,185],[75,275],[145,275]])column(ux+dx,ty-54,h,37);
for(let j=0;j<7;j++)stone(ux-174+j*49,ty-350,48,22);
q.fillStyle='#536e69';q.beginPath();q.moveTo(ux-180,ty-350);q.lineTo(ux-10,ty-455);q.lineTo(ux+25,ty-435);q.lineTo(ux+12,ty-407);q.lineTo(ux+180,ty-350);q.closePath();q.fill();q.strokeStyle='#82958b';q.lineWidth=5;q.stroke();
// Small running Bunny Fox monument, tucked into the inner city.
q.save();const ix=ux-95,iy=cityFloor(ix)-12;q.translate(ix,iy);q.scale(.62,.62);stone(-48,-14,96,14);stone(-36,-24,72,10);q.translate(0,-24);const idol=q.createLinearGradient(-40,-95,35,0);idol.addColorStop(0,'#81958a');idol.addColorStop(.55,'#536c63');idol.addColorStop(1,'#304b49');q.fillStyle=idol;q.strokeStyle='#344e4b';q.lineWidth=3;
function pose(points){q.beginPath();points.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath();q.fill();q.stroke();}
pose([[-18,-40],[-40,-24],[-52,-8],[-42,-5],[-20,-18],[3,-36]]);pose([[0,-36],[20,-22],[39,-25],[47,-18],[22,-12],[-5,-25]]);pose([[-20,-50],[-43,-56],[-63,-44],[-48,-36],[-22,-38]]);q.beginPath();q.ellipse(0,-44,27,16,-.35,0,6.28);q.fill();q.stroke();pose([[9,-51],[28,-40],[47,-44],[49,-37],[27,-29],[4,-41]]);pose([[-2,-49],[-19,-30],[-30,-30],[-31,-37],[-12,-59]]);
pose([[8,-64],[-9,-95],[-5,-106],[5,-99],[24,-72],[24,-104],[32,-113],[38,-103],[35,-66]]);q.beginPath();q.ellipse(25,-65,23,18,-.25,0,6.28);q.fill();q.stroke();pose([[39,-66],[54,-61],[43,-53],[31,-54]]);q.fillStyle='#344e4b';q.beginPath();q.ellipse(35,-69,2.5,3,0,0,6.28);q.fill();q.fillStyle='#779b7166';q.beginPath();q.ellipse(-12,-42,9,4,0,0,6.28);q.fill();q.restore();
for(let j=0;j<65;j++){const px=ux+(cr()-.5)*1250,py=cityFloor(px)-4;if(!open(px,py-10))continue;const w=8+cr()*34,h=5+cr()*18;q.save();q.translate(px,py-h);q.rotate((cr()-.5)*.8);stone(-w/2,0,w,h);q.restore();}
for(let j=0;j<55;j++){const px=ux+(cr()-.5)*1200,py=cityFloor(px)-8,h=12+cr()*65;if(!open(px,py-h))continue;q.strokeStyle=j%3?'#567c65':'#9b786a';q.lineWidth=2+cr()*3;q.beginPath();q.moveTo(px,py);q.quadraticCurveTo(px-14,py-h*.55,px+8,py-h);q.stroke();for(let k=1;k<=3;k++){q.fillStyle='#729b735f';q.beginPath();q.ellipse(px+(k%2?7:-7),py-h*k/4,8,3,k%2?-.6:.6,0,6.283);q.fill();}}
q.restore();
// Alien brood chamber: organic ribs, translucent eggs and luminous veins.
const brood=[];{
const X=1310*S,Y=280*S;
for(let i=0;i<22;i++){const a=i*6.283/22,dx=Math.cos(a),dy=Math.sin(a);let px=X,py=Y,d=0;while(d<430&&open(px+dx*5,py+dy*5)){px+=dx*5;py+=dy*5;d+=5;}if(d>410)continue;q.save();q.translate(px,py);q.rotate(a-Math.PI/2);const gr=q.createLinearGradient(-25,0,25,-85);gr.addColorStop(0,'#24162f');gr.addColorStop(.5,'#67445e');gr.addColorStop(1,'#a2798b');q.fillStyle=gr;q.beginPath();q.moveTo(-38,8);q.bezierCurveTo(-32,-35,15,-55,8,-100);q.bezierCurveTo(45,-62,35,-18,38,8);q.closePath();q.fill();q.strokeStyle='#c0789a66';q.lineWidth=3;q.beginPath();q.moveTo(-12,0);q.quadraticCurveTo(25,-48,8,-88);q.stroke();q.restore();}
for(const dx of [-230,-145,-65,30,125,215]){let px=X+dx,py=Y;while(py<Y+340&&open(px,py+4))py+=4;for(let j=0;j<3;j++){const ex=px+(j-1)*24,ey=py-30-j*9,rx=15+j*4,ry=28+j*5;if(!open(ex,ey-ry))continue;q.save();q.translate(ex,ey);q.rotate((j-1)*.23);const gr=q.createRadialGradient(-5,-9,2,0,0,ry);gr.addColorStop(0,'#c4e9a0');gr.addColorStop(.35,'#749e77');gr.addColorStop(.75,'#51485c');gr.addColorStop(1,'#281b35');q.fillStyle=gr;q.beginPath();q.ellipse(0,0,rx,ry,0,0,6.283);q.fill();q.strokeStyle='#b4d58b88';q.lineWidth=2;q.stroke();q.strokeStyle='#493950';q.lineWidth=2;for(let k=-1;k<=1;k++){q.beginPath();q.moveTo(k*5,-ry+4);q.quadraticCurveTo(k*rx*.8,0,k*5,ry-4);q.stroke();}q.fillStyle='#30293c88';q.beginPath();q.ellipse(2,3,rx*.42,ry*.46,.5,0,6.283);q.fill();q.restore();brood.push({x:ex,y:ey,r:ry,phase:j+dx});lights.push({x:ex,y:ey,r:90,color:'#a4ce80'});}}
}
// Submarine graveyard in the Hollow.
const wreckX=340*S,wreckY=620*S;{
let floor=wreckY;while(floor<H-5&&open(wreckX,floor+5))floor+=5;
q.save();q.translate(wreckX,floor-105);q.rotate(-.13);
const metal=q.createLinearGradient(0,-120,0,110);metal.addColorStop(0,'#77857c');metal.addColorStop(.3,'#465e60');metal.addColorStop(.7,'#293c43');metal.addColorStop(1,'#182a32');q.fillStyle=metal;q.strokeStyle='#17282f';q.lineWidth=6;
q.beginPath();q.moveTo(-490,15);q.quadraticCurveTo(-420,-85,-275,-90);q.lineTo(190,-90);q.lineTo(218,-62);q.lineTo(200,-30);q.lineTo(234,-10);q.lineTo(210,25);q.lineTo(235,60);q.lineTo(190,88);q.lineTo(-280,88);q.quadraticCurveTo(-430,78,-490,15);q.closePath();q.fill();q.stroke();
q.fillStyle='#3b5054';q.beginPath();q.moveTo(-125,-87);q.lineTo(-105,-190);q.lineTo(-12,-190);q.lineTo(20,-88);q.closePath();q.fill();q.stroke();q.strokeStyle='#53686a';q.lineWidth=12;q.beginPath();q.moveTo(-70,-190);q.lineTo(-70,-238);q.lineTo(-37,-238);q.stroke();
q.fillStyle='#101e27';q.beginPath();q.moveTo(190,-87);q.lineTo(235,-60);q.lineTo(215,-30);q.lineTo(250,-10);q.lineTo(224,25);q.lineTo(247,65);q.lineTo(190,88);q.quadraticCurveTo(145,0,190,-87);q.fill();
for(let i=0;i<6;i++){const xx=-320+i*85;q.strokeStyle='#1c333b';q.lineWidth=3;q.beginPath();q.moveTo(xx,-80);q.quadraticCurveTo(xx+22,0,xx,80);q.stroke();for(let j=0;j<5;j++){q.fillStyle='#84938a';q.beginPath();q.arc(xx+8,-65+j*30,2.5,0,6.283);q.fill();}}
for(let i=0;i<4;i++){const xx=-280+i*105;q.fillStyle='#182b33';q.beginPath();q.arc(xx,-30,19,0,6.283);q.fill();q.strokeStyle='#77827a';q.lineWidth=5;q.stroke();q.strokeStyle='#52696c';q.lineWidth=2;q.beginPath();q.moveTo(xx-10,-40);q.lineTo(xx+8,-22);q.lineTo(xx+14,-37);q.stroke();}
for(let i=0;i<85;i++){const xx=-370+((i*137)%550),yy=-72+((i*61)%145);q.fillStyle=i%3?'#8b573b55':'#77966b66';q.beginPath();q.ellipse(xx,yy,5+i%13,2+i%6,.3,0,6.283);q.fill();}
q.restore();}
// Reuse the original pirate shark pose, not a replacement character.
const pirateFrames=[];if(!inStory)for(let i=0;i<12;i++){const pc=document.createElement('canvas');pc.width=pc.height=192;drawSharkFrame(pc.getContext('2d'),192,'idle',i,12);pirateFrames.push(pc);}
const pirateX=wreckX+330,pirateY=wreckY+120;
// Mermaid sanctuary and inhabited cavern village.
{
function ground(px,cy){let y=cy;while(y<H-5&&open(px,y+4))y+=4;return y;}
function glow(x,y,r,col){const gr=q.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col+'66');gr.addColorStop(1,col+'00');q.fillStyle=gr;q.fillRect(x-r,y-r,r*2,r*2);lights.push({x,y,r,color:col});}
function shell(x,y,w,h){q.save();q.translate(x,y);const gr=q.createLinearGradient(-w/2,-h,w/2,0);gr.addColorStop(0,'#f0d6e5');gr.addColorStop(.5,'#b48cae');gr.addColorStop(1,'#665d86');q.fillStyle=gr;q.beginPath();q.moveTo(0,0);q.bezierCurveTo(-w*.8,-h*.45,-w*.48,-h,0,-h);q.bezierCurveTo(w*.48,-h,w*.8,-h*.45,0,0);q.fill();q.strokeStyle='#f4dce888';q.lineWidth=2;for(let j=-3;j<=3;j++){q.beginPath();q.moveTo(0,0);q.quadraticCurveTo(j*w*.12,-h*.5,j*w*.105,-h*.92);q.stroke();}q.restore();}
const mx=970*S,my=840*S;glow(mx,my,270,'#d9a4e8');
const sy=ground(mx,my)-5;shell(mx,sy-25,180,160);q.fillStyle='#c4a9ca';q.beginPath();q.ellipse(mx,sy-25,74,22,0,0,6.283);q.fill();q.fillStyle='#ead7e6';q.beginPath();q.ellipse(mx,sy-34,62,12,0,0,6.283);q.fill();
for(const dx of [-180,-110,115,180]){const px=mx+dx,py=ground(px,my)-5;shell(px,py,55,70);glow(px,py-40,65,'#e6b4cf');q.fillStyle='#fff2e4';q.beginPath();q.arc(px,py-35,9,0,6.283);q.fill();}
for(let j=0;j<16;j++){const px=mx-230+j*30,py=ground(px,my)-3;if(!open(px,py-20))continue;q.strokeStyle=j%2?'#b77d9e':'#d3a6b9';q.lineWidth=5;q.lineCap='round';q.beginPath();q.moveTo(px,py);q.quadraticCurveTo(px-8,py-30,px+4,py-48);q.moveTo(px,py-18);q.lineTo(px-15,py-35);q.moveTo(px,py-27);q.lineTo(px+16,py-42);q.stroke();}
// Layered organic towns, with rooted dwellings and hanging pods.
for(const [tx,ty,spread] of [[340*S,240*S,300],[870*S,420*S,560],[650*S,900*S,240]]){
const rx=spread,ry=tx===340*S?280:tx===870*S?470:560;
function edge(px,dir){if(!open(px,ty))return null;let y=ty;while(Math.abs(y-ty)<ry+90&&open(px,y+dir*4))y+=dir*4;return open(px,y+dir*8)?null:y;}
for(const dir of [1])for(let j=0;j<9;j++){const px=tx-spread+j*spread/4+Math.sin(j*7.3)*24,py=edge(px,dir),w=30+(j*17)%35,h=48+(j*23)%65;if(py===null||!open(px,py-dir*(h+25))||!open(px-w*.5,py-dir*h*.5)||!open(px+w*.5,py-dir*h*.5))continue;
q.save();q.translate(px,py+dir*12);q.scale(1,dir);townHouse(q,w,h,j%5,false);q.restore();glow(px,py-dir*h*.45,38,'#a58d69');q.save();q.translate(px,py);q.fillStyle='#354f50';q.beginPath();q.moveTo(-w*.7,8);q.quadraticCurveTo(-w*.4,-8,0,1);q.quadraticCurveTo(w*.45,-7,w*.7,8);q.lineTo(w*.45,23);q.lineTo(-w*.5,23);q.fill();for(let k=0;k<7;k++){const xx=(k-3)*w*.19,hh=12+Math.abs(Math.sin(k*3+j))*23;q.strokeStyle=k%2?'#537963':'#385f59';q.lineWidth=4;q.beginPath();q.moveTo(xx,8);q.quadraticCurveTo(xx-9,-hh*.5,xx+4,-hh);q.stroke();}q.restore();
}
}

}
// Reusable organic house silhouettes.
function townHouse(ctx,w,h,k,far){const a=ctx;const colors=['#655b79','#466c60','#765e72','#4c6b7c','#756e5c'];a.fillStyle=far?'#285473':colors[k];a.strokeStyle=far?'#214661':'#344c60';a.lineWidth=2;
a.beginPath();a.moveTo(-w*.48,10);a.bezierCurveTo(-w*.7,-h*.4,-w*.35,-h,w*.05,-h);a.bezierCurveTo(w*.5,-h,w*.7,-h*.35,w*.48,10);a.closePath();a.fill();a.stroke();
if(k===0||k===3){a.fillStyle=far?'#32617d':k===0?'#856b91':'#4c7885';a.beginPath();a.moveTo(-w*.9,-h*.7);a.bezierCurveTo(-w*.7,-h-35,w*.65,-h-35,w*.9,-h*.7);a.quadraticCurveTo(0,-h*.48,-w*.9,-h*.7);a.fill();a.stroke();}else if(k===1){for(let i=-2;i<=2;i++){a.strokeStyle=far?'#35627c':'#93b58b';a.lineWidth=4;a.beginPath();a.moveTo(i*w*.18,12);a.bezierCurveTo(i*w*.3,-h*.4,-i*w*.12,-h*.8,i*w*.2,-h-15);a.stroke();}}else if(k===2){a.strokeStyle=far?'#376481':'#d3adc2';a.lineWidth=3;for(let i=0;i<4;i++){a.beginPath();a.ellipse(0,-h*.55,w*(.15+i*.09),h*(.12+i*.09),-.4,0,6.28);a.stroke();}}else{a.fillStyle=far?'#305c77':'#a6b39a';a.beginPath();a.moveTo(-w*.65,-h*.65);a.lineTo(0,-h-25);a.lineTo(w*.65,-h*.65);a.fill();}
a.fillStyle=far?'#63849a':'#bfa479';for(const ox of [-w*.23,w*.23]){a.beginPath();a.ellipse(ox,-h*.45,Math.max(3,w*.09),Math.max(4,h*.09),0,0,6.28);a.fill();}a.fillStyle='#173548';a.beginPath();a.moveTo(-w*.13,8);a.lineTo(-w*.13,-h*.25);a.quadraticCurveTo(0,-h*.43,w*.13,-h*.25);a.lineTo(w*.13,8);a.fill();}
const townDepth=[];
for(const [tx,ty,rx,ry] of [[1020,720,390,315],[2610,1260,660,510],[1950,2700,285,630]])for(const depth of [.35,.65]){
const tile=document.createElement('canvas');tile.width=rx*2;tile.height=ry*2;const a=tile.getContext('2d');a.translate(rx,ry);
for(let j=0;j<5;j++){const xx=(Math.sin(j*8.13+depth)*.68)*rx,yy=(Math.cos(j*5.7+depth)*.65)*ry,w=rx*(.19+j%3*.065),h=ry*(.35+j%2*.2);
a.save();a.translate(xx,yy);const grad=a.createLinearGradient(0,-20,0,h);grad.addColorStop(0,'#345c70');grad.addColorStop(.3,'#203e56');grad.addColorStop(1,'#142d4300');a.fillStyle=grad;
a.beginPath();a.moveTo(-w,18);a.bezierCurveTo(-w*.65,-28,w*.3,-35,w,5);a.bezierCurveTo(w*.55,h*.35,w*.35,h*.7,w*.8,h);a.lineTo(w*.3,h);a.bezierCurveTo(-w*.1,h*.25,-w*.4,h*.25,-w*.55,h);a.lineTo(-w,h);a.bezierCurveTo(-w*.65,h*.5,-w*.85,h*.25,-w,18);a.fill();
a.strokeStyle='#416c73';a.lineWidth=5;a.beginPath();a.moveTo(-w,18);a.bezierCurveTo(-w*.65,-28,w*.3,-35,w,5);a.stroke();
for(let k=0;k<2;k++){a.save();a.translate((k-.5)*w*.65,-9);a.scale(depth*.7,depth*.7);townHouse(a,40+k*13,70-k*15,(j+k)%5,true);a.restore();}
a.restore();}
townDepth.push({tile,tx,ty,rx,ry,depth});}
const passageClearance=[];for(const [a,z] of [...main,...secret]){const A=rooms[a],B=rooms[z];for(let j=0;j<=100;j++){const t=j/100,u=1-t;passageClearance.push([(u*u*u*A[1]+3*u*u*t*(A[1]+(B[1]-A[1])*.7)+3*u*t*t*(B[1]-(B[1]-A[1])*.7)+t*t*t*B[1])*S,(u*u*u*A[2]+3*u*u*t*A[2]+3*u*t*t*B[2]+t*t*t*B[2])*S]);}}for(let i=0;i<rooms.length;i++){const [name,x,y,rx,ry]=rooms[i];for(let j=0;j<10;j++){const a=(j+rnd()*.8)*6.283/10,ux=Math.cos(a),uy=Math.sin(a);let px=x*S,py=y*S;const limit=Math.max(rx,ry)*S*1.8;let distance=0;while(distance<limit&&open(px+ux*8,py+uy*8)){px+=ux*8;py+=uy*8;distance+=8;}if(distance>=limit||distance<40||passageClearance.some(([ax,ay])=>Math.hypot(ax-px,ay-py)<220))continue;const color=i===8?'#d9a4e8':i===3?'#9cb8c9':i===10?'#9cbd76':i===5?'#78c7b3':i===6?'#ed344e':i%2?'#a37be5':'#53c9d8',radius=80+rnd()*180;lights.push({x:px-ux*30,y:py-uy*30,r:radius,color});const glow=q.createRadialGradient(px,py,0,px,py,radius);glow.addColorStop(0,color+'44');glow.addColorStop(1,color+'00');q.fillStyle=glow;q.fillRect(px-radius,py-radius,radius*2,radius*2);q.save();q.translate(px,py);q.rotate(a-Math.PI/2);const n=2+Math.floor(rnd()*5);for(let k=0;k<n;k++){const xx=(k-(n-1)/2)*(9+rnd()*13),hh=16+Math.pow(rnd(),1.5)*125,ww=5+rnd()*13,lean=(rnd()-.5)*hh*.65,root=12+rnd()*8;q.save();q.translate(xx,root);q.rotate((rnd()-.5)*.65);const grad=q.createLinearGradient(-ww,0,ww,-hh);grad.addColorStop(0,i===6?'#400d24':'#25465c');grad.addColorStop(.65,color);grad.addColorStop(1,i===6?'#ffb0a5':'#d2faff');q.fillStyle=grad;q.beginPath();q.moveTo(-ww,0);q.lineTo(-ww*.85+lean*.45,-hh*.62);q.lineTo(lean,-hh);q.lineTo(ww+lean*.5,-hh*.55);q.lineTo(ww*.7,0);q.closePath();q.fill();q.fillStyle=i===6?'#ffb0a555':'#d8faff55';q.beginPath();q.moveTo(lean,-hh);q.lineTo(ww+lean*.5,-hh*.55);q.lineTo(ww*.7,0);q.lineTo(lean*.2,-hh*.15);q.closePath();q.fill();q.restore();}q.restore();}}q.save();q.beginPath();q.moveTo(119,765);q.lineTo(119,685);q.quadraticCurveTo(145,652,171,685);q.lineTo(171,765);q.closePath();q.clip();const outside=q.createLinearGradient(0,665,0,765);outside.addColorStop(0,'#bafaff');outside.addColorStop(.35,'#54cddd');outside.addColorStop(1,'#247d9e');q.fillStyle=outside;q.fillRect(115,650,60,120);q.fillStyle='#e0ffff66';q.beginPath();q.moveTo(125,665);q.lineTo(140,665);q.lineTo(170,755);q.lineTo(151,755);q.fill();q.fillStyle='#83b8a4';q.beginPath();q.moveTo(115,755);q.quadraticCurveTo(145,741,175,756);q.lineTo(175,770);q.lineTo(115,770);q.fill();q.restore();q.save();q.strokeStyle='#9debf0';q.lineWidth=4;q.shadowColor='#7fefff';q.shadowBlur=16;q.beginPath();q.moveTo(119,765);q.lineTo(119,685);q.quadraticCurveTo(145,652,171,685);q.lineTo(171,765);q.closePath();q.stroke();q.restore();q.globalCompositeOperation='destination-in';q.drawImage(mask,0,0,W,H);
// Compressed static tiles; retain only nearby decoded bitmaps.
const TILE=512,PAD=32,tiles=new Map(),MAX_TILES=32;
async function bakeTiles(){
 const scratch=document.createElement('canvas');scratch.width=scratch.height=TILE+PAD*2;
 const a=scratch.getContext('2d');const crop=document.createElement('canvas');crop.width=crop.height=TILE;const z=crop.getContext('2d');
 for(let yy=0;yy<H;yy+=TILE)for(let xx=0;xx<W;xx+=TILE){
 let occupied=false;for(let my=Math.max(0,Math.floor((yy-PAD)/S));my<Math.min(1900,Math.ceil((yy+TILE+PAD)/S))&&!occupied;my+=3)for(let mx=Math.max(0,Math.floor((xx-PAD)/S));mx<Math.min(1550,Math.ceil((xx+TILE+PAD)/S));mx+=3)if(pixels[(my*1550+mx)*4+3]>0){occupied=true;break;}if(!occupied)continue;
 a.fillStyle='#080c16';a.fillRect(0,0,scratch.width,scratch.height);a.shadowColor='#48546b';a.shadowBlur=18;const sx=Math.max(0,xx-PAD),sy=Math.max(0,yy-PAD),ex=Math.min(W,xx+TILE+PAD),ey=Math.min(H,yy+TILE+PAD);a.drawImage(water,sx,sy,ex-sx,ey-sy,sx-xx+PAD,sy-yy+PAD,ex-sx,ey-sy);a.shadowBlur=0;
 z.drawImage(scratch,PAD,PAD,TILE,TILE,0,0,TILE,TILE);const blob=await new Promise(resolve=>crop.toBlob(resolve,'image/webp',.92));if(!blob)throw Error('Tile encoding failed');tiles.set(xx+','+yy,{blob,bitmap:null,pending:false,used:0});
 }scratch.width=crop.width=0;water.width=water.height=0;
}
if(inStory){mask.width=mask.height=0}
let baked=false;if(!inStory)bakeTiles().then(()=>baked=true).catch(e=>console.warn('Cave tile bake failed; retaining source',e));
function drawCaveTiles(cx,cy,ww,hh,t){
 if(inStory){
  const u=Math.max(0,cx),v=Math.max(0,cy),w=Math.min(W-u,ww),h=Math.min(H-v,hh);
  g.drawImage(water,u*quality,v*quality,w*quality,h*quality,u,v,w,h);return;
 }
 if(!baked){g.drawImage(water,0,0);return;}
 const left=Math.max(0,Math.floor(cx/TILE)*TILE-TILE),top=Math.max(0,Math.floor(cy/TILE)*TILE-TILE);
 for(let yy=top;yy<Math.min(H,cy+hh+TILE);yy+=TILE)for(let xx=left;xx<Math.min(W,cx+ww+TILE);xx+=TILE){const e=tiles.get(xx+','+yy);if(!e)continue;e.used=t;if(e.bitmap)g.drawImage(e.bitmap,xx,yy);else if(!e.pending){e.pending=true;createImageBitmap(e.blob).then(b=>{e.bitmap=b;e.pending=false;}).catch(()=>e.pending=false);}}
 const active=[...tiles.values()].filter(e=>e.bitmap).sort((a,b)=>a.used-b.used);while(active.length>MAX_TILES&&active[0].used<t){const e=active.shift();e.bitmap.close();e.bitmap=null;}
}

let x=330,y=720,vx=0,vy=0,zoom=1,cx=x,cy=y,tilt=0,dir=-1,target=null,last=0;
let sw=1,sh=1,viewScale=1,story=null,leadX=0,leadY=0;
function resize(){
 sw=c.clientWidth;sh=c.clientHeight;viewScale=sw<600&&sh>sw?1.15:1;
 const d=Math.min(devicePixelRatio,inStory?1.35:2);c.width=sw*d;c.height=sh*d;
}
resize();addEventListener('resize',resize);
function aim(e){
 const p={x:cx+e.clientX/zoom,y:cy+e.clientY/zoom};
 target=story?story.aim(e,p):p;
}
c.addEventListener('pointerdown',aim);c.addEventListener('pointermove',e=>{if(e.buttons)aim(e)});
function relocate(p){
 x=p.x;y=p.y;vx=vy=leadX=leadY=0;target=null;
 cx=Math.max(0,x-sw/zoom/2);cy=Math.max(0,y-sh/zoom/2);
}
function tick(t){
 if(story?.paused()&&last){last=t;requestAnimationFrame(tick);return}
 const dt=last?Math.min(story?.08:.04,(t-last)/1000):0;last=t;
 let dx=0,dy=0;
 if(story){
  const cmd=story.update(dt,x,y);
  if(cmd!==undefined){target=cmd;if(!cmd)vx=vy=0}
  const jump=story.jump();
  if(jump)relocate(jump);
 }
 const pace=story?story.pace(300):220;
 if(target){
  const d=Math.hypot(target.x-x,target.y-y);
  if(d<(story?9:12))target=null;
  else{dx=(target.x-x)/d;dy=(target.y-y)/d}
 }
 const blend=1-Math.exp(-(story?15:7)*dt);
 vx+=(dx*pace-vx)*blend;vy+=(dy*pace-vy)*blend;
 const valid=(u,v)=>fits(u,v)&&(!story||story.valid(u,v));
 const steps=story?Math.max(1,Math.ceil(Math.hypot(vx,vy)*dt/8)):1;
 for(let n=0;n<steps;n++){
  if(valid(x+vx*dt/steps,y))x+=vx*dt/steps;else vx=0;
  if(valid(x,y+vy*dt/steps))y+=vy*dt/steps;else vy=0;
 }
 if(!story&&target&&target.x<145&&Math.abs(target.y-720)<100&&x<205&&Math.abs(y-720)<100){location.href='./?from=caves';return;}
 const speed=Math.hypot(vx,vy);
 if(story)zoom=story.zoom(sw,sh);
 else zoom+=((viewScale>1?1.85-1.18*Math.pow(Math.min(1,speed/220),2):1.55-.64*Math.pow(Math.min(1,speed/220),2))-zoom)*(1-Math.exp(-.48*dt));
 const ww=sw/zoom,hh=sh/zoom,ease=1-Math.exp(-.48*dt);
 leadX+=(vx/pace-leadX)*ease;leadY+=(vy/pace-leadY)*ease;
 const gx=Math.max(0,Math.min(W-ww,x-ww/2+leadX*(story?ww*.13:Math.max(0,ww/2-55/zoom))));
 const gy=Math.max(0,Math.min(H-hh,y-hh/2+leadY*hh*(story?.09:.23)));
 cx+=(gx-cx)*(1-Math.exp(-(story?10:4)*dt));cy+=(gy-cy)*(1-Math.exp(-(story?10:4)*dt));
 g.setTransform(c.width/sw,0,0,c.height/sh,0,0);g.fillStyle='#080c16';g.fillRect(0,0,sw,sh);g.save();g.scale(zoom,zoom);g.translate(-cx,-cy);drawCaveTiles(cx,cy,ww,hh,t);for(const d of townDepth){if(Math.abs(x-d.tx)>d.rx+ww||Math.abs(y-d.ty)>d.ry+hh)continue;g.save();g.beginPath();g.ellipse(d.tx,d.ty,d.rx*.78,d.ry*.76,0,0,6.28);g.clip();g.globalAlpha=d.depth<.5?.19:.29;g.drawImage(d.tile,d.tx-d.rx+(cx+ww/2-d.tx)*(1-d.depth)*.35,d.ty-d.ry+(cy+hh/2-d.ty)*(1-d.depth)*.25);g.restore();}if(!story&&pirateX>cx-130&&pirateX<cx+ww+130&&pirateY>cy-130&&pirateY<cy+hh+130){g.drawImage(pirateFrames[Math.floor(t/100)%12],pirateX-65,pirateY-65+Math.sin(t*.0015)*5,130,130);}for(const e of brood){if(e.x<cx-80||e.x>cx+ww+80||e.y<cy-80||e.y>cy+hh+80)continue;const a=.09+.07*Math.sin(t*.002+e.phase);const gr=g.createRadialGradient(e.x,e.y,2,e.x,e.y,e.r*2);gr.addColorStop(0,'rgba(179,231,126,'+a+')');gr.addColorStop(1,'rgba(179,231,126,0)');g.fillStyle=gr;g.fillRect(e.x-e.r*2,e.y-e.r*2,e.r*4,e.r*4);}for(const v of vents){if(v.x<cx-100||v.x>cx+ww+100||v.y<cy-100||v.y>cy+hh+350)continue;for(let j=0;j<12;j++){const p=(t*.00045+j/12)%1,px=v.x+Math.sin(p*7+j*1.7)*p*34,py=v.y-p*230;if(!open(px,py))continue;const rr=7+p*24;g.fillStyle='rgba(174,151,158,'+(.13*(1-p))+')';g.beginPath();g.arc(px,py,rr,0,6.283);g.fill();if(j%3===0){g.strokeStyle='rgba(230,195,185,'+(.35*(1-p))+')';g.lineWidth=1.5;g.beginPath();g.arc(px,py,3+p*5,0,6.283);g.stroke();}}}g.restore();if(Math.abs(vx)>12)dir=vx>0?-1:1;tilt+=((speed>20?Math.atan2(vy,Math.abs(vx))*180/Math.PI*(-dir):0)-tilt)*(1-Math.exp(-9*dt));let light=.23,hue=0;for(const l of lights){const f=Math.max(0,1-Math.hypot(x-l.x,y-l.y)/l.r);if(.23+f*.95>light){light=.23+f*.95;hue=l.color==='#ed344e'||l.color==='#ff4937'?-25:l.color==='#a37be5'?25:0;}}pig.style.left=((x-cx)*zoom-14)+'px';pig.style.top=((y-cy)*zoom-14)+'px';pig.style.transform='rotate('+tilt+'deg) scale('+dir*zoom+','+zoom+')';pig.style.filter='brightness('+(story?Math.max(.94,light):light)+') hue-rotate('+hue+'deg)';
 story?.paint(cx,cy,zoom,dir);
 requestAnimationFrame(tick);
}
async function boot(){
 if(inStory){
  const [{expedition},{navigatorFor}]=await Promise.all([import('./tides.js?v=8'),import('./routes.js')]);
  story=await expedition('cave',c,{path:navigatorFor(fits,W,H),rooms,fits,pirateX,pirateY});
  if(!story)return;
  zoom=story.zoom(sw,sh);relocate(story.spawn);
 }
 requestAnimationFrame(tick);
}
boot().catch(e=>{console.error(e);document.querySelector('#hint').textContent='Reload to return to the caves.'});
