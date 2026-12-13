/* Shared school geometry extracted from the original v6 renderer.
   Legacy mode preserves the original art and obstacles. Invasion mode owns
   only the shared architectural variant and environmental states. */
(function(g){'use strict';
const WIDTH=1800,RH=244,ENV_SCALE=1.5,WSTAIR=345,ESTAIR=1455,Y=f=>-RH*f,mix=(a,b,t)=>a+(b-a)*t;
const PORTALS=Object.freeze({bath2:{f:1,x:1088,w:88,label:'화장실'},class3:{f:1,x:1222,w:88,label:'1학년 3반'},bath3:{f:2,x:521,w:88,label:'화장실'},science:{f:2,x:671,w:88,label:'과학실'},computer:{f:2,x:1017,w:86,label:'영어실 · 컴퓨터'},music:{f:2,x:1276,w:88,label:'음악실'},library:{f:3,x:400,w:79,label:'도서관'},gym:{f:3,x:856,w:88,label:'체육관'},cafeteria:{f:3,x:1196,w:88,label:'급식실'},office:{f:4,x:1030,w:92,label:'교무실'},storage:{f:4,x:434,w:94,label:'자료실'}});
function create({invasion=false}={}){
const R=(c,x,y,w,h,k)=>{if(w<=0||h<=0)return;c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function L(c,x,y,X,Z,k,w=1){c.strokeStyle=k;c.lineWidth=w;c.lineCap='square';c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(X),Math.round(Z));c.stroke()}
function P(c,a,k){c.fillStyle=k;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function T(c,t,x,y,k='#f4dfc1',s=11){c.fillStyle=k;c.font='bold '+s+'px system-ui,sans-serif';c.fillText(t,x,y)}
function grad(c,x,y,X,Z,s){const z=c.createLinearGradient(x,y,X,Z);s.forEach(([v,k])=>z.addColorStop(v,k));return z}
function rand(n){const a=Math.sin(n*127.1+13.7)*43758.5453123;return a-Math.floor(a)}
function texture(c,x,y,w,h,seed,n=250){for(let i=0;i<n;i++)R(c,x+rand(seed+i*3)*w,y+rand(seed+i*3+1)*h,1+(i%5===0),1,i%2?'#4d3a4b19':'#fff0ca23')}
function frame(c,x,y,w,h,col='#5b4b56'){R(c,x-3,y-3,w+6,h+6,col);R(c,x-1,y-1,w+2,h+2,'#c8a18b')}
function scenery(c,x,y,w,h,seed=0){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
 R(c,x,y,w,h,grad(c,x,y,x,y+h,[[0,'#85739b'],[.45,'#dba0a1'],[1,'#ffd99c']]));
 c.fillStyle='#ffe7b3';c.beginPath();c.arc(x+w*.75,y+h*.36,Math.min(w,h)*.15,0,Math.PI*2);c.fill();
 for(let i=0;i<8;i++)R(c,x+rand(i+seed)*w,y+rand(i+8)*h*.4,20+rand(i+42)*65,2,'#ffcfb488');
 P(c,[[x,y+h*.7],[x+w*.18,y+h*.48],[x+w*.34,y+h*.64],[x+w*.54,y+h*.46],[x+w*.78,y+h*.65],[x+w,y+h*.49],[x+w,y+h],[x,y+h]],'#88778f');
 for(let l=0;l<2;l++)for(let i=0;i<w/19+1;i++){let a=x+i*(l?28:23)-(l?9:0),ht=h*(.18+rand(seed+i*11+l*60)*.29),b=y+h-ht;R(c,a,b,l?22:19,ht,l?'#9e8799':'#bc98a5');R(c,a,b,l?22:19,2,'#e4b7ad');for(let v=6;v<ht-2;v+=7)for(let j=3;j<(l?19:16);j+=6)R(c,a+j,b+v,2,3,rand(i*23+v+j)>.75?'#f5d4a4':'#cbb0b0')}
 c.restore()
}
function windowExterior(c,x,y,w,h,seed){frame(c,x,y,w,h);c.clearRect(x,y,w,h);R(c,x,y,w,h,'#e0cfb90b');for(let j=1;j<Math.ceil(w/44);j++)L(c,x+w*j/Math.ceil(w/44),y,x+w*j/Math.ceil(w/44),y+h,'#72616c',3);L(c,x,y+h*.42,x+w,y+h*.42,'#79646b',3);P(c,[[x+4,y+1],[x+w*.29,y+1],[x+w*.07,y+h-2],[x+2,y+h-2]],'#fff0ca17');R(c,x-6,y+h+1,w+12,5,'#e3b7a0')}
function classroomWindow(c,x,y,w,h){frame(c,x,y,w,h);R(c,x,y,w,h,'#716c69');R(c,x+3,y+3,w-6,h-6,'#a4aaa0');R(c,x+9,y+13,w-18,h*.31,'#45635a');R(c,x+9,y+13,w-18,2,'#b39d83');for(let i=0;i<3;i++){let a=x+8+i*(w-14)/3;R(c,a,y+h-15,18,5,'#b99a76');L(c,a+2,y+h-10,a+2,y+h-3,'#5d5c5e',2);L(c,a+15,y+h-10,a+15,y+h-3,'#5d5c5e',2)}L(c,x+w*.5,y,x+w*.5,y+h,'#695b60',3)}
function sign(c,t,x,y,w=88){R(c,x,y,w,16,'#4c4551');R(c,x+1,y+1,w-2,1,'#8c7479');T(c,t,x+4,y+11,'#f6d7b4',10)}
function notice(c,x,y,w=65){R(c,x,y,w,45,'#74584e');R(c,x+2,y+2,w-4,41,'#49675b');for(let i=0;i<3;i++){let a=x+6+i*(w-10)/3;R(c,a,y+6,Math.max(7,(w-17)/3),29,i===1?'#e2b9a6':'#e7d7b5');for(let j=0;j<4;j++)R(c,a+2,y+13+j*5,Math.max(3,(w-29)/3),1,'#9d8781')}}
function door(c,x,y,w,label,open=false){
 R(c,x-5,y-4,w+10,134,'#675660');R(c,x,y,w,130,'#9d7b68');
 if(open){R(c,x+3,y+3,w-6,127,'#46434b');R(c,x+8,y+10,w-16,120,'#8e8178');R(c,x+13,y+17,w-26,72,'#b29f8b');R(c,x+17,y+91,w-34,39,'#6f827b');P(c,[[x+8,y+130],[x+18,y+101],[x+w-18,y+101],[x+w-8,y+130]],'#a88b7d');R(c,x+3,y+3,8,127,'#bd967d');R(c,x+w-10,y+3,7,127,'#80675f')}
 else{R(c,x+3,y+4,w-6,126,'#b9967e');const m=w/2;R(c,x+5,y+8,m-9,62,'#7e7c80');R(c,x+m+4,y+8,m-9,62,'#7e7c80');R(c,x+8,y+11,m-15,56,'#b6ada2');R(c,x+m+7,y+11,m-15,56,'#b9afa0');L(c,x+m,y+4,x+m,y+130,'#6c5755',2);R(c,x+m-6,y+83,3,13,'#665657');R(c,x+m+4,y+83,3,13,'#665657')}
 sign(c,label,x-3,y-20,w+6)
}
function lamp(c,x,y,w){R(c,x,y,w,7,'#594a55');R(c,x+3,y+2,w-6,3,invasion?'#454a53':'#ffe5b6');if(!invasion)P(c,[[x+3,y+5],[x+w-3,y+5],[x+w+24,y+38],[x-24,y+38]],'#ffde9f0b')}
function slab(c,x,y,w){R(c,x,y,w,24,grad(c,x,y,x,y+24,[[0,'#d7b49c'],[.13,'#a88d88'],[.6,'#756575'],[1,'#514856']]));R(c,x,y,w,2,'#f5d2a9');R(c,x,y+22,w,2,'#443d4d');texture(c,x,y+4,w,16,x+y,Math.floor(w/3))}
function table(c,x,y,w=75,h=44,style=0){const top=style===1?'#9faba3':style===2?'#aa8b75':'#c7a583';P(c,[[x,y-h],[x+13,y-h-10],[x+w+13,y-h-10],[x+w,y-h]],top);R(c,x,y-h,w,5,style===1?'#687c79':'#96755d');R(c,x+3,y-h+5,4,h-5,'#53565d');R(c,x+w-7,y-h+5,4,h-5,'#53565d');R(c,x+3,y-4,7,4,'#44434c');R(c,x+w-9,y-4,7,4,'#44434c')}
function chair(c,x,y){R(c,x,y-31,15,15,'#a6896e');R(c,x+1,y-17,22,4,'#b89b7e');R(c,x+2,y-13,3,13,'#55515a');R(c,x+18,y-13,3,13,'#55515a')}
function shoe(c,x,y,n=8){for(let i=0;i<n;i++){let a=x+i*24;R(c,a,y,23,72,'#766b6e');for(let j=0;j<3;j++){R(c,a+1,y+j*24+1,21,22,'#b5a593');R(c,a+2,y+j*24+2,18,1,'#e8c6a0');R(c,a+16,y+j*24+9,3,4,'#645957')}}}
function shelf(c,x,y,w=100,h=118){R(c,x,y-h,w,h,'#776156');R(c,x+4,y-h+4,w-8,h-5,'#49444d');for(let row=0;row<4;row++){let yy=y-h+6+row*(h-8)/4;for(let j=0;j<(w-12)/7;j++){let bh=12+Math.floor(rand(x+row*51+j)*13);let color=['#b8a08c','#78958d','#8a718b','#c59c77','#a97972','#d1bc99'][Math.floor(rand(j*11+row+2)*6)];R(c,x+7+j*7,yy+25-bh,5,bh,color);R(c,x+7+j*7,yy+26-bh,4,1,'#e2c2a050')}R(c,x+3,yy+25,w-6,3,'#a48771')}R(c,x,y-h,w,4,'#be997c');R(c,x,y-h,4,h,'#ab8c75');R(c,x+w-4,y-h,4,h,'#5c5055')}
function trophy(c,x,y){frame(c,x,y,92,111);R(c,x,y,92,111,'#796970');for(let j=0;j<3;j++){R(c,x+3,y+35+j*35,86,3,'#b18f77');for(let i=0;i<3;i++){let a=x+10+i*26,b=y+12+j*35;R(c,a+4,b,11,11,'#e2bb71');R(c,a,b+2,4,8,'#c49d67');R(c,a+15,b+2,4,8,'#c49d67');R(c,a+8,b+11,3,7,'#d9ad64');R(c,a+4,b+17,12,3,'#a6855d')}}P(c,[[x+2,y+2],[x+31,y+2],[x+6,y+110],[x+2,y+110]],'#fff1c41a')}
function plant(c,x,y){R(c,x-11,y-21,22,21,'#ae8a78');R(c,x-14,y-23,28,5,'#c5a38a');for(let i=0;i<18;i++){let a=rand(x+i)*35-17,b=rand(i+7)*32+20;L(c,x,y-22,x+a,y-b,'#546a56');R(c,x+a-2,y-b-2,6,4,i%2?'#8b9871':'#5f7b64')}}
function railing(c,x,y,X,Z){const n=Math.max(1,Math.round(Math.abs(X-x)/27));for(let i=0;i<=n;i++){let a=mix(x,X,i/n),b=mix(y,Z,i/n);R(c,a-2,b-44,4,44,'#62545f');R(c,a-2,b-44,1,44,'#dab8a1')}L(c,x,y-46,X,Z-46,'#493e4c',6);L(c,x,y-47,X,Z-47,'#ecd0b2',2);L(c,x,y-22,X,Z-22,'#84717a',2)}
function stairSegment(c,x,y,X,Z){railing(c,x+10,y-8,X+10,Z-8);P(c,[[x,y],[X,Z],[X,Z+18],[x,y+18]],'#675765');let n=Math.max(1,Math.round(Math.abs(X-x)*15/200));for(let j=0;j<n;j++){let a=mix(x,X,j/n),b=mix(x,X,(j+1)/n),v=mix(y,Z,j/n);let left=Math.min(a,b),right=Math.max(a,b);P(c,[[left,v],[left+13,v-7],[right+13,v-7],[right,v]],'#c9b5a2');R(c,left,v,right-left+1,11,'#8d7e80');R(c,left,v,right-left+1,2,'#f0caa2')}L(c,x,y+18,X,Z+18,'#4d424f',3)}
const blocked=f=>f%2===0?'west':'east';
// Damage is cut into the stair flight itself. Neither the rail nor the
// concrete stringer spans the void. Use the same concrete palette and tread art.
function damagedFlight(c,x,y,X,Z,scorched=false){
 const a=.24,b=.76,ax=mix(x,X,a),ay=mix(y,Z,a),bx=mix(x,X,b),by=mix(y,Z,b),dir=Math.sign(X-x);
 stairSegment(c,x,y,ax,ay);stairSegment(c,bx,by,X,Z);
 for(const [px,py,d] of [[ax,ay,dir],[bx,by,-dir]]){
  P(c,[[px,py],[px+d*9,py+2],[px+d*3,py+7],[px+d*11,py+12],[px,py+18],[px-d*5,py+13]],scorched?'#544b50':'#80737b');
  L(c,px,py+4,px+d*7,py+8,'#c3b1a1',1);
  L(c,px,py+12,px+d*14,py+17,'#54444a',2);
  L(c,px,py+15,px+d*10,py+20,'#8f7b70',1);
  if(scorched)for(let j=0;j<9;j++)R(c,px-d*(j*2),py+j%4,2,3,'#38323c');
 }
 // Broken stairwell shadow is architectural, not floating debris or flame.
}
function barrier(c,x,y){R(c,x-21,y-45,42,45,'#5b565c');R(c,x-22,y-45,44,5,'#cbb4a1');for(let i=0;i<4;i++)P(c,[[x-21+i*11,y-40],[x-14+i*11,y-40],[x-21+i*11,y-29],[x-21+i*11,y-35]],'#e3b66a');R(c,x-17,y-30,34,20,'#713e49');T(c,'통행금지',x-15,y-17,'#ffdbad',8)}
// Each level is an architectural cross-section. Only the inset exterior windows contain skyline art.
const layers=[];
function hdContext(canvas,w,h){canvas.width=Math.round(w*ENV_SCALE);canvas.height=Math.round(h*ENV_SCALE);const ctx=canvas.getContext('2d');ctx.setTransform(ENV_SCALE,0,0,ENV_SCALE,0,0);return ctx}
function makeFloor(f,breached=false){
 let back=document.createElement('canvas'),mid=document.createElement('canvas'),front=document.createElement('canvas');
 const b=hdContext(back,WIDTH,RH+36),m=hdContext(mid,WIDTH,RH+36),a=hdContext(front,WIDTH,RH+36),y=RH;
 if(f===5){R(b,0,0,WIDTH,y,'#00000000');for(let i=0;i<WIDTH;i+=32){R(b,i,y-76,2,76,'#8b7c87');L(b,i,y-70,i+32,y-42,'#8b7c8760');L(b,i,y-42,i+32,y-14,'#8b7c8760')}L(b,0,y-76,WIDTH,y-76,'#e0bca3',3);R(b,260,y-112,140,112,'#9b8e8b');R(b,253,y-117,155,7,'#d8b4a0');door(b,298,y-130,64,'옥상 출입구',true);for(let x of [615,880,1135]){R(b,x,y-38,64,38,'#7f7e85');R(b,x-3,y-42,70,6,'#b8ada6');for(let j=0;j<8;j++)R(b,x+5+j*7,y-31,3,24,'#575761')}slab(m,0,y,WIDTH);R(m,1480,y-3,260,3,'#e7c8a0');T(m,'H',1595,y-7,'#e7c8a0',20);return {back,mid,front}}
 // Structural shell with opaque interior walls; each room is a distinct cutaway.
 R(b,0,0,WIDTH,y,'#b4a294');R(b,0,0,WIDTH,20,'#655461');R(b,0,20,WIDTH,6,'#ddc0a8');
 const wall=['#d5c6ad','#d4c4ae','#c4c9be','#d3baa2','#c5bdad'][f];
 const lower=['#8b9a90','#91a59b','#8f9d9b','#ae9b85','#8a9b95'][f];
 R(b,0,26,WIDTH,y-26,grad(b,0,26,0,y,[[0,'#95828a'],[.18,wall],[.8,wall],[1,'#b19b93']]));
 R(b,0,y-63,WIDTH,63,lower);R(b,0,y-65,WIDTH,3,'#e2ceaf');R(b,0,y-6,WIDTH,6,'#6d6467');
 for(let i=0;i<WIDTH;i+=120){L(b,i,26,i,y-65,'#8c797b30');}texture(b,0,26,WIDTH,y-32,100+f,2300);
 // Finer painted-plaster texture and existing wall trim, behind furniture.
 for(let i=0;i<1600;i++){const xx=rand(i*3+f*317)*WIDTH,yy=27+rand(i*3+1+f*317)*(y-33);b.fillStyle=i%3?'#6c5b6412':'#fff0d61f';b.fillRect(xx,yy,.65,.65)}
 b.fillStyle='#fff3d54d';b.fillRect(0,y-65,WIDTH,.7);
 b.fillStyle='#4b555533';b.fillRect(0,y-62,WIDTH,.7);
 // A rear window is physically located in each stairwell exterior wall, not behind the rooms.
 for(const x of [35,1475]){R(b,x,27,290,y-33,'#b1a399');windowExterior(b,x+22,42,241,145,f+x);R(b,x+5,y-36,280,31,'#87918d');T(b,String(f+1).padStart(2,'0')+'F',x+17,39,'#5c5060',17);lamp(b,x+85,28,120)}
 const pillar=x=>{R(b,x,25,18,y-25,'#8c7a7e');R(b,x,25,3,y-25,'#dbb9a0');R(b,x+15,25,3,y-25,'#695966')};
 pillar(370);pillar(1412);
 for(let x=422;x<1380;x+=210)lamp(b,x,30,105);
 const roomStart=396, roomEnd=1407;
 if(f===0){
  sign(b,'현관 · 행정실',465,51,112);shoe(b,426,y-72,8);trophy(b,660,y-111);door(b,800,y-130,84,'행정실',true);notice(b,935,96,78);windowExterior(b,1115,58,215,117,25);plant(b,1347,y);table(m,732,y,70,30);R(m,729,y-32,76,4,'#af9786');
  // main glass entrance, cutaway to outside only at the actual doorway.
  frame(b,1025,75,78,169);b.clearRect(1025,75,78,169);R(b,1025,75,78,169,'#e0cfb90b');if(!breached){L(b,1064,75,1064,y,'#74606c',4);R(b,1053,y-66,5,14,'#e3c2a2');R(b,1070,y-66,5,14,'#e3c2a2')}else{P(b,[[1027,76],[1040,76],[1030,116],[1034,154],[1027,174]],'#a9c6cfaa');P(b,[[1101,77],[1090,77],[1099,126],[1092,142],[1101,166]],'#a9c6cf99');P(m,[[1029,y-5],[1089,y-27],[1105,y-17],[1045,y-2]],'#6e8797');L(m,1030,y-5,1090,y-26,'#c2d7dd',3);for(let i=0;i<30;i++){const xx=1003+rand(i+55)*142,yy=y-2-rand(i+200)*12;P(m,[[xx,yy],[xx+4+rand(i)*8,yy-4],[xx+9,yy]],i%2?'#8db5c3aa':'#d4e4e999')}}
 }else if(f===1){
  // Left classroom, central doorway, right classroom corridor; glass only shows the adjacent room.
  R(b,400,43,448,194,'#d4c6ad');R(b,400,43,448,5,'#b3957e');R(b,432,64,178,70,'#4b7161');R(b,429,61,184,5,'#9a7e66');R(b,429,134,184,5,'#b39475');T(b,invasion?'기말고사 종료':'중간고사 D-7',449,88,'#f0e0bc',16);T(b,'English · am / is / are',446,108,'#e5dbbc',10);
  windowExterior(b,635,53,181,87,48);door(b,850,y-130,88,'1학년 2반',true);notice(b,968,81,74);if(!invasion)classroomWindow(b,1067,69,106,83);door(b,1222,y-130,86,'1학년 3반',false);R(b,1357,y-108,42,108,'#8f968a');sign(b,'청소 도구',1356,y-124,47);
  for(let i=0;i<3;i++){table(m,468+i*108,y,59,43);chair(m,445+i*108,y)}table(m,771,y,60,45);
 }else if(f===2){
  sign(b,'과학실',410,44,70);if(invasion){windowExterior(b,433,60,70,103,67);R(b,779,62,176,53,'#517165');T(b,'SCIENCE LAB',791,82,'#e5d7bf',12);for(let i=0;i<5;i++)R(b,789+i*26,94,10,16,'#a0b6aa')}else{windowExterior(b,453,60,201,103,67);R(b,683,69,152,70,'#517165');R(b,682,139,156,4,'#b99c7e');T(b,'SCIENCE LAB',695,88,'#e5d7bf',12);for(let i=0;i<6;i++){R(b,702+i*18,112,12,17,'#a0b6aa');R(b,706+i*18,107,4,6,'#7e938c')}}
  R(b,853,y-92,114,92,'#7e9189');for(let i=0;i<3;i++){R(b,856+i*37,y-89,33,86,'#aab4a6');R(b,880+i*37,y-47,3,9,'#636964')}
  door(b,1017,y-130,86,'영어실',true);if(invasion){classroomWindow(b,1152,68,105,87);table(m,780,y,65,48,1);R(m,793,y-58,22,8,'#71978e');}else{classroomWindow(b,1152,68,132,87);notice(b,1310,86,70);table(a,500,y,131,56,1);table(m,713,y,105,48,1);R(m,725,y-58,28,8,'#71978e');R(m,730,y-68,3,10,'#657b77');L(m,732,y-68,743,y-68,'#bbc3b4',2);}
 }else if(f===3){
  sign(b,'도서관 · LIBRARY',430,44,122);door(b,400,y-130,79,'입구',true);shelf(b,495,y,112,146);shelf(b,620,y,105,146);windowExterior(b,775,48,invasion?61:228,127,80);shelf(b,1050,y,115,139);if(!invasion)shelf(b,1182,y,105,139);plant(b,1370,y);notice(b,1300,65,72);
  if(!invasion){table(m,820,y,130,47,2);table(m,1200,y,104,42,2);chair(m,794,y);}table(m,990,y,120,47,2);chair(m,963,y);table(m,528,y,100,45,2);
 }else{
  door(b,434,y-130,94,'자료실',false);notice(b,565,83,90);windowExterior(b,698,61,190,105,132);R(b,923,y-95,56,95,'#a6a098');R(b,928,y-91,46,88,'#b4aca0');R(b,962,y-53,4,11,'#635e60');sign(b,'기자재',919,y-111,64);door(b,1030,y-130,92,'교무실',false);classroomWindow(b,1185,71,122,88);sign(b,'옥상 →',1325,61,76);plant(b,1368,y);
 }
 // Permanent door frames are baked into the architectural back layer.
 if(invasion)for(const p of Object.values(PORTALS))if(p.f===f)door(b,p.x,y-130,p.w,p.label,false);
 // Continuous structural slab only; no raised strip across furniture or doorways.
 slab(m,0,y,WIDTH);
 // Stairwell landings; rear rails only by default. At the stair opening a short near rail is separate.
 for(const s of ['west','east']){let x=s==='west'?WSTAIR:ESTAIR,outer=s==='west'?145:1655;
  railing(m,Math.min(x,outer),y,Math.max(x,outer),y);
  if(!invasion&&blocked(f)===s){barrier(m,x,y);sign(b,'폐쇄',x-27,55,54)}
  else sign(b,s==='west'?'서쪽 계단 ↑':'동쪽 계단 ↑',x-47,55,94);
  // limited front rails on the extreme exterior side, never across main character path
  let e=s==='west'?36:1695;railing(a,e,y,e+65,y);
 }
 return {back,mid,front}
}
for(let i=0;i<6;i++)layers.push(makeFloor(i));
// One world-space exterior, rendered behind all architectural layers.
// Clear glass panes reveal the same skyline; no per-window sun or miniature scene.
const EXTERIOR={x:-500,y:-2100,w:2800,h:2420};
const exteriorCanvas=document.createElement('canvas');exteriorCanvas.width=EXTERIOR.w;exteriorCanvas.height=EXTERIOR.h;
(function buildExterior(){
 const c=exteriorCanvas.getContext('2d'),W=EXTERIOR.w,H=EXTERIOR.h;
 c.translate(-EXTERIOR.x,-EXTERIOR.y);
 const left=EXTERIOR.x,top=EXTERIOR.y,right=left+W,bottom=top+H,ground=0;
 R(c,left,top,W,H,grad(c,0,top,0,ground,invasion?[[0,"#10192f"],[.44,"#253044"],[.75,"#3c465a"],[1,"#66505a"]]:[[0,"#625d86"],[0.44,"#8880a5"],[0.64,"#c49aac"],[0.83,"#efb18d"],[1,"#f9d5a0"]]));
 if(!invasion){const sx=1560,sy=-1300;const glow=c.createRadialGradient(sx,sy,5,sx,sy,118);glow.addColorStop(0,'#ffe9b870');glow.addColorStop(1,'#ffe3b000');R(c,sx-118,sy-118,236,236,glow);c.fillStyle='#ffe7b3';c.beginPath();c.arc(sx,sy,29,0,Math.PI*2);c.fill();}
 for(let i=0;i<60;i++){const x=left+rand(i+91)*W,y=top+280+rand(i+187)*1180;R(c,x,y,28+rand(i+21)*113,2+i%3,'#ffd3bc40')}
 // The distant ridge and buildings have a common horizon and ground plane.
 const ridge=[[left,bottom],[left,ground-420]];for(let i=0;i<25;i++){const x=left+i*W/24;ridge.push([x,ground-390-rand(i+700)*260])}ridge.push([right,bottom]);P(c,ridge,'#88768e');
 const heights=[180,310,430];
 for(let layer=0;layer<3;layer++){
  let x=left-40,i=0;while(x<right){const w=60+rand(i*17+layer*97)*104,h=heights[layer]*(.55+rand(i*37+layer*11)*.55),y=ground-h;
   const col=["#b19aab","#9b889c","#877e93"][layer];
   R(c,x,y,w,Math.max(h,bottom-y),col);R(c,x,y,Math.max(5,w*.08),bottom-y,'#f5c8b23b');R(c,x,y,w,4,'#e6c9ba88');
   if(i%4===0){R(c,x+w*.35,y-12,w*.3,12,col);R(c,x+w*.48,y-25,2,14,'#938494')}
   for(let row=y+12;row<ground-10;row+=18)for(let xx=x+12;xx<x+w-9;xx+=15){R(c,xx,row,7,10,rand(i*73+xx+row)>.89?'#ffdcaa':'#665d7a77');R(c,xx,row,7,1,'#e8c5b050')}
   x+=w+24+rand(i+layer*23)*43;i++;
  }
 }
 R(c,left,ground,W,bottom-ground,invasion?'#424b49':'#817b87');
 if(invasion){R(c,left,top,W,ground-top,'#111c3270');}
})();


// Exact original renderer, parameterized by context and world-space viewport.
const brokenLobby=invasion?makeFloor(0,true):null;
function drawExterior(c,camX,camY,VW,VH){R(c,0,0,VW,VH,invasion?'#182338':'#8880a5');c.drawImage(exteriorCanvas,EXTERIOR.x-camX,EXTERIOR.y-camY,EXTERIOR.w,EXTERIOR.h)}
function floorLayer(f,state){return invasion&&f===0&&state.breached?brokenLobby:layers[f]}
function drawBuilding(c,camX,camY,VW,VH,state={}){
 drawExterior(c,camX,camY,VW,VH);c.save();c.translate(-Math.round(camX),-Math.round(camY));
 for(let f=0;f<6;f++){let y=Y(f),a=floorLayer(f,state);if(y-camY< -45||y-RH-camY>VH+35)continue;c.drawImage(a.back,0,y-RH,WIDTH,RH+36)}
 for(let f=0;f<5;f++){let y=Y(f);if(y-camY< -30||Y(f+1)-camY>VH+30)continue;for(const s of ['west','east']){let x=s==='west'?WSTAIR:ESTAIR,o=s==='west'?145:1655;let h=y-RH/2;const damage=invasion&&state.damagedStairs?.[f]===s;if(damage){damagedFlight(c,x,y,o,h,f%2===1);slab(c,Math.min(o,o-35),h,70);stairSegment(c,o,h,x,Y(f+1));}else{stairSegment(c,x,y,o,h);slab(c,Math.min(o,o-35),h,70);stairSegment(c,o,h,x,Y(f+1));}}}
 for(let f=0;f<6;f++){let y=Y(f),a=floorLayer(f,state);if(y-camY< -45||y-RH-camY>VH+35)continue;c.drawImage(a.mid,0,y-RH,WIDTH,RH+36)}
 if(invasion&&state.openPortal&&PORTALS[state.openPortal]){const p=PORTALS[state.openPortal];door(c,p.x,Y(p.f)-130,p.w,p.label,true)}
 c.restore();
}
function foreground(c,camX,camY,VW,VH,state={}){c.save();c.translate(-Math.round(camX),-Math.round(camY));for(let f=0;f<6;f++){let y=Y(f),a=floorLayer(f,state);if(y-camY< -45||y-RH-camY>VH+35)continue;c.drawImage(a.front,0,y-RH,WIDTH,RH+36)}c.restore()}
function emergencyLight(c,camX,camY,VW,VH,{time=0,reduced=false,lightingPass='all'}={}){
 if(!invasion)return;
 c.save();c.translate(-camX,-camY);
 for(let f=0;f<5;f++){const y=Y(f);if(y-camY< -45||y-RH-camY>VH+35)continue;
 c.save();c.beginPath();c.rect(0,y-RH,WIDTH,RH);c.clip();
 if(lightingPass!=='fixtures')R(c,0,y-RH,WIDTH,RH,'rgba(15,22,38,.46)');
 if(lightingPass==='tint'){c.restore();continue;}
 const pulse=reduced?.64:.60+.13*Math.sin(time*2.4+f*.8);
 for(const x of [275,810,1324,1576]){
 const yy=y-RH+31,glow=c.createRadialGradient(x,yy,3,x,yy,94);
 glow.addColorStop(0,'rgba(255,65,65,'+(.34*pulse)+')');glow.addColorStop(1,'rgba(255,45,45,0)');
 R(c,x-94,yy-94,188,188,glow);R(c,x-7,yy-4,14,9,'#452c38');R(c,x-5,yy-2,10,5,'#e95757');
 }
 for(const x of [WSTAIR,ESTAIR]){R(c,x-23,y-RH+76,46,15,'#163d35');R(c,x-21,y-RH+78,42,11,'#80cfa1');T(c,'비상구',x-13,y-RH+87,'#173b31',9)}
 c.restore();
 }
 c.restore();
}
return Object.freeze({WIDTH,RH,Y,WSTAIR,ESTAIR,PORTALS,R,L,P,T,grad,rand,texture,frame,scenery,windowExterior,classroomWindow,sign,notice,door,lamp,slab,table,chair,shoe,shelf,trophy,plant,railing,stairSegment,blocked,barrier,layers,hdContext,makeFloor,EXTERIOR,exteriorCanvas,drawExterior,drawBuilding,foreground,emergencyLight});

}
g.ExamTrapSchoolMap=Object.freeze({create,WIDTH,RH,WSTAIR,ESTAIR,Y});
})(window);
