// Mobile-friendly rendering of the editable Living Tree. The four tiles are
// a deterministic 1.5x bake of living-tree-tall.js, with a 2-world-pixel bleed.
// Only one small SVG iris and one capped-DPR particle canvas can animate.
import {TEMPLE_W,TEMPLE_H,TEMPLE_POINTS,paintTemple,doorOverlayGeometry} from './living-tree-tall.js?v=2';
const TILE=950,TH=590,BLEED=2;
const tiles=[];
for(let row=0;row<2;row++)for(let col=0;col<2;col++){
 const x=Math.max(0,col*TILE-BLEED),y=Math.max(0,row*TH-BLEED),right=Math.min(TEMPLE_W,(col+1)*TILE+BLEED),bottom=Math.min(TEMPLE_H,(row+1)*TH+BLEED);
 tiles.push({x,y,w:right-x,h:bottom-y,src:'./tree-cache/tree-'+col+'-'+row+'.webp?v=1'})
}
const R=n=>{const v=Math.sin(n*72.61+3.74)*47849.234;return v-Math.floor(v)};
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
const ns='http://www.w3.org/2000/svg';
function glow(col){const c=document.createElement('canvas');c.width=c.height=36;const g=c.getContext('2d');if(!g)return c;const grad=g.createRadialGradient(18,18,0,18,18,18);grad.addColorStop(0,col);grad.addColorStop(.2,col+'80');grad.addColorStop(1,col+'00');g.fillStyle=grad;g.fillRect(0,0,36,36);return c}
export function mountCachedTree(view,anchor,{reduced=false}={}){
 const layer=document.createElement('div');layer.className='tree-cached-scene';layer.setAttribute('aria-hidden','true');layer.dataset.ready='loading';
 const canvas=document.createElement('canvas');canvas.className='tree-ambient-canvas';canvas.setAttribute('aria-hidden','true');
 view.insertBefore(layer,anchor);view.insertBefore(canvas,anchor);
 const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
 const glowMint=glow('#a9f5da'),glowGold=glow('#ffd9a6');
 const constrained=(navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||4)<=3;
 const spriteDpr=Math.min(devicePixelRatio||1,constrained?1:1.3);
 let nodes=[],loaded=0,fallback=false,visible=true,disposed=false,blobURL=null,overlay=null,overlayPart=null,gateIndex=-1,openingIndex=null,nearIndex=null,oldCam='',oldSize='',lastPaint=-Infinity,overlayBox=null,lastFrameArgs=null;
 const particles=Array.from({length:constrained?19:31},(_,i)=>({x:R(i*7+11)*TEMPLE_W,y:40+R(i*3+7)*(TEMPLE_H-85),size:5+R(i+21)*6,phase:R(i+12)*Math.PI*2,period:5+R(i+99)*6,warm:i%3===0}));
 const petals=Array.from({length:constrained?8:15},(_,i)=>({x:40+R(i*17+3)*(TEMPLE_W-80),y:35+R(i*11+5)*880,dx:(R(i+33)-.38)*120,dy:95+R(i+8)*205,phase:R(i+70),period:8+R(i+51)*9,col:['#f3b58c','#e99eb0','#c8dac1','#91d5bc'][i%4]}));
 function addImage(tile,done,failed){
  const img=document.createElement('img');img.alt='';img.className='tree-cache-tile';img.draggable=false;img.decoding='async';img.loading='eager';img.onload=done;img.onerror=failed;img.src=tile.src;layer.append(img);return {...tile,img,visible:true,last:''}
 }
 function staticFallback(){
  if(disposed||fallback)return;fallback=true;loaded=0;for(const t of nodes){t.img.onload=t.img.onerror=null;t.img.remove()}nodes=[];
  const vector='<svg xmlns="http://www.w3.org/2000/svg" width="'+TEMPLE_W+'" height="'+TEMPLE_H+'" viewBox="0 0 '+TEMPLE_W+' '+TEMPLE_H+'">'+paintTemple({bake:true})+'</svg>';
  blobURL=URL.createObjectURL(new Blob([vector],{type:'image/svg+xml'}));
  nodes.push(addImage({x:0,y:0,w:TEMPLE_W,h:TEMPLE_H,src:blobURL},()=>{if(disposed)return;layer.dataset.ready='fallback';if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null}},()=>{layer.dataset.ready='error'}));
  // New image uses the same camera, even if its decode finishes asynchronously.
  oldCam='';oldSize='';if(lastFrameArgs)render(lastFrameArgs);
 }
 for(const tile of tiles)nodes.push(addImage(tile,()=>{if(disposed||fallback)return;if(++loaded===tiles.length)layer.dataset.ready='tiles'},staticFallback));
 function updateCache(cameraX,cameraY,scale,vw,vh){
  const sig=[cameraX.toFixed(2),cameraY.toFixed(2),scale.toFixed(5),vw,vh].join(':');if(sig===oldCam)return;oldCam=sig;
  const sizeSig=scale.toFixed(5),resize=sizeSig!==oldSize;oldSize=sizeSig;let count=0;
  for(const n of nodes){
   const x=(n.x-cameraX)*scale,y=(n.y-cameraY)*scale,w=n.w*scale,h=n.h*scale,show=x+w>=-14&&y+h>=-14&&x<=vw+14&&y<=vh+14;
   if(resize||!n.img.style.width){n.img.style.width=w+'px';n.img.style.height=h+'px'}
   if(n.visible!==show){n.img.hidden=!show;n.visible=show}
   if(show){count++;const move='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';if(n.last!==move){n.img.style.transform=move;n.last=move}}
  }
  layer.dataset.visibleTiles=String(count);
 }
 function updateDoor(gate,cameraX,cameraY,scale,near,opening){
  if(gate!==gateIndex){
   gateIndex=gate;if(overlay){overlay.remove();overlay=null;overlayPart=null;overlayBox=null}
   if(gate>=0){overlayBox=doorOverlayGeometry(gate);if(overlayBox){overlay=document.createElementNS(ns,'svg');overlay.classList.add('tree-iris-overlay');overlay.setAttribute('aria-hidden','true');overlay.setAttribute('viewBox',[overlayBox.x,overlayBox.y,overlayBox.w,overlayBox.h].join(' '));overlay.setAttribute('preserveAspectRatio','none');overlay.innerHTML=overlayBox.markup;overlayPart=overlay.querySelector('[data-tree-door]');layer.append(overlay)}}
   nearIndex=null;openingIndex=null;
  }
  if(!overlay||!overlayBox)return;
  const t='translate3d('+((overlayBox.x-cameraX)*scale).toFixed(2)+'px,'+((overlayBox.y-cameraY)*scale).toFixed(2)+'px,0)';
  if(overlay.style.transform!==t)overlay.style.transform=t;
  const ww=(overlayBox.w*scale).toFixed(2)+'px',hh=(overlayBox.h*scale).toFixed(2)+'px';if(overlay.style.width!==ww)overlay.style.width=ww;if(overlay.style.height!==hh)overlay.style.height=hh;
  if(nearIndex!==near){nearIndex=near;overlayPart?.classList.toggle('tree-door-near',near)}
  if(openingIndex!==opening){openingIndex=opening;overlayPart?.classList.toggle('tree-door-opening',opening)}
 }
 function ambient(t,cameraX,cameraY,scale,vw,vh,paused){
  if(!ctx||reduced||paused){if(!canvas.hidden)canvas.hidden=true;return}
  if(canvas.hidden){canvas.hidden=false;lastPaint=-Infinity}
  // A separate, low-resolution, independently paced effect layer. No full-scene invalidation.
  const ww=Math.max(1,Math.round(vw*spriteDpr)),hh=Math.max(1,Math.round(vh*spriteDpr));
  if(canvas.width!==ww||canvas.height!==hh){canvas.width=ww;canvas.height=hh;lastPaint=-Infinity}
  if(t-lastPaint<(constrained?1000/20:1000/28))return;lastPaint=t;
  ctx.setTransform(spriteDpr,0,0,spriteDpr,0,0);ctx.clearRect(0,0,vw,vh);
  for(const p of particles){const phase=t/1000/p.period*2*Math.PI+p.phase,x=(p.x+Math.sin(phase)*19-cameraX)*scale,y=(p.y+Math.cos(phase)*24-cameraY)*scale,r=clamp(p.size*scale,2.5,12);if(x< -r||y< -r||x>vw+r||y>vh+r)continue;ctx.globalAlpha=.3+.37*(Math.sin(phase)+1)/2;ctx.drawImage(p.warm?glowGold:glowMint,x-r,y-r,r*2,r*2);ctx.globalAlpha=.76;ctx.fillStyle=p.warm?'#ffe1b3':'#c8f6e1';ctx.beginPath();ctx.arc(x,y,Math.max(.65,r*.18),0,Math.PI*2);ctx.fill()}
  for(const p of petals){const u=(t/1000/p.period+p.phase)%1,x=(p.x+p.dx*u+Math.sin(u*6.28)*13-cameraX)*scale,y=(p.y+p.dy*u-cameraY)*scale,sz=clamp(scale*4.5,2,7);if(x< -8||y< -8||x>vw+8||y>vh+8)continue;ctx.globalAlpha=.8*Math.min(1,u*10,(1-u)*5);ctx.fillStyle=p.col;ctx.save();ctx.translate(x,y);ctx.rotate(u*5.6);ctx.beginPath();ctx.moveTo(-sz,0);ctx.quadraticCurveTo(0,-sz*.9,sz,0);ctx.quadraticCurveTo(sz*.2,sz*.9,-sz,0);ctx.fill();ctx.restore()}
  ctx.globalAlpha=1;
  // A few understated ripples only when the deep pool is in the viewport.
  if(cameraY+vh/scale>1115){ctx.lineWidth=1;for(let i=0;i<8;i++){const x=(R(i+180)*TEMPLE_W-cameraX)*scale,y=(1120+R(i+185)*46-cameraY)*scale;if(x<0||x>vw||y<0||y>vh)continue;ctx.globalAlpha=.14+.07*Math.sin(t/750+i);ctx.strokeStyle='#92d5cb';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+20*scale,y);ctx.stroke()}}
  ctx.globalAlpha=1;
 }
 function render(args){if(disposed||!visible)return;lastFrameArgs=args;const {cameraX,cameraY,scale,vw,vh,actor,opening,t,paused=false}=args;updateCache(cameraX,cameraY,scale,vw,vh);
  let near=-1,best=155;if(!reduced&&actor)for(let i=0;i<TEMPLE_POINTS.length;i++){if(i===4)continue;const p=TEMPLE_POINTS[i],d=Math.hypot(p.x-actor.x,p.y-actor.y);if(d<best){best=d;near=i}}
  const gate=opening!=null&&opening!==4?opening:near;
  updateDoor(gate,cameraX,cameraY,scale,gate>=0&&gate===near,gate>=0&&opening===gate);ambient(t,cameraX,cameraY,scale,vw,vh,paused)
 }
 function show(on){if(disposed)return;if(visible===on)return;visible=on;layer.hidden=!on;canvas.hidden=!on;if(!on){lastFrameArgs=null;gateIndex=-1;if(overlay){overlay.remove();overlay=null;overlayBox=null;overlayPart=null}lastPaint=-Infinity}else oldCam=''}
 function dispose(){disposed=true;for(const t of nodes){t.img.onload=t.img.onerror=null;t.img.remove()}if(blobURL)URL.revokeObjectURL(blobURL);layer.remove();canvas.width=canvas.height=1;canvas.remove();nodes=[];overlay=null;lastFrameArgs=null}
 return {render,show,dispose}
}
