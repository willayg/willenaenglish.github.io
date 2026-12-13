/* Jihoon bus chase: Design Lab scene model, not a live student level. */
// Single owner for the boys' relative standing height. Atlas padding is not height.
window.ExamTrapBoyScale=(()=>{
 const heightCache=new WeakMap();
 function visibleHeight(im){if(!im)return .78;if(heightCache.has(im))return heightCache.get(im);const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let top=h,bottom=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>128){top=Math.min(top,y);bottom=Math.max(bottom,y)}const value=bottom>=top?(bottom-top+1)/h:.78;heightCache.set(im,value);return value}
 const ratio=1.08;
 function jiminSize(jihoon,jimin,size=96){return size*ratio*visibleHeight(jihoon)/visibleHeight(jimin)}
 return Object.freeze({ratio,visibleHeight,jiminSize});
})();
window.build_bus_chase=function(canvas){
 const g=canvas.getContext('2d'),WIDTH=5100,RH=520,G=0;
 // The world uses a side-on projection: sidewalk behind both traffic lanes.
 // Keep each vehicle's drawing, contact surface and actor depth in the same coordinates.
 const SIDEWALK=0,SHOP_ROOF=-154,BUS_GROUND=28,CAR_GROUND=90,CAR_SCALE=1.12;
 const BUS_ROOF=BUS_GROUND-134,BUS_HANG=BUS_GROUND-38,BUS_REAR_GRIP=64;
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
  "y": SHOP_ROOF,
  "ms": 2450
 },
 {
  "kind": "roofrun",
  "title": "SPRINT AND HOP ACROSS THE SHOP ROOFS",
  "x": 1840,
  "y": SHOP_ROOF,
  "ms": 2050
 },
 {
  "kind": "roofgap",
  "title": "SOMERSAULT OVER THE ROOFTOP GAP",
  "x": 2220,
  "y": SHOP_ROOF,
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
  "x": 3364,
  "y": -10,
  "ms": 12000
 },
 {
  "kind": "climb",
  "title": "SWING UP AND FLIP ONTO THE MOVING BUS ROOF",
  "x": 3564,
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
  "x": 4920,
  "y": 0,
  "ms": 2600
 },
 {
  "kind": "scan",
  "title": "TAP THE TRANSIT CARD",
  "x": 4837,
  "y": 0,
  "ms": 2600
 },
 {
  "kind": "jimin",
  "title": "SWING FROM THE RAIL · BACKFLIP · MEET JIMIN",
  "x": 4450,
  "y": 0,
  "ms": 11000
 }
];
 const worldDuration=r=>r.kind==="savebaby"?3500:r.ms;
 const stageTimes=[0];for(const r of route)stageTimes.push(stageTimes[stageTimes.length-1]+worldDuration(r)/1000);
 // Cinematic time dilation affects the entire street, not only Jihoon.
 function actionClock(n,t){if(n!==8)return t;return t<.2?t*1.5:t<.72?.3+(t-.2)*(.24/.52):.54+(t-.72)*(.46/.28)}
 // Keep the original kick timing while inserting a landing and conversational beat.
 // Stretch only the thank-you beat by two seconds, preserving the stunt speed.
 function rescueTimeline(t){const seconds=t*12;return seconds<=5.05?seconds/10:seconds<=8.95?.505+(seconds-5.05)/3.9*.19:(seconds-2)/10}
 function rescuePhase(t){return t<=.44?t/.44*.76:t<=.82?.76:.76+(t-.82)/.18*.24}
 function rescueWorldPhase(t){return t<=.44?t/.44*.76:t<=.82?.76+(t-.44)/.38*.11:.87+(t-.82)/.18*.13}
 function rescueSignPhase(t){return t<=.44?rescuePhase(t):Math.min(1,.76+(t-.44)/.12*.24)}
 function sceneTime(n,t){const i=Math.max(0,Math.min(route.length,Number.isFinite(n)?Math.trunc(n):0));return stageTimes[i]+(route[i]?worldDuration(route[i]):0)/1000*actionClock(i,i===8?rescueWorldPhase(rescueTimeline(Math.max(0,Math.min(1,Number.isFinite(t)?t:0)))):Math.max(0,Math.min(1,Number.isFinite(t)?t:0)))}
 function roofNode(v,n,t){const c=carAt(v,sceneTime(n,t));return {x:c.roofX,y:c.roofY,depth:'car',carId:c.id}}
 // Checkpoint locations are the actual moving vehicle contacts at their stage boundaries.
 const firstDodgeCar=traffic.find(v=>v.id===-1);
 for(const [i,v] of [[0,firstDodgeCar],[1,foregroundCars[0]],[2,foregroundCars[3]]]){const q=roofNode(v,i,1);route[i].x=q.x;route[i].y=q.y}
 const checkpoints=[{x:100,y:0,f:0,depth:'sidewalk'},...route.map((q,i)=>({x:q.x,y:q.y,f:0,depth:i<=2?'car':i>=3&&i<=5?'roof':i===8?'farBus':i>=9&&i<=11?'bus':i>=12?'interior':'sidewalk'}))],original=checkpoints.map(q=>({...q}));
 const stops=[{x:650,num:1}];
 let sprites=[],stunts=[],back=[],seq={},stuntSeq={},anchors=new WeakMap(),npcArt={},cbdArt={},cbdSeq={},cbdFPS={},mopedFrames=[],motherFrames=[],motherSeq={},cbdReview=null;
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
  const doorW=Math.min(40,Math.max(27,w*.29)),dx=Math.min(x+w*.58,x+w-doorW-7);R(c,dx,wt,doorW,-wt-4,'#263e4a');R(c,dx+3,wt+4,doorW-6,-wt-13,'#82a1a9');R(c,dx+doorW-6,-42,3,14,'#e0d6b7');
  R(c,x,top+30,w,3,accent);R(c,x,-7,w,7,'#8c9692');
  const displayX=x+11,displayW=Math.max(12,Math.floor(w*.48));
  if(name==='편의점'||name==='약국'||name==='서점'){for(let row=0;row<3;row++){const yy=-23-row*11;if(yy<=wt+6)break;R(c,displayX,yy,displayW,2,'#d4ded4');for(let j=0;j<displayW-5;j+=8){const pal=['#d0c196','#91ada1','#e1ddd1','#b77d72','#88a5b5'];R(c,displayX+j+2,yy-6,5,6,pal[(j/8+row+style)%pal.length]);R(c,displayX+j+3,yy-5,2,2,'#e4e4d7')}}}
  else{for(let j=0;j<2;j++){const xx=displayX+j*25;R(c,xx,-26,20,3,'#aa8867');R(c,xx+8,-23,3,10,'#53636b');R(c,xx+2,-31,4,5,'#e1d2b3');R(c,xx+13,-29,4,3,'#c09e75')}R(c,displayX,wt+5,displayW,3,'#d7c8a4')}
  R(c,dx+3,-16,doorW-6,8,'#41606a');R(c,dx+doorW/2-5,-78,10,8,'#e6dfb9');R(c,dx+doorW/2-4,-77,8,1,'#718583');
  if(name==='약국'){R(c,x+w-23,top+13,12,12,'#e1e7d5');R(c,x+w-18,top+14,3,10,'#3c9573');R(c,x+w-22,top+18,10,3,'#3c9573')}
  if(name==='편의점'){R(c,x+4,top+9,w-8,3,'#e0a64c');R(c,x+4,top+29,w-8,3,'#438b79')}
  if(name==='카페'||name==='커피'){R(c,x+w-23,top+14,9,9,'#e8d9ba');R(c,x+w-14,top+16,4,5,'#e8d9ba');R(c,x+w-25,top+24,15,2,'#d8c5a4')}
  if(name==='식당'||name==='분식'){R(c,x+w-25,-43,18,27,'#d5c8b1');for(let j=0;j<4;j++)R(c,x+w-22,-39+j*5,10,2,'#8e6955')}
  R(c,x+2,-9,w-4,2,'#f0e5cf70');
  if(style===0||style===2){P(c,[[x+2,wt],[x+w-2,wt],[x+w+7,wt+13],[x-6,wt+13]],accent);for(let xx=x;xx<x+w;xx+=20)R(c,xx,wt+2,8,11,'#e8ded04a');R(c,x-6,wt+12,w+13,4,trim)}
  if(style===1){R(c,x+7,top+8,w-14,4,'#e7f0e5');R(c,x+7,top+29,w-14,3,'#83ad8c')}
 }
 function tree(c,x,y,seed){R(c,x-5,y-103,10,103,'#69665a');L(c,x,y-57,x-27,y-95,'#756d5e',5);L(c,x,y-60,x+30,y-104,'#756d5e',5);for(let j=0;j<23;j++){let a=rnd(seed+j*5),b=rnd(seed+j*5+1);E(c,x+(a-.5)*95,y-77-b*58,16+rnd(seed+j)*15,15,['#4c8069','#669777','#91aa73','#b5c58a'][j%4])}}
 function planter(c,x,y,w=106){R(c,x,y-30,w,30,'#899a9d');R(c,x-4,y-31,w+8,7,'#d4d6ce');for(let j=0;j<w;j+=13)E(c,x+j,y-31,13,13+rnd(x+j)*9,['#5b896b','#85a278','#a3b883'][j%3]);R(c,x+4,y-9,w-8,3,'#6d7c81')}
 function bench(c,x,y){R(c,x,y-24,94,7,'#9d7052');R(c,x,y-45,94,9,'#b58d64');R(c,x+8,y-18,7,18,'#455969');R(c,x+80,y-18,7,18,'#455969')}
 function pole(c,x){R(c,x,-162,5,162,'#667e88');R(c,x,-164,47,5,'#667e88');R(c,x+37,-165,17,7,'#b5cbd0')}
 function shelter(c,x,n){R(c,x-85,-102,171,5,'#526b78');R(c,x-92,-110,188,9,'#b8d7de');R(c,x-83,-101,5,101,'#617b88');R(c,x+80,-101,5,101,'#617b88');R(c,x-79,-98,158,84,'#a9d2d54a');for(let j=0;j<3;j++)R(c,x-78+j*54,-98,2,84,'#a9bec5');R(c,x-57,-25,108,6,'#8195a0');R(c,x-49,-19,4,19,'#637784');R(c,x+44,-19,4,19,'#637784');R(c,x+101,-113,5,113,'#627d8d');R(c,x+84,-143,39,31,'#e8f1eb');R(c,x+87,-140,33,24,'#246ba6');T(c,'BUS',x+91,-124,'#fff',11);R(c,x-72,-91,115,18,'#243944');T(c,'정류장 '+n,x-64,-78,'#e1ebed',12);R(c,x-18,-62,75,17,'#213743');T(c,n===3?'도착':'곧 출발',x-11,-50,'#f0d38e',11)}
 function crosswalk(c,x){for(let i=0;i<9;i++)R(c,x+i*18,20,11,87,'#e5e8e6');R(c,x-5,-7,170,8,'#e8bf55');for(const off of [0,160]){R(c,x+off,-130,5,130,'#6b7b82');R(c,x+off-10,-134,24,48,'#25353c');E(c,x+off+2,-122,6,6,'#61716e');E(c,x+off+2,-98,6,6,'#50c584')}}
 function bus(c,x,doors=false,seconds=0,motion={}){
  const y=0,w=365,h=138,top=-138;
  // Project onto the road plane, never onto the translated airborne bus.
  const lift=Math.max(0,motion.lift||0),shadowY=7+lift,spread=lift/155;
  c.save();if(motion.shadowSpans?.length){c.beginPath();for(const [lo,hi] of motion.shadowSpans)c.rect(lo,shadowY-30,hi-lo,60);c.clip();}
  c.globalAlpha*=Math.max(.18,1-spread*.72);E(c,x+w/2,shadowY,177+spread*20,9+spread*4,'#344b5550');c.restore();
  c.save();c.translate(x+w/2,-10);c.rotate(motion.tilt||0);c.translate(-x-w/2,10+(motion.bob||0));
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
  P(c,[[x+310,top+30],[x+343,top+30],[x+359,top+44],[x+359,top+82],[x+310,top+82]],'#86a6b5');R(c,x+314,top+34,27,38,'#9cbdca');P(c,[[x+315,top+36],[x+321,top+36],[x+346,top+78],[x+339,top+78]],'#d2e2e250');
  R(c,x+318,top+14,37,14,'#23343a');T(c,'340',x+323,top+25,'#f6d778',11);
  R(c,x+8,-48,149,6,'#e5eae5');R(c,x+202,-48,60,6,'#e5eae5');R(c,x+307,-48,48,6,'#e5eae5');T(c,'간선버스',x+59,-56,'#f3f4ed',14);T(c,'340',x+212,-55,'#f3f4ed',13);
  for(const dx of [63,236]){E(c,x+dx,-15,25,25,'#23313a');E(c,x+dx,-12,19,19,'#222b30');E(c,x+dx,-12,12,12,'#abb9bd');E(c,x+dx,-12,7,7,'#637780');for(let i=0;i<6;i++){let a=i*Math.PI/3+(motion.wheel??seconds*6);E(c,x+dx+Math.cos(a)*9,-12+Math.sin(a)*9,1.5,1.5,'#dce3df')}}
  R(c,x+1,-47,7,13,'#c24f4d');R(c,x+w-10,-41,9,9,'#f6e6ad');R(c,x+1,-8,22,5,'#738792');R(c,x+w-25,-8,22,5,'#738792');
  L(c,x+w-9,top+48,x+w+9,top+35,'#283d4c',3);R(c,x+w+6,top+29,7,13,'#334b5b');c.restore();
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
   const low=[[315,135,'커피',0,-150],[460,140,'약국',1,-142],[620,145,'편의점',1,-150],[1035,168,'베이커리',2,-154],[1450,156,'카페',0,SHOP_ROOF],[1610,170,'편의점',1,SHOP_ROOF],[1784,170,'식당',2,SHOP_ROOF],[1990,150,'안경',3,SHOP_ROOF],[2146,174,'서점',2,SHOP_ROOF],[2370,150,'분식',0,-143],[2660,138,'커피',0,-148],[3325,165,'카페',1,-154],[3530,155,'편의점',1,-150],[4010,80,'약국',3,-142]];
   low.forEach(([xx,w,name,k,top])=>shop(c,xx,w,name,k,top,k));
   // Visible side alleys and stair/landing surfaces between the roofs.
   for(const xx of [1425,1957,2324]){R(c,xx,-54,20,54,'#667c82');R(c,xx+4,-46,12,37,'#526d78');R(c,xx,-3,24,3,'#d8dcd0')}
   for(const xx of [1510,1680,1850,2030,2240]){R(c,xx-23,SHOP_ROOF-12,23,12,'#b3c0bb');R(c,xx-19,SHOP_ROOF-16,14,4,'#d3d9d1');for(let k=0;k<3;k++)R(c,xx-20+k*6,SHOP_ROOF-8,3,4,'#778d90')}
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
   // Tower crane on the construction roof. Its jib extends over the plaza.
   const mast=3240,mastTop=-496,mastBase=-176;
   R(c,mast-15,mastBase-9,46,9,'#63747a');R(c,mast-7,mastTop,6,mastBase-mastTop,'#a78c52');R(c,mast+17,mastTop,6,mastBase-mastTop,'#a78c52');
   for(let yy=mastTop+8;yy<mastBase-18;yy+=24){L(c,mast-4,yy,mast+20,yy,'#d4b76b',3);L(c,mast-4,yy,mast+20,yy+23,'#b09a63',3);L(c,mast+20,yy,mast-4,yy+23,'#b09a63',2)}
   R(c,2880,-493,485,5,'#b7a05f');R(c,2880,-475,485,5,'#8f7a4f');
   for(let xx=2880;xx<3347;xx+=24){L(c,xx,-490,xx+12,-476,'#c9af6c',3);L(c,xx+12,-476,xx+24,-490,'#c9af6c',3)}
   R(c,mast-12,-500,40,10,'#c8a762');R(c,mast-5,-475,27,20,'#6f8289');R(c,mast, -471,18,10,'#a9c5cf');R(c,3320,-471,44,18,'#747e7c');R(c,3322,-469,40,3,'#9ea4a0');
   R(c,3036,-479,28,12,'#475b65');R(c,3040,-479,5,4,'#d1b46e');R(c,3055,-479,5,4,'#d1b46e');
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
  P(c,van?[[x+19,top+7],[x+39,top+7],[x+68,-40],[x+49,-40]]:[[x+44,top+5],[x+59,top+5],[x+82,-36],[x+65,-36]],'#c7dce02e');
  R(c,x+12,-31,w-24,2,'#eff2ea80');R(c,x+9,-28,w-18,6,'#f3f3ed16');R(c,x+6,-19,w-12,5,'#273c4960');
  // Each visible door gets one handle; seams do not imply extra handles.
  const seams=van?[44,108,130]:[30,64,105];
  for(const dx of seams)R(c,x+dx,-34,1,17,'#344b5a80');
  if(taxi){R(c,x+38,-29,50,8,'#d7aa58');T(c,'택시',x+52,-22,'#46545a',8)}
  for(const dx of van?[49,112]:[36,69]){
   R(c,x+dx,-28,7,2,'#324b5a');R(c,x+dx+1,-28,5,1,'#d5dfdc');
  }
  R(c,x+w-18,-40,8,4,'#304653');R(c,x+w-16,-39,5,2,'#b8c8cb');R(c,x+w-6,-27,6,9,'#eff0d4');R(c,x+w-6,-26,5,3,'#fff8d7');R(c,x+w-10,-18,10,4,'#2d414e');R(c,x+1,-29,6,9,'#a74f50');R(c,x+2,-27,4,3,'#e89080');R(c,x+5,-20,w-10,3,'#586a7170');R(c,x+2,-13,15,5,'#7a8e94');R(c,x+w-18,-13,16,5,'#7a8e94');
  for(const dx of [25,w-25]){E(c,x+dx,-9,16,15,'#334650');E(c,x+dx,-9,14,14,'#232c35');E(c,x+dx,-9,11,11,'#43535d');E(c,x+dx,-9,9,9,'#a4b1b5');E(c,x+dx,-9,5,5,'#52666f');for(let j=0;j<4;j++){const a=wheelPhase+j*Math.PI/2;L(c,x+dx+Math.cos(a)*3,-9+Math.sin(a)*3,x+dx+Math.cos(a)*8,-9+Math.sin(a)*8,'#c5cece',1)}}
  R(c,x+w-22,-18,12,4,'#e5e8dc');R(c,x+w-21,-17,7,1,'#658076');
  if(taxi){R(c,x+57,top-6,22,6,'#e7b860');T(c,'TAXI',x+58,top-1,'#394a50',6);}
 }
 function drawAtlas(c,im,x,y,size=96,mirror=false){if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}c.save();c.translate(x,y);if(mirror)c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*foot,size,size);c.restore()}
 const cbdNames={businessman:'cbdReviewOfficeMan',commuter:'cbdReviewCommuter',grandma:'cbdReviewOld',cleaner:'cbdReviewOld',student:'cbdReviewJimin',officeWoman:'cbdReviewOfficeWoman',clerk:'cbdReviewOfficeWoman'};
 function cbdFrame(id,kind,seconds){const frames=cbdArt[id],ids=cbdSeq[id]?.[kind]||cbdSeq[id]?.idle||[0],fps=cbdFPS[id]?.[kind]||4;return frames?.[ids[Math.floor(Math.max(0,seconds)*fps)%ids.length]]||frames?.[0]}
 function person(c,id,x,y,frame=0,mirror=false,kind='idle',seconds=0,size=104){const im=cbdFrame(cbdNames[id],kind,seconds)||npcArt[id]?.[frame]||npcArt[id]?.[0];if(im)drawAtlas(c,im,x,y,size,mirror);else npc(c,x,y,3)}
 function scooter(c,x,y,t){const approved=cbdFrame('cbdReviewRider','ride',t*3.2);if(approved&&cbdSeq.cbdReviewRider?.ride){drawAtlas(c,approved,x,y,134,true);return}if(mopedFrames.length){const im=mopedFrames[Math.floor(t*16)%8];c.save();c.translate(x,y);c.scale(-1,1);c.imageSmoothingEnabled=false;c.drawImage(im,-67,-114,134,134);c.restore()}else cyclist(c,x,y,1)}
 // Use the same reduced-palette mother/stroller atlas reviewed in the Character Designer.
 function motherAndStroller(c,n,t){
  if(!motherFrames.length)return;
  const animT=n===8?rescueTimeline(t):t,startled=n===8&&animT>=.058&&animT<.38,kind=startled?'startled':'idle',ids=motherSeq[kind]||[0];
  const frame=ids[Math.min(ids.length-1,startled?Math.floor((animT-.058)/.322*ids.length):Math.floor(sceneTime(n,t)*4)%ids.length)]||0;
  const im=motherFrames[frame]||motherFrames[0];
  // Mother is on the left, the stroller at the right under the sign.
  drawAtlas(c,im,3018,-4,116,false);
 }
 function fallingSign(c,t){
  const q=clamp(t/.57),hit=t>.57,v=hit?clamp((actionClock(8,t)-actionClock(8,.57))/(1-actionClock(8,.57))):0;
  const x=3050+420*v,y=hit?-105-115*Math.sin(Math.PI*v)+100*v:mix(-252,-105,q*q),angle=hit?.65-v*8:q*.65;
  // Before the sling fails, the sign is suspended below the crane trolley by two slings.
  // At .10 the sling breaks; the hook remains overhead while the sign falls independently.
  const hookY=-292,fail=.10;
  L(c,3046,-467,3046,hookY-8,'#4b5960',2);L(c,3053,-467,3053,hookY-8,'#7a8889',1);
  R(c,3043,hookY-9,12,9,'#40535e');R(c,3045,hookY-8,8,2,'#b9a36b');
  c.strokeStyle='#4b5960';c.lineWidth=3;c.beginPath();c.moveTo(3050,hookY);c.lineTo(3050,hookY+5);c.arc(3054,hookY+5,4,Math.PI,Math.PI*2,true);c.stroke();
  if(t<fail){const end=(dx)=>[x+dx*Math.cos(angle)+18*Math.sin(angle),y+dx*Math.sin(angle)-18*Math.cos(angle)];for(const dx of [-42,42]){const pt=end(dx);L(c,3054,hookY+7,pt[0],pt[1],'#606b6d',2)}}
  else{L(c,3054,hookY+7,3039,hookY+23,'#657278',2);L(c,3054,hookY+7,3071,hookY+20,'#657278',2)}
  c.save();c.translate(x,y);c.rotate(angle);R(c,-52,-18,104,36,'#374e60');R(c,-48,-14,96,28,'#f0e1c8');R(c,-45,-12,90,2,'#fcf2dc');T(c,'커피 전문점',-39,5,'#3d5360',12);R(c,-44,-20,5,4,'#6d7f81');R(c,39,-20,5,4,'#6d7f81');c.restore();
 }
 const busX=[440,560,710,1185,1490,1810,2200,2570,3110,3300,3500,3650,3650,3650,3650,3650];
 // Dedicated low-resolution right-facing driver sprite, four steering frames.
 const driverFrames=new Map();
 function driverSprite(frame){
  if(driverFrames.has(frame))return driverFrames.get(frame);
  const cv=document.createElement('canvas');cv.width=52;cv.height=48;const c=cv.getContext('2d');
  const ink='#263340',navy='#35495e',mid='#4d6377',lit='#6c8290',skin='#d2a78a',shadow='#a97c67',hi='#ebc6a4';
  P(c,[[5,17],[10,17],[11,33],[24,33],[24,38],[6,38],[4,34]],'#293e4d');R(c,5,18,3,15,'#56717d');R(c,8,36,5,10,'#40545e');
  P(c,[[13,28],[24,28],[31,32],[36,41],[33,44],[28,43],[24,37],[13,36]],ink);P(c,[[15,29],[24,30],[30,34],[34,41],[30,41],[25,35],[15,34]],'#424e59');R(c,31,42,9,4,'#242c33');R(c,33,42,5,1,'#68757a');
  P(c,[[12,16],[22,15],[27,19],[27,29],[24,34],[12,34],[9,28],[9,21]],ink);P(c,[[13,17],[21,17],[25,21],[24,31],[13,32],[11,27],[11,21]],navy);R(c,13,18,3,12,mid);R(c,14,18,5,2,lit);P(c,[[18,17],[23,17],[21,22],[18,20]],'#d5dbd8');P(c,[[21,20],[23,21],[22,29],[20,30],[20,24]],'#202f42');R(c,13,23,5,4,'#33485a');R(c,14,23,3,1,'#7b919b');R(c,12,18,5,1,'#b4ad94');
  // Nose, eyes and visor point toward the windshield, not the passengers.
  P(c,[[13,5],[23,4],[27,8],[27,12],[29,14],[27,16],[27,19],[23,21],[16,20],[13,17],[11,12]],ink);
  P(c,[[15,8],[24,7],[26,10],[26,13],[28,14],[26,15],[26,18],[23,19],[17,18],[15,15],[13,13]],skin);R(c,22,8,3,3,hi);R(c,24,11,2,1,'#382e2a');R(c,23,10,3,1,'#795b4f');R(c,25,16,2,1,'#79534a');R(c,16,12,3,4,shadow);R(c,16,12,2,2,hi);R(c,17,18,5,2,shadow);R(c,15,9,2,4,'#424047');
  P(c,[[11,8],[12,3],[17,1],[24,1],[28,4],[28,7],[31,8],[30,10],[16,9],[11,10]],ink);P(c,[[13,7],[14,4],[18,3],[24,3],[27,5],[27,7]],navy);R(c,15,4,8,1,lit);R(c,15,7,12,1,'#8796a0');R(c,26,8,5,1,'#b5b49d');R(c,23,5,2,2,'#d2b76e');
  const q=[0,1,0,-1][frame%4];E(c,40,27,10,7,ink);E(c,40,27,7,4,'#879ba4');L(c,35,27,45,27,'#3b4b56',2);
  P(c,[[23,19],[28,20],[33,23+q],[39,21+q],[42,23+q],[41,26+q],[32,27+q],[26,25],[23,24]],ink);P(c,[[24,20],[28,21],[33,24+q],[39,22+q],[40,24+q],[33,26+q],[27,24]],mid);R(c,38,22+q,4,3,skin);R(c,39,22+q,2,1,hi);
  P(c,[[14,19],[19,21],[24,28],[33,31-q],[35,29-q],[38,30-q],[37,34-q],[31,35-q],[22,31],[16,26]],ink);P(c,[[15,20],[19,22],[24,29],[32,32-q],[35,30-q],[35,33-q],[31,34-q],[23,30],[17,25]],mid);R(c,34,30-q,4,3,skin);R(c,35,30-q,2,1,hi);driverFrames.set(frame,cv);return cv;
 }
 function driver(c,x,y,seconds,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);c.imageSmoothingEnabled=false;c.drawImage(driverSprite(Math.floor(seconds*3)%4),-32,-78,104,96);c.restore()}
 const CABIN_LEFT=4080,CABIN_RIGHT=5100,ENTRY_X=4920,READER_X=4795,JIMIN_X=4380,MEET_X=4450,RAIL_X=4660,RAIL_Y=-153;
 const SCAN_START=.36,SCAN_END=.92,SCAN_ACCEPT=SCAN_START+(SCAN_END-SCAN_START)*.48;
 // Cabin seats share one renderer; coordinates and facing are cabin layout data.
 function cabinSeat(c,x,col,{width=80,top=-58,back='right'}={}){
  const bx=back==='left'?x:x+width-18,base=top+39;
  R(c,x,top,width,39,'#355264');R(c,x+3,top+3,width-6,30,col);
  R(c,bx,top-25,18,66,'#345568');R(c,bx+2,top-21,13,47,col);
  R(c,x+3,base,8,Math.max(0,-base),'#647b83');R(c,x+width-17,base,8,Math.max(0,-base),'#647b83');R(c,x+6,top+6,width-11,2,'#a1bdc050');
 }
 function interior(c,n,t,options={}){
  const x=CABIN_LEFT,w=CABIN_RIGHT-x,top=-242;R(c,x-6,top-9,w+12,264,'#354b5b');R(c,x,top,w,252,'#e3e2d5');R(c,x,top,w,24,'#b7c5c4');R(c,x+12,top+6,w-24,6,'#f4f2dc');
  for(let xx=x+28;xx<x+w-70;xx+=164){R(c,xx,top+16,88,4,'#fbf3d1');R(c,xx,top+20,88,2,'#c7c4ad')}
  R(c,x+10,-208,w-20,117,'#486573');
  const travel=options.travel??(n>=13?Math.max(0,sceneTime(n,t)-stageTimes[13])*42:0);
  // One continuous world-space skyline behind every pane. Building identities
  // never wrap at a window edge; the window frames simply occlude them.
  for(let i=0;i<5;i++){
   const xx=x+15+i*199;R(c,xx,-200,187,101,'#b2d1db');R(c,xx+3,-146,181,36,'#90adb7');
   c.save();c.beginPath();c.rect(xx,-200,187,101);c.clip();
   for(const layer of [{spacing:53,parallax:.40,base:-118,low:27,range:34,color:'#a8c5cc',trim:'#c1d7db'},{spacing:83,parallax:1,base:-109,low:34,range:53,color:'#91b1bf',trim:'#b6cdd3'}]){
    const shift=travel*layer.parallax,first=Math.floor((xx-x+shift-100)/layer.spacing),last=Math.ceil((xx+187-x+shift)/layer.spacing);
    for(let j=first;j<=last;j++){const k=x+j*layer.spacing-shift,seed=((j*37%97)+97)%97,h=layer.low+seed%layer.range,w=layer.spacing-9-seed%9;
     R(c,k,layer.base-h,w,h,layer.color);R(c,k+5,layer.base-h+7,4,Math.max(6,h*.45),layer.trim);
     if(w>45){R(c,k+w-12,layer.base-h+7,3,Math.max(6,h*.37),layer.trim);R(c,k+2,layer.base-h,w-4,2,layer.trim)}
    }
   }
   c.restore();P(c,[[xx+8,-196],[xx+25,-196],[xx+118,-101],[xx+100,-101]],'#e7f3ec44');R(c,xx+184,-200,4,101,'#576e78');R(c,xx,-101,187,3,'#d4e0dc');
  }
  R(c,x,-96,w,96,'#b6c0ba');R(c,x,-90,w,6,'#d3d7ca');R(c,x,-14,w,14,'#9daaa8');R(c,x,0,w,35,'#647983');R(c,x,1,w,3,'#cfd2c2');for(let xx=x+4;xx<x+w;xx+=34)R(c,xx,7,1,25,'#84979a');
  for(const [xx,col] of [[4100,'#426e90'],[4190,'#9a7180'],[4320,'#426e90'],[4430,'#426e90']])cabinSeat(c,xx,col);
  for(const seat of options.extraSeats||[])cabinSeat(c,seat.x,seat.color,seat);
  // Front entrance is on the right, adjacent to forward-facing driver.
  const door=4880,open=options.open??(n===12&&t<.9);R(c,door,-178,92,178,'#354e5e');if(open){R(c,door+6,-172,80,159,'#344b57');R(c,door+8,-164,76,130,'#71929b')}else{R(c,door+7,-172,78,134,'#a7cbd4');R(c,door+45,-172,5,134,'#587785');R(c,door+8,-38,76,25,'#526d7a')}R(c,door,-13,92,13,'#e0bc64');R(c,door,-5,92,5,'#f4da8e');L(c,door+11,-160,door+11,-60,'#d5bb72',3);
  R(c,5068,-204,24,108,'#587c8b');P(c,[[5070,-198],[5092,-190],[5092,-103],[5070,-103]],'#bedce0');R(c,4981,-170,5,170,'#526d79');R(c,4986,-170,13,99,'#c6d8d62e');driver(c,5010,-50,sceneTime(n,t),.90);P(c,[[5055,-49],[5094,-65],[5094,0],[5055,0]],'#425b69');R(c,5064,-54,22,4,'#263b49');R(c,5072,-53,8,2,'#82a7a8');
  R(c,x+25,-215,785,4,'#dfbd73');for(const xx of [4160,4300,4510,4815]){R(c,xx,-212,5,212,'#bc9549');R(c,xx+1,-210,2,208,'#e8cd87');R(c,xx-5,-217,16,7,'#e5c67f')}
  for(let xx=4210;xx<4800;xx+=90){L(c,xx,-211,xx,-190,'#8f9c97',3);P(c,[[xx-8,-190],[xx+8,-190],[xx+4,-178],[xx-4,-178]],'#d7b46a');P(c,[[xx-4,-187],[xx+4,-187],[xx+2,-182],[xx-2,-182]],'#829d9e')}
  L(c,RAIL_X-22,-211,RAIL_X-22,RAIL_Y,'#ad8f52',4);L(c,RAIL_X+22,-211,RAIL_X+22,RAIL_Y,'#ad8f52',4);R(c,RAIL_X-26,RAIL_Y-3,52,6,'#b68f47');R(c,RAIL_X-24,RAIL_Y-3,48,2,'#f1d793');
  const accepted=options.accepted??(n>13||n===13&&t>=SCAN_ACCEPT);
  R(c,READER_X-9,-63,8,63,'#526d77');R(c,READER_X-24,-88,39,37,'#243d4d');R(c,READER_X-20,-84,31,17,accepted?'#78cf90':'#89b1b8');
  R(c,READER_X-17,-62,25,9,'#3b5362');R(c,READER_X-9,-61,14,7,accepted?'#65ad86':'#7c929d');E(c,READER_X+10,-58,2,2,accepted?'#7de99a':'#e8cb80');
  if(accepted){L(c,READER_X-10,-76,READER_X-5,-71,'#285d4c',2);L(c,READER_X-5,-71,READER_X+4,-80,'#285d4c',2);}
  else{R(c,READER_X-10,-77,13,7,'#d3e1df');R(c,READER_X-8,-75,5,2,'#617d83');}
  if(!options.customPassengers){person(c,'businessman',4540,-10,0,true,'idle',sceneTime(n,t));person(c,'grandma',4200,-10,0,true,'idle',sceneTime(n,t));person(c,'commuter',4285,-10,0,false,'phoneCheck',sceneTime(n,t),100);jimin(c,JIMIN_X,-2,n===14?t:0,false);}
 }
 const dialogueLines=[
 {id:'mother-panic',stage:8,speaker:'mother',text:'어떡해!!!!',start:.048333333333,end:.204166666667},
 {id:'mother-thanks',stage:8,speaker:'mother',text:'학생아, 고마워요!',start:.420833333333,end:.745833333333},
 {id:'jihoon-no-problem',stage:8,speaker:'jihoon',text:'아니에요.',start:.754166666667,end:.854166666667},
 {id:'jihoon-missed-bus',stage:0,speaker:'jihoon',text:'앗! 버스 놓쳤다!',start:.26,end:.96},
 {id:'jihoon-greet-jimin',speaker:'jihoon',text:'어, 지민아!',start:.39,end:.55},
 {id:'jimin-study',speaker:'jimin',text:'야, 너 공부했어?',start:.59,end:.77},
 {id:'jihoon-reply',speaker:'jihoon',text:'응, 조금 했어.',start:.80,end:.99}
 ];
 function dialogueAt(n,t,wrong=false){return !wrong?dialogueLines.find(q=>(q.stage??14)===n&&t>=q.start&&t<q.end)||null:null}
 function speechBubble(c,x,y,msg,opts){return window.ExamTrapUI.speechBubble(c,x,y,msg,opts)}
 // Both bus and review scenes share the canonical visible standing-height ratio.
 function jiminSize(reference,size=96){return window.ExamTrapBoyScale.jiminSize(reference,cbdArt.cbdReviewJimin?.[0],size)}
 function jimin(c,x,y,t,mirror=true){const approved=cbdFrame('cbdReviewJimin','idle',t*11);if(approved){drawAtlas(c,approved,x,y,jiminSize(sprites[0],112),mirror);return}const im=sprites[0];if(!im){npc(c,x,y,2);return}c.save();c.translate(x,y);c.scale(mirror?-1:1,1);c.filter='hue-rotate(22deg) saturate(.78)';drawAtlas(c,im,0,0,112*window.ExamTrapBoyScale.ratio);c.restore();R(c,x-10,y-56,20,11,'#64778d');}
 function loc(i){const q=checkpoints[Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(i)?Math.trunc(i):0))];return {x:q.x,y:q.y,f:0}}
 function position(n,t,wrong){
  n=Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(n)?Math.trunc(n):0));t=clamp(Number.isFinite(t)?t:0);
  const a=checkpoints[n],b=checkpoints[n+1]||a,k=route[n]?.kind,u=(l,h)=>clamp((t-l)/(h-l)),arc=(l,h,height)=>Math.sin(Math.PI*u(l,h))*height;
  if(n===route.length)return {...a,x:MEET_X,act:'idle',phase:0,hidden:false,scale:1,face:-1};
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
  if(k==='roofrun')hops([a,{x:1690,y:SHOP_ROOF,depth:'roof'},b],[22,19],['run','run']);
  if(k==='roofgap')hops([a,{x:2065,y:SHOP_ROOF,depth:'roof'},b],[77,28],['somersault','jump']);
  if(k==='roofdrop'){p.y-=arc(.05,.95,83);p.act='somersault';p.depth=t<.85?'roof':'sidewalk'}
  if(k==='savebaby'){
   const raw=t;t=rescueTimeline(t);
   const q=rescuePhase(t),r=(l,h)=>clamp((q-l)/(h-l));
   if(t<=.44){
    if(q<.18){p.x=mix(a.x,2944,sm(r(0,.18)));p.y=0;p.act='run';p.phase=r(0,.18);p.depth='sidewalk'}
    else{p.x=q<.57?mix(2944,3006,sm(r(.18,.57))):mix(3006,3050,sm(r(.57,.76)));p.y=q<.57?mix(0,-48,sm(r(.18,.57))):mix(-48,-68,sm(r(.57,.76)));p.act='tornadoKick';p.phase=q<.57?r(.18,.57)*.70:.70+r(.57,.76)*.30;p.depth='sidewalk'}
   }else if(t<.50){const v=sm(u(.44,.50));p.x=mix(3050,3090,v);p.y=mix(-68,0,v);p.act='crouch';p.phase=v;p.depth='sidewalk'}
   else if(t<.825){p.x=3090;p.y=0;p.act='idle';p.phase=0;p.face=-1;p.depth='sidewalk'}
   else{const bp=busPosition(n,raw),v=sm(u(.825,.96));p.x=mix(3090,bp.x+BUS_REAR_GRIP,v);p.y=mix(0,BUS_HANG,v)-arc(.825,.96,42);p.act=t>=.96?'hang':'jump';p.phase=u(.825,.96);p.depth='farBus';p.roofOcclusion=t>=.96;if(t>=.96)p.x=bp.x+BUS_REAR_GRIP}
  }
  if(k==='climb'){
   const bp=busPosition(n,t);p.depth='bus';p.scale=1;
   if(t<.32){p.x=bp.x+BUS_REAR_GRIP;p.y=mix(BUS_HANG,BUS_ROOF+14,sm(u(0,.32)));p.act='hang';p.depth='farBus';p.roofOcclusion=true}
   else{const v=u(.32,1);p.x=bp.x+BUS_REAR_GRIP;p.y=mix(BUS_ROOF+14,BUS_ROOF,sm(v))-Math.sin(Math.PI*v)*58;p.act=v>.92?'idle':'somersault';p.phase=v;p.depth=p.y<=BUS_ROOF?'bus':'farBus';p.roofOcclusion=p.depth==='farBus'}
  }
  if(k==='redlight'){
   const bp=busPosition(n,t),offset=mix(BUS_REAR_GRIP,90,sm(t));p.x=bp.x+offset;p.y=roofContact(offset);p.act='carBrace';p.phase=sceneTime(n,t)%1;p.depth='bus';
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
   else{const v=sm(u(.70,1));p.x=ENTRY_X;p.y=0;p.act='idle';p.face=-1;p.depth='interior';p.hidden=t<.70}
  }
  if(k==='scan'){p.x=mix(a.x,b.x,sm(u(0,SCAN_START)));p.act=t<SCAN_START?'run':t<SCAN_END?'cardTap':'idle';p.phase=t<SCAN_START?0:t<SCAN_END?u(SCAN_START,SCAN_END):0;p.face=-1;p.depth='interior'}
  if(k==='jimin'){
   p.depth='interior';p.face=-1;p.scale=1;
   const anchors=window.EXAM_JIHOON_STUNTS?.busSwing?.anchors,i=anchors?anchors.length-1:0,A=anchors?.[i]||{hand:[21,5],foot:[26,44]};
   const grip={x:RAIL_X,y:RAIL_Y};
   const anchor=angle=>{const dx=(A.foot[0]-A.hand[0])*112/48,dy=(A.foot[1]-A.hand[1])*112/48;return {x:grip.x+dx*Math.cos(angle)-dy*Math.sin(angle),y:grip.y+dx*Math.sin(angle)+dy*Math.cos(angle)}};
   const initial=-.60,release=1.05,begin=anchor(initial),finish=anchor(release);
   if(t<.10){const v=u(0,.10);p.x=mix(a.x,begin.x,sm(v));p.y=mix(0,begin.y,sm(v))-Math.sin(Math.PI*v)*18;p.act='jump';p.phase=v}
   else if(t<.23){const v=sm(u(.10,.23)),angle=mix(initial,release,v),q=anchor(angle);p.x=q.x;p.y=q.y;p.act='busSwing';p.phase=1;p.frameIndex=i;p.grip=grip;p.gripAngle=angle;p.face=1}
   else if(t<.36){const v=u(.23,.36);p.x=mix(finish.x,MEET_X,sm(v));p.y=mix(finish.y,0,sm(v))-Math.sin(Math.PI*v)*30;p.act='somersault';p.phase=1-v;p.face=1}
   else{p.x=MEET_X;p.y=0;p.act=t<.39?'crouch':'idle';p.phase=0;p.face=-1}
  }
  // Distance is measured relative to the support. Running on a moving
  // bus must not cycle faster merely because the bus itself is travelling.
  if(p.act==='run'){
   const relativeX=p.depth==='bus'?p.x-busPosition(n,t).x:p.x;
   p.runDistance=relativeX;
   p.phase=runPhase(relativeX,p.scale||1);
  }
  return p
 }
 function busPosition(n,t){n=Math.max(0,Math.min(route.length,Number.isFinite(n)?Math.trunc(n):0));t=clamp(Number.isFinite(t)?t:0);const a=busX[Math.min(n,busX.length-1)],b=busX[Math.min(n+1,busX.length-1)];const v=n===0?sm(clamp((t-.24)/.76)):sm(actionClock(n,n===8?rescueWorldPhase(rescueTimeline(t)):t));return {x:mix(a,b,v),doors:n===0?t<.24:n===11?t>.54:n===12?t<.60:false}}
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
  c.save();c.translate(v.x+(direction<0?carWidth(v)*scale:0),y);c.scale(direction*scale,scale);car(c,0,v.color,v.kind,direction*v.x/(12*scale));if(v.braking){R(c,1,-29,7,9,'#ff6558');R(c,-2,-30,10,12,'#ff655850')}c.restore();
 }
 function player(p){if(p.hidden||!sprites.length)return;const custom=stuntSeq[p.act],frames=custom?stunts:sprites,ids=custom||seq[p.act]||(p.act==='grab'?seq.kick||seq.jump:p.act==='hang'?seq.hang||seq.jump:null)||seq.idle||[0],index=p.act==='tornadoKick'?Math.round(clamp(p.phase)*(ids.length-1)):Math.floor(clamp(p.phase,0,.999)*ids.length)%ids.length,im=frames[ids[index]]||sprites[0];if(!im)return;let foot=anchors.get(im);if(!foot){foot=window.EXAM_JIHOON_REFRESH.anchor(im);anchors.set(im,foot)}g.save();g.translate(Math.round(p.x),Math.round(p.y));g.scale((p.scale||1)*(p.face||1),p.scale||1);if(p.rot)g.rotate(p.rot);g.imageSmoothingEnabled=false;if(p.act==='busSwing'&&p.grip){const A=window.EXAM_JIHOON_STUNTS.busSwing.anchors[p.frameIndex];g.restore();g.save();g.translate(p.grip.x,p.grip.y);if(p.gripAngle)g.rotate(p.gripAngle);g.imageSmoothingEnabled=false;const frame=stunts[stuntSeq.busSwing[p.frameIndex]];g.drawImage(frame,-A.hand[0]*112/48,-A.hand[1]*112/48,112,112)}else g.drawImage(im,-56,-112*(p.act==='tornadoKick'||p.act==='roundhouse'||p.act==='cardTap'?45/48:foot),112,112);g.restore()}
 async function initScenery(){createBackdrop();if(window.EXAM_CBD_REVIEW&&!Object.keys(cbdArt).length){const review=cbdReview=await window.EXAM_CBD_REVIEW.build(),meta=review.metadata();cbdSeq=meta.sequences;cbdFPS=meta.animationFPS;for(const id of meta.assets)cbdArt[id]=review.getFrames(id);motherFrames=cbdArt.cbdReviewMother||[];motherSeq=cbdSeq.cbdReviewMother||{};if(!motherFrames.length)throw Error('Mother and stroller atlas missing')}if(!Object.keys(cbdArt).length&&window.EXAM_SUBWAY_NPCS&&!Object.keys(npcArt).length){const n=await window.EXAM_SUBWAY_NPCS.build();npcArt=n.art}}
 async function init(){await initScenery();const J=window.EXAM_JIHOON_REFRESH,S=window.EXAM_JIHOON_STUNTS;const uniform=await J.load();if(window.EXAM_DELIVERY_MOPED)mopedFrames=window.EXAM_DELIVERY_MOPED.build().frames;sprites=J.bagFrames(uniform);seq=J.animations;stunts=S.build(sprites,false,true);stuntSeq=S.animations;if(!sprites.length)throw Error('Jihoon sprite load failed')}
 function render({n,x,y,zoom,phase,animate,wrong,actors,markers,time}){
  n=Math.max(0,Math.min(checkpoints.length-1,Number.isFinite(n)?Math.trunc(n):0));const t=animate?clamp(Number.isFinite(phase)?phase:0):0,k=route[n]?.kind,bp=busPosition(n,wrong?0:t),seconds=sceneTime(n,wrong?0:t),inside=n>=13||(n===12&&animate&&t>=.60&&!wrong);if(inside){const vw=canvas.width/zoom;x=vw>1020?4590-vw/2:clamp(x,4080,5100-vw)}g.setTransform(1,0,0,1,0,0);g.fillStyle='#202b36';g.fillRect(0,0,canvas.width,canvas.height);g.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);g.imageSmoothingEnabled=false;if(!inside)for(const tile of back)if(tile.x+tile.im.width>=x&&tile.x<=x+canvas.width/zoom)g.drawImage(tile.im,tile.x,-RH);
  // Only reveal the interior after the hidden camera cut.
  if(inside)interior(g,n,t);
  // Red light stays red through the roof pause and swing.
  if(!inside){R(g,4032,-162,6,162,'#637987');R(g,4020,-168,30,62,'#25343d');E(g,4035,-154,9,9,n>=10?'#e95c52':'#884f4a');E(g,4035,-124,9,9,n<10?'#6acb83':'#4b6c5d');}
  if(actors&&!inside){
   const crowd=[
    [360,'officeWoman',false,'walk'],[610,'businessman',true,'idle'],[900,'commuter',false,'phoneCheck'],
    [1080,'officeWoman',false,'walk'],[1300,'grandma',true,'walk'],[1710,'businessman',false,'walk'],
    [2060,'officeWoman',true,'walk'],[2390,'commuter',false,'phoneCheck'],[2690,'grandma',true,'idle'],
    [2770,'businessman',false,'idle'],[3350,'officeWoman',false,'walk'],[3520,'commuter',true,'walk'],
    [3760,'businessman',false,'walk'],[3990,'grandma',true,'idle']
   ];
   const npcClock=Number.isFinite(time)?time/1000:seconds;
   for(const [i,[xx,id,mirror,kind]] of crowd.entries()){
    if(xx<x-100||xx>x+canvas.width/zoom+100)continue;
    const walking=kind==='walk',walkOffset=walking?(mirror?-1:1)*Math.sin(seconds*.24+i)*22:0;
    person(g,id,xx+walkOffset,SIDEWALK-1,0,mirror,kind,npcClock+i*.37,100+(i%3)*4);
   }
   if(n===0){const q=wrong?0:t;scooter(g,mix(525,122,q),0,q)}
   if(n<=10){motherAndStroller(g,n,t);if(n===8&&!wrong)fallingSign(g,rescueSignPhase(rescueTimeline(t)));else if(n>=9)fallingSign(g,1);else fallingSign(g,0)}
  }
  let p=animate&&n<route.length?position(n,t,wrong):{...checkpoints[n],act:checkpoints[n].depth==='car'||n===10||n===11?'carBrace':n===12?'grab':'idle',phase:0,hidden:false,scale:checkpoints[n].depth==='car'?1.08:1};if(n===15)p.x=MEET_X;if(n>=13&&!animate)p.face=-1;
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
  // Once attached on the unseen side, only pixels above the roof can be visible.
  // The approach still uses natural vehicle occlusion; the latch must not leak
  // through the rear window, bodywork, or wheel openings.
  if(p.depth==='farBus'){
   if(p.roofOcclusion||(!animate&&n===9)){g.save();g.beginPath();g.rect(bp.x,-RH,365,RH+BUS_ROOF);g.clip();showPlayer();g.restore()}
   else showPlayer();
  }
  // A brief hand-drawn impact burst, above the endangered stroller, not over it.
  if(k==='savebaby'&&animate&&!wrong&&rescuePhase(rescueTimeline(t))>=.57&&rescuePhase(rescueTimeline(t))<.67){const v=(rescuePhase(rescueTimeline(t))-.57)/.1;g.save();g.globalAlpha=(1-v)*.85;for(let j=0;j<7;j++){const a=j*Math.PI*2/7;L(g,3050+Math.cos(a)*(8+18*v),-105+Math.sin(a)*(8+18*v),3050+Math.cos(a)*(16+29*v),-105+Math.sin(a)*(16+29*v),'#ffedb1',3)}g.restore()}
  // Clip traffic to the exterior; the bus interior is a separate cutaway, not another road lane.
  if(!inside){g.save();g.beginPath();g.rect(ROAD_START,-RH,ROAD_END-ROAD_START,RH+125);g.clip();
  const nearView=v=>v.x+190>=x&&v.x<=x+canvas.width/zoom;
  for(const v of convoyAt(bp,n,t))if(nearView(v))drawTrafficCar(g,v,BUS_GROUND,.92,1,seconds);
  g.save();g.translate(0,BUS_GROUND);bus(g,bp.x,bp.doors,seconds);g.restore();
  if(p.depth==='bus')showPlayer();
  for(const v of traffic){const current=carAt(v,seconds);if(nearView(current))drawTrafficCar(g,current,CAR_GROUND,CAR_SCALE,-1,seconds)}
  if(p.depth==='car')showPlayer();
  g.restore();}
  if(actors&&animate&&!wrong){const line=dialogueAt(n,t);if(line)speechBubble(g,line.speaker==='mother'?2995:line.speaker==='jimin'?JIMIN_X:p.x,line.speaker==='mother'?-120:line.speaker==='jimin'?-106:p.y-104,line.text)}
  if(markers){checkpoints.forEach((q,i)=>{L(g,q.x,q.y+4,q.x,q.y+24,i===n?'#ffce94':'#475c70',2);E(g,q.x,q.y+32,11,11,i===n?'#ffce94':'#354e63');T(g,String(i+1),q.x-(i>=9?7:4),q.y+36,i===n?'#283747':'#fff',10)})}
  g.setTransform(1,0,0,1,0,0);if(n===12&&animate&&!wrong){const fade=t<.43?0:t<.57?sm((t-.43)/.14):t<.70?1:t<.88?1-sm((t-.70)/.18):0;if(fade>0){g.save();g.globalAlpha=fade;R(g,0,0,canvas.width,canvas.height,'#000');g.restore()}}return p;
 }
 return {id:'bus-chase',title:'Jihoon — CBD bus chase',sha:'bus-chase-cbd-npcs-v30-grounded-street',width:WIDTH,rh:RH,floors:1,route,checkpoints,loc,init,render,move(i,x){checkpoints[i].x=clamp(Math.round(x),0,WIDTH)},reset(){original.forEach((q,i)=>Object.assign(checkpoints[i],q))},duration:n=>route[n]?.ms||1200,scenery:{init:initScenery,street(c,left,right){for(const tile of back)if(tile.x+tile.im.width>=left&&tile.x<=right)c.drawImage(tile.im,tile.x,-RH)},bus,interior,person,driver,drawAtlas,drawTrafficCar,traffic,carAt,speechBubble,tree,shelter,shop,npcFrames:id=>cbdArt[cbdNames[id]||id]||npcArt[id]||[],npcSequences:id=>cbdSeq[cbdNames[id]||id]||{},npcFPS:id=>cbdFPS[cbdNames[id]||id]||{},jiminSize,jihoonWalk:source=>{if(!cbdReview?.jihoonWalk)throw Error('Shared walking rig unavailable');return cbdReview.jihoonWalk(source)},idleStudy:(source,profile,count)=>{if(!cbdReview?.idleStudy)throw Error('Shared idle motion unavailable');return cbdReview.idleStudy(source,profile,count)}},position,dialogueAt,dialogueLines,scanAccept:SCAN_ACCEPT,geometry:{foregroundCars,traffic,BUS_GROUND,CAR_GROUND,BUS_ROOF,BUS_HANG,CAR_ROOF,VAN_ROOF},busPosition,carAt,sceneTime,roofNode,convoyAt};
};