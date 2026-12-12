/* Jihoon bus chase: Design Lab scene model, not a live student level. */
window.build_bus_chase=function(canvas){
 const g=canvas.getContext('2d'),WIDTH=5100,RH=520,G=0;
 // The world uses a side-on projection: sidewalk behind both traffic lanes.
 // Keep each vehicle's drawing, contact surface and actor depth in the same coordinates.
 const SIDEWALK=0,BUS_GROUND=28,CAR_GROUND=90,CAR_SCALE=1.12;
 const BUS_ROOF=BUS_GROUND-134,BUS_HANG=BUS_GROUND-38;
 const CAR_ROOF=CAR_GROUND-57*CAR_SCALE,VAN_ROOF=CAR_GROUND-88*CAR_SCALE;
 // A single left-bound stream; cars 0–4 are the actual moving parkour targets.
 const FLOW_SPEED=54,SPACING=190,ROAD_END=4080,ROAD_START=-500;
 const colors=['#c0c7ca','#e0ded2','#5d788a','#a7b3bb','#e0e2dd','#9b6460','#e3e2d8','#354c5d','#bdc3b9','#8d9ba7'];
 const carWidth=v=>v.kind==='van'?150:132;
 const traffic=Array.from({length:29},(_,j)=>{
  const id=j-4,kind=id===4||j%8===0?'van':id===1||j%5===0?'taxi':'sedan';
  return {id,x:700+id*SPACING,color:colors[(j+6)%colors.length],kind,seed:j*.91};
 });
 // Use the same physical models for rendering and contact sampling.
 const foregroundCars=traffic.filter(v=>v.id>=0&&v.id<=4);
 const leftRoofOffset=v=>(carWidth(v)-(v.kind==='van'?64:v.kind==='taxi'?87:69))*CAR_SCALE;
 const cycle=traffic.length*SPACING;
 const wrap=x=>ROAD_START+((x-ROAD_START)%cycle+cycle)%cycle;
 function carAt(v,seconds){
  const displacement=FLOW_SPEED*(seconds-5.4),drift=5*(Math.sin(seconds*.8+v.seed)-Math.sin(5.4*.8+v.seed));
  const x=wrap(v.x-displacement+drift);
  return {...v,x,roofX:x+leftRoofOffset(v),roofY:v.kind==='van'?VAN_ROOF:CAR_ROOF,depth:'car'};
 }
 // The run atlas represents a complete left/right stride cycle, not four
 // cycles per checkpoint. Drive its phase by travelled surface distance.
 const RUN_CYCLE_PX=112;
 const runPhase=(distance,scale=1)=>{const q=distance/(RUN_CYCLE_PX*scale);return ((q%1)+1)%1};
 const roofContact=(x)=>x>=132&&x<=231?BUS_GROUND-148:BUS_ROOF;
 const route=[
 {
  "kind": "dodge",
  "title": "DODGE THE MOPED · LEAP ONTO THE OPPOSING CAR",
  "x": 520,
  "y": 0,
  "ms": 3200
 },
 {
  "kind": "shortcut",
  "title": "MISS THE BUS · JUMP TO THE NEXT MOVING CAR",
  "x": 777.28,
  "y": 26.16,
  "ms": 2200
 },
 {
  "kind": "cars",
  "title": "CHASE THE BUS ACROSS THREE CAR ROOFS",
  "x": 1257.28,
  "y": 26.16,
  "ms": 2700
 },
 {
  "kind": "roofjump",
  "title": "FLIP FROM THE VAN ONTO THE CAFÉ ROOF",
  "x": 1540,
  "y": -116,
  "ms": 2450
 },
 {
  "kind": "roofrun",
  "title": "SPRINT AND HOP ACROSS THE SHOP ROOFS",
  "x": 1840,
  "y": -116,
  "ms": 2050
 },
 {
  "kind": "roofgap",
  "title": "SOMERSAULT OVER THE ROOFTOP GAP",
  "x": 2220,
  "y": -116,
  "ms": 2050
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
  "title": "FLYING TORNADO KICK · SAVE THE BABY · GRAB THE BUS",
  "x": 3300,
  "y": -10,
  "ms": 5800
 },
 {
  "kind": "climb",
  "title": "SWING UP AND FLIP ONTO THE MOVING BUS ROOF",
  "x": 3540,
  "y": -106,
  "ms": 2500
 },
 {
  "kind": "redlight",
  "title": "BALANCE ON THE MOVING BUS AS IT BRAKES",
  "x": 3740,
  "y": -106,
  "ms": 2350
 },
 {
  "kind": "roofwalk",
  "title": "RUN TO THE EDGE · SWING DOWN TO THE FRONT DOOR",
  "x": 3936,
  "y": 20,
  "ms": 3100
 },
 {
  "kind": "swingin",
  "title": "BOARD THE BUS · FADE TO INTERIOR",
  "x": 4200,
  "y": 0,
  "ms": 2600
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
  "ms": 7500
 }
];
 const worldDuration=r=>r.kind==="savebaby"?3500:r.ms;
 const stageTimes=[0];for(const r of route)stageTimes.push(stageTimes[stageTimes.length-1]+worldDuration(r)/1000);
 // Cinematic time dilation affects the entire street, not only Jihoon.
 function actionClock(n,t){if(n!==8)return t;return t<.2?t*1.5:t<.72?.3+(t-.2)*(.24/.52):.54+(t-.72)*(.46/.28)}
 function sceneTime(n,t){const i=Math.max(0,Math.min(route.length,Number.isFinite(n)?Math.trunc(n):0));return stageTimes[i]+(route[i]?worldDuration(route[i]):0)/1000*actionClock(i,Math.max(0,Math.min(1,Number.isFinite(t)?t:0)))}
 function roofNode(v,n,t){const c=carAt(v,sceneTime(n,t));return {x:c.roofX,y:c.roofY,depth:'car',carId:c.id}}
 // Checkpoint locations are the actual moving vehicle contacts at their stage boundaries.
 const firstDodgeCar=traffic.find(v=>v.id===-1);
 for(const [i,v] of [[0,firstDodgeCar],[1,foregroundCars[0]],[2,foregroundCars[3]]]){const q=roofNode(v,i,1);route[i].x=q.x;route[i].y=q.y}
 const checkpoints=[{x:100,y:0,f:0,depth:'sidewalk'},...route.map((q,i)=>({x:q.x,y:q.y,f:0,depth:i<=2?'car':i>=3&&i<=5?'roof':i>=8&&i<=11?'bus':i>=12?'interior':'sidewalk'}))],original=checkpoints.map(q=>({...q}));
 const stops=[{x:650,num:1}];
 let sprites=[],stunts=[],back=[],seq={},stuntSeq={},anchors=new WeakMap(),npcArt={},mopedFrames=[];
 const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),rnd=n=>{let v=Math.sin(n*127.1+71.3)*43758.5453;return v-Math.floor(v)};
 const R=(c,x,y,w,h,col)=>{if(w<=0||h<=0)return;c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const L=(c,x,y,X,Y,col,w=1)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
 const E=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()};
 const P=(c,pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
 const T=(c,t,x,y,col='#eef2ed',size=12)=>{c.font='bold '+size+'px system-ui,sans-serif';c.fillStyle=col;c.fillText(t,x,y)};
 function tower(c,x,w,h,seed,kind){
  const base=-58,y=base-h,side=kind===2?16:24;
  const [dark,mid,light,stone]=[['#486e84','#7199ac','#afcbd4','#e2e4db'],['#506579','#8198a9','#c1d1d5','#deded5'],['#7a8786','#a4ada8','#d4d6cd','#ede5d8'],['#355e79','#6e96b0','#b3d1df','#d7e3e6']][kind%4];
  P(c,[[x+w,y],[x+w+side,y+13],[x+w+side,base],[x+w,base]],dark);
  R(c,x,y,w,h,stone);R(c,x+5,y+6,w-10,h-6,mid);
  const floor=kind===2?27:23,step=kind===1?37:kind===2?34:25;
  if(kind!==2){const gl=c.createLinearGradient(x,y,x+w,y+h);gl.addColorStop(0,light);gl.addColorStop(.45,mid);gl.addColorStop(1,dark);R(c,x+8,y+7,w-16,h-10,gl);
   P(c,[[x+10,y+9],[x+w*.29,y+9],[x+w*.72,base-5],[x+w*.48,base-5]],'#e0f2f430');
   P(c,[[x+w*.57,y+9],[x+w*.71,y+9],[x+w*.94,base-5],[x+w*.87,base-5]],'#e0f2f420');}
  for(let yy=y+12;yy<base-15;yy+=floor){if(kind===2){for(let xx=x+11;xx<x+w-25;xx+=step){R(c,xx,yy,23,17,'#5f7986');R(c,xx+2,yy+2,19,13,rnd(seed+xx+yy)>.8?'#d2dedb':'#8eabb2');R(c,xx,yy+17,25,3,'#9da8a5')}}
   else{R(c,x+8,yy,w-16,2,dark);R(c,x+8,yy+2,w-16,1,'#d6e8e74a');if(kind===1&&rnd(seed+yy)>.5)R(c,x+12,yy+6,Math.min(w-25,step*2),3,'#c6d8da')}}
  if(kind!==2)for(let xx=x+9;xx<x+w-8;xx+=step){R(c,xx,y+7,2,h-12,dark);R(c,xx+2,y+7,1,h-12,'#c4d8de8a')}
  R(c,x-3,y-4,w+6,6,stone);R(c,x+w*.3,y-17,w*.41,13,dark);R(c,x+w*.34,y-20,w*.32,4,light);
  if(kind===3){L(c,x+w*.78,y-5,x+w*.78,y-30,dark,3);R(c,x+w*.78-3,y-30,6,4,'#d8bc94')}
  R(c,x-2,-132,w+6,74,stone);R(c,x+6,-121,w-12,63,'#304c5b');R(c,x+12,-117,w-24,53,'#7f9ea7');
  for(let xx=x+12;xx<x+w-12;xx+=35){R(c,xx,-117,3,53,dark);R(c,xx+5,-112,20,3,'#d6e5dc')}
  R(c,x-6,-137,w+14,7,light);R(c,x-6,-130,w+14,4,'#526979');
 }
 function shop(c,x,w,name,kind,top=-116,style=0){
  const h=-top,[wall,trim,accent,glass]=[['#e5dbcb','#6c5043','#b08765','#384e58'],['#c3d1ce','#234c56','#487e83','#385868'],['#d6c6ae','#73594e','#bf8d63','#4e5961'],['#d3d5d0','#456078','#7e9ea8','#344b5c']][style%4];
  P(c,[[x+w,top],[x+w+12,top+8],[x+w+12,0],[x+w,0]],'#67797a');R(c,x,top,w,h,wall);
  R(c,x-3,top,w+6,5,'#f0e8da');R(c,x,top+5,w,4,'#7a8889');R(c,x+4,top+9,w-8,22,trim);
  T(c,name,x+11,top+25,'#f5efe5',Math.min(15,Math.max(11,Math.floor(w/(name.length+3)))));
  const wt=top+36,wh=Math.max(26,-wt-11);R(c,x+5,wt,w-10,wh,glass);
  for(let xx=x+9;xx<x+w-12;xx+=34){const ww=Math.min(30,x+w-9-xx);R(c,xx,wt+3,ww,wh-7,'#7e9da4');R(c,xx+2,wt+5,ww-4,Math.max(5,wh*.35),'#a4bfc2');P(c,[[xx,wt+wh-11],[xx+ww,wt+10],[xx+ww,wt+17],[xx,wt+wh-4]],'#d0dfd93b');R(c,xx+2,wt+wh-14,ww-4,9,style===0?'#a48664':'#687c80')}
  const dx=x+w*.58;R(c,dx,wt,29,-wt-4,'#263e4a');R(c,dx+3,wt+4,23,-wt-13,'#82a1a9');R(c,dx+23,-29,3,13,'#e0d6b7');
  R(c,x,top+30,w,3,accent);R(c,x,-7,w,7,'#8c9692');
  if(style===0||style===2){P(c,[[x+2,wt],[x+w-2,wt],[x+w+7,wt+13],[x-6,wt+13]],accent);for(let xx=x;xx<x+w;xx+=20)R(c,xx,wt+2,8,11,'#e8ded04a');R(c,x-6,wt+12,w+13,4,trim)}
  if(style===1){R(c,x+7,top+8,w-14,4,'#e7f0e5');R(c,x+7,top+29,w-14,3,'#83ad8c')}
 }
 function tree(c,x,y,seed){R(c,x-5,y-103,10,103,'#69665a');L(c,x,y-57,x-27,y-95,'#756d5e',5);L(c,x,y-60,x+30,y-104,'#756d5e',5);for(let j=0;j<23;j++){let a=rnd(seed+j*5),b=rnd(seed+j*5+1);E(c,x+(a-.5)*95,y-77-b*58,16+rnd(seed+j)*15,15,['#4c8069','#669777','#91aa73','#b5c58a'][j%4])}}
 function planter(c,x,y,w=106){R(c,x,y-30,w,30,'#899a9d');R(c,x-4,y-31,w+8,7,'#d4d6ce');for(let j=0;j<w;j+=13)E(c,x+j,y-31,13,13+rnd(x+j)*9,['#5b896b','#85a278','#a3b883'][j%3]);R(c,x+4,y-9,w-8,3,'#6d7c81')}
 function bench(c,x,y){R(c,x,y-24,94,7,'#9d7052');R(c,x,y-45,94,9,'#b58d64');R(c,x+8,y-18,7,18,'#455969');R(c,x+80,y-18,7,18,'#455969')}
 function pole(c,x){R(c,x,-162,5,162,'#667e88');R(c,x,-164,47,5,'#667e88');R(c,x+37,-165,17,7,'#b5cbd0')}
 function shelter(c,x,n){R(c,x-85,-102,171,5,'#526b78');R(c,x-92,-110,188,9,'#b8d7de');R(c,x-83,-101,5,101,'#617b88');R(c,x+80,-101,5,101,'#617b88');R(c,x-79,-98,158,84,'#a9d2d54a');for(let j=0;j<3;j++)R(c,x-78+j*54,-98,2,84,'#a9bec5');R(c,x-57,-25,108,6,'#8195a0');R(c,x-49,-19,4,19,'#637784');R(c,x+44,-19,4,19,'#637784');R(c,x+101,-113,5,113,'#627d8d');R(c,x+84,-143,39,31,'#e8f1eb');R(c,x+87,-140,33,24,'#246ba6');T(c,'BUS',x+91,-124,'#fff',11);R(c,x-72,-91,115,18,'#243944');T(c,'정류장 '+n,x-64,-78,'#e1ebed',12);R(c,x-18,-62,75,17,'#213743');T(c,n===3?'도착':'곧 출발',x-11,-50,'#f0d38e',11)}
 function crosswalk(c,x){for(let i=0;i<9;i++)R(c,x+i*18,20,11,87,'#e5e8e6');R(c,x-5,-7,170,8,'#e8bf55');for(const off of [0,160]){R(c,x+off,-130,5,130,'#6b7b82');R(c,x+off-10,-134,24,48,'#25353c');E(c,x+off+2,-122,6,6,'#61716e');E(c,x+off+2,-98,6,6,'#50c584')}}
 function bus(c,x,doors=false,seconds=0){
  const y=0,w=365,h=138,top=-138;E(c,x+w/2,7,177,9,'#344b5550');
  // Blue Korean low-floor bus: real wheel wells, two doors, route LED, mirrors and rooftop AC.
  P(c,[[x+6,top+18],[x+21,top+4],[x+w-28,top+4],[x+w-9,top+17],[x+w,top+36],[x+w,-17],[x+w-11,-5],[x+10,-5],[x,-19],[x,top+33]],'#203c53');
  R(c,x+5,top+22,w-10,106,'#276fb0');R(c,x+6,top+11,w-17,13,'#d8e2df');R(c,x+16,top+4,w-42,7,'#eef0e9');R(c,x+125,top-7,106,10,'#d9e1dc');R(c,x+134,top-10,88,5,'#b7c7c8');
  for(let k=0;k<8;k++)R(c,x+141+k*10,top-6,6,2,'#8da6ae');
  R(c,x+7,top+28,w-15,57,'#263d51');
  for(let j=0;j<5;j++){const xx=x+12+j*48;R(c,xx,top+32,44,48,'#7196ac');R(c,xx+2,top+34,40,6,'#b4ced7');P(c,[[xx+4,top+76],[xx+35,top+36],[xx+42,top+36],[xx+11,top+76]],'#c5dfe237');R(c,xx+2,top+67,40,11,'#456273')}
  // Rear middle door and front door are distinct from side windows.
  function door(dx,open){R(c,x+dx,top+27,42,103,'#233d4e');if(open){R(c,x+dx+3,top+31,36,94,'#172832');R(c,x+dx+2,-15,38,7,'#d8c17f');R(c,x+dx+5,-22,32,5,'#8c9a9b')}else{for(let j=0;j<2;j++){R(c,x+dx+3+j*19,top+31,17,53,'#85abbc');R(c,x+dx+3+j*19,top+86,17,39,'#337bb8');R(c,x+dx+4+j*19,top+34,2,49,'#b4c9cb')}R(c,x+dx+20,top+29,2,98,'#192f41')}}
  door(158,false);door(264,doors);
  // Small roof-edge maintenance grip directly above the front door.
  L(c,x+278,-134,x+278,-139,'#526779',2);L(c,x+292,-134,x+292,-139,'#526779',2);L(c,x+278,-139,x+292,-139,'#899da5',3);
  P(c,[[x+310,top+30],[x+343,top+30],[x+359,top+44],[x+359,top+82],[x+310,top+82]],'#86a6b5');R(c,x+314,top+34,27,38,'#9cbdca');c.save();c.beginPath();c.rect(x+310,top+32,47,49);c.clip();driver(c,x+328,top+72,seconds,.55);c.restore();
  R(c,x+318,top+14,37,14,'#23343a');T(c,'340',x+323,top+25,'#f6d778',11);
  R(c,x+8,-48,149,6,'#e5eae5');R(c,x+202,-48,60,6,'#e5eae5');R(c,x+307,-48,48,6,'#e5eae5');T(c,'간선버스',x+59,-56,'#f3f4ed',14);T(c,'340',x+212,-55,'#f3f4ed',13);
  for(const dx of [63,236]){E(c,x+dx,-15,25,25,'#23313a');E(c,x+dx,-12,19,19,'#222b30');E(c,x+dx,-12,12,12,'#abb9bd');E(c,x+dx,-12,7,7,'#637780');for(let i=0;i<6;i++){let a=i*Math.PI/3;E(c,x+dx+Math.cos(a)*9,-12+Math.sin(a)*9,1.5,1.5,'#dce3df')}}
  R(c,x+1,-47,7,13,'#c24f4d');R(c,x+w-10,-41,9,9,'#f6e6ad');R(c,x+1,-8,22,5,'#738792');R(c,x+w-25,-8,22,5,'#738792');
  L(c,x+w-9,top+48,x+w+9,top+35,'#283d4c',3);R(c,x+w+6,top+29,7,13,'#334b5b');
 }
 function npc(c,x,y,seed,t=0){let h=62+rnd(seed)*15,skin=['#e0b49b','#c89881','#f0cbb0'][seed%3],coat=['#354957','#68737d','#b4ab94','#37485e','#8e796f'][seed%5];E(c,x,y+1,12,3,'#28394a42');let swing=Math.sin(t*12+seed)*5;L(c,x-4,y-h*.35,x-6+swing,y-2,'#35404a',7);L(c,x+4,y-h*.35,x+7-swing,y-2,'#35404a',7);R(c,x-12,y-h*.75,24,h*.43,coat);L(c,x-10,y-h*.67,x-16,y-h*.4,coat,6);L(c,x+10,y-h*.67,x+16,y-h*.47,coat,6);E(c,x,y-h+10,10,13,skin);P(c,[[x-11,y-h+10],[x-11,y-h],[x+6,y-h-3],[x+12,y-h+4],[x+8,y-h+9]],'#32343a');R(c,x+13,y-h*.45,12,17,'#6c523e');}
 function cyclist(c,x,y,seed){const w=18;for(const dx of [-25,25]){E(c,x+dx,y-w,w,w,'#35414c');E(c,x+dx,y-w,w-3,w-3,'#b2c2c6');E(c,x+dx,y-w,w-5,w-5,'#6c8794')}L(c,x-25,y-w,x-6,y-41,'#d2a457',4);L(c,x-6,y-41,x+5,y-w,'#d2a457',4);L(c,x+5,y-w,x+25,y-w,'#d2a457',4);L(c,x+25,y-w,x+17,y-44,'#d2a457',4);L(c,x-25,y-w,x+5,y-w,'#d2a457',3);L(c,x-6,y-41,x+17,y-44,'#d2a457',3);L(c,x+17,y-44,x+28,y-47,'#31434c',4);R(c,x-14,y-45,15,4,'#36444b');L(c,x-4,y-49,x+7,y-28,'#354751',7);L(c,x+7,y-28,x+5,y-18,'#354751',6);L(c,x-4,y-49,x+7,y-69,'#597d6d',15);L(c,x+7,y-64,x+25,y-47,'#597d6d',6);E(c,x+14,y-78,9,11,'#d8b39c');E(c,x+12,y-84,11,6,'#536b8d');R(c,x-16,y-67,13,17,'#b39b71')}
 function trolley(c,x){R(c,x,-36,56,27,'#858d92');R(c,x+4,-31,48,18,'#cba37a');R(c,x+8,-54,32,22,'#b99067');L(c,x-2,-10,x-12,-52,'#657784',4);E(c,x+6,-5,5,5,'#35414a');E(c,x+48,-5,5,5,'#35414a')}
 function createBackdrop(){
  // Tile the static world so mobile browsers never need a 5100px-wide texture.
  const tileSize=1700;back=[];
  function scene(c){
   const sky=c.createLinearGradient(0,-RH,0,0);sky.addColorStop(0,'#a2cde4');sky.addColorStop(.62,'#c7e0e4');sky.addColorStop(1,'#f1ecd8');R(c,0,-RH,WIDTH,RH+115,sky);
   for(const [x,y,w] of [[360,-448,155],[1550,-470,190],[2750,-435,130],[3780,-475,230]]){E(c,x,y,w*.46,13,'#f0f2e880');E(c,x+w*.19,y-10,w*.28,16,'#f3f5ef80')}
   // Distant silhouettes, spaced skyline, then individually designed frontage blocks.
   for(let i=0;i<46;i++){const xx=i*117-40,w=70+rnd(i)*90,h=155+rnd(i+42)*210;R(c,xx,-62-h,w,h,'#b2cbd1');R(c,xx+6,-62-h+6,w-12,h-6,'#bcd3d6');for(let j=0;j<5;j++)R(c,xx+9+j*14,-62-h+13,4,h-16,'#a5c2cc')}
   const blocks=[[0,190,340,3],[228,205,421,0],[480,228,283,2],[770,250,388,1],[1050,225,316,3],[1325,162,235,2],[1550,210,360,0],[1825,173,265,2],[2050,245,445,3],[2360,190,320,1],[2620,286,390,0],[2980,250,347,2],[3300,220,430,3],[3580,233,305,1],[3850,215,395,0]];
   blocks.forEach(([x,w,h,k],i)=>tower(c,x,w,h,i*17,k));
   R(c,0,-58,WIDTH,58,'#c6cdc8');R(c,0,-10,WIDTH,10,'#e0e1d6');for(let xx=0;xx<WIDTH;xx+=36)L(c,xx,-58,xx,0,'#aebcba',1);for(let yy=-48;yy<0;yy+=16)L(c,0,yy,WIDTH,yy,'#adb9b6',1);
   // Pavement, tactile guidance, curb and multiple road lanes.
   R(c,0,-5,WIDTH,5,'#aaa99d');R(c,0,0,WIDTH,115,'#4b5d65');R(c,0,0,WIDTH,4,'#89949a');R(c,0,4,WIDTH,3,'#e0dcd1');
   for(let xx=0;xx<WIDTH;xx+=48){R(c,xx,-14,46,5,'#d2b865');for(let j=0;j<5;j++)R(c,xx+4+j*8,-13,4,2,'#a48f50')}
   R(c,0,42,WIDTH,3,'#52616a');R(c,0,58,WIDTH,57,'#41545e');for(let xx=0;xx<WIDTH;xx+=140)R(c,xx,55,72,3,'#c4c9bf');R(c,0,112,WIDTH,3,'#d4c08c');
   for(const xx of [830,1250,2550,3400]){R(c,xx,11,65,23,'#56717e');T(c,'버스',xx+13,28,'#c1d0d0',14)}
   // Architectural variation: smaller retail blocks, narrow alleys and rooftop surfaces.
   const low=[[325,125,'커피',0,-104],[460,126,'약국',1,-91],[620,126,'편의점',1,-100],[1050,146,'베이커리',2,-104],[1450,156,'카페',0,-116],[1610,170,'편의점',1,-116],[1784,170,'식당',2,-116],[1990,150,'안경',3,-116],[2146,174,'서점',2,-116],[2370,135,'분식',0,-87],[2660,138,'커피',0,-101],[3325,145,'카페',1,-108],[3530,130,'편의점',1,-100],[4020,70,'약국',3,-96]];
   low.forEach(([xx,w,name,k,top])=>shop(c,xx,w,name,k,top,k));
   // Visible side alleys and stair/landing surfaces between the roofs.
   for(const xx of [1425,1957,2324]){R(c,xx,-54,20,54,'#667c82');R(c,xx+4,-46,12,37,'#526d78');R(c,xx,-3,24,3,'#d8dcd0')}
   for(const xx of [1510,1680,1850,2030,2240]){R(c,xx-23,-128,23,12,'#b3c0bb');R(c,xx-19,-132,14,4,'#d3d9d1');for(let k=0;k<3;k++)R(c,xx-20+k*6,-124,3,4,'#778d90')}
   // Station entrance: broad canopy, descending steps, exit number, stainless handrails.
   R(c,22,-89,200,89,'#8fa8b1');R(c,30,-77,180,77,'#283e4c');P(c,[[30,-77],[210,-77],[178,-24],[59,-24]],'#526875');
   for(let i=0;i<8;i++)R(c,34+i*7,-71+i*8,172-i*14,4,'#a9bdc3');
   P(c,[[12,-96],[224,-96],[245,-85],[20,-85]],'#d2e2e0');R(c,15,-85,7,85,'#6f8790');R(c,216,-85,7,85,'#6f8790');L(c,35,-69,64,-20,'#d7e1df',3);L(c,204,-69,177,-20,'#d7e1df',3);
   R(c,232,-150,7,150,'#596e78');R(c,213,-152,46,44,'#317bad');T(c,'지하철',217,-136,'#fff',11);T(c,'3',230,-116,'#fff',20);
   shelter(c,650,1);
   for(const xx of [710,1320,2420,2815,3510,3970])pole(c,xx);
   for(const xx of [280,675,1180,1340,2415,2740,3390,3590])tree(c,xx,-10,xx);
   for(const xx of [633,1290,2510,3380])planter(c,xx,-3,72);
   // Vehicles are drawn dynamically in separate depth layers, never baked into the sidewalk.
   // Glass plaza and accessible frontage at the falling-sign sequence.
   R(c,2808,-170,448,112,'#d2d9d5');R(c,2816,-163,432,104,'#668a9b');for(let xx=2820;xx<3250;xx+=42){R(c,xx,-161,3,100,'#d3e0df');R(c,xx+5,-155,32,8,'#a9c7cf')}
   R(c,2803,-176,458,8,'#bacdd0');R(c,2824,-16,410,16,'#a4b3b3');for(let j=0;j<3;j++)R(c,2824+j*14,-5-j*4,410-j*28,4,'#e4e2d7');
   R(c,2994,-269,117,6,'#526f80');R(c,3004,-263,5,17,'#879ca5');R(c,3100,-263,5,17,'#879ca5');L(c,3050,-266,3050,-244,'#586c77',2);
   bench(c,3460,-3);planter(c,3640,-3,80);crosswalk(c,3880);
   // A terminal cutaway vestibule visually separates the expanded bus interior from the street.
   R(c,4040,-8,44,8,'#d8ba72');
  }
  for(let x=0;x<WIDTH;x+=tileSize){const im=document.createElement('canvas');im.width=Math.min(tileSize,WIDTH-x);im.height=RH+115;const c=im.getContext('2d');c.translate(-x,RH);scene(c);back.push({x,im})}
 }
 function car(c,x,col,kind='sedan',wheelPhase=0){
  const van=kind==='van',taxi=kind==='taxi',w=van?150:132,top=van?-86:-55;
  E(c,x+w/2,6,w*.47,6,'#34465055');
  const body=van?[[x,-14],[x+5,-63],[x+14,top],[x+112,top],[x+133,-51],[x+w,-27],[x+w,-10],[x+6,-10]]:[[x,-13],[x+8,-31],[x+24,-35],[x+42,top],[x+96,top],[x+115,-34],[x+w,-28],[x+w,-10],[x+4,-10]];
  P(c,body,'#435966');c.save();c.translate(0,-2);P(c,body,col);c.restore();
  P(c,van?[[x+18,top+5],[x+108,top+5],[x+126,-39],[x+17,-39]]:[[x+43,top+4],[x+94,top+4],[x+110,-35],[x+29,-35]],'#5a7788');
  for(const dx of van?[44,80,108]:[64,94])L(c,x+dx,top+5,x+dx,-35,'#bdcdd0',2);
  R(c,x+12,-31,w-24,2,'#eef1e7');R(c,x+5,-20,w-10,4,'#586a71');R(c,x+2,-13,15,5,'#7a8e94');R(c,x+w-18,-13,16,5,'#7a8e94');
  for(const dx of [25,w-25]){E(c,x+dx,-9,14,14,'#26343d');E(c,x+dx,-9,9,9,'#9caaad');E(c,x+dx,-9,5,5,'#52666f');for(let j=0;j<4;j++){const a=wheelPhase+j*Math.PI/2;L(c,x+dx+Math.cos(a)*3,-9+Math.sin(a)*3,x+dx+Math.cos(a)*8,-9+Math.sin(a)*8,'#c5cece',1)}}
  R(c,x+w-8,-28,7,6,'#f8e9b8');R(c,x+1,-29,5,7,'#c45e58');R(c,x+w-22,-18,14,5,'#e5e8dc');
  if(taxi){R(c,x+57,top-6,22,6,'#e7b860');T(c,'TAXI',x+58,top-1,'#394a50',6);R(c,x+38,-29,50,8,'#d7aa58');T(c,'택시',x+52,-22,'#46545a',8)}
 }
 function drawAtlas(c,im,x,y,size=96,mirror=false){if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}c.save();c.translate(x,y);if(mirror)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*foot,size,size);c.restore()}
 function person(c,id,x,y,frame=0,mirror=false){const im=npcArt[id]?.[frame]||npcArt[id]?.[0];if(im)drawAtlas(c,im,x,y,104,mirror);else npc(c,x,y,3)}
 function scooter(c,x,y,t){if(mopedFrames.length){const im=mopedFrames[Math.floor(t*16)%8];c.save();c.translate(x,y);c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-67,-114,134,134);c.restore()}else cyclist(c,x,y,1)}
 function baby(c,x,y){R(c,x-22,y-24,44,19,'#596d81');P(c,[[x-25,y-26],[x-20,y-44],[x+5,y-47],[x+17,y-26]],'#d7a1a6');R(c,x+15,y-31,5,21,'#6a7d8a');L(c,x+15,y-29,x+29,y-43,'#657885',3);E(c,x+8,y-29,9,8,'#ebc3a6');R(c,x+2,y-36,11,4,'#795a54');for(const dx of [-16,15]){E(c,x+dx,y-3,6,6,'#3c4852');E(c,x+dx,y-3,3,3,'#aab6b8')}}
 function fallingSign(c,t){const q=clamp(t/.57),hit=t>.57,v=hit?clamp((actionClock(8,t)-actionClock(8,.57))/(1-actionClock(8,.57))):0,x=3050+420*v,y=hit?-105-115*Math.sin(Math.PI*v)+100*v:mix(-252,-105,q*q);c.save();c.translate(x,y);c.rotate(hit?.65-v*8:q*.65);R(c,-52,-18,104,36,'#374e60');R(c,-48,-14,96,28,'#f0e1c8');T(c,'커피 전문점',-39,5,'#3d5360',12);c.restore()}
 const busX=[440,560,710,1185,1490,1810,2200,2570,3110,3300,3500,3650,3650,3650,3650,3650];
 function driver(c,x,y,seconds,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const steer=Math.sin(seconds*2.2)*.15+Math.sin(seconds*.8)*.08, bob=Math.sin(seconds*7)*.6;
  // Seat, bent knees, uniform, then head from the original driver/attendant atlas.
  R(c,-19,-40,8,43,'#344d5d');R(c,-19,0,27,6,'#344d5d');
  L(c,-8,-5,12,1,'#333d4b',12);L(c,12,1,24,21,'#333d4b',9);R(c,21,19,12,5,'#28343e');
  L(c,-9,-40+bob,-7,-5,'#293d50',24);L(c,-11,-39+bob,-8,-8,'#526b81',17);
  const im=npcArt.attendant?.[0];
  if(im){let bounds=driverHeadBounds.get(im);if(!bounds){const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let x0=w,x1=0,y0=h,y1=0;for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++)if(d[(yy*w+xx)*4+3]>120){x0=Math.min(x0,xx);x1=Math.max(x1,xx);y0=Math.min(y0,yy);y1=Math.max(y1,yy)}const hh=Math.max(1,Math.round((y1-y0+1)*.29));bounds=[x0,y0,Math.max(1,x1-x0+1),hh];driverHeadBounds.set(im,bounds)}const [sx,sy,sw,sh]=bounds;c.imageSmoothingEnabled=false;c.drawImage(im,sx,sy,sw,sh,-23,-65+bob,33,29)}
  else {E(c,-8,-49+bob,10,13,'#c89881');R(c,-18,-62+bob,19,7,'#313740')}
  // Both hands follow the moving steering wheel, with elbows bent naturally.
  const wx=29,wy=-25,hand=(a)=>[wx+Math.cos(a+steer)*14,wy+Math.sin(a+steer)*9];
  E(c,wx,wy,17,11,'#23333d');E(c,wx,wy,12,6,'#80959b');L(c,wx-10,wy-2,wx+10,wy+2,'#334653',3);
  const h1=hand(Math.PI*.78),h2=hand(-Math.PI*.25);
  for(const [el,h,col] of [[[4,-20+bob],h1,'#40566c'],[[9,-33+bob],h2,'#61788b']]){L(c,-6,-34+bob,el[0],el[1],col,8);L(c,el[0],el[1],h[0],h[1],col,7);E(c,h[0],h[1],3.8,3,'#d4ad96')}
  c.restore();
 }
 const driverHeadBounds=new WeakMap();
 function interior(c,n,t){
  const x=4080,w=1020,top=-242;R(c,x-6,top-9,w+12,264,'#354b5b');R(c,x,top,w,252,'#e3e2d5');
  R(c,x,top,w,24,'#b7c5c4');R(c,x+12,top+6,w-24,6,'#f4f2dc');for(let xx=x+28;xx<x+w-70;xx+=164){R(c,xx,top+16,88,4,'#fbf3d1');R(c,xx,top+20,88,2,'#c7c4ad')}
  R(c,x+10,-208,w-20,117,'#486573');
  for(let i=0;i<5;i++){const xx=x+15+i*199;R(c,xx,-200,187,101,'#b2d1db');R(c,xx+3,-146,181,36,'#90adb7');for(let j=0;j<4;j++){const travel=n>=13?Math.max(0,sceneTime(n,t)-stageTimes[13])*42:0,k=xx+7+((j*44+travel)%176);c.save();c.beginPath();c.rect(xx,-200,187,101);c.clip();R(c,k,-174+(j%2)*8,30,48-(j%2)*8,'#9abac6');R(c,k+5,-169+(j%2)*8,4,22,'#c4d8db');c.restore()}P(c,[[xx+8,-196],[xx+25,-196],[xx+118,-101],[xx+100,-101]],'#e7f3ec44');R(c,xx+184,-200,4,101,'#576e78');R(c,xx,-101,187,3,'#d4e0dc')}
  R(c,x,-96,w,96,'#b6c0ba');R(c,x,-90,w,6,'#d3d7ca');R(c,x,-14,w,14,'#9daaa8');R(c,x,0,w,35,'#647983');R(c,x,1,w,3,'#cfd2c2');
  for(let xx=x+4;xx<x+w;xx+=34)R(c,xx,7,1,25,'#84979a');
  // Front door, entry step, driver console and transparent partition.
  R(c,x+12,-178,99,178,'#354e5e');R(c,x+19,-172,84,134,'#a7cbd4');R(c,x+58,-172,5,134,'#587785');R(c,x+20,-38,83,25,'#526d7a');R(c,x+12,-13,99,13,'#e0bc64');R(c,x+4,-5,105,5,'#f4da8e');L(c,x+25,-160,x+25,-60,'#d5bb72',3);
  driver(c,x+144,-49,sceneTime(n,t));R(c,x+177,-60,44,60,'#425b69');R(c,x+186,-65,30,7,'#263b49');R(c,x+191,-63,10,3,'#82a7a8');R(c,x+228,-170,5,170,'#526d79');R(c,x+232,-170,32,99,'#c6d8d62e');R(c,x+232,-74,32,74,'#849a9d');
  // Yellow grab bars and triangular hanging straps.
  R(c,x+275,-215,w-293,4,'#dfbd73');for(const xx of [4300,4520,4750,4930]){R(c,xx,-212,5,212,'#bc9549');R(c,xx+1,-210,2,208,'#e8cd87');R(c,xx-5,-217,16,7,'#e5c67f')}
  for(let xx=4370;xx<5060;xx+=90){L(c,xx,-211,xx,-190,'#8f9c97',3);P(c,[[xx-8,-190],[xx+8,-190],[xx+4,-178],[xx-4,-178]],'#d7b46a');P(c,[[xx-4,-187],[xx+4,-187],[xx+2,-182],[xx-2,-182]],'#829d9e')}
  // Individual seats, two reserved-seat colors, textured wheel housing.
  for(const [xx,col] of [[4605,'#426e90'],[4700,'#426e90'],[4850,'#9a7180'],[4940,'#426e90']]){R(c,xx,-58,80,39,'#355264');R(c,xx+3,-55,74,30,col);R(c,xx,-83,18,66,'#345568');R(c,xx+3,-79,13,47,col);R(c,xx+3,-19,8,19,'#647b83');R(c,xx+63,-19,8,19,'#647b83');R(c,xx+6,-52,69,2,'#a1bdc050')}
  // Card reader with screen, antenna graphic and green confirmation indicator.
  R(c,4385,-63,8,63,'#526d77');R(c,4370,-88,39,37,'#243d4d');R(c,4374,-84,31,17,n>=13&&t>.5?'#78cf90':'#89b1b8');R(c,4377,-62,25,6,'#3b5362');E(c,4401,-58,2,2,n>=13&&t>.5?'#7de99a':'#e8cb80');T(c,'교통카드',4366,-94,'#344e5c',11);
  person(c,'businessman',4665,-10,0);person(c,'grandma',4940,-10,0);jimin(c,4790,-2,n===14?t:0);
 }
 const dialogueLines=[
 {id:'jihoon-missed-bus',stage:0,speaker:'jihoon',text:'앗! 버스 놓쳤다!',start:.26,end:.96},
 {id:'jimin-study',speaker:'jimin',text:'야, 너 공부했어?',start:.25,end:.52},
 {id:'jihoon-reply',speaker:'jihoon',text:'응, 조금 했어.',start:.56,end:.97}
 ];
 function dialogueAt(n,t,wrong=false){return !wrong?dialogueLines.find(q=>(q.stage??14)===n&&t>=q.start&&t<q.end)||null:null}
 function speechBubble(c,x,y,msg){
  c.save();c.font='bold 14px system-ui,sans-serif';const w=Math.ceil(c.measureText(msg).width)+20,h=30;
  R(c,x-w/2-1,y-h-1,w+2,h+2,'#4f4752');R(c,x-w/2,y-h,w,h,'#fff0d5');
  P(c,[[x-6,y],[x+6,y],[x,y+8]],'#fff0d5');
  c.textAlign='center';c.fillStyle='#3e3944';c.fillText(msg,x,y-9);c.restore();
 }
 function jimin(c,x,y,t){const im=sprites[0];if(!im){npc(c,x,y,2);return}c.save();c.translate(x,y);c.scale(-1,1);c.filter='hue-rotate(22deg) saturate(.78)';drawAtlas(c,im,0,0,104);c.restore();R(c,x-10,y-56,20,11,'#64778d');}
 function loc(i){const q=checkpoints[Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(i)?Math.trunc(i):0))];return {x:q.x,y:q.y,f:0}}
 function position(n,t,wrong){
  n=Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(n)?Math.trunc(n):0));t=clamp(Number.isFinite(t)?t:0);
  const a=checkpoints[n],b=checkpoints[n+1]||a,k=route[n]?.kind,u=(l,h)=>clamp((t-l)/(h-l)),arc=(l,h,height)=>Math.sin(Math.PI*u(l,h))*height;
  if(n===route.length)return {...a,x:4730,act:'idle',phase:0,hidden:false,scale:1};
  let p={x:mix(a.x,b.x,sm(t)),y:mix(a.y,b.y,sm(t)),act:'run',phase:t,rot:0,hidden:false,depth:a.depth,scale:a.depth==='car'?1.08:1};
  if(wrong)return {...p,x:a.x+Math.sin(t*Math.PI)*18,y:a.y-Math.sin(t*Math.PI)*9,act:'hit'};
  // Each hop starts and ends on a physical surface. Moving targets are sampled at the exact contact time.
  function hops(nodes,heights,acts){
   const q=Math.min(nodes.length-2,Math.floor(t*(nodes.length-1))),v=clamp(t*(nodes.length-1)-q),l=nodes[q],r=nodes[q+1],jump=heights[q]||0;
   p.x=mix(l.x,r.x,v);p.y=mix(l.y,r.y,sm(v))-Math.sin(Math.PI*v)*jump;p.phase=v;p.act=acts[q]||'jump';
   p.depth=v<.5?l.depth:r.depth;p.scale=mix(l.depth==='car'?1.08:1,r.depth==='car'?1.08:1,v);
   if(v>.94){p.act=r.depth==='car'?'carBrace':'idle';p.phase=sceneTime(n,t)%1;}
  }
  if(k==='dodge'){
   // Run toward the departing bus, then vault the oncoming moped into the opposing lane.
   const launchX=250,launchT=.27,landT=.82;
   if(t<launchT){p.x=mix(a.x,launchX,u(0,launchT));p.y=SIDEWALK;p.act='run';p.phase=u(0,launchT)}
   else if(t<landT){const v=u(launchT,landT),target=roofNode(firstDodgeCar,n,landT);p.x=mix(launchX,target.x,sm(v));p.y=mix(SIDEWALK,target.y,sm(v))-Math.sin(Math.PI*v)*132;p.act='somersault';p.phase=v;p.depth=v<.18?'sidewalk':'car';p.scale=mix(1,1.08,v)}
   else{const target=roofNode(firstDodgeCar,n,t);Object.assign(p,target,{act:'carBrace',phase:sceneTime(n,t)%1,scale:1.08})}
  }
  if(k==='shortcut'){
   // Ride the first roof briefly, then leap to the next car in the same moving stream.
   const start=.18,end=.82;
   if(t<start){Object.assign(p,roofNode(firstDodgeCar,n,t),{act:'carBrace',phase:sceneTime(n,t)%1,scale:1.08})}
   else if(t<end){const v=u(start,end),l=roofNode(firstDodgeCar,n,start),r=roofNode(foregroundCars[0],n,end);p.x=mix(l.x,r.x,sm(v));p.y=mix(l.y,r.y,sm(v))-Math.sin(Math.PI*v)*86;p.act='somersault';p.phase=v;p.depth='car';p.scale=1.08}
   else{Object.assign(p,roofNode(foregroundCars[0],n,t),{act:'carBrace',phase:sceneTime(n,t)%1,scale:1.08})}
  }
  if(k==='cars')hops(foregroundCars.slice(0,4).map(v=>roofNode(v,n,t)),[52,57,48],['jump','jump','jump']);
  if(k==='roofjump'){
   hops([roofNode(foregroundCars[3],n,t),roofNode(foregroundCars[4],n,t),b],[56,104],['jump','somersault']);
   // Keep the takeoff on the van in front of the bus, then move to the rear roof plane.
  }
  if(k==='roofrun')hops([a,{x:1690,y:-116,depth:'roof'},b],[22,19],['run','run']);
  if(k==='roofgap')hops([a,{x:2065,y:-116,depth:'roof'},b],[77,28],['somersault','jump']);
  if(k==='roofdrop'){p.y-=arc(.05,.95,83);p.act='somersault';p.depth=t<.85?'roof':'sidewalk'}
  if(k==='savebaby'){
   if(t<.18){p.x=mix(a.x,2944,sm(u(0,.18)));p.y=0;p.act='run';p.phase=u(0,.18);p.depth='sidewalk'}
   else if(t<.76){const v=u(.18,.76);p.x=t<.57?mix(2944,3006,sm(u(.18,.57))):mix(3006,3050,sm(u(.57,.76)));p.y=t<.57?mix(0,-48,sm(u(.18,.57))):mix(-48,-68,sm(u(.57,.76)));p.act='tornadoKick';p.phase=t<.57?u(.18,.57)*.70:.70+u(.57,.76)*.30;p.depth='sidewalk'}
   else{const bp=busPosition(n,t),v=sm(u(.76,.94));p.x=mix(3050,bp.x,v);p.y=mix(-68,BUS_HANG,v)-arc(.76,.94,24);p.act=t>=.94?'hang':'jump';p.phase=u(.76,.94);p.depth=t>.86?'bus':'sidewalk';if(t>=.94)p.x=bp.x}
  }
  if(k==='climb'){
   const bp=busPosition(n,t);p.depth='bus';p.scale=1;
   if(t<.32){p.x=bp.x;p.y=mix(BUS_HANG,BUS_ROOF+14,sm(u(0,.32)));p.act='hang'}
   else{const v=u(.32,1);p.x=bp.x+mix(0,40,sm(v));p.y=mix(BUS_ROOF+14,BUS_ROOF,sm(v))-Math.sin(Math.PI*v)*58;p.act=v>.92?'idle':'somersault';p.phase=v}
  }
  if(k==='redlight'){
   const bp=busPosition(n,t),offset=mix(40,90,sm(t));p.x=bp.x+offset;p.y=roofContact(offset);p.act='carBrace';p.phase=sceneTime(n,t)%1;p.depth='bus';
  }
  if(k==='roofwalk'){
   const bp=busPosition(n,t);p.depth='bus';
   const pivot={x:bp.x+285,y:BUS_ROOF-112*2/48};
   const anchors=window.EXAM_JIHOON_STUNTS?.busSwing?.anchors;
   const at=v=>{const i=anchors?Math.round(clamp(v)*(anchors.length-1)):0,A=anchors?.[i]||{hand:[32,40],foot:[21,42]};return {i,x:pivot.x+(A.foot[0]-A.hand[0])*112/48,y:pivot.y+(A.foot[1]-A.hand[1])*112/48}};
   const start=at(0),end=at(1);
   if(t<.34){const offset=mix(90,start.x-bp.x,u(0,.34));p.x=bp.x+offset;p.y=roofContact(offset);p.act='run';p.phase=u(0,.34);if(offset>113&&offset<135)p.y=mix(BUS_ROOF,BUS_GROUND-148,sm((offset-113)/22));if(offset>221&&offset<245)p.y=mix(BUS_GROUND-148,BUS_ROOF,sm((offset-221)/24))}
   else if(t<.83){
    // The two hands stay attached to the rail as the legs clear the edge,
    // gravity pulls the torso below it, then the knees swing toward the door.
    const q=u(.34,.83),v=q*q*(3-2*q),A=at(v);p.x=A.x;p.y=A.y;p.act='busSwing';p.phase=v;p.grip=pivot;p.frameIndex=A.i;
   }else{
    // Release the rail only after the hanging pose; drop onto the step.
    const v=u(.83,1);p.x=mix(end.x,b.x,sm(v));p.y=mix(end.y,b.y,v*v);p.act=v<.60?'jump':'crouch';p.phase=v<.60?.9:0;
   }
  }
  if(k==='swingin'){
   const bp=busPosition(n,t);
   if(t<.60){const v=sm(u(0,.43));p.x=mix(a.x,bp.x+286,v);p.y=mix(a.y,BUS_GROUND-4,v);p.act='grab';p.phase=u(0,.43);p.depth='bus';p.hidden=t>=.57}
   else{const v=sm(u(.70,1));p.x=mix(4135,b.x,v);p.y=0;p.act=t<.70?'idle':'run';p.phase=u(.70,1);p.depth='interior';p.hidden=t<.70}
  }
  if(k==='scan'){p.x=mix(a.x,b.x,sm(t));p.act=t>.48&&t<.76?'grab':'run'}
  if(k==='jimin'){p.x=mix(a.x,4730,sm(u(0,.21)));p.act=t>.21?'idle':'run'}
  // Distance is measured relative to the support. Running on a moving
  // bus must not cycle faster merely because the bus itself is travelling.
  if(p.act==='run'){
   const relativeX=p.depth==='bus'?p.x-busPosition(n,t).x:p.x;
   p.runDistance=relativeX;
   p.phase=runPhase(relativeX,p.scale||1);
  }
  return p
 }
 function busPosition(n,t){n=Math.max(0,Math.min(route.length,Number.isFinite(n)?Math.trunc(n):0));t=clamp(Number.isFinite(t)?t:0);const a=busX[Math.min(n,busX.length-1)],b=busX[Math.min(n+1,busX.length-1)];const v=n===0?sm(clamp((t-.24)/.76)):sm(actionClock(n,t));return {x:mix(a,b,v),doors:n===0?t<.24:n===11?t>.54:n===12?t<.60:false}}
 // The bus-lane convoy holds a safe gap and brakes with the bus.
 function convoyAt(bp,n,t){
  const seconds=sceneTime(n,t),lead=bp.x+365;
  return [
   {x:bp.x-190,color:'#d3d9d9',kind:'sedan'},
   {x:bp.x-395,color:'#516f87',kind:'taxi'},
   {x:bp.x-610,color:'#a5afb2',kind:'van'},
   {x:lead+70+Math.max(0,seconds-stageTimes[10])*30,color:'#9eafb8',kind:'sedan'},
   {x:lead+275+Math.max(0,seconds-stageTimes[10])*40,color:'#d7ddd9',kind:'van'}
  ];
 }
 function drawTrafficCar(c,v,y,scale,direction,seconds){
  c.save();c.translate(v.x+(direction<0?carWidth(v)*scale:0),y);c.scale(direction*scale,scale);car(c,0,v.color,v.kind,direction*v.x/(12*scale));c.restore();
 }
 function player(p){if(p.hidden||!sprites.length)return;const custom=stuntSeq[p.act],frames=custom?stunts:sprites,ids=custom||seq[p.act]||(p.act==='grab'?seq.kick||seq.jump:p.act==='hang'?seq.hang||seq.jump:null)||seq.idle||[0],index=p.act==='tornadoKick'?Math.round(clamp(p.phase)*(ids.length-1)):Math.floor(clamp(p.phase,0,.999)*ids.length)%ids.length,im=frames[ids[index]]||sprites[0];if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale(p.scale||1,p.scale||1);if(p.rot)g.rotate(p.rot);g.imageSmoothingEnabled=false;if(p.act==='busSwing'&&p.grip){const A=window.EXAM_JIHOON_STUNTS.busSwing.anchors[p.frameIndex];g.restore();g.save();g.translate(p.grip.x,p.grip.y);g.imageSmoothingEnabled=false;const frame=stunts[stuntSeq.busSwing[p.frameIndex]];g.drawImage(frame,-A.hand[0]*112/48,-A.hand[1]*112/48,112,112)}else g.drawImage(im,-56,-112*(p.act==='tornadoKick'||p.act==='roundhouse'?45/48:foot),112,112);g.restore()}
 async function init(){createBackdrop();const J=window.EXAM_JIHOON_REFRESH,S=window.EXAM_JIHOON_STUNTS;const uniform=await J.load();if(window.EXAM_SUBWAY_NPCS){const n=await window.EXAM_SUBWAY_NPCS.build();npcArt=n.art}if(window.EXAM_DELIVERY_MOPED)mopedFrames=window.EXAM_DELIVERY_MOPED.build().frames;sprites=J.bagFrames(uniform);seq=J.animations;stunts=S.build(sprites,false,true);stuntSeq=S.animations;if(!sprites.length)throw Error('Jihoon sprite load failed')}
 function render({n,x,y,zoom,phase,animate,wrong,actors,markers,time}){
  n=Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(n)?Math.trunc(n):0));const t=animate?clamp(Number.isFinite(phase)?phase:0):0,k=route[n]?.kind,bp=busPosition(n,wrong?0:t),seconds=sceneTime(n,wrong?0:t),inside=n>=13||(n===12&&animate&&t>=.60&&!wrong);if(inside){const vw=canvas.width/zoom;x=vw>1020?4590-vw/2:clamp(x,4080,5100-vw)}g.setTransform(1,0,0,1,0,0);g.fillStyle='#202b36';g.fillRect(0,0,canvas.width,canvas.height);g.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);g.imageSmoothingEnabled=false;if(!inside)for(const tile of back)if(tile.x+tile.im.width>=x&&tile.x<=x+canvas.width/zoom)g.drawImage(tile.im,tile.x,-RH);
  // Only reveal the interior after the hidden camera cut.
  if(inside)interior(g,n,t);
  // Red light stays red through the roof pause and swing.
  if(!inside){R(g,4032,-162,6,162,'#637987');R(g,4020,-168,30,62,'#25343d');E(g,4035,-154,9,9,n>=10?'#e95c52':'#884f4a');E(g,4035,-124,9,9,n<10?'#6acb83':'#4b6c5d');}
  if(actors&&!inside){
   const crowd=[610,1080,1300,1710,2060,2390,2690,2770,3350,3520,3990];const ids=['businessman','commuter','grandma','clerk'];crowd.forEach((xx,i)=>person(g,ids[i%4],xx,-9,0,i%2===0));
   if(n===0){const q=wrong?0:t;scooter(g,mix(525,122,q),0,q)}
   if(n<=9){baby(g,3050,-4);if(n===8&&!wrong)fallingSign(g,t);else if(n===9)fallingSign(g,1);else fallingSign(g,0)}
  }
  let p=animate&&n<route.length?position(n,t,wrong):{...checkpoints[n],act:checkpoints[n].depth==='car'||n===10||n===11?'carBrace':n===12?'grab':'idle',phase:0,hidden:false,scale:checkpoints[n].depth==='car'?1.08:1};if(n===15)p.x=4730;
  const showPlayer=()=>{if(actors&&!p.hidden){if(p.depth==='sidewalk'&&p.y===0)E(g,p.x,2,15,3,'#35444a65');player(p)}};
  // Back-to-front compositing. Pavement and shop roofs, bus lane, near traffic, then foreground actor.
  // Horizontal wind arcs communicate the vertical-axis spin in a side-on camera.
  // They sit behind the sprite, fading before the extended foot hits the sign.
  if(k==='savebaby'&&animate&&!wrong&&p.act==='tornadoKick'&&p.phase>.19&&p.phase<.70){
   const v=p.phase,alpha=Math.min(1,(v-.19)*10,(.70-v)*12)*.6;
   g.save();g.globalAlpha=alpha;g.lineCap='round';g.strokeStyle='#e9f5ed';g.lineWidth=2;
   for(let j=0;j<3;j++){const a=-v*11+j*1.1;g.beginPath();g.ellipse(p.x,p.y-55+j*9,33+j*5,8+j*2,-.09,a,a+1.9);g.stroke()}
   g.restore();
  }
  if(p.depth==='sidewalk'||p.depth==='roof'||p.depth==='interior')showPlayer();
  // A brief hand-drawn impact burst, above the endangered stroller, not over it.
  if(k==='savebaby'&&animate&&!wrong&&t>=.57&&t<.67){const v=(t-.57)/.1;g.save();g.globalAlpha=(1-v)*.85;for(let j=0;j<7;j++){const a=j*Math.PI*2/7;L(g,3050+Math.cos(a)*(8+18*v),-105+Math.sin(a)*(8+18*v),3050+Math.cos(a)*(16+29*v),-105+Math.sin(a)*(16+29*v),'#ffedb1',3)}g.restore()}
  // Clip traffic to the exterior; the bus interior is a separate cutaway, not another road lane.
  if(!inside){g.save();g.beginPath();g.rect(ROAD_START,-RH,ROAD_END-ROAD_START,RH+125);g.clip();
  const nearView=v=>v.x+190>=x&&v.x<=x+canvas.width/zoom;
  for(const v of convoyAt(bp,n,t))if(nearView(v))drawTrafficCar(g,v,BUS_GROUND,.92,1,seconds);
  g.save();g.translate(0,BUS_GROUND);bus(g,bp.x,bp.doors,seconds);g.restore();
  if(p.depth==='bus')showPlayer();
  for(const v of traffic){const current=carAt(v,seconds);if(nearView(current))drawTrafficCar(g,current,CAR_GROUND,CAR_SCALE,-1,seconds)}
  if(p.depth==='car')showPlayer();
  g.restore();}
  if(actors&&animate&&!wrong){const line=dialogueAt(n,t);if(line)speechBubble(g,line.speaker==='jimin'?4790:p.x,p.y-104,line.text)}
  if(markers){checkpoints.forEach((q,i)=>{L(g,q.x,q.y+4,q.x,q.y+24,i===n?'#ffce94':'#475c70',2);E(g,q.x,q.y+32,11,11,i===n?'#ffce94':'#354e63');T(g,String(i+1),q.x-(i>=9?7:4),q.y+36,i===n?'#283747':'#fff',10)})}
  let label='';if(animate&&!wrong){if(k==='dodge')label=t<.23?'저 버스다!':t<.48?'으악!':t>.86?'아… 놓쳤다!':'';if(k==='savebaby')label=t<.25?'위험해!': '';if(k==='redlight'&&t>.6)label='';if(k==='scan'&&t>.58&&t<.83)label='삑!';}
  if(label){g.setTransform(1,0,0,1,0,0);g.font='bold 16px system-ui';const w=g.measureText(label).width+30;R(g,(canvas.width-w)/2,12,w,33,'#243647e8');T(g,label,(canvas.width-w)/2+15,34,'#fff3dc',16)}
  g.setTransform(1,0,0,1,0,0);if(n===12&&animate&&!wrong){const fade=t<.43?0:t<.57?sm((t-.43)/.14):t<.70?1:t<.88?1-sm((t-.70)/.18):0;if(fade>0){g.save();g.globalAlpha=fade;R(g,0,0,canvas.width,canvas.height,'#000');g.restore()}}return p;
 }
 return {id:'bus-chase',title:'Jihoon — CBD bus chase',sha:'bus-chase-opening-dialogue-v18',width:WIDTH,rh:RH,floors:1,route,checkpoints,loc,init,render,move(i,x){checkpoints[i].x=clamp(Math.round(x),0,WIDTH)},reset(){original.forEach((q,i)=>Object.assign(checkpoints[i],q))},duration:n=>route[n]?.ms||1200,position,dialogueAt,dialogueLines,geometry:{foregroundCars,traffic,BUS_GROUND,CAR_GROUND,BUS_ROOF,BUS_HANG,CAR_ROOF,VAN_ROOF},busPosition,carAt,sceneTime,roofNode,convoyAt};
};