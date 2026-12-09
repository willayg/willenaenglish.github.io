// Use the actual high-detail uniform artwork for acrobatics, not enlarged old pixels.
// The old atlas remains the pose/placement reference. Frame order and game physics are unchanged.
window.EXAM_YERIN_ACTION_ART=(()=>{
 const cell=96,canvas=(w=cell)=>{const c=document.createElement('canvas');c.width=c.height=w;return c};
 function bounds(im){const w=im.width,h=im.height,d=im.getContext('2d').getImageData(0,0,w,h).data;let l=w,t=h,r=-1,b=-1;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>110){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}return r<0?null:{l,t,w:r-l+1,h:b-t+1}}
 function rotate(im,angle){const w=im.width,c=canvas(w*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(w,w);g.rotate(angle);g.drawImage(im,-w/2,-w/2);return c}
 function descriptor(im,b){
  // Fit to a common square while retaining the original aspect ratio.
  const c=canvas(28),g=c.getContext('2d'),s=26/Math.max(b.w,b.h),w=b.w*s,h=b.h*s;
  g.imageSmoothingEnabled=false;g.drawImage(im,b.l,b.t,b.w,b.h,(28-w)/2,(28-h)/2,w,h);
  const d=g.getImageData(0,0,28,28).data,out=new Uint8Array(784);
  for(let i=0;i<out.length;i++){const j=i*4,r=d[j],gg=d[j+1],bb=d[j+2];if(d[j+3]<100)continue;out[i]=r>165&&gg>95&&r-bb>23&&r-gg>12?2:r>gg+15&&gg>bb+4&&r<165?3:1}
  return out
 }
 function distance(a,b){let score=0;for(let i=0;i<a.length;i++){if(a[i]===b[i])continue;score+=!a[i]||!b[i]?2.4:(a[i]===2||b[i]===2?1.4:.6)}return score}
 function fit(im,target,reference=im){
  const c=canvas(),g=c.getContext('2d'),b=bounds(reference);if(!b||!target)return c;
  const scale=Math.min(target.w*2/b.w,target.h*2/b.h),w=b.w*scale,h=b.h*scale;
  // Original horizontal centre and lowest extent remain fixed; no independent limb stretching.
  const x=target.l*2+(target.w*2-w)/2,y=(target.t+target.h)*2-h;
  g.imageSmoothingEnabled=false;g.drawImage(im,x-b.l*scale,y-b.t*scale,im.width*scale,im.height*scale);return c
 }
 function matchFlips(original,approved,targets,approvedBags){
  const candidates=[];
  // The approved crouch, jump and landing art contains the most useful acrobatic silhouettes.
  // Compare the corresponding OLD pose to the old flip atlas, then draw the NEW art.
  for(const id of [0,1,2,3,4,5,6,7,8,9,10,11,12,13]){
   for(let a=0;a<24;a++){
    const angle=a*Math.PI/12,im=rotate(original[id],angle),b=bounds(im);if(!b)continue;
    candidates.push({id,a,angle,d:descriptor(im,b)});
   }
  }
  const chosen=[],bags=[];
  const frames=targets.map((target,i)=>{
   const b=bounds(target),d=descriptor(target,b);
   let best=null,cost=Infinity;
   for(const c of candidates){
    // Match silhouette, hair and visible skin orientation instead of cycling a generic spin.
    let n=distance(d,c.d);
    if(i%8===0||i%8===7)n+=Math.min(c.a,24-c.a)*3;
    if(n<cost){cost=n;best=c}
   }
   chosen.push({frame:i,source:best.id,angle:best.a*15,score:Math.round(cost)});
   const pose=rotate(approved[best.id],best.angle);if(approvedBags)bags.push(fit(rotate(approvedBags[best.id],best.angle),b,pose));return fit(pose,b)
  });
  return {frames,bags,chosen}
 }
 return {matchFlips,bounds,fit,rotate};
})();
