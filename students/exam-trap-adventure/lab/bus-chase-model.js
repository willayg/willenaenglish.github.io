/* Jihoon bus chase: editable Studio scene model, not a live student level. */
window.build_bus_chase=function(canvas){
 const g=canvas.getContext('2d'),WIDTH=5100,RH=420,G=0;
 const route=[
 {
  "kind": "rescue",
  "title": "PULL THE OLD MAN AWAY FROM THE MOPED",
  "x": 520,
  "y": 0,
  "ms": 3200
 },
 {
  "kind": "shortcut",
  "title": "MISS THE BUS · JUMP ONTO A CAR",
  "x": 920,
  "y": -55,
  "ms": 2200
 },
 {
  "kind": "cars",
  "title": "SPRINT ACROSS THE CAR ROOFS",
  "x": 1240,
  "y": -55,
  "ms": 2000
 },
 {
  "kind": "roofjump",
  "title": "LEAP FROM A VAN TO THE CAFÉ ROOF",
  "x": 1540,
  "y": -116,
  "ms": 2100
 },
 {
  "kind": "roofrun",
  "title": "RUN ACROSS THE SHOP ROOFS",
  "x": 1840,
  "y": -116,
  "ms": 1900
 },
 {
  "kind": "roofgap",
  "title": "SOMERSAULT OVER THE ROOFTOP GAP",
  "x": 2150,
  "y": -116,
  "ms": 2000
 },
 {
  "kind": "roofdrop",
  "title": "SPIN DOWN FROM THE BUILDING",
  "x": 2480,
  "y": 0,
  "ms": 2050
 },
 {
  "kind": "approach",
  "title": "ALMOST CATCH THE BUS",
  "x": 2840,
  "y": 0,
  "ms": 1900
 },
 {
  "kind": "savebaby",
  "title": "FLYING KICK · SAVE THE BABY · GRAB THE BUS",
  "x": 3180,
  "y": -38,
  "ms": 3500
 },
 {
  "kind": "climb",
  "title": "PULL YOURSELF ONTO THE BUS ROOF",
  "x": 3460,
  "y": -93,
  "ms": 2100
 },
 {
  "kind": "redlight",
  "title": "STAND ON THE ROOF AS THE BUS STOPS",
  "x": 3740,
  "y": -93,
  "ms": 2350
 },
 {
  "kind": "roofwalk",
  "title": "WALK TO THE FRONT OF THE BUS",
  "x": 3830,
  "y": -93,
  "ms": 1600
 },
 {
  "kind": "swingin",
  "title": "SWING DOWN THROUGH THE FRONT DOOR",
  "x": 4200,
  "y": 0,
  "ms": 2700
 },
 {
  "kind": "scan",
  "title": "TAP THE TRANSIT CARD",
  "x": 4490,
  "y": 0,
  "ms": 2200
 },
 {
  "kind": "jimin",
  "title": "MEET JIMIN · DID YOU STUDY?",
  "x": 4800,
  "y": 0,
  "ms": 3200
 }
];
 const checkpoints=[{x:100,y:0,f:0},...route.map(q=>({x:q.x,y:q.y,f:0}))],original=checkpoints.map(q=>({...q}));
 const stops=[{x:520,num:1}];
 let sprites=[],stunts=[],back=null,seq={},stuntSeq={},anchors=new WeakMap(),npcArt={},mopedFrames=[];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),rnd=n=>{let v=Math.sin(n*127.1+71.3)*43758.5453;return v-Math.floor(v)};
 const R=(c,x,y,w,h,col)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const L=(c,x,y,X,Y,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const E=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const P=(c,pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const T=(c,t,x,y,col='#eef2ed',size=12)=>{c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=col;c.fillText(t,x,y)};
 function tower(c,x,w,h,seed,kind){
  let y=-65-h;const shades=kind?['#8a9caa','#c0c9cd','#526f84']:['#7296aa','#b2cad4','#42677d'];
  R(c,x+10,y+6,w,h,'#7890a0');R(c,x,y,w,h,shades[0]);R(c,x+5,y+5,w-10,h-5,shades[2]);R(c,x,y,w,6,shades[1]);
  for(let yy=y+12;yy<-72;yy+=19){for(let xx=x+10;xx<x+w-14;xx+=24){R(c,xx,yy,19,14,rnd(seed+yy*3+xx)>.76?'#c4d5d7':shades[0]);R(c,xx,yy,19,2,'#d1dce0');R(c,xx+17,yy,2,14,'#50728a')}}
  for(let xx=x+4;xx<x+w;xx+=72)R(c,xx,y+5,3,h-5,'#d2d8d8');
  R(c,x+w-6,y+4,6,h-4,'#a6b6bc');R(c,x+w*.36,y-16,w*.28,16,'#82949f');
 }
 function shop(c,x,w,name,kind){const top=-116;R(c,x,top,w,116,'#b4b4ac');R(c,x+3,top+5,w-6,25,kind?'#415b68':'#e7dfd1');T(c,name,x+12,top+22,kind?'#f1efe4':'#35444e',14);
  R(c,x+6,top+35,w-12,72,'#344e5c');for(let xx=x+8;xx<x+w-12;xx+=33){R(c,xx,top+38,28,64,'#779ca7');R(c,xx+3,top+40,3,60,'#a8c4cb');P(c,[[xx,top+80],[xx+28,top+56],[xx+28,top+62],[xx,top+86]],'#a0b6b9');}R(c,x+w*.46,top+38,29,70,'#233942');R(c,x+w*.46+3,top+41,23,63,'#7b9a9e');R(c,x,top+108,w,8,'#737f81');
 }
 function tree(c,x,y,seed){R(c,x-5,y-103,10,103,'#69665a');L(c,x,y-57,x-27,y-95,'#756d5e',5);L(c,x,y-60,x+30,y-104,'#756d5e',5);for(let j=0;j<23;j++){let a=rnd(seed+j*5),b=rnd(seed+j*5+1);E(c,x+(a-.5)*95,y-77-b*58,16+rnd(seed+j)*15,15,['#4c8069','#669777','#91aa73','#b5c58a'][j%4])}}
 function planter(c,x,y,w=106){R(c,x,y-30,w,30,'#899a9d');R(c,x-4,y-31,w+8,7,'#d4d6ce');for(let j=0;j<w;j+=13)E(c,x+j,y-31,13,13+rnd(x+j)*9,['#5b896b','#85a278','#a3b883'][j%3]);R(c,x+4,y-9,w-8,3,'#6d7c81')}
 function bench(c,x,y){R(c,x,y-24,94,7,'#9d7052');R(c,x,y-45,94,9,'#b58d64');R(c,x+8,y-18,7,18,'#455969');R(c,x+80,y-18,7,18,'#455969')}
 function pole(c,x){R(c,x,-162,5,162,'#667e88');R(c,x,-164,47,5,'#667e88');R(c,x+37,-165,17,7,'#b5cbd0')}
 function shelter(c,x,n){R(c,x-85,-102,171,5,'#526b78');R(c,x-92,-110,188,9,'#b8d7de');R(c,x-83,-101,5,101,'#617b88');R(c,x+80,-101,5,101,'#617b88');R(c,x-79,-98,158,84,'#a9d2d54a');for(let j=0;j<3;j++)R(c,x-78+j*54,-98,2,84,'#a9bec5');R(c,x-57,-25,108,6,'#8195a0');R(c,x-49,-19,4,19,'#637784');R(c,x+44,-19,4,19,'#637784');R(c,x+101,-113,5,113,'#627d8d');R(c,x+84,-143,39,31,'#e8f1eb');R(c,x+87,-140,33,24,'#246ba6');T(c,'BUS',x+91,-124,'#fff',11);R(c,x-72,-91,115,18,'#243944');T(c,'정류장 '+n,x-64,-78,'#e1ebed',12);R(c,x-18,-62,75,17,'#213743');T(c,n===3?'도착':'곧 출발',x-11,-50,'#f0d38e',11)}
 function crosswalk(c,x){for(let i=0;i<9;i++)R(c,x+i*18,20,11,87,'#e5e8e6');R(c,x-5,-7,170,8,'#e8bf55');for(const off of [0,160]){R(c,x+off,-130,5,130,'#6b7b82');R(c,x+off-10,-134,24,48,'#25353c');E(c,x+off+2,-122,6,6,'#61716e');E(c,x+off+2,-98,6,6,'#50c584')}}
 function bus(c,x,doors=false){
  const y=0,w=252,h=93;E(c,x+126,y+9,121,10,'#31434a50');
  R(c,x+3,y-h+7,w-6,h-13,'#235b91');R(c,x,y-h+13,w,h-25,'#2875bd');R(c,x+9,y-h,w-19,12,'#dce5e3');R(c,x+6,y-h+10,w-12,8,'#f0f3ea');
  R(c,x+9,y-h+22,w-18,37,'#243d50');for(let j=0;j<5;j++){R(c,x+13+j*37,y-h+25,33,31,'#82a6b8');R(c,x+14+j*37,y-h+26,31,4,'#bcd2d7');L(c,x+16+j*37,y-h+53,x+43+j*37,y-h+30,'#a6c3ce',2)}
  R(c,x+200,y-h+21,42,40,'#6f96ab');R(c,x+235,y-h+23,11,37,'#adc9d2');
  for(const dx of [53,198]){E(c,x+dx,y-5,17,17,'#26323c');E(c,x+dx,y-5,10,10,'#a7b1b5');E(c,x+dx,y-5,5,5,'#55626e')}
  R(c,x+181,y-h+19,31,65,doors?'#17252e':'#2c4b64');if(!doors){R(c,x+184,y-h+24,12,33,'#91aeba');R(c,x+198,y-h+24,11,33,'#91aeba')}else R(c,x+184,y-15,25,5,'#dfc798');
  R(c,x+8,y-25,w-16,5,'#e8efed');T(c,'간선버스',x+79,y-33,'#fff',14);R(c,x+215,y-h+4,28,14,'#192c36');T(c,'340',x+218,y-h+15,'#f5d575',10);R(c,x+244,y-31,7,8,'#f2e4ae');R(c,x+2,y-31,6,7,'#ba594c')
 }
 function npc(c,x,y,seed,t=0){let h=62+rnd(seed)*15,skin=['#e0b49b','#c89881','#f0cbb0'][seed%3],coat=['#354957','#68737d','#b4ab94','#37485e','#8e796f'][seed%5];E(c,x,y+1,12,3,'#28394a42');let swing=Math.sin(t*12+seed)*5;L(c,x-4,y-h*.35,x-6+swing,y-2,'#35404a',7);L(c,x+4,y-h*.35,x+7-swing,y-2,'#35404a',7);R(c,x-12,y-h*.75,24,h*.43,coat);L(c,x-10,y-h*.67,x-16,y-h*.4,coat,6);L(c,x+10,y-h*.67,x+16,y-h*.47,coat,6);E(c,x,y-h+10,10,13,skin);P(c,[[x-11,y-h+10],[x-11,y-h],[x+6,y-h-3],[x+12,y-h+4],[x+8,y-h+9]],'#32343a');R(c,x+13,y-h*.45,12,17,'#6c523e');}
 function cyclist(c,x,y,seed){const w=18;for(const dx of [-25,25]){E(c,x+dx,y-w,w,w,'#35414c');E(c,x+dx,y-w,w-3,w-3,'#b2c2c6');E(c,x+dx,y-w,w-5,w-5,'#6c8794')}L(c,x-25,y-w,x-6,y-41,'#d2a457',4);L(c,x-6,y-41,x+5,y-w,'#d2a457',4);L(c,x+5,y-w,x+25,y-w,'#d2a457',4);L(c,x+25,y-w,x+17,y-44,'#d2a457',4);L(c,x-25,y-w,x+5,y-w,'#d2a457',3);L(c,x-6,y-41,x+17,y-44,'#d2a457',3);L(c,x+17,y-44,x+28,y-47,'#31434c',4);R(c,x-14,y-45,15,4,'#36444b');L(c,x-4,y-49,x+7,y-28,'#354751',7);L(c,x+7,y-28,x+5,y-18,'#354751',6);L(c,x-4,y-49,x+7,y-69,'#597d6d',15);L(c,x+7,y-64,x+25,y-47,'#597d6d',6);E(c,x+14,y-78,9,11,'#d8b39c');E(c,x+12,y-84,11,6,'#536b8d');R(c,x-16,y-67,13,17,'#b39b71')}
 function trolley(c,x){R(c,x,-36,56,27,'#858d92');R(c,x+4,-31,48,18,'#cba37a');R(c,x+8,-54,32,22,'#b99067');L(c,x-2,-10,x-12,-52,'#657784',4);E(c,x+6,-5,5,5,'#35414a');E(c,x+48,-5,5,5,'#35414a')}
 function createBackdrop(){back=document.createElement('canvas');back.width=WIDTH;back.height=RH+115;const c=back.getContext('2d');c.translate(0,RH);let sky=c.createLinearGradient(0,-RH,0,0);sky.addColorStop(0,'#a0c6dc');sky.addColorStop(1,'#e3e6da');R(c,0,-RH,WIDTH,RH+115,sky);
  for(let i=0;i<45;i++){const x=i*118-35,w=90+rnd(i)*78,h=130+rnd(i+42)*190;R(c,x,-70-h,w,h,'#a4bac5');R(c,x+8,-70-h+8,w-16,h-8,'#b6c8ce');for(let j=0;j<6;j++)R(c,x+10+j*13,-70-h+12,6,h-14,'#9cb4c2')}
  let x=0,i=0;while(x<WIDTH){let w=150+rnd(i+10)*130,h=205+rnd(i+24)*148;tower(c,x,w,h,i,i%3===0);x+=w+14;i++}
  R(c,0,-45,WIDTH,48,'#bfc7c5');R(c,0,-12,WIDTH,12,'#d0d4ce');for(let xx=0;xx<WIDTH;xx+=34){L(c,xx,-45,xx,0,'#a2afb0',1)}for(let y=-40;y<0;y+=13)L(c,0,y,WIDTH,y,'#aab5b4');
  R(c,0,0,WIDTH,12,'#d5d9d2');R(c,0,12,WIDTH,103,'#465963');R(c,0,13,WIDTH,3,'#344852');R(c,0,70,WIDTH,2,'#c9ad67');R(c,0,73,WIDTH,2,'#c9ad67');for(let xx=0;xx<WIDTH;xx+=118)R(c,xx,94,57,3,'#b2c0c1');
  const shops=[[330,140,'커피',1],[485,146,'약국',0],[1110,155,'카페',1],[1280,150,'편의점',0],[1455,150,'베이커리',1],[1640,165,'커피',0],[1830,155,'식당',1],[3370,150,'카페',0],[3540,160,'편의점',1],[3770,160,'커피',0],[3990,150,'식당',1]];
  shops.forEach(a=>shop(c,...a));for(const xx of [730,1380,2020,2800,3480,4110,4800])pole(c,xx);
  for(const xx of [310,690,1190,1740,2090,2830,3180,3660,4160,4880])tree(c,xx,-14,xx);
  // subway exit canopy
  R(c,15,-75,190,75,'#8da5b0');R(c,23,-70,173,66,'#364e61');for(let j=0;j<6;j++)R(c,29+j*21,-65+j*7,125-j*14,4,'#a8bac2');R(c,9,-90,205,12,'#a9c5cc');R(c,16,-90,6,90,'#718c97');R(c,203,-90,6,90,'#718c97');R(c,190,-120,7,120,'#506d85');R(c,176,-146,34,27,'#296a9f');T(c,'지하철',179,-129,'#fff',10);
  planter(c,472,-4);planter(c,1120,-4,86);R(c,1487,-84,71,84,'#647b87');R(c,1492,-79,61,58,'#d6e2d9');T(c,'COFFEE',1497,-48,'#426575',11);trolley(c,1830);
  crosswalk(c,3880);shelter(c,520,1);
  // Parked traffic forms an intentionally comic, elevated shortcut.
  for(const [xx,col] of [[730,'#aeb8c4'],[858,'#d4d6d0'],[986,'#476677'],[1114,'#9d8a79'],[1242,'#718b9f'],[1370,'#dae0db']])car(c,xx,col,xx===1370);
  for(const [xx,ww] of [[1450,154],[1615,165],[1790,155],[1990,158],[2150,160]]){R(c,xx,-120,ww,5,'#8c9b9d');R(c,xx-2,-117,ww+4,3,'#d9ded7')}
  R(c,3000,-265,110,5,'#667e8b');R(c,3004,-260,5,15,'#879ca5');R(c,3100,-260,5,15,'#879ca5');
  // setback corporate plaza with wide steps and a low wall
  R(c,2810,-54,506,54,'#b5c2c3');for(let j=0;j<5;j++){R(c,2810+j*22,-10-j*9,118-j*8,9,'#d5dbd7');R(c,2810+j*22,-2-j*9,118-j*8,2,'#7f9298')}
  R(c,3070,-52,205,52,'#a6b3b7');R(c,3067,-56,212,7,'#d2d9d9');planter(c,3160,-54,108);bench(c,3528,-3);planter(c,3730,-4);R(c,4330,-5,120,5,'#e2c35c');R(c,4720,-5,160,5,'#e2c35c');
 }
 function car(c,x,col,van=false){const top=van?-86:-55,w=125;E(c,x+w/2,4,58,5,'#34465055');P(c,[[x, -12],[x+7,-36],[x+30,-36],[x+43,top],[x+88,top],[x+108,-34],[x+w,-25],[x+w,-9],[x+4,-9]],col);P(c,[[x+44,top+4],[x+86,top+4],[x+100,-35],[x+33,-35]],'#577584');L(c,x+64,top+4,x+64,-35,'#c9d6d5',3);R(c,x+5,-23,w-10,3,'#e6e9e1');for(const dx of [25,100]){E(c,x+dx,-7,12,12,'#26353f');E(c,x+dx,-7,7,7,'#a7b1b4')}R(c,x+w-7,-24,6,6,'#f1e7ad')}
 function drawAtlas(c,im,x,y,size=96,mirror=false){if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}c.save();c.translate(x,y);if(mirror)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*foot,size,size);c.restore()}
 function person(c,id,x,y,frame=0,mirror=false){const im=npcArt[id]?.[frame]||npcArt[id]?.[0];if(im)drawAtlas(c,im,x,y,104,mirror);else npc(c,x,y,3)}
 function oldMan(c,x,y,t){person(c,'cleaner',x,y,t>.42&&t<.7?2:0);if(!npcArt.cleaner?.length){E(c,x,y-66,10,8,'#d5d1c4')}}
 function scooter(c,x,y,t){if(mopedFrames.length){const im=mopedFrames[Math.floor(t*16)%8];c.save();c.translate(x,y);c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-67,-114,134,134);c.restore()}else cyclist(c,x,y,1)}
 function baby(c,x,y){R(c,x-22,y-24,44,19,'#596d81');P(c,[[x-25,y-26],[x-20,y-44],[x+5,y-47],[x+17,y-26]],'#d7a1a6');R(c,x+15,y-31,5,21,'#6a7d8a');L(c,x+15,y-29,x+29,y-43,'#657885',3);E(c,x+8,y-29,9,8,'#ebc3a6');R(c,x+2,y-36,11,4,'#795a54');for(const dx of [-16,15]){E(c,x+dx,y-3,6,6,'#3c4852');E(c,x+dx,y-3,3,3,'#aab6b8')}}
 function fallingSign(c,t){const q=clamp(t/.47),hit=t>.47,x=hit?3105+420*clamp((t-.47)/.53):3050,y=hit?-102-105*Math.sin(Math.PI*clamp((t-.47)/.53))+100*clamp((t-.47)/.53):mix(-252,-105,q*q);c.save();c.translate(x,y);c.rotate(hit?-(t-.47)*12:q*.65);R(c,-52,-18,104,36,'#374e60');R(c,-48,-14,96,28,'#f0e1c8');T(c,'커피 전문점',-39,5,'#3d5360',12);c.restore()}
 const busX=[330,470,900,1250,1590,1910,2270,2620,2980,3180,3420,3650,3650,3650,3650,3650];
 function interior(c,n,t){const x=4080,w=1020;R(c,x,-240,w,252,'#d7d8d0');R(c,x,-240,w,30,'#b8c6c6');R(c,x,-205,w,107,'#586f7a');for(let i=0;i<5;i++){const xx=x+12+i*202;R(c,xx,-199,190,91,'#afc8d1');R(c,xx+3,-145,184,34,'#829fae');for(let j=0;j<4;j++)R(c,xx+j*43,-169,33,24,'#9ab4c0');R(c,xx+188,-199,4,91,'#657c86')}R(c,x,-96,w,96,'#b7c1be');R(c,x,0,w,45,'#596d77');R(c,x,-10,w,10,'#e3d3a1');
  R(c,x+18,-170,88,170,'#364c59');R(c,x+24,-164,76,127,'#aac6cf');R(c,x+59,-164,5,127,'#667f8c');R(c,x+18,-11,88,11,'#d6b852');
  for(const xx of [4300,4520,4750,4930]){R(c,xx,-192,5,192,'#d8b25e');R(c,xx-8,-202,21,7,'#deba69');L(c,xx+8,-199,xx+8,-176,'#7b8786',3);E(c,xx+8,-171,7,6,'#dbba76')}
  for(const xx of [4605,4775,4940]){R(c,xx,-56,83,37,'#537b9c');R(c,xx,-80,17,63,'#416782');R(c,xx+3,-16,8,16,'#677e89');R(c,xx+64,-16,8,16,'#677e89')}
  R(c,4385,-57,7,57,'#57717f');R(c,4372,-78,34,29,'#213c4c');R(c,4376,-73,26,14,n>=13&&t>.5?'#73d28b':'#7cabb9');T(c,'교통카드',4368,-83,'#344d61',11);
  person(c,'attendant',4145,-10,0);person(c,'businessman',4665,-10,0);person(c,'grandma',4940,-10,0);jimin(c,4790,-2,n===14?t:0);
 }
 function jimin(c,x,y,t){const im=sprites[0];if(!im){npc(c,x,y,2);return}c.save();c.translate(x,y);c.scale(-1,1);c.filter='hue-rotate(22deg) saturate(.78)';drawAtlas(c,im,0,0,104);c.restore();R(c,x-10,y-56,20,11,'#64778d');}
 function loc(i){const q=checkpoints[i];return {x:q.x,y:q.y,f:0}}
 function position(n,t,wrong){const a=checkpoints[n],b=checkpoints[n+1]||a,k=route[n]?.kind,u=(l,h)=>clamp((t-l)/(h-l)),arc=(l,h,height)=>Math.sin(Math.PI*u(l,h))*height;let p={x:mix(a.x,b.x,sm(t)),y:mix(a.y,b.y,sm(t)),act:'run',phase:t,rot:0,hidden:false};
  if(wrong)return {...p,x:a.x+Math.sin(t*Math.PI)*18,y:a.y-Math.sin(t*Math.PI)*9,act:'hit'};
  if(k==='rescue'){if(t<.36){p.x=mix(a.x,309,u(0,.36));p.act='run'}else if(t<.65){p.x=mix(309,256,u(.36,.65));p.y=-arc(.36,.65,19);p.act='grab'}else{p.x=mix(256,b.x,u(.65,1));p.act='run'}}
  if(k==='shortcut'||k==='roofjump'){p.y-=arc(.15,.85,65);p.act=t>.15&&t<.85?'jump':'run'}
  if(k==='cars'){p.y-=Math.abs(Math.sin(Math.PI*t*3))*15;p.act='run'}
  if(k==='roofgap'||k==='roofdrop'){p.y-=arc(.05,.95,83);p.act='somersault'}
  if(k==='savebaby'){if(t<.47){p.x=mix(a.x,3008,u(0,.47));p.y=-arc(0,.58,91);p.act='highKick'}else{const bp=busPosition(n,t);p.x=mix(3008,bp.x,u(.47,.85));p.y=mix(-85,-38,u(.47,.85))-arc(.47,.85,24);p.act=t>.85?'hang':'jump';if(t>.85)p.x=bp.x}}
  if(k==='climb'){const bp=busPosition(n,t);p.x=bp.x+mix(0,40,sm(t));p.y=mix(-38,-93,sm(t));p.act=t<.6?'hang':'wallRun'}
  if(k==='redlight'||k==='roofwalk'){const bp=busPosition(n,t);p.x=bp.x+mix(k==='redlight'?40:90,k==='redlight'?90:180,sm(t));p.y=-93;p.act=k==='redlight'?'idle':'run'}
  if(k==='swingin'){if(t<.64){p.x=3650+180+Math.sin(u(0,.64)*Math.PI/2)*16;p.y=mix(-93,0,sm(u(0,.64)));p.act='hang'}else{p.x=mix(4190,b.x,u(.64,1));p.y=0;p.act='run'}}
  if(k==='scan'){p.x=mix(a.x,b.x,sm(t));p.act=t>.48&&t<.76?'grab':'run'}
  if(k==='jimin'){p.x=mix(a.x,b.x-44,sm(u(0,.55)));p.act=t>.55?'idle':'run'}
  return p
 }
 function busPosition(n,t){const a=busX[Math.min(n,busX.length-1)],b=busX[Math.min(n+1,busX.length-1)];const v=n===0?sm(clamp((t-.83)/.17)):sm(t);return {x:mix(a,b,v),doors:n===0?t<.83:n===12?t>.25:false}}
 function player(p){if(p.hidden||!sprites.length)return;const custom=stuntSeq[p.act],frames=custom?stunts:sprites,ids=custom||seq[p.act]||(p.act==='grab'?seq.kick||seq.jump:p.act==='hang'?seq.hang||seq.jump:null)||seq.idle||[0],index=Math.floor(clamp(p.phase,0,.999)*(p.act==='run'?ids.length*4:ids.length))%ids.length,im=frames[ids[index]]||sprites[0];if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}g.save();g.translate(Math.round(p.x),Math.round(p.y));g.imageSmoothingEnabled=false;g.drawImage(im,-56,-112*foot,112,112);g.restore()}
 async function init(){createBackdrop();const J=window.EXAM_JIHOON_REFRESH,S=window.EXAM_JIHOON_STUNTS;const uniform=await J.load();if(window.EXAM_SUBWAY_NPCS){const n=await window.EXAM_SUBWAY_NPCS.build();npcArt=n.art}if(window.EXAM_DELIVERY_MOPED)mopedFrames=window.EXAM_DELIVERY_MOPED.build().frames;sprites=J.bagFrames(uniform);seq=J.animations;stunts=S.build(sprites,false,true);stuntSeq=S.animations;if(!sprites.length)throw Error('Jihoon sprite load failed')}
 function render({n,x,y,zoom,phase,animate,wrong,actors,markers,time}){
  const t=animate?phase:0,k=route[n]?.kind,bp=busPosition(n,wrong?0:t);g.setTransform(1,0,0,1,0,0);g.fillStyle='#202b36';g.fillRect(0,0,canvas.width,canvas.height);g.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);g.imageSmoothingEnabled=false;g.drawImage(back,0,-RH);
  // Interior is a separate cutaway at the end of the street in the overview.
  interior(g,n,t);
  bus(g,bp.x,bp.doors);
  // Red light stays red through the roof pause and swing.
  R(g,3932,-162,6,162,'#637987');R(g,3920,-168,30,62,'#25343d');E(g,3935,-154,9,9,n>=10?'#e95c52':'#884f4a');E(g,3935,-124,9,9,n<10?'#6acb83':'#4b6c5d');
  if(actors){
   const crowd=[610,1080,1300,1710,2060,2390,2690,2770,3350,3520,3990];const ids=['businessman','commuter','grandma','clerk'];crowd.forEach((xx,i)=>person(g,ids[i%4],xx,-9,0,i%2===0));
   if(n===0){const q=wrong?0:t,u=clamp((q-.36)/.29);oldMan(g,mix(320,250,u),mix(0,-54,u),q);scooter(g,mix(525,122,q),0,q)}
   else if(n===1)oldMan(g,250,-54,1);
   if(n<=9){baby(g,3050,-4);if(n===8&&!wrong)fallingSign(g,t);else if(n===9)fallingSign(g,1);else fallingSign(g,0)}
  }
  let p=animate&&n<route.length?position(n,t,wrong):{...checkpoints[n],act:'idle',phase:0,hidden:false};if(n===15)p.x=4756;
  if(actors){if(!p.hidden&&p.y===0)E(g,p.x,2,15,3,'#35444a65');player(p)}
  if(markers){checkpoints.forEach((q,i)=>{L(g,q.x,q.y+4,q.x,q.y+24,i===n?'#ffce94':'#475c70',2);E(g,q.x,q.y+32,11,11,i===n?'#ffce94':'#354e63');T(g,String(i+1),q.x-(i>=9?7:4),q.y+36,i===n?'#283747':'#fff',10)})}
  let label='';if(animate&&!wrong){if(k==='rescue')label=t<.35?'저 버스다!':t<.67?'할아버지, 조심하세요!':t>.9?'아… 놓쳤다!':'';if(k==='savebaby')label=t<.25?'위험해!': '';if(k==='redlight'&&t>.6)label='';if(k==='scan'&&t>.58&&t<.83)label='삑!';if(k==='jimin'&&t>.53)label='지민: 너 공부했어?'}
  if(label){g.setTransform(1,0,0,1,0,0);g.font='bold 16px system-ui';const w=g.measureText(label).width+30;R(g,(canvas.width-w)/2,12,w,33,'#243647e8');T(g,label,(canvas.width-w)/2+15,34,'#fff3dc',16)}
  g.setTransform(1,0,0,1,0,0);return p;
 }
 return {id:'bus-chase',title:'Jihoon — CBD bus chase',sha:'bus-chase-story-v2',width:WIDTH,rh:RH,floors:1,route,checkpoints,loc,init,render,move(i,x){checkpoints[i].x=clamp(Math.round(x),0,WIDTH)},reset(){original.forEach((q,i)=>Object.assign(checkpoints[i],q))},duration:n=>route[n]?.ms||1200,position};
};