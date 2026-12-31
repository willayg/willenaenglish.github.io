// A short sound-to-engineering sandbox, isolated from the live reward system.
// Shared Bunny Fox, speech, SFX, Gorges artwork, plants, HUD, and Matter engine.
import {letters} from './phonics.js?v=batfix1';
import {speak,silence,setSound,chime} from './audio.js?v=3';
import {mountRunner} from './runner.js?v=jump4';
import {ringMarkup} from './journey-hud.js?v=1';
import {icon} from './icons.js?v=3';
import {landscape} from './vistas.js?v=seam1';
import {riverPlant} from './river-world.js?v=1';

const {Engine,World,Bodies,Body,Constraint,Composite,Vertices}=window.Matter;
const $=q=>document.querySelector(q),c=$('#world'),g=c.getContext('2d'),actor=$('#actor'),runner=mountRunner(actor,'');
const pan=landscape('a');
const defs={
 b:{key:'b',name:'Beam',w:132,h:24,count:1,color:'#b8875e',rim:'#edc89a',dark:'#795646'},
 w:{key:'w',name:'Wheels',w:48,h:48,r:24,count:2,color:'#698f99',rim:'#c2dfd4',dark:'#395962'},
 s:{key:'s',name:'Supports',w:25,h:62,count:2,color:'#8ba18a',rim:'#d1e0b3',dark:'#4a756a'},
 seat:{key:'',name:'Seat',w:62,h:26,count:0,color:'#a097ab',rim:'#dac9d7',dark:'#615f7b'}
};
const order=['b','w','s'],DISTR='satpmnifewbhrl',seat={id:0,type:'seat',x:0,y:0,a:0},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const track=[[-180,155],[0,190],[390,345],[690,410],[800,425],[865,419],[940,439],[1110,478],[1370,478],[1510,478]];
const finishX=1230,startX=245,GRID=14,AREA={l:-224,r:224,t:-154,b:154},MAX_PARTS=28;
const UI={close:$('#close-sound'),undo:$('#undo'),intro:$('#intro'),result:$('#result'),card:$('#sound-card'),choices:$('#choices'),reward:$('#reward-piece'),count:$('#reward-count'),listen:$('#listen'),prompt:$('#prompt'),hint:$('#hintline'),parts:$('#parts'),toolbar:$('#cart-toolbar'),turn:$('#turn'),remove:$('#remove'),test:$('#test'),run:$('#run-controls'),progress:$('#progress'),mute:$('#mute')};
let W,H,S=1,D=1,OX=0,OY=0,runS=1,runY=0,cam=0,camLast=null;
let target=null,quizEpoch=0,undoStack=[];
let phase='intro',q=0,stock={b:0,w:0,s:0},pieces=[{...seat}],nextId=1,selected=null,rotation=0,drag=null,busy=false,muted=false,lastHint=0,clock=0,prev=0,acc=0,simulation=null;
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cardSvg(type){
 const d=defs[type],size=type==='w'?44:type==='s'?50:64;
 if(type==='w')return '<svg class="part-art" viewBox="0 0 86 66" aria-hidden="true"><circle cx="43" cy="33" r="28" fill="'+d.dark+'" stroke="'+d.rim+'" stroke-width="2"/><circle cx="43" cy="33" r="20" fill="'+d.color+'"/><g stroke="'+d.rim+'" stroke-width="4"><path d="M43 13v40M23 33h40M29 19l28 28M29 47l28-28"/></g><circle cx="43" cy="33" r="7" fill="'+d.dark+'"/><text x="43" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#fff5dd">w</text></svg>';
 let rw=type==='s'?26:76,rh=type==='s'?53:26;
 return '<svg class="part-art" viewBox="0 0 86 66" aria-hidden="true"><rect x="'+(43-rw/2)+'" y="'+(33-rh/2)+'" width="'+rw+'" height="'+rh+'" rx="5" fill="'+d.color+'" stroke="'+d.rim+'" stroke-width="2"/><path d="M'+(43-rw/2+4)+' '+(33+rh/2-4)+'H'+(43+rw/2-4)+'" stroke="'+d.dark+'" stroke-width="5" stroke-linecap="round"/><circle cx="'+(43-rw/2+8)+'" cy="'+(33-rh/2+6)+'" r="2.8" fill="'+d.dark+'"/><circle cx="'+(43+rw/2-8)+'" cy="'+(33-rh/2+6)+'" r="2.8" fill="'+d.dark+'"/><text x="43" y="39" text-anchor="middle" fill="#fff3d7" font-size="19" font-weight="800">'+d.key+'</text></svg>';
}
function sayHint(s){UI.hint.textContent=s}
function count(type){return stock[type]-pieces.filter(p=>p.type===type).length}
function totalStock(){return order.reduce((n,k)=>n+stock[k],0)}
function remember(){undoStack.push(pieces.map(p=>({...p})));if(undoStack.length>40)undoStack.shift()}
function undo(){if(phase!=='build'||drag||!undoStack.length)return;pieces=undoStack.pop();selected=null;refresh();sayHint('')}
function refresh(){
 document.body.dataset.phase=phase;
 UI.card.hidden=phase!=='sound';UI.toolbar.hidden=phase!=='build';UI.run.hidden=phase!=='run';UI.progress.hidden=phase!=='run';
 UI.listen.innerHTML=ringMarkup(1,busy?1:0);UI.listen.disabled=phase!=='sound';
 UI.prompt.textContent=phase==='intro'?'발명 공방':phase==='sound'?'소리를 들어요':phase==='build'?'자유롭게 만들어 봐요':phase==='run'?'문까지 달려요!':phase==='done'?'도착했어요!':'다시 해 볼까요?';
 if(phase==='build'){
  UI.parts.replaceChildren(...order.map(type=>{
   const cell=document.createElement('div');cell.className='part-cell';
   const b=document.createElement('button');b.className='part-button'+(selected?.type===type&&selected.id==null?' selected':'');b.dataset.part=type;b.setAttribute('aria-label',defs[type].name+' '+count(type)+' available');b.innerHTML=cardSvg(type)+'<span class="part-label">'+({b:'차체',w:'바퀴',s:'지지대'})[type]+'</span><span class="part-count">'+count(type)+'</span>';b.classList.toggle('empty',count(type)===0);b.addEventListener('pointerdown',e=>{if(count(type)>0)beginTray(e,type)});b.onclick=()=>{if(count(type)===0)ask(type)};
   const plus=document.createElement('button');plus.className='earn-part';plus.dataset.earn=type;plus.setAttribute('aria-label','Earn '+defs[type].name);plus.textContent='+';plus.disabled=totalStock()>=MAX_PARTS;plus.onclick=()=>ask(type);
   cell.append(b,plus);return cell
  }));
  const current=selected?.id!=null?pieces.find(p=>p.id===selected.id):null;
  UI.turn.disabled=!selected||selected.type==='w';UI.remove.disabled=!current||current.type==='seat';UI.undo.disabled=!undoStack.length;
 }
}
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(W*D);c.height=Math.round(H*D);
 const wide=H<500&&W>H,availW=wide?W-190:W-18,top=wide?92:150,bottom=wide?10:178;
 S=Math.min(availW/472,Math.max(.3,(H-top-bottom)/350),1.7);OX=wide?availW/2:W/2;OY=top+(H-top-bottom)/2;runS=Math.min(W/470,H/540);runY=(H-540*runS)*.48;camLast=null;
}
addEventListener('resize',resize);resize();
function toBuild(x,y){return {x:(x-OX)/S,y:(y-OY)/S}}
function toRun(x,y){return {x:(x-cam)*runS,y:runY+y*runS}}
function localBounds(p){let d=defs[p.type],co=Math.abs(Math.cos(p.a)),si=Math.abs(Math.sin(p.a));return {hw:(d.w*co+d.h*si)/2,hh:(d.w*si+d.h*co)/2}}
function clampPart(p){let {hw,hh}=localBounds(p);p.x=clamp(p.x,AREA.l+hw,AREA.r-hw);p.y=clamp(p.y,AREA.t+hh,AREA.b-hh);return p}
function snap(p){p.x=Math.round(p.x/GRID)*GRID;p.y=Math.round(p.y/GRID)*GRID;return clampPart(p)}
function distance(a,b){const A=localBounds(a),B=localBounds(b);return Math.hypot(Math.max(0,Math.abs(a.x-b.x)-A.hw-B.hw),Math.max(0,Math.abs(a.y-b.y)-A.hh-B.hh))}
function joined(){
 const attached=new Set([0]),frames=pieces.filter(x=>x.type!=='w');
 let changed=true;while(changed){changed=false;for(const p of frames)if(!attached.has(p.id)&&frames.some(a=>attached.has(a.id)&&distance(a,p)<=9)){attached.add(p.id);changed=true}}
 for(const p of pieces.filter(p=>p.type==='w'))if(frames.some(a=>attached.has(a.id)&&distance(a,p)<=8))attached.add(p.id);
 return attached;
}
function valid(p){
 let b=localBounds(p);
 if(p.x-b.hw<AREA.l-1||p.x+b.hw>AREA.r+1||p.y-b.hh<AREA.t-1||p.y+b.hh>AREA.b+1)return false;
 // No duplicate overlapping wheels or exact duplicate beams. Slight overlaps
 // between different structural parts create a welded joint, like a toy kit.
 return !pieces.some(x=>x.id!==p.id&&x.type===p.type&&Math.hypot(x.x-p.x,x.y-p.y)<(p.type==='w'?36:12))
}
async function listen(){
 if(phase!=='sound'||muted||busy||!target)return;const epoch=quizEpoch,key=target;UI.listen.classList.add('speaking');const ok=await speak([letters[key].sound]);if(epoch!==quizEpoch)return;UI.listen.classList.remove('speaking');
 if(ok===false&&phase==='sound')sayHint('소리를 다시 들어 보세요')
}
function ask(type){
 if(phase!=='build'||drag||!defs[type]||totalStock()>=MAX_PARTS)return;
 target=type;quizEpoch++;phase='sound';busy=false;sayHint('');UI.reward.innerHTML=cardSvg(type).replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'');UI.count.textContent='맞히면 부품 +1';
 let options=shuffle([type,...shuffle([...new Set(DISTR)].filter(l=>l!==type)).slice(0,2)]);
 UI.choices.replaceChildren(...options.map(l=>{const b=document.createElement('button');b.className='sound-pick';b.textContent=l;b.dataset.letter=l;b.setAttribute('aria-label',l);b.onclick=()=>answer(l,b);return b}));refresh();listen();
}
function closeQuiz(){
 if(phase!=='sound')return;quizEpoch++;silence();target=null;busy=false;UI.listen.classList.remove('speaking');phase='build';refresh();sayHint('부품을 끌어다 놓아요 · + 더 얻기')
}
function answer(l,b){
 if(phase!=='sound'||busy)return;busy=true;silence();const epoch=quizEpoch,key=target;
 if(l!==key){b.classList.add('wrong');chime('wrong');setTimeout(()=>{if(epoch!==quizEpoch)return;b.classList.remove('wrong');busy=false;listen()},500);return}
 b.classList.add('correct');chime('correct');stock[key]++;q++;UI.count.textContent='+1 ✓';setTimeout(()=>{if(epoch!==quizEpoch)return;closeQuiz();selected={type:key,id:null};rotation=0;refresh();sayHint('부품을 끌어다 놓아요!')},470);
}
UI.close.onclick=closeQuiz;
function beginTray(e,type){
 if(phase!=='build'||count(type)<=0||drag)return;e.preventDefault();selected={type,id:null};rotation=0;
 const p=toBuild(e.clientX,e.clientY);
 drag={type,id:null,x:p.x,y:p.y,a:rotation,pid:e.pointerId,fromTray:true,moved:false,sx:e.clientX,sy:e.clientY};
 // Keep the input element alive during capture; refresh only after release.
 for(const b of UI.parts.querySelectorAll('.part-button'))b.classList.toggle('selected',b.dataset.part===type);
 UI.turn.disabled=type==='w';UI.remove.disabled=true;
 e.currentTarget.setPointerCapture(e.pointerId);
}
function hit(p,x,y){let dx=x-p.x,dy=y-p.y,co=Math.cos(p.a),si=Math.sin(p.a),d=defs[p.type];return p.type==='w'?Math.hypot(dx,dy)<=d.r+10/S:Math.abs(dx*co+dy*si)<=d.w/2+9/S&&Math.abs(-dx*si+dy*co)<=d.h/2+9/S}
function beginCanvas(e){
 if(phase!=='build'||drag)return;const p=toBuild(e.clientX,e.clientY);const item=[...pieces].reverse().find(x=>hit(x,p.x,p.y));
 if(item){selected={type:item.type,id:item.id};drag={...item,pid:e.pointerId,fromTray:false,moved:false,sx:e.clientX,sy:e.clientY,dx:p.x-item.x,dy:p.y-item.y};}
 else if(selected?.id==null&&selected?.type&&count(selected.type)>0){drag={type:selected.type,id:null,x:p.x,y:p.y,a:rotation,pid:e.pointerId,moved:true,sx:e.clientX,sy:e.clientY}}
 else {selected=null;refresh();return}
 c.setPointerCapture(e.pointerId);e.preventDefault()
}
function movePointer(e){if(!drag||drag.pid!==e.pointerId)return;let p=toBuild(e.clientX,e.clientY);drag.x=p.x-(drag.dx||0);drag.y=p.y-(drag.dy||0);if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6)drag.moved=true;e.preventDefault()}
function finishPointer(e,cancel=false){
 if(!drag||drag.pid!==e.pointerId)return;let d=drag;drag=null;
 if(cancel){refresh();return}
 if(d.fromTray&&!d.moved){selected={type:d.type,id:null};refresh();return}
 if(d.id!=null&&!d.moved){refresh();return}
 const raw=toBuild(e.clientX,e.clientY);
 if(raw.x<AREA.l-45||raw.x>AREA.r+45||raw.y<AREA.t-45||raw.y>AREA.b+45){refresh();return}
 let n=snap({type:d.type,id:d.id??nextId,x:d.x,y:d.y,a:d.a});
 if(!valid(n)){sayHint('다른 곳에 붙여 보세요');refresh();return}
 remember();if(d.id==null){pieces.push(n);nextId++;chime('star')}
 else Object.assign(pieces.find(p=>p.id===n.id),n);
 selected={type:n.type,id:n.id};sayHint(joined().has(n.id)?'잘 붙었어요!':'차체 가까이에 붙여 보세요');refresh()
}
function rotate(){
 if(phase!=='build'||!selected||selected.type==='w')return;
 if(selected.id==null){rotation+=Math.PI/2;return}
 const item=pieces.find(p=>p.id===selected.id);if(item){const n=clampPart({...item,a:item.a+Math.PI/2});if(valid(n)){remember();Object.assign(item,n)}refresh()}
}
function remove(){if(selected?.id){remember();pieces=pieces.filter(p=>p.id!==selected.id);selected=null;sayHint('');refresh()}}
UI.parts.addEventListener('pointermove',movePointer);UI.parts.addEventListener('pointerup',e=>finishPointer(e));UI.parts.addEventListener('pointercancel',e=>finishPointer(e,true));
c.addEventListener('pointerdown',beginCanvas);c.addEventListener('pointermove',movePointer);c.addEventListener('pointerup',e=>finishPointer(e));c.addEventListener('pointercancel',e=>finishPointer(e,true));
function bindAction(el,fn){let lastTouch=-Infinity;el.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!el.disabled){e.preventDefault();lastTouch=performance.now();fn()}});el.addEventListener('click',()=>{if(performance.now()-lastTouch>500&&!el.disabled)fn()})}
bindAction(UI.turn,rotate);bindAction(UI.remove,remove);bindAction(UI.undo,undo);UI.listen.onclick=listen;

function groundAt(x){for(let i=1;i<track.length;i++){const [a,y]=track[i-1],[b,z]=track[i];if(x<=b)return mix(y,z,clamp((x-a)/(b-a),0,1))}return track.at(-1)[1]}
function createTerrain(engine){
 const terrain=[];for(let i=1;i<track.length;i++){const [a,y]=track[i-1],[b,z]=track[i];let verts=[{x:a,y},{x:b,y:z},{x:b,y:850},{x:a,y:850}];let ctr=Vertices.centre(verts);terrain.push(Bodies.fromVertices(ctr.x,ctr.y,[verts],{isStatic:true,friction:.88,frictionStatic:1.1,label:'terrain'}))}World.add(engine.world,terrain)
}
function bodyFor(p,x,y,group=0){
 const d=defs[p.type],opts={angle:p.a,friction:p.type==='w'?1:.85,frictionStatic:1.1,restitution:.015,density:p.type==='w'?.002:.0015,frictionAir:p.type==='w'?.003:.004,collisionFilter:{group},label:p.type};
 const b=p.type==='w'?Bodies.circle(x,y,d.r,opts,32):Bodies.rectangle(x,y,d.w,d.h,opts);b.plugin={spec:p};return b
}
function launch(){
 if(phase!=='build'||drag)return;silence();selected=null;
 const eng=Engine.create({positionIterations:10,velocityIterations:8,constraintIterations:5,enableSleeping:false});eng.gravity.y=1;createTerrain(eng);
 const attached=joined(),group=Body.nextGroup(true);
 // Place all components above the starting slope, then let gravity settle them.
 let baseY=Infinity;
 for(const p of pieces){const {hw,hh}=localBounds(p);baseY=Math.min(baseY,groundAt(startX+p.x-hw)-p.y-hh)}
 baseY-=4;
 const rigid=pieces.filter(p=>p.type!=='w'&&attached.has(p.id)).map(p=>bodyFor(p,startX+p.x,baseY+p.y,group));
 const fixedSeat=rigid.find(b=>b.plugin.spec.type==='seat');
 const chassis=rigid.length===1?rigid[0]:Body.create({parts:[...rigid],friction:.86,frictionStatic:1.1,frictionAir:.005,collisionFilter:{group},label:'chassis'});
 World.add(eng.world,chassis);const others=[];
 for(const p of pieces){
  if(p.type!=='w'&&attached.has(p.id))continue;
  const wheel=bodyFor(p,startX+p.x,baseY+p.y,attached.has(p.id)?group:0);others.push(wheel);World.add(eng.world,wheel);
  if(p.type==='w'&&attached.has(p.id)){
   // Point A is fixed in the chassis coordinate system, point B at the wheel's
   // center. The wheel is free to rotate around the axle under real friction.
   const axle=Constraint.create({bodyA:chassis,pointA:{x:wheel.position.x-chassis.position.x,y:wheel.position.y-chassis.position.y},bodyB:wheel,pointB:{x:0,y:0},length:0,stiffness:.98,damping:.08,render:{visible:false}});
   World.add(eng.world,axle)
  }
 }
 simulation={eng,rigid,chassis,seat:fixedSeat,others,start:clock,lastX:chassis.position.x,lastMove:clock,flippedAt:null,maxX:0};
 phase='run';acc=0;cam=0;refresh();sayHint('');UI.progress.querySelector('span').style.width='0%'
}
function result(success){
 if(phase!=='run')return;phase=success?'done':'retry';refresh();
 $('#result-title').textContent=success?'도착!':'앗, 다시!';
 $('#result-copy').textContent=success?'자동차가 무사히 도착했어요!':'부품의 위치를 바꾸고 다시 출발해요.';
 sayHint('');chime(success?'complete':'wrong');if(success){setTimeout(()=>{if(phase==='done')UI.result.hidden=false},700)}else UI.result.hidden=false;
}
function backToBuild(){if(phase==='run'&&simulation&&clock-simulation.start<.55)return;phase='build';simulation=null;UI.result.hidden=true;cam=0;acc=0;selected=null;refresh();sayHint('다른 모양으로 다시 만들어 봐요')}
function reset(){
 quizEpoch++;target=null;undoStack=[];silence();UI.result.hidden=true;UI.intro.hidden=false;q=0;stock={b:0,w:0,s:0};pieces=[{...seat}];nextId=1;selected=null;drag=null;rotation=0;busy=false;simulation=null;phase='intro';refresh();sayHint('')
}
// Touch browsers can suppress the synthesized click immediately after a part drag.
UI.test.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){e.preventDefault();launch()}});UI.test.onclick=launch;$('#retry').onclick=$('#again').onclick=backToBuild;
$('#start').onclick=()=>{UI.intro.hidden=true;phase='build';refresh();sayHint('부품을 눌러 소리 맞히기 · + 더 얻기')};$('#home').innerHTML=icon('home');$('#home').onclick=()=>{silence();history.length>1?history.back():location.assign('./')};
UI.mute.innerHTML=icon('sound');UI.mute.onclick=()=>{muted=!muted;setSound(!muted);UI.mute.innerHTML=icon(muted?'mute':'sound');UI.mute.setAttribute('aria-label',muted?'Unmute':'Mute');if(!muted)listen()};
$('#reset').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg>';$('#reset').onclick=()=>{if(phase==='sound'){closeQuiz();return}if(phase==='build'){remember();pieces=[{...seat}];selected=null;drag=null;refresh();sayHint('다시 만들어 봐요')}else reset()};

function line(pts,col,w=2){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function poly(pts,col){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill()}
function circle(x,y,r,col,stroke,w=1.5){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function rr(x,y,w,h,r,col,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.8;g.stroke()}}
function partArt(p,x=p.x,y=p.y,a=p.a,alpha=1,highlight=false){
 let d=defs[p.type];g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=alpha;
 if(p.type==='w'){
  circle(0,0,d.r,d.dark,highlight?'#fff4b8':d.rim,highlight?3:1.8);circle(0,0,d.r-6,d.color);for(let i=0;i<8;i++){let a=i*Math.PI/4;line([[Math.cos(a)*6,Math.sin(a)*6],[Math.cos(a)*17,Math.sin(a)*17]],d.rim,3.2)}circle(0,0,8,d.dark);g.font='800 11px system-ui';g.fillStyle='#fff3d8';g.textAlign='center';g.textBaseline='middle';g.fillText('w',0,0)
 }else{
  let w=d.w,h=d.h;rr(-w/2,-h/2,w,h,4,d.color,highlight?'#fff6cb':d.rim);poly([[-w/2+2,-h/2+2],[w/2-2,-h/2+2],[w/2-5,-h/2+6],[-w/2+5,-h/2+6]],d.rim);
  line([[-w/2+5,h/2-4],[w/2-5,h/2-4]],d.dark,3);for(let x=-w/2+7;x<w/2;x+=w-14)circle(x,0,3.1,d.dark,d.rim);
  g.font='800 '+Math.min(20,h*.66)+'px system-ui';g.fillStyle='#fff3dc';g.textAlign='center';g.textBaseline='middle';if(p.type==='seat'){g.fillStyle='#514e65';g.fillText('⌁',0,0)}else g.fillText(d.key,0,0)
 }
 g.restore()
}
function sprite(x,y,size,angle=0,pose='idle'){
 actor.style.width=size+'px';actor.style.height=size+'px';actor.style.transform='translate3d('+(x-size/2)+'px,'+(y-size*.96)+'px,0) rotate('+angle+'rad)';runner.frame(pose,clock)
}
function buildArt(){
 g.translate(OX,OY);g.scale(S,S);
 // An illustrated assembly board with temporary, non-blocking first-build animation.
 rr(AREA.l-9,AREA.t-9,AREA.r-AREA.l+18,AREA.b-AREA.t+18,16,'#244c53d9','#c7dabe');
 for(let x=AREA.l;x<=AREA.r;x+=GRID)for(let y=AREA.t;y<=AREA.b;y+=GRID)circle(x,y,GRID===14?.8:1.5,'#dbe5c95c');
 let connected=joined();
 for(const p of pieces){if(drag?.id===p.id)continue;partArt(p,p.x,p.y,p.a,connected.has(p.id)?1:.58,selected?.id===p.id)}
 if(drag){let p=snap({...drag});partArt(p,p.x,p.y,p.a,.78,valid(p))}
 const p=drag?.id===0?snap({...drag}):pieces[0];let pos={x:OX+p.x*S,y:OY+(p.y-13)*S};sprite(pos.x,pos.y,59*S,p.a);
 g.fillStyle='#f5ebd0';g.font='700 12px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('발명 공방 · Workshop',0,AREA.b+25)
}
function courseArt(){
 let s=simulation,cv=runS;g.translate(-cam*cv,runY);g.scale(cv,cv);
 const l=cam-100,r=cam+W/cv+100,visible=track.filter(([x],i)=>x>=l-400&&x<=r+400);
 let points=[[l,groundAt(l)],...visible.filter(([x])=>x>l&&x<r),[r,groundAt(r)]];
 poly([...points,[r,950],[l,950]],'#45756c');let low=points.map(([x,y])=>[x,y+15]);poly([...points,...low.reverse()],'#a6c598');line(points,'#f1e7b3',4);
 for(let i=Math.floor(l/95);i<Math.ceil(r/95);i++){const x=i*95+30,y=groundAt(x);if(x>finishX-50&&x<finishX+50)continue;riverPlant(g,x,y-2,Math.abs(i+11),13,.44);line([[x,y+28],[x+16,y+37],[x+3,y+55]],'#355e5e55',1.8)}
 // An ancient portal waiting at the end of the trail.
 const gy=groundAt(finishX),x=finishX;g.save();g.translate(x,gy);
 rr(-35,-89,70,89,33,'#3e6270','#b8d4b6');rr(-26,-79,52,79,26,'#9dded7','#e3edc8');
 if(phase==='done'){const glow=g.createRadialGradient(0,-48,5,0,-48,77);glow.addColorStop(0,'#fff7c8bb');glow.addColorStop(1,'#fff7c800');circle(0,-48,77,glow);for(let i=0;i<12;i++){let a=i*Math.PI/6+clock*.8;circle(Math.cos(a)*45,-48+Math.sin(a)*57,2.7,'#fff2bc')}}circle(0,-83,8,'#fff2a8');line([[-40,0],[40,0]],'#f7e7b4',4);g.restore();
 if(s){for(const b of s.rigid)partArt(b.plugin.spec,b.position.x,b.position.y,b.angle);for(const b of s.others)partArt(b.plugin.spec,b.position.x,b.position.y,b.angle);
  const seat=s.seat,pos=toRun(seat.position.x,seat.position.y-13);sprite(pos.x,pos.y,62*cv,seat.angle,'idle')
 }else sprite(W*.24,H*.72,74)
}
function render(){
 const bg=phase==='run'||simulation?Math.round(cam/12)/100:0;if(camLast!==bg){pan(bg);camLast=bg}
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
 if(phase==='build'||phase==='sound')buildArt();
 else if(simulation)courseArt();
 else{g.translate(0,0);let base=H*.79;rr(0,base,W,H-base+30,3,'#789b81');line([[0,base],[W,base]],'#e2e8b6',3);for(let x=28;x<W;x+=95)riverPlant(g,x,base,Math.floor(x/95)+7,12,.6);sprite(W*.22,base,80)}
}
function loop(t){
 let dt=prev?Math.min(.05,(t-prev)/1000):.016;prev=t;clock+=dt;
 if(phase==='run'&&simulation){
  const s=simulation;acc=Math.min(acc+dt*1000,60);while(acc>=1000/60){Engine.update(s.eng,1000/60);acc-=1000/60}
  let x=s.chassis.position.x,y=s.chassis.position.y,angle=Math.atan2(Math.sin(s.chassis.angle),Math.cos(s.chassis.angle));let span=W/runS;
  cam=mix(cam,clamp(x-span*.40,-35,Math.max(1510-span,-35)),1-Math.exp(-dt*6));
  s.maxX=Math.max(s.maxX,x);UI.progress.querySelector('span').style.width=clamp((s.maxX-startX)/(finishX-startX)*100,0,100)+'%';
  if(x>s.lastX+9){s.lastX=x;s.lastMove=clock}
  if(Math.abs(angle)>1.7){s.flippedAt??=clock}else s.flippedAt=null;
  if(s.seat.position.x>=finishX-25){result(true)}
  else if(y>650||x<-130||clock-s.start>22||(clock-s.start>4&&clock-s.lastMove>3.3)||(s.flippedAt&&clock-s.flippedAt>1.9)){result(false)}
 }
 render();requestAnimationFrame(loop)
}
refresh();requestAnimationFrame(loop);


