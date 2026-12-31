// A short sound-to-engineering sandbox, isolated from the live reward system.
// Shared Bunny Fox, speech, SFX, Gorges artwork, plants, HUD, and Matter engine.
import {letters} from './phonics.js?v=batfix1';
import {speak,silence,setSound,chime} from './audio.js?v=3';
import {mountRunner} from './runner.js?v=jump4';
import {ringMarkup} from './journey-hud.js?v=1';
import {icon} from './icons.js?v=3';
import {landscape} from './vistas.js?v=seam1';
import {riverPlant} from './river-world.js?v=1';
const PLAYGROUND=document.body.dataset.playground==='true';
const {playgroundTrack,playPlatforms,starter,playGround,waterAt,playWalk,paintPlayground,playForces,MAP_WIDTH}=PLAYGROUND?await import('./inventor-playground-world.js?v=forest1'):{};

const {Engine,World,Bodies,Body,Constraint,Composite,Vertices}=window.Matter;
const $=q=>document.querySelector(q),c=$('#world'),g=c.getContext('2d'),actor=$('#actor'),runner=mountRunner(actor,'');
const pan=landscape('a');
const defs={
 b:{key:'b',name:'Beam',w:132,h:24,count:1,color:'#b8875e',rim:'#edc89a',dark:'#795646'},
 w:{key:'w',name:'Wheels',w:48,h:48,r:24,count:2,color:'#698f99',rim:'#c2dfd4',dark:'#395962'},
 s:{key:'s',name:'Supports',w:25,h:62,count:2,color:'#8ba18a',rim:'#d1e0b3',dark:'#4a756a'},
 p:{key:'p',name:'Plate',w:76,h:16,color:'#b6b2a0',rim:'#f2e6b9',dark:'#6b807b'},
 h:{key:'h',name:'Weight',w:42,h:42,color:'#777d9a',rim:'#b3badb',dark:'#484d72'},
 m:{key:'m',name:'Motor',w:48,h:38,color:'#c88d5c',rim:'#fae7a5',dark:'#82583d'},
 f:{key:'f',name:'Float',w:88,h:34,color:'#71bbbd',rim:'#d4f4db',dark:'#3e808c'},
 l:{key:'l',name:'Lift pod',w:50,h:68,color:'#d599bb',rim:'#ffe5c7',dark:'#98679f'},
 v:{key:'v',name:'Fan',w:48,h:48,color:'#91aaa2',rim:'#e2e5b7',dark:'#4d807c'},
 a:{key:'a',name:'Anchor foot',w:44,h:46,color:'#9a9ea3',rim:'#d5d3bd',dark:'#556770'},
 seat:{key:'',name:'Seat',w:62,h:26,count:0,color:'#a097ab',rim:'#dac9d7',dark:'#615f7b'}
};
const order=PLAYGROUND?['b','w','s','p','h','m','f','l','v','a']:['b','w','s','p','h','m'],labels={b:'차체',w:'바퀴',s:'지지대',p:'판자',h:'추',m:'모터',f:'부표',l:'풍선',v:'팬',a:'고정발'},DISTR='satpmnifewbhrl',seat={id:0,type:'seat',x:0,y:0,a:0},clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const track=PLAYGROUND?playgroundTrack:[[-180,155],[0,190],[390,345],[690,410],[800,425],[865,419],[940,439],[1110,478],[1370,478],[1510,478]];
const finishX=1230,startX=245,GRID=14,AREA={l:-224,r:224,t:-154,b:154},MAX_PARTS=PLAYGROUND?40:32;
const control={dir:0,up:false,anchor:false};let runStart=startX,buildEnteredAt=-Infinity;
const UI={close:$('#close-sound'),undo:$('#undo'),intro:$('#intro'),result:$('#result'),card:$('#sound-card'),choices:$('#choices'),reward:$('#reward-piece'),count:$('#reward-count'),listen:$('#listen'),prompt:$('#prompt'),hint:$('#hintline'),parts:$('#parts'),toolbar:$('#cart-toolbar'),turn:$('#turn'),remove:$('#remove'),test:$('#test'),run:$('#run-controls'),progress:$('#progress'),mute:$('#mute')};
let W,H,S=1,D=1,OX=0,OY=0,runS=1,runY=0,cam=0,camLast=null;
let target=null,quizEpoch=0,undoStack=[],activeFind=null;
const MAP_W=PLAYGROUND?MAP_WIDTH:6450,MAP_H=PLAYGROUND?790:560,hero={x:135,y:470,face:1,pose:'idle'},hunt={cam:0,scale:1,y:0,parts:[],move:null,held:null,fx:[],lastX:135};
const emptyStock=()=>PLAYGROUND?{...starter}:Object.fromEntries(order.map(k=>[k,0]));
const mapGround=x=>PLAYGROUND?playWalk(x):468+19*Math.sin(x/425)+13*Math.sin(x/153);
const platforms=PLAYGROUND?playPlatforms:Array.from({length:18},(_,i)=>({x:380+i*335,y:mapGround(380+i*335)-84-(i%3)*28,w:155+(i%4)*12}));
const platformY=(p,x)=>p.height?p.height(x):p.y;
const mapSurface=(x,y)=>{const p=platforms.filter(p=>Math.abs(x-p.x)<p.w/2&&Math.abs(y-platformY(p,x))<70).sort((a,b)=>Math.abs(y-platformY(a,x))-Math.abs(y-platformY(b,x)))[0];return p?platformY(p,x):mapGround(x)};
function spawnMap(){
 const kinds=Array.from({length:PLAYGROUND?13:8},()=>shuffle(order)).flat();
 // A couple of useful parts near the entrance; the remaining 48 are scattered.
 const bi=kinds.indexOf('b');[kinds[0],kinds[bi]]=[kinds[bi],kinds[0]];
 const wi=kinds.indexOf('w');[kinds[1],kinds[wi]]=[kinds[wi],kinds[1]];
 hunt.parts=kinds.map((type,id)=>{let x=220+id*(PLAYGROUND?(MAP_W-440)/kinds.length:125)+Math.sin(id*6.71)*30,y=mapGround(x);const choices=platforms.filter(p=>Math.abs(p.x-x)<p.w/2-24);if(choices.length&&id>2&&id%3!==0){const p=choices[Math.floor(Math.random()*choices.length)];y=platformY(p,x)}return {id,type,x,y,taken:false}});
 hero.x=135;hero.y=mapGround(hero.x);hero.face=1;hero.pose='idle';hunt.cam=0;hunt.move=hunt.held=activeFind=null;hunt.fx=[];
}
function huntCoords(x,y){return{x:(x-hunt.cam)*hunt.scale,y:hunt.y+y*hunt.scale}}
function fromHunt(x,y){return{x:x/hunt.scale+hunt.cam,y:(y-hunt.y)/hunt.scale}}
function mapTarget(x,y,part=null){
 const fx=clamp(x,40,MAP_W-35),fy=y==null?mapGround(fx):y;
 hero.face=fx>=hero.x?1:-1;
 const distance=Math.abs(fx-hero.x);const arc=Math.abs(fy-hero.y)>20||(Math.abs(hero.y-mapGround(hero.x))>20);
 hunt.held=null;hunt.move={x0:hero.x,y0:hero.y,x:fx,y:fy,t:clock,d:clamp(Math.max(distance/380,Math.abs(fy-hero.y)/270),.2,1.7),arc,part};
}
function enterHunt(){
 if(drag||phase==='sound'||(PLAYGROUND&&phase==='run'&&simulation&&clock-simulation.start<.7))return;silence();if(PLAYGROUND&&simulation){hero.x=clamp(simulation.seat.position.x,40,MAP_W-35);hero.y=mapSurface(hero.x,simulation.seat.position.y+22);hunt.cam=clamp(hero.x-W/hunt.scale*.45,0,Math.max(0,MAP_W-W/hunt.scale))}simulation=null;UI.result.hidden=true;phase='hunt';selected=null;hunt.held=hunt.move=null;refresh();sayHint(PLAYGROUND?'어디든 탐험해요 · 공방에서 발명품 만들기':q?'':'부품을 찾아 눌러요');
}
function enterBuilder(){
 if(phase!=='hunt')return;hunt.held=hunt.move=null;hero.pose='idle';phase='build';buildEnteredAt=performance.now();selected=null;refresh();sayHint('부품을 끌어다 놓아요');
}
function respawn(part){
 const x0=part.x,visible=W/hunt.scale,free=hunt.parts.filter(p=>!p.taken&&p.id!==part.id);
 const sites=Array.from({length:Math.floor((MAP_W-200)/100)},(_,i)=>140+i*100).filter(x=>Math.abs(x-hero.x)>Math.max(700,visible*1.2)&&Math.abs(x-x0)>700&&free.every(p=>Math.abs(x-p.x)>75));
 const x=sites.length?sites[Math.floor(Math.random()*sites.length)]:clamp(x0+(x0<MAP_W/2?1800:-1800),80,MAP_W-80);
 part.x=x;const ledge=platforms.find(p=>Math.abs(p.x-x)<p.w/2-25);part.y=ledge&&Math.random()<.6?platformY(ledge,x):mapGround(x);
}

let phase='intro',q=0,stock=emptyStock(),pieces=[{...seat}],nextId=1,selected=null,rotation=0,drag=null,busy=false,muted=false,lastHint=0,clock=0,prev=0,acc=0,simulation=null;
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function cardSvg(type){
 const d=defs[type],size=type==='w'?44:type==='s'?50:64;
 if(type==='l')return '<svg class="part-art" viewBox="0 0 86 66"><ellipse cx="43" cy="26" rx="22" ry="24" fill="'+d.color+'" stroke="'+d.rim+'" stroke-width="2.5"/><ellipse cx="37" cy="17" rx="7" ry="13" fill="'+d.rim+'" opacity=".35"/><path d="M32 45l6 13h10l6-13" fill="none" stroke="'+d.dark+'" stroke-width="3"/><rect x="34" y="56" width="18" height="7" rx="3" fill="'+d.dark+'"/></svg>';
 if(type==='v')return '<svg class="part-art" viewBox="0 0 86 66"><rect x="17" y="8" width="52" height="50" rx="12" fill="'+d.dark+'" stroke="'+d.rim+'" stroke-width="3"/><g fill="'+d.color+'"><path d="M43 33Q15 2 29 19Q34 30 43 33M43 33Q71 2 57 19Q52 30 43 33M43 33Q71 64 57 47Q52 36 43 33M43 33Q15 64 29 47Q34 36 43 33"/></g><circle cx="43" cy="33" r="7" fill="'+d.rim+'"/></svg>';
 if(type==='f')return '<svg class="part-art" viewBox="0 0 86 66"><rect x="7" y="18" width="72" height="32" rx="15" fill="'+d.color+'" stroke="'+d.rim+'" stroke-width="3"/><path d="M17 39q26 8 52 0M23 20v28M63 20v28" fill="none" stroke="'+d.dark+'" stroke-width="3"/><circle cx="43" cy="26" r="3" fill="'+d.rim+'"/></svg>';
 if(type==='a')return '<svg class="part-art" viewBox="0 0 86 66"><path d="M29 8h28v34h12v17H17V42h12z" fill="'+d.color+'" stroke="'+d.rim+'" stroke-width="3"/><path d="M18 52h50M31 19h24" stroke="'+d.dark+'" stroke-width="4"/><circle cx="43" cy="30" r="6" fill="'+d.dark+'"/></svg>';
 if(type==='w')return '<svg class="part-art" viewBox="0 0 86 66" aria-hidden="true"><circle cx="43" cy="33" r="28" fill="'+d.dark+'" stroke="'+d.rim+'" stroke-width="2"/><circle cx="43" cy="33" r="20" fill="'+d.color+'"/><g stroke="'+d.rim+'" stroke-width="4"><path d="M43 13v40M23 33h40M29 19l28 28M29 47l28-28"/></g><circle cx="43" cy="33" r="7" fill="'+d.dark+'"/><text x="43" y="36" text-anchor="middle" font-size="10" font-weight="800" fill="#fff5dd">w</text></svg>';
 let rw=Math.min(76,d.w*.85),rh=Math.min(53,d.h*.85);if(type==='b')rw=76;
 return '<svg class="part-art" viewBox="0 0 86 66" aria-hidden="true"><rect x="'+(43-rw/2)+'" y="'+(33-rh/2)+'" width="'+rw+'" height="'+rh+'" rx="5" fill="'+d.color+'" stroke="'+d.rim+'" stroke-width="2"/><path d="M'+(43-rw/2+4)+' '+(33+rh/2-4)+'H'+(43+rw/2-4)+'" stroke="'+d.dark+'" stroke-width="5" stroke-linecap="round"/><circle cx="'+(43-rw/2+8)+'" cy="'+(33-rh/2+6)+'" r="2.8" fill="'+d.dark+'"/><circle cx="'+(43+rw/2-8)+'" cy="'+(33-rh/2+6)+'" r="2.8" fill="'+d.dark+'"/><text x="43" y="39" text-anchor="middle" fill="#fff3d7" font-size="19" font-weight="800">'+d.key+'</text></svg>';
}
function sayHint(s){UI.hint.textContent=s}
const huntHud=$('#hunt-hud'),huntControls=$('#hunt-controls'),inventory=$('#hunt-inventory');
function count(type){return stock[type]-pieces.filter(p=>p.type===type).length}
function totalStock(){return order.reduce((n,k)=>n+stock[k],0)}
function remember(){undoStack.push(pieces.map(p=>({...p})));if(undoStack.length>40)undoStack.shift()}
function undo(){if(phase!=='build'||drag||!undoStack.length)return;pieces=undoStack.pop();selected=null;refresh();sayHint('')}
function refresh(){
 document.body.dataset.phase=phase;
 UI.card.hidden=phase!=='sound';UI.toolbar.hidden=phase!=='build';UI.run.hidden=phase!=='run';UI.progress.hidden=phase!=='run'||PLAYGROUND;huntHud.hidden=phase!=='hunt';huntControls.hidden=phase!=='hunt';$('#to-hunt').hidden=phase!=='build';
 UI.listen.innerHTML=ringMarkup(1,busy?1:0);UI.listen.disabled=phase!=='sound';
 if(PLAYGROUND){$('#drive-anchor').disabled=!(simulation?.anchors);$('#drive-anchor').classList.toggle('pressed',control.anchor)}
 UI.prompt.textContent=phase==='intro'?'발명 공방':phase==='hunt'?'부품을 찾아요':phase==='sound'?'소리를 들어요':phase==='build'?'자유롭게 만들어 봐요':phase==='run'?(PLAYGROUND?'발명품을 움직여요':'문까지 달려요!'):phase==='done'?'도착했어요!':'다시 해 볼까요?';
 if(phase==='hunt'){
  inventory.replaceChildren(...order.map(type=>{let cell=document.createElement('div');cell.className='inventory-chip';cell.innerHTML=cardSvg(type).replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'')+'<span>'+count(type)+'</span>';cell.setAttribute('aria-label',defs[type].name+' '+count(type));return cell}));
  $('#map-count').textContent=PLAYGROUND?totalStock()+' parts · 부품':hunt.parts.filter(p=>p.taken).length+' / '+hunt.parts.length;
 }
 if(phase==='build'){
  UI.parts.replaceChildren(...order.map(type=>{
   const cell=document.createElement('div');cell.className='part-cell';
   const b=document.createElement('button');b.className='part-button'+(selected?.type===type&&selected.id==null?' selected':'');b.dataset.part=type;b.setAttribute('aria-label',defs[type].name+' '+count(type)+' available');b.innerHTML=cardSvg(type)+'<span class="part-label">'+labels[type]+'</span><span class="part-count">'+count(type)+'</span>';b.classList.toggle('empty',count(type)===0);b.disabled=count(type)===0;b.addEventListener('pointerdown',e=>{if(count(type)>0)beginTray(e,type)});
   cell.append(b);return cell
  }));
  const current=selected?.id!=null?pieces.find(p=>p.id===selected.id):null;
  UI.turn.disabled=!selected||selected.type==='w';UI.remove.disabled=!current||current.type==='seat';UI.undo.disabled=!undoStack.length;
 }
}
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.5);c.width=Math.round(W*D);c.height=Math.round(H*D);
 const wide=H<500&&W>H,availW=wide?W-(PLAYGROUND?212:190):W-18,top=wide?92:135,bottom=wide?10:(PLAYGROUND?230:258);
 S=Math.min(availW/472,Math.max(.3,(H-top-bottom)/350),1.7);OX=wide?availW/2:W/2;OY=top+(H-top-bottom)/2;runS=Math.min(W/(PLAYGROUND?580:470),H/(PLAYGROUND?590:540));runY=(H-540*runS)*.48;hunt.scale=Math.min(W/(PLAYGROUND?540:420),H/MAP_H);hunt.y=(H-MAP_H*hunt.scale)*.5-(wide?28:0);hunt.cam=clamp(hero.x-W/hunt.scale*.44,0,Math.max(0,MAP_W-W/hunt.scale));camLast=null;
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
function ask(part){
 if(phase!=='hunt'||part.taken||!defs[part.type])return;
 const type=part.type;activeFind=part;hunt.move=hunt.held=null;hero.pose='idle';target=type;quizEpoch++;phase='sound';busy=false;sayHint('');UI.reward.innerHTML=cardSvg(type).replace(/<text\b[^>]*>[\s\S]*?<\/text>/g,'');UI.count.textContent='맞히면 부품을 얻어요';
 let options=shuffle([type,...shuffle([...new Set(DISTR)].filter(l=>l!==type)).slice(0,2)]);
 UI.choices.replaceChildren(...options.map(l=>{const b=document.createElement('button');b.className='sound-pick';b.textContent=l;b.dataset.letter=l;b.setAttribute('aria-label',l);b.onclick=()=>answer(l,b);return b}));refresh();listen();
}
function closeQuiz(){
 if(phase!=='sound')return;quizEpoch++;silence();target=null;busy=false;activeFind=null;UI.listen.classList.remove('speaking');phase='hunt';refresh();sayHint('')
}
function answer(l,b){
 if(phase!=='sound'||busy)return;busy=true;silence();const epoch=quizEpoch,key=target;
 if(l!==key){b.classList.add('wrong');chime('wrong');const found=activeFind;UI.count.textContent='다른 곳으로 사라졌어요!';setTimeout(()=>{if(epoch!==quizEpoch)return;if(found){hunt.fx.push({x:found.x,y:found.y-32,t:clock,key:found.type,wrong:true});respawn(found)}closeQuiz();sayHint('다른 부품을 찾아요!')},650);return}
 b.classList.add('correct');chime('correct');stock[key]++;q++;if(activeFind){activeFind.taken=true;hunt.fx.push({x:activeFind.x,y:activeFind.y-40,t:clock,key})}UI.count.textContent='+1 ✓';setTimeout(()=>{if(epoch!==quizEpoch)return;closeQuiz();sayHint('부품을 얻었어요!')},470);
}
UI.close.onclick=closeQuiz;
function beginTray(e,type){
 if(phase!=='build'||count(type)<=0||drag||pieces.length>MAX_PARTS)return;e.preventDefault();selected={type,id:null};rotation=0;
 const p=toBuild(e.clientX,e.clientY);
 drag={type,id:null,x:p.x,y:p.y,a:rotation,pid:e.pointerId,fromTray:true,moved:false,sx:e.clientX,sy:e.clientY};
 // Keep the input element alive during capture; refresh only after release.
 for(const b of UI.parts.querySelectorAll('.part-button'))b.classList.toggle('selected',b.dataset.part===type);
 UI.turn.disabled=type==='w';UI.remove.disabled=true;
 e.currentTarget.setPointerCapture(e.pointerId);
}
function hit(p,x,y){let dx=x-p.x,dy=y-p.y,co=Math.cos(p.a),si=Math.sin(p.a),d=defs[p.type];return p.type==='w'?Math.hypot(dx,dy)<=d.r+10/S:Math.abs(dx*co+dy*si)<=d.w/2+9/S&&Math.abs(-dx*si+dy*co)<=d.h/2+9/S}
function beginCanvas(e){
 if(phase==='hunt'){
  if(hunt.move?.part)return;
  const p=fromHunt(e.clientX,e.clientY),found=hunt.parts.filter(o=>!o.taken&&Math.abs(p.x-o.x)<49&&Math.abs(p.y-(o.y-32))<54).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y+32)-Math.hypot(p.x-b.x,p.y-b.y+32))[0];
  if(found)mapTarget(found.x+(hero.x<found.x?-30:30),found.y,found);
  else mapTarget(p.x,mapSurface(p.x,p.y));
  e.preventDefault();return
 }
 if(phase!=='build'||drag)return;const p=toBuild(e.clientX,e.clientY);const item=[...pieces].reverse().find(x=>hit(x,p.x,p.y));
 if(item){selected={type:item.type,id:item.id};drag={...item,pid:e.pointerId,fromTray:false,moved:false,sx:e.clientX,sy:e.clientY,dx:p.x-item.x,dy:p.y-item.y};}
 else if(selected?.id==null&&selected?.type&&count(selected.type)>0&&pieces.length<=MAX_PARTS){drag={type:selected.type,id:null,x:p.x,y:p.y,a:rotation,pid:e.pointerId,moved:true,sx:e.clientX,sy:e.clientY}}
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
 selected={type:n.type,id:n.id};sayHint(joined().has(n.id)?(PLAYGROUND&&n.type==='v'?'팬 준비 완료! GO → ◀ ▶ / Fan ready':'잘 붙었어요!'):'차체 가까이에 붙여 보세요');refresh()
}
function rotate(){
 if(phase!=='build'||!selected||selected.type==='w')return;
 if(selected.id==null){rotation+=Math.PI/2;return}
 const item=pieces.find(p=>p.id===selected.id);if(item){const n=clampPart({...item,a:item.a+(PLAYGROUND?Math.PI/4:Math.PI/2)});if(valid(n)){remember();Object.assign(item,n)}refresh()}
}
function remove(){if(selected?.id){remember();pieces=pieces.filter(p=>p.id!==selected.id);selected=null;sayHint('');refresh()}}
UI.parts.addEventListener('pointermove',movePointer);UI.parts.addEventListener('pointerup',e=>finishPointer(e));UI.parts.addEventListener('pointercancel',e=>finishPointer(e,true));
c.addEventListener('pointerdown',beginCanvas);c.addEventListener('pointermove',movePointer);c.addEventListener('pointerup',e=>finishPointer(e));c.addEventListener('pointercancel',e=>finishPointer(e,true));
function bindAction(el,fn){let lastTouch=-Infinity;el.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&!el.disabled){e.preventDefault();lastTouch=performance.now();fn()}});el.addEventListener('click',()=>{if(performance.now()-lastTouch>500&&!el.disabled)fn()})}
bindAction(UI.turn,rotate);bindAction(UI.remove,remove);bindAction(UI.undo,undo);UI.listen.onclick=listen;

function groundAt(x){for(let i=1;i<track.length;i++){const [a,y]=track[i-1],[b,z]=track[i];if(x<=b)return mix(y,z,clamp((x-a)/(b-a),0,1))}return track.at(-1)[1]}
function createTerrain(engine){
 const terrain=[];for(let i=1;i<track.length;i++){const [a,y]=track[i-1],[b,z]=track[i];let verts=[{x:a,y},{x:b,y:z},{x:b,y:850},{x:a,y:850}];let ctr=Vertices.centre(verts);terrain.push(Bodies.fromVertices(ctr.x,ctr.y,[verts],{isStatic:true,friction:.88,frictionStatic:1.1,label:'terrain'}))}if(PLAYGROUND)for(const p of platforms){const a=p.x-p.w/2,b=p.x+p.w/2,n=p.kind==='stone'?1:3;for(let j=0;j<n;j++){const l=a+(b-a)*j/n,r=a+(b-a)*(j+1)/n,ly=platformY(p,l),ry=platformY(p,r),verts=[{x:l,y:ly},{x:r,y:ry},{x:r,y:ry+15},{x:l,y:ly+15}],ctr=Vertices.centre(verts);terrain.push(Bodies.fromVertices(ctr.x,ctr.y,[verts],{isStatic:true,friction:.9,label:'platform'}))}}World.add(engine.world,terrain);return terrain.filter(b=>b.label==='platform')
}
function bodyFor(p,x,y,group=0){
 const d=defs[p.type],opts={angle:p.a,friction:p.type==='w'?1:.85,frictionStatic:1.1,restitution:.015,density:p.type==='w'?.002:p.type==='h'?.006:p.type==='m'?.003:p.type==='p'?.0009:p.type==='f'?.00025:p.type==='l'?.00016:p.type==='v'?.001:p.type==='a'?.003:.0015,frictionAir:p.type==='w'?.003:.004,collisionFilter:{group},label:p.type};
 const b=p.type==='w'?Bodies.circle(x,y,d.r,opts,32):Bodies.rectangle(x,y,d.w,d.h,opts);b.plugin={spec:p};return b
}
function launch(){
 if(phase!=='build'||drag||(PLAYGROUND&&performance.now()-buildEnteredAt<500))return;silence();selected=null;
 const eng=Engine.create({positionIterations:10,velocityIterations:8,constraintIterations:5,enableSleeping:false});eng.gravity.y=1;const shelves=createTerrain(eng);
 const attached=joined(),group=Body.nextGroup(true);
 runStart=PLAYGROUND?clamp(hero.x,245,MAP_W-245):startX;control.dir=0;control.up=false;control.anchor=false;
 // Place all components above the starting slope, then let gravity settle them.
 let baseY=Infinity;
 for(const p of pieces){const {hw,hh}=localBounds(p);const gx=runStart+p.x-hw,gy=PLAYGROUND?Math.min(playWalk(gx),hero.y):groundAt(gx);baseY=Math.min(baseY,gy-p.y-hh)}
 baseY-=4;
 const rigid=pieces.filter(p=>p.type!=='w'&&attached.has(p.id)).map(p=>bodyFor(p,runStart+p.x,baseY+p.y,group));
 const fixedSeat=rigid.find(b=>b.plugin.spec.type==='seat');
 const chassis=rigid.length===1?rigid[0]:Body.create({parts:[...rigid],friction:.86,frictionStatic:1.1,frictionAir:.005,collisionFilter:{group},label:'chassis'});
 World.add(eng.world,chassis);const others=[];
 for(const p of pieces){
  if(p.type!=='w'&&attached.has(p.id))continue;
  const wheel=bodyFor(p,runStart+p.x,baseY+p.y,attached.has(p.id)?group:0);others.push(wheel);World.add(eng.world,wheel);
  if(p.type==='w'&&attached.has(p.id)){
   // Point A is fixed in the chassis coordinate system, point B at the wheel's
   // center. The wheel is free to rotate around the axle under real friction.
   const axle=Constraint.create({bodyA:chassis,pointA:{x:wheel.position.x-chassis.position.x,y:wheel.position.y-chassis.position.y},bodyB:wheel,pointB:{x:0,y:0},length:0,stiffness:.98,damping:.08,render:{visible:false}});
   World.add(eng.world,axle)
  }
 }
 simulation={eng,rigid,chassis,seat:fixedSeat,others,defs,shelves,fans:pieces.filter(p=>p.type==='v'&&attached.has(p.id)).length,anchors:pieces.filter(p=>p.type==='a'&&attached.has(p.id)).length,motors:pieces.filter(p=>p.type==='m'&&attached.has(p.id)).length,powered:others.filter(b=>b.plugin.spec.type==='w'&&attached.has(b.plugin.spec.id)),start:clock,lastX:chassis.position.x,lastMove:clock,flippedAt:null,maxX:0};
 phase='run';acc=0;cam=PLAYGROUND?clamp(runStart-W/runS*.45,-35,MAP_W-W/runS+35):0;if(PLAYGROUND)runY=H*.66-fixedSeat.position.y*runS;refresh();sayHint(PLAYGROUND?(simulation.fans?'팬 작동 ◀ ▶ · ↑ 가벼운 탈것 상승 / Hold to thrust':simulation.motors?'◀ ▶ 누르면 모터 작동 / Hold to drive':'팬이나 모터를 붙여 움직여요 / Add a fan or motor'):'');UI.progress.querySelector('span').style.width='0%'
}
function result(success){
 if(phase!=='run')return;phase=success?'done':'retry';refresh();
 $('#result-title').textContent=success?'도착!':'앗, 다시!';
 $('#result-copy').textContent=success?'자동차가 무사히 도착했어요!':'부품의 위치를 바꾸고 다시 출발해요.';
 sayHint('');chime(success?'complete':'wrong');if(success){setTimeout(()=>{if(phase==='done')UI.result.hidden=false},700)}else UI.result.hidden=false;
}
function backToBuild(){if(phase==='run'&&simulation&&clock-simulation.start<.55)return;if(PLAYGROUND){control.dir=0;control.up=false;control.anchor=false}phase='build';buildEnteredAt=performance.now();simulation=null;UI.result.hidden=true;cam=0;acc=0;selected=null;refresh();sayHint('다른 모양으로 다시 만들어 봐요')}
function reset(){
 quizEpoch++;target=null;undoStack=[];silence();UI.result.hidden=true;UI.intro.hidden=false;q=0;stock=emptyStock();spawnMap();pieces=[{...seat}];nextId=1;selected=null;drag=null;rotation=0;busy=false;simulation=null;phase='intro';refresh();sayHint('')
}
// Touch browsers can suppress the synthesized click immediately after a part drag.
UI.test.addEventListener('pointerup',e=>{if(e.pointerType==='touch'){e.preventDefault();launch()}});UI.test.onclick=launch;$('#again').onclick=backToBuild;if(!PLAYGROUND)$('#retry').onclick=backToBuild;
$('#start').onclick=()=>{UI.intro.hidden=true;spawnMap();enterHunt();if(PLAYGROUND)enterBuilder()};if(PLAYGROUND)$('#start-explore').onclick=()=>{UI.intro.hidden=true;spawnMap();enterHunt()};$('#home').innerHTML=icon('home');$('#home').onclick=()=>{silence();history.length>1?history.back():location.assign('./')};
UI.mute.innerHTML=icon('sound');UI.mute.onclick=()=>{muted=!muted;setSound(!muted);UI.mute.innerHTML=icon(muted?'mute':'sound');UI.mute.setAttribute('aria-label',muted?'Unmute':'Mute');if(!muted)listen()};
$('#reset').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M4 11a8 8 0 1 1 2 6M4 4v7h7"/></svg>';$('#reset').onclick=()=>{if(phase==='sound'){closeQuiz();return}if(phase==='build'){remember();pieces=[{...seat}];selected=null;drag=null;refresh();sayHint('다시 만들어 봐요')}else if(phase==='hunt'){hero.x=135;hero.y=mapGround(hero.x);hunt.cam=0;hunt.move=hunt.held=null;sayHint('')}else reset()};

bindAction($('#to-builder'),enterBuilder);bindAction($('#to-hunt'),enterHunt);bindAction($('#hunt-more'),enterHunt);
for(const [el,direction] of [[$('#hunt-left'),-1],[$('#hunt-right'),1]]){
 el.addEventListener('pointerdown',e=>{if(phase!=='hunt')return;hunt.move=null;hunt.held={dir:direction,id:e.pointerId};hero.face=direction;el.setPointerCapture(e.pointerId);e.preventDefault()});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,e=>{if(hunt.held?.id===e.pointerId)hunt.held=null});
}
addEventListener('keydown',e=>{if(phase==='hunt'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();hunt.move=null;hunt.held={dir:e.key==='ArrowLeft'?-1:1,id:'key'}}});
addEventListener('keyup',e=>{if(hunt.held?.id==='key'&&['ArrowLeft','ArrowRight'].includes(e.key))hunt.held=null});
addEventListener('blur',()=>hunt.held=null);

if(PLAYGROUND){
 for(const [selector,dir] of [['#drive-left',-1],['#drive-right',1]]){
  const el=$(selector);el.addEventListener('pointerdown',e=>{if(phase!=='run')return;control.dir=dir;el.setPointerCapture(e.pointerId);el.classList.add('pressed');e.preventDefault()});
  for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,()=>{if(control.dir===dir)control.dir=0;el.classList.remove('pressed')});
 }
 const up=$('#drive-up');up.addEventListener('pointerdown',e=>{if(phase!=='run')return;control.up=true;up.setPointerCapture(e.pointerId);up.classList.add('pressed');e.preventDefault()});for(const evt of ['pointerup','pointercancel','lostpointercapture'])up.addEventListener(evt,()=>{control.up=false;up.classList.remove('pressed')});
 bindAction($('#drive-anchor'),()=>{if(!simulation||!simulation.anchors)return;control.anchor=!control.anchor;if(!control.anchor&&simulation.anchored){Body.setStatic(simulation.chassis,false);simulation.anchored=false}$('#drive-anchor').classList.toggle('pressed',control.anchor)});
 bindAction($('#run-explore'),enterHunt);bindAction($('#retry'),backToBuild);
 addEventListener('keydown',e=>{if(phase!=='run')return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){control.dir=e.key==='ArrowLeft'?-1:1;e.preventDefault()}if(e.key==='ArrowUp'){control.up=true;e.preventDefault()}});
 addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')control.dir=0;if(e.key==='ArrowUp')control.up=false});
 addEventListener('blur',()=>{control.dir=0;control.up=false});
}

function line(pts,col,w=2){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}
function poly(pts,col){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill()}
function circle(x,y,r,col,stroke,w=1.5){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function rr(x,y,w,h,r,col,stroke){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1.8;g.stroke()}}
function partArt(p,x=p.x,y=p.y,a=p.a,alpha=1,highlight=false){
 let d=defs[p.type];g.save();g.translate(x,y);g.rotate(a);g.globalAlpha=alpha;
 if(p.type==='l'){g.beginPath();g.ellipse(0,-7,23,27,0,0,Math.PI*2);g.fillStyle=d.color;g.fill();g.strokeStyle=highlight?'#fff8ca':d.rim;g.lineWidth=2;g.stroke();g.beginPath();g.ellipse(-9,-14,6,15,-.3,0,Math.PI*2);g.fillStyle='#fff5d53f';g.fill();line([[-11,14],[-6,30],[6,30],[11,14]],d.dark,3);rr(-13,24,26,10,3,d.dark,d.rim)}
 else if(p.type==='f'){rr(-44,-17,88,34,14,d.color,highlight?'#fff8ca':d.rim);line([[-35,8],[0,13],[35,8]],d.dark,3);for(let k of [-26,26])line([[k,-15],[k,15]],d.dark,3)}
 else if(p.type==='v'){rr(-24,-24,48,48,9,d.dark,highlight?'#fff8ca':d.rim);g.save();g.rotate(phase==='run'&&simulation?.fans&&(control.dir||control.up)?clock*21:0);for(let i=0;i<4;i++){g.rotate(Math.PI/2);poly([[0,0],[-7,-7],[-4,-19],[10,-19],[8,-9]],d.color)}g.restore();circle(0,0,7,d.rim);poly([[15,-27],[29,-20],[15,-13]],'#e9f2c2');if(phase==='run'&&simulation?.fans&&(control.dir||control.up)){for(let i=0;i<4;i++){let x=-30-((clock*110+i*13)%50);line([[x,-10],[x-13,-10]],'#dbf8e4a0',2)}}}
 else if(p.type==='a'){rr(-14,-23,28,30,3,d.color,highlight?'#fff8ca':d.rim);rr(-22,5,44,18,4,d.dark,d.rim);line([[-18,15],[18,15]],d.rim,3);circle(0,-5,5,d.dark,d.rim)}
 else if(p.type==='w'){
  circle(0,0,d.r,d.dark,highlight?'#fff4b8':d.rim,highlight?3:1.8);circle(0,0,d.r-6,d.color);for(let i=0;i<8;i++){let a=i*Math.PI/4;line([[Math.cos(a)*6,Math.sin(a)*6],[Math.cos(a)*17,Math.sin(a)*17]],d.rim,3.2)}circle(0,0,8,d.dark);g.font='800 11px system-ui';g.fillStyle='#fff3d8';g.textAlign='center';g.textBaseline='middle';if(!p.hideLetter)g.fillText('w',0,0)
 }else{
  let w=d.w,h=d.h;rr(-w/2,-h/2,w,h,4,d.color,highlight?'#fff6cb':d.rim);poly([[-w/2+2,-h/2+2],[w/2-2,-h/2+2],[w/2-5,-h/2+6],[-w/2+5,-h/2+6]],d.rim);
  line([[-w/2+5,h/2-4],[w/2-5,h/2-4]],d.dark,3);for(let x=-w/2+7;x<w/2;x+=w-14)circle(x,0,3.1,d.dark,d.rim);
  g.font='800 '+Math.min(20,h*.66)+'px system-ui';g.fillStyle='#fff3dc';g.textAlign='center';g.textBaseline='middle';if(p.type==='seat'){g.fillStyle='#514e65';g.fillText('⌁',0,0)}else if(!p.hideLetter)g.fillText(d.key,0,0)
 }
 g.restore()
}
function sprite(x,y,size,angle=0,pose='idle',face=1,wet=false){
 actor.style.clipPath=wet?'inset(0 0 13% 0)':'';
 actor.style.width=size+'px';actor.style.height=size+'px';actor.style.transform='translate3d('+(x-size/2)+'px,'+(y-size*.96)+'px,0) rotate('+angle+'rad) scaleX('+face+')';runner.frame(pose,clock)
}
function buildArt(){
 g.translate(OX,OY);g.scale(S,S);
 // An illustrated assembly board with temporary, non-blocking first-build animation.
 if(PLAYGROUND){
  const grad=g.createLinearGradient(AREA.l,AREA.t,AREA.r,AREA.b);grad.addColorStop(0,'#315867');grad.addColorStop(.55,'#1a424d');grad.addColorStop(1,'#284f54');
  rr(AREA.l-12,AREA.t-12,AREA.r-AREA.l+24,AREA.b-AREA.t+24,18,'#8e795e','#f4d8aa');rr(AREA.l-7,AREA.t-7,AREA.r-AREA.l+14,AREA.b-AREA.t+14,13,grad,'#a7c7b4');
  for(const x of [AREA.l,AREA.r])for(const y of [AREA.t,AREA.b]){circle(x,y,5,'#efd4a2','#665c4e');line([[x-2,y],[x+2,y]],'#645d53',1.2)}
  g.strokeStyle='#d0e6d02a';g.lineWidth=1;for(let x=AREA.l+GRID*4;x<AREA.r;x+=GRID*4){g.beginPath();g.moveTo(x,AREA.t);g.lineTo(x,AREA.b);g.stroke()}for(let y=AREA.t+GRID*4;y<AREA.b;y+=GRID*4){g.beginPath();g.moveTo(AREA.l,y);g.lineTo(AREA.r,y);g.stroke()}
 }else rr(AREA.l-9,AREA.t-9,AREA.r-AREA.l+18,AREA.b-AREA.t+18,16,'#244c53d9','#c7dabe');
 for(let x=AREA.l;x<=AREA.r;x+=GRID)for(let y=AREA.t;y<=AREA.b;y+=GRID)circle(x,y,GRID===14?.8:1.5,'#dbe5c95c');
 let connected=joined();
 for(const p of pieces){if(drag?.id===p.id)continue;partArt(p,p.x,p.y,p.a,connected.has(p.id)?1:.58,selected?.id===p.id)}
 if(drag){let p=snap({...drag});partArt(p,p.x,p.y,p.a,.78,valid(p))}
 const p=drag?.id===0?snap({...drag}):pieces[0];let pos={x:OX+p.x*S,y:OY+(p.y-13)*S};sprite(pos.x,pos.y,59*S,p.a);
 g.fillStyle='#f5ebd0';g.font='700 12px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(PLAYGROUND?'자유 공방 · Invent anything':'발명 공방 · Workshop',0,AREA.b+25)
}
function courseArt(){
 let s=simulation,cv=runS;g.translate(-cam*cv,runY);g.scale(cv,cv);
 const l=cam-100,r=cam+W/cv+100;if(PLAYGROUND){paintPlayground(g,l,r,clock,{poly,line,circle,rr,riverPlant});if(s){for(const b of s.rigid)partArt(b.plugin.spec,b.position.x,b.position.y,b.angle);for(const b of s.others)partArt(b.plugin.spec,b.position.x,b.position.y,b.angle);const seat=s.seat,pos=toRun(seat.position.x,seat.position.y-13);sprite(pos.x,pos.y,62*cv,seat.angle,'idle',control.dir||1)}return}
 const visible=track.filter(([x],i)=>x>=l-400&&x<=r+400);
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
function huntArt(){
 const scale=hunt.scale,l=hunt.cam-90,r=hunt.cam+W/scale+90;
 g.translate(-hunt.cam*scale,hunt.y);g.scale(scale,scale);
 if(PLAYGROUND)paintPlayground(g,l,r,clock,{poly,line,circle,rr,riverPlant});else {
 const points=[];for(let x=l;x<=r+28;x+=28)points.push([x,mapGround(x)]);
 const dirt=g.createLinearGradient(0,420,0,700);dirt.addColorStop(0,'#a4b88d');dirt.addColorStop(.2,'#678e81');dirt.addColorStop(1,'#284c56');
 poly([...points,[r+28,900],[l,900]],dirt);line(points,'#e7e8b1',5);
 for(let i=Math.floor(l/122);i<=r/122;i++){const x=i*122+36,y=mapGround(x);riverPlant(g,x,y-1,Math.abs(i+18),12,.50+((i*7)%5)*.045);line([[x,y+18],[x+15,y+29],[x+4,y+43]],'#365f5e66',2)}
 for(const p of platforms){if(p.x+p.w<l||p.x-p.w>r)continue;const a=p.x-p.w/2,b=p.x+p.w/2,y=p.y;poly([[a,y],[b,y],[b-18,y+26],[p.x+12,y+72],[a+24,y+34]],'#597577');poly([[a,y],[p.x+9,y],[p.x-5,y+50],[a+24,y+34]],'#8d9c86');line([[a,y],[b,y]],'#bce0af',6);riverPlant(g,a+17,y-3,Math.round(p.x),11,.45);riverPlant(g,b-16,y-3,Math.round(p.x+17),13,.35)}
 }
 for(const p of hunt.parts){
  if(p.taken||p.x<l||p.x>r)continue;const t=clock*2+p.id*.8,yy=p.y-35+Math.sin(t)*3;
  g.save();g.translate(p.x,yy);let glow=g.createRadialGradient(0,0,9,0,0,50);glow.addColorStop(0,'#fff0b37a');glow.addColorStop(1,'#fff0b300');circle(0,0,50,glow);
  rr(-39,25,78,9,4,'#779a87','#d5d6ad');g.scale(.67,.67);partArt({type:p.type,hideLetter:true},0,0,0,1);g.restore();
  for(let i=0;i<3;i++){let a=clock*.7+i*Math.PI*2/3+p.id;circle(p.x+Math.cos(a)*39,yy+Math.sin(a)*27,1.8,'#fff4bf')}
 }
 hunt.fx=hunt.fx.filter(e=>clock-e.t<1.25);
 for(const e of hunt.fx){const a=(clock-e.t)/1.25;g.save();g.globalAlpha=(1-a)*.9;for(let i=0;i<12;i++){let theta=i*Math.PI/6,rad=9+a*58;circle(e.x+Math.cos(theta)*rad,e.y+Math.sin(theta)*rad-(e.wrong?0:a*30),2.7*(1-a)+.6,e.wrong?'#e7b7d6':'#fff2b2')}g.restore()}
 const wet=PLAYGROUND&&waterAt(hero.x)&&hero.y>=waterAt(hero.x).y-12;if(wet){g.globalAlpha=.65;for(let i=0;i<3;i++){const r=9+((clock*45+i*16)%50);g.beginPath();g.ellipse(hero.x,hero.y-4,r,r*.21,0,0,Math.PI*2);g.strokeStyle='#d8f7dc';g.lineWidth=1.5;g.stroke()}g.globalAlpha=1}const pos=huntCoords(hero.x,hero.y+(wet?14:0));sprite(pos.x,pos.y,86*scale,0,hero.pose,hero.face,wet);
 // A small world progress indicator, not a prescribed path.
}
function moveHunt(dt){
 if(phase!=='hunt')return;
 if(hunt.held){hero.face=hunt.held.dir;const oldX=hero.x,oldY=hero.y;hero.x=clamp(hero.x+hero.face*(PLAYGROUND?325:245)*dt,38,MAP_W-38);const p=PLAYGROUND?platforms.find(p=>Math.abs(oldX-p.x)<p.w/2&&Math.abs(oldY-platformY(p,oldX))<18&&Math.abs(hero.x-p.x)<p.w/2):null;hero.y=mix(hero.y,p?platformY(p,hero.x):mapGround(hero.x),Math.min(1,dt*8));hero.pose='run'}
 else if(hunt.move){
  const m=hunt.move,t=clamp((clock-m.t)/m.d,0,1),u=t*t*(3-2*t);
  hero.x=mix(m.x0,m.x,u);hero.y=m.arc?mix(m.y0,m.y,u)-Math.sin(Math.PI*t)*45:mapGround(hero.x);hero.pose=m.arc?'jump':'run';
  if(t>=1){hero.x=m.x;hero.y=m.y;hero.pose='idle';hunt.move=null;if(m.part&&!m.part.taken)ask(m.part)}
 }else hero.pose='idle';
 const span=W/hunt.scale,goal=clamp(hero.x-span*.45,0,Math.max(0,MAP_W-span));hunt.cam=mix(hunt.cam,goal,1-Math.exp(-dt*6));if(PLAYGROUND)hunt.y=mix(hunt.y,H*.72-hero.y*hunt.scale,1-Math.exp(-dt*5));
}
function render(){
 const bg=phase==='hunt'||phase==='sound'?Math.round(hunt.cam/12)/100:phase==='run'||simulation?Math.round(cam/12)/100:0;if(!PLAYGROUND&&camLast!==bg){pan(bg);camLast=bg}
 g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);if(PLAYGROUND){const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#536c80');sky.addColorStop(.48,'#9eb7a5');sky.addColorStop(1,'#53776e');g.fillStyle=sky;g.fillRect(0,0,W,H)}
 if(phase==='hunt'||phase==='sound')huntArt();
 else if(phase==='build')buildArt();
 else if(simulation)courseArt();
 else{g.translate(0,0);let base=H*.79;rr(0,base,W,H-base+30,3,'#789b81');line([[0,base],[W,base]],'#e2e8b6',3);for(let x=28;x<W;x+=95)riverPlant(g,x,base,Math.floor(x/95)+7,12,.6);sprite(W*.22,base,80)}
}
function loop(t){
 let dt=prev?Math.min(.05,(t-prev)/1000):.016;prev=t;clock+=dt;
 moveHunt(dt);
 if(phase==='run'&&simulation){
  const s=simulation;acc=Math.min(acc+dt*1000,60);while(acc>=1000/60){if(PLAYGROUND){const bottom=Math.max(s.chassis.bounds.max.y,...s.powered.map(w=>w.bounds.max.y));for(const b of s.shelves){if(Math.abs(b.position.x-s.chassis.position.x)>450)continue;b.collisionFilter.mask=bottom<=b.bounds.min.y+20&&s.chassis.velocity.y>=-.7?0xffffffff:0;}playForces(window.Matter,s,control);}else if(s.motors&&s.powered.length)for(const w of s.powered){const torque=w.inertia*clamp(.26-w.angularVelocity,-.016,.016)*Math.min(2,s.motors)/278;w.torque+=torque;s.chassis.torque-=torque*.3}Engine.update(s.eng,1000/60);acc-=1000/60}
  let x=s.chassis.position.x,y=s.chassis.position.y,angle=Math.atan2(Math.sin(s.chassis.angle),Math.cos(s.chassis.angle));let span=W/runS;
  cam=mix(cam,clamp(x-span*.40,-35,Math.max((PLAYGROUND?MAP_W:1510)-span,-35)),1-Math.exp(-dt*6));
  if(PLAYGROUND){runY=mix(runY,clamp(H*.65-s.seat.position.y*runS,-H*1.4,H*1.4),1-Math.exp(-dt*5));if(y>1000||x<-160||x>MAP_W+200){backToBuild();sayHint('다시 만들어 봐요')} }
  else {
  s.maxX=Math.max(s.maxX,x);UI.progress.querySelector('span').style.width=clamp((s.maxX-startX)/(finishX-startX)*100,0,100)+'%';
  if(x>s.lastX+9){s.lastX=x;s.lastMove=clock}
  if(Math.abs(angle)>1.7){s.flippedAt??=clock}else s.flippedAt=null;
  if(s.seat.position.x>=finishX-25){result(true)}
  else if(y>650||x<-130||clock-s.start>22||(clock-s.start>4&&clock-s.lastMove>3.3)||(s.flippedAt&&clock-s.flippedAt>1.9)){result(false)}
  }
 }
 render();requestAnimationFrame(loop)
}
spawnMap();refresh();requestAnimationFrame(loop);





