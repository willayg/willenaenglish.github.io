// Subway Mayhem — editor-only continuous world. No student session or reward code.
window.createSubwayLab=async function(){
const cv=document.createElement('canvas'),g=cv.getContext('2d'),WIDTH=6260;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),rand=n=>{const v=Math.sin(n*127.1+13.7)*43758.5453;return v-Math.floor(v)};
const stops=[[100,0],[465,80],[820,220],[1170,220],[1500,220],[1860,220],[2210,220],[2580,220],[2950,430],[3310,430],[3650,430],[4070,430],[4470,430],[4900,430],[5370,430],[6050,0]];
const titles=['Leap into the station','Surf down the escalator','Vault the ticket queue','Somersault through the ticket gates','Catch the banana milk','Slide under the delivery trolley','Ride the cleaning machine','Sprint to the transfer stairs','Wall-run down to the platform','Dodge the rushing commuters','Dive through the train doors','Swing between overhead handles','Flip over the suitcase','Run along the seat backs','Exit the train and race into daylight'];
const kinds=['stairs','escalator','queue','gates','milk','trolley','cleaner','corridor','transfer','crowd','doors','handles','suitcase','seats','exit'];
const times=[1650,2300,1700,1650,2050,1650,2200,1450,2300,1800,1600,2400,1700,2100,2850];
const checkpoints=stops.map(([x,y],i)=>({x,y,f:y>=400?2:y>=200?1:0,title:titles[i]||'Finish — back in daylight'}));
const routes=kinds.map((kind,i)=>({kind,title:titles[i],x:stops[i+1][0],f:checkpoints[i+1].f,grammar:'Present progressive'}));
const art={},seq={};
function load(url){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(Error('Subway sprite load failed'));im.src=url})}
function split(im,n){let a=[];for(let y=0;y<im.height/n;y++)for(let x=0;x<im.width/n;x++){let c=document.createElement('canvas');c.width=c.height=n;let k=c.getContext('2d');k.imageSmoothingEnabled=false;k.drawImage(im,x*n,y*n,n,n,0,0,n,n);a.push(c)}return a}
const [yi,fi,gi,jb]=await Promise.all([load(window.EXAM_YERIN_PASS1.url),load(window.EXAM_YERIN_FLIPS.url),load(window.EXAM_YERIN_GESTURE_BAG.url),window.EXAM_JIHOON_REFRESH.load()]);
art.girl=split(yi,96).map(c=>window.EXAM_SPRITE_POLISH.clean(c));
art.girlBag=window.EXAM_YERIN_BACKPACK.build({girl:art.girl,yerinFlips:[],girlActions:[]}).girlBag;
art.gestureBag=split(gi,96);art.boy=jb;art.boyBag=window.EXAM_JIHOON_REFRESH.bagFrames(jb);
const old=split(fi,48),orig=split(await load(window.YERIN_ATLAS),48);
const matched=window.EXAM_YERIN_ACTION_ART.matchFlips(orig,art.girl,old,art.girlBag);art.flipBag=matched.bags;
seq.girlBag={idle:[4],run:[0,1,2,3],jump:[5,6,7,8],slide:[5,10,10,8],rail:[5,9,9,8],hit:[4,7,10,8]};
seq.gestureBag={run:[8,9,10,11,12,13,14,15],eat:[0,1,2,3,4,5,6,7]};
seq.flipBag={flip:[0,1,2,3,4,5,6,7],roll:[16,17,18,19,20,21,22,23]};
seq.boyBag=window.EXAM_JIHOON_REFRESH.animations;
const R=(c,x,y,w,h,k)=>{if(w<=0||h<=0)return;c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const L=(c,x,y,X,Y,k,w=1)=>{c.strokeStyle=k;c.lineWidth=w;c.lineCap='square';c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(X),Math.round(Y));c.stroke()};
const P=(c,a,k)=>{c.fillStyle=k;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()};
const E=(c,x,y,rx,ry,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
const T=(c,t,x,y,k='#f1e1c4',s=12)=>{c.fillStyle=k;c.font='bold '+s+'px system-ui,sans-serif';c.fillText(t,x,y)};
function grad(c,x,y,w,h,a,b){let q=c.createLinearGradient(x,y,x,y+h);q.addColorStop(0,a);q.addColorStop(1,b);R(c,x,y,w,h,q)}
function rect(c,x,y,w,h,k,e='#484653'){R(c,x,y,w,h,e);R(c,x+2,y+2,w-4,h-4,k)}
function grain(c,x,y,w,h,seed,d=100){for(let i=0;i<Math.min(1000,w*h/d);i++){const X=x+rand(seed+i*17)*w,Y=y+rand(seed+i*29+7)*h;R(c,X,Y,i%5===0?2:1,1,i%3===0?'#fff2cb28':'#302b4320')}}
function sign(c,x,y,w,label,col='#365a86',sub=''){rect(c,x,y,w,sub?42:28,col,'#575566');R(c,x+3,y+3,w-6,1,'#eef0d28c');T(c,label,x+9,y+20,'#fff2d8',16);if(sub)T(c,sub,x+9,y+35,'#c7d9db',10)}
function tile(c,x,y,w,h,k='#b1b6b5',sx=35,sy=23){R(c,x,y,w,h,k);for(let Y=y;Y<y+h;Y+=sy){R(c,x,Y,w,1,'#686d804e');R(c,x,Y+1,w,1,'#f6ead74a')}for(let X=x;X<x+w;X+=sx)R(c,X,y,1,h,'#696e8050');grain(c,x,y,w,h,x,290)}
function windowBox(c,x,y,w,h){rect(c,x,y,w,h,'#414f69','#646273');grad(c,x+3,y+3,w-6,h-6,'#a6bdc6','#536777');P(c,[[x+3,y+3],[x+w*.55,y+3],[x+3,y+h*.7]],'#e7f0e65e');R(c,x+w/2,y+1,2,h-2,'#9a9a9c');R(c,x,y+h-3,w,3,'#d0c1ad')}
function tower(c,x,y,w,h,seed){rect(c,x,y-h,w,h,'#c8b4ab','#9d8992');R(c,x+w*.67,y-h+3,w*.3,h-4,'#ae9ba4');R(c,x-3,y-h-5,w+6,6,'#a68c8f');for(let yy=y-h+12;yy<y-10;yy+=24)for(let xx=x+7;xx<x+w-16;xx+=25)windowBox(c,xx,yy,19,15);grain(c,x,y-h,w,h,seed,220)}
function tree(c,x,y,h){R(c,x-5,y-h*.64,10,h*.64,'#7a5747');for(let i=0;i<18;i++){let a=rand(x+i*3),b=rand(x+i*7);E(c,x+(a-.5)*h*.62,y-h*(.59+b*.37),h*.18,h*.13,['#467561','#6c9871','#9baa78','#557b62'][i%4])}}
function stairs(c,x,y,w,dy,escalator=false){const n=16;P(c,[[x,y],[x+w,y+dy],[x+w,y+dy+65],[x,y+65]],'#626575');for(let i=0;i<n;i++){let X=x+i*w/n,Y=y+i*dy/n;R(c,X,Y,w/n+1,Math.abs(dy/n)+4,'#a7a49c');R(c,X,Y,w/n+1,3,'#c8c5b6');R(c,X,Y+3,w/n+1,2,'#696b74')}L(c,x,y-85,x+w,y+dy-85,'#484d5e',9);L(c,x,y-85,x+w,y+dy-85,'#b9c5c2',4);for(let i=0;i<=n;i+=3)L(c,x+i*w/n,y+i*dy/n,x+i*w/n,y+i*dy/n-85,'#7d9397',3);if(escalator){L(c,x,y-9,x+w,y+dy-9,'#d5b97c',3);L(c,x,y+11,x+w,y+dy+11,'#414651',6)}}
function station(c,x,y,w,label){tile(c,x,y-220,w,220,'#bfc5bf');grad(c,x,y-220,w,48,'#535868','#8c9196');R(c,x,y-173,w,5,'#e5debf');R(c,x,y-149,w,6,'#6f9892');R(c,x,y-143,w,2,'#d2c4ab');for(let i=x+48;i<x+w;i+=195){rect(c,i,y-220,19,220,'#919c9b','#666f79');R(c,i+3,y-216,4,212,'#c9d0c6');R(c,i-3,y-9,25,9,'#686f79');R(c,i+40,y-201,112,6,'#f8edc3');R(c,i+37,y-206,118,4,'#737b82')}tile(c,x,y,w,62,'#96999a',44,16);R(c,x,y,w,3,'#e1ceaa');if(label)sign(c,x+56,y-190,Math.min(w-70,260),label,'#375e78')}
function kiosk(c,x,y,w=56){rect(c,x,y-101,w,101,'#61717a','#444a59');rect(c,x+6,y-94,w-12,40,'#283e59');grad(c,x+9,y-91,w-18,32,'#9dc6c5','#537c91');T(c,'교통카드',x+9,y-72,'#20394c',10);R(c,x+9,y-49,w-18,6,'#b9c9c1');R(c,x+12,y-34,w-24,3,'#283a4a');R(c,x+12,y-17,w-24,8,'#343d4b');R(c,x+4,y-4,w-8,4,'#b1bbb1')}
function gate(c,x,y,open=0){P(c,[[x,y-67],[x+10,y-78],[x+55,y-78],[x+45,y-67]],'#d7ddcf');rect(c,x,y-67,45,67,'#9aadb0');R(c,x+5,y-64,8,57,'#c0cdca');R(c,x+35,y-64,6,61,'#677c88');R(c,x+8,y-71,18,4,'#263e48');R(c,x+11,y-70,8,2,open?'#87c992':'#da927d');L(c,x+45,y-45,x+45+24*(1-open),y-45-18*open,'#ab7c71',5)}
function advert(c,x,y,w,h,label){rect(c,x,y,w,h,'#d8c3a1','#6a6673');grad(c,x+4,y+4,w-8,h-8,'#e8d8b9','#a5b6b1');E(c,x+w*.72,y+h*.5,h*.24,h*.28,'#d48b72');T(c,label,x+9,y+25,'#43566f',13);for(let i=0;i<3;i++)R(c,x+9,y+34+i*5,w*.4,2,'#8b9599')}
function shelf(c,x,y,w,h){rect(c,x,y-h,w,h,'#667782');for(let j=0;j<4;j++){let yy=y-8-j*(h-9)/4;R(c,x+3,yy,w-6,3,'#b9bfb0');for(let i=0;i<Math.floor((w-8)/11);i++){let xx=x+5+i*11,hh=9+rand(x+i+j*23)*12;R(c,xx,yy-hh,8,hh,['#cc9c71','#99b7ab','#d2b98b','#a0818d','#b8a9bd'][(i+j)%5]);R(c,xx+1,yy-hh+1,5,3,'#e9dfc8')}}}
function store(c,x,y){rect(c,x,y-172,300,172,'#566679','#54545e');sign(c,x+3,y-170,294,'24시 편의점  ·  OPEN','#547c76');R(c,x+5,y-136,290,5,'#e1b966');shelf(c,x+12,y-5,85,122);shelf(c,x+105,y-5,80,122);rect(c,x+192,y-125,99,125,'#acc4c6');for(let i=0;i<3;i++)windowBox(c,x+195+i*31,y-121,28,113);R(c,x+12,y-49,72,49,'#a7927b');R(c,x+8,y-54,80,6,'#d2c2a7');R(c,x+46,y-70,29,15,'#505365')}
function wheel(c,x,y,r=8){E(c,x,y,r,r,'#343742');E(c,x,y,r-3,r-3,'#a5aaa9')}
function trolley(c,x,y){for(let a of [0,79])wheel(c,x+a,y-7);R(c,x-8,y-17,98,8,'#768289');L(c,x+88,y-15,x+88,y-85,'#62717c',4);L(c,x+70,y-85,x+88,y-85,'#c2cbc2',4);for(let j=0;j<2;j++){rect(c,x+j*39,y-56,39,36,'#c09a71','#806756');R(c,x+j*39+17,y-54,6,32,'#e0c19a');R(c,x+j*39+6,y-46,12,7,'#e0cfad')}}
function cleaner(c,x,y){for(let a of [-27,28])wheel(c,x+a,y-11,12);rect(c,x-43,y-41,87,31,'#c49d62');R(c,x-43,y-19,87,6,'#5c6472');rect(c,x-28,y-63,38,24,'#657583');R(c,x-23,y-67,30,6,'#343f4c');L(c,x+18,y-40,x+27,y-83,'#444a58',5);R(c,x+18,y-84,22,5,'#5e666b');R(c,x+38,y-35,6,9,'#f0d79b');R(c,x-37,y-2,30,3,'#a9b0a9')}
function train(c,x,y,w,t,doorOpen=1){rect(c,x,y-215,w,215,'#aebdc0','#596575');grad(c,x+4,y-211,w-8,18,'#e1dfd0','#98a9ae');R(c,x+4,y-190,w-8,7,'#628e92');R(c,x+4,y-24,w-8,8,'#5e8b85');R(c,x+4,y-15,w-8,8,'#7c8991');for(let X=x+22;X<x+w-30;X+=205){rect(c,X,y-174,131,87,'#35495d');grad(c,X+4,y-170,123,79,'#293a55','#566878');for(let i=0;i<4;i++){let q=((i*44-t*110)%160+160)%160;if(q<114)R(c,X+5+q,y-154,7,3,'#d6c9a1')}rect(c,X+139,y-177,43,153,'#a2b2b5');R(c,X+158,y-176,2,150,'#637783');windowBox(c,X+144,y-170,12,67);windowBox(c,X+163,y-170,12,67)}}
function carriage(c,x,y,w,t){tile(c,x,y-204,w,204,'#c7cec4',55,32);grad(c,x,y-210,w,38,'#777f89','#b7bfb9');R(c,x,y-175,w,4,'#b1c5b6');for(let X=x+18;X<x+w-80;X+=182){rect(c,X,y-159,113,75,'#536574','#657782');grad(c,X+3,y-156,107,69,'#293a55','#425568');for(let j=0;j<6;j++){let xx=((j*29-t*170)%146+146)%146;if(xx<104){R(c,X+4+xx,y-147,3,2,'#edca95');R(c,X+4+xx,y-130,5,1,'#728894')}}R(c,X+4,y-87,105,3,'#d7d7c6');rect(c,X,y-66,118,28,'#73978d','#526f72');R(c,X+3,y-64,112,4,'#a8c1a9');rect(c,X,y-39,118,16,'#8aada2','#526f72');R(c,X+2,y-22,5,22,'#a3b1ae');R(c,X+110,y-22,5,22,'#a3b1ae');rect(c,X+126,y-176,45,176,'#a0adae','#69777d');R(c,X+147,y-173,2,170,'#65777e');windowBox(c,X+132,y-166,13,60);windowBox(c,X+152,y-166,13,60);L(c,X+121,y-180,X+121,y,'#87979b',4);L(c,X+120,y-180,X+120,y,'#d7d9cb',1);R(c,X+8,y-191,92,4,'#f7edcf')}R(c,x,y,w,4,'#68747b');tile(c,x,y+4,w,41,'#8f9696',35,15);L(c,x+8,y-179,x+w-8,y-179,'#8a9698',4)}
function handle(c,x,y,angle){let a=x+Math.sin(angle)*17,b=y+Math.cos(angle)*17;L(c,x,y,a,b,'#828a8a',2);P(c,[[a-6,b],[a+6,b],[a+9,b+12],[a-9,b+12]],'#e8c274');P(c,[[a-4,b+3],[a+4,b+3],[a+5,b+8],[a-5,b+8]],'#7a827e')}
function suit(c,x,y){wheel(c,x+4,y-4,5);wheel(c,x+34,y-4,5);rect(c,x,y-55,38,50,'#7d768c');R(c,x+7,y-51,3,40,'#aaa0ae');R(c,x+28,y-51,3,40,'#aaa0ae');L(c,x+12,y-55,x+12,y-77,'#8f999d',3);L(c,x+27,y-55,x+27,y-77,'#8f999d',3);R(c,x+9,y-78,21,4,'#50535e')}
const specs=[
['attendant','#456483','#7897ae','#414657','cap'],['businessman','#4e536a','#8490a1','#4a495b','hair'],['grandma','#9d7189','#c29ca8','#676373','perm'],['cleaner','#678b8b','#a1b5ae','#576776','cap'],['clerk','#64877b','#a0b7a4','#595761','hair'],['commuter','#ad806e','#d3ab8b','#4c5264','hair']];
function npc(spec,frame){const [id,coat,light,pants,head]=spec,c=document.createElement('canvas');c.width=c.height=96;const a=c.getContext('2d');const ink='#39313f',skin='#c58f77',hi='#e9b99b',wave=Math.sin(frame*Math.PI/2),run=frame>=4,lean=run?5:0,leg=run?Math.sin((frame-4)*Math.PI/2)*11:0;
 const limb=(x,y,X,Y,w,k)=>{L(a,x,y,X,Y,ink,w+3);L(a,x,y,X,Y,k,w);L(a,x-1,y-1,X-1,Y-1,light,1)};
 limb(40,62,37-leg,80,10,pants);limb(51,62,53+leg,80,10,pants);P(a,[[32-leg,77],[41-leg,77],[45-leg,84],[30-leg,86]],ink);P(a,[[48+leg,77],[57+leg,77],[63+leg,84],[47+leg,86]],ink);
 limb(36+lean,37,28,49+wave*5,9,coat);limb(28,49+wave*5,32,59,7,coat);
 P(a,[[38+lean,32],[51+lean,33],[60+lean,45],[55,66],[35,66],[30,45]],ink);P(a,[[39+lean,34],[50+lean,35],[57+lean,45],[53,64],[37,64],[33,45]],coat);R(a,37+lean,38,4,23,light);R(a,47+lean,36,2,27,'#c7c4b8');if(id==='businessman'){P(a,[[44,35],[50,35],[48,49],[45,55],[44,49]],'#9b655e');R(a,53,46,5,3,'#b5aca4')}if(id==='clerk')R(a,53,44,7,4,'#d9c7a0');
 E(a,46+lean,24,13,14,ink);E(a,48+lean,25,10,12,skin);P(a,[[46+lean,15],[53+lean,17],[58+lean,24],[55+lean,30],[47+lean,34],[46+lean,24]],hi);R(a,53+lean,23,4,2,ink);R(a,56+lean,28,3,1,'#9e665f');
 if(head==='cap'){P(a,[[33+lean,18],[35+lean,10],[47+lean,8],[57+lean,12],[60+lean,18],[33+lean,21]],ink);P(a,[[36+lean,17],[37+lean,12],[47+lean,10],[55+lean,13],[57+lean,17]],coat);R(a,49+lean,18,17,3,ink);R(a,43+lean,12,5,2,'#d4bc82')}else if(head==='perm'){for(let i=0;i<8;i++)E(a,35+lean+i*2.6,14+(i%3)*3,5,5,['#8e858d','#b1a6a8','#d0c6bc'][i%3]);E(a,34+lean,25,5,7,'#a69ba0');R(a,48+lean,21,9,1,'#765d65')}else{P(a,[[33+lean,26],[33+lean,15],[40+lean,9],[53+lean,10],[59+lean,16],[52+lean,18],[45+lean,16],[39+lean,25]],'#51424b');R(a,39+lean,12,11,2,'#81676b')}
 let ex=run?63+wave*7:62,ey=run?44-wave*9:48-wave*9;limb(55+lean,40,ex,ey,9,coat);limb(ex,ey,ex+5,ey-3,7,coat);E(a,ex+7,ey-4,4,4,skin);
 if(id==='businessman'){rect(a,ex+5,ey-13,8,13,'#d2b99f');R(a,ex+4,ey-14,10,2,'#e7d7bd')}if(id==='attendant'&&frame===2){L(a,ex+5,ey-3,ex+16,ey-10,skin,3)}if(id==='commuter')rect(a,22,38,12,24,'#78616d');
 return c}
for(const spec of specs){art[spec[0]]=Array.from({length:8},(_,i)=>npc(spec,i));seq[spec[0]]={idle:[0,1,2,1],reaction:[0,2,3,1],run:[4,5,6,7]}}
function actor(c,key,x,y,t,dir=1,action='idle',size=112){let frames=art[key],ids=seq[key]?.[action]||[0];if(!frames?.length)return;const im=frames[ids[Math.floor(t*6)%ids.length]];c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*.90,size,size);c.restore()}
function surface(x){if(x<100)return 0;for(let i=0;i<stops.length-1;i++){let [a,y]=stops[i],[b,z]=stops[i+1];if(x<=b)return mix(y,z,clamp((x-a)/(b-a)))}return 0}
function pose(n,t,wrong){let [a,y]=stops[n],[b,z]=stops[Math.min(n+1,15)],u=smooth(t),x=mix(a,b,u),base=mix(y,z,u),p={x,y:base,act:'run',phase:t,rot:0,n,t,wrong};if(wrong){p.x=a+Math.sin(Math.PI*t)*30;p.y=y-Math.sin(Math.PI*t)*13;p.act='hit';return p}const arc=(h)=>Math.sin(Math.PI*t)*h;
 switch(kinds[n]){
 case 'stairs':p.y-=arc(53);p.act='flip';break;
 case 'escalator':p.y-=t<.15||t>.85?arc(24):65;p.act='rail';p.rot=.23;break;
 case 'queue':p.y-=arc(102);p.act='flip';break;
 case 'gates':p.y-=arc(87);p.act='roll';break;
 case 'milk':p.y-=arc(69);p.act=t<.25||t>.8?'run':'eat';break;
 case 'trolley':p.act='slide';p.y-=arc(2);break;
 case 'cleaner':p.y-=t<.15?arc(35):t>.82?arc(30):38;p.act='rail';break;
 case 'corridor':p.y-=arc(36);p.act='run';break;
 case 'transfer':p.y-=arc(78);p.rot=.5*Math.sin(Math.PI*t);p.act='run';break;
 case 'crowd':p.y-=arc(67);p.act='flip';break;
 case 'doors':p.y-=arc(9);p.act='roll';break;
 case 'handles':p.y-=arc(70)+25*Math.sin(Math.PI*t);p.act='jump';break;
 case 'suitcase':p.y-=arc(90);p.act='flip';break;
 case 'seats':p.y-=arc(50);p.act='run';break;
 case 'exit':p.y-=arc(42);p.act=t>.7?'flip':'run';break;
 }return p}
const feet=new WeakMap();
function foot(im){if(feet.has(im))return feet.get(im);let a=im.getContext('2d').getImageData(0,0,im.width,im.height).data,b=.94;for(let y=im.height-1;y>=0;y--){let n=0;for(let x=0;x<im.width;x++)if(a[(y*im.width+x)*4+3]>110)n++;if(n>=4){b=(y+1)/im.height;break}}feet.set(im,b);return b}
function player(c,p,character){let key=character==='boy'?'boyBag':'girlBag',act=p.act;if(character!=='boy'){if(act==='run'||act==='eat')key='gestureBag';if(act==='flip'||act==='roll')key='flipBag'}else{if(act==='flip'||act==='roll')act='jump';if(act==='eat')act='idle'}let ids=seq[key]?.[act]||seq[key]?.idle||[0];let i=act==='run'?Math.floor(Math.abs(p.x-stops[p.n][0])/14)%ids.length:Math.min(ids.length-1,Math.floor(clamp(p.phase,0,.999)*ids.length)),im=art[key][ids[i]];if(!im)return;E(c,p.x,surface(p.x)+2,16,3,'#34384455');c.save();c.translate(Math.round(p.x),Math.round(p.y));if(p.rot)c.rotate(p.rot);c.imageSmoothingEnabled=false;c.drawImage(im,-56,-112*foot(im),112,112);c.restore()}
function scene(c,p,t,actors,x0,x1){const vis=(a,w)=>a+w>x0-200&&a<x1+200;
 grad(c,0,-330,WIDTH,350,'#8eacc4','#f1c7a2');R(c,0,0,WIDTH,545,'#454958');
 if(vis(0,820)){for(let i=0;i<5;i++)tower(c,i*180-30,0,130,180+rand(i+7)*100,i);R(c,0,-8,500,12,'#b1b5b1');tile(c,0,0,470,55,'#b5aa9f');tree(c,58,0,110);sign(c,158,-147,208,'지하철  ·  2호선','#356d8a','SUBWAY  •  Exit 1');R(c,160,-102,5,102,'#697781');R(c,360,-102,5,102,'#697781');rect(c,168,-65,107,65,'#9db3b5');R(c,178,-63,91,4,'#d8ddce');for(let i=0;i<5;i++)R(c,290+i*26,-2,16,5,'#c9a35c');stairs(c,100,0,365,80);stairs(c,465,80,355,140,true)}
 if(vis(820,1760)){station(c,820,220,1760,'개찰구  ·  Tickets / Gates');for(let i=0;i<3;i++)kiosk(c,870+i*63,220);for(let i=0;i<3;i++)gate(c,1190+i*66,220,p.n===3&&p.t>.35?1:0);store(c,1510,220);advert(c,1880,43,110,93,'오늘도 힘내요');advert(c,2050,43,110,93,'서울 지하철');sign(c,2370,31,194,'환승  →  2호선','#476d69');R(c,2300,216,275,4,'#d5b171')}
 if(vis(2580,370)){stairs(c,2580,220,370,210,true);sign(c,2600,77,180,'승강장  ↓','#4d777c')}
 if(vis(2950,720)){station(c,2950,430,720,'2호선  ·  학교 방면');advert(c,3020,250,132,94,'안전하게 타세요');sign(c,3300,237,250,'이번 역  ·  학교앞','#406d77','SCHOOL  •  NEXT TRAIN');for(let x=2950;x<3670;x+=15){R(c,x,424,12,5,'#d6b65c');R(c,x+3,425,2,2,'#a88c53')}train(c,3450,430,220,t)}
 if(vis(3650,1720)){carriage(c,3650,430,1720,t);for(let x=3672;x<5360;x+=41)handle(c,x,252,.12*Math.sin(t*3+x*.07));for(let x=4055;x<5320;x+=420){R(c,x,218,13,212,'#4c5b69');R(c,x+3,226,7,196,'#8d9e9f')}sign(c,3820,230,178,'다음 역  ·  학교앞','#4b6671');suit(c,4325,430)}
 if(vis(5370,890)){station(c,5370,430,235,'나가는 곳  Exit');stairs(c,5605,430,445,-430,true);tile(c,6050,0,210,53,'#b6aa99');for(let i=0;i<2;i++)tower(c,6090+i*100,0,90,210,i+21);tree(c,6180,0,115);sign(c,6060,-130,177,'학교  →','#42766b')}
 if(vis(1820,470)){const xx=p.n===5&&!p.wrong?mix(1945,1990,p.t):1945;trolley(c,xx,220)}
 if(vis(2210,380)){let xx=p.n===6&&!p.wrong&&p.t>.14?Math.min(p.x,2505):2270;cleaner(c,xx,220);if(actors)actor(c,'cleaner',xx-13,181,t,1,'idle',95)}
 if(actors){const people=[['businessman',1015,220],['grandma',1080,220],['attendant',1410,220],['clerk',1615,220],['commuter',2030,220],['businessman',3060,430],['commuter',3220+Math.sin(t*1.3)*26,430],['attendant',3415,430],['grandma',3760,430],['businessman',3960,407],['commuter',4210,430],['businessman',4700,407],['grandma',5180,430],['commuter',5480,430]];
 for(const [k,x,y] of people)if(vis(x-50,100))actor(c,k,x,y,t,k==='commuter'?-1:1,k==='commuter'?'run':p.n===9&&Math.abs(x-p.x)<120?'reaction':'idle',112)}
 if(p.n===4&&!p.wrong&&p.t>.15&&p.t<.86){let z=clamp((p.t-.15)/.71),x=mix(1640,p.x+19,z),y=mix(160,p.y-60,z)-Math.sin(z*Math.PI)*32;rect(c,x,y,12,17,'#e4cf81','#81785c');R(c,x+2,y+2,8,4,'#f8edb2');R(c,x+6,y-4,2,6,'#f5e9c5')}
 if(p.n===12&&!p.wrong&&p.t>.45){let x=4325+Math.sin(p.t*Math.PI)*16;suit(c,x,430)}
}
return {
 ready:true,
 metadata(){return {artRevision:'Subway Mayhem · editor concept 1',width:WIDTH,height:900,top:-340,roomHeight:220,checkpoints,routes,floorLabels:[{y:0,label:'Street'},{y:220,label:'B1 Concourse'},{y:430,label:'B2 Platform / train'}],assets:Object.keys(art),sequences:seq,school:false,animationFPS:{}}},
 getFrames(k){return art[k]||[]},duration(n,wrong){return wrong?850:times[n]||1500},liftCamera(n,t){let p=pose(n,t,false);return{x:p.x,y:p.y}},
 render(o){cv.width=o.width;cv.height=o.height;g.setTransform(o.scale,0,0,o.scale,-o.x*o.scale,-o.y*o.scale);g.imageSmoothingEnabled=false;const n=clamp(o.stage,0,15),p=o.animate&&n<15?pose(n,o.phase,o.wrong):{x:stops[n][0],y:stops[n][1],n,t:0,act:'idle',phase:0,rot:0};scene(g,p,o.clock||0,o.actor,o.x,o.x+o.width/o.scale);if(o.actor)player(g,p,o.character||'girl');return cv}
};
};
