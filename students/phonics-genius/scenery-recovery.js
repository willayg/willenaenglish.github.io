// Shared 2D scenery recovery. Canvas bitmaps can disappear after an Android
// tab resumes or the GPU evicts a backing store while input and FX still work.
// Keep static paints on a CPU-backed surface; only the visible canvas animates.
export const staticSceneContext=(canvas,alpha=false)=>canvas.getContext('2d',{alpha,willReadFrequently:true});
export const releaseSceneCanvas=canvas=>{if(canvas)canvas.width=canvas.height=1};
const probes=new WeakMap();
function pixelsAlive(g){
 const c=g?.canvas;if(!c||c.width<2||c.height<2||g.isContextLost?.())return false;
 try{
  // All authored landscape backgrounds are opaque and non-black. Three widely
  // spaced samples distinguish a blank backing store from dark scenery.
  for(const [x,y] of [[.19,.18],[.49,.51],[.81,.79]]){
   const p=g.getImageData(Math.floor((c.width-1)*x),Math.floor((c.height-1)*y),1,1).data;
   if(p[3]>0&&Math.max(p[0],p[1],p[2])>9)return true;
  }
  return false;
 }catch{return !g.isContextLost?.()}
}
export function cachedSceneAlive(canvas,t=performance.now()){
 if(!canvas||canvas.width<2||canvas.height<2)return false;
 const g=canvas.getContext('2d');if(!g||g.isContextLost?.())return false;
 let probe=probes.get(canvas);if(!probe||t-probe.t>1800){probe={t,ok:pixelsAlive(g)};probes.set(canvas,probe)}
 return probe.ok;
}
export function watchScene(canvas,g,invalidate){
 let painted=false,next=0,disposed=false;
 function reset(reallocate=false){
  if(disposed)return;
  painted=false;next=0;
  if(reallocate&&!g?.isContextLost?.()&&canvas.width>1){canvas.width=canvas.width}
  invalidate();
 }
 const resumed=()=>{if(!document.hidden)reset(true)};
 const lost=()=>reset(false),restored=()=>reset(false);
 document.addEventListener('visibilitychange',resumed);window.addEventListener('pageshow',resumed);
 canvas.addEventListener('contextlost',lost);canvas.addEventListener('contextrestored',restored);
 return {
  check(t){if(disposed||!g||g.isContextLost?.())return false;if(painted&&t>=next){next=t+2000;if(!pixelsAlive(g))reset(true)}return true},
  painted(t){if(!painted){painted=true;next=t+1200}},
  reset,
  dispose(){disposed=true;document.removeEventListener('visibilitychange',resumed);window.removeEventListener('pageshow',resumed);canvas.removeEventListener('contextlost',lost);canvas.removeEventListener('contextrestored',restored)}
 };
}
