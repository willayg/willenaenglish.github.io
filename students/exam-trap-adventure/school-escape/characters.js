/* Level 12A: reuse the actual approved full-body assets, not redrawn
   approximations. No synthetic limbs, palette changes or per-frame resizing.
   Input owners: schoolyard review and the existing action library. */
(function(g){'use strict';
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
 await addAlien(groups);
 // Exact approved rooftop guard poses, manually masked from the supplied sheet.
 const guards=await loadImage('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAABICAMAAABWSoJpAAAAYFBMVEVcXWIuKytpbo6iopSTjXFMRzpQMjAsLUI9QVjtXFiXZVncs5XS09TcKSrhnnbZyKelJix9g6RJO0jSO0Knrck/QTt+gmiRXT/zQDsAAAAGBQcoJzEVFBg2N0saGiVHR1HSl/wRAAAAIHRSTlP/////////////////////////////////AP///////+NovlAAAAZYSURBVHja3Zjrchs3DIWBvUuyLfmStgFA8v3fsgfkrqSVSHs6019hYs8qgT6CBHBALv3+nwf9wUDJ40egFjv9GRcwlvSEpMdZ+zxM7HscUZcHkXwDFBn6dZzZuMmzK8+R0gSaDMOVOHDTRzHysRFVGkCfl67EoZdY56nEJS13xNQACueJCbABfweSloMIR3JgsacoVaAKuRV8xDge8dSItQOXbNr179nFRWpAsZRGB9K26oaLwiHQ7E467P0d1DoQDgLiyJd1VIFmc0gIhYZbaOpAX8WQ9Ne6kRjVNSPrZ2eJMLNY1KDhzvAeOGLFiUupWGptIoCKNZNMrxiXy+X1wlWgGbMTZfw7UUoLirCaiWqZGIRfDwcg8XM/8Q2IaVRZyY5vw0dK6ThItVbUZ4oG4+n18M/hcHprANUXy0Y8nt7yOLaA8FHirHH+OPp4vTSAyiZpGmk6nM74cxrrWQOgS1KMWHjKyb3barrfGx9jGo+n8/l8aqw4CxwW7D8lc7gOdLNxdCd5ejth1VMrrS/HSRip4vmzpBD2uUDXpPHKQLIgtRCWt7ex7qBMn5+Hw0XC7ESLkaUGhHD1p5eXXpA3ZeWNnDG+HHxMkpA3xZQremhpOHqtmZcys7klS9XBwwqMH4TAQNnx+wkofDoNp1N/9kzsCRmOySFf9ryBvuDD4XMSD0gM5Ird2xNwouMwnIYBWpzUsoTB7lltRKbpcviEgzKHOKOK57CIyoM4sGSNQaJA6hZS/4h440EfM0bdMiQggErIxa4njn3cA+ETJHDIAUaVJthDbcyeOprKnPVqQV5DchYIXgwQr872QMzrmg9BUmSryyc0B07QY1xMPJM7hEI0ZoWgEDUK3a2ZSjM5D0S5VLyw3DDiGRn0uIWp68EMOa2MfTloeoj4IxDu9T3CDKRteocNGx/ijDkQVch+F9iz0FZllPCxB45bPz6ffWpskC4pvUfhR2DaRP8rT80ROw6BkNtaKEsrgvcX5eYkdDyOcBKGaBwPpyHzhlcaicZU2oATqY9XIhUl1NKTB0ZGHmlysXUktvLex4iPvsPIZ7iGGEOQkT7BW/Q2NW0ijJz2QvYWNeXmg+6TAu1qmmNWQtU5mcKxZFPZcXdytaRVCy03MUQuJU5F8PAbHWHX+mLMSMxmgH5k6Q6ak8O7kd7kq4S3SGdR0OhHNra4T+64aZFPlnn+mxl6G7p7oM+R/3k193SVcZqeZGxreauZRJ79u9P1OLt56CWC+i3CletFxKR2NNToQFunRvEXlq7WVyArJxwyR0RuzAnbBuJ/fcVZDKFiqIDnRm+5KSdDoEeEGw4j0twChmSQwoQHxGRuAidkjauEF+I4HKGzzSWjcyLtZ+QpaoosPB+WHIjctnE495qB/bdA1FbfQb+CC2TUGjDnyjS4tKYR+wjtkup5vVw7AvQQe6kx52G10SObvJzpt0WkWKLGwcENc4dHr0BQLCdYFWiZ1w+/kVvsla+tM7ZXL2QMKox0WJbQOGPbmAboV48nr9N+aLkoLoLQRBgiztCF0ACmcqfwb4ze9xrAImGQRDcspxuJVWC5IwxuV8Ss2uqxI/PiCkb+CGAIO427A07c4/CQfVBI2UuXpOnhV98HfwRx/vrqa4d2uMVd33clNVA12PU6EH5hB7viLYj7C+QNyNPoV8Gi9MworSCtmHTdChSvwWWpe+giSal4CLFNWs0bZ6hrfvFQNWIXq8ARIeOgZZs8d9XqQGRywjnzeqsPqjXgiJbjcrju50hmjSBDo9GcdF1WsH2pXIG/8nWQ1uXnS19rCxfdJsvyrbulXI/E7De9YVrtvFSoCcQOLltZ+xWytofOAFDXVMOS+4aHPAPYLVcPW8Axr9JWjUIO0Vg9ZovNvjlhi5DfTOtAugmMA/NBowb0096Wyn6QXfbqcFsykya+ApmSSlWxyzVZtq/N2NCqYsfc4DdgFtk6EBI46yy3cqimjR9eccBY27rlGkVLE6ndlvn2jipf+fwE8QTElUjzOxgrS3a7jig8HYoBhOpviiVrSd0OGBsQVgtSKuV3VNe7Ji0P9Zwr2TNlJfiSvfMh0HEPzC5l7604vH5+AvqhNV93iiGX09wtdei+OV7veHcfH4FxPzPzw8w/A+PjS8N8TrKboZWxGv7HF5Lyzcz2x7+DbYx/AWjT5XA5aIEZAAAAAElFTkSuQmCC','Rooftop guards');
 for(const [i,id] of ['schoolSoldierRegular','schoolSoldierElite'].entries()){
  const c=document.createElement('canvas');c.width=c.height=72;
  const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(guards,i*40,0,40,72,16,0,40,72);
  groups[id]={frames:[c],seq:{idle:[0]},fps:{idle:1}};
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
 function draw(c,id,x,y,{act='idle',time=0,direction=1,size=112,attachment='feet'}={}){
  const a=groups[id],seq=a.seq[act]||a.seq.idle,index=seq[Math.floor(Math.max(0,time)*(a.fps[act]||a.fps.idle||5))%seq.length],im=a.frames[index];
  c.save();c.translate(x,y);c.scale(direction,1);c.imageSmoothingEnabled=false;const grip=attachment==='grip'?grips.get(im):null;
  c.drawImage(im,grip?-size*grip[0]/96:-size/2,grip?-size*grip[1]/96:-size*(a.anchor??anchor(im)),size,size);c.restore()
 }
 return {metadata:()=>({assets:Object.keys(groups),sequences:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.seq])),animationFPS:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.fps]))}),getFrames:id=>groups[id]?.frames||[],gripFor:(id,frame)=>grips.get(groups[id]?.frames[frame])||null,draw};
};
})(window);
