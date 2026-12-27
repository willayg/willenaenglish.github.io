import {drawWood,woodWake,drawLakeWaves,splashRing} from './lake-crossing-art.js?v=2';
import {STRIDE,LAKE_CHAMBERS,paintLakeJourney,drawJourneyLife} from './lake-journey-world.js?v=1';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {icon} from './icons.js?v=3';
import {CROSSINGS,validateCrossings,makeStones,answer} from './stone-crossing-data.js?v=1';
const rounds=validateCrossings(CROSSINGS);
const $=s=>document.querySelector(s),canvas=$('#scene'),g=canvas.getContext('2d'),buttons=$('#stones'),fox=$('#fox'),runner=mountRunner(fox,'');
const backgrounds=new Map();
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),speech=new Audio();
let W=1,H=1,D=1,stoneScale=1,foxSize=54,round=0,step=0,active=false,mode='cover',stones=[],selected=[],broken=new Set(),motion=null,particles=[],camera=0,face=1;
let position={x:.09,y:.69},lastSafe=position,lastTime=0,seed=0,sinking=null,pass=0;
let perched=null,lastPerched=null,raftCenter=null,joinOrigins=[],impacts=new Map(),ripples=[],raftWrong=false,raftImpactAt=-1e9,gathered=new Map();
const assembleFirst=new URLSearchParams(location.search).get('assemble')!=='0';
let storage='willena:crystal-lake-journey:v1:guest';try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))storage='willena:crystal-lake-journey:v1:'+p.active}catch{}
function save(){try{localStorage.setItem(storage,JSON.stringify({round}))}catch{}}
try{const s=JSON.parse(localStorage.getItem(storage));if(Number.isInteger(s?.round)&&s.round>=0&&s.round<=rounds.length)round=s.round}catch{}
const start={x:.085,y:.695},end={x:.915,y:.695};
const mix=(a,b,u)=>a+(b-a)*u,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),pt=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
const path=(ctx,d,col)=>{ctx.fillStyle=col;ctx.fill(new Path2D(d))};
const px=p=>p.x*W,py=p=>p.y*H;
function layout(st,chapter=round){
 const n=rounds[Math.min(chapter,rounds.length-1)].parts.length;
 // Five individually selectable stones in each stage. On narrow screens
 // retain two separate groups and readable labels; do not squeeze the HUD.
 const [xs,ys]=LAKE_CHAMBERS[Math.min(chapter,LAKE_CHAMBERS.length-1)].layout;
 const base=.205+st.step*(.60/n);
 return {x:base+xs[st.i]*2/n,y:ys[st.i]};
}
// Floating boards have actual poses: Bunny's feet, the drawn board, and
// the child's tap target follow the same surface. A spring is excited on land.
function floatPose(s,t,chapter=round){
 const p=layout(s,chapter),q=chapter===round?impacts.get(s.id):null,phase=t/650+s.i*1.77+s.step;
 let dy=Math.sin(phase)*2.0*stoneScale,rot=Math.sin(phase*.72)*.035;
 if(q){const u=(t-q.t)/1000;if(u>=0&&u<1.1){const decay=Math.exp(-u*4.5);dy+=Math.sin(u*15)*10*stoneScale*decay;rot+=q.side*Math.sin(u*13)*.18*decay}}
 return {...p,y:p.y+dy/H,rot}
}
function excite(s,t,side=1,big=false){
 impacts.set(s.id,{t,side});const p=floatPose(s,t);
 ripples.push({x:px(p),y:py(p)+12*stoneScale,t,size:stoneScale});
 for(let i=0;i<(big?22:8);i++)particles.push({x:px(p)+(Math.random()-.5)*42*stoneScale,y:py(p)+9*stoneScale,vx:(Math.random()-.5)*(big?165:80),vy:-(big?55:22)-Math.random()*(big?100:60),life:.45+Math.random()*.45,size:.9+Math.random()*2.2,kind:'water'});
}
function jumpTo(to,duration,kind,extra={}){begin(to,duration,kind,extra)}
function assemblyHome(i){const k=stoneScale*.87,mid=(rounds[round].parts.length-1)/2;return {x:.26+(i-mid)*64*k/W,y:.69}}
function piecePose(s,t){
 const origin=gathered.get(s.id);
 if(!origin)return floatPose(s,t);
 const target=assemblyHome(origin.index),u=mode==='gather'&&motion&&motion.stone===s?ease(clamp((t-motion.start)/motion.duration,0,1)):1;
 return {x:mix(origin.from.x,target.x,u),y:mix(origin.from.y,target.y,u)+Math.sin(Math.PI*u)*21*stoneScale/H+Math.sin(t/650)*2*stoneScale/H,rot:mix(origin.from.rot||0,0,u)+Math.sin(Math.PI*u)*.12,scale:mix(stoneScale,stoneScale*.87,u)}
}
function raftLanding(t){
 const p=raftPose(selected.length-1,t);raftImpactAt=t;position={...p};
 music.play('land');music.play('splash',.35);
 for(let i=0;i<selected.length;i++){const q=raftPose(i,t);ripples.push({x:px(q),y:py(q)+10*stoneScale,t,size:stoneScale*.9});for(let j=0;j<7;j++)particles.push({x:px(q)+(Math.random()-.5)*45*stoneScale,y:py(q)+10*stoneScale,vx:(Math.random()-.5)*95,vy:-30-Math.random()*65,life:.55+Math.random()*.27,size:1+Math.random()*1.5,kind:'water'})}
 mode='raft-land';motion={from:{...position},to:{...position},start:t,duration:820,kind:'raft-land'};update()
}
function joinRaft(t){
 const last=selected.at(-1);joinOrigins=selected.map(s=>piecePose(s,t));
 const home=assembleFirst?{x:.26,y:.69}:{x:clamp(layout(last).x,.53,.69),y:clamp(layout(last).y,.56,.77)};
 raftCenter={...home};
 motion={start:t,duration:1600,kind:'join',from:{...position},to:{...position}};mode='join';update()
}
function raftPose(i,t){
 const k=stoneScale*.87,sep=64*k,mid=(selected.length-1)/2,center=raftCenter||position;
 const elapsed=(t-raftImpactAt)/1000,decay=elapsed>=0&&elapsed<1.45?Math.exp(-elapsed*4.1):0;
 const dip=decay*Math.sin(elapsed*13)*13*k,tilt=decay*Math.sin(elapsed*11)*.12;
 const p={x:center.x+(i-mid)*sep/W,y:center.y+(Math.sin(t/650)*2.1*k+dip+(i-mid)*sep*tilt)/H,rot:Math.sin(t/650+i*.3)*.025+tilt,scale:k};
 if(mode==='join'&&motion){
  const u=clamp((t-motion.start)/motion.duration,0,1),q=joinOrigins[i]||p;
  const v=ease(clamp((u-(i===selected.length-1?.15:0))/.85,0,1));
  // Buoyant timbers curve through the water instead of translating in a line.
  const arc=Math.sin(Math.PI*v)*(i%2?18:-24)*stoneScale;
  return {x:mix(q.x,p.x,v),y:mix(q.y,p.y,v)+arc/H,rot:mix(q.rot||0,p.rot,v)+Math.sin(Math.PI*v)*(i%2?-.13:.16),scale:mix(q.scale||stoneScale,k,v)}
 }
 return p
}
function loadRound(){
 step=0;selected=[];broken.clear();particles=[];ripples=[];impacts.clear();sinking=null;motion=null;raftCenter=null;joinOrigins=[];raftWrong=false;raftImpactAt=-1e9;gathered.clear();perched=lastPerched=null;camera=0;position={...start};lastSafe=position;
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
 document.body.dataset.mode=mode;document.body.dataset.round=round;document.body.dataset.step=step;document.body.dataset.chamber=LAKE_CHAMBERS[Math.min(round,LAKE_CHAMBERS.length-1)].name;
 listenArt();const r=rounds[round];$('#parts').replaceChildren();
 if(r)r.parts.forEach((p,i)=>{const x=document.createElement('span');x.textContent=i<step?(assembleFirst?selected[i]?.letter||'·':p):'·';x.className=i<step?'filled':i===step?'current':'';$('#parts').append(x)});
 $('#instruction').textContent=mode==='sink'||mode==='return'||mode==='raft-sink'?'Try again':assembleFirst&&mode==='join'?'Joining the wood…':mode==='gather'?'Bringing it closer…':['ferry','join','settle','board','raft-land','dock'].includes(mode)?'Wonderful!':step?'Find the next piece':assembleFirst?'Listen and choose':'Listen and jump';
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
 if(assembleFirst){
  selected.push(s);step++;music.play('tap');
  if(step===rounds[round].parts.length){raftWrong=selected.some((q,i)=>q.letter!==rounds[round].parts[i]);joinRaft(performance.now())}else{const t=performance.now();gathered.set(s.id,{from:floatPose(s,t),index:step-1});mode='gather';motion={kind:'gather',stone:s,start:t,duration:730,from:{...position},to:{...position}};update()}
  return
 }
 music.play('jump');const p=floatPose(s,performance.now());perched=null;jumpTo(p,clamp(480+Math.hypot(px(p)-px(position),py(p)-py(position))*.45,530,820),'jump',{stone:s});
}
function land(s,t){
 const a=answer(rounds[round],step,s.letter);
 if(!assembleFirst){position={...floatPose(s,t)};music.play('land');excite(s,t,face,!a.correct)}
 if(!a.correct){
  music.play('forest-wither');music.play('splash');try{navigator.vibrate?.(45)}catch{}
  const p=floatPose(s,t);broken.add(s.id);sinking={stone:s,start:t,pos:p,side:face||1};mode='sink';
  motion={start:t,duration:700,kind:'sink',from:{...position},to:assembleFirst?{...position}:{x:p.x,y:Math.min(.98,p.y+Math.min(.10,48/H))}};
  if(assembleFirst)excite(s,t,1,true);update();return
 }
 selected.push(s);step=a.next;if(!assembleFirst){perched=s;lastPerched=s;lastSafe={...position}}music.play('forest-orb');
 if(a.complete){hear();mode='settle';motion={from:{...position},to:{...position},start:t,duration:480,kind:'settle'};update();return}
 mode='choose';motion=null;update()
}
function finish(){mode='finished';active=false;motion=null;position={...end};music.play('forest-complete');$('#ending').hidden=false;update()}
function startGame(replay=false){
 if(replay||round>=rounds.length){round=0;pass++;save()}
 $('#cover').hidden=true;$('#ending').hidden=true;active=true;music.startForest(Math.floor(round*13/rounds.length),'frozen');loadRound()
}
if(assembleFirst)$('#cover p').textContent='Listen. Build a raft, then jump aboard.';
$('#start').onclick=()=>startGame();$('#replay').onclick=()=>startGame(true);if(round>0&&round<rounds.length)$('#start').textContent='Continue';
window.addEventListener('pagehide',()=>{speech.pause();music.stop()});
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);g.setTransform(D,0,0,D,0,0);
 stoneScale=clamp(Math.min(W*.135/64,H*.135/46),.63,1.9);foxSize=clamp(stoneScale*47,38,80);fox.style.width=fox.style.height=foxSize+'px';
 backgrounds.clear();cacheBackground(Math.min(round,rounds.length-1));update()
}
function cacheBackground(i){
 if(backgrounds.has(i))return backgrounds.get(i);const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext('2d');ctx.setTransform(D,0,0,D,0,0);paintLakeJourney(ctx,W,H,i*STRIDE,rounds.length);backgrounds.set(i,c);for(const k of backgrounds.keys())if(Math.abs(k-i)>1)backgrounds.delete(k);return c
}
function etched(ctx,s,pos,scale=stoneScale,alpha=1,glow=false,rotation=0){
 ctx.save();ctx.translate(px(pos),py(pos));ctx.rotate(rotation);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 if(glow){ctx.shadowColor='#94eedc';ctx.shadowBlur=11;ctx.fillStyle='#9cebc942';ctx.beginPath();ctx.ellipse(0,6,36,22,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
 const seed=Number(String(s.brick||'0').split('-').at(-1))||0;drawWood(ctx,s.letter,seed);ctx.restore()
}
function waves(t){drawLakeWaves(g,W,H,t)}
function drawFerry(t){
 if(!selected.length||!raftCenter)return;
 const poses=selected.map((s,i)=>raftPose(i,t)),k=stoneScale*.87;
 // Draw water wakes separately: the raft casts its own soft wake.
 for(const p of poses)woodWake(g,px(p),py(p),p.scale,t,1);
 // Only lash pieces once their ends approach each other; the binding
 // grows/wraps around each timber rather than suddenly appearing beneath it.
 const u=mode==='join'?clamp((t-motion.start)/motion.duration,0,1):1;
 const fade=mode==='raft-sink'?1-clamp((t-motion.start)/motion.duration,0,1):1;
 g.save();g.globalAlpha=fade;
 if(u>.65){
  const a=poses[0],b=poses.at(-1),amount=ease(clamp((u-.65)/.35,0,1)),x1=px(a)-24*k,y1=py(a)+12*k,x2=px(b)+24*k,y2=py(b)+12*k;
  g.save();g.globalAlpha=amount;g.strokeStyle='#466c55';g.lineCap='round';g.lineWidth=5*k;
  g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2,Math.max(y1,y2)+20*k,x2,y2);g.stroke();g.strokeStyle='#b6c69a';g.lineWidth=1.5*k;g.stroke();g.restore();
 }
 selected.forEach((s,i)=>{const p=poses[i];etched(g,s,p,p.scale,fade,!raftWrong,p.rot+(mode==='raft-sink'?(i%2?-.35:.35)*(1-fade):0))});
 if(u>.72){
  const amount=ease(clamp((u-.72)/.28,0,1));
  for(let i=1;i<poses.length;i++){
   const a=poses[i-1],b=poses[i],x=(px(a)+px(b))/2,y=(py(a)+py(b))/2;
   g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=amount;
   for(const j of [-6,0,6]){g.strokeStyle='#4d6b53';g.lineWidth=2.8;g.beginPath();g.moveTo(-7,j-11);g.quadraticCurveTo(0,j-4,7,j+9);g.stroke();g.strokeStyle='#c1d0a9';g.lineWidth=.85;g.stroke()}g.restore()
  }
 }
 if(mode==='ferry'){g.save();g.strokeStyle='#dafaf077';g.lineWidth=1.5;for(let i=0;i<3;i++){g.beginPath();g.ellipse(px(raftCenter)-30-i*23,py(raftCenter)+25*k,23+i*9,4+i*2,0,0,2*Math.PI);g.stroke()}g.restore()}g.restore();
}
function beginFerry(t){
 // The player stays on the same board as the timbers lock together.
 // Stop off the far bank and make a real disembark jump.
 const dest={x:clamp(.865-(selected.length-1)*32*stoneScale*.87/W,.67,.84),y:.695};
 motion={from:{...raftCenter},to:dest,start:t,duration:2300,kind:'ferry'};mode='ferry';face=1;update()
}
function frame(t){
 const dt=Math.min((t-lastTime)/1000||0,.05);lastTime=t;
 if(motion){
  const m=motion,u=clamp((t-m.start)/m.duration,0,1),v=ease(u);
  if(['jump','return','dock','board'].includes(m.kind)){
   let target=m.to;if(m.kind==='jump')target=floatPose(m.stone,t);else if(m.kind==='return'&&lastPerched)target=floatPose(lastPerched,t);else if(m.kind==='board')target=raftPose(selected.length-1,t);
   const f=clamp((u-.08)/.84,0,1),arc=4*f*(1-f);
   const distance=Math.hypot(px(target)-px(m.from),py(target)-py(m.from));
   position=pt(m.from,target,f);position.y-=arc*clamp(40+distance*.13,48,133)/H;
  }else if(m.kind==='sink'){
   position=pt(m.from,m.to,ease(u));
  }else if(m.kind==='settle'){if(perched)position=floatPose(perched,t)}
  else if(m.kind==='join'){if(!assembleFirst)position=raftPose(selected.length-1,t)}
  else if(m.kind==='raft-sink'){raftCenter=pt(m.from,m.to,ease(u))}
  else if(m.kind==='raft-land'){position=raftPose(selected.length-1,t)}
  else if(m.kind==='ferry'){raftCenter=pt(m.from,m.to,v);position=raftPose(selected.length-1,t)}
  else if(m.kind==='pan'){camera=v;position={...end}}
  if(u>=1){
   motion=null;
   if(m.kind==='jump')land(m.stone,t);
   else if(m.kind==='sink'){
    if(assembleFirst){sinking=null;mode='choose';update();hear()}else{position={...m.to};perched=null;jumpTo(lastSafe,650,'return')}
   }else if(m.kind==='return'){perched=lastPerched;position=perched?floatPose(perched,t):{...lastSafe};sinking=null;if(perched)excite(perched,t,-face);mode='choose';update();hear()}
   else if(m.kind==='settle')joinRaft(t);
   else if(m.kind==='gather'){mode='choose';update()}
   else if(m.kind==='join'){
    if(assembleFirst&&raftWrong){
     music.play('forest-wither');music.play('splash');
     const p={...raftCenter};for(let i=0;i<selected.length;i++){const q=raftPose(i,t);ripples.push({x:px(q),y:py(q)+12*stoneScale,t,size:stoneScale});for(let j=0;j<12;j++)particles.push({x:px(q)+(Math.random()-.5)*40*stoneScale,y:py(q)+9*stoneScale,vx:(Math.random()-.5)*130,vy:-35-Math.random()*100,life:.65+Math.random()*.3,size:1+Math.random()*2,kind:'water'})}
     mode='raft-sink';motion={from:p,to:{x:p.x,y:p.y+Math.min(.10,48/H)},start:t,duration:900,kind:'raft-sink'};update()
    }else if(assembleFirst){hear();music.play('forest-orb');music.play('jump');jumpTo(raftPose(selected.length-1,t),670,'board')}
    else beginFerry(t)
   }else if(m.kind==='raft-sink'){for(let i=0;i<selected.length;i++)if(selected[i].letter!==rounds[round].parts[i])broken.add(selected[i].id);selected=[];step=0;raftCenter=null;raftWrong=false;gathered.clear();mode='choose';update();hear()}
   else if(m.kind==='board'){raftLanding(t)}
   else if(m.kind==='raft-land'){beginFerry(t)}
   else if(m.kind==='ferry'){perched=null;music.play('jump');jumpTo(end,550,'dock')}
   else if(m.kind==='dock'){music.play('land');position={...end};if(round===rounds.length-1){round++;save();finish()}else{mode='pan';motion={start:t,duration:750,kind:'pan',from:end,to:end};update()}}
   else if(m.kind==='pan'){round++;save();music.setForestGrowth(Math.floor(round*13/rounds.length));loadRound()}
  }
 }else if(perched&&mode==='choose')position=floatPose(perched,t);
 g.clearRect(0,0,W,H);const view=Math.min(round,rounds.length-1),offset=camera*W*STRIDE/1000;
 g.drawImage(cacheBackground(view),-offset,0,W,H);if(camera>0&&view+1<rounds.length)g.drawImage(cacheBackground(view+1),W*STRIDE/1000-offset,0,W,H);
 drawJourneyLife(g,W,H,(view+camera)*STRIDE,t,rounds.length);waves(t);
 g.save();g.translate(-offset,0);
 if(mode==='pan'&&round+1<rounds.length){
  const next=round+1,nextSeed=(next+1)*19+pass,ns=rounds[next].parts.flatMap((_,j)=>makeStones(rounds[next],j,nextSeed));
  for(const s of ns){const q=floatPose(s,t,next),p={...q,x:q.x+STRIDE/1000};const alpha=s.step? .6:1;woodWake(g,px(p),py(p),stoneScale,t,alpha);etched(g,s,p,stoneScale,alpha,false,p.rot)}
 }
 for(const s of stones){
  if(broken.has(s.id)||selected.includes(s)&&['join','board','raft-land','ferry','dock','pan','raft-sink','finished'].includes(mode))continue;
  if(s.step<step&&!selected.includes(s))continue;
  const p=piecePose(s,t),chosen=selected.includes(s),alpha=s.step>step?.60:1,k=p.scale||stoneScale;
  woodWake(g,px(p),py(p),k,t,alpha);etched(g,s,p,k,alpha,chosen,p.rot);
 }
 if(['join','board','raft-land','ferry','dock','pan','raft-sink','finished'].includes(mode))drawFerry(t);
 for(const r of ripples){const u=clamp((t-r.t)/800,0,1);if(u<1)splashRing(g,r.x,r.y,r.size,u)}ripples=ripples.filter(r=>t-r.t<800);
 if(sinking){const p=sinking.pos,u=clamp((t-sinking.start)/720,0,1);
  if(u<1){splashRing(g,px(p),py(p),stoneScale,u);
   // Tip the whole plank into the lake and let the water swallow it.
   const q={x:p.x,y:p.y+Math.min(.10,48/H)*ease(u)};
   etched(g,sinking.stone,q,stoneScale,Math.pow(1-u,.85),false,(sinking.stone.i%2?1:-1)*.70*u);
  }
 }
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;p.life-=dt;g.save();g.globalAlpha=Math.max(0,p.life);g.fillStyle='#bdfbf1';g.beginPath();g.ellipse(p.x,p.y,p.size*.75,p.size*1.25,Math.atan2(p.vx,p.vy),0,Math.PI*2);g.fill();g.restore()}
 particles=particles.filter(p=>p.life>0);
 g.restore();
 const bankPose=mode==='cover'||mode==='finished'||(!perched&&mode==='choose')||mode==='pan'||(assembleFirst&&['settle','gather','join','sink','raft-sink'].includes(mode));
 const footOffset=bankPose?Math.min(15,stoneScale*12):['ferry','dock','board','raft-land'].includes(mode)?13*stoneScale*.87:mode==='join'?13*raftPose(selected.length-1,t).scale:13*stoneScale;
 fox.style.left=px(position)-camera*W*STRIDE/1000+'px';fox.style.top=py(position)-footOffset+'px';fox.style.setProperty('--facing',face);// Sprite Studio expects seconds; play each jump as a single normalized clip.
 const airborne=['jump','return','dock','board'].includes(mode)||(!assembleFirst&&mode==='sink');
 const progress=airborne&&motion?clamp((t-motion.start)/motion.duration,0,1):undefined;
 runner.frame(airborne?'jump':'idle',t/1000,progress);
 requestAnimationFrame(frame)
}
resize();window.addEventListener('resize',resize);listenArt();requestAnimationFrame(frame);
