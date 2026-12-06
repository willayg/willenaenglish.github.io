import {createCrabPose} from './crab-pose.js?v=cast10';
import {createSharkPose} from './shark-pose-v9.js';
const N=144,S=512;
const images=new Map();
const ids=['octopus','king'];
images.set('messenger',createCrabPose());
images.set('pirate',createSharkPose());
// Rebuild solid-color regions as smooth closed paths. No enlarged source bitmap.
function trace(data,palette,idx){
 const edges=new Map(),W=N+1;
 const match=(x,y)=>x>=0&&y>=0&&x<N&&y<N&&data[y*N+x]===idx;
 function edge(a,b){let list=edges.get(a);if(!list){list=[];edges.set(a,list);}list.push(b);}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(match(x,y)){
 const a=y*W+x,b=a+1,c=a+W,d=c+1;
 if(!match(x,y-1))edge(a,b);if(!match(x+1,y))edge(b,d);if(!match(x,y+1))edge(d,c);if(!match(x-1,y))edge(c,a);
 }
 const p=new Path2D();
 function xy(k){return [k%W,Math.floor(k/W)];}
 function take(k){const l=edges.get(k);if(!l?.length)return null;const v=l.pop();if(!l.length)edges.delete(k);return v;}
 while(edges.size){const start=edges.keys().next().value;let cur=start,pts=[];for(let count=0;count<100000;count++){pts.push(xy(cur));const next=take(cur);if(next===null||next===start)break;cur=next;}
 if(pts.length<3)continue;
 // Remove collinear vertices; use short rounded quadratic joins to eliminate stair-step pixels.
 const q=pts.filter((v,i)=>{const a=pts[(i+pts.length-1)%pts.length],b=pts[(i+1)%pts.length];return (v[0]-a[0])*(b[1]-v[1])!==(v[1]-a[1])*(b[0]-v[0]);});
 if(q.length<3)continue;
 const prev=q[q.length-1],first=q[0];p.moveTo((prev[0]+first[0])/2,(prev[1]+first[1])/2);
 for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length];p.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);}p.closePath();
 }return p;
}
async function load(id){
 const im=new Image();im.src=new URL('./approved-cast/'+id+'.png',import.meta.url).href;await im.decode();
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,N,N);const rgba=g.getImageData(0,0,N,N).data,colors=new Map(),palette=[],data=new Int16Array(N*N);data.fill(-1);
 for(let i=0;i<data.length;i++){const j=i*4;if(rgba[j+3]<128)continue;const key=(rgba[j]<<16)|(rgba[j+1]<<8)|rgba[j+2];if(!colors.has(key)){colors.set(key,palette.length);palette.push('#'+key.toString(16).padStart(6,'0'));}data[i]=colors.get(key);}
 const out=document.createElement('canvas');out.width=out.height=S;const o=out.getContext('2d');o.scale(S/N,S/N);o.lineJoin='round';o.lineCap='round';
 // Paint the unified silhouette first, preventing pale seams between color regions.
 const silhouette=Int16Array.from(data,v=>v<0?-1:0);o.fillStyle='#202630';o.fill(trace(silhouette,[],0),'evenodd');
 const order=palette.map((v,i)=>i).sort((a,b)=>{const lum=v=>{const x=parseInt(v.slice(1),16);return ((x>>16)&255)*.299+((x>>8)&255)*.587+(x&255)*.114;};return lum(palette[b])-lum(palette[a]);});
 for(const idx of order){const p=trace(data,palette,idx);o.fillStyle=palette[idx];o.strokeStyle=palette[idx];o.lineWidth=.45;o.stroke(p);o.fill(p,'evenodd');}
 images.set(id,out);
}
await Promise.allSettled(ids.map(load));
export function getBasePose(id){return images.get(id);}
export function drawBasePose(g,id,size=512){const im=images.get(id);if(!im)return false;g.drawImage(im,0,0,size,size);return true;}
