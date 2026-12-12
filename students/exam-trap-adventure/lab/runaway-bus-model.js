/* Yerin's fictional Speed parody. Scene data and cinematic poses only.
   Street, bus, seats, driver, traffic, NPCs and sprite atlases are shared. */
window.createRunawayBusLab=async function(girlArt){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const cbd=window.build_bus_chase(canvas).scenery;await cbd.init();
 const art={...girlArt.metadata('girl').sequences},rig=await window.EXAM_YERIN_BUS_POSES.build(girlArt.getFrames('girlBag'),girlArt);art.yerinBus=rig.sequences;
 const passengers=[{id:'officeWoman',kind:'phone',x:4165},{id:'commuter',kind:'music',x:4265},{id:'student',kind:'book',x:4315},{id:'businessman',kind:'watch',x:4470},{id:'cleaner',kind:'stop',x:4720,seat:{x:4681,color:'#9a7180',width:61,top:-45,back:'left'}}];
 const passengerArt={};for(const q of passengers){const source=cbd.npcFrames(q.id)[0];const p=window.ExamTrapPassengerPoses.build(source,q.kind);passengerArt['bus-'+q.id]=p.frames;art['bus-'+q.id]={[q.kind]:p.seq};}
 const W=7900,H=855,CAB=2800,BASE=28,ROOF=-106;
 const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),u=(t,a,b)=>clamp((t-a)/(b-a)),arc=(t,h)=>Math.sin(Math.PI*clamp(t))*h;
 const R=(x,y,w,h,k)=>{if(w>0&&h>0){g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}};
 const L=(x,y,X,Y,k,w=2)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
 const E=(x,y,rx,ry,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 const P=(a,k)=>{g.fillStyle=k;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const T=(v,x,y,k='#e6e5d7',sz=13)=>{g.fillStyle=k;g.font='bold '+sz+'px system-ui,sans-serif';g.fillText(v,x,y)};
 // Checkpoints use fixed world coordinates. Cabin is a separate shared cutaway.
 const routes=[
  ['board','Board on time · greet the driver',4800+CAB,0,6000],
  ['tap','Tap her card and walk to a seat',4380+CAB,0,4200],
  ['study','Study quietly · the driver makes an announcement',4380+CAB,0,14000],
  ['complaint','The passengers barely react',4550+CAB,0,10000],
  ['window','Jump from cabin · match cut to the roof',1645,ROOF,3700],
  ['roof','Flip over the low-flying pigeons',2050,ROOF,2600],
  ['car','Avoid the overhead roadwork barrier · car brakes · jump back',2470,ROOF,3600],
  ['crane','Escape the suspended steel beam by swinging on the hook',3210,ROOF,3600],
  ['bridge','Duck under the low road gantry',3760,ROOF,3200],
  ['jump','Impossible bridge jump · cinematic slow motion',4460,ROOF,5600],
  ['discover','Search roof · uncover the TNT · pick it up',4745,ROOF,6400],
  ['throw','Wind up · throw the TNT into the river',5020,ROOF,5900],
  ['return','Jump back inside the bus',4550+CAB,0,3200],
  ['arrival','Next stop: middle school',4920+CAB,0,7000],
  ['exit','Step off · still on time',6200,0,6200]
 ].map(([kind,title,x,y,ms])=>({kind,title,x,y,ms}));
 const checkpoints=[{x:550,y:0,f:0},...routes.map(r=>({x:r.x,y:r.y,f:0}))], original=checkpoints.map(q=>({...q}));
 const line=[
  {id:'yerin-bus-hello',n:0,speaker:'yerin',text:'안녕하세요!',start:.77,end:.99},
  {id:'runaway-announcement',n:2,speaker:'driver',text:'승객 여러분, 버스에 폭탄이 있어서 정류장에 정차할 수 없습니다. 시속 40km 이상으로 계속 운행하겠습니다.',start:.08,end:.94},
  {id:'runaway-late',n:3,speaker:'office',text:'아, 지각하겠네.',start:.04,end:.36},
  {id:'runaway-exam',n:3,speaker:'student',text:'야, 현재진행형 시험에 나온대?',start:.40,end:.70},
  {id:'runaway-exam-answer',n:3,speaker:'yerin',text:'응, 나온대.',start:.74,end:.96},
  {id:'runaway-arrival',n:13,speaker:'driver',text:'다음 정류장은 중학교입니다.',start:.10,end:.55},
  {id:'runaway-goodluck',n:14,speaker:'driver',text:'학생! 시험 잘 봐요!',start:.04,end:.40},
  {id:'runaway-time',n:14,speaker:'yerin',text:'아직 시간 있네.',start:.70,end:.98}
 ];
 const dialogueAt=(n,t,wrong=false)=>{if(wrong)return null;const q=line.find(q=>q.n===n&&t>=q.start&&t<q.end);return q?.id==='runaway-announcement'?{...q,text:t<.53?'승객 여러분, 버스에 폭탄이 있어서 정류장에 정차할 수 없습니다.':'시속 40km 이상으로 계속 운행하겠습니다.'}:q||null};
 const isCab=(n,t)=>n===0?t>=.70:n<=3?true:n===4?t<.50:n===12?t>=.50:n===13?true:n===14?t<.44:false;
 const times=[0];routes.forEach(q=>times.push(times.at(-1)+q.ms/1000));
 function worldTime(n,t){return (times[n]||0)+(routes[n]?.ms||0)*t/1000}
 // Bus translations are deliberately cartoon physics. No real device mechanics.
 // One continuous bus coordinate per checkpoint, even during cabin-only shots.
 const busNodes=[70,385,650,1100,1240,1460,1840,2260,3000,3550,4250,4535,4810,5090,5650,5650];
 const speedNodes=[0,0,44,48,48,50,54,58,64,76,61,54,50,48,0,0];
 // Shared scene geometry for the drawn construction ramp and the cartoon bus
 // motion. The bus follows the ramp before entering the airborne phase.
 const BRIDGE={rampStart:3800,lip:3920,farEdge:4120,rise:30,roadY:BASE+10,rearWheel:63,frontWheel:236};
 const bridgeSpans=[[3250,BRIDGE.lip],[BRIDGE.farEdge,5500]];
 function bridgeMotion(x){
  const b=BRIDGE,launch=b.lip-b.rearWheel,landing=b.farEdge-b.rearWheel+35;
  const rampHeight=at=>Math.max(0,(at-b.rampStart)*b.rise/(b.lip-b.rampStart));
  function climb(at){
   const rear=rampHeight(at+b.rearWheel),front=rampHeight(at+b.frontWheel);
   const tilt=Math.asin(clamp((rear-front)/(b.frontWheel-b.rearWheel),-.7,.7));
   const lift=rear+(b.rearWheel-182.5)*Math.sin(tilt)-20*(1-Math.cos(tilt));
   return {lift,tilt,flight:0,airborne:false};
  }
  if(x<=launch)return climb(x);
  if(x>=landing)return {lift:0,tilt:0,flight:1,airborne:false};
  const start=climb(launch),v=u(x,launch,landing);
  return {lift:mix(start.lift,0,v)+arc(v,112),tilt:mix(start.tilt,0,v)+.20*Math.sin(Math.PI*v),flight:v,airborne:true};
 }
 const busAt=(n,t)=>{
  n=clamp(n,0,routes.length);t=clamp(t);let v=t;
  if(n===0)v=sm(u(t,0,.33));if(n===1)v=sm(u(t,.42,1));if(n===13)v=1-(1-t)*(1-t);
  const x=mix(busNodes[n],busNodes[n+1]??busNodes[n],v);
  const bridge=n===9?bridgeMotion(x):{lift:0,tilt:0,flight:0,airborne:false},jump=bridge.lift,land=n===9&&x>BRIDGE.farEdge-BRIDGE.rearWheel+35?Math.sin(u(x,BRIDGE.farEdge-BRIDGE.rearWheel+35,busNodes[10])*Math.PI*2)*3:0;
  const speed=mix(speedNodes[n],speedNodes[n+1]??0,v);
  const bob=n===9?land:speed>0?Math.sin(worldTime(n,t)*13)*1.1:0,tilt=n===9?bridge.tilt:n===8?.015*Math.sin(t*Math.PI*2):0;
  return {x,y:BASE-jump,lift:jump,flight:bridge.flight,airborne:bridge.airborne,bob,tilt,speed,open:n===0?t>.35&&t<.92:n===1?t<.12:n>=14,wheel:x/20}
 };
 function busContact(bus,dx,dy){const a=bus.tilt,x=dx-182.5,y=dy+10+bus.bob;return {x:bus.x+182.5+x*Math.cos(a)-y*Math.sin(a),y:bus.y-10+x*Math.sin(a)+y*Math.cos(a)}}
 const roof=(bus,dx=210)=>busContact(bus,dx,-134);
 const TNT_X=288,TNT_LIFT=.65,TNT_RELEASE=.32,SPLASH_X=5220;
 const CAR_Y=90,CAR_SCALE=1.12;
 function targetCar(n,t){const bus=busAt(n,t),offset=n===5?mix(335,280,t):n===6?(t<.55?mix(280,245,u(t,0,.55)):mix(245,10,sm(u(t,.55,1)))):n===7?mix(10,-310,sm(t)):n<5?335:-310;return {x:bus.x+offset,y:CAR_Y,color:'#a9c1cc',kind:'sedan',braking:n===6&&t>=.55||n===7&&t<.35,roofX:bus.x+offset+67*CAR_SCALE,roofY:CAR_Y-57*CAR_SCALE}}
 const ROOF_SIGN_X=2250,CRANE_PIVOT=3050,CRANE_LOAD_X=2885;
 // Lane-specific overhead obstruction: bottom clears the roof cover (top ≈ -138),
 // but intersects a standing rider. The adjacent foreground lane is clear.
 const ROOF_GATE={x:ROOF_SIGN_X,left:ROOF_SIGN_X-30,right:ROOF_SIGN_X+30,bottom:-152,top:-214,depart:.10,carLand:.32,returnAt:.72};
 function gripAt(n,t){const v=u(t,.23,.72),angle=mix(-1.04,.13,sm(v)),len=mix(310,270,v)-arc(v,85);return {x:CRANE_PIVOT+Math.sin(angle)*len,y:-476+Math.cos(angle)*len,angle}}
 // The obstruction descends into her path as she approaches, then rises clear.
 function craneLoad(n,t){const v=n<7?0:t,drop=sm(u(v,0,.25))*(1-sm(u(v,.72,1)));return {x:CRANE_LOAD_X-65*drop,top:mix(-260,-168,drop)}}
 // Keep the existing full-body duck frames. Measure the lowest silhouette
 // so the gantry clearance is based on the rendered sprite, not guesswork.
 const GANTRY_X=3430,GANTRY_LEFT=GANTRY_X-25,GANTRY_RIGHT=GANTRY_X+32;
 const duckIds=rig.sequences.duck;
 const lowDuck=duckIds.reduce((best,id,i)=>rig.anchors[id].bounds.top>rig.anchors[duckIds[best]].bounds.top?i:best,0);
 const duckHold=(lowDuck+.5)/duckIds.length;
 const duckTop=BASE-134-105+rig.anchors[duckIds[lowDuck]].bounds.top*112/48;
 const gantryBottom=Math.round(duckTop-10),gantryTop=gantryBottom-62;
 // Conservative horizontal clearance for the entire 112px sprite. Start
 // lowering 65 world pixels earlier, and rise only after the trailing edge.
 function gantryDuck(x){
  const enter=GANTRY_LEFT-56,exit=GANTRY_RIGHT+56;
  if(x<enter-65||x>exit+65)return null;
  if(x<enter)return mix(0,duckHold,sm(u(x,enter-65,enter)));
  if(x<=exit)return duckHold;
  return mix(duckHold,.999,sm(u(x,exit,exit+65)));
 }
 const rigFrame=(act,phase)=>{const ids=rig.sequences[act];return ids?ids[Math.min(ids.length-1,Math.floor(clamp(phase,0,.999)*ids.length))]:null};
 function handPose(p,grip,phase,act='swing'){const id=rigFrame(act,phase),A=rig.anchors[id];p.act=act;p.phase=phase;p.grip=grip;p.x=grip.x+(A.foot[0]-A.hand[0])*112/48;p.y=grip.y+(A.foot[1]-A.hand[1])*112/48;return p}
 function pose(n,t,wrong=false){
  n=clamp(n,0,routes.length);t=clamp(t);
  if(n===routes.length)return {x:6200,y:0,act:'idle',phase:0,face:1,depth:'street'};
  const k=routes[n].kind,bus=busAt(n,t),r=roof(bus),p={...r,act:'balance',phase:t,face:1,depth:'bus'};
  const blend=(a,b,v,h=0)=>{p.x=mix(a.x,b.x,sm(v));p.y=mix(a.y,b.y,sm(v))-arc(v,h)};
  if(k==='board'){
   p.depth='street';p.x=805;p.y=0;p.act='idle';p.face=-1;
   if(t>=.34&&t<.70){p.x=mix(805,670,sm(u(t,.34,.67)));p.y=-arc(u(t,.55,.70),12);p.act=t<.55?'walk':'jump';p.phase=u(t,.34,.70)}
   if(t>=.70){p.x=mix(4920+CAB,4800+CAB,sm(u(t,.80,1)));p.y=0;p.act=t<.80?'idle':'walk';p.face=-1;p.depth='cabin'}
  }
  if(k==='tap'){p.x=4800+CAB;p.y=0;p.face=-1;p.depth='cabin';if(t<.32){p.act='tap';p.phase=u(t,0,.32)}else if(t<.80){p.x=mix(4800+CAB,4380+CAB,sm(u(t,.32,.80)));p.act='walk'}else{p.x=4380+CAB;p.act='sit';p.phase=u(t,.80,1)}}
  if(k==='study'){p.x=4380+CAB;p.y=0;p.act='study';p.phase=(t*4)%1;p.depth='cabin'}
  if(k==='complaint'){p.x=4380+CAB;p.y=0;p.depth='cabin';p.act='study';p.phase=(t*3)%1;if(t>.88&&t<=.93){p.act='stand';p.phase=u(t,.88,.93)}else if(t>.93){p.x=mix(4380+CAB,4550+CAB,sm(u(t,.93,1)));p.act='walk'}}
  if(k==='window'){
   // Video-game match cut: one jump animation, two locations, no visible climb.
   // The location changes only while the frame is completely black.
   const q=u(t,.16,.86),height=82*Math.sin(Math.PI*q);
   p.act=t<.16?'idle':t<.86?'jump':t<.94?'duck':'balance';
   p.phase=t<.16?0:t<.86?q:t<.94?mix(.5,1,u(t,.86,.94)):u(t,.94,1);
   if(t<.50){
    p.x=4550+CAB+35*sm(u(t,.16,.50));p.y=-height;p.depth='cabin';
   }else{
    const r=roof(bus,210);p.x=r.x;p.y=r.y-height;p.depth='bus';
   }
  }
  if(k==='roof'){const q=roof(bus,210+35*Math.sin(Math.PI*t));Object.assign(p,q);p.y-=arc(t,84);p.act=t<.09||t>.91?'balance':'flip';p.phase=t}
  if(k==='car'){
   const car=targetCar(n,t),from=roof(bus),to={x:car.roofX,y:car.roofY};
   const gate=ROOF_GATE;
   if(t<gate.depart){p.act='balance';p.phase=0}
   else if(t<gate.carLand){const v=u(t,gate.depart,gate.carLand);blend(from,to,v,70);p.act='flip';p.phase=v;p.depth='front'}
   else if(t<gate.returnAt){p.x=to.x+mix(0,20,u(t,gate.carLand,gate.returnAt));p.y=to.y;p.act='balance';p.depth='front'}
   else{const v=u(t,gate.returnAt,1);blend({x:to.x+20,y:to.y},from,v,94);p.act=t>.96?'balance':'flip';p.phase=v;p.depth=t>.94?'bus':'front'}
  }
  if(k==='crane'){
   const q=gripAt(n,t),A=rig.anchors[rigFrame('swing',u(t,.23,.72))],target={x:q.x+(A.foot[0]-A.hand[0])*112/48,y:q.y+(A.foot[1]-A.hand[1])*112/48};
   if(t<.07){p.act='balance';p.phase=0}
   else if(t<.23){blend(r,target,u(t,.07,.23),95);p.act='flip';p.phase=u(t,.07,.23)}
   else if(t<.72){handPose(p,q,u(t,.23,.72));p.depth='front'}
   else{blend(target,r,u(t,.72,1),60);p.act=t>.96?'balance':'flip';p.phase=u(t,.72,1)}
  }
  if(k==='bridge'){const d=gantryDuck(r.x);if(d!==null){p.act='duck';p.phase=d}else{p.act='balance';p.phase=t}}
  if(k==='jump'){const v=bus.flight;p.y-=bus.airborne?arc(v,48):0;p.act=bus.airborne?'flip':'balance';p.phase=bus.airborne?v:t}
  if(k==='discover'){
   const dx=t<.24?210:t<.40?mix(210,262,sm(u(t,.24,.40))):t<.85?262:mix(262,210,sm(u(t,.85,1)));
   Object.assign(p,roof(bus,dx));
   if(t<.24){p.act='search';p.phase=u(t,0,.24);p.face=t>.07&&t<.13?-1:1}
   else if(t<.40){p.act='walk';p.phase=u(t,.24,.40)}
   else if(t<.54){p.act='reveal';p.phase=u(t,.40,.54)}
   else if(t<.85){p.act='pickup';p.phase=u(t,.54,.85)}
   else{p.act='carry';p.phase=u(t,.85,1)}
   p.carry=t>=TNT_LIFT;
  }
  if(k==='throw'){
   p.act=t<.64?'throw':'balance';p.phase=u(t,0,.64);p.carry=t<TNT_RELEASE;
  }
  if(k==='return'){
   // Reverse of checkpoint 5: one jump, with the roof-to-cabin cut fully hidden.
   const q=u(t,.12,.86),height=58*Math.sin(Math.PI*q);
   p.act=t<.12?'balance':t<.86?'jump':t<.94?'duck':'idle';
   p.phase=t<.12?0:t<.86?q:t<.94?mix(.5,1,u(t,.86,.94)):0;
   if(t<.50){Object.assign(p,roof(bus,210));p.y-=height;p.depth='bus'}
   else{p.x=4550+CAB;p.y=-height;p.depth='cabin';p.face=1}
  }
  if(k==='arrival'){p.x=mix(4550+CAB,4920+CAB,sm(u(t,.55,1)));p.y=0;p.act=t>.55?'walk':'idle';p.depth='cabin'}
  if(k==='exit'){
   if(t<.44){p.x=4920+CAB;p.y=0;p.act='idle';p.depth='cabin'}
   else{p.x=mix(5935,6200,sm(u(t,.44,.69)));p.y=-arc(u(t,.44,.58),14);p.act=t<.58?'jump':t<.69?'walk':'watch';p.phase=t>.69?u(t,.69,1):t;p.depth='street'}
  }
  if(p.act==='run'||p.act==='walk')p.phase=((p.x/90)%1+1)%1;
  if(wrong){const a=pose(n,0,false);return {...a,act:'hit',phase:t,grip:null,x:a.x+Math.sin(Math.PI*t)*5}}
  return p
 }
 // Derive every marker from the actual stage boundary instead of hand-entered locations.
 for(let i=0;i<checkpoints.length;i++){const p=pose(i,0,false);Object.assign(checkpoints[i],{x:p.x,y:p.y});if(i>0)Object.assign(routes[i-1],{x:p.x,y:p.y})}
 // Existing approved Yerin sprite atlases, not a redesigned character.
 const foot=new WeakMap();
 function actor(p){
  let key=rig.sequences[p.act]?'yerinBus':p.act==='tap'?'gestureBag':['flip','roll'].includes(p.act)?'flipBag':'girlBag',act=p.act==='walk'&&key!=='yerinBus'?'run':p.act,ids=art[key]?.[act]||art[key]?.idle||[0],id=ids[Math.min(ids.length-1,Math.floor(clamp(p.phase,0,.999)*ids.length))],im=key==='yerinBus'?rig.frames[id]:girlArt.getFrames(key)[id];
  if(!im)return;let f=foot.get(im);if(f===undefined){const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;f=.94;outer:for(let y=im.height-1;y>=0;y--){let count=0;for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>110&&++count>=4){f=(y+1)/im.height;break outer}}foot.set(im,f)}
  g.save();g.translate(p.x,p.y);g.scale(p.face||1,1);g.imageSmoothingEnabled=false;if(key==='yerinBus'){const A=rig.anchors[id];if(p.grip){g.restore();g.save();g.translate(p.grip.x,p.grip.y);g.imageSmoothingEnabled=false;g.drawImage(im,-A.hand[0]*112/48,-A.hand[1]*112/48,112,112)}else g.drawImage(im,-56,-105,112,112)}else g.drawImage(im,-56,-112*f,112,112);
  if(p.study){R(10,-56,24,15,'#4d5360');R(11,-55,22,12,'#e9e2cd');L(21,-54,21,-43,'#9c9f99',1);for(let i=0;i<3;i++)L(13,-52+i*3,19,-52+i*3,'#929fa4',1)}
  g.restore()
 }
 // A deliberately nonfunctional, bright arcade-style TNT crate. Its appearance
 // is the same on the roof, in her hands and in flight.
 function tntSprite(x,y,angle=0){
  g.save();g.translate(Math.round(x),Math.round(y));g.rotate(angle);
  R(-17,-13,34,26,'#492f36');R(-15,-11,30,22,'#b94445');
  R(-15,-11,30,4,'#e67a61');R(-15,7,30,4,'#77333b');R(10,-10,5,20,'#983a41');
  R(-13,-4,26,12,'#eee0bd');R(-13,6,26,2,'#c7b695');T('TNT',-11,5,'#713a3a',10);
  g.restore();
 }
 function tntGround(bus){return busContact(bus,TNT_X,-147)}
 function tntHand(p){
  const id=rigFrame(p.act,p.phase),a=id==null?null:rig.anchors[id];
  return {x:p.x+(a?(a.near[0]-24)*112/48:25)*(p.face||1),y:p.y+(a?(a.near[1]-45)*112/48:-56)};
 }
 // One deterministic prop state, reconstructed on scrub or replay.
 function tntAt(n,t){
  const bus=busAt(n,t),ground=tntGround(bus);
  if(n<10)return {...ground,mode:'ground'};
  if(n===10){
   if(t<TNT_LIFT)return {...ground,mode:'ground'};
   const hand=tntHand(pose(n,t,false)),v=sm(u(t,TNT_LIFT,.79));
   return {x:mix(ground.x,hand.x,v),y:mix(ground.y,hand.y,v),mode:'held'};
  }
  if(n===11&&t<TNT_RELEASE)return {...tntHand(pose(n,t,false)),mode:'held'};
  if(n===11&&t<.86){
   const v=u(t,TNT_RELEASE,.86),origin=tntHand(pose(11,TNT_RELEASE,false));
   return {x:mix(origin.x,SPLASH_X,v),y:mix(origin.y,112,v)-arc(v,125),angle:v*Math.PI*2,mode:'flight'};
  }
  return null;
 }
 function roofCover(bus,n,t){
  // The box was already on the roof before she boards. A loose cartoon
  // equipment cover hides it until she looks behind the equipment.
  const v=n<10?0:n>10?1:sm(u(t,.43,.54)),q=busContact(bus,TNT_X+39*v,-147);
  g.save();g.translate(q.x,q.y);g.rotate(.30*v);
  R(-19,-15,38,30,'#455966');R(-17,-13,34,26,'#8a9da4');
  R(-17,-13,34,5,'#b9c5c7');R(-15,-5,27,2,'#71868e');R(-15,0,27,2,'#71868e');R(-15,5,27,2,'#71868e');
  R(-5,-19,10,4,'#5f737b');g.restore()
 }
 function river(left,right,clock){
  const x=Math.max(3250,left),end=Math.min(5500,right);if(end<=x)return;g.save();g.beginPath();g.rect(3250,-520,2250,855);g.clip();
  const sky=g.createLinearGradient(0,-520,0,250);sky.addColorStop(0,'#a0c8e2');sky.addColorStop(1,'#e9e5cd');R(x,-520,end-x,740,sky);
  // Layered Korean riverside skyline and mountain ridges.
  for(let j=0;j<2;j++){let a=[[3250,20]];for(let i=0;i<=24;i++){const xx=3250+i*100;const y=-120-j*40-60*Math.sin(i*.7+j)-32*Math.sin(i*1.7+j);a.push([xx,y])}a.push([5650,20]);P(a,j?'#a2bdbe':'#94b3bf')}
  for(let i=0;i<20;i++){const bx=3250+i*115,h=95+(i*79%145),w=65+i%3*12;R(bx,-28-h,w,h,'#b7c4c3');R(bx+w-12,-28-h,12,h,'#8fa8af');R(bx+5,-33-h,w-10,5,'#cfd7d2');for(let row=0;row<h-16;row+=14)for(let col=0;col<4;col++)R(bx+7+col*13,-20-h+row,8,7,(row+col+i)%5===0?'#e5d9bb':'#8da8b3');if(i%4===0)T(String(101+i),bx+6,-6-h,'#8b9ea2',10)}
  R(3250,18,2250,49,'#a3bcb1');for(let i=0;i<22;i++){const xx=3250+i*109;R(xx,31,8,35,'#788e82');E(xx+4,22,16,22,'#8fae92')}
  R(x,75,end-x,260,'#739fac');for(let i=0;i<50;i++){let xx=3250+(i*71+clock*13)%2250;R(xx,95+i%8*19,25+(i%5)*12,2,i%2?'#9ec4c9':'#5f8b9e')}
  // Distinct spans, broken gap, concrete piers. The bus jumps over the stylized gap.
  for(const [lo,hi] of bridgeSpans){
   R(lo,0,hi-lo,66,'#586770');R(lo,0,hi-lo,4,'#c6c8b7');R(lo,50,hi-lo,3,'#c4c9bf');R(lo,65,hi-lo,10,'#a1a6a5');R(lo,75,hi-lo,7,'#7d898f');
   for(let q=lo+95;q<hi;q+=255){R(q,80,36,165,'#8b9ca0');R(q-10,80,56,13,'#a4b3b4')}
   for(let q=lo;q<hi;q+=60){R(q,-22,3,22,'#768c94');R(q,-23,Math.min(60,hi-q),3,'#a3b7b9')}
  }
  P([[3895,0],[3920,-10],[3920,65],[3895,65]],'#adaca0');P([[4120,-10],[4145,0],[4145,65],[4120,65]],'#adaca0');
  // Broad yellow temporary construction ramp, attached to the near span.
  // Its near-edge surface matches the same ramp height used by busAt.
  const {rampStart:a,lip:b,rise:h,roadY:y}=BRIDGE;
  P([[a,y],[b,y-h],[b,y+13],[a,y+4]],'#344952');
  P([[a,y-28],[b,y-h-28],[b,y-h],[a,y]],'#c4a05b');
  L(a,y,b,y-h,'#f0d38a',4);L(a,y-28,b,y-h-28,'#f1e1b6',3);
  for(let i=1;i<8;i++){const v=i/8,xx=mix(a,b,v),yy=mix(y,y-h,v);L(xx,yy-26,xx,yy-2,'#806b4e',2)}
  for(let i=0;i<5;i++){const xx=b-12-i*20,yy=mix(y,y-h,u(xx,a,b));P([[xx-8,yy+3],[xx,yy+1],[xx-8,yy+10],[xx-16,yy+10]],'#d6b15c')}
  R(b-5,y-h-27,5,27,'#ead7a6');
  for(const xx of [3370,3480,3590,4300,4410]){R(xx,-26,3,26,'#57666e');R(xx-16,-50,34,22,'#efbe63');for(let j=0;j<3;j++)P([[xx-16+j*11,-50],[xx-11+j*11,-50],[xx-16+j*11,-28],[xx-21+j*11,-28]],'#4f5658')}
  for(const xx of [3500,4340]){R(xx-2,-120,4,100,'#677b83');R(xx-43,-149,86,29,'#476e80');R(xx-40,-146,80,23,'#d4e0d6');T('공사중',xx-21,-131,'#4b626a',12)}
  // Water highlights, bridge crossbeams and distant riverbank rail.
  for(let i=0;i<28;i++){const xx=3250+i*81;L(xx,70,xx+36,70,'#d1d6ce',2)}g.restore();
 }
 function school(left,right){if(right<5500)return;R(5500,-520,1000,635,'#b5d5df');for(let i=0;i<8;i++){const x=5500+i*137,h=190+(i*73%155);R(x,-55-h,85,h,'#a9bdc3');for(let row=0;row<h-20;row+=16)for(let j=0;j<4;j++)R(x+7+j*18,-45-h+row,10,8,'#bfd1d4')}R(5500,-58,1000,58,'#c6cdc8');R(5500,0,1000,115,'#4b5d65');R(5500,0,1000,4,'#89949a');R(5670,-290,760,235,'#cfb59a');R(5670,-294,760,8,'#8c8880');for(let row=0;row<3;row++)for(let i=0;i<12;i++){R(5688+i*60,-270+row*62,45,43,'#728b99');R(5691+i*60,-267+row*62,39,4,'#b6ced4')}R(6110,-90,110,90,'#8c9997');R(6118,-81,93,81,'#435b69');R(6100,-112,132,22,'#e2d7bc');T('중학교',6137,-96,'#4a5960',14);for(const x of [5580,5820,6350])cbd.tree(g,x,-10,x);cbd.shelter(g,6030,1);for(let x=5500;x<6500;x+=42){R(x,-8,36,4,'#d4b86b');R(x+2,54,25,3,'#d6dbd0')}for(let x=6090;x<6400;x+=24){R(x,-51,3,39,'#6c7f81');R(x,-50,24,3,'#9facac')}R(6200,-14,62,6,'#d0ac5b');R(5560,-58,110,51,'#d7ded4');R(5560,-70,110,14,'#4c7f82');T('편의점',5591,-59,'#f0ede1',11)}
 function cabin(n,t,clock,bounce=0){
  g.save();g.translate(CAB,0);cbd.interior(g,13,t,{travel:Math.max(0,busAt(n,t).x-busNodes[1])*.84,open:n===14||n===0,accepted:n>1||n===1&&t>.26,customPassengers:true,extraSeats:passengers.flatMap(q=>q.seat?[q.seat]:[])});
  // Each passenger retains the same seat and mundane activity through the jump.
  for(const q of passengers){const frames=passengerArt['bus-'+q.id];if(!frames.length){cbd.person(g,q.id,q.x,-10-bounce,0,true);continue}
   const phase=q.kind==='stop'?(n===3?u(t,.72,.92):0):((clock*(q.kind==='music'?.5:q.kind==='watch'?.20:.35)+q.x*.01)%1);
   const im=frames[Math.min(frames.length-1,Math.floor(phase*frames.length))];
   g.drawImage(im,q.x-48,-94-bounce,96,96);
  }
  R(4750,-108,9,12,'#b1a76d');R(4752,-105,5,6,n===3&&t>.82?'#e75b53':'#7b655b');
  // Diegetic dashboard, actual scene speed value.
  const speed=busAt(n,t).speed;
  R(5045,-76,44,22,'#293c47');T(String(Math.round(speed)),5052,-62,speed>=40?'#d9e6bf':'#b6c3cb',15);T('km/h',5070,-57,'#bac9ca',6);
  g.restore()
 }
 // Scene-specific obstacle art and data only: the existing CBD scenery has
 // no moving roof-level birds, hanging sign or crossing gantry. Use the
 // existing world timeline, render helpers and camera; no new gameplay engine.
 function pigeon(x,y,clock,i){
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(-1,1);
  const wing=Math.round(Math.sin(clock*19+i*1.4)*9);
  P([[-5,-2],[-17,-5-wing],[-26,-1-wing],[-19,5],[-6,5]],'#657481');
  P([[-4,1],[-14,3+wing],[-21,9+wing],[-8,8],[4,4]],'#a1a9ab');
  P([[-14,1],[-24,4],[-17,8],[-9,5]],'#465763');
  E(0,1,11,6,'#aeb7b9');E(8,-3,5,5,'#748b8c');R(6,0,5,2,'#698e84');R(10,-5,2,2,'#263a44');P([[13,-3],[18,-2],[13,0]],'#c8aa77');g.restore();
 }
 function roofHazards(n,t,bus,clock,front=false){
  if(n===5&&front){
   // The flock crosses at roof height while Yerin is at the apex of her flip.
   for(let i=0;i<5;i++){const r=roof(bus,210),x=r.x+mix(270,-260,t)+i*25,y=r.y-22-i%3*13-arc(t,9);pigeon(x,y,clock,i)}
  }
  if(!front&&n>=6&&n<=7){
   // Hanging construction load on a separate cable; the existing hook is her escape route.
   // A wide, low steel load blocks the standing roof path, but not the bus.
   // The swing uses the existing foreground hook and takes her above/around it.
   const {x,top}=craneLoad(n,t);
   L(CRANE_LOAD_X,-476,x,top-34,'#52616a',3);L(x,top-34,x-58,top,'#9c8453',3);L(x,top-34,x+58,top,'#9c8453',3);
   R(x-68,top,136,36,'#455762');R(x-64,top+3,128,8,'#a4b2b3');R(x-64,top+26,128,6,'#8d9b9d');
   for(let i=0;i<7;i++)R(x-60+i*18,top+12,5,13,'#75878d');
   for(const dx of [-55,52]){R(x+dx,top-2,8,40,'#c29a54');R(x+dx+2,top,2,36,'#e0bd73')}
   R(x-68,top+31,136,5,'#374850');
  }
  if(!front&&n>=7&&n<=9){
   // Side-view overhead gantry. The low edge is at head height, not the bus roof.
   const x=GANTRY_X,y=gantryTop,b=gantryBottom;
   R(x-25,y,57,62,'#354e5b');R(x-22,y+3,51,51,'#4e788a');T('공사중',x-16,y+28,'#f2e4bc',12);
   R(x-25,b-6,57,6,'#cba96d');for(let i=0;i<5;i++)P([[x-23+i*11,b-6],[x-18+i*11,b-6],[x-22+i*11,b],[x-25+i*11,b]],'#45525a');
  }
 }
 // Separate far-side support and near-side overhang draw passes establish
 // that the obstruction crosses the bus lane, not the foreground car lane.
 function roofGate(n,near){
  if(n<5||n>7)return;
  const q=ROOF_GATE,x=q.x,y=q.top,b=q.bottom;
  if(!near){
   R(x-44,y-40,9,-y+40,'#536873');R(x-41,y-40,3,-y+40,'#a0b1b4');
   P([[x-44,y-40],[x-35,y-40],[x+34,y-15],[x+30,y-6]],'#73868d');
   P([[x-44,y-40],[x-35,y-40],[x+34,y-15],[x+26,y-15]],'#b8c6c6');
   return;
  }
  // Thick side and underside give the suspended board real depth.
  P([[q.left,y],[q.left-9,y-8],[q.right-9,y-8],[q.right,y]],'#8c9da3');
  P([[q.right,y],[q.right-9,y-8],[q.right-9,b-8],[q.right,b]],'#43555e');
  R(q.left,y,60,b-y,'#344952');R(q.left+3,y+3,54,b-y-6,'#e9b956');
  for(let i=0;i<5;i++){const xx=q.left+3+i*11;P([[xx,y+3],[xx+5,y+3],[xx-1,y+12],[Math.max(q.left+3,xx-6),y+12]],'#45505a')}
  R(q.left+5,y+14,50,29,'#f7e4b1');T('공사중',x-20,y+32,'#3e4d55',13);
  R(q.left,b-7,60,7,'#3e4a50');R(q.left+3,b-6,54,4,'#f7d27d');
 }
 function exterior(n,t,o,p){
  const left=o.x,right=o.x+o.width/o.scale,clock=worldTime(n,t),bus=busAt(n,t);
  g.save();g.beginPath();g.rect(0,-520,3250,635);g.clip();cbd.street(g,left,Math.min(3250,right));g.restore();river(left,right,clock);school(left,right);
  if(n>=4&&n<=8){for(let i=0;i<5;i++){const xx=bus.x+50+i*98;const yy=-20-i%3*65;const len=20+bus.speed*.38;g.globalAlpha=.10;L(xx-len,yy,xx,yy,'#e5e8df',1);g.globalAlpha=1}}
  // SIDEWALK plane: pedestrians and the waiting player stand on the far curb.
  // Draw them before *all* road traffic, so the opaque bus naturally covers them.
  if(n===0){cbd.person(g,'commuter',600,-5,0,false);cbd.person(g,'grandma',480,-5,0,false);cbd.person(g,'businessman',875,-5,0,false)}
  if(n>=14){cbd.person(g,'businessman',6080,-5,0,false);cbd.person(g,'grandma',6320,-5,0,false);cbd.person(g,'student',6270,-4,0,true,'walk',clock);cbd.person(g,'officeWoman',6380,-4,0,true,'walk',clock)}
  if(o.actor&&p.depth==='street')actor(p);
  if(n<9){for(let i=0;i<4;i++){const x=bus.x-200-i*200;if(x>=0&&x<3250)cbd.drawTrafficCar(g,{x,color:['#a8b7b6','#879bac','#b3a9a1','#d5d9d3'][i],kind:i===2?'van':'sedan'},BASE,.9,1,clock)}}
  // Gantry support is behind the vehicle; only the sign face is overhead.
  if(n>=7&&n<=9){R(GANTRY_X-28,gantryTop-8,6,8-gantryTop,'#6c7e87');R(GANTRY_X-23,gantryTop-8,53,9,'#7b8c91')}
  roofGate(n,false);
  // Far-side climb is occluded by the whole bus, including its roof equipment.
  if(o.actor&&p.depth==='far-roof'){
   const edge=busContact(bus,210,-134);
   g.save();g.beginPath();g.rect(bus.x-20,-1000,405,1000+edge.y);g.clip();actor(p);g.restore();
  }
  g.save();g.translate(0,bus.y);cbd.bus(g,bus.x,bus.open,clock,{bob:bus.bob,tilt:bus.tilt,wheel:bus.wheel,lift:bus.lift,shadowSpans:n===9?bridgeSpans:null});g.restore();
  roofHazards(n,t,bus,clock);
  if(n===7){const grip=gripAt(n,t);L(CRANE_PIVOT,-476,grip.x,grip.y,'#536976',3);E(grip.x,grip.y,6,6,'#bba16a')}
  const prop=tntAt(n,o.wrong?0:t);
  if(prop?.mode==='ground')tntSprite(prop.x,prop.y);
  roofCover(bus,n,o.wrong?0:t);
  if(o.actor&&p.depth==='bus')actor(p);
  roofGate(n,true);
  if(o.actor&&prop?.mode==='held')tntSprite(prop.x,prop.y);
  if(prop?.mode==='flight')tntSprite(prop.x,prop.y,prop.angle);
  if(n<9){for(const v of cbd.traffic){const car=cbd.carAt(v,clock);if(car.x+160>=left&&car.x<=right&&car.x<3250)cbd.drawTrafficCar(g,car,90,1.12,-1,clock)}}
  if(n>=5&&n<=7){const car=targetCar(n,t);
   // A slower vehicle ahead motivates the adjacent car braking. It is on
   // the foreground lane, so it does not block the runaway bus itself.
   if(n===6||n===7){const v=n===6?t:1,x=bus.x+mix(620,190,sm(v));cbd.drawTrafficCar(g,{x,color:'#8b9e9f',kind:'van',braking:v>.50},CAR_Y,CAR_SCALE,1,clock)}
   cbd.drawTrafficCar(g,car,car.y,CAR_SCALE,1,clock)}
  if(o.actor&&p.depth==='front')actor(p);
  roofHazards(n,t,bus,clock,true);

  if(n===11&&!o.wrong&&t>=.86){const v=u(t,.86,1),xx=SPLASH_X;g.save();g.globalAlpha=1-v*.8;for(let ring=0;ring<3;ring++){g.strokeStyle='#e3f4ee';g.lineWidth=2;g.beginPath();g.ellipse(xx,112,12+v*(110+ring*25),5+v*(16+ring*7),0,0,Math.PI*2);g.stroke()}for(let i=0;i<28;i++){const a=i*2*Math.PI/28,rx=20+v*(115+(i%4)*22);E(xx+Math.cos(a)*rx,110-Math.abs(Math.sin(a))*(18+arc(v,145+(i%4)*20)),3+v*4,4+v*5,'#e0f0ee')}E(xx,112,20+v*100,7+v*8,'#cee5e5a0');g.restore()}

 }
 function camera(n,t){const p=pose(n,t,false),bus=busAt(n,t);if(n===4)return t<.50?{x:4550+CAB+35*sm(u(t,.16,.50)),y:0}:{x:bus.x+182.5,y:roof(bus).y};if(n===12)return t<.50?{x:bus.x+182.5,y:roof(bus).y}:{x:4550+CAB,y:0};if(n>=5&&n<=7){const ahead=n===7?Math.max(0,Math.min(210,CRANE_LOAD_X-(bus.x+210))):n===6?Math.max(0,Math.min(160,ROOF_SIGN_X-(bus.x+210))):60;return {x:mix(bus.x+235,p.x,.40)+ahead,y:Math.min(-45,mix(roof(bus).y,p.y,.24))}};if(n===8||n===9)return {x:bus.x+240+90*Math.sin(Math.PI*t),y:-42};if(n===10)return {x:bus.x+248,y:roof(bus).y};if(n===11)return {x:mix(p.x,SPLASH_X,sm(u(t,.35,.80))),y:mix(-50,70,sm(u(t,.45,.85)))};if(n===2)return {x:mix(4380,4850,sm(u(t,.03,.22)))+CAB,y:0};return p}
 function render(o){
  if(canvas.width!==o.width)canvas.width=o.width;if(canvas.height!==o.height)canvas.height=o.height;
  let n=clamp(o.stage,0,routes.length),t=o.animate?clamp(o.phase):0,p=pose(n,t,o.wrong&&o.animate),inside=isCab(n,o.wrong?0:t);
  g.setTransform(1,0,0,1,0,0);R(0,0,canvas.width,canvas.height,'#344956');
  let x=o.x,y=o.y;
  const passengerCut=n===9&&o.animate&&!o.wrong&&busAt(n,t).airborne&&busAt(n,t).flight>=.35&&busAt(n,t).flight<.53;
  if(passengerCut){const vw=o.width/o.scale;x=4430+CAB-vw/2;y=-250;g.setTransform(o.scale,0,0,o.scale,-x*o.scale,-y*o.scale);cabin(n,t,worldTime(n,t),arc(u(busAt(n,t).flight,.35,.53),26));return canvas}
  // Cuts always switch framing together with the actor; no cross-world camera fly-through.
  if(o.animate&&[0,4,12,14].includes(n)&&!o.wrong){const cam=camera(n,t);x=cam.x-o.width/o.scale*.5;y=cam.y-o.height/o.scale*.76}
  if(inside){const vw=o.width/o.scale;x=vw>1020?4590+CAB-vw/2:clamp(x,4080+CAB,5100+CAB-vw)}
  let zoom=o.scale;
  // Keep the moving bus, jump destination and approaching hazard in frame.
  if(n>=5&&n<=7){const cam=camera(n,t);zoom*=n===7?.63:n===6?.70:.78;x=cam.x-o.width/zoom*.50;y=cam.y-o.height/zoom*.58;}
  if(o.animate&&!o.wrong&&[8,9,11].includes(n)){const factor=n===8?mix(1,.76,sm(t)):n===9?.76+.10*arc(t,1):mix(1,.82,sm(u(t,.38,.80)));const cam=camera(n,t);zoom*=factor;x=cam.x-o.width/zoom*.48;y=cam.y-o.height/zoom*.66;if(n===9&&busAt(n,t).flight===1)y+=busAt(n,t).bob;}
  g.setTransform(zoom,0,0,zoom,-x*zoom,-y*zoom);g.imageSmoothingEnabled=false;
  if(inside)cabin(n,t,worldTime(n,t));else exterior(n,t,{...o,x,y,scale:zoom},p);
  if(o.actor){if(inside)actor(p);const q=o.animate?dialogueAt(n,t,o.wrong):null;if(q){let X=p.x,Y=p.y-105;if(q.speaker==='driver'){X=inside?5010+CAB:busAt(n,t).x+328;Y=inside?-140:busAt(n,t).y-145}else if(q.speaker==='office'){X=4470+CAB;Y=-112}else if(q.speaker==='student'){X=4315+CAB;Y=-106}cbd.speechBubble(g,X,Y,q.text)}}
  g.setTransform(1,0,0,1,0,0);
  if(o.animate&&!o.wrong&&[0,4,12,14].includes(n)){const center={0:.70,4:.50,12:.50,14:.44}[n],a=(n===4||n===12)?(t<.47?sm(u(t,.37,.47)):t<=.53?1:1-sm(u(t,.53,.64))):sm(clamp(1-Math.abs(t-center)/.095));if(a>0){g.globalAlpha=a;R(0,0,canvas.width,canvas.height,(n===4||n===12)?'#000000':'#080c13');g.globalAlpha=1}}
  return canvas
 }
 const cues=[
 [[.26,'brake'],[.35,'door'],[.45,'foot'],[.56,'foot'],[.65,'land'],[.94,'door']],
 [[.20,'card-confirm'],[.38,'foot'],[.48,'foot'],[.58,'foot'],[.73,'foot'],[.82,'seat'],[.91,'depart']],
 [[.04,'page'],[.36,'page'],[.83,'page']],
 [[.79,'stop-bell'],[.94,'foot']],
 [[.16,'jump'],[.53,'wind-gust'],[.86,'land']],
 [[.10,'jump'],[.45,'wind-gust'],[.94,'land']],
 [[ROOF_GATE.depart,'jump'],[ROOF_GATE.carLand,'land'],[.55,'brake'],[ROOF_GATE.returnAt,'jump'],[.96,'land']],
 [[.08,'jump'],[.23,'grab'],[.42,'cable'],[.72,'wind-gust'],[.96,'land']],
 [[.25,'wind-gust'],[.54,'rattle'],[.90,'depart']],
 [[.08,'jump'],[.40,'rattle'],[.94,'heavy-land']],
 [[.25,'foot'],[.36,'foot'],[.43,'cloth'],[.54,'page'],[.65,'grab'],[.85,'foot']],
 [[.32,'throw'],[.86,'splash']],
 [[.12,'jump'],[.86,'land']],
 [[.55,'foot'],[.70,'foot'],[.87,'brake']],
 [[.36,'door'],[.52,'land'],[.59,'foot'],[.68,'foot']]
 ];
 const cue=(n,t,wrong)=>wrong?[]:(cues[n]||[]).flatMap(([at,name],i)=>t>=at&&t<at+.09?[{id:n+'-'+i,name}]:[]);
 const ambience=(n,t,wrong)=>{if(wrong)t=0;if(isCab(n,t)||n===9&&t>=.38&&t<.57)return 'bus-cabin';return n>=4&&n<=12?'cbd-fast':'cbd-street'};
 const sound=(n,t,wrong)=>({motor:wrong?0:busAt(n,t).speed/95*(isCab(n,t)?.42:.75),music:!wrong&&n>=7&&n<=11?'action-bridge':null,beat:worldTime(n,t)})
 return {ready:true,metadata(){return {width:W,height:H,top:-520,assets:['yerinBus','girlBag','flipBag','gestureBag',...Object.keys(passengerArt)],sequences:art,animationFPS:{yerinBus:rig.fps},checkpoints:checkpoints.map((p,i)=>({...p,title:routes[i]?.title||'FINISH — STILL ON TIME'})),routes,school:false}},tntAt,getFrames:k=>k==='yerinBus'?rig.frames:passengerArt[k]||girlArt.getFrames(k),duration:(n,wrong)=>wrong?850:routes[n]?.ms||1000,liftCamera:camera,render,dialogueAt,ambience,effect:cue,sound,position:pose,busAt,lines:line,targetCar,gripAt,roof,gantry:{left:GANTRY_LEFT,right:GANTRY_RIGHT,bottom:gantryBottom,duckTop,hold:duckHold},bridge:BRIDGE,bridgeMotion,roofGate:ROOF_GATE}
};