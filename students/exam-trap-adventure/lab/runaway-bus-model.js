/* Yerin's fictional Speed parody. Scene data and cinematic poses only.
   Street, bus, seats, driver, traffic, NPCs and sprite atlases are shared. */
window.createRunawayBusLab=async function(girlArt){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 const cbd=window.build_bus_chase(canvas).scenery;await cbd.init();
 const art=girlArt.metadata('girl').sequences;
 const W=7900,H=855,CAB=2800,BASE=28,ROOF=-106;
 const clamp=(t,a=0,b=1)=>Math.max(a,Math.min(b,t)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),u=(t,a,b)=>clamp((t-a)/(b-a)),arc=(t,h)=>Math.sin(Math.PI*clamp(t))*h;
 const R=(x,y,w,h,k)=>{if(w>0&&h>0){g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}};
 const L=(x,y,X,Y,k,w=2)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()};
 const E=(x,y,rx,ry,k)=>{g.fillStyle=k;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()};
 const P=(a,k)=>{g.fillStyle=k;g.beginPath();a.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const T=(v,x,y,k='#e6e5d7',sz=13)=>{g.fillStyle=k;g.font='bold '+sz+'px system-ui,sans-serif';g.fillText(v,x,y)};
 // Checkpoints use fixed world coordinates. Cabin is a separate shared cutaway.
 const routes=[
  ['board','Board on time · greet the driver',4800+CAB,0,4200],
  ['tap','Tap her card and walk to a seat',4380+CAB,0,3400],
  ['study','Study quietly · the driver makes an announcement',4380+CAB,0,14000],
  ['complaint','The passengers barely react',4550+CAB,0,6500],
  ['window','Swing through the window · flip onto the roof',1645,ROOF,3700],
  ['roof','Leap across the roof equipment',2050,ROOF,2600],
  ['car','Somersault across a car roof and back',2470,ROOF,3600],
  ['crane','Swing past the construction crane',3210,ROOF,3600],
  ['bridge','The bus approaches the broken bridge',3760,ROOF,3200],
  ['jump','Impossible bridge jump · cinematic slow motion',4460,ROOF,5600],
  ['discover','Spot the cartoon bomb on the roof',4745,ROOF,3100],
  ['throw','Throw it into the river · enormous splash',5020,ROOF,5300],
  ['return','Flip back inside the bus',4550+CAB,0,3200],
  ['arrival','Next stop: middle school',4920+CAB,0,6600],
  ['exit','Step off · still on time',6200,0,4300]
 ].map(([kind,title,x,y,ms])=>({kind,title,x,y,ms}));
 const checkpoints=[{x:550,y:0,f:0},...routes.map(r=>({x:r.x,y:r.y,f:0}))], original=checkpoints.map(q=>({...q}));
 const line=[
  {id:'yerin-bus-hello',n:0,speaker:'yerin',text:'안녕하세요!',start:.16,end:.48},
  {id:'runaway-announcement',n:2,speaker:'driver',text:'승객 여러분, 버스에 폭탄이 있어서 정류장에 정차할 수 없습니다. 시속 40km 이상으로 계속 운행하겠습니다.',start:.08,end:.94},
  {id:'runaway-late',n:3,speaker:'office',text:'아, 지각하겠네.',start:.04,end:.28},
  {id:'runaway-exam',n:3,speaker:'student',text:'야, 현재진행형 시험에 나온대?',start:.32,end:.63},
  {id:'runaway-exam-answer',n:3,speaker:'yerin',text:'응, 나온대.',start:.68,end:.92},
  {id:'runaway-arrival',n:13,speaker:'driver',text:'다음 정류장은 중학교입니다.',start:.12,end:.52},
  {id:'runaway-goodluck',n:14,speaker:'driver',text:'학생! 시험 잘 봐요!',start:.08,end:.44},
  {id:'runaway-time',n:14,speaker:'yerin',text:'아직 시간 있네.',start:.55,end:.92}
 ];
 const dialogueAt=(n,t,wrong=false)=>{if(wrong)return null;const q=line.find(q=>q.n===n&&t>=q.start&&t<q.end);return q?.id==='runaway-announcement'?{...q,text:t<.53?'승객 여러분, 버스에 폭탄이 있어서 정류장에 정차할 수 없습니다.':'시속 40km 이상으로 계속 운행하겠습니다.'}:q||null};
 const isCab=(n,t)=>n===0?t>=.65:n<=3?true:n===4?t<.35:n===12?t>=.58:n===13?true:n===14?t<.40:false;
 const times=[0];routes.forEach(q=>times.push(times.at(-1)+q.ms/1000));
 function worldTime(n,t){return (times[n]||0)+(routes[n]?.ms||0)*t/1000}
 // Bus translations are deliberately cartoon physics. No real device mechanics.
 const path={0:[385,385],4:[1240,1460],5:[1460,1840],6:[1840,2260],7:[2260,3000],8:[3000,3550],9:[3550,4250],10:[4250,4535],11:[4535,4810],12:[4810,5090],14:[5650,5650],15:[5650,5650]};
 function busAt(n,t){const a=path[n]||[385,385];const x=mix(a[0],a[1],t),jump=n===9?arc(t,155):0;return{x,y:BASE-jump,open:n===0&&t<.65||n>=14}}
 function pose(n,t,wrong=false){
  n=clamp(n,0,routes.length);t=clamp(t);const a=checkpoints[n],b=checkpoints[n+1]||a,k=routes[n]?.kind;
  if(n===routes.length)return {...a,act:'idle',phase:0,face:1};
  let p={x:mix(a.x,b.x,sm(t)),y:mix(a.y,b.y,sm(t)),act:'run',phase:t,face:1,depth:'street'};
  if(wrong)return {...a,act:'hit',phase:t,face:1};
  const bus=busAt(n,t);
  if(k==='board'){if(t<.65){p.x=mix(550,675,sm(u(t,0,.56)));p.y=-arc(u(t,.4,.65),16);p.act=t>.40?'jump':'run'}else{p.x=mix(4920+CAB,4800+CAB,sm(u(t,.65,1)));p.y=0;p.face=-1;p.act='run'}}
  if(k==='tap'){if(t<.42){p.x=4800+CAB;p.act='tap';p.phase=u(t,0,.42);p.face=-1}else{p.x=mix(4800+CAB,4380+CAB,sm(u(t,.42,1)));p.face=-1;p.act=t>.91?'idle':'run'}}
  if(k==='study'){p.x=4380+CAB;p.y=0;p.act='idle';p.study=true}
  if(k==='complaint'){p.x=mix(4380+CAB,4550+CAB,sm(u(t,.75,1)));p.act=t>.75?'run':'idle';p.study=t<.75}
  if(k==='window'){if(t<.35){p.x=mix(4550+CAB,4645+CAB,sm(u(t,0,.35)));p.y=-arc(u(t,0,.35),70);p.act='rail'}else{p.x=bus.x+185;p.y=bus.y-134-arc(u(t,.35,1),75);p.act='flip';p.phase=u(t,.35,1)}}
  if(k==='roof'){p.x=bus.x+mix(185,210,sm(t));p.y=bus.y-134-arc(t,84);p.act=t<.09||t>.91?'idle':'flip'}
  if(k==='car'){p.x=bus.x+mix(210,210,t)+arc(t,210);p.y=bus.y-134+arc(t,130)-arc(u(t,.58,1),94);p.act=t>.32&&t<.58?'run':'flip';p.depth=t>.32&&t<.58?'car':'street'}
  if(k==='crane'){p.x=bus.x+mix(210,210,t);p.y=bus.y-134-arc(t,220);p.act=t>.20&&t<.75?'rail':'flip';p.phase=t}
  if(k==='bridge'){p.x=bus.x+210;p.y=bus.y-134;p.act='idle';p.phase=0}
  if(k==='jump'){p.x=bus.x+210;p.y=bus.y-134-arc(t,60);p.act=t>.16&&t<.85?'flip':'idle'}
  if(k==='discover'){p.x=bus.x+210;p.y=bus.y-134;p.act=t>.36&&t<.75?'slide':'idle';p.carry=t>.55}
  if(k==='throw'){p.x=bus.x+210;p.y=bus.y-134-arc(u(t,0,.58),55);p.act=t<.58?'flip':'idle';p.carry=t<.50}
  if(k==='return'){if(t<.58){p.x=bus.x+210;p.y=bus.y-134+arc(u(t,0,.58),80);p.act='roll';p.phase=u(t,0,.58)}else{p.x=mix(4645+CAB,4550+CAB,sm(u(t,.58,1)));p.y=-arc(u(t,.58,1),40);p.act='rail';p.face=-1}}
  if(k==='arrival'){p.x=mix(4550+CAB,4920+CAB,sm(u(t,.55,1)));p.act=t>.55?'run':'idle'}
  if(k==='exit'){if(t<.40){p.x=4920+CAB;p.act='idle'}else{p.x=mix(5940,6200,sm(u(t,.40,1)));p.y=-arc(u(t,.40,.64),18);p.act=t>.70?'idle':'run';p.study=t>.70}}
  if(p.act==='run')p.phase=((p.x/112)%1+1)%1;
  return p
 }
 // Existing approved Yerin sprite atlases, not a redesigned character.
 const foot=new WeakMap();
 function actor(p){
  let key=p.act==='tap'?'gestureBag':['flip','roll'].includes(p.act)?'flipBag':'girlBag',ids=art[key]?.[p.act]||art[key]?.idle||[0],im=girlArt.getFrames(key)[ids[Math.min(ids.length-1,Math.floor(clamp(p.phase,0,.999)*ids.length))]];
  if(!im)return;let f=foot.get(im);if(f===undefined){const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;f=.94;outer:for(let y=im.height-1;y>=0;y--){let count=0;for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>110&&++count>=4){f=(y+1)/im.height;break outer}}foot.set(im,f)}
  g.save();g.translate(p.x,p.y);g.scale(p.face||1,1);g.imageSmoothingEnabled=false;g.drawImage(im,-56,-112*f,112,112);
  if(p.study){R(10,-56,24,15,'#4d5360');R(11,-55,22,12,'#e9e2cd');L(21,-54,21,-43,'#9c9f99',1);for(let i=0;i<3;i++)L(13,-52+i*3,19,-52+i*3,'#929fa4',1)}
  if(p.carry)cartoonProp(26,-58,10);g.restore()
 }
 // Fictional round cartoon prop only; no functional details.
 function cartoonProp(x,y,r=12){E(x,y,r,r,'#31333d');E(x-r*.3,y-r*.35,r*.35,r*.25,'#83858a');R(x-r*.3,y-r-3,r*.6,5,'#4c5058')}
 function river(left,right,clock){
  const x=Math.max(3250,left),end=Math.min(5500,right);if(end<=x)return;
  const sky=g.createLinearGradient(0,-520,0,250);sky.addColorStop(0,'#a0c8e2');sky.addColorStop(1,'#e9e5cd');R(x,-520,end-x,740,sky);
  for(let i=0;i<20;i++){const bx=3250+i*115,h=70+(i*79%135);R(bx,-30-h,85,h,'#adc4ce');for(let j=0;j<5;j++)R(bx+8+j*15,-20-h,4,h-15,'#c4d5d6')}
  R(x,75,end-x,260,'#739fac');for(let i=0;i<50;i++){let xx=3250+(i*71+clock*13)%2250;R(xx,95+i%8*19,25+(i%5)*12,2,i%2?'#9ec4c9':'#5f8b9e')}
  // Distinct spans, broken gap, concrete piers. The bus jumps over the stylized gap.
  for(const [lo,hi] of [[3250,3920],[4120,5500]]){
   R(lo,0,hi-lo,66,'#586770');R(lo,0,hi-lo,4,'#c6c8b7');R(lo,50,hi-lo,3,'#c4c9bf');R(lo,65,hi-lo,10,'#a1a6a5');R(lo,75,hi-lo,7,'#7d898f');
   for(let q=lo+95;q<hi;q+=255){R(q,80,36,165,'#8b9ca0');R(q-10,80,56,13,'#a4b3b4')}
   for(let q=lo;q<hi;q+=60){R(q,-22,3,22,'#768c94');R(q,-23,Math.min(60,hi-q),3,'#a3b7b9')}
  }
  P([[3895,0],[3920,-10],[3920,65],[3895,65]],'#adaca0');P([[4120,-10],[4145,0],[4145,65],[4120,65]],'#adaca0');
 }
 function school(left,right){if(right<5500)return;R(5500,-520,1000,635,'#b5d5df');R(5500,-58,1000,58,'#c6cdc8');R(5500,0,1000,115,'#4b5d65');R(5500,0,1000,4,'#89949a');R(5670,-290,760,235,'#cfb59a');R(5670,-294,760,8,'#8c8880');for(let row=0;row<3;row++)for(let i=0;i<12;i++){R(5688+i*60,-270+row*62,45,43,'#728b99');R(5691+i*60,-267+row*62,39,4,'#b6ced4')}R(6110,-90,110,90,'#8c9997');R(6118,-81,93,81,'#435b69');R(6100,-112,132,22,'#e2d7bc');T('중학교',6137,-96,'#4a5960',14);for(const x of [5580,5820,6350])cbd.tree(g,x,-10,x);cbd.shelter(g,6030,1)}
 function cabin(n,t,clock,bounce=0){
  g.save();g.translate(CAB,0);cbd.interior(g,13,t,{travel:n<2?0:clock*52,open:n===14||n===0,accepted:n>1||n===1&&t>.26,customPassengers:true});
  // Passengers keep reading, scrolling and sitting normally.
  for(const [id,x,y] of [['grandma',4200,-10],['businessman',4470,-10],['commuter',4720,-10]])cbd.person(g,id,x,y-bounce,0,true);
  const student=girlArt.getFrames('boyBag')[0];if(student)cbd.drawAtlas(g,student,4280,-2-bounce,100,false);
  R(4293,-57-bounce,22,13,'#e8e3ca');L(4304,-56-bounce,4304,-45-bounce,'#9a9c91',1);
  R(4480,-62-bounce,8,14,'#28353d');R(4482,-60-bounce,4,9,'#b4c9c8');
  // Diegetic dashboard prop, not a floating HUD label.
  R(5053,-75,36,20,'#293c47');T(n<2?'0':n>=13?'0':'48',5061,-61,'#d9e6bf',14);
  g.restore()
 }
 function exterior(n,t,o,p){
  const left=o.x,right=o.x+o.width/o.scale,clock=worldTime(n,t),bus=busAt(n,t);
  cbd.street(g,left,Math.min(3250,right));river(left,right,clock);school(left,right);
  if(n<9){for(const v of cbd.traffic){const car=cbd.carAt(v,clock);if(car.x+160>=left&&car.x<=right&&car.x<3250)cbd.drawTrafficCar(g,car,90,1.12,-1,clock)}}
  g.save();g.translate(0,bus.y);cbd.bus(g,bus.x,bus.open,clock);g.restore();
  if(n===6&&t>.26&&t<.66){const car={x:p.x-70,color:'#a9c1cc',kind:'sedan'};cbd.drawTrafficCar(g,car,p.y+64,1,1,clock)}
  if(n===7&&t>.2&&t<.75){L(p.x,-476,p.x,p.y-85,'#536976',3);E(p.x,p.y-83,5,5,'#bba16a')}
  if(n===10&&t<.55)cartoonProp(bus.x+250,bus.y-145,12);
  if(n===11&&t>=.50&&t<.86){const v=u(t,.50,.86),xx=mix(bus.x+235,bus.x-120,v),yy=mix(bus.y-155,112,v)-arc(v,150);cartoonProp(xx,yy,12)}
  if(n===11&&t>=.86){const v=u(t,.86,1),xx=busAt(n,.86).x-120;for(let i=0;i<15;i++){const a=i*2*Math.PI/15,rx=20+v*110;E(xx+Math.cos(a)*rx,110-Math.abs(Math.sin(a))*(28+arc(v,95)),3+v*4,4+v*5,'#e0f0ee')}E(xx,112,20+v*100,7+v*8,'#cee5e5a0')}
  if(n===0)cbd.person(g,'commuter',600,-5,0,false);
  if(n>=14){cbd.person(g,'businessman',6080,-5,0,false);cbd.person(g,'grandma',6320,-5,0,false)}
 }
 function camera(n,t){const p=pose(n,t,false);return n===9||n===11?{x:p.x,y:-55}:p}
 function render(o){
  if(canvas.width!==o.width)canvas.width=o.width;if(canvas.height!==o.height)canvas.height=o.height;
  let n=clamp(o.stage,0,routes.length),t=o.animate?clamp(o.phase):0,p=pose(n,t,o.wrong&&o.animate),inside=isCab(n,o.wrong?0:t);
  g.setTransform(1,0,0,1,0,0);R(0,0,canvas.width,canvas.height,'#344956');
  let x=o.x,y=o.y;
  const passengerCut=n===9&&o.animate&&!o.wrong&&t>=.36&&t<.57;
  if(passengerCut){const vw=o.width/o.scale;x=4430+CAB-vw/2;y=-250;g.setTransform(o.scale,0,0,o.scale,-x*o.scale,-y*o.scale);cabin(n,t,worldTime(n,t),arc(u(t,.36,.57),24));return canvas}
  // Cuts always switch framing together with the actor; no cross-world camera fly-through.
  if(o.animate&&[0,4,12,14].includes(n)&&!o.wrong){const cam=camera(n,t);x=cam.x-o.width/o.scale*.5;y=cam.y-o.height/o.scale*.76}
  if(inside){const vw=o.width/o.scale;x=vw>1020?4590+CAB-vw/2:clamp(x,4080+CAB,5100+CAB-vw)}
  g.setTransform(o.scale,0,0,o.scale,-x*o.scale,-y*o.scale);g.imageSmoothingEnabled=false;
  if(inside)cabin(n,t,worldTime(n,t));else exterior(n,t,{...o,x,y},p);
  if(o.actor){actor(p);const q=o.animate?dialogueAt(n,t,o.wrong):null;if(q){let X=p.x,Y=p.y-105;if(q.speaker==='driver'){X=inside?5010+CAB:busAt(n,t).x+328;Y=inside?-140:busAt(n,t).y-145}else if(q.speaker==='office'){X=4470+CAB;Y=-112}else if(q.speaker==='student'){X=4280+CAB;Y=-106}cbd.speechBubble(g,X,Y,q.text)}}
  g.setTransform(1,0,0,1,0,0);
  if(o.animate&&!o.wrong&&[0,4,12,14].includes(n)){const center={0:.65,4:.35,12:.58,14:.40}[n],a=clamp(1-Math.abs(t-center)/.095);if(a>0){g.globalAlpha=sm(a);R(0,0,canvas.width,canvas.height,'#080c13');g.globalAlpha=1}}
  return canvas
 }
 const cue=(n,t,wrong)=>wrong?null:n===1&&t>.26&&t<.41?'card-confirm':n===4&&t>.35&&t<.47?'rail':n===9&&t>.91&&t<.99?'land':n===11&&t>.86?'splash':n===14&&t>.40&&t<.50?'door':null;
 return {ready:true,metadata(){return {width:W,height:H,top:-520,assets:['girlBag','flipBag','gestureBag'],sequences:art,animationFPS:{},checkpoints:checkpoints.map((p,i)=>({...p,title:routes[i]?.title||'FINISH — STILL ON TIME'})),routes,school:false}},getFrames:k=>girlArt.getFrames(k),duration:(n,wrong)=>wrong?850:routes[n]?.ms||1000,liftCamera:camera,render,dialogueAt,ambience:(n,t,wrong)=>isCab(n,wrong?0:t)?'bus-cabin':'cbd-street',effect:cue,position:pose,busAt,lines:line}
};