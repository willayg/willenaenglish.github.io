/* Level 12A: reuse the actual approved full-body assets, not redrawn
   approximations. No synthetic limbs, palette changes or per-frame resizing.
   Input owners: schoolyard review and the existing action library. */
(function(g){'use strict';
g.createSchoolEscapeCharacters=function(review,action){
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
 // Subin has no approved airborne/action drawings yet. Keep her genuine
 // walk/idle/worry/talk poses, never borrow Yerin's body or mislabel a walk.
 const anchors=new WeakMap();
 function anchor(im){
  if(anchors.has(im))return anchors.get(im);
  const w=im.width,h=im.height,data=im.getContext('2d').getImageData(0,0,w,h).data;let bottom=-1;
  for(let y=h-1;y>=0&&bottom<0;y--)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>=128){bottom=y+1;break}
  const value=bottom>0?bottom/h:.94;anchors.set(im,value);return value;
 }
 function draw(c,id,x,y,{act='idle',time=0,direction=1,size=112}={}){
  const a=groups[id],seq=a.seq[act]||a.seq.idle,index=seq[Math.floor(Math.max(0,time)*(a.fps[act]||a.fps.idle||5))%seq.length],im=a.frames[index];
  c.save();c.translate(x,y);c.scale(direction,1);c.imageSmoothingEnabled=false;c.drawImage(im,-size/2,-size*anchor(im),size,size);c.restore()
 }
 return {metadata:()=>({assets:Object.keys(groups),sequences:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.seq])),animationFPS:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.fps]))}),getFrames:id=>groups[id]?.frames||[],draw};
};
})(window);
