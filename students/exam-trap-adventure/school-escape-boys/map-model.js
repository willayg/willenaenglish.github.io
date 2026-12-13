/* 12B scene-only choreography. Shared campus and school interiors, existing character atlases.
   Exterior descent and UFO are new scene-specific artwork. No progress writes. */
(function(g){'use strict';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n)),mix=(a,b,t)=>a+(b-a)*t;
const Y=g.ExamTrapSchoolMap.Y;
const titles=['Bathroom break','Wash hands / return','Search two classrooms','Reunion / crossover C1','Blocked stairs / broken window','Window ledge','Down the facade','Ground landing','Across the pitch','First encounter','Jimin leads','Team escape','Behind the school','Board the saucer','Takeoff','OMR cards'];
// Each answer advances a continuous route. Scene cuts occur only when crossing the window.
const routes=[[[850,Y(1)],[400,Y(1)]],[[400,Y(1)],[900,Y(1)]],[[900,Y(1)],[1265,Y(1)],[894,Y(1)],[410,Y(1)]],[[410,Y(1)],[1450,Y(1)]],[[1450,Y(1)],[1585,Y(.68)],[1455,Y(1)],[700,Y(1)]],[[700,Y(1)],[700,Y(1)-90],[650,-360]],[[650,-360],[790,-290],[920,-210],[1060,-115]],[[1060,-115],[1190,0],[1450,0]],[[1450,0],[2200,0]],[[2200,0],[2820,0]],[[2820,0],[3420,0]],[[3420,0],[4050,0]],[[4050,0],[4770,0]],[[4770,0],[5160,0],[5260,-65]],[[5260,-65],[5660,-300],[6050,-570]],[[6050,-570],[6700,-680]]];
const durations=[1900,2800,3500,4400,4400,2300,3000,1900,2600,2600,2400,2700,2600,2100,3200,2400];
const lengths=routes.map(r=>r.slice(1).map((p,i)=>Math.hypot(p[0]-r[i][0],p[1]-r[i][1])));
const totals=lengths.map(a=>a.reduce((x,y)=>x+y,0)),starts=totals.map((_,i)=>totals.slice(0,i).reduce((x,y)=>x+y,0));
function sample(n,t){if(n===1)t=clamp((t-.35)/.65);const r=routes[n],l=lengths[n];let d=clamp(t)*totals[n],i=0;while(i<l.length-1&&d>l[i])d-=l[i++];let a=r[i],b=r[i+1],u=l[i]?d/l[i]:0;return{x:mix(a[0],b[0],u),y:mix(a[1],b[1],u),direction:b[0]>=a[0]?1:-1,distance:starts[n]+clamp(t)*totals[n]}}
function trail(n,t){let d=starts[n]+clamp(t)*totals[n]-90;if(d<0){const q=sample(0,0);return {...q,x:q.x+90}}let i=n;while(i>0&&d<starts[i])i--;return sample(i,(d-starts[i])/totals[i])}
function R(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function L(c,x,y,X,Z,col,w=2){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Z);c.stroke()}
function E(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function P(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function ufo(c,x,y,t){c.save();c.translate(x,y);E(c,0,4,158,34,'#252d36');E(c,0,-8,156,31,'#65717d');E(c,0,-18,122,22,'#9ba5aa');E(c,0,-38,72,38,'#344c61');E(c,-12,-48,49,23,'#668997');L(c,-62,-22,62,-22,'#9ebbc5',3);for(let i=0;i<9;i++){const a=(i-4)*29;R(c,a-5,7+Math.abs(a)*.035,10,5,i%2?'#9dc9b7':'#d6b5eb')}E(c,0,28,69,9,'#546678');c.restore()}
g.createBoysEscapeModel=function(chars,review,action){
 const map=g.ExamTrapSchoolMap.create({invasion:true}),out=document.createElement('canvas'),meta=chars.metadata();
 const stunts=action.metadata().sequences.jihoonSubwayStunts,stuntFrames=action.getFrames('jihoonSubwayStunts');
 const draw=(c,id,p,act,t,size=112)=>chars.draw(c,id,p.x,p.y,{act,time:t,direction:p.direction,size});
 function stunt(c,p,name,u){const ids=stunts[name]||stunts.somersault,im=stuntFrames[ids[Math.min(ids.length-1,Math.floor(clamp(u)*ids.length))]];if(!im){draw(c,'schoolJihoon',p,'run',u);return}c.save();c.translate(p.x,p.y);c.scale(p.direction,1);c.drawImage(im,-56,-105,112,112);c.restore()}
 function render(o){const n=clamp(o.stage|0,0,15),t=clamp(o.phase||0),clock=o.clock||0,cross=n===3?g.ExamTrapSchoolCrossover(t):null,q=cross?.jihoon||sample(n,t),j=cross?.jimin||(n===2?{x:346,y:Y(1),direction:1}:n===0?{x:914,y:Y(1),direction:-1}:trail(n,t)),moving=o.animate&&t>0&&t<1;out.width=o.width;out.height=o.height;const c=out.getContext('2d'),z=o.scale||1,VW=o.width/z,VH=o.height/z;c.imageSmoothingEnabled=false;
 const inside=n<5||n===5&&t<.42,air=n>=14;
 if(inside){c.scale(z,z);map.drawBuilding(c,o.x,o.y,VW,VH,{breached:true});}
 else if(!air){
  // Reuse actual review-walk campus at original scale in successive world-space sections.
  const shift=n<=7?0:Math.max(0,Math.floor((q.x-1300)/2250)*2250);
  c.drawImage(review.renderCampus({...o,x:o.x-shift,actor:false}),0,0);c.scale(z,z);
  R(c,0,0,VW,VH,'#202b3948');
 }else{c.scale(z,z);const sky=c.createLinearGradient(0,0,0,VH);sky.addColorStop(0,'#26384d');sky.addColorStop(1,'#84939c');R(c,0,0,VW,VH,sky);for(let i=0;i<8;i++){const x=((i*173-clock*95)% (VW+280)+VW+280)%(VW+280)-140;E(c,x,VH*(.17+i%3*.25),95,17,'#b4becb55')}}
 c.save();c.translate(-o.x,-o.y);
 if(!inside&&!air&&n<=7){
  // Close facade extension for the descent: aligned to the shared school floor spacing.
  R(c,300,-map.RH*5,1500,map.RH*5,'#aa9581');for(let f=0;f<5;f++){let yy=Y(f)-map.RH;R(c,300,yy,1500,12,'#d4c5af');for(let x=350;x<1750;x+=180){R(c,x,yy+48,128,104,'#536f80');R(c,x+5,yy+53,118,8,'#8ea6ae');L(c,x+64,yy+48,x+64,yy+152,'#b4b9b1',4);R(c,x-5,yy+151,138,10,'#c7b8a4')}}
  R(c,635,-440,181,104,'#202b35');P(c,[[635,-440],[655,-440],[646,-402],[661,-336],[635,-336]],'#a1bac6');P(c,[[816,-440],[801,-440],[811,-399],[795,-336],[816,-336]],'#a1bac6');R(c,630,-336,191,9,'#c7b8a4');R(c,300,0,1500,7,'#9e8e7d');
 }
 // Local cutaway for the washroom, visible only during the bathroom stop.
 if(inside&&((n===0&&t>.72)||(n===1&&t<.55))){
 const y=Y(1);R(c,310,y-182,210,180,'#b0bdb8');for(let k=0;k<7;k++)L(c,310,y-180+k*25,520,y-180+k*25,'#82958f',1);
 for(let k=0;k<8;k++)L(c,310+k*27,y-182,310+k*27,y-2,'#82958f',1);
 R(c,330,y-100,95,65,'#a8b5ae');E(c,376,y-98,39,12,'#d9e0d7');R(c,371,y-120,8,20,'#788e95');R(c,345,y-165,62,37,'#819ca1');R(c,348,y-162,56,30,'#afc5c5');map.sign(c,'화장실',432,y-173,77);
 if(n===1&&t<.25){L(c,379,y-101,379,y-90,'#a7d5e1',2);E(c,380,y-89,8,2,'#c8e7e9')}
 }
 if(n===2&&t>.90||n===3&&t<.07){map.door(c,300,Y(1)-130,66,'화장실',true)}
 if(n===4){map.barrier(c,1610,Y(.68));for(let k=0;k<6;k++)R(c,1575+k*14,Y(.68)-12-k%3*8,16,10,'#6a6570')}
 if(n===4&&t>.68||n===5&&inside){const yy=Y(1)-190;R(c,635,yy,181,88,'#26363f');P(c,[[635,yy],[654,yy],[643,yy+46],[655,yy+88],[635,yy+88]],'#9bb3b9');P(c,[[816,yy],[802,yy],[812,yy+31],[799,yy+88],[816,yy+88]],'#9bb3b9');for(let k=0;k<7;k++)P(c,[[650+k*20,Y(1)-2],[657+k*20,Y(1)-9],[663+k*20,Y(1)-2]],'#b6d3d7')}

 if(cross){draw(c,'schoolYerin',cross.yerin,moving?'run':'idle',clock);draw(c,'schoolSubin',cross.subin,moving?'run':'idle',clock,106)}
 const fight=n>=9&&n<=11,hit=.55;
 if(fight){const enemy=sample(n,hit),age=t-hit;draw(c,'schoolAlienA',{x:enemy.x+70+Math.max(0,age)*100,y:0,direction:-1},age>=0?'defeat':moving?'run':'alert',age>=0?Math.min(.9,age*3):clock,205)}
 if(n===8){draw(c,'schoolAlienA',{x:q.x-240,y:0,direction:1},moving?'run':'idle',clock,190)}
 if(n>=12){const ship=n===12?{x:5260,y:0}:n===13?{x:5260,y:0}:q;ufo(c,ship.x,ship.y,clock)}
 const friendVisible=(n===0&&t<.32)||(n===2&&t>.90)||n>=3;
 if(n<14&&o.actor!==false){
  const ac=moving&&!(n===1&&t<.35)?'run':'idle';if(friendVisible&&!(n===13&&t>.85))draw(c,'schoolJimin',j,ac,clock+.17,106);
  if(!(n===13&&t>.85)){if(fight&&moving&&t>.34&&t<.70){const u=(t-.34)/.36;stunt(c,{...q,y:q.y-Math.sin(Math.PI*u)*45},n===10?'highKick':'tornadoKick',u)}else if(n===6&&moving){stunt(c,q,'somersault',t)}else draw(c,'schoolJihoon',q,ac,ac==='run'?sample(n,t).distance/160*16/20:clock)}
 }
 if(n>=14&&o.actor!==false){R(c,q.x-47,q.y-53,94,38,'#425e6d');draw(c,'schoolJihoon',{x:q.x-22,y:q.y-20,direction:1},'idle',clock,55);draw(c,'schoolJimin',{x:q.x+22,y:q.y-20,direction:1},'idle',clock,52);L(c,q.x-55,q.y-20,q.x+55,q.y-20,'#a0bac2',4)}
 c.restore();if(inside){map.foreground(c,o.x,o.y,VW,VH);map.emergencyLight(c,o.x,o.y,VW,VH,{time:clock,reduced:true})}
 if(o.dialogue?.text){const p=o.dialogue.speaker==='jimin'?j:o.dialogue.speaker==='yerin'&&cross?cross.yerin:q;g.ExamTrapUI.speechBubble(c,p.x-o.x,p.y-o.y-115,o.dialogue.text,{fontSize:16,maxWidth:Math.min(300,VW-20),bounds:{x:0,y:0,width:VW,height:VH}})}
 return out;
 }
 return {render,liftCamera:sample,duration:(n,wrong)=>wrong?650:durations[n],metadata:()=>({artRevision:'12B bathroom search, canonical crossover, and UFO escape',width:7000,height:1700,top:-1450,checkpoints:routes.map((r,i)=>({title:titles[i],x:r[0][0],y:r[0][1]})),routes:titles.map(title=>({title})),...meta}),getFrames:id=>chars.getFrames(id)};
};
})(window);