import {riverWorld as world} from '../river-world.js';
import {letters} from '../phonics.js';
const $=id=>document.getElementById(id), canvas=$('world'),g=canvas.getContext('2d'),P=world.platforms,scenery=world.createScenery(),fox=new Image(),clip=new Audio();
fox.src='../bunny-fox.png';
const seq='urhbfljvwxyzq', clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
let core,round=0,growth=0,on=0,x=120,y=1000,goal=null,move=null,active=false,face=1,camX=0,camY=0,S=1,W=1,H=1,last=0,orbs=[],messageUntil=0,cache=new Map();
function op(...a){return core.river_step(...[...a,0,0,0,0].slice(0,5))}
const target=()=>String.fromCharCode(op(0,round));
const floor=(id,xx)=>world.height(P[id],xx);
function play(){const url=letters[target()]?.sound;if(url){clip.pause();clip.src=url;clip.play().catch(()=>status('Tap headphones to listen'))}}
function status(t){$('status').textContent=t;messageUntil=performance.now()+1800}
function hud(){$('meter').innerHTML=Array.from({length:13},(_,i)=>'<i class="'+(i<growth?'on':'')+'"></i>').join('')}
function spawn(){if(round>=13){orbs=[];status('The river is alive!');return}let good=target(), pool=[good,seq[(round+3)%13],seq[(round+7)%13],seq[(round+10)%13]];orbs=pool.map((l,i)=>{const [id,xx]=world.locations[l][(round+i)%2];return {l,id,x:xx,y:floor(id,xx)-42}});hud()}
function reset(){round=0;growth=0;on=0;x=120;y=1000;move=goal=null;camX=camY=0;cache.clear();world.resetLife();spawn();status('Listen and find the sound');if(active)play()}
function answer(o){const old=round,v=op(1,round,growth,o.l.charCodeAt(0));round=Math.floor(v/16);growth=v%16;hud();if(old!==round){cache.clear();spawn();if(round<13){status('Well done!');setTimeout(()=>{if(active&&round===old+1)play()},350)}else status('The river is alive!')}else{cache.clear();status('Try again');play()}}
function segment(id,xx,leap){const yy=floor(id,xx);face=xx>=x?1:-1;move={id,ax:x,ay:y,bx:xx,by:yy,t:0,d:Math.max(leap?.32:.12,Math.abs(xx-x)/(leap?650:520)),leap}}
function route(){if(!goal||move)return;if(on===goal.id){if(Math.abs(x-goal.x)>2){segment(on,goal.x,false);return}const o=goal.orb;goal=null;if(o&&orbs.includes(o))answer(o);return}
const code=op(2,on,goal.id);if(code<0){goal=null;status('Choose another ledge');return}const id=Math.floor(code/10000000),r=code%10000000,ax=Math.floor(r/3000),bx=r%3000;if(Math.abs(x-ax)>2)segment(on,ax,false);else segment(id,bx,true)}
function frame(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;W=innerWidth;H=innerHeight;const dpr=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(W*dpr)||canvas.height!==Math.round(H*dpr)){canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)}
S=clamp(Math.min(W/850,H/650),.48,1.1);if(move){move.t+=dt;const p=Math.min(1000,Math.round(move.t/move.d*1000));x=op(3,Math.round(move.ax*10),Math.round(move.bx*10),p)/10;y=op(move.leap?4:3,Math.round(move.ay*10),Math.round(move.by*10),p,1000)/10;if(p===1000){on=move.id;move=null}}route();
camX+=(clamp(x-W/S*.45,0,Math.max(0,2300-W/S))-camX)*Math.min(1,dt*8);camY+=(clamp(y-H/S*.68,-160,Math.max(-160,1100-H/S))-camY)*Math.min(1,dt*8);
g.setTransform(dpr,0,0,dpr,0,0);let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,world.skyTop);grad.addColorStop(1,world.sky[growth]);g.fillStyle=grad;g.fillRect(0,0,W,H);
for(let layer=0;layer<4;layer++){const factor=[.18,.37,.66,1][layer],cx=camX*factor,cy=camY*factor;g.save();g.scale(S,S);g.translate(-cx,-cy);if(layer===3){const size=512;for(let ix=Math.floor(cx/size);ix<=Math.floor((cx+W/S)/size);ix++)for(let iy=Math.floor(cy/size);iy<=Math.floor((cy+H/S)/size);iy++){const k=growth+':'+ix+':'+iy;let tile=cache.get(k);if(!tile){tile=document.createElement('canvas');tile.width=tile.height=size;const ctx=tile.getContext('2d');ctx.translate(-ix*size,-iy*size);scenery(ctx,3,ix*size,iy*size,(ix+1)*size,(iy+1)*size,growth);cache.set(k,tile)}g.drawImage(tile,ix*size,iy*size)}}else scenery(g,layer,cx,cy,cx+W/S,cy+H/S,growth);g.restore()}
g.save();g.scale(S,S);g.translate(-camX,-camY);world.drawLife(g,growth,t,camX,camY,W/S,H/S);
for(const o of orbs){const r=28,glow=g.createRadialGradient(o.x-6,o.y-8,2,o.x,o.y,r);glow.addColorStop(0,'#d2ffedc9');glow.addColorStop(1,'#428eaa95');g.fillStyle=glow;g.strokeStyle='#b8e6df';g.lineWidth=1.8;g.beginPath();g.arc(o.x,o.y,r,0,Math.PI*2);g.fill();g.stroke();g.font='600 31px Poppins,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f1fff7';g.fillText(o.l,o.x,o.y+1)}
if(fox.complete&&fox.naturalWidth){g.save();g.translate(x,y);g.scale(face,1);g.drawImage(fox,-31,-62,62,62);g.restore()}scenery.actorForeground(g,growth,x,y,on,move?.id??on);g.restore();requestAnimationFrame(frame)}
canvas.addEventListener('pointerdown',e=>{if(!active||round>=13)return;const xx=e.clientX/S+camX,yy=e.clientY/S+camY;const orb=orbs.find(o=>Math.hypot(o.x-xx,o.y-yy)<40/S);if(orb){goal={id:orb.id,x:orb.x,orb};return}let best=null,dist=90/S;P.forEach((p,id)=>{const px=clamp(xx,p.a+3,p.b-3),d=Math.hypot(xx-px,yy-floor(id,px));if(d<dist){dist=d;best={id,x:px}}});if(best)goal=best});
$('hear').onclick=()=>{if(active)play()};$('reset').onclick=reset;$('start').onclick=()=>{active=true;$('cover').hidden=true;reset()};
try{const response=await fetch('./river.wasm');if(!response.ok)throw Error('WASM HTTP '+response.status);const {instance}=await WebAssembly.instantiate(await response.arrayBuffer(),{});core=instance.exports;core.__wasm_call_ctors?.();if(op(0,0)!==117)throw Error('Blood ABI mismatch');reset();$('start').disabled=false;$('start').textContent='Play';$('error').textContent='Blood WASM loaded · isolated practice';requestAnimationFrame(frame)}catch(e){$('start').textContent='Blood build unavailable';$('error').textContent=e.message;console.error(e)}
