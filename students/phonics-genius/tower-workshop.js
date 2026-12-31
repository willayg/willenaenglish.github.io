// A sandbox experiment: no account, catalogue, journey progression or points writes.
// Reuses the shared phonetic recordings, Bunny Fox runner, landscape and HUD.
import {letters} from './phonics.js?v=batfix1';
import {speak,silence,setSound,chime,warm} from './audio.js?v=3';
import {mountRunner} from './runner.js?v=jump4';
import {ringMarkup} from './journey-hud.js?v=1';
import {icon} from './icons.js?v=3';
import {landscape} from './vistas.js?v=seam1';
import {riverPlant} from './river-world.js?v=1';
const {Engine,World,Bodies,Body,Bounds,Query,Composite,Sleeping}=window.Matter;
const $=s=>document.querySelector(s),canvas=$('#world'),g=canvas.getContext('2d',{alpha:true}),actor=$('#actor'),blocks=$('#blocks');
const ui={listen:$('#listen'),prompt:$('#prompt'),caption:$('#caption'),action:$('#action'),tray:$('#tray'),trayface:$('#trayface'),rotate:$('#rotate'),left:$('#left'),right:$('#right'),meter:$('#meter'),height:$('#height'),intro:$('#intro'),mute:$('#mute')};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const PLOT={a:110,b:470,center:290,floor:510,top:88}, WORLD=1640,GROUND=510,ROUNDS=8;
const colors=[['#ae795d','#e3bd91','#785144'],['#629b95','#add1b8','#3b6f75'],['#9b84ae','#d4b7d6','#6d5d91'],['#bf9460','#f2d5a4','#8a6247'],['#779ea7','#c7dce3','#527785'],['#b77d93','#f0bdc5','#895772']];
const SHAPES=[{w:74,h:35},{w:51,h:51},{w:40,h:64},{w:92,h:29},{w:65,h:43}];
const ledges=[{x:669,y:510,w:136},{x:827,y:410,w:186},{x:1019,y:324,w:178},{x:1198,y:510,w:164},{x:1351,y:415,w:185},{x:1523,y:510,w:152}];
const runner=mountRunner(actor,'');
const pan=landscape('a');
const engine=Engine.create({enableSleeping:true,positionIterations:9,velocityIterations:7,constraintIterations:2});
engine.gravity.y=1.0;
const floor=Bodies.rectangle(PLOT.center,GROUND+26,PLOT.b-PLOT.a+12,52,{isStatic:true,friction:.95});
const walls=[Bodies.rectangle(PLOT.a-15,GROUND/2,30,GROUND+120,{isStatic:true,friction:.2}),Bodies.rectangle(PLOT.b+15,GROUND/2,30,GROUND+120,{isStatic:true,friction:.2})];
World.add(engine.world,[floor,...walls]);
let W=0,H=0,S=1,Y=0,D=1,cam=0,lastPan=null;
let state='intro',pool=shuf('satpminf'),round=0,placed=0,candidates=[],pending=null,drag=null,armed=false,rotation=0,held=null,move=null,fx=[],muted=false,clock=0,prev=0,acc=0,focus=null,busy=false,lastHint=0;
const hero={x:560,y:GROUND,face:1,pose:'idle'};
let heightValue=0,captionTimer=0;
const spriteSize=86;
function boundsFor(body){return body.bounds}
function bodies(){return Composite.allBodies(engine.world).filter(b=>!b.isStatic)}
function paintPos(x,y){return {x:(x-cam)*S,y:Y+y*S}}
function unproject(x,y){return {x:x/S+cam,y:(y-Y)/S}}
function resize(){
 W=innerWidth;H=innerHeight;S=Math.min(W/430,H/570);Y=(H-570*S)*.5;D=Math.min(devicePixelRatio||1,1.5);
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 cam=desiredCam();lastPan=null;
}
function desiredCam(){let span=W/S;if(state==='build'||state==='done')return PLOT.center-span/2;const center=focus??(hero.x+(state==='hunt'?hero.face*85:0));return clamp(center-span/2,-50,Math.max(WORLD+40-span,-50))}
addEventListener('resize',resize);resize();
function msg(s,ms=0){clearTimeout(captionTimer);ui.caption.textContent=s;if(ms)captionTimer=setTimeout(()=>{ui.caption.textContent=''},ms)}
function refresh(){
 document.body.dataset.phase=state;
 ui.listen.innerHTML=ringMarkup(ROUNDS,placed);ui.listen.disabled=!candidates.length||!['hunt','carry'].includes(state);
 ui.left.hidden=ui.right.hidden=state!=='hunt'&&state!=='carry';
 ui.action.hidden=!['carry','build','done'].includes(state)||(state==='build'&&!!pending);
 ui.action.textContent=state==='carry'?'공방으로 돌아가기':placed>=ROUNDS?'새 탑 만들기':'다음 블록 찾기';
 ui.action.disabled=busy||(state==='build'&&!!pending);
 ui.tray.hidden=state!=='build'||!pending;
 ui.rotate.hidden=state!=='build'||!pending;
 ui.rotate.disabled=!pending&&!drag;
 ui.meter.hidden=!['build','done'].includes(state);
 ui.prompt.textContent=state==='intro'?'소리를 들어요':state==='hunt'?'소리를 듣고 블록을 찾아요':state==='carry'?'블록을 공방으로 가져가요':state==='done'?'완성이에요!':'블록을 쌓아요';
 ui.tray.classList.toggle('selected',armed);
 if(pending){ui.trayface.textContent=pending.letter;ui.trayface.style.setProperty('--stone',pending.color[0]);ui.trayface.style.transform='rotate('+rotation+'rad)'}
 blocks.style.display=state==='hunt'?'block':'none';
}
function target(){return pool[round]}
async function listen(){
 if(state!=='hunt'&&state!=='carry')return;if(muted){msg('소리를 켜 주세요',2000);return}
 let r=round;ui.listen.classList.add('speaking');
 const ok=await speak([letters[target()].sound]);ui.listen.classList.remove('speaking');
 if(ok===false&&r===round&&state==='hunt'){msg('소리를 불러오지 못했어요 · '+target(),3200)}
}
function makeRound(){
 state='hunt';pending=null;drag=null;armed=false;rotation=0;busy=false;focus=null;lastHint=clock;
 const letter=target(),distractors=shuf([...new Set('satpminfegoduk')].filter(l=>l!==letter)).slice(0,4);const options=shuf([letter,letter,...distractors]);const shapeOptions=shuf(SHAPES);
 candidates=options.map((letter,i)=>({...ledgeData(i),letter,i,shape:shapeOptions[i%shapeOptions.length],color:colors[(i+round)%colors.length]}));
 const matches=candidates.filter(c=>c.letter===letter);if(matches[0].shape===matches[1].shape)matches[1].shape=shapeOptions.find(s=>s!==matches[0].shape);
 blocks.replaceChildren(...candidates.map(b=>{const e=document.createElement('button');e.className='letter-block';e.type='button';e.textContent=b.letter;e.setAttribute('aria-label',b.letter+' block');e.dataset.letter=b.letter;e.dataset.block=b.i;e.style.setProperty('--stone',b.color[0]);e.style.setProperty('--edge',b.color[1]);e.style.setProperty('--shade',b.color[2]);e.onclick=()=>choose(b,e);b.el=e;return e}));
 refresh();msg('');listen();if(round===0)msg('같은 소리의 블록을 골라요',3500);
}
function ledgeData(i){return {...ledges[i]}}
function walkTo(x,y,done,force=false){
 hero.face=x>=hero.x?1:-1;let dist=Math.abs(x-hero.x),dy=Math.abs(y-hero.y);const dur=clamp(Math.max(dist/420,dy/240),.18,force?2.5:1.6);
 move={x0:hero.x,y0:hero.y,x,y,dur,t:clock,done,arcing:dy>18};
}
function choose(b,e){
 if(state!=='hunt'||busy||move?.done)return;busy=true;
 for(const q of candidates)q.el.disabled=true;
 walkTo(b.x-8,b.y,()=>{
  if(b.letter!==target()){e.classList.add('wrong');chime('wrong');msg('다시 들어 보세요',1800);setTimeout(()=>e.classList.remove('wrong'),500);busy=false;for(const q of candidates)q.el.disabled=false;listen();return}
  silence();chime('correct');pending={letter:b.letter,w:b.shape.w,h:b.shape.h,color:b.color,id:round};state='carry';busy=false;refresh();msg('공방으로 가져가요!');
 });
}
function returnToPlot(){
 if(state!=='carry'||busy)return;busy=true;refresh();msg('');
 walkTo(PLOT.a+40,GROUND,openWorkshop,true);
}
function openWorkshop(){state='build';busy=false;focus=PLOT.center;rotation=0;armed=false;held=null;refresh();msg('블록을 끌어다 놓으세요');}
function nextRound(){
 if(busy||state!=='build'||pending)return;
 if(placed>=ROUNDS){state='done';refresh();return}
 round++;busy=true;state='hunt';candidates=[];blocks.replaceChildren();refresh();
 walkTo(625,GROUND,()=>makeRound(),true);
}
function resetAll(){
 silence();for(const b of bodies())World.remove(engine.world,b);
 pool=shuf('satpminf');round=0;placed=0;pending=null;candidates=[];move=null;drag=null;armed=false;rotation=0;busy=false;held=null;focus=null;hero.x=560;hero.y=GROUND;hero.face=1;fx=[];state='intro';ui.intro.hidden=false;blocks.replaceChildren();refresh();msg('');cam=desiredCam()
}
function zone(x,y,w,h,angle){let c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),hw=(w*c+h*s)/2,hh=(w*s+h*c)/2;return x-hw>=PLOT.a+1&&x+hw<=PLOT.b-1&&y-hh>=PLOT.top&&y+hh<=GROUND+1}
function physical(data,x,y,angle){
 const body=Bodies.rectangle(x,y,data.w,data.h,{angle,friction:.86,frictionStatic:1.25,restitution:.035,density:.0019,frictionAir:.012,sleepThreshold:65,label:'sound block'});
 body.plugin={...body.plugin,block:data};return body;
}
function safePosition(data,x,y,angle){
 if(!zone(x,y,data.w,data.h,angle))return false;
 let temp=physical(data,x,y,angle);
 return !Query.collides(temp,bodies()).some(c=>c.depth>1.1);
}
function beginNew(e){
 if(state!=='build'||!pending||busy||drag)return;
 silence();armed=true;
 const p=unproject(e.clientX,e.clientY);
 drag={pointer:e.pointerId,data:pending,angle:rotation,x:p.x,y:p.y,new:true,moved:false,sx:e.clientX,sy:e.clientY,fromTray:true,started:clock};
 ui.tray.setPointerCapture(e.pointerId);refresh();e.preventDefault()
}
function onDown(e){
 if(!['build','done'].includes(state)||busy||drag)return;
 const p=unproject(e.clientX,e.clientY);
 const hits=Query.point(bodies(),p);if(!hits.length){const near=bodies().filter(b=>p.x>=b.bounds.min.x-7/S&&p.x<=b.bounds.max.x+7/S&&p.y>=b.bounds.min.y-7/S&&p.y<=b.bounds.max.y+7/S).sort((a,b)=>Math.hypot(p.x-b.position.x,p.y-b.position.y)-Math.hypot(p.x-a.position.x,p.y-a.position.y));if(near.length)hits.push(near.at(-1))}
 if(hits.length){const b=hits.at(-1);drag={pointer:e.pointerId,body:b,data:b.plugin.block,angle:b.angle,x:b.position.x,y:b.position.y,offset:{x:p.x-b.position.x,y:p.y-b.position.y},before:{...b.position},beforeAngle:b.angle,new:false,moved:false,sx:e.clientX,sy:e.clientY,started:clock};World.remove(engine.world,b);canvas.setPointerCapture(e.pointerId);e.preventDefault();refresh();return}
 if(state==='build'&&pending&&armed){drag={pointer:e.pointerId,data:pending,angle:rotation,x:p.x,y:p.y,new:true,moved:true,sx:e.clientX,sy:e.clientY,started:clock};canvas.setPointerCapture(e.pointerId);e.preventDefault();refresh();return}
}
function onMove(e){
 if(!drag||drag.pointer!==e.pointerId)return;
 if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5)drag.moved=true;
 const p=unproject(e.clientX,e.clientY);drag.x=p.x-(drag.offset?.x||0);drag.y=p.y-(drag.offset?.y||0);e.preventDefault()
}
function restore(d){
 if(d.new)return;
 let x=d.before.x,y=d.before.y,a=d.beforeAngle;
 if(!safePosition(d.data,x,y,a)){
  x=clamp(x,PLOT.a+Math.max(d.data.w,d.data.h),PLOT.b-Math.max(d.data.w,d.data.h));
  let top=bodies().reduce((n,b)=>Math.min(n,b.bounds.min.y),GROUND);
  y=Math.max(PLOT.top+Math.max(d.data.w,d.data.h)/2,top-Math.max(d.data.w,d.data.h)/2-9);
  if(!safePosition(d.data,x,y,a)){
   // Find a legal free position in the workshop instead of overlapping a fallen stack.
   let found=false;for(let yy=120;yy<GROUND-18&&!found;yy+=14)for(let xx=PLOT.a+46;xx<PLOT.b-45;xx+=18)if(safePosition(d.data,xx,yy,a)){x=xx;y=yy;found=true;break}
  }
 }
 Body.setPosition(d.body,{x,y});Body.setAngle(d.body,a);Body.setVelocity(d.body,{x:0,y:0});Body.setAngularVelocity(d.body,0);Sleeping.set(d.body,false);World.add(engine.world,d.body);
}
function place(d){
 if(!safePosition(d.data,d.x,d.y,d.angle)){restore(d);if(!d.fromTray||d.moved)msg('빈 공간에 놓아 보세요',1500);return false}
 if(d.new){
  const b=physical(d.data,d.x,d.y,d.angle);World.add(engine.world,b);
  pending=null;armed=false;rotation=0;placed++;chime('correct');spark(d.x,d.y,d.data.color[1]);msg(placed===ROUNDS?'완성! 블록을 다시 움직여도 돼요.':'블록을 옮기거나 돌려도 돼요',3000);
  if(placed===ROUNDS){state='done';chime('star')}
 }else{
  const b=d.body;Body.setAngle(b,d.angle);Body.setPosition(b,{x:d.x,y:d.y});Body.setVelocity(b,{x:0,y:0});Body.setAngularVelocity(b,0);Sleeping.set(b,false);World.add(engine.world,b)
 }
 return true;
}
function onUp(e,cancel=false){
 if(!drag||drag.pointer!==e.pointerId)return;
 const d=drag;drag=null;
 if(cancel){restore(d);refresh();return}
 if(d.fromTray&&!d.moved){armed=true;refresh();msg('공방의 빈 곳을 터치하거나 블록을 끌어 놓으세요');return}
 if(!d.new&&!d.moved){d.angle+=Math.PI/2;let up=d.y;d.y-=Math.max(0,(Math.abs(d.data.w-d.data.h)/2));if(!safePosition(d.data,d.x,d.y,d.angle))d.y=up;}
 place(d);refresh()
}
function rotateBlock(){
 if(drag){drag.angle+=Math.PI/2;return}
 if(pending){rotation=(rotation+Math.PI/2)%(Math.PI*2);armed=true;refresh()}
}
function surface(x,y){
 const target=ledges.find(l=>x>=l.x-l.w/2&&x<=l.x+l.w/2&&Math.abs(y-l.y)<72);
 return target?target.y:GROUND
}
function clickMove(e){if(!['hunt','carry'].includes(state)||busy||move?.done||e.target!==canvas)return;const p=unproject(e.clientX,e.clientY);if(state==='carry'&&p.x>=PLOT.a-25&&p.x<=PLOT.b+25){returnToPlot();return}walkTo(clamp(p.x,state==='hunt'?530:65,WORLD-45),surface(p.x,p.y),null)}
function dirDown(e,d){if(!['hunt','carry'].includes(state)||busy)return;move=null;held={id:e.pointerId,d};hero.face=d;e.currentTarget.setPointerCapture(e.pointerId);e.preventDefault()}
function dirUp(e){if(held?.id===e.pointerId)held=null}
function spark(x,y,c){for(let i=0;i<16;i++){let a=Math.PI*2*i/16;fx.push({x,y,vx:Math.cos(a)*55,vy:Math.sin(a)*65-30,c,born:clock})}}
ui.tray.addEventListener('pointerdown',beginNew);
ui.tray.addEventListener('pointermove',onMove);ui.tray.addEventListener('pointerup',e=>onUp(e));ui.tray.addEventListener('pointercancel',e=>onUp(e,true));
canvas.addEventListener('pointerdown',onDown);canvas.addEventListener('pointermove',onMove);canvas.addEventListener('pointerup',e=>onUp(e));canvas.addEventListener('pointercancel',e=>onUp(e,true));canvas.addEventListener('click',clickMove);
for(const [e,d] of [[ui.left,-1],[ui.right,1]]){e.addEventListener('pointerdown',x=>dirDown(x,d));e.addEventListener('pointerup',dirUp);e.addEventListener('pointercancel',dirUp);e.addEventListener('lostpointercapture',dirUp)}
ui.rotate.onclick=rotateBlock;
ui.listen.onclick=listen;
ui.action.onclick=()=>{if(state==='carry')returnToPlot();else if(state==='done')resetAll();else nextRound()};
$('#start').onclick=()=>{ui.intro.hidden=true;warm(pool.slice(0,4).map(l=>letters[l].sound));makeRound()};
$('#home').innerHTML=icon('home');$('#home').onclick=()=>{silence();if(history.length>1)history.back();else location.href='./'};
ui.mute.innerHTML=icon('sound');ui.mute.onclick=()=>{muted=!muted;setSound(!muted);ui.mute.innerHTML=icon(muted?'mute':'sound');ui.mute.setAttribute('aria-label',muted?'Unmute':'Mute');if(!muted)listen()};
$('#reset').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg>';$('#reset').onclick=resetAll;
addEventListener('keydown',e=>{if(e.key==='r'&&['build','done'].includes(state)){rotateBlock();return}if(e.key===' '&&state==='hunt'){e.preventDefault();listen()}if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(['hunt','carry'].includes(state)&&!busy){e.preventDefault();move=null;held={id:'key',d:e.key==='ArrowLeft'?-1:1}}}});
addEventListener('keyup',e=>{if(held?.id==='key'&&['ArrowLeft','ArrowRight'].includes(e.key))held=null});
addEventListener('blur',()=>{held=null});
function poly(points,fill){g.fillStyle=fill;g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function line(points,stroke,w=2){g.strokeStyle=stroke;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()}
function oval(x,y,rx,ry,fill){g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function rect(x,y,w,h,r,fill,stroke){
 g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.8;g.stroke()}
}
function blockArt(data,x,y,a=0,alpha=1,invalid=false){
 g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=alpha;const w=data.w,h=data.h,[col,bright,dark]=data.color;
 rect(-w/2,-h/2,w,h,4,col,invalid?'#ff9c9c':bright);
 poly([[-w/2+2,-h/2+2],[w/2-2,-h/2+2],[w/2-7,-h/2+6],[-w/2+7,-h/2+6]],bright);
 poly([[-w/2+2,h/2-2],[w/2-2,h/2-2],[w/2-6,h/2-7],[-w/2+6,h/2-7]],dark);
 line([[-w/2+8,-h/2+9],[-w/2+8,h/2-10],[w/2-8,h/2-10]],bright+'77',1);
 g.font='800 '+Math.min(30,h*.68)+'px Poppins,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff9e8';g.fillText(data.letter,0,1);g.restore()
}
function ledgeArt(l,i){
 if(l.y===GROUND)return;
 const a=l.x-l.w/2,b=l.x+l.w/2,y=l.y;
 poly([[a,y+2],[b,y+2],[b-22,y+23],[l.x+31,y+40],[l.x+8,y+68],[a+25,y+38]],'#6c7772');
 poly([[a,y+2],[l.x+15,y+4],[l.x-17,y+54],[a+25,y+38]],'#919583');
 poly([[l.x+15,y+5],[b-1,y+3],[b-22,y+23],[l.x+31,y+40]],'#506873');
 poly([[a-5,y-2],[a+25,y-8],[l.x+8,y-4],[b-8,y-7],[b+4,y],[b-13,y+8],[a+10,y+7]],'#99bd8f');
 line([[a+8,y+1],[l.x-12,y-1],[b-14,y]],'#d5dbac',3);
 // Small sandstone crystals and plants borrowed from the Forgotten River.
 riverPlant(g,a+20,y-5,i+4,12,.51);riverPlant(g,b-21,y-5,i+3,10,.39)
}
function paintGround(){
 const left=cam-50,right=cam+W/S+50;
 // Continuous ground, edge strata and small root cracks.
 let grad=g.createLinearGradient(0,GROUND,0,GROUND+180);grad.addColorStop(0,'#a8bc8b');grad.addColorStop(.18,'#789d83');grad.addColorStop(1,'#355b5c');g.fillStyle=grad;g.fillRect(left,GROUND,right-left,600);
 line([[left,GROUND],[right,GROUND]],'#d6dfb2',4);
 g.strokeStyle='#52776566';g.lineWidth=2;for(let i=Math.floor(left/75);i<right/75;i++){let x=i*75;line([[x,GROUND+23],[x+16,GROUND+32],[x+7,GROUND+47]],'#587c6b55',1.4)}
 for(let i=Math.floor(left/110);i<=right/110;i++){let x=25+i*110;if(x>PLOT.a-38&&x<PLOT.b+30)continue;riverPlant(g,x,GROUND-1,Math.abs(i+13),11,.36+(Math.abs(i*7)%7)*.04)}
}
function paintWorkshop(){
 const a=PLOT.a,b=PLOT.b;
 // A carved circular garden pedestal with dimensional stones, physical surface
 // aligns exactly with its collision body. The faint side markers define the build area.
 g.save();
 let haze=g.createLinearGradient(0,PLOT.top,0,GROUND);haze.addColorStop(0,'#fbe0a300');haze.addColorStop(1,'#fff0b333');
 g.fillStyle=haze;g.fillRect(a,PLOT.top,b-a,GROUND-PLOT.top);
 g.strokeStyle='#fbf5c8a8';g.lineWidth=1.5;g.setLineDash([6,9]);g.strokeRect(a,PLOT.top,b-a,GROUND-PLOT.top);g.setLineDash([]);
 rect(a-14,GROUND, b-a+28,25,8,'#758d87','#d4deb3');
 rect(a-9,GROUND-4,b-a+18,8,3,'#e4dcb5');
 for(let x=a+25;x<b;x+=46)line([[x,GROUND+6],[x-2,GROUND+19]],'#54756e',1.5);
 for(const x of [a-12,b+12]){poly([[x-9,GROUND],[x-9,GROUND-54],[x,GROUND-68],[x+9,GROUND-54],[x+9,GROUND]],'#657f7d');poly([[x,GROUND-83],[x+8,GROUND-71],[x,GROUND-60],[x-8,GROUND-71]],'#ffe3a1');oval(x,GROUND-71,12,12,'#fff3ab24')}
 // Light engraved floor emblem.
 oval(PLOT.center,GROUND+6,36,5,'#d7e4bc');
 g.restore();
 if(state==='carry'||state==='build'||state==='done'||state==='intro'){
  g.fillStyle='#284d52de';g.beginPath();g.roundRect(PLOT.center-66,GROUND+31,132,27,12);g.fill();g.font='700 14px Poppins,system-ui';g.fillStyle='#fff2cc';g.textAlign='center';g.textBaseline='middle';g.fillText('공방 · Workshop',PLOT.center,GROUND+44);
 }
}
function update(dt){
 if(move){const u=clamp((clock-move.t)/move.dur,0,1),v=smooth(u);hero.x=mix(move.x0,move.x,v);hero.y=mix(move.y0,move.y,v)-(move.arcing?Math.sin(u*Math.PI)*58:0);hero.pose=move.arcing?'jump':'run';if(u>=1){let done=move.done;move=null;hero.pose='idle';done?.()}}
 else if(held&&['hunt','carry'].includes(state)&&!busy){hero.face=held.d;hero.x=clamp(hero.x+held.d*dt*290,state==='hunt'?530:65,WORLD-45);if(hero.y<GROUND)hero.y=Math.min(GROUND,hero.y+dt*350);hero.pose='run'}
 else hero.pose='idle';
 if(state==='carry'&&!busy&&!move&&hero.x>=PLOT.a&&hero.x<=PLOT.b&&hero.y>=GROUND-5)openWorkshop();
 let targetcam=desiredCam();cam=mix(cam,targetcam,1-Math.exp(-dt*9));
 if(Math.abs(cam-targetcam)<.1)cam=targetcam;
 // Fixed timesteps prevent slow tablets accelerating gravity or tunneling.
 acc=Math.min(acc+dt*1000,50);while(acc>=1000/60){Engine.update(engine,1000/60);acc-=1000/60}
 if(state==='hunt'&&!busy&&clock-lastHint>10){lastHint=clock;msg('다른 곳도 살펴봐요',1900)}
}
function render(){
 const bgCamera=Math.round(cam/10)/100;if(bgCamera!==lastPan){pan(bgCamera);lastPan=bgCamera}
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);g.translate(-cam*S,Y);g.scale(S,S);
 paintGround();paintWorkshop();for(const [i,l] of ledges.entries()){if(l.x+l.w/2>cam-10&&l.x-l.w/2<cam+W/S+10)ledgeArt(l,i)}
 for(const b of bodies())blockArt(b.plugin.block,b.position.x,b.position.y,b.angle);
 if(drag){
  let ok=safePosition(drag.data,drag.x,drag.y,drag.angle);blockArt(drag.data,drag.x,drag.y,drag.angle,.78,!ok)
 }
 if(state==='carry'&&pending)blockArt(pending,hero.x+hero.face*27,hero.y-36,hero.face*.08)
 if(state==='build'&&pending&&armed&&!drag){
  // One clear vertical drop area cue, no answer or forced stack.
  g.save();g.strokeStyle='#fff2b996';g.setLineDash([3,6]);g.beginPath();g.moveTo(PLOT.center,PLOT.top+9);g.lineTo(PLOT.center,PLOT.top+42);g.stroke();g.restore()
 }
 for(let i=fx.length-1;i>=0;i--){const f=fx[i],t=clock-f.born;if(t>.9){fx.splice(i,1);continue}g.globalAlpha=(1-t/.9);oval(f.x+f.vx*t,f.y+f.vy*t+45*t*t,2.5,2.5,f.c);g.globalAlpha=1}
 const hpos=paintPos(hero.x,hero.y),size=spriteSize*S;
 actor.style.width=size+'px';actor.style.height=size+'px';actor.style.transform='translate3d('+(hpos.x-size*.5)+'px,'+(hpos.y-size*.96)+'px,0) scaleX('+hero.face+')';runner.frame(hero.pose,clock*1000,move?.arcing?clamp((clock-move.t)/move.dur,0,1):undefined);
 for(const c of candidates){const w=Math.max(46,c.shape.w*S),h=Math.max(44,c.shape.h*S),p=paintPos(c.x,c.y);const e=c.el;e.style.width=w+'px';e.style.height=h+'px';e.style.transform='translate3d('+(p.x-w/2)+'px,'+(p.y-h-3)+'px,0)';
 e.style.visibility=p.x+w/2>=0&&p.x-w/2<=W?'visible':'hidden';}
 if(!ui.meter.hidden){const next=Math.round(bodies().reduce((n,b)=>Math.max(n,GROUND-b.bounds.min.y),0));if(heightValue!==next){heightValue=next;ui.height.textContent=(next/45).toFixed(1)+' 블록'}}
}
function loop(t){let dt=prev?Math.min(.05,(t-prev)/1000):.016;prev=t;clock+=dt;update(dt);render();requestAnimationFrame(loop)}
refresh();requestAnimationFrame(loop);
