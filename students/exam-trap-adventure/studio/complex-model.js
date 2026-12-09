// Level-editor model of the apartment complex; no student progress or rewards.
window.build_complex=function(canvas){
const g=canvas.getContext('2d'),W=800,H=450,G=351,WIDTH=4570;
let sprites=[],flips=[],gestures=[],cam=0,runDist=0,clock=0;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),rand=n=>{let x=Math.sin(n*127.1+13.7)*43758.5453;return x-Math.floor(x)};
const R=(c,x,y,w,h,col)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const L=(c,x,y,X,Y,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='square';c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(X),Math.round(Y));c.stroke()};
const P=(c,pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()};
const T=(c,t,x,y,col='#f2e3ce',s=12)=>{c.fillStyle=col;c.font='bold '+s+'px system-ui,sans-serif';c.fillText(t,x,y)};
const E=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
const routes=[
{kind:'barrier',x:360,title:'SOMERSAULT UNDER THE BARRIER',zone:'COURTYARD',ms:1450},
{kind:'bench',x:690,title:'VAULT THE BENCH',zone:'COURTYARD',ms:1450},
{kind:'swing',x:1070,title:'SWING · RELEASE · FLY!',zone:'PLAYGROUND',ms:2300},
{kind:'slide',x:1440,title:'CLIMB & SHOOT DOWN THE SLIDE',zone:'PLAYGROUND',ms:2300},
{kind:'tree',x:1810,title:'TREE BRANCH PARKOUR',zone:'PLAYGROUND',ms:2050},
{kind:'kindy',x:2150,title:'FLIP OVER THE KINDERGARTEN FENCE',zone:'KINDERGARTEN',ms:1850},
{kind:'bike',x:2510,title:'BORROW A BIKE · BUNNY HOP!',zone:'BIKE PATH',ms:2400},
{kind:'bars',x:2860,title:'MONKEY BARS · FLYING DISMOUNT',zone:'OUTDOOR GYM',ms:2200},
{kind:'stepper',x:3230,title:'BOUNCE OFF THE EXERCISE STEPPER',zone:'OUTDOOR GYM',ms:1900},
{kind:'grandma',x:3560,title:'DODGE THE AEROBICS CLASS',zone:'OUTDOOR GYM',ms:1850},
{kind:'community',x:3970,title:'WALL RUN THE COMMUNITY CENTRE',zone:'COMMUNITY',ms:2100},
{kind:'gate',x:4410,title:'LAST FLIP THROUGH THE MAIN GATE',zone:'MAIN GATE',ms:1900}];
const points=[105,...routes.map(r=>r.x)];

const route=routes,checkpoints=points.map(x=>({x,f:0})),original=checkpoints.map(q=>({...q}));
const anchors=new WeakMap();
function foot(im){if(anchors.has(im))return anchors.get(im);let d=im.getContext('2d').getImageData(0,0,im.width,im.height).data,v=.94;for(let y=im.height-1;y>=0;y--){let n=0;for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>110)n++;if(n>=4){v=(y+1)/im.height;break}}anchors.set(im,v);return v}
function load(url,w,h){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>im.naturalWidth===w&&im.naturalHeight===h?ok(im):no(Error('Sprite dimensions'));im.onerror=()=>no(Error('Sprite unavailable'));im.src=url})}
function split(im,n){const a=[];for(let y=0;y<im.height/n;y++)for(let x=0;x<im.width/n;x++){const c=document.createElement('canvas');c.width=c.height=n;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,x*n,y*n,n,n,0,0,n,n);a.push(c)}return a}
function tower(c,x,base,w,h,num,seed){
 const y=base-h;R(c,x+12,y+7,w,h,'#706c84');R(c,x,y,w,h,'#b6a4a3');R(c,x+6,y+5,w-12,h-5,'#e2c5b0');R(c,x+w*.64,y+5,w*.31,h-5,'#c3aeb1');R(c,x-4,y-7,w+8,9,'#8d8295');R(c,x+w*.38,y-20,w*.32,14,'#b39ca1');
 for(let f=0;f<Math.floor((h-25)/23);f++){let yy=y+13+f*23;for(let j=0;j<3;j++){let xx=x+11+j*(w-20)/3;R(c,xx,yy,(w-27)/3,16,'#7c7d90');R(c,xx+2,yy+2,(w-33)/3,12,rand(seed+f*7+j)>.83?'#f6d5a6':'#a6b1b8');R(c,xx+(w-27)/6,yy+1,1,14,'#747b8e');R(c,xx-2,yy+16,(w-20)/3,3,'#a18c90')}}
 R(c,x+w*.39,base-25,w*.22,25,'#6c6a7b');T(c,num+'동',x+w*.68,y+22,'#72667a',11)
}
function tree(c,x,y,h,seed){R(c,x-5,y-h*.72,10,h*.72,'#765849');L(c,x,y-h*.47,x-27,y-h*.72,'#755549',5);L(c,x,y-h*.43,x+31,y-h*.78,'#765849',5);for(let i=0;i<18;i++){let a=rand(seed+i*3),b=rand(seed+i*3+1),rx=h*.16+rand(seed+i)*h*.08;E(c,x+(a-.5)*h*.8,y-h*(.65+b*.34),rx,rx*.68,['#5b866c','#729b74','#90ac80','#a6b58a','#688f72'][i%5])}R(c,x-4,y-h*.4,2,h*.39,'#9b7659')}
function shrub(c,x,y,s=1){for(let j=0;j<7;j++)E(c,x+j*13*s,y-8*s-rand(x+j)*12*s,13*s,10*s,['#648d72','#7e9c77','#a1b481'][j%3])}
function fence(c,x,y,w,h=48,col='#6d8b83'){for(let j=0;j<=w;j+=23){R(c,x+j,y-h,4,h,col);R(c,x+j-2,y-h-3,8,4,'#8fa99a')}R(c,x,y-h+12,w,3,col);R(c,x,y-12,w,3,col)}
function sign(c,x,y,w,label,col='#526a6b'){R(c,x-2,y-2,w+4,25,'#e9cdb2');R(c,x,y,w,21,col);T(c,label,x+8,y+15,'#fff2d7',12)}
function bench(c,x,y){R(c,x+5,y-28,7,28,'#665666');R(c,x+72,y-28,7,28,'#665666');R(c,x,y-30,86,8,'#866448');R(c,x,y-48,86,8,'#a98058');R(c,x,y-39,86,5,'#b18a61');R(c,x,y-29,86,2,'#e1b481');R(c,x+4,y-21,6,4,'#4f5260')}
function bike(c,x,y,t=0){const w=20;for(let k of [-28,28]){E(c,x+k,y-w,w,w,'#353a45');E(c,x+k,y-w,w-3,w-3,'#b7c4bd');E(c,x+k,y-w,w-5,w-5,'#797e87');for(let j=0;j<8;j++){let a=t+j*Math.PI/4;L(c,x+k,y-w,x+k+Math.cos(a)*(w-5),y-w+Math.sin(a)*(w-5),'#c7cbc2',1)}}L(c,x-28,y-w,x-7,y-43,'#c46c57',4);L(c,x-7,y-43,x+8,y-w,'#c46c57',4);L(c,x-28,y-w,x+8,y-w,'#dc9272',3);L(c,x+8,y-w,x+21,y-48,'#c46c57',4);L(c,x+21,y-48,x+28,y-w,'#c46c57',4);L(c,x-7,y-43,x+21,y-48,'#d48a6d',3);R(c,x-17,y-46,17,5,'#493f48');L(c,x+21,y-48,x+18,y-55,'#565463',3);L(c,x+18,y-55,x+28,y-55,'#46444f',3);E(c,x+8,y-w,5,5,'#4d4a54');L(c,x+8,y-w,x+8+Math.cos(t)*9,y-w+Math.sin(t)*9,'#2f3946',2)}
function swing(c,x,y,angle=0){const top=y-146;for(const dx of [-53,53]){L(c,x+dx,top,x+dx-19,y,'#4d7c83',7);L(c,x+dx,top,x+dx+19,y,'#6ca4a0',6)}R(c,x-57,top-4,114,8,'#568c90');let sx=x+Math.sin(angle)*105,sy=top+Math.cos(angle)*105;L(c,x-12,top+3,sx-12,sy,'#9a9fa0',2);L(c,x+12,top+3,sx+12,sy,'#c7cbbe',2);R(c,sx-18,sy,36,6,'#d39c53');return {x:sx,y:sy}}
function slide(c,x,y){R(c,x-75,y-130,8,130,'#6d9490');R(c,x-16,y-130,8,130,'#638a88');R(c,x-82,y-133,78,9,'#d9a064');for(let i=0;i<8;i++)R(c,x-82,y-15-i*15,34,4,'#b4c2b4');L(c,x-80,y,x-80,y-132,'#638c8d',5);L(c,x-48,y,x-48,y-132,'#638c8d',5);P(c,[[x-12,y-128],[x+4,y-131],[x+93,y-26],[x+117,y-10],[x+110,y-2],[x+84,y-18]],'#b77c45');P(c,[[x-8,y-129],[x+1,y-129],[x+90,y-27],[x+116,y-12],[x+110,y-8],[x+86,y-23]],'#f2c47c');L(c,x-8,y-128,x+89,y-25,'#f3d8a2',3);R(c,x+88,y-14,8,14,'#69898a')}
function bars(c,x,y){for(const dx of [0,150]){R(c,x+dx,y-134,7,134,'#638b89');R(c,x+dx-2,y-137,11,7,'#a5c0ae')}R(c,x,y-136,158,7,'#638b89');for(let i=0;i<7;i++){R(c,x+i*24,y-138,5,10,'#ddaa72');R(c,x+i*24,y-132,3,4,'#a47753')}}
function stepper(c,x,y,t){R(c,x-4,y-96,8,96,'#688d85');R(c,x-30,y-98,60,5,'#6f9690');R(c,x-34,y-98,12,5,'#3d565b');R(c,x+22,y-98,12,5,'#3d565b');E(c,x,y-33,16,16,'#527777');for(let k of [-1,1]){let py=y-15+Math.sin(t*4+k)*7;L(c,x,y-33,x+k*22,py,'#749f96',5);R(c,x+k*22-10,py,22,5,'#3d6467')}R(c,x-20,y-4,40,4,'#8d9b95')}
function granny(c,x,y,t,i){const coat=['#a26683','#8a9c78','#797eaa','#b17b63'][i%4],pants=['#665266','#51596a','#60616c'][i%3];const wave=Math.sin(t*2+i)*.5+.5;
 E(c,x,y,17,3,'#5e6b6444');L(c,x-5,y-27,x-8-wave*8,y-4,pants,9);L(c,x+5,y-27,x+8+wave*8,y-4,pants,9);R(c,x-17-wave*8,y-5,14,5,'#65535e');R(c,x+2+wave*8,y-5,14,5,'#65535e');
 P(c,[[x-12,y-56],[x+10,y-56],[x+15,y-31],[x+8,y-24],[x-11,y-25],[x-16,y-33]],'#57545d');P(c,[[x-10,y-54],[x+9,y-54],[x+12,y-31],[x+7,y-27],[x-10,y-28],[x-13,y-33]],coat);R(c,x-2,y-51,2,23,'#d4b2b8');R(c,x-9,y-36,17,2,'#c1a7ac');
 for(let k of [-1,1]){let ex=x+k*(18+wave*5),ey=y-45-wave*18;L(c,x+k*10,y-50,ex,ey,coat,9);L(c,ex,ey,ex+k*7,ey-4-wave*5,coat,7);E(c,ex+k*9,ey-5-wave*5,4,4,'#d7a58c')}
 E(c,x,y-65,12,13,'#b9afb0');E(c,x+2,y-62,9,10,'#deb49a');R(c,x-7,y-74,16,6,'#ddd0c6');R(c,x-7,y-68,5,3,'#6d5961');R(c,x+3,y-63,3,2,'#66575d');R(c,x+5,y-57,4,1,'#a97875');if(i===0){R(c,x-13,y-75,26,4,'#d8b7a7');R(c,x-6,y-80,16,6,'#c79b9a')}
}
function building(c,x,y,w,h,label,type){R(c,x+8,y-h+6,w,h-6,'#827d83');R(c,x,y-h,w,h,'#d4bca7');R(c,x,y-h,w,8,type==='kindy'?'#b57676':'#879b93');R(c,x+9,y-h+15,w-18,22,'#b8a9a0');sign(c,x+17,y-h+15,w-34,label,type==='kindy'?'#a16d72':'#587779');for(let j=0;j<Math.floor(w/65);j++){let xx=x+11+j*65;R(c,xx,y-h+48,52,52,'#776d7a');R(c,xx+3,y-h+51,46,46,'#a6bec0');R(c,xx+24,y-h+51,2,46,'#708996');R(c,xx+3,y-h+74,46,2,'#708996');P(c,[[xx+4,y-h+52],[xx+24,y-h+52],[xx+4,y-h+79]],'#e1d9c7')}R(c,x+w/2-25,y-54,50,54,'#676c77');R(c,x+w/2-22,y-51,20,47,'#92aaad');R(c,x+w/2+2,y-51,20,47,'#92aaad');R(c,x+w/2-33,y-4,66,4,'#b2a39d')}
const scene=document.createElement('canvas');scene.width=WIDTH;scene.height=450;const c=scene.getContext('2d');c.imageSmoothingEnabled=false;
function makeScene(){
 for(let x=0;x<WIDTH;x+=340){tower(c,x+20,288,115,250+rand(x)*40,101+Math.floor(x/340)*2,x);tower(c,x+165,280,132,218+rand(x+1)*40,102+Math.floor(x/340)*2,x+5)}
 R(c,0,277,WIDTH,31,'#adbd9e');for(let i=0;i<55;i++)shrub(c,i*90,300,.8);R(c,0,306,WIDTH,144,'#c7b4a5');R(c,0,335,WIDTH,19,'#d8c8b7');R(c,0,G,WIDTH,5,'#8d938c');R(c,0,G+5,WIDTH,55,'#a9a39f');R(c,0,408,WIDTH,42,'#899b89');
 for(let i=0;i<WIDTH;i+=42){L(c,i,356,i,410,'#918e8f',1);L(c,i,385,i+42,385,'#bbb0a6',1);R(c,i+5,414,9,2,'#c6c5b4')}
 for(let i=0;i<WIDTH;i+=190){R(c,i+25,306,3,33,'#636f76');R(c,i+14,305,25,4,'#86949a')}
 building(c,18,G-3,160,116,'지하주차장','community');R(c,20,G-65,112,62,'#55545d');R(c,20,G-11,112,9,'#aca397');R(c,213,G-70,10,70,'#b68e67');R(c,222,G-62,113,6,'#e2d4c3');for(let i=0;i<5;i++)R(c,229+i*23,G-62,10,6,'#bd6c66');
 tree(c,450,G,115,11);bench(c,515,G);sign(c,385,236,96,'산책로');
 R(c,720,310,1090,41,'#cba497');for(let x=735;x<1800;x+=30)R(c,x,331,17,2,'#ddbaab');fence(c,735,311,1020,29,'#82a194');sign(c,755,213,125,'어린이 놀이터');
 slide(c,1280,G);tree(c,1610,G,180,42);L(c,1608,235,1660,218,'#725343',7);L(c,1609,261,1569,252,'#765849',7);
 building(c,1840,G-11,282,145,'햇살 어린이집','kindy');fence(c,1832,G,286,36,'#b78675');for(let x=1845;x<2110;x+=35){R(c,x,281,13,8,['#eac582','#c9958e','#95b4ad'][x%3])}
 sign(c,2220,235,118,'자전거 보관소');R(c,2200,268,250,6,'#6f8e8b');for(let x=2200;x<=2450;x+=83)R(c,x,268,5,83,'#819591');bike(c,2305,G);bike(c,2379,G);
 R(c,2570,310,995,41,'#a2b7a2');sign(c,2590,227,151,'야외 운동시설');bars(c,2645,G);tree(c,2880,G,117,61);
 building(c,3650,G-10,322,145,'커뮤니티센터','community');sign(c,3670,225,170,'헬스 · 도서관 · 경로당');for(let i=0;i<3;i++)R(c,3685+i*30,G-12+i*3,115-i*25,4,'#918a88');R(c,3770,G-96,17,96,'#8a9290');R(c,3771,G-96,14,3,'#e0c6ae');
 tree(c,4020,G,125,67);fence(c,4100,G,380,54,'#637c7d');R(c,4150,G-137,15,137,'#b6a394');R(c,4340,G-137,15,137,'#b6a394');R(c,4141,G-143,224,25,'#627e80');T(c,'윌레나 아파트 정문',4172,G-126,'#fff1db',14);R(c,4250,G-40,93,6,'#e1d4c5');for(let i=0;i<4;i++)R(c,4260+i*22,G-40,10,6,'#b16b66');R(c,4248,G-43,8,43,'#a58a7a');
}
makeScene();
function pose(n,t,wrong=false){const a=points[n],b=points[n+1]??a,k=routes[n]?.kind;let p={x:mix(a,b,smooth(t)),y:G,act:'run',phase:t,rot:0,angle:0,bike:false};
 if(wrong){p.x=a+Math.sin(t*Math.PI)*22;p.act='hit';p.phase=t;p.y=G-Math.sin(t*Math.PI)*14;return p}
 const u=(a,b)=>clamp((t-a)/(b-a)),arc=(a,b,h)=>Math.sin(Math.PI*u(a,b))*h;
 if(k==='barrier'){p.y-=arc(.15,.83,8);if(t>.15&&t<.83){p.act='roll';p.phase=u(.15,.83)}}
 if(k==='bench'||k==='kindy'||k==='gate'){if(t>.18&&t<.86){p.act='flip';p.phase=u(.18,.86);p.y-=arc(.18,.86,k==='kindy'?100:k==='gate'?75:79)}}
 if(k==='swing'){const x=900,top=G-146;if(t<.28){p.x=mix(a,x+Math.sin(-.82)*105,u(0,.28));p.y=mix(G,top+Math.cos(-.82)*105,u(0,.28))-arc(0,.28,42);p.angle=-.82;p.act='jump';p.phase=u(0,.28)}else if(t<.65){p.angle=mix(-.82,.98,smooth(u(.28,.65)));p.x=x+Math.sin(p.angle)*105;p.y=top+Math.cos(p.angle)*105;p.act='sit';p.phase=0}else{p.angle=.98*(1-u(.65,1));p.x=mix(x+Math.sin(.98)*105,b,u(.65,1));p.y=mix(top+Math.cos(.98)*105,G,u(.65,1))-arc(.65,1,76);p.act='flip';p.phase=u(.65,1)}}
 if(k==='slide'){if(t<.38){p.x=mix(a,1272,u(0,.38));p.y=mix(G,G-128,u(0,.38));p.act='jump';p.phase=u(0,.38)}else if(t<.78){p.x=mix(1272,1393,u(.38,.78));p.y=mix(G-128,G-6,u(.38,.78));p.act='slide';p.phase=u(.38,.78)}else{p.x=mix(1393,b,u(.78,1));p.y=G}}
 if(k==='tree'){if(t<.32){p.x=mix(a,1569,u(0,.32));p.y=mix(G,252,u(0,.32));p.act='jump';p.phase=u(0,.32)}else if(t<.58){p.x=mix(1569,1660,u(.32,.58));p.y=mix(252,218,u(.32,.58))-arc(.32,.58,25);p.act='jump';p.phase=u(.32,.58)}else{p.x=mix(1660,b,u(.58,1));p.y=mix(218,G,u(.58,1))-arc(.58,1,37);p.act='flip';p.phase=u(.58,1)}}
 if(k==='bike'){if(t<.32){p.x=mix(a,2305,u(0,.32));p.y-=arc(0,.32,23);p.act='jump';p.phase=u(0,.32)}else if(t<.87){p.x=mix(2305,2470,u(.32,.87));p.y=G-38-arc(.57,.82,42);p.act='sit';p.bike=true}else{p.x=mix(2470,b,u(.87,1));p.y=mix(G-38,G,u(.87,1));p.act='jump';p.phase=u(.87,1)}}
 if(k==='bars'){if(t<.32){p.x=mix(a,2655,u(0,.32));p.y=mix(G,G-71,u(0,.32));p.act='jump';p.phase=u(0,.32)}else if(t<.72){p.x=mix(2655,2798,u(.32,.72));p.y=G-72+Math.sin(u(.32,.72)*Math.PI*5)*4;p.act='rail';p.phase=u(.32,.72)}else{p.x=mix(2798,b,u(.72,1));p.y=mix(G-72,G,u(.72,1))-arc(.72,1,35);p.act='flip';p.phase=u(.72,1)}}
 if(k==='stepper'){if(t<.45){p.x=mix(a,3060,u(0,.45));p.y-=arc(0,.45,36)}else if(t<.59){p.x=3060;p.y=G-27;p.act='sit'}else{p.x=mix(3060,b,u(.59,1));p.y=mix(G-27,G,u(.59,1))-arc(.59,1,75);p.act='flip';p.phase=u(.59,1)}}
 if(k==='grandma'){if(t>.2&&t<.84){p.y-=arc(.2,.84,77);p.act='flip';p.phase=u(.2,.84)}}
 if(k==='community'){if(t<.35){p.x=mix(a,3770,u(0,.35));p.y=mix(G,G-85,u(0,.35));p.act='run';p.rot=-.7}else{p.x=mix(3770,b,u(.35,1));p.y=mix(G-85,G,u(.35,1))-arc(.35,1,35);p.act='flip';p.phase=u(.35,1)}}
 return p}
function player(p){if(!sprites.length)return;let frames=sprites,ids={idle:[4],run:[0,1,2,3],jump:[5,6,7,8],slide:[5,10,10,8],rail:[5,9,9,8],sit:[9],hit:[4,7,10,8]}[p.act]||[4];if(p.act==='flip'||p.act==='roll'){frames=flips;ids=p.act==='roll'?[16,17,18,19,20,21,22,23]:[0,1,2,3,4,5,6,7]}
 if(p.act==='run'&&gestures.length===24){frames=gestures;ids=[8,9,10,11,12,13,14,15]}let i=p.act==='run'?Math.floor(runDist/14)%ids.length:Math.min(ids.length-1,Math.floor(clamp(p.phase,0,.999)*ids.length));const im=frames[ids[i]]||sprites[4];let size=112,anchor=foot(im);g.save();g.translate(Math.round(p.x-cam),Math.round(p.y));if(p.rot)g.rotate(p.rot);g.imageSmoothingEnabled=false;g.drawImage(im,-size/2,-size*anchor,size,size);g.restore()}

async function init(){const [im,fi,gi]=await Promise.all([load(window.YERIN_ATLAS,192,192),load(window.EXAM_YERIN_FLIPS.url,192,288),load(window.EXAM_YERIN_GESTURE_BAG.url,768,288)]);const original=split(im,48),base=await window.EXAM_YERIN_PASS1.load(original),P2=window.EXAM_YERIN_PASS2,ref=P2.buildReference(original,base);for(const i of [14,15])base[i]=P2.remaster(original[i],'uniform',ref);const oldFlips=split(fi,48),remastered=oldFlips.map(f=>P2.remaster(f,'uniform',ref)),groups=window.EXAM_YERIN_BACKPACK.build({girl:base,yerinFlips:remastered,girlActions:[]});const match=window.EXAM_YERIN_ACTION_ART.matchFlips(original,base,oldFlips,groups.girlBag);sprites=groups.girlBag;flips=match.bags;gestures=split(gi,96);if(sprites.length!==16||flips.length!==24)throw Error('Sprite group validation');}
function loc(n){return {x:points[n],y:0,f:0}}
function render({n,x,y,zoom,phase,animate,wrong,actors,markers,time}){
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.fillStyle='#252a37';g.fillRect(0,0,canvas.width,canvas.height);
 g.setTransform(zoom,0,0,zoom,-x*zoom,-(y+G)*zoom);g.imageSmoothingEnabled=false;
 const grad=g.createLinearGradient(0,0,0,300);grad.addColorStop(0,'#a6b9cb');grad.addColorStop(.65,'#e8b7a3');grad.addColorStop(1,'#ffe0ad');R(g,0,0,WIDTH,H,grad);E(g,112,69,31,31,'#ffe5ad');g.drawImage(scene,0,0);
 clock=time/1000;cam=0;
 const p=animate&&n<route.length?pose(n,phase,wrong):{x:points[n],y:G,act:'idle',phase:0,angle:0};
 swing(g,900,G,p.angle||.045*Math.sin(clock*2));stepper(g,3060,G,clock);stepper(g,3140,G,clock+.5);
 if(actors){for(let i=0;i<4;i++)granny(g,3280+i*67,G,clock,i);granny(g,700,G-7,clock*.6,2)}
 if(!p.bike&&n<=6&&!(animate&&n===6&&phase>=.32))bike(g,2305,G);else if(!p.bike&&n>=7)bike(g,2470,G);
 if(p.bike)bike(g,p.x,p.y+38,clock*10);
 if(actors){E(g,p.x,G+2,18,3,'#4b555148');runDist=Math.abs(p.x-points[n]);player(p)}
 if(markers){for(let i=0;i<points.length;i++){const xx=points[i];L(g,xx,G+7,xx,G+43,i===n?'#ffce94':'#655769',2);E(g,xx,G+48,11,11,i===n?'#f2c28d':'#54475c');T(g,String(i+1),xx-(i>=9?7:4),G+52,i===n?'#372b39':'#fff2db',11)}}
 g.setTransform(1,0,0,1,0,0);return {...p,y:p.y-G}
}
return {id:'complex',title:"Yerin — Apartment complex",sha:'e9b2c9c3c80c9a3647e60c4f64d91de6572269f3',width:WIDTH,rh:351,floors:1,route,checkpoints,loc,init,render,move(i,x,f){points[i]=checkpoints[i].x=clamp(Math.round(x),0,WIDTH);checkpoints[i].f=0},reset(){original.forEach((q,i)=>{points[i]=q.x;Object.assign(checkpoints[i],q)})},duration:n=>route[n]?.ms||1200};
};