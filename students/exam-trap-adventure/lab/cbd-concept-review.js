/* Exact generated concept sheet and optional NPC animation atlas — review only. No gameplay assets are replaced. */
const EXAM_CBD_ASSET_ROOT=new URL('./',document.currentScript.src);
window.EXAM_CBD_REVIEW={
 specs:[
 ['cbdReviewOld','Elderly man',[85,22,360,415]],
 ['cbdReviewMother','Mother and baby in stroller',[480,15,895,420]],
 ['cbdReviewDriver','Bus driver',[990,5,1220,416]],
 ['cbdReviewJimin','Jimin / 지민',[1380,12,1625,416]],
 ['cbdReviewOfficeMan','Office worker with coffee',[92,450,350,858]],
 ['cbdReviewOfficeWoman','Office woman',[485,445,800,858]],
 ['cbdReviewCommuter','Commuter with phone and headphones',[900,445,1165,860]],
 ['cbdReviewRider','Delivery rider and moped',[1270,445,1715,860]]
 ],
 async build(){
 const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('CBD concept artwork failed to load'));a.src=new URL('cbd-concept-sheet.png?v=1',EXAM_CBD_ASSET_ROOT).href});
 if(im.naturalWidth!==1774||im.naturalHeight!==887)throw Error('Unexpected CBD concept sheet dimensions');
 const art={},sequences={},animationFPS={};
 // Sample NPCs directly from original concept and illustrated atlases at 96px.
 // Keep the 64px reference grid for gait math and the separate Jihoon walk.
 const SIZE=64, PALETTE_SIZE=24, NPC_GRID=96, NPC_PALETTE=48, original={}, nativeArt={};
 function canvas(size=SIZE){const c=document.createElement('canvas');c.width=c.height=size;return c}
 function sample(im,size=SIZE){const c=canvas(size),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,0,0,size,size);return g.getImageData(0,0,size,size)}
 function palette(images,maxColors=PALETTE_SIZE){
  const counts=new Map();for(const d of images){const p=d.data;for(let i=0;i<p.length;i+=4){if(p[i+3]<144)continue;const k=((p[i]>>3)<<10)|((p[i+1]>>3)<<5)|(p[i+2]>>3);const v=counts.get(k)||[0,0,0,0];v[0]+=p[i];v[1]+=p[i+1];v[2]+=p[i+2];v[3]++;counts.set(k,v)}}
  const entries=[...counts.values()].map(([r,g,b,n])=>({rgb:[r/n,g/n,b/n],n}));
  if(!entries.length)return [[28,25,30]];
  function info(a){const ranges=[0,1,2].map(i=>{let lo=255,hi=0;for(const v of a){lo=Math.min(lo,v.rgb[i]);hi=Math.max(hi,v.rgb[i])}return hi-lo});const axis=ranges.indexOf(Math.max(...ranges));return {a,axis,score:a.length>1?ranges[axis]*Math.sqrt(a.reduce((n,v)=>n+v.n,0)):0}}
  const boxes=[info(entries)];while(boxes.length<maxColors){boxes.sort((a,b)=>b.score-a.score);const box=boxes.shift();if(!box.score){boxes.unshift(box);break}const a=box.a.sort((u,v)=>u.rgb[box.axis]-v.rgb[box.axis]);let cut=1,sum=0,total=a.reduce((n,v)=>n+v.n,0);while(cut<a.length-1&&sum+a[cut-1].n<total/2){sum+=a[cut-1].n;cut++}boxes.push(info(a.slice(0,cut)),info(a.slice(cut)))}
  return boxes.map(({a})=>{let n=0,r=[0,0,0];for(const v of a){n+=v.n;for(let i=0;i<3;i++)r[i]+=v.rgb[i]*v.n}return r.map(x=>Math.round(x/n))})
 }
 function pixelize(d,colors){const size=d.width,c=canvas(size),g=c.getContext('2d'),out=g.createImageData(size,size),p=d.data,q=out.data,cache=new Map();
  for(let i=0;i<p.length;i+=4){if(p[i+3]<144)continue;const k=(p[i]<<16)|(p[i+1]<<8)|p[i+2];let rgb=cache.get(k);if(!rgb){let best=Infinity;for(const col of colors){const dr=p[i]-col[0],dg=p[i+1]-col[1],db=p[i+2]-col[2],dist=2*dr*dr+4*dg*dg+db*db;if(dist<best){best=dist;rgb=col}}cache.set(k,rgb)}q[i]=rgb[0];q[i+1]=rgb[1];q[i+2]=rgb[2];q[i+3]=255}
  g.putImageData(out,0,0);return c
 }
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 // Walk cycles are articulated replacement legs, not a displacement of the standing bitmap.
 // Coordinates refer to the original concept sheet, then use the exact crop transform.
 const rigTransforms={};
 const gaitRigs={
  cbdReviewOld:{hip:[218,287],ground:405,stride:40,width:31,shoe:45,colors:['#5b493b','#806c57','#372a25','#78523a'],cut:[[158,278],[267,278],[285,405],[145,410],[148,365]],pace:7},
  cbdReviewMother:{hip:[612,302],ground:405,stride:44,width:31,shoe:45,colors:['#52647b','#8495a8','#423c3d','#e1d6c8'],cut:[[553,298],[654,298],[686,407],[537,410]],pace:9},
  cbdReviewJimin:{hip:[1519,278],ground:405,stride:58,width:30,shoe:49,colors:['#292b3b','#44495e','#252329','#ddd6cf'],cut:[[1492,273],[1566,273],[1603,407],[1455,407],[1462,354]],pace:10},
  cbdReviewOfficeMan:{hip:[244,688],ground:845,stride:57,width:30,shoe:46,colors:['#33303b','#55505c','#302727','#89634b'],cut:[[226,681],[269,681],[281,746],[325,847],[146,850],[169,783],[218,777]],pace:9},
  cbdReviewOfficeWoman:{hip:[641,793],ground:845,stride:34,width:22,shoe:45,colors:['#d6a58b','#efc4a6','#36282c','#49363a'],cut:[[579,797],[695,797],[730,850],[568,850]],pace:9,skirt:true},
  cbdReviewCommuter:{hip:[1040,708],ground:845,stride:56,width:31,shoe:48,colors:['#4b4956','#686571','#302b32','#d5c9b9'],cut:[[1001,701],[1080,701],[1140,848],[950,850],[973,777]],pace:10}
 };
 const gaitOffsets=[1,.55,0,-.55,-1,-.42,.18,.76];
 const gaitLift=[0,0,0,0,0,.12,.24,.13];
 function articulatedWalk(base,id,i,n,customRig=null,customTransform=null){
  const rig=customRig||gaitRigs[id],tr=customTransform||rigTransforms[id];if(!rig||!tr)return base;
  const {point,scale}=tr,hip=point(...rig.hip),ground=point(rig.hip[0],rig.ground)[1];
  const joined=id==='cbdReviewJimin';
  // Find the opaque waist in the actual quantized sprite.
  if(joined){
   const w=base.width,p=base.getContext('2d').getImageData(0,0,w,w).data;let best=null;
   for(let y=Math.max(1,Math.round(hip[1])-4);y<=Math.min(w-2,Math.round(hip[1])+4);y++){
    for(let x=0;x<w;){if(p[(y*w+x)*4+3]<128){x++;continue}const start=x;while(x<w&&p[(y*w+x)*4+3]>=128)x++;
     const end=x-1,len=x-start,dist=Math.max(start-hip[0],hip[0]-end,0);
     if(len<3||dist>4)continue;
     const score=len-2*dist-Math.abs(y-hip[1])*.7;
     if(!best||score>best.score)best={x:Math.max(start+1,Math.min(end-1,hip[0])),y,score};
    }
   }
   if(best){hip[0]=best.x;hip[1]=best.y;}
  }
  const leg=Math.max(5,ground-hip[1]),stride=Math.max(3,Math.round(rig.stride*scale)),width=Math.max(2,Math.round(rig.width*scale)),shoe=Math.max(4,Math.round(rig.shoe*scale));
  const size=base.width,c=canvas(size),g=c.getContext('2d',{willReadFrequently:true}),torso=canvas(size),tg=torso.getContext('2d');g.imageSmoothingEnabled=false;tg.imageSmoothingEnabled=false;
  const colors=palette([base.getContext('2d').getImageData(0,0,size,size)],id==='jihoonDaily'?PALETTE_SIZE:NPC_PALETTE);
  function near(hex){const rgb=[1,3,5].map(p=>parseInt(hex.slice(p,p+2),16));let best=colors[0],dist=Infinity;for(const p of colors){const d=p.reduce((v,x,j)=>v+(x-rgb[j])**2,0);if(d<dist){dist=d;best=p}}return 'rgb('+best.join(',')+')'}
  const [cloth,light,outline,shoeColor]=rig.colors.map(near);
  const unit=size/SIZE,frame=Math.floor(i*8/n)%8,bob=joined?0:[0,1,-1,-1,0,1,-1,-1][frame]*unit;
  function poly(ctx,points,fill){ctx.beginPath();points.forEach((p,j)=>{const x=Math.round(p[0]),y=Math.round(p[1]);j?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}}
  // Retain the actual face, coat, bags, cane and stroller. Remove only original legs.
  tg.drawImage(base,0,0);
  if(joined){
   // Retain the pelvis; remove every old leg pixel below it.
   const cut=Math.min(size,Math.round(hip[1]+3*unit));tg.clearRect(0,cut,size,size-cut);
  }else{tg.globalCompositeOperation='destination-out';poly(tg,rig.cut.map(p=>point(...p)),'#000');tg.globalCompositeOperation='source-over';}
  function segment(a,b,w0,w1,fill,edge){
   const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,px=-dy/len,py=dx/len;
   const shape=(u,v)=>[[a[0]+px*u,a[1]+py*u],[b[0]+px*v,b[1]+py*v],[b[0]-px*v,b[1]-py*v],[a[0]-px*u,a[1]-py*u]];
   poly(g,shape(w0/2+.65,w1/2+.65),edge);poly(g,shape(Math.max(.8,w0/2-.2),Math.max(.7,w1/2-.2)),fill)
  }
  function limb(phase,far){
   const k=(frame+phase)%8,off=gaitOffsets[k],lift=gaitLift[k]*leg;
   const h=[hip[0]+(far?-.8:.8)*unit,hip[1]+bob-(joined?3*unit:0)],a=[hip[0]+off*stride,ground-2*unit-lift];
   // The swing knee bends forward and rises; the stance foot remains at the floor.
   const knee=[h[0]+(a[0]-h[0])*.46+Math.max(.8,leg*.075)+lift*.6,h[1]+(a[1]-h[1])*.53-lift*.2];
   const w=far?Math.max(2,width-.5):width,fill=far?cloth:light;
   segment(h,knee,w,w*.82,fill,outline);segment(knee,a,w*.83,w*.64,fill,outline);
   g.fillStyle=fill;g.fillRect(Math.round(knee[0]-w*.3),Math.round(knee[1]-w*.3),Math.max(1,Math.round(w*.6)),Math.max(1,Math.round(w*.6)));
   const x=a[0],y=a[1],toe=(k===0?-1:k===4?1:0)*unit;
   poly(g,[[x-2*unit,y-2*unit],[x+unit,y-2*unit],[x+shoe*.68,y+toe],[x+shoe*.7,y+2*unit+toe],[x-2*unit,y+2*unit]],outline);
   poly(g,[[x-unit,y-unit],[x+unit,y-unit],[x+shoe*.52,y+toe],[x+shoe*.52,y+unit+toe],[x-unit,y+unit]],far?cloth:shoeColor);
  }
  // Draw the far limb first, then the near limb. At frames 2 and 6 their
  // silhouettes overlap at passing position; at frame 4 the lead foot reverses.
  limb(4,true);limb(0,false);
  g.drawImage(torso,0,rig.skirt||id==='cbdReviewMother'||id==='cbdReviewOld'?0:bob);
  return pixelize(g.getImageData(0,0,size,size),colors)
 }

 // Adapt the existing grounded gait to an approved Jihoon standing sprite.
 // Original head, torso, uniform and backpack are preserved; only the legs
 // are articulated. This is an interim motion study, not a newly drawn atlas.
 function jihoonWalk(source){
  const base=canvas(),g=base.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(source,0,0,SIZE,SIZE);
  const pix=g.getImageData(0,0,SIZE,SIZE).data;
  let top=SIZE,bottom=-1,left=SIZE,right=-1;
  for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(pix[(y*SIZE+x)*4+3]>128){top=Math.min(top,y);bottom=Math.max(bottom,y);left=Math.min(left,x);right=Math.max(right,x)}
  if(bottom<top)throw Error('Jihoon standing sprite is empty');
  // Feet determine the centre of the legs, not the backpack silhouette.
  let footL=SIZE,footR=-1;for(let y=Math.max(top,bottom-5);y<=bottom;y++)for(let x=0;x<SIZE;x++)if(pix[(y*SIZE+x)*4+3]>128){footL=Math.min(footL,x);footR=Math.max(footR,x)}
  const x=(footL+footR)/2,y=top+(bottom-top)*.56,h=bottom-y;
  const rig={hip:[x,y],ground:bottom,stride:h*.46,width:Math.max(3,h*.24),shoe:Math.max(5,h*.34),colors:['#47424d','#655e66','#302b35','#e0d9cc'],cut:[[x-7,y],[x+8,y],[right+1,bottom+1],[Math.min(left,x-10),bottom+1],[x-8,y+7]]};
  const tr={scale:1,point:(x,y)=>[x,y]};
  return Array.from({length:8},(_,i)=>articulatedWalk(base,'jihoonDaily',i,8,rig,tr));
 }
 // The six concept-only actors get deliberately conservative, generated pixel-frame
 // motion studies. No AI re-draw or invented facial/wardrobe details.
 function motion(base,id,kind,i,n,profile=null){
  // Stroller is rigid, and the approved pose already has a stable ground
  // contact. Idle and surprise must never distort its thin wheel/frame pixels.
  if(id==='cbdReviewMother'&&kind!=='push')return base;

  if((kind==='walk'||kind==='push')&&gaitRigs[id])return articulatedWalk(base,id,i,n);
  const size=base.width,c=canvas(size),g=c.getContext('2d',{willReadFrequently:true}),src=base.getContext('2d').getImageData(0,0,size,size).data,d=g.createImageData(size,size),out=d.data;
  const phase=i/n*Math.PI*2,beat=Math.sin(phase),bounce=Math.cos(phase*2),pulse=Math.sin(Math.PI*i/(n-1)),mother=id==='cbdReviewMother',driver=id==='cbdReviewDriver',skirt=id==='cbdReviewOfficeWoman';
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   // Keep the ground anchor and props fixed; upper body movement fades at the hips.
   const upper=profile?clamp((profile.hip-y)/profile.fade,0,1):clamp((43-y*SIZE/size)/25,0,1),lower=clamp((y*SIZE/size-39)/19,0,1);
   const human=mother?clamp((38-x*SIZE/size)/7,0,1):1;
   let dx=0,dy=0;
   if(kind==='idle'){
    if(profile){
     // Preserve the approved pixels and the exact lower-body contact. A slow
     // breathing wave and small weight shift, with a delayed hair-edge sway.
     const hair=clamp((profile.hairEdge-x)/8,0,1)*clamp((profile.hairBottom-y)/8,0,1);
     dy=-Math.round((1-Math.cos(phase))*.8*upper);
     dx=Math.round((Math.sin(phase)*1.15+hair*Math.sin(phase-.6)*.65)*upper);
    }else{dy=-Math.round((1+beat)*.5*upper*human);dx=Math.round(beat*.6*upper*human)}
   }
   else if(kind==='walk'||kind==='push'){const split=mother?20:32,side=x*SIZE/size<split?-1:1;dx=Math.round(human*(beat*upper+(skirt?1.6:3)*beat*lower*side));dy=Math.round(human*(-(1+bounce)*.8*upper-Math.max(0,side*beat)*2*lower))}
   else if(kind==='nod'||kind==='phoneCheck'){dx=Math.round(pulse*upper*human);dy=Math.round(pulse*(kind==='phoneCheck'?2:3)*upper*human)}
   else if(kind==='startled'){dx=Math.round(-2*pulse*upper*human);dy=Math.round(-3*pulse*upper*human)}
   const sx=x-dx,sy=y-dy;if(sx<0||sx>=size||sy<0||sy>=size)continue;const j=(sy*size+sx)*4,k=(y*size+x)*4;out[k]=src[j];out[k+1]=src[j+1];out[k+2]=src[j+2];out[k+3]=src[j+3];
  }g.putImageData(d,0,0);return c
 }
 // Generalized existing idle-motion study for a full-resolution approved sprite.
 function idleStudy(base,profile,count=12){return Array.from({length:count},(_,i)=>i===0?base:motion(base,'approvedPlayer','idle',i,count,profile))}
 const studies={
  cbdReviewOld:[['idle',4],['walk',7]],
  cbdReviewMother:[['idle',4],['push',9],['startled',8]],
  cbdReviewDriver:[['idle',4],['nod',6],['startled',8]],
  cbdReviewJimin:[['idle',4],['walk',10],['startled',8]],
  cbdReviewOfficeMan:[['idle',4],['walk',9],['startled',8]],
  cbdReviewOfficeWoman:[['idle',4],['walk',9],['startled',8]],
  cbdReviewCommuter:[['idle',4],['walk',10],['phoneCheck',6]]
 };
 function bodyExtent(im){
  const w=im.width,h=im.height,p=im.getContext('2d').getImageData(0,0,w,h).data;
  let top=h,bottom=-1,left=w,right=-1;const rows=new Uint16Array(h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(p[(y*w+x)*4+3]>128){rows[y]++;top=Math.min(top,y);bottom=Math.max(bottom,y);left=Math.min(left,x);right=Math.max(right,x)}
  return {top,bottom,left,right,rows,height:Math.max(0,bottom-top+1)};
 }
 function connectedJimin(im,reference){
  const w=im.width,h=im.height,p=im.getContext('2d').getImageData(0,0,w,h).data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
  let seed=-1,all=0;for(let j=0;j<w*h;j++)if(p[j*4+3]>128){all++;if(seed<0)seed=j}
  if(seed<0)return false;
  let head=0,tail=0,bottom=0;queue[tail++]=seed;seen[seed]=1;
  while(head<tail){const j=queue[head++],x=j%w,y=Math.floor(j/w);bottom=Math.max(bottom,y);
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(nx<0||nx>=w||ny<0||ny>=h)continue;const k=ny*w+nx;if(!seen[k]&&p[k*4+3]>128){seen[k]=1;queue[tail++]=k}}
  }
  // Allow isolated outline pixels, never detached limbs.
  return bottom>=reference.bottom-4&&all-tail<=Math.max(4,Math.floor(all*.015));
 }
 function completeJiminFrame(candidate,base,reference){
  if(candidate.width!==base.width||candidate.height!==base.height)return base;
  const b=bodyExtent(candidate),h=reference.height;
  if(!h||b.height<h*.90||b.height>h*1.06||b.bottom<reference.bottom-4||b.top>reference.top+4)return base;
  // Require an actual continuous leg region, not just isolated shoe pixels
  // at the bottom of an otherwise truncated sprite.
  const start=Math.round(reference.top+h*.70),end=Math.round(reference.top+h*.91);
  for(let y=start;y<=end;y++)if(b.rows[y]<2)return base;
  return connectedJimin(candidate,reference)?candidate:base;
 }
 function createStudies(id,base){const frames=[base],map={concept:[0]},fps={concept:1};for(const [kind,speed] of studies[id]||[['idle',4]]){const seq=[];for(let i=0;i<8;i++){seq.push(frames.length);const candidate=motion(base,id,kind,i,8);frames.push(id==='cbdReviewJimin'?completeJiminFrame(candidate,base,bodyExtent(base)):candidate)}map[kind]=seq;fps[kind]=speed}art[id]=frames;sequences[id]={...Object.fromEntries(Object.entries(map).filter(([k])=>k!=='concept')),concept:[0]};animationFPS[id]=fps}

 for(const [id,label,[x0,y0,x1,y1]] of this.specs){
  const w=x1-x0,h=y1-y0,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x0,y0,w,h,0,0,w,h);
  // Match the actual charcoal backdrop, not every dark colour. Dark hair,
  // outlines, stroller tyres and the frame must stay opaque.
  const d=g.getImageData(0,0,w,h),p=d.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
  const median=a=>{a.sort((x,y)=>x-y);return a[a.length>>1]};
  const backdrop=Array.from({length:h},(_,y)=>[0,1,2].map(k=>{
   const samples=[];for(let yy=Math.max(0,y-3);yy<=Math.min(h-1,y+3);yy++)for(let x=0;x<7;x++){samples.push(p[(yy*w+x)*4+k],p[(yy*w+w-1-x)*4+k])}
   return median(samples)
  }));
  function distance(i){const j=i*4,bg=backdrop[Math.floor(i/w)];return Math.max(...bg.map((v,k)=>Math.abs(p[j+k]-v)))}
  function collect(seed,tol){let start=0,end=0;function push(i){if(i<0||i>=seen.length||seen[i])return;seen[i]=1;if(distance(i)<=tol)queue[end++]=i}
   push(seed);while(start<end){const i=queue[start++];if(i%w)push(i-1);if(i%w<w-1)push(i+1);push(i-w);push(i+w)}return end
  }
  const boundary=[];for(let x=0;x<w;x++)boundary.push(x,(h-1)*w+x);for(let y=0;y<h;y++)boundary.push(y*w,y*w+w-1);
  for(const i of boundary){if(seen[i]||distance(i)>8)continue;const n=collect(i,8);for(let j=0;j<n;j++)p[queue[j]*4+3]=0}
  // Remove enclosed areas of genuinely flat backdrop, e.g. the gap between
  // stroller wheels and its frame. Do not delete dark shaded interior details.
  seen.fill(0);for(let i=0;i<w*h;i++){if(seen[i]||!p[i*4+3]||distance(i)>3)continue;const n=collect(i,3);if(n>=32){let solid=0;for(let j=0;j<n;j++)if(p[queue[j]*4+3])solid++;if(solid===n)for(let j=0;j<n;j++)p[queue[j]*4+3]=0}}
  let l=w,r=-1,t=h,b=-1;for(let i=0;i<w*h;i++)if(p[i*4+3]){const x=i%w,y=Math.floor(i/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
  if(r<l||b<t)throw Error('Empty CBD concept crop '+id);g.putImageData(d,0,0);
  const bw=r-l+1,bh=b-t+1,size=160,k=Math.min((size-8)/bw,(size-8)/bh),dw=Math.round(bw*k),dh=Math.round(bh*k);
  const out=document.createElement('canvas');out.width=out.height=size;const q=out.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(c,l,t,bw,bh,Math.round((size-dw)/2),size-5-dh,dw,dh);
  const ox=Math.round((size-dw)/2),oy=size-5-dh;
  // All shared NPCs use the same grid as Jimin, without enlarging old sprites.
  const grid=NPC_GRID;
  rigTransforms[id]={scale:dw/bw*grid/size,point:(x,y)=>[(ox+(x-x0-l)*dw/bw)*grid/size,(oy+(y-y0-t)*dh/bh)*grid/size]};
  original[id]=out;const d0=sample(out,grid);
  if(id==='cbdReviewMother'){for(let i=3;i<d0.data.length;i+=4)d0.data[i]=d0.data[i]>=76?255:0}
  const base=pixelize(d0,palette([d0],NPC_PALETTE));nativeArt[id]=base;createStudies(id,base);
 }
 // The two generated animation grids share a normalized 6-column, 8-row transparent atlas.
 const defs=[['cbdReviewOld',['idle','walk','startled','talk'],[4,6,8,7]],['cbdReviewRider',['idle','ride','brake','startled'],[5,10,8,8]]];
 let loaded=false,source='';
 const atlasURL=new URL('cbd-npc-animation-atlas.png?v=1',EXAM_CBD_ASSET_ROOT).href;
 function openAtlas(src){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('Animation atlas could not be opened'));a.src=src})}
 function install(a,kind){
  if(a.naturalWidth!==960||a.naturalHeight!==1280)throw Error('Expected the 960 × 1280 CBD NPC animation atlas.');
  for(let n=0;n<defs.length;n++){
   const [id,names,fps]=defs[n],raw=[sample(original[id],NPC_GRID)],map={},speeds={};
   for(let row=0;row<4;row++){const indices=[];for(let col=0;col<6;col++){const cv=canvas(160);cv.getContext('2d').drawImage(a,col*160,(n*4+row)*160,160,160,0,0,160,160);indices.push(raw.length);raw.push(sample(cv,NPC_GRID))}map[names[row]]=indices;speeds[names[row]]=fps[row]}
   const colors=palette(raw,NPC_PALETTE),frames=raw.map(d=>pixelize(d,colors));
   if(id==='cbdReviewOld'){const seq=[];for(let i=0;i<8;i++){seq.push(frames.length);frames.push(articulatedWalk(frames[0],id,i,8))}map.walk=seq;speeds.walk=7}
   art[id]=frames;sequences[id]={...map,concept:[0]};animationFPS[id]={...speeds,concept:1};
  }
  loaded=true;source=kind;
 }
 function stored(mode,blob){return new Promise((ok,no)=>{
  const req=indexedDB.open('examtrap-cbd-review-assets',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('atlases');
  req.onerror=()=>no(req.error);req.onsuccess=()=>{const db=req.result;const tx=db.transaction('atlases',mode);const store=tx.objectStore('atlases');const request=mode==='readwrite'?store.put(blob,'npc-v1'):store.get('npc-v1');tx.oncomplete=()=>{db.close();ok(request.result)};tx.onerror=()=>{db.close();no(tx.error)};tx.onabort=()=>{db.close();no(tx.error)}};
 })}
 async function loadBlob(blob,kind){const url=URL.createObjectURL(blob);try{install(await openAtlas(url),kind)}finally{URL.revokeObjectURL(url)}}
 try{install(await openAtlas(atlasURL),'published')}catch(e){try{const saved=await stored('readonly');if(saved)await loadBlob(saved,'local')}catch(err){console.warn('CBD saved atlas unavailable',err)}}
 return {ready:true,hasAnimations:()=>loaded,atlasSource:()=>source,frameCount:()=>Object.values(art).reduce((n,a)=>n+a.length-1,0),async importAtlas(file){if(!file||file.type!=='image/png')throw Error('Choose the CBD NPC atlas PNG.');await loadBlob(file,'local');try{await stored('readwrite',file)}catch(e){console.warn('CBD atlas could not be saved locally',e);return false}return true},metadata(){return {assets:Object.keys(art),sequences,animationFPS,width:NPC_GRID,height:NPC_GRID,top:-NPC_GRID,checkpoints:[],routes:[]}},getFrames(id){return art[id]||[]},jihoonWalk,idleStudy}
 }
};