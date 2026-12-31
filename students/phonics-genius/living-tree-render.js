// A single opaque viewport canvas. Samsung/Android can drop independently
// composited image layers when resizing or switching windows. Draw the same
// small cached tiles onto the canvas that already works for the effects.
// The editable vectors stay in living-tree-tall.js; the embedded poster
// guarantees an initial scene even while individual tile requests are pending.
import {TEMPLE_W,TEMPLE_H,TEMPLE_POINTS,paintTemple} from './living-tree-tall.js?v=finaldoor2';
import * as portalArt from './awakened-portal.js?v=finaldoor2';
const {paintAwakenedPortal,paintPortalLabel}=portalArt;
import POSTER from './tree-cache/poster.js?v=1';
import {staticSceneContext,cachedSceneAlive,watchScene,releaseSceneCanvas} from './scenery-recovery.js?v=1';
const TILE=950,TH=590,BLEED=2;
const descriptors=[];
for(let row=0;row<2;row++)for(let col=0;col<2;col++){
 const x=Math.max(0,col*TILE-BLEED),y=Math.max(0,row*TH-BLEED),right=Math.min(TEMPLE_W,(col+1)*TILE+BLEED),bottom=Math.min(TEMPLE_H,(row+1)*TH+BLEED);
 descriptors.push({x,y,w:right-x,h:bottom-y,src:'./tree-cache/tree-'+col+'-'+row+'.webp?v=2'})
}
const R=n=>{const v=Math.sin(n*72.61+3.74)*47849.234;return v-Math.floor(v)};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const radx=[69,76,86,79,65,47,48],rady=[73,75,83,76,67,48,48];
const colors=['#8be6cf','#f4be91','#ea99bd','#8ddce5','#efc28f','#efc999','#a1e7b7'];
const glyphs=['ABC','a e i o u','a–e · ee · oa','sh · bl · str','igh · ar · ow','',''];
function glow(col){const c=document.createElement('canvas');c.width=c.height=36;const g=c.getContext('2d');if(!g)return c;const grad=g.createRadialGradient(18,18,0,18,18,18);grad.addColorStop(0,col);grad.addColorStop(.2,col+'80');grad.addColorStop(1,col+'00');g.fillStyle=grad;g.fillRect(0,0,36,36);return c}
export function mountCachedTree(view,anchor,{reduced=false,progress=[]}={}){
 const canvas=document.createElement('canvas');canvas.className='tree-ambient-canvas tree-cached-scene';canvas.setAttribute('aria-hidden','true');
 // Critical positioning is inline so a stale stylesheet cannot hide the tree.
 canvas.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none;opacity:1;visibility:visible;';
 canvas.dataset.ready='loading';view.insertBefore(canvas,anchor);
 const ctx=canvas.getContext('2d',{alpha:false});
 // Keep one visible surface. Cache only stationary views and check for eviction.
 let still=null,stillKey='',cacheFailed=false;
 function dropStill(){if(still)releaseSceneCanvas(still);still=null;stillKey=''}
 let signalReady;
 const firstPaint=new Promise(resolve=>{signalReady=resolve});
 // A temporary world-space texture is used only for the opening zoom.
 // The visible foreground remains the same opaque viewport canvas throughout.
 let introTexture=null,introDisabled=false,introAssetState='',introViewKey='',introFrames=0,introBuilds=0,introTotalMS=0,introWorstMS=0,introRafWorstMS=0,introLastT=0,introLastMovingT=null,introStartT=0,introFade=null;
 const constrained=(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<=3;
 const phone=matchMedia('(pointer:coarse)').matches||devicePixelRatio>1.7;
 const dpr=Math.min(devicePixelRatio||1,constrained?1:phone?1.15:1.3);
 const glowMint=glow('#a9f5da'),glowGold=glow('#ffd9a6');
 let nodes=[],poster=null,posterReady=false,fallback=false,blobURL=null,visible=true,disposed=false,dirty=true,oldCam='',lastPaint=-Infinity,openingIndex=null,openingStart=0,loaded=0,failed=0,svgFallback=false,loadTimer=0;
 const particles=Array.from({length:constrained?16:25},(_,i)=>({x:R(i*7+11)*TEMPLE_W,y:40+R(i*3+7)*(TEMPLE_H-85),size:5+R(i+21)*6,phase:R(i+12)*Math.PI*2,period:5+R(i+99)*6,warm:i%3===0}));
 const petals=Array.from({length:constrained?7:12},(_,i)=>({x:40+R(i*17+3)*(TEMPLE_W-80),y:35+R(i*11+5)*880,dx:(R(i+33)-.38)*120,dy:95+R(i+8)*205,phase:R(i+70),period:8+R(i+51)*9,col:['#f3b58c','#e99eb0','#c8dac1','#91d5bc'][i%4]}));
 function setReady(){canvas.dataset.ready=loaded===descriptors.length?'tiles':posterReady?(fallback?'vector-image':'poster'):loaded?'partial':'loading';dirty=true}
 function vectorFallback(){
  if(disposed||fallback||posterReady||loaded===descriptors.length)return;fallback=true;
  const vector='<svg xmlns="http://www.w3.org/2000/svg" width="'+TEMPLE_W+'" height="'+TEMPLE_H+'" viewBox="0 0 '+TEMPLE_W+' '+TEMPLE_H+'">'+paintTemple({bake:true})+'</svg>';
  try{blobURL=URL.createObjectURL(new Blob([vector],{type:'image/svg+xml'}));poster.src=blobURL}catch{poster.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(vector)}
 }
 function useStaticSVG(){
  if(svgFallback||disposed)return;svgFallback=true;signalReady();canvas.style.display='none';canvas.dataset.ready='svg-fallback';
  anchor.hidden=false;anchor.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;';
  anchor.setAttribute('preserveAspectRatio','none');anchor.innerHTML=paintTemple({bake:true})
 }
 // Decode away from the animation's draw call, especially for cold WebP loads.
 function afterDecode(img,ready){if(typeof img.decode==='function')img.decode().then(ready,ready);else ready()}
 poster=new Image();poster.decoding='async';poster.onload=()=>afterDecode(poster,()=>{if(disposed)return;posterReady=poster.naturalWidth>0;setReady();if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}});
 poster.onerror=()=>{if(disposed)return;if(!fallback)vectorFallback();else if(loaded===0)useStaticSVG()};poster.src=POSTER;
 for(const d of descriptors){const img=new Image();img.decoding='async';const n={...d,img,ok:false};nodes.push(n);img.onload=()=>afterDecode(img,()=>{if(disposed)return;n.ok=img.naturalWidth>0;if(n.ok)loaded++;setReady()});img.onerror=()=>{if(disposed)return;failed++;if(!posterReady&&failed===descriptors.length)vectorFallback()};img.src=d.src}
 loadTimer=setTimeout(()=>{if(!posterReady&&loaded!==descriptors.length){vectorFallback();if(!posterReady&&loaded!==descriptors.length)setTimeout(()=>{if(!disposed&&!posterReady&&loaded!==descriptors.length)useStaticSVG()},3200)}},3200);
 if(!ctx)useStaticSVG();
 const guard=watchScene(canvas,ctx,()=>{dropStill();endIntro();dirty=true;oldCam='';lastPaint=-Infinity;introViewKey=''});
 function inView(x,y,w,h,vw,vh){return x+w>=-2&&y+h>=-2&&x<=vw+2&&y<=vh+2}
 function drawBackground(cameraX,cameraY,scale,vw,vh,bg=ctx){
  bg.setTransform(dpr,0,0,dpr,0,0);bg.globalAlpha=1;bg.globalCompositeOperation='source-over';bg.imageSmoothingEnabled=true;
  const grad=bg.createLinearGradient(0,0,0,vh);grad.addColorStop(0,'#655774');grad.addColorStop(.48,'#b78d91');grad.addColorStop(1,'#2d5466');bg.fillStyle=grad;bg.fillRect(0,0,vw,vh);
  // Embedded poster is always underneath partial tile loads: no blank quadrants.
  if(posterReady&&poster.naturalWidth&&loaded!==descriptors.length){bg.drawImage(poster,-cameraX*scale,-cameraY*scale,TEMPLE_W*scale,TEMPLE_H*scale)}
  let count=0;
  for(const n of nodes){const x=(n.x-cameraX)*scale,y=(n.y-cameraY)*scale,w=n.w*scale,h=n.h*scale;if(!n.ok||!n.img.naturalWidth||!inView(x,y,w,h,vw,vh))continue;bg.drawImage(n.img,x,y,w,h);count++}
  canvas.dataset.visibleTiles=String(count);
 }
 function drawDoor(i,t,cameraX,cameraY,scale,actor,opening){
  if(i<0)return;
  const p=TEMPLE_POINTS[i],rx=radx[i],ry=rady[i],x=(p.x-cameraX)*scale,y=(p.y-ry-6-cameraY)*scale,col=colors[i];ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  if(opening!==i){
   ctx.globalAlpha=.3;ctx.strokeStyle=col;ctx.lineWidth=2.2;ctx.beginPath();ctx.ellipse(0,0,rx*.99,ry*.99,0,0,Math.PI*2);ctx.stroke();ctx.restore();return;
  }
  const u=clamp((t-openingStart)/490,0,1),ease=u*u*(3-2*u);
  // The opaque interior covers the baked closed iris. Everything is clipped
  // inside the wooden ring so the surrounding branches never disappear.
  ctx.beginPath();ctx.ellipse(0,0,rx*.91,ry*.91,0,0,Math.PI*2);ctx.clip();
  let h=ctx.createRadialGradient(0,0,0,0,0,Math.max(rx,ry));h.addColorStop(0,u<.4?'#314d5d':col);h.addColorStop(.45,'#3b5968');h.addColorStop(1,'#203348');ctx.fillStyle=h;ctx.fillRect(-rx,-ry,rx*2,ry*2);
  const rr=(rx+ry)/2;
  for(let j=0;j<6;j++){ctx.save();ctx.rotate(j*Math.PI/3);ctx.translate(0,-rr*.92*ease);ctx.scale(1-.28*ease,1-.28*ease);ctx.globalAlpha=(1-u)*.86;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,1);ctx.quadraticCurveTo(-rr*.22,-rr*.19,-rr*.47,-rr*.76);ctx.quadraticCurveTo(0,-rr*1.03,rr*.47,-rr*.76);ctx.quadraticCurveTo(rr*.38,-rr*.19,0,1);ctx.fill();ctx.strokeStyle='#fff0c6';ctx.lineWidth=1.25;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-rr*.1,-rr*.39,0,-rr*.87);ctx.stroke();ctx.restore()}
  if(glyphs[i]&&u<.55)paintPortalLabel(ctx,glyphs[i],rx*.72,ry*.8,{alpha:Math.max(0,1-u*1.9),large:i===2||i===3||i===4});
  ctx.restore();
 }
 // Paint large, two-line pattern labels over the old pre-baked lettering.
 // The frame and wood stay exactly as they are, with no new raster tiles.
 function paintClosedLabel(i,rx,ry,g=ctx){
  g.save();g.beginPath();g.ellipse(0,0,rx*.76,ry*.76,0,0,Math.PI*2);g.clip();
  let tone=g.createRadialGradient(0,-ry*.12,1,0,0,Math.max(rx,ry)*.8);tone.addColorStop(0,i===2?'#74516f':'#3f647c');tone.addColorStop(.62,i===2?'#57445f':'#365569');tone.addColorStop(1,i===2?'#3d3a51':'#2d4159');g.fillStyle=tone;g.fillRect(-rx,-ry,rx*2,ry*2);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;g.strokeStyle=colors[i]+'28';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(Math.sin(a+.15)*rx*.36,-Math.cos(a+.15)*ry*.36,Math.sin(a)*rx*.77,-Math.cos(a)*ry*.77);g.stroke()}
  paintPortalLabel(g,glyphs[i],rx*.72,ry*.76,{large:true});g.restore()
 }
 // The old raster tiles contain a dormant grey door. Replace only its iris,
 // retaining the optimized tree tiles and original carved wooden rim.
 function paintFinalDoor(g,rx,ry){
  g.save();g.beginPath();g.ellipse(0,0,rx*.93,ry*.93,0,0,Math.PI*2);g.clip();
  const gradient=g.createRadialGradient(0,-ry*.16,2,0,0,Math.max(rx,ry));gradient.addColorStop(0,'#ab846c');gradient.addColorStop(.68,'#78566a');gradient.addColorStop(1,'#59445c');g.fillStyle=gradient;g.fillRect(-rx,-ry,rx*2,ry*2);
  for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);let rr=(rx+ry)/2;g.fillStyle=j%2?'#c89b7e77':'#edbb8d66';g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(-rr*.22,-rr*.19,-rr*.47,-rr*.76);g.quadraticCurveTo(0,-rr*1.03,rr*.47,-rr*.76);g.quadraticCurveTo(rr*.38,-rr*.19,0,1);g.fill();g.strokeStyle='#f6d2a966';g.lineWidth=1.1;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(-rr*.1,-rr*.39,0,-rr*.87);g.stroke();g.restore()}
  g.strokeStyle='#e9b987';g.lineWidth=rx*.1;g.beginPath();g.ellipse(0,0,rx*.87,ry*.87,0,0,Math.PI*2);g.stroke();
  g.fillStyle='#48394e72';g.beginPath();g.ellipse(0,0,rx*.70,ry*.69,0,0,Math.PI*2);g.fill();
  paintPortalLabel(g,glyphs[4],rx*.74,ry*.78,{large:true});g.restore()
 }
 function drawProgress(cameraX,cameraY,scale,vw,vh,t,g=ctx,layer='all'){
  const ids=['alphabet','short','long','clusters','more'];
  for(let i=0;i<5;i++){const d=progress[i]||{done:0,total:0};const p=TEMPLE_POINTS[i],rx=radx[i],ry=rady[i],x=(p.x-cameraX)*scale,y=(p.y-ry-6-cameraY)*scale;if(x< -160||x>vw+160||y< -160||y>vh+160)continue;
   g.save();g.translate(x,y);g.scale(scale,scale);
   if(layer==='light'){
    if(d.done>0&&d.done===d.total)portalArt.paintPortalRadiance?.(g,ids[i],0,0,rx*.99,ry*.99,t,reduced);
    g.restore();continue
   }
   if(d.done>0&&d.done===d.total){paintAwakenedPortal(g,ids[i],glyphs[i],rx*.89,ry*.89);if(layer==='all')portalArt.paintPortalRadiance?.(g,ids[i],0,0,rx*.99,ry*.99,t,reduced)}
   else if(i===4&&d.total>0)paintFinalDoor(g,rx,ry);
   else if(i===2||i===3)paintClosedLabel(i,rx,ry,g);
   for(let j=0;j<d.done;j++){let a=Math.PI+(j+.55)/d.total*Math.PI,xx=Math.cos(a)*(rx+16),yy=Math.sin(a)*(ry+15);g.save();g.translate(xx,yy);for(let k=0;k<5;k++){g.rotate(Math.PI*2/5);g.fillStyle=['#f3b0c3','#f3c995','#b2dec1'][j%3];g.beginPath();g.ellipse(0,-5,4.6,6.8,0,0,Math.PI*2);g.fill()}g.fillStyle='#ffedbd';g.beginPath();g.arc(0,0,3,0,Math.PI*2);g.fill();g.restore()}
   g.restore()
  }
 }
 function drawAmbient(t,cameraX,cameraY,scale,vw,vh){
  if(reduced)return;
  for(const p of particles){const phase=t/1000/p.period*2*Math.PI+p.phase,x=(p.x+Math.sin(phase)*19-cameraX)*scale,y=(p.y+Math.cos(phase)*24-cameraY)*scale,r=clamp(p.size*scale,2.5,12);if(x< -r||y< -r||x>vw+r||y>vh+r)continue;ctx.globalAlpha=.3+.37*(Math.sin(phase)+1)/2;ctx.drawImage(p.warm?glowGold:glowMint,x-r,y-r,r*2,r*2);ctx.globalAlpha=.76;ctx.fillStyle=p.warm?'#ffe1b3':'#c8f6e1';ctx.beginPath();ctx.arc(x,y,Math.max(.65,r*.18),0,Math.PI*2);ctx.fill()}
  for(const p of petals){const u=(t/1000/p.period+p.phase)%1,x=(p.x+p.dx*u+Math.sin(u*6.28)*13-cameraX)*scale,y=(p.y+p.dy*u-cameraY)*scale,sz=clamp(scale*4.5,2,7);if(x< -8||y< -8||x>vw+8||y>vh+8)continue;ctx.globalAlpha=.8*Math.min(1,u*10,(1-u)*5);ctx.fillStyle=p.col;ctx.save();ctx.translate(x,y);ctx.rotate(u*5.6);ctx.beginPath();ctx.moveTo(-sz,0);ctx.quadraticCurveTo(0,-sz*.9,sz,0);ctx.quadraticCurveTo(sz*.2,sz*.9,-sz,0);ctx.fill();ctx.restore()}ctx.globalAlpha=1;
 }
 function hasIntroArt(){return posterReady||loaded===descriptors.length||svgFallback}
 function readyForIntro(){return !!introTexture||svgFallback||introDisabled}
 function makeIntroTexture(t){
  if(!introTexture){introTexture=document.createElement('canvas');introTexture.width=TEMPLE_W;introTexture.height=TEMPLE_H}
  const g=staticSceneContext(introTexture);if(!g){introTexture.width=introTexture.height=1;introTexture=null;introDisabled=true;return false}
  g.setTransform(1,0,0,1,0,0);const gradient=g.createLinearGradient(0,0,0,TEMPLE_H);gradient.addColorStop(0,'#655774');gradient.addColorStop(.48,'#b78d91');gradient.addColorStop(1,'#2d5466');g.fillStyle=gradient;g.fillRect(0,0,TEMPLE_W,TEMPLE_H);
  if(posterReady&&poster.naturalWidth&&loaded!==descriptors.length)g.drawImage(poster,0,0,TEMPLE_W,TEMPLE_H);
  for(const n of nodes)if(n.ok&&n.img.naturalWidth)g.drawImage(n.img,n.x,n.y,n.w,n.h);
  // Labels, petals of unlocked doors and seam lights stay part of this
  // texture during the short cinematic, not re-painted every camera frame.
  drawProgress(0,0,1,TEMPLE_W,TEMPLE_H,t,g);
  introBuilds++;introViewKey='';introAssetState=String(loaded)+':'+posterReady;return true
 }
 function endIntro(){
  if(!introTexture)return;
  introTexture.width=introTexture.height=1;introTexture=null;introAssetState='';introViewKey='';introFade=null;
  // Final frame goes back to the regular sharp tile renderer; release the
  // temporary 8.6MiB texture instead of retaining another world buffer.
  dirty=true;oldCam='';lastPaint=-Infinity;canvas.dataset.zoomMode='settled';
  canvas.dataset.zoomFrames=String(introFrames);canvas.dataset.zoomBuilds=String(introBuilds);
  canvas.dataset.zoomDrawMeanMs=(introTotalMS/Math.max(1,introFrames)).toFixed(2);
  canvas.dataset.zoomDrawWorstMs=introWorstMS.toFixed(2);canvas.dataset.zoomFrameWorstMs=introRafWorstMS.toFixed(2);
  canvas.dataset.zoomElapsedMs=Math.round(introLastT-introStartT).toString();
 }
 function renderIntro({cameraX,cameraY,scale,vw,vh,t,introHold}){
  if(!hasIntroArt()||svgFallback||introDisabled)return false;
  const began=performance.now();
  if(!introTexture){introFrames=introBuilds=introTotalMS=introWorstMS=introRafWorstMS=0;introStartT=t;introLastT=t;introLastMovingT=null;if(!makeIntroTexture(t))return false}
  if(!cachedSceneAlive(introTexture,t)){endIntro();introDisabled=true;return false}
  // The one establishing frame stays stable. Later decoded tiles go into the
  // final renderer, not a second large raster build while the camera is moving.
  const viewKey=[cameraX,cameraY,scale,vw,vh].map(v=>v.toFixed(4)).join(':');if(viewKey===introViewKey)return true;introViewKey=viewKey;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  const sx=Math.max(0,cameraX),sy=Math.max(0,cameraY),ex=Math.min(TEMPLE_W,cameraX+vw/scale),ey=Math.min(TEMPLE_H,cameraY+vh/scale);
  // Letterboxed establishing shots may expose the sky beyond the world.
  // Reuse its gradient; as soon as the crop fills the viewport, one blit
  // covers every pixel without a preceding clear or buffer copy.
  if(cameraX<0||cameraY<0||cameraX+vw/scale>TEMPLE_W+.001||cameraY+vh/scale>TEMPLE_H+.001){
   if(!introFade||introFade.h!==vh){const gradient=ctx.createLinearGradient(0,0,0,vh);gradient.addColorStop(0,'#655774');gradient.addColorStop(.48,'#b78d91');gradient.addColorStop(1,'#2d5466');introFade={h:vh,gradient}}
   ctx.fillStyle=introFade.gradient;ctx.fillRect(0,0,vw,vh)
  }
  if(ex>sx&&ey>sy)ctx.drawImage(introTexture,sx,sy,ex-sx,ey-sy,(sx-cameraX)*scale,(sy-cameraY)*scale,(ex-sx)*scale,(ey-sy)*scale);
  const elapsed=performance.now()-began;introFrames++;introTotalMS+=elapsed;introWorstMS=Math.max(introWorstMS,elapsed);if(!introHold){if(introLastMovingT!==null)introRafWorstMS=Math.max(introRafWorstMS,t-introLastMovingT);introLastMovingT=t}introLastT=t;if(canvas.dataset.zoomMode!=='single-blit')canvas.dataset.zoomMode='single-blit';return true
 }
 function render(args){
  if(disposed||!visible)return;const {cameraX,cameraY,scale,vw,vh,actor,opening,t,paused=false,intro=false}=args;
  if(svgFallback){const vb=[cameraX,cameraY,vw/scale,vh/scale].map(n=>Math.round(n*10)/10).join(' ');if(anchor.getAttribute('viewBox')!==vb)anchor.setAttribute('viewBox',vb);return}
  const ww=Math.max(1,Math.round(vw*dpr)),hh=Math.max(1,Math.round(vh*dpr));if(canvas.width!==ww||canvas.height!==hh){dropStill();canvas.width=ww;canvas.height=hh;introFade=null;introViewKey='';dirty=true}
  if(!guard.check(t))return;
  if(intro&&opening==null){
   if(!hasIntroArt())return;
   if(renderIntro(args)){guard.painted(t);signalReady();return}
  }
  endIntro();
  const cam=[cameraX.toFixed(2),cameraY.toFixed(2),scale.toFixed(5),vw,vh].join(':'),changed=dirty||cam!==oldCam;
  if(openingIndex!==opening){openingIndex=opening;openingStart=t;lastPaint=-Infinity}
  const animate=opening!=null||(!paused&&!reduced);
  if(!changed&&(!animate||t-lastPaint<1000/(constrained?20:30)-1))return;
  lastPaint=t;
  // Moving frames draw directly. Build at rest, after releasing the zoom texture.
  if(changed)stillKey='';
  const stationary=!changed&&!paused&&opening==null&&!cacheFailed&&ww*hh<=(constrained?1100000:3200000);
  if(stationary&&!still){
   still=document.createElement('canvas');still.width=ww;still.height=hh;
   if(!still.getContext('2d',{alpha:false})){dropStill();cacheFailed=true}
  }
  if(stationary&&still&&!stillKey){
   const g=still.getContext('2d');
   drawBackground(cameraX,cameraY,scale,vw,vh,g);
   drawProgress(cameraX,cameraY,scale,vw,vh,t,g,'static');
   stillKey=cam;
  }
  if(stillKey===cam&&!cachedSceneAlive(still,t)){dropStill();cacheFailed=true}
  const cached=stillKey===cam;
  if(cached){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(still,0,0)}
  else drawBackground(cameraX,cameraY,scale,vw,vh);
  oldCam=cam;dirty=false;
  ctx.setTransform(dpr,0,0,dpr,0,0);let near=-1,best=155;if(actor)for(let i=0;i<TEMPLE_POINTS.length;i++){const p=TEMPLE_POINTS[i],distance=Math.hypot(p.x-actor.x,p.y-actor.y);if(distance<best){best=distance;near=i}}
  const gate=opening!=null?opening:near;canvas.dataset.activeDoor=opening==null?'':String(opening);drawProgress(cameraX,cameraY,scale,vw,vh,t,ctx,cached?'light':'all');if(gate>=0)drawDoor(gate,t,cameraX,cameraY,scale,actor,opening);if(!paused)drawAmbient(t,cameraX,cameraY,scale,vw,vh);guard.painted(t);if(hasIntroArt())signalReady();
 }
 function show(on){if(disposed||visible===on)return;if(!on){signalReady();dropStill();endIntro();releaseSceneCanvas(canvas)}visible=on;canvas.hidden=!on;canvas.style.display=on&&!svgFallback?'block':'none';if(svgFallback){anchor.hidden=!on;anchor.style.display=on?'block':'none'}if(on){guard.reset();dirty=true;oldCam='';lastPaint=-Infinity;openingIndex=null;}}
 function dispose(){signalReady();dropStill();endIntro();disposed=true;clearTimeout(loadTimer);poster.onload=poster.onerror=null;for(const n of nodes)n.img.onload=n.img.onerror=null;if(blobURL)URL.revokeObjectURL(blobURL);guard.dispose();releaseSceneCanvas(canvas);canvas.remove();nodes=[];poster=null}
 return {render,show,dispose,readyForIntro,firstPaint}
}
