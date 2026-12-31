import {rewardAnswer,rewardFinish,resetStageRewards} from './phonics-stage-rewards.js?v=starsgate1';
import {drawWood,woodWake,drawLakeWaves,splashRing,litColor} from './lake-crossing-art.js?v=5';
import {STRIDE,LAKE_CHAMBERS,paintLakeJourney,drawJourneyLife,lakeLight,collectLakeLights} from './lake-journey-world.js?v=wildlife1';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {icon} from './icons.js?v=3';
import {CROSSINGS,validateCrossings,makeStones,answer} from './stone-crossing-data.js?v=cape2';
import {LONG_A_CROSSINGS,STAGES,profileId,getJourney,completeStage,stageHref,raftKey,REALM,VOWEL} from './long-a-data.js?v=account1';
import {showStageSplash,navigateStage} from './stage-transition.js?v=1';
export function mountRaftCrossing(host=null){
const longACourse=!!host||new URLSearchParams(location.search).get('course')==='long-a';
let disposed=false;
const worldCount=host?.worldCount||null,bankCount=host?.bankCount||null;
const rounds=validateCrossings(longACourse?LONG_A_CROSSINGS:CROSSINGS);
const $=s=>document.querySelector(s),canvas=$('#scene'),g=canvas.getContext('2d'),buttons=$('#stones'),fox=$('#fox'),runner=host?.runner||mountRunner(fox,'');
const backgrounds=new Map(),TILE=800;
let sceneLights=[],lightTile=-1,lightTime=0;
const matrix=$('#fox-light-matrix');
const music=host?.music||createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),speech=new Audio();
let W=1,H=1,D=1,stoneScale=1,foxSize=54,round=0,step=0,active=false,mode='cover',stones=[],selected=[],broken=new Set(),motion=null,particles=[],camera=0,face=1;
let position={x:.09,y:.69},lastSafe=position,lastTime=0,seed=0,sinking=null,pass=0;
let perched=null,lastPerched=null,raftCenter=null,joinOrigins=[],impacts=new Map(),ripples=[],raftWrong=false,raftImpactAt=-1e9,gathered=new Map(),wakeRings=[],lastWake=0,discarded=[];
const assembleFirst=new URLSearchParams(location.search).get('assemble')!=='0';
let storage='willena:crystal-lake-journey:v1:'+(globalThis.__phonicsAccount?.id||'guest');try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))storage='willena:crystal-lake-journey:v1:'+p.active}catch{}
if(longACourse)storage=raftKey();
function save(){try{localStorage.setItem(storage,JSON.stringify({round}))}catch{}}
try{const s=JSON.parse(localStorage.getItem(storage));if(Number.isInteger(s?.round)&&s.round>=0&&s.round<=rounds.length)round=s.round}catch{}
const start={x:.085,y:.695},end={x:(STRIDE+85)/1000,y:.695};
const mix=(a,b,u)=>a+(b-a)*u,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),pt=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
const path=(ctx,d,col)=>{ctx.fillStyle=col;ctx.fill(new Path2D(d))};
const px=p=>p.x*W,py=p=>p.y*H;
const depthScale=p=>Math.max(.66,stoneScale*(.77+.54*clamp((p.y-.40)/.50,0,1)));
const viewRound=()=>Math.min(round,rounds.length-1);
const lightAt=(x,y)=>lakeLight(sceneLights,viewRound()*STRIDE+x/W*1000,y/H*700,lightTime);
const lightAtScreen=(x,y)=>lightAt(x+camera*W*STRIDE/1000,y);
const wake=(ctx,x,y,k,t,a=1)=>woodWake(ctx,x,y,k,t,a,lightAt(x,y));
const ring=(ctx,x,y,k,u)=>splashRing(ctx,x,y,k,u,lightAt(x,y));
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
 return {...p,y:p.y+dy/H,rot,scale:depthScale(p)}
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
 return {x:mix(origin.from.x,target.x,u),y:mix(origin.from.y,target.y,u)+Math.sin(Math.PI*u)*21*stoneScale/H+Math.sin(t/650)*2*stoneScale/H,rot:mix(origin.from.rot||0,0,u)+Math.sin(Math.PI*u)*.12,scale:mix(origin.from.scale||stoneScale,stoneScale*.87,u)}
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
 const sailing=mode==='ferry',swell=sailing?Math.sin(t/410)*4.8*k+Math.sin(t/870)*2.3*k:Math.sin(t/650)*2.1*k;
 const dip=decay*Math.sin(elapsed*13)*13*k,tilt=decay*Math.sin(elapsed*11)*.12+(sailing?Math.sin(t/420)*.075+Math.sin(t/950)*.025:0);
 const roll=Math.sin(t/650)*.025+tilt;
 const p={x:center.x+(i-mid)*sep*Math.cos(roll)/W,y:center.y+(swell+dip+(i-mid)*sep*Math.sin(roll))/H,rot:roll,scale:k};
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
 step=0;selected=[];broken.clear();particles=[];ripples=[];impacts.clear();sinking=null;motion=null;raftCenter=null;joinOrigins=[];raftWrong=false;raftImpactAt=-1e9;wakeRings=[];lastWake=0;discarded=[];gathered.clear();perched=lastPerched=null;camera=0;position={...start};lastSafe=position;
 if(round>=rounds.length){finish();return}
 const r=rounds[round];seed=(round+1)*19+pass;stones=r.parts.flatMap((_,i)=>makeStones(r,i,seed));
 mode='choose';update();hear();
}
function hear(){if(round>=rounds.length)return;music.unlock();speech.pause();speech.src=rounds[round].audio;music.setSpeechActive(true);speech.play().catch(()=>music.setSpeechActive(false))}
speech.onended=speech.onerror=()=>music.setSpeechActive(false);speech.onplaying=()=>music.setSpeechActive(true);
if(!host){
$('#home').innerHTML=icon('home');
if(longACourse){document.title='Bunny Fox · '+REALM.title+' — Long '+VOWEL.toUpperCase();$('#cover h1').textContent=REALM.title;const progress=$('#progress');const nav=document.createElement('nav');nav.id='course-stages';nav.setAttribute('aria-label','Expedition stages');nav.innerHTML=STAGES.map(s=>'<a href="'+stageHref(s.id,true)+'" aria-label="Stage '+s.id+': '+s.title+'" class="'+(s.id===3?'active ':'')+(getJourney().done.includes(s.id)?'done':'')+'">'+s.id+'</a>').join('');progress.after(nav);document.body.classList.add('long-a-course')}
$('#fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
bindBunnyMute($('#mute'),music);$('#listen').onclick=hear;
}
const colors=['#73b9f5','#85d7d0','#aad78b','#f3c797','#ee8fa6'];
function listenArt(){
 const gems=rounds.map((_,i)=>{const a=i*2*Math.PI/rounds.length-Math.PI/2;return '<g transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/rounds.length)+')"><path d="M0 -6L4 -2.7L4 2.7L0 6L-4 2.7L-4 -2.7Z" fill="'+(i<round?colors[i%colors.length]:'#435b6e')+'" stroke="#a1d4cc" stroke-width=".7"/></g>'}).join('');
 $('#listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#263d4fe6" stroke="#93c6b4"/><circle cx="50" cy="50" r="30" fill="#253b4a" stroke="#629d9a"/>'+gems+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#a8e4dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 if(!host)$('#progress').innerHTML=rounds.map((_,i)=>'<i class="'+(i<round?'done':'')+'"></i>').join('');
}
function update(){
 document.body.dataset.mode=mode;document.body.dataset.round=round;document.body.dataset.step=step;if(host)host.onUpdate?.(round,step,mode);document.body.dataset.chamber=LAKE_CHAMBERS[Math.min(round,LAKE_CHAMBERS.length-1)].name;
 listenArt();const r=rounds[round];$('#parts').replaceChildren();
 if(r)r.parts.forEach((p,i)=>{const x=document.createElement('span');x.textContent=i<step?(assembleFirst?selected[i]?.letter||'·':p):'·';x.className=i<step?(!assembleFirst||step===r.parts.length&&!raftWrong?'filled':'pending'):i===step?'current':'';
  // Selection is not success: assess the assembled word before colouring it green.
  if(assembleFirst&&step===r.parts.length&&raftWrong&&i<step){x.className='incorrect';x.style.background='#542d3b';x.style.color='#ffdce4';x.style.borderColor='#e391a8'}
  if(assembleFirst&&i<step&&step<r.parts.length){x.style.borderColor='#a4d6ca';x.style.background='#354e60';}$('#parts').append(x)});
 $('#instruction').textContent=mode==='sink'||mode==='return'||mode==='raft-sink'?'Try again':assembleFirst&&mode==='join'?(raftWrong?'Not quite…':'Joining the wood…'):mode==='gather'?'Bringing it closer…':['ferry','join','settle','board','raft-land','dock'].includes(mode)?'Wonderful!':step?'Find the next piece':assembleFirst?'Listen and choose':'Listen and jump';
 buttons.replaceChildren();
 if(mode==='choose'&&active)for(const s of stones.filter(s=>s.step===step&&!broken.has(s.id))){
  const pos=layout(s),hit=document.createElement('button'),k=depthScale(pos);
  hit.className='stone';hit.dataset.letter=s.letter;hit.setAttribute('aria-label',s.letter);hit.style.cssText='left:'+pos.x*100+'%;top:'+pos.y*100+'%;width:'+Math.max(44,76*k)+'px;height:'+Math.max(44,48*k)+'px';
  hit.onclick=()=>choose(s);buttons.append(hit)
 }
}
function begin(to,ms,kind,extra={}){
 motion={from:{...position},to:{...to},start:performance.now(),duration:ms,kind,...extra};face=Math.sign(to.x-position.x)||face;
 mode=kind;update()
}
// Correct fragments make other planks in that choice group lose their
// magic. Keep the objects alive just long enough to tip and submerge them.
function discardAlternatives(s,t){
 if(!answer(rounds[round],s.step,s.letter).correct)return;
 let j=0;for(const q of stones){if(q.step!==s.step||q.id===s.id||broken.has(q.id))continue;const p=floatPose(q,t);discarded.push({stone:q,pos:p,start:t+j++*85});broken.add(q.id)}
}
function drawDiscarded(t){
 for(const d of discarded){const u=clamp((t-d.start)/850,0,1);if(u>=1)continue;const p=d.pos,k=p.scale||stoneScale;
  if(t>=d.start)ring(g,px(p),py(p)+12*k,k,u);
  const q={...p,y:p.y+Math.min(.085,43/H)*ease(u)};
  // Retain the original colour and scale early in the animation, then
  // sink into the dark surface with a little tilt and water ripple.
  etched(g,d.stone,q,k,Math.pow(1-u,1.35),false,(p.rot||0)+(d.stone.i%2?1:-1)*u*.68);
 }discarded=discarded.filter(d=>t-d.start<850)
}
function choose(s){
 if(mode!=='choose'||s.step!==step||broken.has(s.id))return;
 if(assembleFirst){
  discardAlternatives(s,performance.now());selected.push(s);step++;music.play('tap');
  if(step===rounds[round].parts.length){raftWrong=selected.some((q,i)=>q.letter!==rounds[round].parts[i]);if(host)rewardAnswer('long-'+VOWEL,3,round,0,String(round),selected.map(q=>q.letter).join(''),rounds[round].parts.join(''));joinRaft(performance.now())}else{const t=performance.now();gathered.set(s.id,{from:floatPose(s,t),index:step-1});mode='gather';motion={kind:'gather',stone:s,start:t,duration:730,from:{...position},to:{...position}};update()}
  return
 }
 music.play('jump');const p=floatPose(s,performance.now());perched=null;jumpTo(p,clamp(480+Math.hypot(px(p)-px(position),py(p)-py(position))*.45,530,820),'jump',{stone:s});
}
function land(s,t){
 const a=answer(rounds[round],step,s.letter);
 if(host&&!assembleFirst&&(!a.correct||a.complete))rewardAnswer('long-'+VOWEL,3,round,0,String(round),[...selected.map(q=>q.letter),s.letter].join('')+(a.correct?'':'_'),rounds[round].parts.join(''));
 if(!assembleFirst){position={...floatPose(s,t)};music.play('land');excite(s,t,face,!a.correct)}
 if(!a.correct){
  music.play('forest-wither');music.play('splash');try{navigator.vibrate?.(45)}catch{}
  const p=floatPose(s,t);broken.add(s.id);sinking={stone:s,start:t,pos:p,side:face||1};mode='sink';
  motion={start:t,duration:700,kind:'sink',from:{...position},to:assembleFirst?{...position}:{x:p.x,y:Math.min(.98,p.y+Math.min(.10,48/H))}};
  if(assembleFirst)excite(s,t,1,true);update();return
 }
 discardAlternatives(s,t);selected.push(s);step=a.next;if(!assembleFirst){perched=s;lastPerched=s;lastSafe={...position}}music.play('forest-orb');
 if(a.complete){hear();mode='settle';motion={from:{...position},to:{...position},start:t,duration:480,kind:'settle'};update();return}
 mode='choose';motion=null;update()
}
function finish(){
 mode='finished';active=false;motion=null;position={...end};
 if(host){music.play('forest-orb');update();const p={actorX:(rounds.length-1)*STRIDE+position.x*1000,actorY:position.y*700,cameraX:(rounds.length-1+camera)*STRIDE};dispose();host.onFinish(p);return}
 if(longACourse){completeStage(3);music.play('forest-orb');update();void navigateStage(stageHref(4,true));return}
 music.play('forest-complete');$('#ending').hidden=false;update()
}
function startGame(replay=false){
 if(replay||round>=rounds.length){if(longACourse)resetStageRewards('long-'+VOWEL,3);round=0;pass++;save()}
 $('#cover').hidden=true;$('#ending').hidden=true;active=true;music.startForest(Math.floor(round*13/rounds.length),'frozen');loadRound()
}
if(!host){if(assembleFirst)$('#cover p').textContent='Listen. Build a raft, then jump aboard.';
$('#start').onclick=()=>startGame();$('#replay').onclick=()=>startGame(true);if(round>0&&round<rounds.length)$('#start').textContent='Continue';
window.addEventListener('pagehide',()=>{speech.pause();music.stop()});}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);g.setTransform(D,0,0,D,0,0);
 const baseScale=clamp(Math.min(W*.135/64,H*.135/46),.63,1.9);stoneScale=Math.max(.78,baseScale*.88);foxSize=clamp(baseScale*47,38,80);fox.style.width=fox.style.height=foxSize+'px';
 backgrounds.clear();lightTile=-1;cacheBackground(Math.floor(Math.min(round,rounds.length-1)*STRIDE/TILE));update()
}
function cacheBackground(i){
 if(backgrounds.has(i))return backgrounds.get(i);const c=document.createElement('canvas');c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext('2d');ctx.setTransform(D,0,0,D,0,0);c.lakeLights=paintLakeJourney(ctx,W,H,i*TILE,worldCount||rounds.length,bankCount||rounds.length);backgrounds.set(i,c);for(const k of backgrounds.keys())if(Math.abs(k-i)>2)backgrounds.delete(k);return c
}
function etched(ctx,s,pos,scale=stoneScale,alpha=1,glow=false,rotation=0){
 ctx.save();ctx.translate(px(pos),py(pos));ctx.rotate(rotation);ctx.scale(scale,scale);ctx.globalAlpha=alpha;
 const light=lightAt(px(pos),py(pos));
 if(glow){ctx.shadowColor=litColor('#b9fff0',light);ctx.shadowBlur=11;ctx.fillStyle=litColor('#beffdf42',light);ctx.beginPath();ctx.ellipse(0,3,36,17,0,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
 const seed=Number(String(s.brick||'0').split('-').at(-1))||0;drawWood(ctx,s.letter,seed,s.step,.40+.20*clamp((pos.y-.40)/.50,0,1),light);ctx.restore()
}
function waves(t){drawLakeWaves(g,W,H,t,lightAtScreen)}
// A moving raft leaves expanding travelling ripples behind it in world
// space. They stay in the water while the camera and raft move onward.
function drawTrail(t){
 for(const q of wakeRings){const u=clamp((t-q.t)/1850,0,1);if(u>=1)continue;const r=4+u*25*q.k;
  g.save();g.globalAlpha=(1-u)*(1-u)*.40;g.strokeStyle=litColor('#d1fff4',lightAt(q.x,q.y));g.lineWidth=Math.max(.7,1.2*q.k);
  g.beginPath();g.ellipse(q.x-u*10*q.k,q.y,r*2.35,r*.42,0,0,2*Math.PI);g.stroke();g.restore()
 }wakeRings=wakeRings.filter(q=>t-q.t<1850)
}
function emitWake(t){
 if(!raftCenter||t-lastWake<95)return;lastWake=t;
 const k=stoneScale*.87,half=selected.length*31*k;const p=raftPose(0,t);wakeRings.push({x:px(raftCenter)-half-4*k,y:py(p)+12*k,t,k})
}
function drawFerry(t){
 if(!selected.length||!raftCenter)return;
 const poses=selected.map((s,i)=>raftPose(i,t)),k=stoneScale*.87;
 const u=mode==='join'?clamp((t-motion.start)/motion.duration,0,1):1;
 const fade=mode==='raft-sink'?1-clamp((t-motion.start)/motion.duration,0,1):1;
 const sailing=mode==='ferry',breath=.55+.25*Math.sin(t/240);
 if(!sailing)for(const p of poses)wake(g,px(p),py(p),p.scale,t,1);
 if(sailing){
  // A bow wave curls around the wet wood and V-shaped wakes trail behind.
  const first=poses[0],last=poses.at(-1),nose=px(last)+35*k,back=px(first)-34*k,y=(py(first)+py(last))/2+12*k;
  g.save();g.lineCap='round';g.lineWidth=1.5*k;g.strokeStyle=litColor('#dcfff4a5',lightAt(nose,y));
  g.beginPath();g.moveTo(nose-17*k,y-6*k);g.quadraticCurveTo(nose+16*k,y-5*k,nose+6*k,y+5*k);g.quadraticCurveTo(nose-3*k,y+11*k,nose-25*k,y+10*k);g.stroke();
  for(let j=0;j<3;j++){const sh=(t*.04+j*18)%58;g.globalAlpha=.38*(1-sh/70);g.strokeStyle=litColor('#d1fff4',lightAt(back-sh*k,y));
   g.beginPath();g.moveTo(back-sh*k,y-3*k);g.quadraticCurveTo(back-(sh+21)*k,y-(8+j*2)*k,back-(sh+41)*k,y-(13+j*3)*k);g.moveTo(back-sh*k,y+5*k);g.quadraticCurveTo(back-(sh+21)*k,y+(12+j*3)*k,back-(sh+41)*k,y+(18+j*4)*k);g.stroke()
  }g.restore()
 }
 // The timber faces stay visible. The join is a narrow luminous seam in
 // their contact point, not ropes, vines or grass.
 selected.forEach((s,i)=>{const p=poses[i];etched(g,s,p,p.scale,fade,!raftWrong,p.rot+(mode==='raft-sink'?(i%2?-.35:.35)*(1-fade):0))});
 if(u>.58){
  const amount=ease(clamp((u-.58)/.42,0,1))*fade;
  for(let i=1;i<poses.length;i++){
   const a=poses[i-1],b=poses[i],x=(px(a)+px(b))/2,y=(py(a)+py(b))/2;
   g.save();g.translate(x,y);g.rotate((a.rot+b.rot)*.5);g.scale(k,k);g.globalAlpha=amount;
   const grad=g.createRadialGradient(0,0,1,0,0,20);grad.addColorStop(0,raftWrong?'#a7bfce70':'#fff1abbd');grad.addColorStop(1,'#aff5d900');g.fillStyle=grad;g.fillRect(-20,-20,40,40);
   g.lineCap='round';g.strokeStyle=raftWrong?'#9fbcca9c':'#ffeea7';g.lineWidth=1.8;g.beginPath();g.moveTo(0,-12);g.quadraticCurveTo(-1,-4,1,4);g.lineTo(0,14);g.stroke();
   if(!raftWrong){g.strokeStyle='#b4ffe7';g.lineWidth=.8;g.beginPath();g.moveTo(0,-11);g.lineTo(1,12);g.stroke();
    for(let j=0;j<4;j++){const q=(t/550+j*.25)%1,angle=j*1.8;g.globalAlpha=amount*(1-q)*breath;g.fillStyle=j%2?'#f9dd9e':'#d2fcdf';g.beginPath();g.arc(Math.cos(angle)*q*15,Math.sin(angle)*q*17,1.1,0,2*Math.PI);g.fill()}
   }g.restore()
  }
 }
}
function beginFerry(t){
 // The player stays on the same board as the timbers lock together.
 // Stop off the far bank and make a real disembark jump.
 const dest={x:end.x-.14-(selected.length-1)*32*stoneScale*.87/W,y:.695};
 motion={from:{...raftCenter},to:dest,start:t,duration:5300,kind:'ferry'};mode='ferry';face=1;update()
}
function frame(t){
 if(disposed)return;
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
  else if(m.kind==='ferry'){raftCenter=pt(m.from,m.to,v);position=raftPose(selected.length-1,t);emitWake(t)}
  else if(m.kind==='pan'){camera=mix(m.cameraFrom,1,v);position={...end}}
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
   else if(m.kind==='dock'){music.play('land');position={...end};if(round===rounds.length-1){round++;save();finish()}else{mode='pan';motion={start:t,duration:1050,kind:'pan',cameraFrom:camera,from:end,to:end};update()}}
   else if(m.kind==='pan'){round++;save();music.setForestGrowth(Math.floor(round*13/rounds.length));loadRound()}
  }
 }else if(perched&&mode==='choose')position=floatPose(perched,t);
 if(['ferry','dock'].includes(mode))camera=Math.max(camera,clamp((position.x-.46)*1000/STRIDE,0,1));
 if(disposed)return;
 g.clearRect(0,0,W,H);const view=Math.min(round,rounds.length-1),origin=(view+camera)*STRIDE,offset=camera*W*STRIDE/1000;
 const tile=Math.floor(origin/TILE),a=cacheBackground(tile),b=cacheBackground(tile+1);g.drawImage(a,(tile*TILE-origin)*W/1000,0,W,H);g.drawImage(b,((tile+1)*TILE-origin)*W/1000,0,W,H);
 if(lightTile!==tile){sceneLights=collectLakeLights(a.lakeLights,b.lakeLights);lightTile=tile}lightTime=t;
 drawJourneyLife(g,W,H,origin,t,worldCount||rounds.length,bankCount||rounds.length,sceneLights);waves(t);
 g.save();g.translate(-offset,0);drawTrail(t);
 if(camera>.30&&round+1<rounds.length){
  const next=round+1,nextSeed=(next+1)*19+pass,ns=rounds[next].parts.flatMap((_,j)=>makeStones(rounds[next],j,nextSeed));
  for(const s of ns){const q=floatPose(s,t,next),p={...q,x:q.x+STRIDE/1000};const alpha=s.step? .6:1,k=p.scale||stoneScale;wake(g,px(p),py(p),k,t,alpha);etched(g,s,p,k,alpha,false,p.rot)}
 }
 for(const s of stones){
  if(broken.has(s.id)||selected.includes(s)&&['join','board','raft-land','ferry','dock','pan','raft-sink','finished'].includes(mode))continue;
  if(s.step<step&&!selected.includes(s))continue;
  const p=piecePose(s,t),chosen=selected.includes(s),alpha=s.step>step?.60:1,k=p.scale||stoneScale;
  wake(g,px(p),py(p),k,t,alpha);etched(g,s,p,k,alpha,chosen&&!assembleFirst,p.rot);
 }
 drawDiscarded(t);
 if(['join','board','raft-land','ferry','dock','pan','raft-sink','finished'].includes(mode))drawFerry(t);
 for(const r of ripples){const u=clamp((t-r.t)/800,0,1);if(u<1)ring(g,r.x,r.y,r.size,u)}ripples=ripples.filter(r=>t-r.t<800);
 if(sinking){const p=sinking.pos,u=clamp((t-sinking.start)/720,0,1);
  if(u<1){ring(g,px(p),py(p),stoneScale,u);
   // Tip the whole plank into the lake and let the water swallow it.
   const q={x:p.x,y:p.y+Math.min(.10,48/H)*ease(u)};
   etched(g,sinking.stone,q,stoneScale,Math.pow(1-u,.85),false,(sinking.stone.i%2?1:-1)*.70*u);
  }
 }
 for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=330*dt;p.life-=dt;g.save();g.globalAlpha=Math.max(0,p.life);g.fillStyle=litColor('#dbfff1',lightAt(p.x,p.y));g.beginPath();g.ellipse(p.x,p.y,p.size*.75,p.size*1.25,Math.atan2(p.vx,p.vy),0,Math.PI*2);g.fill();g.restore()}
 particles=particles.filter(p=>p.life>0);
 g.restore();
 const bankPose=mode==='cover'||mode==='finished'||(!perched&&mode==='choose')||mode==='pan'||(assembleFirst&&['settle','gather','join','sink','raft-sink'].includes(mode));
 const footOffset=bankPose?Math.min(15,foxSize*.25):['ferry','dock','board','raft-land'].includes(mode)?11*stoneScale*.87:mode==='join'?11*raftPose(selected.length-1,t).scale:11*(position.scale||stoneScale);
 fox.style.left=px(position)-camera*W*STRIDE/1000+'px';fox.style.top=py(position)-footOffset+'px';fox.style.rotate=mode==='ferry'?((raftPose(selected.length-1,t).rot||0)*14)+'deg':'0deg';fox.style.setProperty('--facing',face);// Sprite Studio expects seconds; play each jump as a single normalized clip.
 const illumination=lightAt(px(position),py(position)-foxSize*.4);
 if(matrix){const [r,b,c]=illumination.map(v=>Math.min(1.18,v+.15).toFixed(3));matrix.setAttribute('values',`${r} 0 0 0 0  0 ${b} 0 0 0  0 0 ${c} 0 0  0 0 0 1 0`)}
 const airborne=['jump','return','dock','board'].includes(mode)||(!assembleFirst&&mode==='sink');
 const progress=airborne&&motion?clamp((t-motion.start)/motion.duration,0,1):undefined;
 runner.frame(airborne?'jump':'idle',t/1000,progress);
 requestAnimationFrame(frame)
}
function dispose(){disposed=true;speech.pause();music.setSpeechActive(false);window.removeEventListener('resize',resize);buttons.replaceChildren()}
resize();window.addEventListener('resize',resize);listenArt();requestAnimationFrame(frame);
if(host)startGame(!!host.fresh);else if(longACourse&&new URLSearchParams(location.search).get('flow')==='1'){$('#cover').hidden=true;void showStageSplash(3,STAGES[2].title).then(()=>startGame())}
return {hear,dispose};
}
if(location.pathname.includes('stone-crossing')){
 const q=new URLSearchParams(location.search);
 if(q.get('course')==='long-a')location.replace(stageHref(3,q.get('flow')==='1'));else mountRaftCrossing();
}

