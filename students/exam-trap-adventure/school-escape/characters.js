/* Level 12A: reuse the actual approved full-body assets, not redrawn
   approximations. No synthetic limbs, palette changes or per-frame resizing.
   Input owners: schoolyard review and the existing action library. */
(function(g){'use strict';
const schoolScriptURL=document.currentScript.src;
const rescueURL=new URL('../yerin/school-escape-approved-atlas.png?v=1',document.currentScript.src).href;
const subinURL=new URL('../yerin/subin-school-escape-approved-atlas.png?v=1',document.currentScript.src).href;
async function loadImage(url,name){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error(name+' atlas could not load'));a.src=url})}
async function loadAtlas(url,cols,rows,name,cell=96){
 const im=await loadImage(url,name);
 if(im.naturalWidth!==cols*cell||im.naturalHeight!==rows*cell)throw Error(name+' atlas dimensions');
 return Array.from({length:cols*rows},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=cell;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,i%cols*cell,Math.floor(i/cols)*cell,cell,cell,0,0,cell,cell);return c})
}

// Approved full-frame source sheets; one fixed scale per sheet and fixed floor
// anchor, never individual pose scaling or constructed limbs. Remove low-alpha
// guide haze and disconnected specks from the generated source at extraction.
const alienBaseURL=new URL('../killer-exam/alien-a-atlas.png?v=2',document.currentScript.src).href;
const alienActionURL=new URL('alien-a-action-source.png?v=1',document.currentScript.src).href;
const alienLocomotionURL=new URL('alien-a-locomotion.json?v=1',document.currentScript.src).href;
async function loadAlienLocomotion(){
 const response=await fetch(alienLocomotionURL);if(!response.ok)throw Error('Alien A movement atlas HTTP '+response.status);
 const a=await response.json();if(a.cols!==8||a.rows!==2||a.cell!==128||!a.png.startsWith('data:image/png;base64,'))throw Error('Invalid Alien A movement atlas');
 // Preserve the approved walk/gallop pixels and timing; use one enlargement
 // about the common floor anchor for every pose, not individual frame fitting.
 const frames=await loadAtlas(a.png,8,2,'Alien A walk and gallop',128);
 const scale=1.35,center=64,floor=120;
 return frames.map(im=>{
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
  ctx.translate(center,floor);ctx.scale(scale,scale);ctx.drawImage(im,-center,-floor);
  return c;
 });
}
const alienEncounterURL=new URL('alien-a-encounter-source.png?v=1',document.currentScript.src).href;
async function loadAlienSheet(url,baselines,scale){
 const im=await loadImage(url,'Alien A extension');
 if(im.naturalWidth!==2172||im.naturalHeight!==724)throw Error('Alien A extension dimensions');
 return Array.from({length:24},(_,i)=>{
  const row=Math.floor(i/8),col=i%8,x0=Math.round(col*2172/8),x1=Math.round((col+1)*2172/8),y0=Math.round(row*724/3),y1=Math.round((row+1)*724/3);
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
  ctx.drawImage(im,x0,y0,x1-x0,y1-y0,Math.round(64-(x1-x0)*scale/2),Math.round(120+(y0-baselines[row])*scale),Math.round((x1-x0)*scale),Math.round((y1-y0)*scale));
  const pixels=ctx.getImageData(0,0,128,128),d=pixels.data,seen=new Uint8Array(128*128);let largest=[];
  for(let p=0;p<seen.length;p++){
   if(seen[p]||d[p*4+3]<160)continue;
   const q=[p];seen[p]=1;
   for(let k=0;k<q.length;k++){const j=q[k],x=j%128,y=j>>7;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const xx=x+dx,yy=y+dy;if(xx<0||xx>=128||yy<0||yy>=128)continue;const n=yy*128+xx;if(!seen[n]&&d[n*4+3]>=160){seen[n]=1;q.push(n)}}
   }
   if(q.length>largest.length)largest=q;
  }
  if(largest.length<100)throw Error('Alien A empty frame '+i);
  const keep=new Uint8Array(seen.length);for(const p of largest)keep[p]=1;
  for(let p=0;p<keep.length;p++)if(!keep[p])d[p*4+3]=0;
  ctx.putImageData(pixels,0,0);return c;
 })
}
async function addAlien(groups){
 const [base,action,encounter,locomotion]=await Promise.all([loadAtlas(alienBaseURL,8,11,'Alien A',128),loadAlienSheet(alienActionURL,[226,465,706],.41),loadAlienSheet(alienEncounterURL,[230,465,701],.40),loadAlienLocomotion()]);
 const frames=[],seq={},fps={};
 const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 function add(name,source,ids,rate){const start=frames.length;frames.push(...ids.map(i=>source[i]));seq[name]=ids.map((_,i)=>start+i);fps[name]=rate}
 add('idle',base,range(0,6),3);add('walk',locomotion,range(0,7),9);add('run',locomotion,range(8,15),14);add('alert',base,range(56,62),5);add('swipe',base,range(65,70),7);add('beam',base,range(72,76),6);add('hit',base,range(24,26),6);add('defeat',base,range(32,39),7);
 add('doorBreach',action,range(0,7),8);add('knockback',action,range(8,15),8);add('recover',action,range(16,23),8);
 add('inspect',encounter,range(0,7),6);add('lunge',encounter,range(8,15),9);add('retreat',encounter,range(16,23),8);
 groups.schoolAlienA={frames,seq,fps,anchor:120/128};
}

g.createSchoolEscapeCharacters=async function(review,action,boys){
 const meta=review.metadata(),groups={};
 for(const [id,source] of [['schoolYerin','reviewYerin'],['schoolSubin','reviewSubin']]){
  const frames=review.getFrames(source).slice(),seq=Object.fromEntries(Object.entries(meta.sequences[source]).map(([key,ids])=>[key,ids.slice()])),fps={...meta.animationFPS[source]};
  if(!frames.length||!seq.walk?.length||!seq.idle?.length)throw Error('Approved character assets missing: '+source);
  groups[id]={frames,seq,fps};
 }
 const Y=groups.schoolYerin;
 function append(name,source,ids,rate){
  const from=action.getFrames(source),first=Y.frames.length;
  for(const i of ids){if(!from[i])throw Error('Missing approved action '+source+':'+i);Y.frames.push(from[i])}
  Y.seq[name]=ids.map((_,i)=>first+i);Y.fps[name]=rate;
 }
 append('run','girlBag',[0,1,2,3],10);
 append('jump','girlBag',[5,6,7,8],10);
 append('slide','girlBag',[5,10,10,8],10);
 append('rail','girlBag',[5,9,9,8],8);
 append('vault','girlBag',[5,6,14,8],10);
 append('hit','girlBag',[4,7,10,8],8);
 append('flyingFlip','flipBag',[0,1,2,3,4,5,6,7],12);
 append('backflip','flipBag',[8,9,10,11,12,13,14,15],12);
 append('somersault','flipBag',[16,17,18,19,20,21,22,23],12);
 // User-approved chat artwork, extracted to a transparent 8x3 atlas at
 // the original 96px cell size. The rejected hand-edited rescue draft
 // is deliberately not loaded. Original movement sequences stay intact.
 const [rescue,subinActions]=await Promise.all([loadAtlas(rescueURL,8,3,'Yerin rescue'),loadAtlas(subinURL,4,3,'Subin escape')]),base=Y.frames.length;
 Y.frames.push(...rescue);
 const add=(name,ids,fps)=>{Y.seq[name]=ids.map(i=>base+i);Y.fps[name]=fps};
 add('rescueReach',[0,1,2,3],8);
 add('skidGrab',[1,2,3,4],10);
 add('skidHang',[4,5,6,7,6,5],6);
 add('escapeSprintBurst',[8,9],10);
 add('suddenStop',[8,9,10,0],9);
 add('duckCover',[0,11,11,0],7);
 add('longLeap',[8,9,12,10,11,0],10);
 add('beckon',[0,13,13,14,0],5);
 add('combatReady',[14,15,15,14],6);
 add('flyingSpinKick',[16,17,18,19,20,21,22,23],10);
 // Combine approved full-body flip and kick frames, not procedural limbs.
 for(const [name,lead] of [['flyingFlipKick','flyingFlip'],['somersaultKick','somersault'],['backflipKick','backflip']]){Y.seq[name]=[...Y.seq[lead].slice(0,4),...Y.seq.flyingSpinKick.slice(3)];Y.fps[name]=12;}
 const grips=new Map([[3,54.9,16.3],[4,54,16.2],[5,55.5,19.1],[6,52.4,21.1],[7,54.6,14.1]].map(([i,x,y])=>[rescue[i],Object.freeze([x,y])]));
 // User-approved Subin full-body poses, extracted from the exact chat sheet
 // with one fixed scale and no runtime limb construction. Preserve her existing
 // idle/walk/talk indices and FPS; these are short action sequences, not a new walk cycle.
 const S=groups.schoolSubin,sbase=S.frames.length;
 S.frames.push(...subinActions);
 const sub=(name,ids,rate)=>{S.seq[name]=ids.map(i=>sbase+i);S.fps[name]=rate};
 sub('sprintBurst',[0,1,2,3],10);
 // Same approved complete running poses, exposed under the common locomotion key.
 S.seq.run=S.seq.sprintBurst.slice();S.fps.run=S.fps.sprintBurst;
 sub('brace',[0,4,4,0],7);
 sub('duckCover',[0,4,5,5,0],8);
 // Use the approved low crouched pose, with the cabin seat and sill occluding the legs.
 sub('cabinSeat',[5],1);
 sub('startled',[0,6,6,4],6);
 sub('reachOut',[6,7,7,0],6);
 sub('longLeap',[1,2,3,8,4,0],10);
 sub('boardingReach',[0,9,10],7);
 sub('skidHang',[10],6);
 sub('climbUp',[9,10,11,11],7);
 // Grip anchors are approximate contact metadata for future helicopter staging.
 for(const [i,x,y] of [[9,50,20],[10,49,20],[11,57,20]])grips.set(subinActions[i],Object.freeze([x,y]));
 await addAlien(groups);
 // Reuse the boys' actual schoolward frames and the existing teacher atlas.
 if(boys){const sprint=await loadAtlas(new URL('../jihoon/school-sprint-approved-atlas.png?v=1',schoolScriptURL).href,4,4,'Jihoon approved sprint');const bm=boys.metadata();for(const [id,source] of [['schoolJihoon','reviewJihoon'],['schoolJimin','reviewJimin']]){const frames=boys.getFrames(source).slice(),seq={...bm.sequences[source]},fps={...bm.animationFPS[source]};if(id==='schoolJihoon'){seq.run=sprint.map((_,i)=>frames.length+i);frames.push(...sprint);fps.run=20}else if(!seq.run){seq.run=seq.walk.slice();fps.run=16}groups[id]={frames,seq,fps};}}
 const teacherURL=new URL('../killer-exam/exam-classroom-atlas.png?v=2',alienBaseURL.replace('/killer-exam/','/school-escape/')).href;
 const teacherFrames=await loadAtlas(teacherURL,8,17,'Classroom teacher',96);
 groups.schoolTeacher={frames:teacherFrames.slice(42,70),seq:{idle:[12],talk:[12],walk:Array.from({length:16},(_,i)=>12+i)},fps:{idle:1,talk:1,walk:12},anchor:92/96};
 // Separate adult music teacher, reusing the approved adult seated atlas.
 // Apply one costume palette to each full frame; do not alter proportions.
 if(boys&&g.EXAM_YERIN_MOM){
  const adult=await g.EXAM_YERIN_MOM.load(),frames=adult.map(source=>{
   const cv=document.createElement('canvas');cv.width=cv.height=96;
   const cx=cv.getContext('2d',{willReadFrequently:true});cx.imageSmoothingEnabled=false;cx.drawImage(source,0,0);
   const im=cx.getImageData(0,0,96,96),d=im.data;
   for(let y=36;y<92;y++)for(let x=0;x<96;x++){
    const k=(y*96+x)*4,r=d[k],g=d[k+1],b=d[k+2];
    // Pink/rose costume pixels only; skin has a warmer yellow-red hue.
    if(d[k+3]>120&&r>g*1.16&&b>g*.98&&r>b*1.06&&r-b<100){
     const l=.299*r+.587*g+.114*b;d[k]=Math.round(l*.60);d[k+1]=Math.round(l*.91);d[k+2]=Math.min(255,Math.round(l*1.15+9));
    }
   }
   cx.putImageData(im,0,0);return cv;
  });
  groups.schoolPianoTeacher={frames,seq:{idle:[0,0,1,0],play:[5,6,7,6,8,7,6,5],talk:[2,3,4,5,9,10,9,5,6,2],annoyed:[2,3,4,3,2],stand:[15]},fps:{idle:3,play:5,talk:6,annoyed:3,stand:1}};
 }
 // Same approved helicopter artwork as the original school and classroom.
 // Hand-authored 160×81 pixel-art body, ROK utility-helicopter inspired; matte midnight navy / charcoal finish.
 // Preserve original rotor, door and skid geometry; rasterize once, nearest-neighbour.
 const heli=document.createElement('canvas');heli.width=160;heli.height=81;
 const hc=heli.getContext('2d');hc.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,col)=>{hc.fillStyle=col;hc.fillRect(x,y,w,h)};
 const poly=(pts,col)=>{hc.fillStyle=col;hc.beginPath();pts.forEach(([x,y],i)=>i?hc.lineTo(x,y):hc.moveTo(x,y));hc.closePath();hc.fill()};
 // Tail boom and vertical stabilizer.
 poly([[7,18],[15,19],[22,38],[76,44],[91,53],[79,60],[17,47],[8,48],[3,42]],'#111821');
 poly([[8,20],[14,21],[20,40],[75,46],[83,53],[76,56],[15,44],[8,45],[5,41]],'#2b3542');
 poly([[15,40],[75,46],[79,49],[21,43]],'#59687a');
 poly([[15,46],[75,56],[79,60],[18,49]],'#1b242f');
 poly([[9,25],[13,26],[17,40],[10,41]],'#59687a');
 poly([[24,41],[46,41],[54,44],[32,45]],'#6c7b8d');
 rect(7,32,4,11,'#1d2631');
 // Tail rotor remains centered on the original tail assembly.
 rect(6,31,2,13,'#1b222c');rect(1,36,13,2,'#596574');rect(6,36,3,3,'#a2abb5');
 // Engine housing and original main rotor mast.
 poly([[65,35],[70,27],[78,23],[103,23],[113,31],[124,37],[118,43],[64,43]],'#131c28');
 poly([[70,34],[75,28],[83,26],[102,26],[110,32],[116,37],[69,39]],'#364353');
 poly([[78,27],[103,27],[107,30],[76,30]],'#596a7d');
 rect(94,14,5,12,'#202b37');rect(95,14,2,12,'#718093');rect(91,13,10,2,'#344150');
 for(let k=0;k<7;k++)rect(77+k*3,32,2,4,'#1d2733');
 // Broad angular transport fuselage.
 poly([[63,40],[72,34],[112,34],[130,37],[142,45],[155,54],[157,62],[149,70],[75,70],[64,65],[59,55]],'#111923');
 poly([[65,42],[75,37],[112,37],[128,40],[140,47],[152,55],[154,61],[146,67],[76,67],[66,62],[63,54]],'#303d4c');
 poly([[65,44],[75,38],[112,38],[128,41],[140,48],[132,48],[113,42],[76,42]],'#627185');
 poly([[65,58],[75,63],[145,63],[153,58],[153,63],[146,68],[76,68],[66,63]],'#202a36');
 poly([[70,45],[82,45],[82,57],[67,55]],'#192633');rect(72,46,8,8,'#2c3f4e');
 // Cockpit glass with strong framing and restrained reflections.
 poly([[122,42],[130,42],[140,49],[145,55],[122,55]],'#172b34');
 poly([[124,44],[129,44],[136,49],[139,53],[124,53]],'#43606a');
 poly([[140,49],[150,55],[152,59],[146,59]],'#253c43');
 poly([[125,44],[129,44],[136,50],[131,49]],'#789096');
 rect(120,42,2,15,'#607083');rect(122,56,22,2,'#1e2935');
 // Cabin opening is overlaid by existing door renderer, same coordinates.
 rect(89,39,32,28,'#202b39');rect(90,40,30,25,'#394859');
 // Panel seams, military stencil and small ROK roundel.
 rect(67,59,16,1,'#818d9b');rect(67,60,16,1,'#263443');
 rect(75,48,11,5,'#7e8b9c');hc.font='bold 4px monospace';hc.fillStyle='#19232e';hc.fillText('ROK',76,52);
 rect(80,56,6,4,'#aeb8c3');rect(81,56,4,2,'#a04e4b');rect(81,58,4,2,'#436e82');
 rect(144,59,6,2,'#8291a1');rect(147,62,3,2,'#d3bc82');rect(63,51,2,3,'#b94a3b');
 // Rugged skid runners, exact existing grip at local (111,75).
 poly([[83,67],[87,67],[94,77],[90,77]],'#1b2530');
 poly([[125,67],[129,67],[121,77],[117,77]],'#1b2530');
 rect(86,76,42,4,'#111923');rect(88,75,39,2,'#627182');
 rect(109,75,7,2,'#8d9aaa');rect(128,73,4,3,'#263443');
 // Helicopter coordinates: original 160 x 81 art at 3x, origin at
 // the skids on the ground. Door, seat and hand grip share this geometry.
 const heliGeometry=Object.freeze({width:480,doorX:72,doorFloor:-42,skidX:93,skidY:-12});
 function drawHelicopter(c,x,y,time,{open=true,passenger=false}={}){
  c.save();c.translate(Math.round(x),Math.round(y));c.imageSmoothingEnabled=false;
  // Rotor above the fuselage, never in the boarding path.
  const a=time*42;c.strokeStyle='#a1aebbaa';c.lineWidth=3;c.beginPath();c.ellipse(48,-192,170,10,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<4;i++){const r=a+i*Math.PI/2;c.beginPath();c.moveTo(48,-192);c.lineTo(48+Math.cos(r)*170,-192+Math.sin(r)*10);c.stroke()}
  c.drawImage(heli,-240,-237,480,243);
  if(open){
   // The near-side sliding door is drawn aft of the actual cabin opening.
   c.save();c.translate(-240,-237);c.scale(3,3);
   c.fillStyle='#1e2632';c.fillRect(91,39,29,27);
   c.fillStyle='#10151e';c.fillRect(93,41,25,23);
   c.fillStyle='#374354';c.fillRect(94,43,5,18);
   c.fillStyle='#536171';c.fillRect(94,59,12,3);
   c.fillStyle='#303d4c';c.fillRect(79,39,12,27);c.fillStyle='#192734';c.fillRect(80,42,9,13);c.fillStyle='#637386';c.fillRect(79,39,12,2);c.fillStyle='#8897a9';c.fillRect(86,58,3,2);
   c.restore();
   if(passenger){
    c.save();c.beginPath();c.rect(39,-114,75,72);c.clip();
    draw(c,'schoolSubin',72,-45,{act:'cabinSeat',time:0,direction:-1,size:99});
    c.restore();
   }
   // Sill, seat front and jamb cover the lower part of the seated sprite.
   c.save();c.translate(-240,-237);c.scale(3,3);c.fillStyle='#303d4c';c.fillRect(91,65,29,2);c.fillStyle='#5f7083';c.fillRect(91,39,2,27);c.fillRect(118,39,2,27);c.fillStyle='#8492a3';c.fillRect(91,39,29,2);c.restore();
  }
  c.restore();
 }
 
 // Full-body animation poses extracted from the approved taller soldier sheet.
 // Actual source has seven movement poses per row; no procedural limb motion.
 const guardURL=new URL('soldier-animation-atlas.json?v=1',rescueURL.replace('/yerin/','/school-escape/')).href;
 const guardResponse=await fetch(guardURL);if(!guardResponse.ok)throw Error('Soldier atlas HTTP '+guardResponse.status);
 const guards=await guardResponse.json();
 if(guards.cols!==22||guards.rows!==2||guards.cell!==96)throw Error('Soldier atlas dimensions');
 const guardFrames=await loadAtlas(guards.png,22,2,'Rooftop soldiers',96);
 for(const [i,id] of ['schoolSoldierRegular','schoolSoldierElite'].entries()){
  const frames=guardFrames.slice(i*22,(i+1)*22);
  const range=(a,b)=>Array.from({length:b-a+1},(_,k)=>a+k);
  groups[id]={frames,seq:{idle:range(14,17),walk:range(0,6),run:range(7,13),shoot:range(18,21)},fps:{idle:3,walk:9,run:13,shoot:9},anchor:91/96};
 }
 // Full 16-frame illustrated run; append after all approved escape frames.
 const runURL=new URL('subin-run-16.png?v=1',rescueURL).href;
 const runFrames=await loadAtlas(runURL,4,4,'Subin run'),runBase=S.frames.length;
 S.frames.push(...runFrames);
 // Approved designer sequence: atlas frames 33–42 (runBase is 31).
 S.seq.run=[2,3,4,5,6,7,8,9,10,11].map(i=>runBase+i);
 S.fps.run=24;
 const anchors=new WeakMap();
 function anchor(im){
  if(anchors.has(im))return anchors.get(im);
  const w=im.width,h=im.height,data=im.getContext('2d').getImageData(0,0,w,h).data;let bottom=-1;
  for(let y=h-1;y>=0&&bottom<0;y--)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=128){bottom=y+1;break}
  const value=bottom>0?bottom/h:.94;anchors.set(im,value);return value;
 }
 function drawBow(c,id,x,y,{direction=1,size=112,progress=0}={}){
  const a=groups[id],im=a.frames[a.seq.idle[0]],w=im.width,h=im.height;
  const foot=size*(a.anchor??anchor(im)),top=-foot;
  // Split at the hips; preserve the original standing legs and ground contact.
  const split=Math.round(h*((a.anchor??anchor(im))-.32)),hip=top+split/h*size;
  const angle=Math.sin(Math.PI*Math.max(0,Math.min(1,progress)))*.57;
  c.save();c.translate(x,y);c.scale(direction,1);c.imageSmoothingEnabled=false;
  c.drawImage(im,0,split,w,h-split,-size/2,hip,size,size*(h-split)/h);
  c.save();c.translate(0,hip);c.rotate(angle);c.drawImage(im,0,0,w,split,-size/2,-split/h*size,size,split/h*size);c.restore();c.restore();
 }
 function draw(c,id,x,y,{act='idle',time=0,direction=1,size=112,attachment='feet'}={}){
  // Use the same standing atlas reference as the bus and schoolward walk.
 // Keep a fixed scale for every animation pose; natural crouches/strides remain intact.
 if(id==='schoolJimin')size=g.ExamTrapBoyScale.jiminSize(groups.schoolJihoon.frames[0],groups.schoolJimin.frames[0],size);
  const a=groups[id],seq=a.seq[act]||a.seq.idle,index=seq[Math.floor(Math.max(0,time)*(a.fps[act]||a.fps.idle||5))%seq.length],im=a.frames[index];
  c.save();c.translate(x,y);c.scale(direction,1);c.imageSmoothingEnabled=false;const grip=attachment==='grip'?grips.get(im):null;
  c.drawImage(im,grip?-size*grip[0]/96:-size/2,grip?-size*grip[1]/96:-size*(a.anchor??anchor(im)),size,size);c.restore()
 }
 // Shared, non-graphic failure choreography: actual alien animation followed
 // by a short grounded knockback. A clear path uses a stumble, never a spawned enemy.
 function drawFailure(c,id,q,threat,progress,clock,size=112){
  const t=Math.max(0,Math.min(1,progress)),lerp=(a,b,u)=>a+(b-a)*u,clamp=u=>Math.max(0,Math.min(1,u)),dir=threat?(threat.x>=q.x?1:-1):q.direction||1;
  const hit=threat?.46:.25,impact=clamp((t-hit)/(1-hit)),fall=Math.sin(Math.PI*clamp(impact*1.8)),settle=clamp(impact*2.8);
  if(threat){
   const approach=clamp(t/.36),ax=lerp(threat.x,q.x+dir*62,approach);
   const act=t<.36?'run':t<.64?'swipe':'alert',a=groups.schoolAlienA;
   const time=act==='swipe'?clamp((t-.36)/.28)*.999*a.seq.swipe.length/a.fps.swipe:clock;
   draw(c,'schoolAlienA',ax,threat.y,{act,time,direction:-dir,size:threat.size||195});
  }
  const shift=threat?52*settle:15*settle,angle=-(threat?.99:.36)*settle;
  const act=groups[id].seq.hit&&t>=hit?'hit':groups[id].seq.startled&&t<hit?'startled':'idle';
  c.save();c.translate(q.x-dir*shift,q.y-(threat?17:5)*fall);c.scale(dir,1);
  // Fall about the feet, not the sprite center, so the defeated character stays on the floor.
  c.rotate(angle);draw(c,id,0,0,{act,time:act==='hit'?0:clock,direction:1,size});c.restore();
 }
 return {metadata:()=>({assets:Object.keys(groups),sequences:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.seq])),animationFPS:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.fps]))}),getFrames:id=>groups[id]?.frames||[],gripFor:(id,frame)=>grips.get(groups[id]?.frames[frame])||null,draw,drawBow,drawFailure,drawHelicopter,heliGeometry};
};
})(window);
