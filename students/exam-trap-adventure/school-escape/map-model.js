/* Phase 1: actual shared school renderer, map blocking only.
   No gameplay, rewards, or progress writes. */
(function(g){'use strict';
const points=[["Y01 · Exam room exit",850,1],["Y02 · East stairs down",1455,1],["Y03 · Front door",1064,0],["Y04 · Entrance breach",1064,0],["Y05 · Retreat to east stairs",1455,0],["Y06 · Crossover C1",1010,1],["Y07 · West stairs to science",345,2],["Y08 · Science / English wing",1017,2],["Y09 · East stairs to library",1455,3],["Y10 · West stairs to upper corridor",345,4],["Y11 · Teachers' office / OMR",1076,4],["Y12 · Rooftop extraction",1650,5]].map(([title,x,f])=>({title,x,y:g.ExamTrapSchoolMap.Y(f),f}));
const path=[[850,1],[1455,1],[1655,0.5],[1455,0],[1064,0],[1455,0],[1655,0.5],[1455,1],[1010,1],[345,1],[145,1.5],[345,2],[1017,2],[1455,2],[1655,2.5],[1455,3],[820,3],[345,3],[145,3.5],[345,4],[1076,4],[1455,4],[1655,4.5],[1455,5],[1650,5]].map(([x,f])=>[x,g.ExamTrapSchoolMap.Y(f)]);
g.createSchoolEscapeMapPreview=function(characters){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas');
 return {metadata:()=>({artRevision:'Level 12A · Phase 2 girls + Alien A + rooftop guards + shared school',width:map.WIDTH,height:map.RH*6,top:-map.RH*6,roomHeight:map.RH,checkpoints:points,routes:points.map(p=>({title:p.title})),floorLabels:[],school:false,...characters.metadata()}),getFrames:id=>characters.getFrames(id),duration:()=>4200,liftCamera:()=>null,
 render(o){out.width=Math.max(1,o.width);out.height=Math.max(1,o.height);const c=out.getContext('2d'),scale=o.scale,VW=out.width/scale,VH=out.height/scale;const state={breached:o.stage>=3,time:o.stage*4+(o.phase||0)*4.2,reduced:g.matchMedia?.('(prefers-reduced-motion: reduce)').matches};c.imageSmoothingEnabled=false;c.scale(scale,scale);map.drawBuilding(c,o.x,o.y,VW,VH,state);const q=points[Math.max(0,Math.min(points.length-1,o.stage))],dir=[2,3,5,6,9].includes(o.stage)?-1:1;c.save();c.translate(-o.x,-o.y);const subinAct=o.stage===3?'startled':o.stage===4&&o.phase>0?'run':o.stage===7&&o.phase>0?'longLeap':'idle';// Existing Level 12A blocking preview only; no campaign changes.
 // Stationary adult guards, rooftop only. No collisions or combat.
 const roofY=map.Y(5);
 for(const [id,x,direction] of [['schoolSoldierRegular',490,1],['schoolSoldierElite',1190,-1],['schoolSoldierRegular',1515,-1]]){
  characters.draw(c,id,x,roofY,{act:'idle',direction,size:184,time:(o.clock??state.time)+x*.013});
 }
 if(o.stage===3||o.stage===4||o.stage===7){
  const p=Math.max(0,Math.min(.999,o.phase||0)),act=o.stage===3?'doorBreach':o.stage===4?'run':o.wrong?'knockback':'lunge';
  characters.draw(c,'schoolAlienA',q.x+(o.stage===7?165:-145),q.y,{act,direction:o.stage===7?-1:1,time:o.stage===4?state.time:p*(act==='lunge'?8/9:1),size:232});
 }
 characters.draw(c,'schoolSubin',q.x-dir*63,q.y,{act:subinAct,direction:dir,time:state.time});characters.draw(c,'schoolYerin',q.x,q.y,{act:o.stage===3?'talk':'idle',direction:dir,time:state.time});c.restore();map.foreground(c,o.x,o.y,VW,VH,state);map.emergencyLight(c,o.x,o.y,VW,VH,state);
 // Dev-only physical route overlay, drawn in actual world coordinates.
 c.save();c.translate(-o.x,-o.y);c.strokeStyle='#ffb6d7bb';c.lineWidth=3/scale;c.setLineDash([7/scale,5/scale]);c.beginPath();path.forEach(([x,y],i)=>i?c.lineTo(x,y-13):c.moveTo(x,y-13));c.stroke();c.setLineDash([]);c.fillStyle='#ffe3ab';c.beginPath();c.arc(q.x,q.y-13,5/scale,0,Math.PI*2);c.fill();c.restore();return out}
 }
};
})(window);
