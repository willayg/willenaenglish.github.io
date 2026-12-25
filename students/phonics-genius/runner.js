// Phonics branch of the Worlds Beyond spelling runner. Keep the shared
// Sprite Studio decoder, published clips, arc and platform art. The learning
// engine now owns all input, timing, sound prompts and progress for both scenes.
function visibleBounds(frame) {
  const { width:w,height:h }=frame, data=frame.getContext('2d').getImageData(0,0,w,h).data;
  let l=w,r=0,t=h,b=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>100){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}
  return r>=l&&b>=t?{l,r,t,b}:{l:0,r:w-1,t:0,b:h-1};
}
async function loadBunny(signal){
  const runtime=await import('/students/sprite-studio/runtime.js');
  const res=await fetch('/api/sprite-studio?character_id=bunny-fox&variant=side-view',{signal});
  if(!res.ok)throw new Error('Sprite Studio unavailable');
  const body=await res.json(), clips={};
  if(!Array.isArray(body.rows))throw new Error('No Bunny Fox sprites');
  const names=['idle','run','jump'];
  await Promise.allSettled(names.map(async name=>{
    const row=body.rows.filter(x=>x.animation===name&&x.status==='published').sort((a,b)=>Number(b.id)-Number(a.id))[0];
    if(!row||signal.aborted)return;
    const clip=await runtime.decode(Array.isArray(row.sequence)&&row.sheet?row:await runtime.revision(row.id));
    const boxes=clip.frames.map(visibleBounds);
    const extent=Math.max(...boxes.map(b=>b.b-b.t+1));
    clips[name]={...clip,extent,boxes};
  }));
  if(signal.aborted||!clips.idle)throw new Error('Bunny Fox idle not loaded');
  return {clips,frameAt:runtime.frameAt};
}

// Load once for the whole journey, not a set of atlases per sound.
let shared;
export function warmBunny(){
 if(!shared)shared=loadBunny(AbortSignal.timeout?.(15000)||new AbortController().signal)
   .catch(()=>{shared=null;return null});
 return shared;
}
export function mountRunner(actor,avatar){
 let sprites,lastFrame,disposed=false,custom=false;
 actor.innerHTML='<canvas hidden width="320" height="320"></canvas><img src="./bunny-fox.png" alt=""><div hidden>'+avatar+'</div>';
 const [canvas,still,me]=actor.children;
 const g=canvas.getContext('2d');
 function sync(){
  me.hidden=!custom;
  still.hidden=custom||!!sprites;
  canvas.hidden=custom||!sprites;
 }
 warmBunny().then(s=>{if(!disposed&&g){sprites=s;sync()}});
 return {
  toggle(){custom=!custom;sync();return custom},
  close(){disposed=true},
  frame(pose,time,progress){
   if(custom||!sprites)return;
   const clip=sprites.clips[pose]||sprites.clips.idle;
   const frame=progress==null?sprites.frameAt(clip,time):clip.frames[clip.sequence[Math.min(clip.sequence.length-1,Math.max(0,Math.floor(progress*clip.sequence.length)))]];
   if(lastFrame===frame)return;
   lastFrame=frame;
   const b=clip.boxes[clip.frames.indexOf(frame)];
   const scale=270/clip.extent;
   g.clearRect(0,0,320,320);
   g.drawImage(frame,160-(b.l+b.r)*scale/2,309-b.b*scale,frame.width*scale,frame.height*scale);
  }
 };
}
// Gravity selected to reach the tapped orb exactly, with a soft landing
// even after rotation. Points use proportions of the current playfield.
export function jump(from,to,t){
 const apex=Math.min(from.y,to.y)-.12;
 const rise=Math.sqrt(from.y-apex),fall=Math.sqrt(to.y-apex);
 return {x:from.x+(to.x-from.x)*t,y:apex+((rise+fall)*t-rise)**2};
}
