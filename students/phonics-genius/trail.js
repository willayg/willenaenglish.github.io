// Spelling's origin → arc → history → portal and the caves' slow clock.
// The originals are inline scripts booting authenticated sessions. Only adapt
// their geometry and timing here. Journey owns questions, audio and credit.
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const clamp=t=>Math.max(0,Math.min(1,t));
const pct=x=>100*x+'%';
function place(el,x,y){
 el.style.left=pct(x);el.style.top=pct(y);
}
const island='<svg viewBox="0 0 180 94" preserveAspectRatio="none"><path fill="#193b4c" d="M4 12h172l-19 39-31 9-36 33-21-17-30-6Z"/><path fill="#486665" d="M5 13h99L71 74 38 66Z"/><path fill="#729073" d="m40 18 33 7-30 41Z"/><path fill="#356664" d="m90 91 23-70 40 3-23 31Z"/><path fill="#499447" d="M0 6h180l-7 16-20-2-6 9-28-8-35 9-57-10-11 6Z"/><path fill="#b9ed61" d="M0 4 20 0h137l23 4-5 10-87 4-83-5Z"/><path stroke="#fff89c" stroke-width="4" d="M8 5h162"/></svg>';
const portal='<div class="gate"><div></div></div>';
const tones={
 coral:['#143e53','#275c69','#ec8968','#ffd389'],
 crystal:['#182f58','#394e85','#6adef3','#defaff'],
 ruins:['#19364a','#38636e','#88c4ae','#ffe7a5'],
 deep:['#171c48','#3f3570','#bd8ff7','#a5ffdf']
};
function region(q){
 if(q.mode==='blend')return 'ruins';
 const id=q.answer.soundId||q.answer.id||'';
 if(/blend|digraph/.test(id))return 'deep';
 return /short_|long_/.test(id)?'coral':'crystal';
}
export function createTrail(field,water,reduced,renderer,pan){
 const actor=field.querySelector('.actor'),bank=field.querySelector('.choices');
 const sky=document.getElementById('sky');
 field.classList.add('track',water?'dive':'leap');
 const canvas=document.createElement('canvas');
 canvas.className='scenery';field.prepend(canvas);
 const g=canvas.getContext('2d');
 let W,H;
 function resize(){
  W=field.clientWidth;H=field.clientHeight;
  const d=Math.min(devicePixelRatio,1.6);
  canvas.width=W*d;canvas.height=H*d;g.setTransform(d,0,0,d,0,0);
 }
 resize();const observer=new ResizeObserver(resize);observer.observe(field);
 let cam=0,x=.16,y=.69,pose='idle',poseAt=0,now=0,phase=0,previous=0;
 let tween,raf,dead=false,current=[],anchors=[],fork=null,theme='coral',speed=1;
 const add=(cls,html)=>{const el=document.createElement('div');el.className=cls;el.innerHTML=html;field.append(el);return el};
 function anchor(x,y,kind,html){
  const el=add('anchor '+kind,html);
  anchors.push({x,y,el});return el;
 }
 if(!water)anchor(x,y,'island',island);
 const finish=field.querySelector('.prize');
 finish.hidden=true;
 function motion(ms,step,action='idle'){
  pose=action;poseAt=performance.now();
  return new Promise(resolve=>{tween={start:poseAt,ms:reduced?50:ms,step,resolve}});
 }
 function frame(t){
  if(dead)return;
  now=t/1000;
  const dt=Math.min(.05,(t-(previous||t))/1000);previous=t;
  if(tween){
   const u=clamp((t-tween.start)/tween.ms);
   tween.step(reduced?1:u);
   if(u===1){const done=tween.resolve;tween=null;pose='idle';poseAt=t;done()}
  }
  if(water&&!reduced){
   speed+=((fork?.waiting ? .13:1)-speed)*Math.min(1,dt*4);
   phase+=dt*speed;
  }
  place(actor,x-cam,y+(water&&!tween&&!reduced ? .019*Math.sin(now*3):0));
  renderer.frame(pose,reduced?0:(t-poseAt)/1000,.5,1,water?tilt:0);
  for(const p of anchors)place(p.el,p.x-cam,p.y);
  for(const p of current)place(p.el,(water?fork.x:p.x)-cam,p.y);
  if(water)reef();else valley();
  raf=requestAnimationFrame(frame);
 }
 let tilt=0;
 raf=requestAnimationFrame(frame);
 function valley(){
  g.clearRect(0,0,W,H);
  for(let i=0;i<35;i++){
   const px=((i*.618-cam*.38)%1+1)%1;
   const py=.39+.43*Math.sin(i*45+(reduced?0:now*.24));
   g.fillStyle='rgba(255,251,182,.8)';g.beginPath();g.arc(px*W,py*H,1+i%3,0,7);g.fill();
  }
  if(pan){if(!reduced)pan(cam);return}
  if(!reduced)sky.style.backgroundPositionX=(28+cam*12)+'%';
 }
 function rock(y,sign,shift,color,depth){
  g.beginPath();g.moveTo(0,y);
  for(let i=-1;i<27;i++){
   const px=i*W/24-(shift%1)*W/24;
   const n=i+Math.floor(shift);
   const h=(.68+.24*Math.sin(n*3.62)+.13*Math.cos(n*.72))*depth;
   g.lineTo(px,y+sign*h);
  }
  g.lineTo(W,y);g.fillStyle=color;g.fill();
 }
 function reef(){
  const [dark,mid,light,glow]=tones[theme];
  g.clearRect(0,0,W,H);
  const offset=phase*5;
  for(const side of [1,-1]){
   const base=side===1?0:H;
   rock(base,side,offset*.36,mid+'ac',H*.16);
   rock(base,side,offset,dark,H*.105);
  }
  if(!fork)return;
  const X=fork.x*W;
  const top=.09,span=.82/fork.count;
  // The separators are solid promontories. Pigfish aligns with the selected
  // channel before reaching their tips and stays in it until they pass.
  for(let i=1;i<fork.count;i++){
   const Y=(top+span*i)*H,d=span*H*.19;
   const path=new Path2D();
   path.moveTo(X-.19*W,Y);
   for(let k=0;k<=16;k++)path.lineTo(X+W*(-.12+k*.04),Y-d*(.84+.16*Math.cos(k*3.2)));
   path.lineTo(X+.60*W,Y);
   for(let k=16;k>=0;k--)path.lineTo(X+W*(-.12+k*.04),Y+d*(.86+.14*Math.sin(k*5)));
   path.closePath();g.fillStyle=dark;g.fill(path);g.lineWidth=3;g.strokeStyle=mid;g.stroke(path);
   for(let k=0;k<11;k++){
    const px=X+(.057*k-.10)*W;
    g.fillStyle=k%3?mid:light;
    g.beginPath();g.moveTo(px,Y);g.lineTo(px+6,Y-d*(1.1+.38*Math.sin(k)));g.lineTo(px+13,Y);g.fill();
   }
  }
  g.fillStyle=glow;
  for(let lane=0;lane<fork.count;lane++){
   const Y=(top+span*(lane+.5))*H;
   for(let k=0;k<12;k++){
    const f=(k/12+phase*.25)%1;
    g.globalAlpha=.27+.55*f;g.beginPath();g.arc(X+W*(.41-f*.58),Y,1+f*2,0,7);g.fill();
   }
  }
  g.globalAlpha=1;
 }
 // Original Worlds Beyond spelling arc in a 960-unit world. Use the feet
 // for contact and bound the apex to leave room for the HUD on short screens.
 function hop(tx,ty){
  const sx=x,sy=y,dx=(tx-x)*960,dy=(ty-y)*540;
  const gravity=1200,rise=Math.min(Math.min(y,ty)*540-74,Math.max(58,Math.min(105,Math.abs(dx)*.18)));
  const v=-Math.sqrt(2*gravity*(Math.max(16,rise)+Math.max(0,-dy)));
  const flight=(-v+Math.sqrt(v*v+2*gravity*dy))/gravity;
  return motion(flight*1000,u=>{
   x=mix(sx,tx,u);const t=u*flight;y=sy+(v*t+.5*gravity*t*t)/540;
  },'jump');
 }
 async function enter(){
  if(water){
   x=-.11;y=.5;
   await motion(1150,u=>{x=mix(-.11,.22,1-(1-u)**2);y=.5+.14*Math.sin(u*6)*(1-u)},'run');
  }else{
   await motion(840,u=>{y=u<.75?mix(-.2,.69,(u/.75)**2):.69-.045*Math.sin((u-.75)*4*Math.PI)},'jump');
  }
 }
 function layout(q){
  const n=bank.children.length;
  if(water){
   theme=region(q);field.dataset.region=theme;
   fork={x:1.14,count:n,waiting:false};
   motion(950,u=>{fork.x=.71+.43*(1-u)**3;fork.waiting=u>.61},'run');
  }
  current=[...bank.children].map((el,i)=>{
   if(!water&&q.platforms){const [dx,dy]=q.platforms[i];return {el,x:cam+dx,y:dy}}
   const pos=water?0:(n===2?[.46,.79]:[.374,.602,.835])[i];
   const high=y>.56 ? .36:.47;
   return {el,x:cam+pos,y:water ? .09+.82*(i+.5)/n:high+[0,.235,.055][i]};
  });
  for(const p of current)place(p.el,water?fork.x:p.x-cam,p.y);
 }
 function steer(tx,ty,ms,offset){
  const sx=x,sy=y,fx=fork.x;
  fork.waiting=false;
  return motion(ms,u=>{
   const f=smooth(u),a=smooth(clamp(u*1.65));
   x=mix(sx,tx,f);y=mix(sy,ty,a);
   tilt=(ty-sy)*1.6*Math.sin(a*Math.PI);
   fork.x=mix(fx,offset,f);
  },'run');
 }
 async function take(i,correct){
  const p=current[i];
  if(water){
   // Accept early taps while the fork is still drifting into view.
   if(tween){tween.resolve();tween=null}
   await steer(correct ? .44:.35,p.y,640,correct ? .44:.72);
   if(dead)return;
   if(!correct){await steer(.22,.5,530,.71);fork.waiting=true}
  }else{
   const oldX=x,oldY=y;
   await hop(p.x,p.y);
   if(dead)return;
   if(!correct){
    const orb=p.el;
    orb.animate([{scale:'1',opacity:1},{scale:'1.45',opacity:.8},{scale:'.1',opacity:0}],{duration:260,fill:'forwards'});
    const burst=document.createElement('div');
    burst.style.cssText='position:absolute;pointer-events:none;inset:0;z-index:20';
    for(let j=0;j<9;j++){
     const bit=document.createElement('i'),a=j*Math.PI*2/9;
     bit.style.cssText='position:absolute;left:50%;top:50%;width:8px;height:8px;border-radius:50%;background:var(--rim,#fff);box-shadow:0 0 6px var(--jewel,#fff)';
     burst.append(bit);
     bit.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+Math.cos(a)*65+'px,'+Math.sin(a)*65+'px) scale(.2)',opacity:0}],{duration:380,fill:'forwards'});
    }
    orb.parentElement.append(burst);
    burst.style.left=orb.offsetLeft+'px';burst.style.top=orb.offsetTop+'px';burst.style.width=orb.offsetWidth+'px';burst.style.height=orb.offsetHeight+'px';burst.style.right='auto';burst.style.bottom='auto';
    await motion(480,u=>{y=p.y+.65*u*u;actor.style.opacity=1-clamp((u-.55)/.45)},'jump');
    burst.remove();x=oldX;y=oldY;actor.style.opacity=1;
    return;
   }
   anchor(x,y,'landed',p.el.innerHTML);
  }
 }
 async function advance(last){
  current=[];
  if(water){
   await steer(.22,y,940,-.7);
   if(dead)return;
   fork=null;
   const sy=y;
   if(last){finish.hidden=false;finish.classList.add('open')}
   await motion(790,u=>{
    y=mix(sy,last ? .73:.5,smooth(u));
    x=mix(.22,last ? .69:.22,smooth(u))+.09*Math.sin(u*Math.PI);
   },'run');
  }else{
   const start=cam;
   await motion(640,u=>{cam=mix(start,x-.16,smooth(u))});
   if(dead)return;
   for(const p of anchors)if(p.x<cam-.25)p.el.remove();
   anchors=anchors.filter(p=>p.el.isConnected);
   if(last){
    anchor(cam+.72,.66,'island exit',island+portal);
    await hop(cam+.615,.66);
    if(dead)return;
    await motion(950,u=>{x=cam+.615+.136*u;actor.style.opacity=1-clamp((u-.35)/.6)},'run');
    field.classList.add('gone');
   }
  }
 }
 async function bankJump(far){
  const start=cam,tx=cam+(far ? .76 : .64);
  if(!far){
   const sy=y,sx=x,drop=.41;
   anchor(sx+.09,.64+drop,'bank pillar','<div></div>');
   const ledge=anchors[anchors.length-1];
   const old=anchors.filter(p=>p!==ledge);
   const heights=old.map(p=>p.y);
   await motion(1120,u=>{
    const f=smooth(u);
    old.forEach((p,i)=>p.y=heights[i]-drop*f);
    ledge.y=.64+drop*(1-f);
    cam=start+.09*f;x=sx+.09*f;
    y=mix(sy,.64+drop,u*u)-drop*f;
   },'jump');
   old.forEach(p=>p.el.remove());anchors=[ledge];
   await motion(370,u=>{y=.64-.04*Math.sin(u*Math.PI)});
   return;
  }
  anchor(tx,.61,'bank far','<div></div>');
  await hop(tx,.61);
  await motion(700,u=>{cam=mix(start,tx-.16,smooth(u))});
 }
 return {enter,layout,take,advance,bankJump,close(){
  dead=true;tween?.resolve();observer.disconnect();cancelAnimationFrame(raf);
 }};
}
