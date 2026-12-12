/* Full-body illustrated sprites only. No synthetic limbs, skirts or heads.
 * Daily actions: newly drawn 36-cell atlas.
 * Stunt actions: approved Yerin uniform, gesture and handstand artwork,
 * sequenced as whole bodies with a measured grip/ground anchor.
 */
window.EXAM_YERIN_BUS_POSES={
 async build(base,artSource){
  const atlas=window.EXAM_YERIN_BUS_DAILY;
  const sheet=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Yerin illustrated atlas load failed'));i.src=atlas.url});
  if(sheet.naturalWidth!==288||sheet.naturalHeight!==288)throw Error('Invalid Yerin daily atlas dimensions');
  const frames=[],sequences={},anchors=[],fps={};
  function canvas(){const c=document.createElement('canvas');c.width=c.height=96;return c}
  function bounds(im){
   const d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;
   let l=im.width,r=-1,t=im.height,b=-1;
   for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>128){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
   return r<l?null:{l,r,t,b,w:r-l+1,h:b-t+1,d}
  }
  function add(im,hand=null,near=null){
   const b=bounds(im);if(!b)throw Error('Empty Yerin frame');
   let id=frames.length;frames.push(im);
   anchors.push({bounds:{left:b.l/2,right:(b.r+1)/2,top:b.t/2,bottom:(b.b+1)/2},foot:[24,(b.b+1)/2],hand:hand||[24,b.t/2],near:near||[Math.min(43,(b.r-4)/2),Math.max(8,(b.t+b.h*.48)/2)]});
   return id
  }
  const daily=[];
  for(let y=0;y<6;y++)for(let x=0;x<6;x++){
   const c=canvas(),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(sheet,x*48,y*48,48,48,0,0,96,96);
   daily.push(add(c));
  }
  function seq(name,ids,rate=10){sequences[name]=ids;fps[name]=rate}
  const row=r=>daily.slice(r*6,r*6+6);
  // The row is a series of actual drawings, not interpolated limbs.
  seq('walk',row(0),10);seq('sit',row(1),9);seq('study',row(2),5);
  seq('stand',row(3),9);seq('carry',row(4),6);seq('watch',row(5),7);
  // Normalize the existing original poses as whole sprites, retaining every
  // face, clothing, hair and shoe pixel. Ground contact is common to all poses.
  function normalize(source){
   const c=canvas(),g=c.getContext('2d'),b=bounds(source);if(!b)throw Error('Empty source Yerin pose');
   const scale=Math.min(1.0,86/b.w,74/b.h),w=Math.round(b.w*scale),h=Math.round(b.h*scale);
   g.imageSmoothingEnabled=false;g.drawImage(source,b.l,b.t,b.w,b.h,Math.round((96-w)/2),90-h,w,h);
   return c
  }
  const original=base.map(im=>add(normalize(im)));
  const gestures=artSource.getFrames('gestureBag').map(im=>add(normalize(im)));
  seq('balance',[original[14],original[8],original[14],original[5],original[14]],8);
  seq('duck',[original[14],original[5],original[13],original[13],original[5],original[14]],10);
  // Dedicated full-body prop interaction strips. Keep the original illustrated
  // silhouettes; frame-level hand contacts are separate metadata, never glued limbs.
  function contact(id,yFraction,xInset=4){
   const im=frames[id],b=bounds(im);
   return add(im,null,[(b.r-xInset)/2,(b.t+b.h*yFraction)/2])
  }
  const hold=row(4).map(id=>contact(id,.52,8));
  seq('carry',[hold[2],hold[3],hold[4],hold[5],hold[4],hold[3],hold[2]],6);
  seq('search',[original[4],original[4],original[5],original[13],original[5],original[4]],8);
  seq('reveal',[original[4],original[5],original[13],original[13],original[5],original[4]],9);
  const liftLow=contact(original[13],.86,5),liftMid=contact(original[5],.72,5);
  seq('pickup',[original[4],liftMid,liftLow,liftLow,liftMid,hold[0],hold[1],hold[2]],10);
  const windup=contact(gestures[17],.51,8),extend=contact(gestures[19],.44,2),release=contact(gestures[20],.44,2),follow=contact(gestures[21],.45,2);
  seq('throw',[hold[2],hold[3],windup,extend,release,follow,original[14],original[4]],12);
  // Approved full-body handstand sprites have both hands visibly planted.
  // Turning the whole drawing over gives overhead grip poses without rebuilding
  // a single limb. Rotate each whole pose about its actual grip midpoint.
  const handstand=artSource.getFrames('railHandstand');
  if(!handstand.length)throw Error('Yerin hand-contact atlas missing');
  const hanging=handstand.map(im=>{
   const flipped=canvas(),ctx=flipped.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.translate(48,48);ctx.rotate(Math.PI);ctx.drawImage(im,-48,-48,96,96);
   const b=bounds(flipped);let sx=0,n=0;for(let y=b.t;y<=Math.min(b.t+5,b.b);y++)for(let x=b.l;x<=b.r;x++)if(b.d[(y*96+x)*4+3]>128){sx+=x;n++}
   const x=n?sx/n:(b.l+b.r)/2,y=b.t+2;
   return {im:flipped,grip:[x,y]}
  });
  function hang(index,angle=0){
   const src=hanging[index%hanging.length],c=canvas(),g=c.getContext('2d');g.imageSmoothingEnabled=false;
   // Place the grip at the same pixel in every frame, then rotate the complete sprite.
   g.translate(48,9);g.rotate(angle);g.drawImage(src.im,-src.grip[0],-src.grip[1]);
   return add(c,[24,4.5],[24,4.5])
  }
  const swings=[hang(0,-.20),hang(1,-.12),hang(2,0),hang(1,.12),hang(0,.22),hang(3,.12),hang(2,0),hang(3,-.12)];
  seq('swing',swings,12);
  seq('climb',[hang(0),hang(1,.14),hang(2,.22),hang(1,.12),hang(3),hang(2,-.10)],12);
  return {frames,sequences,anchors,fps,source:'36 individually illustrated daily poses + complete approved stunt sprites'}
 }
};
