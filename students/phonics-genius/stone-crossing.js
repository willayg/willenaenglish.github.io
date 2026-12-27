import {drawBridgeStone} from './bridge-stone-world.js?v=12';
import {riverWorld} from './river-world.js?v=stone-springs1';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {icon} from './icons.js?v=3';
import {CROSSINGS,validateCrossings,makeStones,answer} from './stone-crossing-data.js?v=1';
const rounds=validateCrossings(CROSSINGS);
const $=s=>document.querySelector(s),canvas=$('#scene'),g=canvas.getContext('2d'),buttons=$('#stones'),fox=$('#fox'),runner=mountRunner(fox,'');
const bg=document.createElement('canvas'),b=bg.getContext('2d'),scenery=riverWorld.createScenery();
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),speech=new Audio();
let W=1,H=1,D=1,stoneScale=1,foxSize=54,round=0,step=0,active=false,mode='cover',stones=[],selected=[],broken=new Set(),motion=null,particles=[],camera=0,face=1;
let position={x:.09,y:.69},lastSafe=position,lastTime=0,seed=0,crumble=null,pass=0;
let storage='willena:stone-crossing:v1:guest';try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))storage='willena:stone-crossing:v1:'+p.active}catch{}
function save(){try{localStorage.setItem(storage,JSON.stringify({round}))}catch{}}
try{const s=JSON.parse(localStorage.getItem(storage));if(Number.isInteger(s?.round)&&s.round>=0&&s.round<=rounds.length)round=s.round}catch{}
const start={x:.085,y:.695},end={x:.915,y:.695};
const mix=(a,b,u)=>a+(b-a)*u,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),pt=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
const path=(ctx,d,col)=>{ctx.fillStyle=col;ctx.fill(new Path2D(d))};
const px=p=>p.x*W,py=p=>p.y*H;
function layout(st){
 const n=rounds[Math.min(round,rounds.length-1)].parts.length;
 // Five individually selectable stones in each stage. On narrow screens
 // retain two separate groups and readable labels; do not squeeze the HUD.
 const xs=[0,.145,0,.145,.073],ys=[.415,.49,.635,.755,.88];
 const base=.205+st.step*(.60/n);
 return {x:base+xs[st.i]*2/n,y:ys[st.i]};
}
function loadRound(){
 step=0;selected=[];broken.clear();particles=[];crumble=null;motion=null;camera=0;position={...start};lastSafe=position;
 if(round>=rounds.length){finish();return}
 const r=rounds[round];seed=(round+1)*19+pass;stones=r.parts.flatMap((_,i)=>makeStones(r,i,seed));
 mode='choose';update();hear();
}
function hear(){if(round>=rounds.length)return;music.unlock();speech.pause();speech.src=rounds[round].audio;music.setSpeechActive(true);speech.play().catch(()=>music.setSpeechActive(false))}
speech.onended=speech.onerror=()=>music.setSpeechActive(false);speech.onplaying=()=>music.setSpeechActive(true);
$('#home').innerHTML=icon('home');$('#fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
bindBunnyMute($('#mute'),music);$('#listen').onclick=hear;
const colors=['#73b9f5','#85d7d0','#aad78b','#f3c797','#ee8fa6'];
function listenArt(){
 const gems=rounds.map((_,i)=>{const a=i*2*Math.PI/rounds.length-Math.PI/2;return '<g transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/rounds.length)+')"><path d="M0 -6L4 -2.7L4 2.7L0 6L-4 2.7L-4 -2.7Z" fill="'+(i<round?colors[i%colors.length]:'#435b6e')+'" stroke="#a1d4cc" stroke-width=".7"/></g>'}).join('');
 $('#listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#263d4fe6" stroke="#93c6b4"/><circle cx="50" cy="50" r="30" fill="#253b4a" stroke="#629d9a"/>'+gems+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#a8e4dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 $('#progress').innerHTML=rounds.map((_,i)=>'<i class="'+(i<round?'done':'')+'"></i>').join('');
}
function update(){
 document.body.dataset.mode=mode;document.body.dataset.round=round;document.body.dataset.step=step;
 listenArt();const r=rounds[round];$('#parts').replaceChildren();
 if(r)r.parts.forEach((p,i)=>{const x=document.createElement('span');x.textContent=i<step?p:'·';x.className=i<step?'filled':i===step?'current':'';$('#parts').append(x)});
 $('#instruction').textContent=mode==='crumble'||mode==='return'?'Try again':mode==='ferry'||mode==='join'?'Wonderful!':step?'Find the next piece':'Listen and jump';
 buttons.replaceChildren();
 if(mode==='choose'&&active)for(const s of stones.filter(s=>s.step===step&&!broken.has(s.id))){
  const pos=layout(s),hit=document.createElement('button');
  hit.className='stone';hit.dataset.letter=s.letter;hit.setAttribute('aria-label',s.letter);hit.style.cssText='left:'+pos.x*100+'%;top:'+pos.y*100+'%;width:'+76*stoneScale+'px;height:'+60*stoneScale+'px';
  hit.onclick=()=>choose(s);buttons.append(hit)
 }
}
function begin(to,ms,kind,extra={}){
 motion={from:{...position},to:{...to},start:performance.now(),duration:ms,kind,...extra};face=Math.sign(to.x-position.x)||face;
 mode=kind;update()
}
function choose(s){
 if(mode!=='choose'||s.step!==step||broken.has(s.id))return;
 music.play('jump');begin(layout(s),630,'jump',{stone:s});
}
function land(s,t){
 music.play('land');const a=answer(rounds[round],step,s.letter);
 if(!a.correct){music.play('forest-wither');music.play('break');try{navigator.vibrate?.(45)}catch{}broken.add(s.id);crumble={stone:s,start:t,pos:{...position}};mode='crumble';motion={start:t,duration:840,kind:'crumble',from:{...position},to:{x:position.x,y:1.06}};for(let i=0;i<19;i++)particles.push({x:px(position)+(Math.random()-.5)*45*stoneScale,y:py(position),vx:(Math.random()-.5)*170,vy:-30-Math.random()*150,life:1,size:2+Math.random()*7,kind:'rock'});update();return}
 selected.push(s);step=a.next;lastSafe={...position};music.play('forest-orb');
 if(a.complete){hear();mode='join';motion={from:{...position},to:{x:clamp(position.x,.52,.70),y:.69},start:t,duration:850,kind:'join'};update();return}
 mode='choose';motion=null;update()
}
function finish(){mode='finished';active=false;motion=null;position={...end};music.play('forest-complete');$('#ending').hidden=false;update()}
function startGame(replay=false){
 if(replay||round>=rounds.length){round=0;pass++;save()}
 $('#cover').hidden=true;$('#ending').hidden=true;active=true;music.startForest(Math.floor(round*13/rounds.length),'river');loadRound()
}
$('#start').onclick=()=>startGame();$('#replay').onclick=()=>startGame(true);if(round>0&&round<rounds.length)$('#start').textContent='Continue';
window.addEventListener('pagehide',()=>{speech.pause();music.stop()});
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);g.setTransform(D,0,0,D,0,0);
 stoneScale=clamp(Math.min(W*.135/64,H*.135/46),.63,1.9);foxSize=clamp(stoneScale*47,38,80);fox.style.width=fox.style.height=foxSize+'px';
 bg.width=canvas.width;bg.height=canvas.height;b.setTransform(D,0,0,D,0,0);paintBackground();update()
}
function paintBackground(){
 const grad=b.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#846b82');grad.addColorStop(.42,'#eab68e');grad.addColorStop(.72,'#78b4ad');grad.addColorStop(1,'#2d777f');b.fillStyle=grad;b.fillRect(0,0,W,H);
 // Borrow the distant silhouettes from the actual Forgotten River renderer.
 b.save();b.scale(W/2300,H/1100);for(let i=0;i<3;i++)scenery(b,i,0,0,2300,1100,13);b.restore();
 const water=b.createLinearGradient(0,H*.48,0,H);water.addColorStop(0,'#8fccc0');water.addColorStop(.43,'#4d9c9a');water.addColorStop(1,'#276873');b.fillStyle=water;b.beginPath();b.moveTo(0,H*.55);b.bezierCurveTo(W*.25,H*.46,W*.73,H*.56,W,H*.44);b.lineTo(W,H);b.lineTo(0,H);b.closePath();b.fill();
}
function bank(ctx,left){
 ctx.save();ctx.translate(left?0:W,0);ctx.scale(left?1:-1,1);
 const xx=W*.16,yy=H*.695;
 path(ctx,'M0 '+(yy-9)+' Q'+xx*.6+' '+(yy-16)+' '+xx+' '+yy+' L'+xx*.7+' '+H*.87+' Q'+xx*.4+' '+H*.92+' '+xx*.15+' '+H+' L0 '+H+'Z','#a46e55');
 path(ctx,'M0 '+(yy-16)+' Q'+xx*.53+' '+(yy-22)+' '+xx+' '+(yy-4)+' L'+xx*.82+' '+(yy+7)+' Q'+xx*.3+' '+(yy+1)+' 0 '+(yy+8)+'Z','#e3be8a');
 path(ctx,'M0 '+(yy+27)+' Q'+xx*.7+' '+(yy+14)+' '+xx*.80+' '+(yy+29)+' L'+xx*.64+' '+(yy+38)+' Q'+xx*.2+' '+(yy+30)+' 0 '+(yy+48)+'Z','#c59069');
 for(let i=0;i<3;i++){const x=xx*(.20+i*.21),y=yy-13;ctx.strokeStyle='#83956d';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-7,y-16,x-9,y-22-i*2);ctx.moveTo(x,y);ctx.quadraticCurveTo(x+7,y-19,x+13,y-20);ctx.stroke()}
 ctx.restore();
}
function etched(ctx,s,pos,scale=stoneScale,alpha=1,glow=false,rotation=0){
 ctx.save();ctx.translate(px(pos),py(pos));ctx.rotate(rotation);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 if(glow){ctx.shadowColor='#d1ffcf';ctx.shadowBlur=12;ctx.fillStyle='#d3f8ab44';ctx.beginPath();ctx.ellipse(0,8,36,27,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
 drawBridgeStone(ctx,{x:0,y:0,letter:s.letter,brick:s.brick},0);ctx.restore()
}
function waves(t){
 g.save();g.lineCap='round';for(let i=0;i<24;i++){const x=((i*W/12+t*.014)%W),y=H*(.58+(i%7)*.061);g.strokeStyle=i%3?'#d5f5e235':'#def7ec69';g.lineWidth=i%3?1:1.7;g.beginPath();g.moveTo(x-27,y);g.quadraticCurveTo(x,y-3,x+27,y);g.stroke()}g.restore()
}
function drawFerry(t){
 if(!selected.length)return;
 const u=mode==='join'?ease(clamp((t-motion.start)/motion.duration,0,1)):1;
 const k=stoneScale*.83;
 // Connect the actual selected stones with vines beneath their carved faces.
 const sep=55*k,mid=(selected.length-1)/2;
 if(u>.15){g.save();g.strokeStyle='#586d4d';g.lineWidth=8*k;g.lineCap='round';g.globalAlpha=u;g.beginPath();g.moveTo(px(position)-sep*mid-22*k,py(position)+22*k);g.quadraticCurveTo(px(position),py(position)+48*k,px(position)+sep*mid+22*k,py(position)+22*k);g.stroke();g.strokeStyle='#96b579';g.lineWidth=2*k;g.stroke();g.restore()}
 selected.forEach((s,i)=>{const to={x:position.x+(i-mid)*sep/W,y:position.y+15*k/H};const p=mode==='join'?pt(layout(s),to,u):to;etched(g,s,p,k,1,true)});
 if(mode==='ferry'){g.save();g.strokeStyle='#dafaf0a0';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.ellipse(px(position)-30-i*23,py(position)+37*k,23+i*9,4+i*2,0,0,Math.PI*2);g.stroke()}g.restore()}
}
function frame(t){
 const dt=Math.min((t-lastTime)/1000||0,.05);lastTime=t;
 if(motion){
  const m=motion,u=clamp((t-m.start)/m.duration,0,1),v=ease(u);
  if(m.kind==='jump'||m.kind==='return'){position=pt(m.from,m.to,v);position.y-=Math.sin(Math.PI*u)*Math.min(.2,90/H)}
  else if(m.kind==='crumble'){position=pt(m.from,m.to,u*u)}
  else if(m.kind==='join'||m.kind==='ferry'){position=pt(m.from,m.to,v);position.y+=Math.sin(t/220)*1.5/H}
  else if(m.kind==='pan'){camera=v;position={...end}}
  if(u>=1){motion=null;
   if(m.kind==='jump')land(m.stone,t);
   else if(m.kind==='crumble'){music.play('splash');position={x:m.from.x,y:.96};begin(lastSafe,570,'return')}
   else if(m.kind==='return'){position={...lastSafe};crumble=null;mode='choose';update();hear()}
   else if(m.kind==='join'){begin(end,1650,'ferry')}
   else if(m.kind==='ferry'){music.play('land');if(round===rounds.length-1){round++;save();finish()}else{mode='pan';motion={start:t,duration:750,kind:'pan',from:end,to:end};update()}}
   else if(m.kind==='pan'){round++;save();music.setForestGrowth(Math.floor(round*13/rounds.length));loadRound()}
  }
 }
 g.clearRect(0,0,W,H);g.drawImage(bg,0,0,W,H);waves(t);
 g.save();g.translate(-camera*W*.83,0);bank(g,true);bank(g,false);
 if(mode==='pan'){g.save();g.translate(W*.83,0);bank(g,false);g.restore()}
 for(const s of stones){
  if(broken.has(s.id)||selected.includes(s)&&['join','ferry','pan'].includes(mode))continue;
  if(s.step<step&&!selected.includes(s))continue;
  const p=layout(s),chosen=selected.includes(s),alpha=s.step>step?.60:1;
  const bob=chosen?0:Math.sin(t/700+s.i*1.7+s.step)*1.5/H;
  etched(g,s,{...p,y:p.y+bob},stoneScale,alpha,chosen);
 }
 if(['join','ferry','pan'].includes(mode))drawFerry(t);
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=420*dt;p.life-=dt;g.save();g.globalAlpha=Math.max(0,p.life);g.translate(p.x,p.y);g.rotate(p.y/45);g.fillStyle=p.kind==='rock'?'#bf936b':'#e1fbf3';g.fill(new Path2D('M-4 -2L3 -4L6 2L0 5Z'));g.restore()}
 particles=particles.filter(p=>p.life>0);
 if(crumble&&mode==='crumble'&&t-crumble.start<350){const s=crumble.stone,p=crumble.pos,fade=1-(t-crumble.start)/350;etched(g,s,{...p,y:p.y+(1-fade)*.11},stoneScale*fade,fade,false,(1-fade)*.5)}
 g.restore();
 const bankPose=mode==='cover'||mode==='finished'||(mode==='choose'&&step===0)||mode==='pan';
 const footOffset=bankPose?Math.min(15,stoneScale*12):mode==='ferry'?-15*stoneScale*.83+22*stoneScale*.83:mode==='join'?mix(22*stoneScale,7*stoneScale*.83,ease(clamp((t-motion.start)/motion.duration,0,1))):22*stoneScale;
 fox.style.left=px(position)-camera*W*.83+'px';fox.style.top=py(position)-footOffset+'px';fox.style.setProperty('--facing',face);// Sprite Studio expects seconds; play each jump as a single normalized clip.
 const airborne=['jump','return','crumble'].includes(mode);
 const progress=airborne&&motion?clamp((t-motion.start)/motion.duration,0,1):undefined;
 runner.frame(airborne?'jump':'idle',t/1000,progress);
 requestAnimationFrame(frame)
}
resize();window.addEventListener('resize',resize);listenArt();requestAnimationFrame(frame);
