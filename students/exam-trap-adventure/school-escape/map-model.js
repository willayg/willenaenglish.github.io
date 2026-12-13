/* Level 12A choreography on the canonical school renderer.
   No gameplay persistence or alternate building geometry. */
(function(g){'use strict';
const Y=g.ExamTrapSchoolMap.Y,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const titles=['Exam room exit','East stairs down','Front door','Entrance breach','Retreat to east stairs','Crossover C1','West stairs to science','Science / English wing','East stairs to library','West stairs to upper corridor','Teachers’ office / OMR','Rooftop extraction'];
const routes=[
 [[850,1],[1455,1]],[[1455,1],[1655,.5],[1455,0]],[[1455,0],[1160,0]],[[1160,0],[1370,0]],
 [[1370,0],[1455,0],[1655,.5],[1455,1]],[[1455,1],[1010,1],[345,1]],[[345,1],[145,1.5],[345,2]],
 [[345,2],[715,2],[1017,2]],[[1017,2],[1455,2],[1655,2.5],[1455,3],[820,3]],
 [[820,3],[345,3],[145,3.5],[345,4]],[[345,4],[1076,4],[1455,4],[1655,4.5],[1455,5]],
 [[1455,5],[1580,5]]
].map(r=>r.map(([x,f])=>[x,Y(f)]));
const ms=[2300,2400,1900,1350,3400,4400,3300,5100,7200,6500,8000,5800];
const lengths=routes.map(r=>r.slice(1).map((b,i)=>Math.hypot(b[0]-r[i][0],b[1]-r[i][1])));
const totals=lengths.map(a=>a.reduce((s,x)=>s+x,0));
const checkpoints=routes.map((r,i)=>({title:'Y'+String(i+1).padStart(2,'0')+' · '+titles[i],x:r[0][0],y:r[0][1],f:-r[0][1]/244}));
function progress(n,t){t=clamp(t);if(n===2)return clamp(t/.72);if(n===3)return clamp((t-.045)/.955);if(n===4)return clamp((t-.25)/.75);if(n===10){if(t<.45)return t/.45*.47;if(t<.62)return .47;return .47+(t-.62)/.38*.53}if(n===11)return clamp(t/.19);return t}
function sample(n,p){const r=routes[n],ls=lengths[n],total=totals[n];let d=clamp(p)*total,i=0;while(i<ls.length-1&&d>ls[i]){d-=ls[i];i++}const a=r[i],b=r[i+1],u=ls[i]?clamp(d/ls[i]):0;return{x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),direction:b[0]>=a[0]?1:-1,distance:clamp(p)*total,segment:i,vertical:a[1]!==b[1]}}
// Each encounter is one authored stunt and one persistent defeated alien.
const fights={
 4:[{start:.025,hit:.13,end:.25,dir:-1,act:'flyingSpinKick',floor:0,arc:42}],
 7:[{start:.43,hit:.55,end:.69,dir:1,act:'flyingFlipKick',floor:2,arc:65}],
 8:[{start:.64,hit:.73,end:.81,dir:-1,act:'somersaultKick',floor:3,arc:58}],
 9:[{start:.15,hit:.23,end:.32,dir:-1,act:'flyingSpinKick',floor:3,arc:44},{start:.36,hit:.44,end:.53,dir:-1,act:'backflipKick',floor:3,arc:66}]
};
for(const [stage,events] of Object.entries(fights))for(const e of events){const contact=sample(+stage,progress(+stage,e.hit));e.x=contact.x+e.dir*74;e.y=Y(e.floor)}
// Helicopter origin is the actual skid bottom. Subin boards while parked;
// only after her boarding completes does the helicopter lift.
function flight(t,elapsed=0){
 const lift=clamp((t-.46)/.22),away=clamp((t-.68)/.32),air=Math.max(0,elapsed),blend=clamp(air*2);
 return{x:1608+away*560+air*124,y:Y(5)-lift*145-away*65+Math.sin(air*2.1)*5*blend};
}
function skid(t,elapsed=0){const h=flight(t,elapsed);return {x:h.x+93,y:h.y-12}}
function position(n,t,elapsed=0){const q=sample(n,progress(n,t));if(n===3&&t<.045)q.direction=-1;
 if(n===11&&t>=.46){
  const h=flight(t,elapsed),g=skid(t,elapsed),u=clamp((t-.46)/.16),wide=clamp((t-.68)/.25);
  return{x:mix(mix(1580,g.x,u),h.x,wide),y:mix(mix(Y(5),g.y+66,u)-bump(t,.46,.62,38),h.y+80,wide),direction:1,distance:q.distance,vertical:false};
 }
 return q;
}
// Continuous screen-space parallax. Travel distance drives clouds, independent
// of question/conversation state. Cloud shapes are fixed and wrap seamlessly.
function drawFlightSky(c,w,h,travel,alpha){
 c.save();c.globalAlpha=alpha;
 const sky=c.createLinearGradient(0,0,0,h);
 sky.addColorStop(0,'#18273d');sky.addColorStop(.55,'#35465b');sky.addColorStop(1,'#77808a');
 c.fillStyle=sky;c.fillRect(0,0,w,h);
 const mod=(n,m)=>((n%m)+m)%m;
 // Very distant horizon haze, not a second school map.
 c.fillStyle='#536171';c.fillRect(0,h*.91,w,h*.09);
 for(const [speed,height,spacing,scale,color,shadow] of [
  [.22,.20,370,.85,'#697687','#4b5d72'],
  [.40,.45,460,1.20,'#83909d','#647589'],
  [.74,.73,550,1.45,'#9aa4ae','#758496']
 ]){
  const offset=mod(travel*speed,spacing);
  for(let i=-1;i<Math.ceil(w/spacing)+2;i++){
   const x=i*spacing-offset,y=h*height+Math.sin(i*1.7+speed)*14;
   c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
   // Layered, stepped cloud silhouettes consistent with low-resolution art.
   c.fillStyle=shadow;c.beginPath();for(const [j,[px,py]] of [[-90,12],[-70,-1],[-45,-1],[-30,-16],[-2,-16],[11,-27],[39,-27],[61,-11],[83,-11],[105,4],[126,4],[143,17],[106,25],[-65,25]].entries()){if(j)c.lineTo(px,py);else c.moveTo(px,py)}c.closePath();c.fill();
   c.fillStyle=color;c.beginPath();for(const [j,[px,py]] of [[-76,7],[-55,-5],[-34,-5],[-20,-17],[4,-17],[16,-26],[37,-26],[59,-12],[76,-12],[97,1],[119,5],[100,13],[-48,13]].entries()){if(j)c.lineTo(px,py);else c.moveTo(px,py)}c.closePath();c.fill();
   c.restore();
  }
 }
 c.restore();
}
// One continuous arc-length path over the canonical corridors and stair flights.
 // Subin trails on the way to the entrance and leads after the turnaround.
 // Her position is never projected sideways off a stair or reset by a question.
 const FRIEND_GAP=145;
 const starts=totals.map((_,i)=>totals.slice(0,i).reduce((sum,d)=>sum+d,0));
 const routeEnd=starts[starts.length-1]+totals[totals.length-1];
 function alongRoute(distance){
  if(distance<0){const q=sample(0,0);return {...q,x:q.x+distance,distance}}
  if(distance>routeEnd){const q=sample(routes.length-1,1);return {...q,x:q.x+distance-routeEnd,distance}}
  let stage=0;while(stage<routes.length-1&&distance>starts[stage]+totals[stage])stage++;
  return {...sample(stage,(distance-starts[stage])/totals[stage]),distance};
 }
 function companion(n,t,q){
  const lead=starts[n]+q.distance;
  const ease=u=>{u=clamp(u);return u*u*(3-2*u)};
  // Subin is on the safe side of Yerin at the first rear attack,
  // then gives Yerin the lead before the science/library encounters.
  const swap=n===5?ease((t-.08)/.72):n>=6?1:0;
  const roofPass=n===10?ease(t/.45):n===11?1:0;
  let offset=n<3?-FRIEND_GAP:FRIEND_GAP*(1-2*swap);
  if(n>=10)offset=mix(-FRIEND_GAP,225,roofPass);
  const s=alongRoute(lead+offset);
  if(n===5&&t>.08&&t<.80)s.y-=10*Math.sin(Math.PI*clamp((t-.08)/.72));
  if(n===10&&t>0&&t<.45)s.y-=10*Math.sin(Math.PI*clamp(t/.45));
  if(n===3&&t<.045)s.direction=-1;
  return s;
 }
// Canonical crossover coordinates, shared with the boys' route.
g.ExamTrapSchoolDamage=Object.freeze({damagedStairs:Object.freeze(['west','east','west','east','west'])});
g.ExamTrapSchoolCrossover=function(t){
 t=clamp(t);const yerin=position(5,t),subin=companion(5,t,yerin),x=mix(270,1600,clamp((t-.12)/.75));
 return {yerin,subin,jihoon:{x,y:Y(1),direction:1},jimin:{x:x-64,y:Y(1),direction:1},greeting:t>=.38&&t<.49?'yerin':t>=.49&&t<.94?'jihoon':null};
};
function bump(t,start,end,height){const v=(t-start)/(end-start);return v>0&&v<1?Math.sin(Math.PI*v)*height:0}
function prop(c,x,y,type){c.save();c.translate(x,y);if(type==='papers'){c.fillStyle='#e7dfd2';for(let i=0;i<7;i++){c.save();c.translate((i-3)*13,-2);c.rotate(Math.sin(i*1.7)*.6);c.fillRect(-6,-2,12,5);c.restore()}}else{c.fillStyle='#796772';c.fillRect(-24,-14,48,8);c.fillStyle='#4b4650';c.fillRect(-19,-6,4,6);c.fillRect(17,-6,4,6)}c.restore()}
g.createSchoolEscapeMapPreview=function(characters){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas'),meta=characters.metadata();
 const draw=(c,id,x,y,o)=>{if(meta.assets.includes(id))characters.draw(c,id,x,y,o)};
 const has=(id,act)=>!!meta.sequences[id]?.[act];
 const poseTime=(id,act,distance,clock)=>act==='walk'||act==='run'?distance/(act==='walk'?128:id==='schoolJihoon'?205:105)*(meta.sequences[id]?.[act]?.length||1)/(meta.animationFPS[id]?.[act]||8):clock;
 const oneShot=(id,act,p)=>clamp(p,0,.999)*(meta.sequences[id][act]?.length||1)/(meta.animationFPS[id][act]||8);
 function livingThreats(n,t){
  const q=sample(n,progress(n,t)),s=companion(n,t,q),out=[];
  if(n===2&&t>.75||n===3&&t<.29)out.push({key:'glass',x:1064,y:Y(0),size:190});
  if(n===3&&t>=.29){const u=clamp((t-.29)/.71),running=u>=.24;out.push({key:'glass',x:running?Math.min(mix(1064,1178,clamp((u-.24)/.76)),q.x-190):1064,y:Y(0),size:running?204:232})}
  for(const [i,e] of (fights[n]||[]).entries()){
   if(t<e.start-.10||t>=e.hit)continue;
   const u=clamp((t-(e.start-.10))/(e.hit-(e.start-.10)));let x=e.x+e.dir*(1-u)*160;
   if(q.y===e.y&&t<e.start){const near=e.dir>0?Math.max(q.x,s.x):Math.min(q.x,s.x);x=e.dir>0?Math.max(x,near+170):Math.min(x,near-170)}
   out.push({key:'fight-'+i,x,y:e.y,size:220});
  }return out;
 }
 function failureThreat(n,t,view){
  const q=position(n,t);if(!view)return null;
  return livingThreats(n,t).filter(e=>Math.abs(e.y-q.y)<4&&e.x+45>=view.x&&e.x-45<=view.x+view.w&&e.y>=view.y&&e.y-145<=view.y+view.h).sort((a,b)=>Math.abs(a.x-q.x)-Math.abs(b.x-q.x))[0]||null;
 }
 function camera(n,t,elapsed=0){return position(n,t,elapsed)}
 // Cinematic framing follows authored beats; it never changes gameplay timing.
 function cameraShot(n,t){
  const q=sample(n,progress(n,t)),ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  let weight=0,focusX=q.x,zoom=1;
  for(const e of fights[n]||[]){
   const a=Math.min(ease((t-e.start+.085)/.085),ease((e.end+.075-t)/.075));
   if(a>weight){weight=a;focusX=mix(q.x,(q.x+e.x)*.5,a);zoom=1+.33*a;}
  }
  if(n===10){
   const a=Math.min(ease((t-.34)/.11),ease((.75-t)/.13));
   if(a>0){
    const s=companion(n,t,q),left=Math.min(q.x,s.x,1155),right=Math.max(q.x,s.x,1155);
    focusX=mix(q.x,(left+right)*.5,a);zoom=1+.28*a;weight=a;
   }
  }
  return {zoom,focusX,weight,inside:n<11};
 }
 return {metadata:()=>({artRevision:'Level 12A · complete 12-beat Yerin route · shared school',width:map.WIDTH,height:map.RH*6+260,top:-map.RH*6-260,roomHeight:map.RH,checkpoints,routes:titles.map(title=>({title})),floorLabels:[],school:false,...meta}),getFrames:id=>characters.getFrames(id),duration:(n,wrong)=>wrong?650:ms[n]||4200,liftCamera:camera,cameraShot,failureThreat,cameraLead:(n,t)=>{if(n!==7)return 0;const q=sample(n,progress(n,t)),s=companion(n,t,q);const ease=u=>{u=clamp(u);return u*u*(3-2*u)};return Math.min(ease((s.x-375)/70),ease((755-s.x)/65))},impactPhases:n=>(fights[n]||[]).map(e=>e.hit),
 render(o){const n=clamp(o.stage|0,0,11),t=clamp(o.phase||0),clock=o.clock??n*4+t*4.2,air=n===11?Math.max(0,o.endingSeconds||0):0,skyMix=n===11?clamp((t-.79)/.16):0;
 out.width=Math.max(1,o.width);out.height=Math.max(1,o.height);const c=out.getContext('2d'),scale=o.scale,VW=out.width/scale,VH=out.height/scale,roof=Y(5);
 const state={...g.ExamTrapSchoolDamage,breached:n>3||n===3&&t>=.29||o.failure?.threat?.key==='glass'&&o.failure.progress>.25,time:clock,reduced:g.matchMedia?.('(prefers-reduced-motion: reduce)').matches};
 const base=sample(n,progress(n,t)),q={...base},s=companion(n,t,q);if(n===3&&t<.045)q.direction=-1;
 c.imageSmoothingEnabled=false;c.scale(scale,scale);if(skyMix<1){map.drawBuilding(c,o.x,o.y,VW,VH,state);map.emergencyLight(c,o.x,o.y,VW,VH,{...state,lightingPass:'fixtures'});}if(skyMix>0)drawFlightSky(c,VW,VH,flight(t,air).x-1608,skyMix);c.save();c.translate(-o.x,-o.y);
 for(const [id,x,direction] of [['schoolSoldierRegular',490,1],['schoolSoldierElite',1190,-1],['schoolSoldierRegular',1515,-1]])draw(c,id,x,roof,{act:'idle',direction,size:140,time:clock+x*.013});
 if((n===2&&t>.75||n===3&&t<.29)&&o.failure?.threat?.key!=='glass'){c.save();c.globalAlpha=.47;draw(c,'schoolAlienA',1064,Y(0),{act:'inspect',direction:1,time:clock,size:190});c.restore();if(!state.reduced){c.strokeStyle='#c7e2e6aa';c.lineWidth=2;c.strokeRect(1027+Math.sin(clock*31)*2,-169,74,167)}}
 if(n===3&&t>=.29&&o.failure?.threat?.key!=='glass'){const u=clamp((t-.29)/.71),running=u>=.24;const ax=running?Math.min(mix(1064,1178,clamp((u-.24)/.76)),q.x-190):1064;draw(c,'schoolAlienA',ax,Y(0),{act:running?'run':'doorBreach',direction:1,time:running?clock:u/.24*.9,size:running?204:232});if(t<.48){const b=clamp((t-.29)/.19);for(let i=0;i<22;i++){c.fillStyle=i%2?'#a5ccd5':'#e0edf0';c.fillRect(1064+(i%2?1:-1)*(12+i*4)*b,-90+Math.sin(i*2.4)*65+b*85,3+i%3,2+i%2)}}}
if(n===4)prop(c,1410,Y(0),'papers');
 const bx=mix(270,1600,clamp((t-.12)/.75));if(n===5){draw(c,'schoolJihoon',bx,Y(1),{act:t>.12&&t<.87?'run':'idle',direction:1,time:poseTime('schoolJihoon','run',bx-270,clock),size:112});draw(c,'schoolJimin',bx-64,Y(1),{act:t>.12&&t<.87?'run':'idle',direction:1,time:poseTime('schoolJimin','run',bx-270,clock)*1.25+.2,size:112})}
 if(n===7)prop(c,725,Y(2),'papers');
 
 if(n===10||n===11){draw(c,'schoolTeacher',1155,Y(4),{act:o.dialogue?.speaker==='teacher'?'talk':'idle',direction:-1,time:clock,size:110});}
 let moving=o.animate&&t>0&&t<1,waiting=n===2&&t>=.72||n===3&&t<.045||n===4&&t<.25||n===10&&t>=.45&&t<.62;
 let ya=n===3&&t<.045?'combatReady':moving&&!waiting?'run':['yerin','girls'].includes(o.dialogue?.speaker)?'talk':'idle',sa=n===3&&t<.045?'startled':moving&&!waiting?'run':['subin','girls'].includes(o.dialogue?.speaker)?'talk':'idle';
 let subOpacity=1;let yt=poseTime('schoolYerin',ya,q.distance,clock),st=poseTime('schoolSubin',sa,s.distance||0,clock),yg='feet',sg='feet',showY=true,showS=true,heli=null;
 const stunt=(id,act,p)=>oneShot(id,act,p);
 if(n===4&&t>.27&&t<.40){ya='vault';yt=stunt('schoolYerin',ya,(t-.27)/.13);q.y-=bump(t,.27,.40,36)}
 if(n===1&&t>.025&&t<.975&&base.vertical){const a=routes[n][base.segment],b=routes[n][base.segment+1],u=clamp((base.y-a[1])/(b[1]-a[1]));ya='rail';yt=stunt('schoolYerin',ya,u);const mount=Math.min(1,u*8,(1-u)*8);q.x+=10*mount;q.y-=44*mount;sa='run';st=poseTime('schoolSubin',sa,s.distance||0,clock)}
 if(n===7&&t>.25&&t<.42){ya='slide';yt=stunt('schoolYerin',ya,(t-.25)/.17);sa='run';st=poseTime('schoolSubin',sa,s.distance,clock)}
 if(n===8&&t>.83&&t<.99){ya='vault';yt=stunt('schoolYerin',ya,(t-.82)/.17);q.y-=bump(t,.82,.99,48);sa='run';st=poseTime('schoolSubin',sa,s.distance,clock)}
 // Subin briefly waits at the science table, then passes behind its scenery out of view.
 if(n===7&&Math.abs(s.y-Y(2))<1&&s.x>=458&&s.x<680){const sx=s.x;if(sx<495){s.x=458;sa='idle';st=clock;subOpacity=1-clamp((sx-480)/15)}else{showS=false;subOpacity=0;}if(sx>=655){showS=true;subOpacity=clamp((sx-655)/25);}}
 if(n===10&&t>.66&&t<.74&&!base.vertical){ya='longLeap';yt=stunt('schoolYerin',ya,(t-.66)/.08);q.y-=bump(t,.66,.74,30)}
 // Defeated enemies remain in their final non-graphic pose, rather than looping or respawning.
 for(const [stage,events] of Object.entries(fights)){
  const prior=+stage<n;if(+stage>n)continue;
  for(const [i,e] of events.entries()){
   if(!prior&&o.failure?.threat?.key==='fight-'+i)continue;
   const age=prior?1:t-e.hit;
   if(!prior&&t<e.start-.10)continue;
   let ax=e.x,act='lunge',at=clock;
   if(age<0){const u=clamp((t-(e.start-.10))/(e.hit-(e.start-.10)));ax+=e.dir*(1-u)*160;act=u<.55?'run':'lunge';if(q.y===e.y&&t<e.start){const near=e.dir>0?Math.max(q.x,s.x):Math.min(q.x,s.x);ax=e.dir>0?Math.max(ax,near+170):Math.min(ax,near-170)}}
   else{ax+=e.dir*42*clamp(age/.13);if(age<.045){act='knockback';at=oneShot('schoolAlienA',act,age/.045)}else{act='defeat';at=oneShot('schoolAlienA',act,clamp((age-.045)/.13))}}
   draw(c,'schoolAlienA',ax,e.y,{act,direction:-e.dir,time:at,size:act==='run'?194:220});
   if(!prior&&age>=0&&age<.045&&!state.reduced){c.save();c.globalAlpha=1-age/.045;c.strokeStyle='#ffe5a5';c.lineWidth=2;for(let i=0;i<6;i++){const a=i*Math.PI/3;c.beginPath();c.moveTo(e.x+Math.cos(a)*6,e.y-70+Math.sin(a)*6);c.lineTo(e.x+Math.cos(a)*19,e.y-70+Math.sin(a)*19);c.stroke()}c.restore()}
  }
 }
 const strike=(fights[n]||[]).find(e=>t>=e.start&&t<e.end);
 if(strike&&o.animate){
  const u=clamp((t-strike.start)/(strike.end-strike.start));
  ya=strike.act;yt=stunt('schoolYerin',ya,u);q.direction=strike.dir;q.y-=Math.sin(Math.PI*u)*strike.arc;
  sa=n===4?'duckCover':'run';st=n===4?stunt('schoolSubin',sa,u):poseTime('schoolSubin',sa,s.distance,clock);
 }
 if(n===4&&t<.25&&!strike){ya='combatReady';yt=clock;sa='brace';st=clock}
 if(n===11){heli=flight(t,air);q.direction=s.direction=1;
  // Subin starts at the cabin entrance. A small step onto the sill, not
  // a jump at the rotor. Inside, the helicopter renderer owns her seated pose.
  const entryX=heli.x+72,entryY=heli.y-42;
  if(t<.12){s.x=companion(11,0,sample(11,0)).x;s.y=roof;sa='idle';st=0}
  else if(t<.29){const u=clamp((t-.12)/.17);s.x=mix(companion(11,0,sample(11,0)).x,entryX,u);s.y=mix(roof,entryY,u);sa='run';st=poseTime('schoolSubin',sa,u*42,clock);subOpacity=1-clamp((u-.72)/.28)}
  else{showS=false;s.x=entryX;s.y=entryY}
  if(t>=.19&&t<.46){ya='idle';q.x=1580;q.y=roof}
  const g=skid(t,air);
  if(t>=.46&&t<.62){const u=clamp((t-.46)/.16);q.x=mix(1580,g.x,u);q.y=mix(roof,g.y+88,u)-bump(t,.46,.62,65);ya='rescueReach';yt=stunt('schoolYerin',ya,u);if(u>=.7){const w=clamp((u-.7)/.3);q.y=mix(q.y-88,g.y,w);yg='grip'}}
  if(t>=.62){q.x=g.x;q.y=g.y;ya='skidHang';yt=(t-.62)*(ms[11]/1000)+air;yg='grip';showY=true}
 }
 if(heli)characters.drawHelicopter?.(c,heli.x,heli.y,clock,{open:true,passenger:t>=.29});
 if(n===10&&o.teacherHold){
  q.direction=1155>=q.x?1:-1;s.direction=1155>=s.x?1:-1;
  if(o.bowProgress!=null){ya='idle';sa='idle';yt=0;st=0}
 }
 if(o.actor!==false){
  const bowDraw=(id,p,options)=>{if(n!==10||o.bowProgress==null){draw(c,id,p.x,p.y,options);return}if(has(id,'bow')){draw(c,id,p.x,p.y,{...options,act:'bow',time:oneShot(id,'bow',o.bowProgress)});return}characters.drawBow(c,id,p.x,p.y,{...options,progress:o.bowProgress})};
  if(showS){c.save();c.globalAlpha=subOpacity;bowDraw('schoolSubin',s,{act:has('schoolSubin',sa)?sa:'idle',direction:s.direction,time:st,attachment:sg});c.restore();}
  if(showY&&o.failure)characters.drawFailure(c,'schoolYerin',q,o.failure.threat,o.failure.progress,clock);
  else if(showY)bowDraw('schoolYerin',q,{act:has('schoolYerin',ya)?ya:'idle',direction:q.direction,time:yt,attachment:yg});
 }
 if(heli){if(!state.reduced&&t<.78){for(let i=0;i<14;i++){const u=(clock*.6+i/14)%1;c.fillStyle='rgba(206,211,206,'+(.2*(1-u))+')';c.fillRect(heli.x+(i%2?1:-1)*(28+u*145),roof-u*18,10+u*12,2)}}}
 c.restore();if(skyMix<1){c.save();c.globalAlpha=1-skyMix;map.foreground(c,o.x,o.y,VW,VH,state);map.emergencyLight(c,o.x,o.y,VW,VH,{...state,lightingPass:'tint'});c.restore();}
 if(o.dialogue&&o.actor!==false){const p=o.dialogue.speaker==='teacher'&&n===10?{x:1155,y:Y(4)}:o.dialogue.speaker==='girls'&&n===10?{x:(q.x+s.x)/2,y:q.y}:o.dialogue.speaker==='subin'?s:o.dialogue.speaker==='jihoon'&&n===5?{x:bx,y:Y(1)}:q;g.ExamTrapUI?.speechBubble(c,p.x-o.x,p.y-o.y-(n===11&&t>=.62?(o.dialogue.speaker==='yerin'?8:65):110),o.dialogue.text,{fontSize:16,maxWidth:Math.min(310,VW-20),bounds:{x:0,y:0,width:VW,height:VH}})}
 if(o.routeOverlay!==false){c.save();c.translate(-o.x,-o.y);c.strokeStyle='#ffb6d7bb';c.lineWidth=3/scale;c.setLineDash([7/scale,5/scale]);c.beginPath();routes.flat().forEach(([x,y],i)=>i?c.lineTo(x,y-13):c.moveTo(x,y-13));c.stroke();c.restore()}
 return out}
 };
};
})(window);
