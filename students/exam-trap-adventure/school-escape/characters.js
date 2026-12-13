/* Level 12A: reuse the actual approved full-body assets, not redrawn
   approximations. No synthetic limbs, palette changes or per-frame resizing.
   Input owners: schoolyard review and the existing action library. */
(function(g){'use strict';
const rescueURL=new URL('../yerin/school-escape-approved-atlas.png?v=1',document.currentScript.src).href;
const subinURL=new URL('../yerin/subin-school-escape-approved-atlas.png?v=1',document.currentScript.src).href;
async function loadAtlas(url,cols,rows,name){
 const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error(name+' atlas could not load'));a.src=url});
 if(im.naturalWidth!==cols*96||im.naturalHeight!==rows*96)throw Error(name+' atlas dimensions');
 return Array.from({length:cols*rows},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(im,i%cols*96,Math.floor(i/cols)*96,96,96,0,0,96,96);return c})
}
g.createSchoolEscapeCharacters=async function(review,action){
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
 const grips=new Map([[3,54.9,16.3],[4,54,16.2],[5,55.5,19.1],[6,52.4,21.1],[7,54.6,14.1]].map(([i,x,y])=>[rescue[i],Object.freeze([x,y])]));
 // User-approved Subin full-body poses, extracted from the exact chat sheet
 // with one fixed scale and no runtime limb construction. Preserve her existing
 // idle/walk/talk indices and FPS; these are short action sequences, not a new walk cycle.
 const S=groups.schoolSubin,sbase=S.frames.length;
 S.frames.push(...subinActions);
 const sub=(name,ids,rate)=>{S.seq[name]=ids.map(i=>sbase+i);S.fps[name]=rate};
 sub('sprintBurst',[0,1,2,3],10);
 sub('brace',[0,4,4,0],7);
 sub('duckCover',[0,4,5,5,0],8);
 sub('startled',[0,6,6,4],6);
 sub('reachOut',[6,7,7,0],6);
 sub('longLeap',[1,2,3,8,4,0],10);
 sub('boardingReach',[0,9,10],7);
 sub('skidHang',[10],6);
 sub('climbUp',[9,10,11,11],7);
 // Grip anchors are approximate contact metadata for future helicopter staging.
 for(const [i,x,y] of [[9,50,20],[10,49,20],[11,57,20]])grips.set(subinActions[i],Object.freeze([x,y]));
 const anchors=new WeakMap();
 function anchor(im){
  if(anchors.has(im))return anchors.get(im);
  const w=im.width,h=im.height,data=im.getContext('2d').getImageData(0,0,w,h).data;let bottom=-1;
  for(let y=h-1;y>=0&&bottom<0;y--)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=128){bottom=y+1;break}
  const value=bottom>0?bottom/h:.94;anchors.set(im,value);return value;
 }
 function draw(c,id,x,y,{act='idle',time=0,direction=1,size=112,attachment='feet'}={}){
  const a=groups[id],seq=a.seq[act]||a.seq.idle,index=seq[Math.floor(Math.max(0,time)*(a.fps[act]||a.fps.idle||5))%seq.length],im=a.frames[index];
  c.save();c.translate(x,y);c.scale(direction,1);c.imageSmoothingEnabled=false;const grip=attachment==='grip'?grips.get(im):null;
  c.drawImage(im,grip?-size*grip[0]/96:-size/2,grip?-size*grip[1]/96:-size*anchor(im),size,size);c.restore()
 }
 return {metadata:()=>({assets:Object.keys(groups),sequences:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.seq])),animationFPS:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.fps]))}),getFrames:id=>groups[id]?.frames||[],gripFor:(id,frame)=>grips.get(groups[id]?.frames[frame])||null,draw};
};
})(window);
