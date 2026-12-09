// Subway Mayhem — editor-only continuous world. No student session or reward code.
window.createSubwayLab=async function(){
const cv=document.createElement('canvas'),g=cv.getContext('2d'),WIDTH=5760;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),rand=n=>{const v=Math.sin(n*127.1+13.7)*43758.5453;return v-Math.floor(v)};
const stops=[[100,0],[480,180],[120,370],[500,560],[910,560],[1350,560],[1850,560],[2210,790],[2480,790],[3020,790],[3600,790],[4250,790],[4680,560],[5070,560],[5460,280],[5100,0]];
const titles=['Surf down the entrance rail','Handstand down the second rail','Flip off the third escalator','Tap in with your phone','Buy a drink at CU','Drink and head for the platform','Descend to the platform','Wait for the train — it arrives','Board through the open doors','Ride the subway to the next station','Get off at the destination','Go upstairs to the concourse','Tap out with your phone','Handstand along the ascending rail','Flip off the final escalator'];
const kinds=['stairs','down2','down3','tapIn','cu','drink','platformDown','arrival','board','travel','alight','platformUp','tapOut','up1','up2'];
const times=[2100,2300,2300,2200,2300,1900,2400,3600,3000,7200,3400,2200,2200,2400,2400];
const checkpoints=stops.map(([x,y],i)=>({x,y,f:y>=750?4:y>=500?3:y>=350?2:y>=150?1:0,title:titles[i]||'Finish — back in daylight'}));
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
// Newly illustrated handstand frames, with hands as their lower contact point.
const handAtlas=await load(window.EXAM_YERIN_RAIL_HANDSTAND.url);if(handAtlas.width!==288||handAtlas.height!==72)throw Error('Handstand atlas dimensions');art.railHandstand=split(handAtlas,72);seq.railHandstand={handstand:[0,1,2,3]};
seq.girlBag={idle:[4],run:[0,1,2,3],jump:[5,6,7,8],slide:[5,10,10,8],rail:[5,9,9,8],hit:[4,7,10,8]};
seq.gestureBag={run:[8,9,10,11,12,13,14,15],eat:[0,1,2,3,4,5,6,7],tap:[16,17,18,19,20,21,22,23]};
seq.flipBag={flip:[0,1,2,3,4,5,6,7],roll:[16,17,18,19,20,21,22,23]};
seq.boyBag=window.EXAM_JIHOON_REFRESH.animations;
art.jihoonSubwayStunts=window.EXAM_JIHOON_STUNTS.build(art.boyBag,false,true);seq.jihoonSubwayStunts=window.EXAM_JIHOON_STUNTS.animations;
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
const npcs=await window.EXAM_SUBWAY_NPCS.build();Object.assign(art,npcs.art);Object.assign(seq,npcs.seq);
const npcScale={businessman:.90,grandma:.80,commuter:.875};
function actor(c,key,x,y,t,dir=1,action='idle',size=112){let frames=art[key],ids=seq[key]?.[action]||seq[key]?.idle||[0];if(!frames?.length)return;const im=frames[ids[Math.floor(t*6)%ids.length]];size*=npcScale[key]??1;c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*foot(im),size,size);c.restore()}
// Ambient NPC choreography uses the illustrated atlas frames, never substitutes player art.
const npcRoutines={
 attendant:{period:15,range:48,walk:'walk',beats:[[0,2,'idle'],[2,5,'walk'],[5,7,'check'],[7,9,'point','학생, 여기에 태그하면 돼요.'],[9,12,'walk'],[12,15,'idle']],lines:['학생, 여기에 태그하면 돼요.','좋은 하루 보내세요!','이쪽으로 오세요.']},
 businessman:{period:17,range:0,beats:[[0,4,'idle'],[4,7,'coffee'],[7,11,'sleep'],[11,13,'reaction','아, 피곤해… 어? 벌써 내릴 역이야?'],[13,17,'idle']],lines:['커피 한 잔 더 마셔야겠다.','아, 피곤해… 어? 벌써 내릴 역이야?','아침부터 정신없네.']},
 grandma:{period:19,range:52,walk:'walk',beats:[[0,3,'hold'],[3,6,'walk'],[6,9,'idle'],[9,11,'scold','아이고, 학생! 좋은 하루 보내.'],[11,14,'walk'],[14,19,'hold']],lines:['아이고, 학생! 좋은 하루 보내.','학생, 천천히 가.','학교 잘 다녀와!']},
 cleaner:{period:20,range:55,walk:'drive',beats:[[0,3,'idle'],[3,8,'drive'],[8,10,'brake','학생, 바닥 미끄러워요! 조심해요.'],[10,15,'drive'],[15,20,'idle']],lines:['학생, 바닥 미끄러워요! 조심해요.','이제 깨끗하네!','잠시 지나갈게요.']},
 clerk:{period:16,range:20,walk:'walk',beats:[[0,3,'idle'],[3,5,'walk'],[5,8,'scan'],[8,10,'handOver','감사합니다! 맛있게 드세요.'],[10,12,'walk'],[12,16,'idle']],lines:['감사합니다! 맛있게 드세요.','아이고, 학생! 좋은 하루 보내.','감사합니다!']},
 commuter:{period:13,range:58,walk:'run',beats:[[0,3,'phone'],[3,5,'run'],[5,7,'idle'],[7,9,'surprise','아, 큰일 났네! 지각하겠다!'],[9,11,'run'],[11,13,'phone']],lines:['아, 큰일 났네! 지각하겠다!','내 휴대폰 어디 갔지?','빨리 가야겠다!']}
};
const koreanClips={"학생, 여기에 태그하면 돼요.":"attendant","아, 피곤해… 어? 벌써 내릴 역이야?":"businessman","아이고, 학생! 좋은 하루 보내.":"grandma","어? 고쳤네! 아이고, 학생 덕분에 살았다! 고마워!":"cleaner","감사합니다! 맛있게 드세요.":"clerk","아, 큰일 났네! 지각하겠다!":"commuter","학생, 바닥 미끄러워요! 조심해요.":"cleaner_warning"};
let speechSink=null;
function npcBubble(c,x,y,message,alpha=1){
 if(alpha>.35&&koreanClips[message]&&speechSink)speechSink(koreanClips[message]);
 c.save();c.globalAlpha=alpha;c.font='bold 11px system-ui,sans-serif';
 const w=Math.ceil(c.measureText(message).width)+16,h=24;
 R(c,x-w/2-1,y-h-1,w+2,h+2,'#4f4752');R(c,x-w/2,y-h,w,h,'#fff0d5');
 P(c,[[x-5,y],[x+5,y],[x+1,y+6]],'#fff0d5');
 c.textAlign='center';c.fillStyle='#3e3944';c.fillText(message,x,y-8);c.restore()
}
function ambientNPC(c,key,home,y,clock,dir,seed,p,options={}){
 const r=npcRoutines[key];if(!r)return;
 const time=clock+seed*2.719,cycle=Math.floor(time/r.period),local=((time%r.period)+r.period)%r.period;
 const beats=r.beats,travel=options.stationary?0:r.range;
 let offset=0,direction=dir,act='idle',say='',elapsed=0,span=1;
 // Walk outward, perform the role action, then return to the same home point.
 let moving=0;
 for(const beat of beats){
  const [start,end,action,line]=beat,walk=action===r.walk;
  if(local>=end){if(walk){offset+=(moving%2===0?1:-1)*travel;moving++}continue}
  if(local<start)break;
  act=action;elapsed=local-start;span=end-start;say=line||'';
  if(walk){const heading=moving%2===0?1:-1;offset+=heading*travel*smooth(clamp(elapsed/span));direction=dir*heading}
  break;
 }
 let x=home+dir*offset;
 // Do not wander into the card reader, counter, or boarding doorway during interactions.
 if(options.stationary)x=home;
 if(options.interaction){x=home;direction=dir;act=options.interaction;say=options.line||'';elapsed=clamp(options.phase||0)*2;span=2}
 if(options.onTrain&&key==='commuter'&&act==='run'){act='phone';x=home;direction=dir}
 if(options.onTrain&&key==='grandma'&&act==='walk'){act='hold';x=home;direction=dir}
 const size=options.size||112;
 if(options.stationary&&act===r.walk)act=key==='grandma'?'hold':'idle';
 actor(c,key,x,y,act===r.walk?clock:elapsed*.75,direction,act,size);
 // One nearby speaking character at a time, with deterministic staggered speech windows.
 const px=options.playerX??p?.x;
 const nearby=Number.isFinite(px)&&Math.abs(x-px)<(options.onTrain?205:150);
 if(say&&nearby&&elapsed>.2&&elapsed<span-.12&&(!p?.wrong)){
  const phrase=options.interaction?say:r.lines[((cycle+seed)%r.lines.length+r.lines.length)%r.lines.length];
  const fade=Math.min(1,elapsed/.3,(span-elapsed)/.3);
  npcBubble(c,x,y-size*(npcScale[key]??1)-13,phrase,fade)
 }
}
function surface(p){const [a,y]=stops[p.n],[b,z]=stops[Math.min(15,p.n+1)];return a===b?y:mix(y,z,clamp((p.x-a)/(b-a)))}
function pose(n,t,wrong,character='girl'){let [a,y]=stops[n],[b,z]=stops[Math.min(n+1,15)],u=smooth(t),x=mix(a,b,u),base=mix(y,z,u),p={x,y:base,act:'run',phase:t,rot:0,n,t,wrong,dir:b>=a?1:-1};
 if(wrong){p.x=a;p.y=y;p.act='idle';p.denied=true;return p}
 const arc=h=>Math.sin(Math.PI*t)*h;
 switch(kinds[n]){
 case 'stairs':case 'down2':case 'down3':case 'up1':case 'up2':{
  if(character==='boy'){
   // Feet follow the stair slope during the run-up and recovery. The airborne
   // segment is a short constant-gravity parabola, not a full-flight sine hover.
   const vault=n===1||n===13,lo=.28,hi=vault?.58:.64;
   p.x=mix(a,b,t);p.y=mix(y,z,t);p.act='run';
   if(t>=lo&&t<hi){
    const f=(t-lo)/(hi-lo),height=vault?42:58;
    p.y-=4*height*f*(1-f);p.act=vault?'vault':'somersault';p.phase=f;p.airborne=true;
   }else if(t>=hi&&t<hi+.075){
    p.act='crouch';p.phase=0;
   }
   if(t>=.985)p.act='idle';
   break
  }
  const stand=n===1||n===13,launch=n===2||n===14;
  if(t<.22){p.act='jump';p.phase=t/.22;p.y-=85*smooth(t/.22)+12*Math.sin(Math.PI*t/.22)}
  else if(t<.78){p.act=stand?'handstand':'rail';p.y-=85;p.phase=(t-.22)/.56;p.rail=true;p.rot=0}
  else{let v=(t-.78)/.22;p.act=launch||stand?'flip':'jump';p.phase=v;p.y-=85*(1-smooth(v))+Math.sin(Math.PI*v)*38}
  break}

 case 'tapIn':case 'tapOut':{const reader=n===3?735:4895,at=reader-35;if(character==='boy'&&n===3&&t>=.25&&t<.46){p.x=at;p.act='crouch';p.searching=true;break}if(t<.35){p.x=mix(a,at,smooth(t/.35));p.act='run'}else if(t<.68){p.x=at;p.act='tap';p.phase=(t-.35)/.33;p.phone=true;p.gateOpen=t>.54}else{p.x=mix(at,b,smooth((t-.68)/.32));p.act='run';p.gateOpen=true}break}
 case 'cu':{const at=1160;if(t<.32){p.x=mix(a,at,smooth(t/.32));p.act='run'}else if(t<.73){p.x=at;p.act='tap';p.phase=(t-.32)/.41;p.buying=true;p.phone=t<.54;p.drink=t>=.58}else{p.x=mix(at,b,smooth((t-.73)/.27));p.act='run';p.drink=true}break}
 case 'drink':p.act=t<.52?'eat':'run';p.drink=t<.66;if(character==='boy'){p.act=t<.65?'catchSoup':'run';p.food=t<.55;p.drink=false}break;
 case 'platformDown':case 'platformUp':p.act=t<.15||t>.85?'run':'idle';break;
 case 'arrival':p.x=t<.22?mix(a,b,smooth(t/.22)):b;p.y=y;p.act=t<.22?'run':'idle';break;
 case 'board':{
  // The first doorway occupies x=2478..2569; walk to its centre, then step into depth.
  const door=2523;
  if(t<.33){p.x=mix(a,door,smooth(t/.33));p.act='run'}
  else if(t<.53){p.x=door;p.y=y-7*smooth((t-.33)/.20);p.act='run';p.depth=1-.18*smooth((t-.33)/.20)}
  else if(t<.62){p.x=door;p.y=y-7;p.act='idle';p.depth=.82}
  else{p.x=mix(b+46,b,smooth(clamp((t-.72)/.28)));p.y=z;p.act=t>.9?'idle':'run';p.dir=-1}
  break}

 case 'travel':p.act='idle';break;
 case 'alight':{
 const innerDoor=3592.5,outerDoor=4079.5;
 if(t<.36){p.x=mix(a,innerDoor,smooth(t/.36));p.act='idle';p.doorOpen=smooth(clamp((t-.08)/.24))}
 else if(t<.60){let v=smooth(clamp((t-.36)/.16));p.x=innerDoor;p.y=y-7*v;p.act=t<.52?'run':'idle';p.depth=1-.18*v;p.doorOpen=1}
 else{let v=smooth(clamp((t-.70)/.30));p.x=mix(outerDoor,b,v);p.y=z;p.act=t>.96?'idle':'run';p.depth=.82+.18*smooth(clamp((t-.70)/.12));p.doorOpen=1}
 break}
 }return p}
const feet=new WeakMap();
function foot(im){if(feet.has(im))return feet.get(im);let a=im.getContext('2d').getImageData(0,0,im.width,im.height).data,b=.94;for(let y=im.height-1;y>=0;y--){let n=0;for(let x=0;x<im.width;x++)if(a[(y*im.width+x)*4+3]>110)n++;if(n>=4){b=(y+1)/im.height;break}}feet.set(im,b);return b}
const palmAnchors=new WeakMap();
function palmAnchor(im){if(palmAnchors.has(im))return palmAnchors.get(im);const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let bottom=-1,left=w,right=-1;for(let y=h-1;y>=0;y--){let xs=[];for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128)xs.push(x);if(xs.length>=2){bottom=y+1;break}}if(bottom<0)return {x:.5,y:.94};for(let y=Math.max(0,bottom-4);y<bottom;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128){left=Math.min(left,x);right=Math.max(right,x)}const a={x:right>=left?(left+right+1)/(2*w):.5,y:bottom/h};palmAnchors.set(im,a);return a}
function player(c,p,character){let key=character==='boy'?'boyBag':'girlBag',act=p.act;if(character!=='boy'){if(act==='handstand')key='railHandstand';else if(act==='tap'){key='gestureBag';act=p.drink?'eat':'tap'}else if(act==='eat'||(act==='run'&&p.drink))key='gestureBag';if(act==='flip'||act==='roll')key='flipBag'}else{if(seq.jihoonSubwayStunts[act])key='jihoonSubwayStunts';else if(act==='flip'||act==='roll'||act==='handstand')act='jump';if(act==='eat'||act==='tap')act='idle'}let ids=seq[key]?.[act]||seq[key]?.idle||[0];let i=act==='run'?Math.floor(Math.abs(p.x-stops[p.n][0])/14)%ids.length:Math.min(ids.length-1,Math.floor(clamp(p.phase,0,.999)*ids.length)),im=art[key][ids[i]];if(!im)return;if(!p.rail&&!p.depth&&(p.n!==9||p.y!==345))E(c,p.x,surface(p)+2,16,3,'#34384455');c.save();c.translate(Math.round(p.x),Math.round(p.y));if(p.rot)c.rotate(p.rot);c.scale((p.dir||1)*(p.depth||1),p.depth||1);c.imageSmoothingEnabled=false;if(key==='railHandstand'){const a=palmAnchor(im);c.drawImage(im,-112*a.x,-112*a.y,112,112)}else if(character==='boy'&&p.airborne){const standing=foot(art.boyBag[0]);c.drawImage(im,-56,-112*standing,112,112)}else c.drawImage(im,-56,-112*foot(im),112,112);if(p.phone){rect(c,20,-53,7,13,'#293744','#34303d');R(c,21,-52,5,8,'#92c9c1')}if((p.food||p.drink)&&character==='boy'){const y=p.act==='catchSoup'?-67:-47;P(c,[[17,y+9],[23,y-2],[30,y+9]],'#302f39');P(c,[[18,y+7],[23,y],[28,y+7]],'#eee1c1');R(c,20,y+5,7,5,'#34473e')}c.restore()}
function zig(c,a,y,b,z){if(b>a)stairs(c,a,y,b-a,z-y,true);else{c.save();c.translate(a,0);c.scale(-1,1);stairs(c,0,y,a-b,z-y,true);c.restore()}}
function shaft(c,x,y,w,h){tile(c,x,y,w,h,'#aeb8b3',38,23);R(c,x,y,w,7,'#59636e');R(c,x,y+7,w,3,'#dce0c8');for(let yy=y+55;yy<y+h;yy+=180){R(c,x+12,yy,w-24,5,'#f5e6b7');R(c,x+8,yy-5,w-16,4,'#747e83')}for(let xx=x+14;xx<x+w;xx+=150){R(c,xx,y,8,h,'#74838a');R(c,xx+2,y,2,h,'#c1c9bd')}}
function platform(c,x,y,w,label){station(c,x,y,w,label);for(let X=x;X<x+w;X+=15){R(c,X,y-6,12,5,'#d6b65c');R(c,X+3,y-5,2,2,'#a88c53')}R(c,x,y+51,w,11,'#555b65');R(c,x,y+66,w,5,'#aaa79c');R(c,x,y+81,w,4,'#7a7f88');for(let X=x+7;X<x+w;X+=45)R(c,X,y+60,14,27,'#4c4b54')}
function reader(c,x,y,opened){gate(c,x,y,opened?1:0);rect(c,x-4,y-87,21,18,'#354752');R(c,x-1,y-84,15,7,opened?'#91d39d':'#76a9a4');if(opened){T(c,'✓',x+3,y-76,'#e8ffce',10);E(c,x+5,y-88,17,6,'#99dcaa44')}}
function cu(c,x,y){store(c,x,y);R(c,x+2,y-171,296,34,'#eee9db');R(c,x+2,y-171,296,5,'#734c91');R(c,x+2,y-142,296,5,'#8fae5b');T(c,'CU',x+15,y-148,'#734c91',25);T(c,'Nice to CU',x+65,y-148,'#73955a',13);rect(c,x+195,y-47,54,42,'#b0c0ba');R(c,x+200,y-43,44,5,'#e3e4ce');for(let j=0;j<4;j++){R(c,x+201+j*10,y-35,7,12,'#dccb83');R(c,x+202+j*10,y-37,5,3,'#c9b7a4')}}
function trainBody(c,x,y,w,t,open=0){R(c,x-4,y-209,w+8,206,'#4d5967');grad(c,x,y-207,w,207,'#e0e3d8','#a2b2b2');R(c,x,y-205,w,8,'#6c7c86');R(c,x,y-190,w,8,'#7ab39a');R(c,x,y-27,w,7,'#5c8e7e');R(c,x,y-13,w,5,'#7d8e92');for(let X=x+18;X<x+w-96;X+=202){rect(c,X,y-167,91,77,'#42576b','#647783');grad(c,X+3,y-164,85,71,'#394e62','#718997');P(c,[[X+4,y-163],[X+43,y-163],[X+4,y-128]],'#d2e0d64a');const d=X+101;rect(c,d,y-177,91,171,'#7f989b');if(open){R(c,d+4,y-173,83,164,'#3a4b59');R(c,d+11,y-168,69,8,'#d8dfc8');R(c,d+11,y-16,69,7,'#b6c5b8');R(c,d+8,y-72,10,37,'#91ada4');R(c,d+73,y-72,10,37,'#91ada4')}for(let j=0;j<2;j++){let ww=open?15:42,dx=d+2+(j?89-ww:0);rect(c,dx,y-174,ww,165,'#b9c7c4','#6b7e85');if(ww>18)windowBox(c,dx+4,y-166,ww-8,64)}R(c,d-1,y-181,93,4,'#e3d7b8')}for(let X=x+70;X<x+w;X+=245){E(c,X,y-2,18,11,'#303743');E(c,X+45,y-2,18,11,'#303743')}}
function scene(c,p,t,actors,x0,x1){const vis=(a,w)=>a+w>x0-220&&a<x1+220;
 grad(c,0,-330,WIDTH,330,'#8eacc4','#f1c7a2');R(c,0,0,WIDTH,920,'#3d414e');
 // Structural cutaway: three stacked switchbacks, then B3 concourse and B4 platform.
 if(vis(0,550)){shaft(c,40,8,510,552);for(let i=0;i<4;i++)tower(c,i*145-20,0,120,185+rand(i+7)*90,i);tile(c,0,0,100,50,'#b5aa9f');tree(c,44,0,105);sign(c,92,-151,265,'지하철 · 2호선','#356d8a','SUBWAY · Entrance 1');zig(c,100,0,480,180);zig(c,480,180,120,370);zig(c,120,370,500,560);for(const [xx,yy] of [[480,180],[120,370]]){rect(c,xx-29,yy,58,11,'#b3b7b1','#68727d');sign(c,xx-64,yy-155,123,yy===180?'B1 ↓':'B2 ↓','#527d79')}}
 if(vis(500,1350)){station(c,500,560,1350,'B3  ·  개찰구 / 대합실');for(let i=0;i<2;i++)kiosk(c,520+i*57,560);reader(c,735,560,p.n===3&&p.gateOpen||p.n>=4);reader(c,803,560,0);cu(c,1000,560);advert(c,1410,385,107,104,'아침 한 잔');advert(c,1625,385,120,104,'학교 가는 길');sign(c,1650,355,165,'승강장  ↓','#4d777c')}
 if(vis(1850,360)){shaft(c,1850,561,360,229);zig(c,1850,560,2210,790);sign(c,1880,445,145,'B4 승강장','#4d777c')}
 if(vis(2210,670)){platform(c,2210,790,670,'2호선  ·  학교 방면');advert(c,2240,615,126,96,'안전하게 타세요');sign(c,2510,598,228,'열차 도착 안내','#426d79',p.n===7&&p.t>.42&&!p.wrong?'TRAIN ARRIVING':'열차를 기다려 주세요');c.save();c.beginPath();c.rect(2210,548,670,242);c.clip();let arrived=p.n===8||p.n===7&&p.t>.18&&!p.wrong;if(arrived){let tx=p.n===8?2359:mix(3200,2359,smooth(clamp((p.t-.18)/.67)));trainBody(c,tx,790,780,t,p.n===8||p.t>.88?1:0)}c.restore()}
 if(vis(2880,1070)&&!(p.n===8&&p.t<.62)&&!(p.n>=11&&!p.overview)){carriage(c,2880,790,1070,t);for(let X=2900;X<3940;X+=41)handle(c,X,612,.12*Math.sin(t*3+X*.07));for(let X=3200;X<3910;X+=380){R(c,X,580,13,210,'#4c5b69');R(c,X+3,588,7,196,'#8d9e9f')}sign(c,3070,596,224,'다음 역 · 학교앞','#4b6671');if(actors){ambientNPC(c,'businessman',3150,790,t,1,7,p,{stationary:true,onTrain:true});ambientNPC(c,'grandma',3400,790,t,1,9,p,{stationary:true,onTrain:true});ambientNPC(c,'commuter',3720,790,t,-1,12,p,{stationary:true,onTrain:true})}}
 if(p.n>=11&&!p.overview&&vis(3650,600)){destinationPlatform(c,p,t)}else if(vis(3950,300)){platform(c,3950,790,300,'학교앞 · 도착');sign(c,3980,602,218,'내리는 문  →','#527a72')}
 if(vis(4250,430)){shaft(c,4250,560,430,230);zig(c,4250,790,4680,560)}
 if(vis(4680,390)){station(c,4680,560,390,'나가는 곳 · EXIT');reader(c,4895,560,p.n===12&&p.gateOpen||p.n>=13);sign(c,4700,381,160,'교통카드 태그','#466e78')}
 if(vis(5070,690)){shaft(c,5000,0,560,560);zig(c,5070,560,5460,280);zig(c,5460,280,5100,0);for(let j=0;j<4;j++)tower(c,5070+j*170,0,128,170+rand(j+8)*120,j+20);tile(c,5100,0,660,53,'#b6aa99');tree(c,5570,0,115);sign(c,5270,-130,174,'학교  →','#42766b','SCHOOL');sign(c,5320,125,160,'출구  ↑','#4e7675')}
 if(actors){
 const people=[['attendant',660,560,1,1],['clerk',1225,560,-1,4],['businessman',1470,560,1,6],['commuter',1750,560,-1,8],['attendant',4800,560,1,10],['grandma',4110,790,1,11]];
 for(const [k,x,y,dir,seed] of people)if(vis(x-80,160)){
  let opt={};
  if(k==='attendant'&&((seed===1&&p.n===3)||(seed===10&&p.n===12))&&p.phone)opt={interaction:p.gateOpen?'point':'check',line:p.gateOpen?'감사합니다!':'학생, 여기에 태그하면 돼요.',phase:p.phase};
  if(k==='clerk'&&p.n===4&&p.buying)opt={interaction:p.t>.55?'handOver':'scan',line:p.t>.55?(p.boyRoute?'감사합니다! 맛있게 드세요.':'감사합니다! 맛있게 드세요.'):'천오백 원입니다.',phase:p.phase};
  ambientNPC(c,k,x,y,t,dir,seed,p,opt)
 }
 if(vis(1490,250))ambientNPC(c,'cleaner',1590,560,t,1,5,p,{size:124})
}
 // Contact indicators stay at the actual card readers rather than jumping the gate.
 if(p.phone&&p.gateOpen){let x=p.n===3?740:4900;T(c,'삑!  ✓',x-8,p.y-104,'#d6efb3',14)}
 if(p.buying&&p.t>.55)T(c,'결제 완료',1125,448,'#e8ecd1',13);if(p.searching)npcBubble(c,p.x,p.y-118,'아, 교통카드 어디 갔지?');
 if(p.denied&&(p.n===3||p.n===12))T(c,'다시 태그해 주세요',p.x+8,p.y-125,'#ffad9e',14);
}
// Separate shots: the carriage is never composited with the station during gameplay.
function shotCamera(o,x,y){
 const scale=Math.max(o.scale,o.width/1050,o.height/580);
 const left=x-o.width/scale*.5,top=y-o.height/scale*.76;
 g.setTransform(1,0,0,1,0,0);R(g,0,0,o.width,o.height,'#343744');
 g.setTransform(scale,0,0,scale,-left*scale,-top*scale);g.imageSmoothingEnabled=false;
 return {left,right:left+o.width/scale,top,scale}
}
function fadeBlack(o,alpha){
 if(alpha<=0)return;g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=clamp(alpha);R(g,0,0,o.width,o.height,'#000');g.restore()
}
function doorway(c,x,y,open){
 const w=45;
 // The actual door panels slide apart; only the opening shows the platform beyond.
 rect(c,x,y-176,w,176,'#7d9296','#69777d');
 R(c,x+3,y-172,w-6,169,'#9ba8a3');
 R(c,x+3,y-155,w-6,4,'#f6e6bf');R(c,x+3,y-137,w-6,1,'#748b8c');
 for(let j=0;j<6;j++)R(c,x+3,y-16+j*2,w-6,1,j%2?'#a9a097':'#c5bca8');
 const panel=Math.round(21-17*clamp(open));
 for(let j=0;j<2;j++){
  const dx=j?x+w-2-panel:x+2;
  rect(c,dx,y-173,panel,170,'#aabbb8','#677981');
  if(panel>=11)windowBox(c,dx+3,y-165,panel-6,60);
 }
 R(c,x,y-2,w,2,'#d8d3c0')
}
function interiorView(o,p,centre=p.x,opening=0){
 const cam=shotCamera(o,centre,790),t=o.clock||0;
 // Extend the tiled carriage past both camera edges. Use the same 182px door pitch
 // as the original map so the alighting doorway stays at its real coordinates.
 const start=2880+Math.floor((cam.left-190-2880)/182)*182;
 const width=Math.ceil((cam.right-start+190)/182)*182;
 R(g,cam.left-2,cam.top-2,cam.right-cam.left+4,800,'#3d414e');
 carriage(g,start,790,width,p.n===10?0:t);
 for(let x=start+24;x<start+width;x+=41)handle(g,x,612,.08*Math.sin(t*3+x*.07));
 for(let x=2820;x<4300;x+=380){R(g,x,580,13,210,'#4c5b69');R(g,x+3,588,7,196,'#8d9e9f')}
 sign(g,Math.round(centre-105),596,224,p.wrongStop?(p.n===10?'다음역 · 도착':'학교앞 · 통과'):(p.n===10?'학교앞 · 도착':'다음 역 · 학교앞'),'#4b6671');
 if(opening>0)doorway(g,3570,790,opening);
 if(o.actor){
  ambientNPC(g,'businessman',3150,790,t,1,7,p,{stationary:true,onTrain:true});
  ambientNPC(g,'grandma',3400,790,t,1,9,p,{stationary:true,onTrain:true});
  ambientNPC(g,'commuter',3720,790,t,-1,12,p,{stationary:true,onTrain:true});
  player(g,p,o.character||'girl')
 }
 return cv
}
function destinationPlatform(c,p,t){
 platform(c,3650,790,600,'학교앞 · 도착');
 c.save();c.beginPath();c.rect(3650,548,600,242);c.clip();
 trainBody(c,3713,790,740,t,1);
 c.restore();
 sign(c,3980,602,218,'내리는 문  →','#527a72')
}
function arrivalExterior(o,p){
 const cam=shotCamera(o,4085,790),t=o.clock||0;
 platform(g,Math.floor(cam.left)-20,790,Math.ceil(cam.right-cam.left)+40,p.wrongStop?'다음역 · 도착':'학교앞 · 도착');
 // Identical 4079.5 door centre as the character's exit pose.
 trainBody(g,3713,790,980,t,1);
 if(o.actor){ambientNPC(g,'grandma',4210,790,t,1,11,p,{stationary:true});player(g,p,o.character||'girl')}
 return cv
}
function travelShot(o,p){const w=o.width,h=o.height,sc=Math.min(w/800,h/450),t=p.t,clock=o.clock||0;
 g.setTransform(sc,0,0,sc,(w-800*sc)/2,(h-450*sc)/2);R(g,0,0,800,450,'#242a38');
 const speed=Math.sin(Math.PI*t)*.9+.1,shift=t*4200;
 if(t<.50){grad(g,0,0,800,450,'#343b48','#232631');for(let i=-2;i<14;i++){let x=((i*105-shift)%1260+1260)%1260-140;R(g,x,35,12,335,'#565d68');R(g,x+12,45,3,310,'#737a79');R(g,x+22,82,60,5,'#f1d7a0');L(g,x,335,x+90,335,'#8c8b86',3)}for(let i=0;i<11;i++){let y=367+i*8;L(g,0,y,800,y,'#606674',i%3===0?3:1)}g.save();g.translate(30+Math.sin(t*9)*2,3*Math.sin(t*82)*speed);trainBody(g,0,340,900,clock,0);g.restore();for(let i=0;i<12;i++){let x=((i*97-shift*1.3)%900+900)%900;R(g,x,70+i%5*52,48+speed*92,1,'#e7d6ad56')}T(g,'2호선  ·  이동 중',28,34,'#f5e2c0',17)}
 else{g.save();g.translate(0,Math.sin(t*130)*2*speed);carriage(g,0,345,800,shift/40);for(let x=22;x<780;x+=41)handle(g,x,167,.25*Math.sin(t*34+x*.07)*speed);sign(g,290,132,204,p.wrongStop?(t>.86?'다음역 · 도착':'학교앞 · 통과'):(t>.86?'학교앞 · 도착':'다음 역 · 학교앞'),'#4b6671');if(o.actor){ambientNPC(g,'businessman',185,345,clock,1,7,p,{stationary:true,onTrain:true,playerX:390});ambientNPC(g,'grandma',560,345,clock,1,9,p,{stationary:true,onTrain:true,playerX:390});player(g,{x:390,y:345,n:9,t,phase:t,act:p.wrongStop&&t<.84?'sleep':'idle',dir:1},o.character||'girl');if(p.wrongStop&&t>.62&&t<.80)npcBubble(g,390,235,'쿨쿨…');if(p.wrongStop&&t>.86)npcBubble(g,390,235,'헉! 내릴 역 지나쳤잖아!')}g.restore();for(let i=0;i<4;i++)R(g,0,352+i*2,800,1,'#353e4b')}
 const fade=t<.035?1-t/.035:t>.96?(t-.96)/.04:0;if(fade>0){g.globalAlpha=clamp(fade);R(g,0,0,800,450,'#202432');g.globalAlpha=1}return cv
}
const normal={
 ready:true,
 metadata(){return {artRevision:'Subway Mayhem · isolated carriage / alighting V9',width:WIDTH,height:1260,top:-340,roomHeight:220,checkpoints,routes,floorLabels:[{y:0,label:'Street'},{y:180,label:'B1'},{y:370,label:'B2'},{y:560,label:'B3 Concourse'},{y:790,label:'B4 Platform / train'}],assets:Object.keys(art),sequences:seq,school:false,animationFPS:{}}},
 getFrames(k){return art[k]||[]},duration(n,wrong){return wrong?850:times[n]||1500},liftCamera(n,t,character){let p=pose(n,t,false,character);return{x:p.x,y:p.y}},
 render(o){cv.width=o.width;cv.height=o.height;g.setTransform(o.scale,0,0,o.scale,-o.x*o.scale,-o.y*o.scale);g.imageSmoothingEnabled=false;const n=clamp(o.stage,0,15),p=o.animate&&n<15?pose(n,o.phase,o.wrong,o.character):{x:stops[n][0],y:stops[n][1],n,t:0,act:'idle',phase:0,rot:0};const overview=o.scale<.45&&!o.animate;p.overview=overview;p.boyRoute=o.character==='boy';p.wrongStop=!!o.wrongStop;p.returnTrain=!!o.returnTrain;
 if(n===9&&o.animate&&!o.wrong&&o.phase>0&&o.phase<.99)return travelShot(o,p);
 if(n===8&&o.animate&&!o.wrong){
  const t=o.phase,inside=t>=.62;
  if(inside)interiorView(o,{...p,n:9},3020);
  else{
   const cam=shotCamera(o,2523,790);
   scene(g,p,o.clock||0,o.actor,cam.left,cam.right);
   if(o.actor)player(g,p,o.character||'girl');
  }
  fadeBlack(o,t<.43?0:t<.58?smooth((t-.43)/.15):t<.69?1:t<.88?1-smooth((t-.69)/.19):0);
  return cv
 }
 // Stay in the isolated carriage while answering or retrying the travel/exit question.
 if(n===9&&!overview)return interiorView(o,p,3020);
 if(n===10&&!overview){
  if(!o.animate||o.wrong)return interiorView(o,p,3600);
  const t=o.phase;
  if(t<.60)interiorView(o,p,3600,p.doorOpen||0);
  else arrivalExterior(o,p);
  fadeBlack(o,t<.44?0:t<.57?smooth((t-.44)/.13):t<.66?1:t<.84?1-smooth((t-.66)/.18):0);
  return cv
 }
 scene(g,p,o.clock||0,o.actor,o.x,o.x+o.width/o.scale);if(o.actor)player(g,p,o.character||'girl');return cv}
};
// Jihoon's route shares the map and approved art, but has its own 22-step story.
// Extra shots deliberately reuse the station geometry as a different station after a fade.
const boySteps=[
 [0,'Somersault down the entrance stairs'],[1,'Quick vault down the switchback'],[2,'Flying somersault into the concourse'],
 [3,'Forgot the card! Pay with the phone'],[4,'Buy triangle kimbap at CU'],[5,'Eat the kimbap in one bite'],[6,'Rush down to the platform'],
 ['miss','Miss the first train'],['help','Help the cleaner'],[7,'Wait for the next train'],[8,'Board the train'],
 [9,'Doze off — miss the school stop'],[10,'Get off one stop too far'],['transfer','Find the opposite platform'],['returnArrival','Wait for the return train'],
 [8,'Board the return train'],[9,'Ride back to the school stop'],[10,'Get off at the correct station'],
 [11,'Race upstairs'],[12,'Tap out with your phone'],[13,'Leap up the escalator'],[14,'Final somersault into daylight']
];
const extras={
 miss:{x:2210,y:790,ms:3900},help:{x:2480,y:790,ms:3500},transfer:{x:4250,y:790,ms:4300},returnArrival:{x:2210,y:790,ms:3600}
};
const boyCheckpoints=boySteps.map(([id,title])=>{const q=typeof id==='number'?checkpoints[id]:extras[id];return{x:q.x,y:q.y,f:q.y>=750?4:q.y>=500?3:q.y>=350?2:q.y>=150?1:0,title}}).concat([{...checkpoints[15],title:'Finish — made it to school!'}]);
const boyRoutes=boySteps.map(([id,title],i)=>({kind:typeof id==='number'?kinds[id]:id,title,x:boyCheckpoints[i+1].x,f:boyCheckpoints[i+1].f,grammar:'Present simple · negatives and questions'}));
function boyExtraPose(id,t,wrong){
 const q=extras[id],u=smooth(t),p={x:q.x,y:q.y,n:7,t,phase:t,act:'idle',dir:1,wrong,boyRoute:true};
 if(wrong)return p;
 if(id==='miss'){p.x=mix(2210,2480,smooth(clamp(t/.48)));p.act=t<.48?'run':t<.78?'hit':'idle'}
 if(id==='help'){p.x=2480+Math.sin(Math.PI*t)*40-270*smooth(clamp((t-.40)/.60));p.dir=t<.35?1:-1;p.act=t<.12||t>.95?'idle':'run'}
 if(id==='transfer'){
  if(t<.47){p.x=mix(4250,4450,smooth(t/.47));p.y=mix(790,665,smooth(t/.47));p.n=11;p.act='run'}
  else {p.x=mix(2010,2210,smooth(clamp((t-.60)/.40)));p.y=mix(665,790,smooth(clamp((t-.60)/.40)));p.n=7;p.act='run'}
 }
 if(id==='returnArrival'){p.x=mix(2210,2480,smooth(clamp(t/.22)));p.act=t<.22?'run':'idle'}
 return p
}
function boyExtra(o,id){
 const t=o.animate?clamp(o.phase):0,wrong=o.wrong&&o.animate,p=boyExtraPose(id,t,wrong),clock=o.clock||0;
 if(id==='transfer'){
  const cam=shotCamera(o,p.x,p.y);
  if(t<.47){
   platform(g,3650,790,600,'다음역 · 도착');shaft(g,4250,560,430,230);zig(g,4250,790,4680,560);
   sign(g,4260,570,170,'반대편 승강장 ↑','#4d777c');if(o.actor){ambientNPC(g,'grandma',4110,790,clock,1,11,p);player(g,p,'boy')}
  }else{station(g,1850,560,360,'반대편 승강장');shaft(g,1850,561,360,229);zig(g,1850,560,2210,790);platform(g,2210,790,670,'2호선 · 학교앞 방면');if(o.actor)player(g,p,'boy')}
  fadeBlack(o,t<.32?0:t<.44?smooth((t-.32)/.12):t<.60?1:t<.77?1-smooth((t-.60)/.17):0);return cv
 }
 const cam=shotCamera(o,id==='help'?p.x:2480,790);
 platform(g,Math.floor(cam.left)-20,790,Math.ceil(cam.right-cam.left)+40,id==='returnArrival'?'2호선 · 학교앞 방면':'2호선 · 승강장');
 sign(g,2505,598,210,id==='miss'?'열차 출발':'열차 도착 안내','#426d79',id==='help'?'PLEASE WAIT':id==='returnArrival'?'RETURN TRAIN':'NEXT TRAIN');
 if(id==='miss'&&(!o.animate||wrong||t<.83)){
  const tx=wrong||!o.animate?2359:2359+smooth(clamp((t-.14)/.69))*1500;
  trainBody(g,tx,790,1000,clock,wrong||!o.animate?1:0)
 }
 if(id==='returnArrival'&&!wrong&&t>.18){const tx=mix(3800,2359,smooth(clamp((t-.18)/.68)));trainBody(g,tx,790,1000,clock,t>.86?1:0)}
 if(id==='help'){
  const m=p.x+62;cleaner(g,m,790);if(o.actor)actor(g,'cleaner',m+18,790,clock,p.dir,t<.28?'brake':'drive',100);
  if(t<.28){const blink=Math.floor(clock*5)%2===0;if(blink)T(g,'!',m+20,690,'#f9ad82',20);for(let j=0;j<3;j++)R(g,m-22+j*7,739-j*5,3,3,'#b3b6b6')}
  else if(t<.46)T(g,'✓',m+20,690,'#c6f0a9',20);
  if(o.actor&&t>.28&&t<.76)npcBubble(g,m,665,'어? 고쳤네! 아이고, 학생 덕분에 살았다! 고마워!')
 }
 if(o.actor){player(g,p,'boy');if(id==='miss'&&t>.56&&!wrong)npcBubble(g,p.x,670,'아, 놓쳤잖아!');if(id==='returnArrival'&&t>.7&&!wrong)npcBubble(g,p.x,670,'이번엔 맞는 열차야!')}
 return cv
}
return {
 ...normal,
 metadata(character){const m=normal.metadata();return character==='boy'?{...m,artRevision:'Jihoon · Wrong Train! V12 · Korean dialogue',checkpoints:boyCheckpoints,routes:boyRoutes}:m},
 duration(n,wrong,character){if(character!=='boy')return normal.duration(n,wrong);const id=boySteps[n]?.[0];return wrong?850:typeof id==='number'?normal.duration(id,false):extras[id]?.ms||1500},
 liftCamera(n,t,character){if(character!=='boy')return normal.liftCamera(n,t,character);const id=boySteps[n]?.[0];return typeof id==='number'?normal.liftCamera(id,t,'boy'):extras[id]?boyExtraPose(id,t,false):boyCheckpoints[n]},
 render(o){speechSink=typeof o.onSpeech==='function'?o.onSpeech:null;if(o.character!=='boy')return normal.render(o);
  const id=boySteps[o.stage]?.[0];if(id===undefined)return normal.render({...o,stage:15,animate:false});
  if(typeof id==='number')return normal.render({...o,stage:id,wrongStop:o.stage===11||o.stage===12,returnTrain:o.stage>=15&&o.stage<=17});
  // Keep the editor's fit-map overview available for the reused station geometry.
  if(o.scale<.45&&!o.animate)return normal.render({...o,stage:id==='transfer'?11:7});
  cv.width=o.width;cv.height=o.height;return boyExtra(o,id)
 }
};
};
