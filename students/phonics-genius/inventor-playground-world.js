// Shared open-world sandbox terrain and fictional toy physics. No rewards or account state.
import {createForestScenery} from './forest-scenery.js?v=6';
import {drawForestLife} from './forest-life.js?v=2';
import {forestP,forestHeight} from './forest-layout.js?v=1';
const SCALE=.86, FLOOR=540,TILE_W=2300*SCALE;
const groves=[];let next=0;
for(let i=0;i<6;i++){
 const gap=[360,520,260,460,320,0][i];
 groves.push({x:next,end:next+TILE_W,flip:i%2===1,stage:[9,11,13,10,12,13][i],gap});next+=TILE_W+gap;
}
export const MAP_WIDTH=Math.round(next);
export const WATER=groves.slice(0,-1).filter((_,i)=>i%2===0||i===3).map(t=>({a:t.end+40,b:t.end+t.gap-40,y:FLOOR+36}));
export const playgroundTrack=[[-240,FLOOR],[0,FLOOR]];
for(const t of groves){
 playgroundTrack.push([t.end,FLOOR]);
 if(t.gap){const w=WATER.find(w=>w.a===t.end+40);
 if(w)playgroundTrack.push([w.a,FLOOR+36],[w.a+46,FLOOR+155],[w.b-46,FLOOR+155],[w.b,FLOOR+36],[t.end+t.gap,FLOOR]);
 else playgroundTrack.push([t.end+t.gap*.5,FLOOR-44],[t.end+t.gap,FLOOR]);}
}
playgroundTrack.push([MAP_WIDTH+240,FLOOR]);
const worldX=(t,x)=>t.x+(t.flip?2300-x:x)*SCALE;
const localX=(t,x)=>t.flip?2300-(x-t.x)/SCALE:(x-t.x)/SCALE;
const worldY=y=>FLOOR+(y-1000)*SCALE;
export const playPlatforms=groves.flatMap(t=>forestP.slice(1).map(p=>{
 const a=worldX(t,p.a),b=worldX(t,p.b),x=(a+b)/2;
 return {x,w:Math.abs(b-a),y:worldY(forestHeight(p,localX(t,x))),height:wx=>worldY(forestHeight(p,localX(t,wx))),kind:p.k};
}));
export const starter={b:8,w:6,s:5,p:5,h:2,m:2,f:5,l:5,v:2,a:2};
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function playGround(x){
 for(let i=1;i<playgroundTrack.length;i++){const [a,y]=playgroundTrack[i-1],[b,z]=playgroundTrack[i];if(x<=b)return y+(z-y)*clamp((x-a)/(b-a),0,1)}
 return playgroundTrack.at(-1)[1]
}
export function waterAt(x){return WATER.find(w=>x>=w.a&&x<=w.b)}
export function playWalk(x){const w=waterAt(x);return w?Math.min(playGround(x),w.y+5):playGround(x)}
// Reuse the original forest artwork with bounded raster cache.  No SVG DOM
// trees are created per frame; only visible strips and animated wildlife draw.
let scenery;const chunks=new Map(),CW=480,TOP=-360,BOTTOM=1280;
function strip(stage,index){
 const key=stage+':'+index;if(chunks.has(key)){const c=chunks.get(key);chunks.delete(key);chunks.set(key,c);return c}
 scenery??=createForestScenery(forestP,forestHeight);
 const c=document.createElement('canvas');c.width=CW;c.height=BOTTOM-TOP;const ctx=c.getContext('2d');
 ctx.translate(-index*CW,-TOP);
 for(let n=0;n<4;n++)scenery(ctx,n,index*CW,TOP,(index+1)*CW,BOTTOM,stage);
 chunks.set(key,c);if(chunks.size>16)chunks.delete(chunks.keys().next().value);return c;
}
export function paintPlayground(g,l,r,clock,api){
 const {poly,line,circle,rr,riverPlant}=api;
 const pts=[[l,playGround(l)],...playgroundTrack.filter(([x])=>x>l&&x<r),[r,playGround(r)]];
 const dirt=g.createLinearGradient(0,FLOOR-50,0,950);dirt.addColorStop(0,'#819c81');dirt.addColorStop(.25,'#476962');dirt.addColorStop(1,'#253b46');
 poly([...pts,[r,1100],[l,1100]],dirt);
 line(pts,'#a8c0a3',3);
 for(const t of groves){
  if(t.end<l||t.x>r)continue;
  const a=Math.max(0,Math.min(localX(t,l),localX(t,r))),b=Math.min(2300,Math.max(localX(t,l),localX(t,r)));
  g.save();g.beginPath();g.rect(t.x,-950,TILE_W,2100);g.clip();
  g.translate(t.flip?t.end:t.x,FLOOR-1000*SCALE);g.scale(t.flip?-SCALE:SCALE,SCALE);
  for(let i=Math.floor(a/CW);i<=Math.floor(b/CW);i++)g.drawImage(strip(t.stage,i),i*CW,TOP);
  const tr=g.getTransform(),sy=Math.abs(tr.d),viewTop=(-tr.f)/sy,viewBottom=(g.canvas.height-tr.f)/sy;
  drawForestLife(g,t.stage,clock*1000+t.x*3,a,viewTop,b-a,viewBottom-viewTop);
  g.restore();
 }
 for(let i=Math.floor(l/115);i<=Math.ceil(r/115);i++){
  const x=i*115+40,y=playGround(x);if(waterAt(x)||groves.some(t=>x>=t.x&&x<=t.end))continue;
  riverPlant(g,x,y,Math.abs(i+46),12,.65);
 }
 for(const w of WATER){if(w.b<l||w.a>r)continue;
  g.save();const water=g.createLinearGradient(0,w.y,0,w.y+170);water.addColorStop(0,'#86d6cbbd');water.addColorStop(.65,'#378f92bb');water.addColorStop(1,'#245c76d9');
  g.beginPath();g.moveTo(w.a,w.y);for(let x=w.a;x<=w.b;x+=8)g.lineTo(x,w.y+Math.sin(x*.035+clock*2)*2.3);g.lineTo(w.b,w.y);for(let x=w.b;x>=w.a;x-=10)g.lineTo(x,Math.max(w.y,playGround(x)));g.closePath();g.fillStyle=water;g.fill();g.clip();
  for(let i=0;i<11;i++){let x=w.a+((i*83+clock*25)%(w.b-w.a)),y=w.y+12+(i*17)%93;line([[x,y],[x+16,y-2],[x+36,y]],'#d2f8e85a',1.7)}
  g.restore();let waves=[];for(let x=w.a;x<=w.b;x+=8)waves.push([x,w.y+Math.sin(x*.035+clock*2)*2.3]);line(waves,'#d4f6deb3',2.8);
 }
}
export function playForces(Matter,s,control){
 const {Body}=Matter;
 const chassis=s.chassis,np=s.rigid;
 // Buoyancy depends on actual submerged volume; ballast makes rafts sink.
 for(const part of [...np,...s.others]){
  const spec=part.plugin.spec,d=s.defs[spec.type],w=waterAt(part.position.x);
  if(w){const top=part.bounds.min.y,bot=part.bounds.max.y,sub=clamp((bot-w.y)/Math.max(1,bot-top),0,1);
   if(sub){const area=spec.type==='w'?Math.PI*d.r*d.r:d.w*d.h;
    const displacement=spec.type==='f'?.0034:spec.type==='b'||spec.type==='p'||spec.type==='s'?.00072:.00032;
    const body=part.parent?.id!==part.id?part.parent:part;
    if(!body.isStatic){body.torque-=body.inertia*body.angularVelocity*.00004*sub;Body.applyForce(body,part.position,{x:-body.velocity.x*sub*.00010*part.mass,y:-area*displacement*.001*sub-body.velocity.y*sub*.00011*part.mass})}
   }
  }
 }
 if(chassis.isStatic)return;
 // Each lift pod adds a finite lifting force. These are game-world toy parts, not aircraft engineering.
 const liftPods=np.filter(x=>x.plugin.spec.type==='l');if(liftPods.length){const altitude=Math.max(0,playGround(chassis.position.x)-chassis.position.y),liftScale=clamp((850-altitude)/300,0,1);for(const pod of liftPods)Body.applyForce(chassis,pod.position,{x:0,y:-.0064*liftScale*(control.up?1.28:1)});Body.applyForce(chassis,chassis.position,{x:-chassis.velocity.x*chassis.mass*.000025,y:-chassis.velocity.y*chassis.mass*.00018})}
 const power=s.motors;
 for(const wheel of s.powered)if(power&&control.dir){const desired=control.dir*.24,torque=wheel.inertia*clamp(desired-wheel.angularVelocity,-.014,.014)*Math.min(power,2)/278;wheel.torque+=torque;chassis.torque-=torque*.2}
 if(control.dir||control.up){
  for(const fan of np.filter(x=>x.plugin.spec.type==='v')){
    const a=fan.angle,dir=control.dir;
    // A toy fan includes its own motor. Extra motors increase thrust.
    // The thrust direction is shown on the part itself.
    const f=.012*(1+Math.min(power,2)*.25);
    if(dir){Body.applyForce(chassis,chassis.position,{x:Math.cos(a)*f*dir,y:Math.sin(a)*f*dir})}
    if(control.up){const altitude=playGround(chassis.position.x)-chassis.position.y;Body.applyForce(chassis,chassis.position,{x:0,y:-f*.85*clamp((1020-altitude)/260,0,1)})}
    chassis.torque-=chassis.angularVelocity*chassis.inertia*.00006;

  }
 }
 // Keep toy vehicles controllable at mobile camera scale, including flight.
 if(np.some(p=>p.plugin.spec.type==='v')){
  const vx=chassis.velocity.x,vy=chassis.velocity.y;
  if(Math.abs(vx)>10||vy<-9)Body.setVelocity(chassis,{x:clamp(vx,-10,10),y:Math.max(vy,-9)});
 }
 // A foot locks only after contacting solid ground; makes a structure stable rather than driving it.
 if(s.anchors&&control.anchor){
  const feet=np.filter(b=>b.plugin.spec.type==='a');if(feet.some(b=>Math.abs(b.bounds.max.y-playGround(b.position.x))<24&&!waterAt(b.position.x))&&Math.abs(chassis.velocity.y)<4){Body.setStatic(chassis,true);s.anchored=true}
 }
}

