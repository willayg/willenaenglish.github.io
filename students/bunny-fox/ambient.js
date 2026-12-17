// World fauna: editable published Sprite Studio bindings. Decorative only.
import {bindings,revision,decode,frameAt} from '../sprite-studio/runtime.js';
import {worldAt} from './campaign.js?v=11-terrestrial';
const profiles={
 forest:{id:42,size:65,y:425,count:2,speed:10,ground:true},
 ruins:{id:43,size:77,y:290,count:2,speed:9},
 fungi:{id:44,size:86,y:405,count:2,speed:12,ground:true},
 forge:{id:45,size:79,y:282,count:2,speed:13},
 bones:{id:46,size:105,y:260,count:2,speed:19},
 isles:{id:47,size:140,y:218,count:2,speed:18},
 rings:{id:48,size:105,y:252,count:2,speed:15},
 jellies:{id:41,size:148,y:220,count:3,speed:8},
 ice:{id:49,size:98,y:285,count:2,speed:7}
};
const clips=new Map(),pending=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function request(motif){
 if(clips.has(motif)||pending.has(motif)||!profiles[motif])return;
 const p=profiles[motif],key='bunny-fox:fauna:'+motif;
 const task=(async()=>{
  let row;
  try{row=(await bindings([key],{timeout:8500}))[key]}catch{}
  if(!row)row=await revision(p.id);
  const clip=await decode(row);clips.set(motif,clip);
 })().catch(e=>{console.warn('World fauna unavailable',motif,e);clips.set(motif,null)}).finally(()=>pending.delete(motif));
 pending.set(motif,task);
}
export function preloadWorldCreatures(level){request(worldAt(level-1).motif);request(worldAt(level).motif)}
function drawFauna(g,view,w,z,clock,opacity,departure){
 const p=profiles[w.motif];if(!p||opacity<.035)return;
 request(w.motif);const clip=clips.get(w.motif);if(!clip)return;
 const screenY=view.height/640,ratio=Math.min(view.sx,screenY)/view.sx,ratioY=Math.min(view.sx,screenY)/screenY;
 for(let i=0;i<p.count;i++){
  const s=clock*.75+i*2.83,dir=i%2?-1:1;
  const x=p.ground?95+i*550+Math.sin(s*.55)*38:((i*303+110+clock*p.speed*dir)%1020+1020)%1020-110;
  let y=p.y+(p.ground?Math.abs(Math.sin(s*2))*-18:Math.sin(s*.73)*32+(i%2)*104);
  if(departure)y+=z*120;else y+=(1-opacity)*105;
  const size=p.size*(i===0?1:.72+(i%2)*.1),scale=size/Math.max(clip.row.frame_width,clip.row.frame_height);
  const f=frameAt(clip,clock+i*.41);g.save();g.globalAlpha=opacity*(i===0?.9:.65);
  g.translate(x,y);g.scale(scale*ratio*(p.ground?1:dir),scale*ratioY);g.imageSmoothingEnabled=true;
  g.drawImage(f,-clip.anchor.x,-clip.anchor.y);g.restore();
 }
}
export function drawWorldCreatures(g,view,level,z,clock){
 const space=clamp((z-.85)/1.8,0,1),arrival=clamp((z-3.2)/1.8,0,1);
 drawFauna(g,view,worldAt(level-1),z,clock,(1-space)*clamp((1.65-z)/.55,0,1),true);
 drawFauna(g,view,worldAt(level),z,clock,arrival,false);
}
