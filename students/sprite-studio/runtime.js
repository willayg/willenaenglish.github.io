// Sprite Studio: read-only runtime, independent of games and authoring tools.
export const endpoint='/api/sprite-studio';
const cache=new Map();
export async function bindings(keys,{timeout=3500}={}){
 const unique=[...new Set(keys)];if(!unique.length)return {};
 const r=await fetch(endpoint+'?bindings='+encodeURIComponent(unique.join(',')),{cache:'no-store',signal:AbortSignal.timeout(timeout)});
 if(!r.ok)throw Error('Sprite Studio unavailable');
 const data=await r.json();return Object.fromEntries((data.bindings||[]).map(v=>[v.binding,v.row]));
}
export async function revision(id){
 if(!cache.has(id))cache.set(id,(async()=>{const r=await fetch(endpoint+'?id='+encodeURIComponent(id));if(!r.ok)throw Error('Revision unavailable');return (await r.json()).row})().catch(e=>{cache.delete(id);throw e}));
 return cache.get(id);
}
export async function decode(row){
 if(!row||!Array.isArray(row.sequence)||!row.sequence.length||!row.frame_count||row.frame_count>64)throw Error('Invalid revision');
 const w=row.frame_width,h=row.frame_height,c=row.columns;
 if(!Number.isInteger(w)||!Number.isInteger(h)||!Number.isInteger(c)||w<8||h<8||w>512||h>512||c<1||c>16||row.sequence.some(i=>!Number.isInteger(i)||i<0||i>=row.frame_count)||Number(row.fps)<1||Number(row.fps)>60)throw Error('Invalid atlas metadata');
 const image=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('Atlas decode failed'));a.src=row.sheet});
 if(image.width!==c*w||image.height!==Math.ceil(row.frame_count/c)*h)throw Error('Atlas geometry mismatch');
 const frames=Array.from({length:row.frame_count},(_,i)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(image,i%c*w,Math.floor(i/c)*h,w,h,0,0,w,h);return cv});
 return {row,frames,sequence:row.sequence.slice(),fps:Number(row.fps),loop:row.loop,anchor:{x:row.anchor_x,y:row.anchor_y}};
}
export async function resolve(binding,options){const rows=await bindings([binding],options);return rows[binding]?decode(rows[binding]):null}
export function frameAt(animation,seconds){
 const {sequence,fps,frames,loop}=animation,n=sequence.length;
 const step=Math.max(0,Math.floor(seconds*fps));return frames[sequence[loop?step%n:Math.min(n-1,step)]];
}
export function draw(ctx,animation,seconds,x,y,scale=1,face=1){
 const frame=frameAt(animation,seconds);ctx.save();ctx.translate(x,y);ctx.scale(face<0?-scale:scale,scale);ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,-animation.anchor.x,-animation.anchor.y);ctx.restore();
}
// Compatibility adapter: add exact published frames only to explicitly mapped review actions.
export async function applyExamReview(mission,groups){
 const map={};for(const [asset,group] of Object.entries(groups))for(const name of Object.keys(group.seq))map['exam-trap:'+mission+':'+asset+':'+name]={asset,name};
 const rows=await bindings(Object.keys(map));
 for(const [binding,row] of Object.entries(rows)){
  if(!row)continue;try{
   const target=map[binding],group=groups[target.asset];if(row.frame_width!==96||row.frame_height!==96||Number(row.fps)>30)throw Error('Exam review requires 96px frames and 1–30 fps');
   const clip=await decode(row),start=group.frames.length;
   // Existing renderer calculates the foot contact for each canvas. Horizontal pivot stays at cell center.
   if(row.anchor_x!==48)throw Error('Exam review requires center pivot 48');
   group.frames.push(...clip.frames);group.seq[target.name]=clip.sequence.map(i=>start+i);group.fps[target.name]=clip.fps;
  }catch(e){console.warn('Sprite Studio kept shipped animation',binding,e)}
 }
}
