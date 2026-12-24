// Keep the existing pose geometry. Cache a few small frames per visible cast
// member instead of keeping a 512px multi-pose sheet per character on tablets.
import {drawKingFrame} from '../mission/assets/turtle-king.js';
import {drawCrabFrame} from '../mission/assets/crab-pose.js';
import {drawOctopusFrame} from '../mission/assets/octopus-king-review.js';
import {drawGuardFrame} from '../mission/assets/royal-guard.js';
import {drawSharkFrame} from '../mission/assets/shark-pose-v9.js';
import {objectArt} from '../mission/assets/objects.js';
const cast={king:drawKingFrame,crab:drawCrabFrame,guard:drawGuardFrame,octopus:drawOctopusFrame,pirate:drawSharkFrame};
const icons={
 detect:'<circle cx="11" cy="11" r="8"/><circle cx="11" cy="11" r="4"/><path d="m17 17 5 5M11 11l7-7"/>',
 book:'<path d="M12 6Q8 2 2 4v15q6-2 10 1 4-3 10-1V4Q16 2 12 6v14M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
 boost:'<path d="M4 13a4 4 0 1 1 4 5h-2m6-10a3 3 0 1 1 3 3h-4m4 4h7m-9 4h5M2 6h3"/>',
};
export function icon(id){return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[id]+'</svg>'}
const frames=new Map(),images=new Map();
export const circle=(g,x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
export function picture(g,id,x,y,w,t=0,mode='idle'){
 if(!id)return;
 if(cast[id]){
  const i=Math.floor(t*8)%10,k=id+mode+i;
  if(!frames.has(k)){
   const c=document.createElement('canvas');c.width=c.height=id==='king'?245:150;
   cast[id](c.getContext('2d'),c.width,mode,i,10);
   frames.set(k,c);
  }
  g.drawImage(frames.get(k),x-w/2,y-w/2,w,w);return;
 }
 if(id==='pearl'){
  const grad=g.createRadialGradient(x-w*.1,y-w*.12,0,x,y,w*.4);
  grad.addColorStop(0,'white');grad.addColorStop(.35,'#ffefbc');grad.addColorStop(.8,'#eeab92');grad.addColorStop(1,'#a86899');
  circle(g,x,y,w*.39,grad);circle(g,x-w*.13,y-w*.16,w*.08,'white');return;
 }
 if(!images.has(id)){
  const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(objectArt(id));images.set(id,img);
 }
 const a=images.get(id);if(a.naturalWidth)g.drawImage(a,x-w/2,y-w/2,w,w);
}
export function label(g,text,x,y,active){
 g.save();g.font='bold 13px system-ui';g.textAlign='center';g.textBaseline='middle';
 const w=g.measureText(text).width+22;
 g.lineWidth=24;g.lineCap='round';g.strokeStyle=active?'#ffdd91':'#0c283ee8';
 g.beginPath();g.moveTo(x-w/2+12,y);g.lineTo(x+w/2-12,y);g.stroke();
 g.fillStyle=active?'#192e37':'#e6f7ed';g.fillText(text,x,y);g.restore();
}
