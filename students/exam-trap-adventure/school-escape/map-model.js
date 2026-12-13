/* Phase 1: actual shared school renderer, map blocking only.
   No gameplay, rewards, or progress writes. */
(function(g){'use strict';
const points=[["Y01 · Exam room exit",850,1],["Y02 · East stairs down",1455,1],["Y03 · Front door",1064,0],["Y04 · Entrance breach",1064,0],["Y05 · Retreat to east stairs",1455,0],["Y06 · Crossover C1",1010,1],["Y07 · West stairs to science",345,2],["Y08 · Science / English wing",1017,2],["Y09 · East stairs to library",1455,3],["Y10 · West stairs to upper corridor",345,4],["Y11 · Teachers' office / OMR",1076,4],["Y12 · Rooftop extraction",1650,5]].map(([title,x,f])=>({title,x,y:g.ExamTrapSchoolMap.Y(f),f}));
const path=[[850,1],[1455,1],[1655,0.5],[1455,0],[1064,0],[1455,0],[1655,0.5],[1455,1],[1010,1],[345,1],[145,1.5],[345,2],[1017,2],[1455,2],[1655,2.5],[1455,3],[820,3],[345,3],[145,3.5],[345,4],[1076,4],[1455,4],[1655,4.5],[1455,5],[1650,5]].map(([x,f])=>[x,g.ExamTrapSchoolMap.Y(f)]);
// Choreography only. Architecture and all floor layers remain in shared/school-map.js.
const Y=g.ExamTrapSchoolMap.Y;
const openingRoutes=[[[850,Y(1)],[1455,Y(1)]],[[1455,Y(1)],[1655,Y(.5)],[1455,Y(0)]],[[1455,Y(0)],[1160,Y(0)]],[[1160,Y(0)],[1160,Y(0)],[1160,Y(0)],[1370,Y(0)]]];
const openingMs=[5200,4700,3600,5300];
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
function position(n,t){
 const route=openingRoutes[n];if(!route)return {...points[Math.min(n,points.length-1)],direction:[5,6,9].includes(n)?-1:1};
 let p=clamp(t);if(n===2)p=clamp(p/.72);if(n===3)p=clamp((p-.44)/.56);
 const len=route.length-1,step=n===3?2:Math.min(len-1,Math.floor(p*len)),u=n===3?p:p*len-step;
 const a=route[step],b=route[step+1];return {x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),direction:n===3&&t<.44?-1:n===2?-1:b[0]>=a[0]?1:-1};
}
function pair(n,t){
 const q=position(n,t);if(n>3)return {y:q,s:{x:q.x-q.direction*63,y:q.y,direction:q.direction}};
 if(n===3){const retreat=clamp((t-.44)/.56);return {y:q,s:{x:mix(1223,1307,retreat),y:q.y,direction:t<.44?-1:1}}} const s=position(n,clamp(t-.065));if(t<=.065||n===3&&t<.44){s.x=q.x-q.direction*63;s.y=q.y}else if(Math.abs(s.x-q.x)<60&&Math.abs(s.y-q.y)<16)s.x=q.x-q.direction*63;
 return {y:q,s};
}

g.createSchoolEscapeMapPreview=function(characters){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas');
 return {metadata:()=>({artRevision:'Level 12A · Phase 2 girls + Alien A + rooftop guards + shared school',width:map.WIDTH,height:map.RH*6,top:-map.RH*6,roomHeight:map.RH,checkpoints:points,routes:points.map(p=>({title:p.title})),floorLabels:[],school:false,...characters.metadata()}),getFrames:id=>characters.getFrames(id),duration:(n,wrong)=>wrong?650:openingMs[n]||4200,liftCamera:(n,t)=>position(n,t),
 render(o){out.width=Math.max(1,o.width);out.height=Math.max(1,o.height);const c=out.getContext('2d'),scale=o.scale,VW=out.width/scale,VH=out.height/scale;const phase=clamp(o.phase||0),clock=o.clock??o.stage*4+phase*4.2,state={breached:o.stage>3||o.stage===3&&phase>=.29,time:clock,reduced:g.matchMedia?.('(prefers-reduced-motion: reduce)').matches};c.imageSmoothingEnabled=false;c.scale(scale,scale);map.drawBuilding(c,o.x,o.y,VW,VH,state);const pairNow=pair(o.stage,phase),q=pairNow.y,dir=q.direction;c.save();c.translate(-o.x,-o.y);const subinAct=o.stage===3?'startled':o.stage===4&&o.phase>0?'run':o.stage===7&&o.phase>0?'longLeap':'idle';// Existing Level 12A blocking preview only; no campaign changes.
 // Stationary adult guards, rooftop only. No collisions or combat.
 const roofY=map.Y(5);
 for(const [id,x,direction] of [['schoolSoldierRegular',490,1],['schoolSoldierElite',1190,-1],['schoolSoldierRegular',1515,-1]]){
  characters.draw(c,id,x,roofY,{act:'idle',direction,size:184,time:(o.clock??state.time)+x*.013});
 }
 if(o.stage===2&&phase>.75||o.stage===3&&phase<.29){
  // Silhouette behind the still-intact entrance, then a persistent breach.
  c.save();c.globalAlpha=.47;characters.draw(c,'schoolAlienA',1064,map.Y(0),{act:'inspect',direction:1,time:clock,size:190});c.restore();
  if(!state.reduced){c.strokeStyle='#c7e2e6aa';c.lineWidth=2;c.strokeRect(1027+Math.sin(clock*31)*2,-169,74,167)}
 }
 if(o.stage===3&&phase>=.29){
  const t=clamp((phase-.29)/.71),lead=mix(1064,1290,t);
  characters.draw(c,'schoolAlienA',lead,map.Y(0),{act:t<.24?'doorBreach':'run',direction:1,time:t<.24?t/.24*.9:clock,size:232});
  if(t>.25)characters.draw(c,'schoolAlienA',mix(1010,1170,clamp((t-.25)/.75)),map.Y(0),{act:'run',direction:1,time:clock+.25,size:216});
  if(phase<.48){const burst=clamp((phase-.29)/.19);for(let i=0;i<22;i++){const x=1064+(i%2?1:-1)*(12+i*4)*burst,y=-90+Math.sin(i*2.4)*65+burst*85;c.fillStyle=i%2?'#a5ccd5':'#e0edf0';c.fillRect(x,y,3+i%3,2+i%2)}}
 }else if(o.stage===4||o.stage===7){
  const act=o.stage===4?'run':o.wrong?'knockback':'lunge';
  characters.draw(c,'schoolAlienA',q.x+(o.stage===7?165:-145),q.y,{act,direction:o.stage===7?-1:1,time:clock,size:232});
 }
 // Drive the approved full-frame walk by actual travel, not global clock.
 const walkRoute=openingRoutes[o.stage];let travelled=0;
 if(walkRoute&&o.stage<3){const p=o.stage===2?clamp(phase/.72):phase,segments=walkRoute.length-1,step=Math.min(segments-1,Math.floor(p*segments));for(let i=0;i<segments;i++){const a=walkRoute[i],b=walkRoute[i+1];travelled+=Math.hypot(b[0]-a[0],b[1]-a[1])*(i<step?1:i===step?p*segments-step:0)}}
 const walkFrames=characters.metadata().sequences.schoolYerin.walk.length,walkFPS=characters.metadata().animationFPS.schoolYerin.walk;
 const walkTime=travelled/128*walkFrames/walkFPS;
 const moving=o.animate&&phase>0&&phase<1;
 const waiting=o.stage===2&&phase>=.72||o.stage===3&&phase<.44;
 const ya=o.stage===3&&phase<.44?'combatReady':moving&&!waiting?(o.stage===3?'run':'walk'):o.dialogue?.speaker==='yerin'?'talk':'idle';
 const sa=o.stage===3&&phase<.44?'startled':moving&&!waiting?(o.stage===3?'run':'walk'):o.dialogue?.speaker==='subin'?'talk':subinAct;
 if(o.actor!==false){characters.draw(c,'schoolSubin',pairNow.s.x,pairNow.s.y,{act:sa,direction:pairNow.s.direction,time:clock});characters.draw(c,'schoolYerin',q.x,q.y,{act:ya,direction:dir,time:ya==='walk'&&walkRoute?walkTime:clock});}
 c.restore();map.foreground(c,o.x,o.y,VW,VH,state);map.emergencyLight(c,o.x,o.y,VW,VH,state);
 if(o.dialogue&&o.actor!==false){const p=o.dialogue.speaker==='subin'?pairNow.s:q;g.ExamTrapUI?.speechBubble(c,p.x-o.x,p.y-o.y-110,o.dialogue.text,{fontSize:16,maxWidth:Math.min(310,VW-20),bounds:{x:0,y:0,width:VW,height:VH}})}
 if(o.routeOverlay===false)return out;
 // Dev-only physical route overlay, drawn in actual world coordinates.
 c.save();c.translate(-o.x,-o.y);c.strokeStyle='#ffb6d7bb';c.lineWidth=3/scale;c.setLineDash([7/scale,5/scale]);c.beginPath();path.forEach(([x,y],i)=>i?c.lineTo(x,y-13):c.moveTo(x,y-13));c.stroke();c.setLineDash([]);c.fillStyle='#ffe3ab';c.beginPath();c.arc(q.x,q.y-13,5/scale,0,Math.PI*2);c.fill();c.restore();return out}
 }
};
})(window);
