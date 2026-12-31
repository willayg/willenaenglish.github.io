// Shared open-world sandbox terrain and fictional toy physics. No rewards or account state.
export const playgroundTrack=[[-240,400],[0,400],[220,405],[560,475],[780,475],[845,590],[1250,590],[1320,475],[1600,475],[1720,415],[1880,390],[2030,430],[2160,430],[2230,620],[2490,620],[2560,430],[2780,430],[2910,343],[3120,343],[3220,450],[3550,450],[3690,540],[3890,540],[4040,405],[4380,405],[4520,470],[4750,470],[4840,625],[5250,625],[5340,470],[5800,470],[6030,390],[6450,390],[6680,390]];
export const WATER=[{a:802,b:1302,y:458},{a:4765,b:5325,y:448}];
export const playPlatforms=[{x:1550,y:340,w:150},{x:1860,y:260,w:185},{x:2720,y:300,w:190},{x:2980,y:205,w:180},{x:3440,y:335,w:140},{x:4200,y:278,w:175},{x:5650,y:325,w:185},{x:6020,y:240,w:175}];
export const starter={b:8,w:6,s:5,p:5,h:2,m:2,f:5,l:5,v:2,a:2};
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function playGround(x){
 for(let i=1;i<playgroundTrack.length;i++){const [a,y]=playgroundTrack[i-1],[b,z]=playgroundTrack[i];if(x<=b)return y+(z-y)*clamp((x-a)/(b-a),0,1)}
 return playgroundTrack.at(-1)[1]
}
export function waterAt(x){return WATER.find(w=>x>=w.a&&x<=w.b)}
export function playWalk(x){const w=waterAt(x);return w?Math.min(playGround(x),w.y+5):playGround(x)}
export function paintPlayground(g,l,r,clock,api){
 const {poly,line,circle,rr,riverPlant}=api;
 const pts=[[l,playGround(l)],...playgroundTrack.filter(([x])=>x>l&&x<r),[r,playGround(r)]];
 const dirt=g.createLinearGradient(0,300,0,760);dirt.addColorStop(0,'#a3bc94');dirt.addColorStop(.3,'#6d9886');dirt.addColorStop(1,'#385766');
 poly([...pts,[r,950],[l,950]],dirt);
 const top=pts.map(([x,y])=>[x,y+11]);poly([...pts,...top.reverse()],'#b1c495');line(pts,'#e5dfac',3.5);
 for(let i=Math.floor(l/115);i<=Math.ceil(r/115);i++){const x=i*115+40,y=playGround(x);if(waterAt(x)||y>550)continue;riverPlant(g,x,y-2,Math.abs(i+46),12,.45+(Math.abs(i*7)%5)*.055);line([[x,y+22],[x+13,y+30],[x-2,y+48]],'#385d6455',1.7)}
 for(const p of playPlatforms){if(p.x+p.w<l||p.x-p.w>r)continue;const a=p.x-p.w/2,b=p.x+p.w/2,y=p.y;poly([[a,y],[b,y],[b-18,y+33],[p.x+10,y+74],[a+16,y+35]],'#52767a');poly([[a,y],[p.x+9,y],[p.x-7,y+49],[a+16,y+35]],'#839989');line([[a,y],[b,y]],'#c8dfa9',5);riverPlant(g,a+19,y-3,Math.round(p.x),11,.45);riverPlant(g,b-16,y-3,Math.round(p.x+17),13,.4)}
 for(const w of WATER){if(w.b<l||w.a>r)continue;
  g.save();const water=g.createLinearGradient(0,w.y,0,w.y+170);water.addColorStop(0,'#68c9c9bd');water.addColorStop(.65,'#2b8a97bb');water.addColorStop(1,'#245c76d9');
  g.beginPath();g.moveTo(w.a,w.y);for(let x=w.a;x<=w.b;x+=8)g.lineTo(x,w.y+Math.sin(x*.035+clock*2)*2.3);g.lineTo(w.b,w.y);for(let x=w.b;x>=w.a;x-=10)g.lineTo(x,Math.max(w.y,playGround(x)));g.closePath();g.fillStyle=water;g.fill();g.clip();
  for(let i=0;i<11;i++){let x=w.a+((i*83+clock*25)%(w.b-w.a)),y=w.y+12+(i*17)%93;line([[x,y],[x+16,y-2],[x+36,y]],'#d2f8e85a',1.7)}
  g.restore();let waves=[];for(let x=w.a;x<=w.b;x+=8)waves.push([x,w.y+Math.sin(x*.035+clock*2)*2.3]);line(waves,'#d4f6deb3',2.8);
 }
 // Ancient machinery as landmarks at the water and gorge banks.
 for(const x of [735,1380,2110,2590,4680,5380]){if(x<l||x>r)continue;const y=playGround(x);rr(x-15,y-53,30,53,4,'#617d7c','#c2d6b3');circle(x,y-51,9,'#e9c684','#fff0b8',2);line([[x,y-41],[x,y-12]],'#92b3a1',3)}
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
 const liftPods=np.filter(x=>x.plugin.spec.type==='l');if(liftPods.length){const altitude=Math.max(0,playGround(chassis.position.x)-chassis.position.y),liftScale=clamp((410-altitude)/200,0,1);for(const pod of liftPods)Body.applyForce(chassis,pod.position,{x:0,y:-.0064*liftScale*(control.up?1.28:1)});Body.applyForce(chassis,chassis.position,{x:-chassis.velocity.x*chassis.mass*.000025,y:-chassis.velocity.y*chassis.mass*.00018})}
 const power=s.motors;
 for(const wheel of s.powered)if(power&&control.dir){const desired=control.dir*.24,torque=wheel.inertia*clamp(desired-wheel.angularVelocity,-.014,.014)*Math.min(power,2)/278;wheel.torque+=torque;chassis.torque-=torque*.2}
 if(power){
  for(const fan of np.filter(x=>x.plugin.spec.type==='v')){
    const a=fan.angle,dir=control.dir||(control.up?1:0);if(!dir)continue;const f=Math.min(power,2)*.005;
    Body.applyForce(chassis,fan.position,{x:Math.cos(a)*f*dir,y:Math.sin(a)*f*dir-(control.up?f*.55:0)})
  }
 }
 // A foot locks only after contacting solid ground; makes a structure stable rather than driving it.
 if(s.anchors&&control.anchor){
  const feet=np.filter(b=>b.plugin.spec.type==='a');if(feet.some(b=>Math.abs(b.bounds.max.y-playGround(b.position.x))<24&&!waterAt(b.position.x))&&Math.abs(chassis.velocity.y)<4){Body.setStatic(chassis,true);s.anchored=true}
 }
}
