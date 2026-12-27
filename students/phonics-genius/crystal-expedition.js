import {STAGES,DESCENT,BLENDS,RAPIDS,GATE,wordClip,phoneme,letterClip,profileId,getJourney,completeStage,resetJourney,stageHref} from './long-a-data.js?v=6';
import {drawRoute,drawPassage,setPropMetric,drawDescentChoice,drawAscentChoice,DESCENT_PATH,ASCENT_PATH,ROUTE_START,DESCENT_EXIT,LAKE_SHORE,routeCamera,passageCamera,paintRapids,drawGate,PICTURES} from './crystal-expedition-art.js?v=6';
import {showStageSplash,navigateStage} from './stage-transition.js?v=1';
import {drawWood,woodWake,splashRing,litColor} from './lake-crossing-art.js?v=5';
import {STRIDE,paintLakeJourney,drawJourneyLife,collectLakeLights,lakeLight} from './lake-journey-world.js?v=5';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {speak,silence,setSound,warm} from './audio.js?v=3';
import {icon} from './icons.js?v=3';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search);
let stage=Math.max(1,Math.min(5,Number(q.get('stage'))||getJourney().stage));
if(stage===3)location.replace(stageHref(3,q.get('flow')==='1'));
const roundsFor=n=>n===1?DESCENT:n===2?BLENDS:n===4?RAPIDS:GATE;
let meta=STAGES[stage-1],rounds=roundsFor(stage);
const g=$('#scene').getContext('2d'),canvas=g.canvas,fox=$('#fox'),runner=mountRunner(fox,''),matrix=$('#fox-light-matrix'),buttons=$('#stones');
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=u=>u*u*(3-2*u);
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const keyFor=n=>'willena:crystal-lake-stage-'+n+':v1:'+profileId();
let stateKey=keyFor(stage);
let row=0,part=0,mode='cover',busy=true,active=false,time=0,W=1,H=1,D=1,foxSize=58,face=1;
const routeFor=n=>n===1?DESCENT_PATH:n===2?ASCENT_PATH:null;
let route=routeFor(stage),cameraX=0,metric={x:1,y:1},propUnit=1;
let actor=route?{...ROUTE_START[stage]}:{x:110,y:475},camera=route?routeCamera(stage,actor.y):0,journeyOffset=0,choices=[],picked=null,effect=null,pose='idle',clipProgress,gateOpen=false,modelVowel='',modelEnd='';
let currentRaft=null,raftBob=0,trail=[],lights=[],lightTile=-1,cached=new Map(),token=0;
function restore(){try{const s=JSON.parse(localStorage.getItem(stateKey));if(s&&Number.isInteger(s.row)&&s.row>=0&&s.row<rounds.length){row=s.row;if(route&&row){const past=route[stage===1?row-1:row*2-1];const p=past.reduce((best,v)=>Math.abs(v[0]-Number(s.x||485))<Math.abs(best[0]-Number(s.x||485))?v:best,past[0]);actor={x:p[0],y:p[1]};camera=routeCamera(stage,actor.y);cameraX=stage===2?passageCamera(actor.x):0}}}catch{}}
restore();
const save=()=>{try{localStorage.setItem(stateKey,JSON.stringify({row,x:actor.x}))}catch{}};
function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
function stroke(d,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(d))}
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function label(x,y,value,size=30,color='#e7f6f0'){g.font='600 '+size+'px Poppins,sans-serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(value,x,y)}
const fmt=v=>v==='a_e'?'a·e':v==='i_e'?'i·e':v;
function shuffle(values,salt=0){let a=values.slice(),n=(row+2)*9131+stage*721+salt*131;for(let i=a.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;let j=n%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function hud(){
 document.body.dataset.stage=stage;document.body.dataset.round=row;document.body.dataset.part=part;document.body.dataset.mode=mode;
 const done=getJourney().done;
 $('#stage-meter').innerHTML=STAGES.map(s=>'<button class="'+(s.id===stage?'current ':'')+(done.includes(s.id)?'done':'')+'" aria-label="Stage '+s.id+': '+s.title+'" data-stage-jump="'+s.id+'">'+s.id+'</button>').join('');
 $('#stage-meter').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(mode==='transition')return;const n=Number(b.dataset.stageJump);if(n!==stage){busy=true;void navigateStage(stageHref(n,true))}});
 const gems=rounds.map((_,i)=>{const a=i*TAU/rounds.length-Math.PI/2;return '<g transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/rounds.length)+')"><path d="M0 -6L4 -2.7L4 2.7L0 6L-4 2.7L-4 -2.7Z" fill="'+(i<row?'#c6eeb8':i===row?'#9ed4dc':'#42596b')+'" stroke="#a1d4cc" stroke-width=".6"/></g>'}).join('');
 $('#listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#263d4fe6" stroke="#93c6b4"/><circle cx="50" cy="50" r="29" fill="#253b4a" stroke="#629d9a"/>'+gems+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#a8e4dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 $('#instruction').textContent=mode==='wrong'?'Try again':mode==='ferry'?'Wonderful!':meta.caption;
 const parts=$('#parts');parts.replaceChildren();
 if(stage===2&&row<rounds.length){
  const r=rounds[row],arr=[r.onset,modelVowel?'a':'·',modelEnd||'·',modelVowel==='a_e'?'e':''];
  arr.filter(Boolean).forEach((c,i)=>{const b=document.createElement('span');b.textContent=c;b.className=i===3?'silent chosen':(i===1&&modelVowel||i===2&&modelEnd)?'chosen':'';parts.append(b)})
 }
 const picture=$('#picture');if(stage===5&&row<rounds.length&&active&&mode!=='finished'){picture.hidden=false;picture.innerHTML=PICTURES[rounds[row][0]]}else{picture.hidden=true}
}
function setMode(s){mode=s;document.body.dataset.mode=s;document.body.dataset.round=row;document.body.dataset.part=part}
function aria(v){return v==='a_e'?'a-e':v}
function poseFor(c,t=time){
 if(route)return {x:c.x-cameraX,y:c.y-camera};
 if(stage===4){return {x:c.x+Math.sin((t-c.start)/560+c.i*1.9)*36,y:c.y+Math.sin(t/330+c.i)*5}}
 return {x:c.x,y:c.y}
}
function placeButtons(){
 for(const c of choices){const p=poseFor(c),b=c.button;if(!b)continue;
  const unit=route?Math.max(.65,propUnit):propUnit,activeY=route?metric.y*unit/propUnit:metric.y;
  b.style.left=p.x/10+'%';b.style.top=(route?p.y-(stage===1?42:31)*activeY:p.y)/7+'%';b.style.width=Math.max(52,(route?156:156)*unit)+'px';b.style.height=Math.max(52,(stage===2?86:route?100:79)*unit)+'px';
 }
}
function renderChoices(){
 buttons.replaceChildren();for(const c of choices){let b=document.createElement('button');b.className='stone';b.dataset.value=c.value;b.setAttribute('aria-label',aria(c.value));b.onclick=()=>choose(c);b.disabled=busy;c.button=b;buttons.append(b)}placeButtons()
}
function updateButtons(){for(const c of choices)if(c.button)c.button.disabled=busy}
function makeChoices(){
 if(row>=rounds.length)return;
 const item=rounds[row];let vals,ys,xs;
 if(stage===1){vals=shuffle(item.options);xs=route[row].map(p=>p[0]);ys=route[row].map(p=>p[1])}
 else if(stage===2){vals=shuffle(part===0?['a','a_e','i_e']:[item.end,...['p','t','n','k','m'].filter(c=>c!==item.end).slice(row%2,row%2+2)],part);const points=route[row*2+part];xs=points.map(p=>p[0]);ys=points.map(p=>p[1])}
 else if(stage===4){vals=shuffle(item);xs=[255,500,745];ys=[390,500,600]}
 else{vals=shuffle(item);xs=[260,500,740];ys=[595,595,595]}
 choices=vals.map((value,i)=>({value,i,x:xs[i],y:ys[i],start:time}));renderChoices();hud()
}
function getAnswer(){const r=rounds[row];return stage===1?r.answer:stage===2?part===0?r.vowel:r.end:r[0]}
function promptClips(){const r=rounds[row];if(!r)return [];
 if(stage===1)return [phoneme(r.sound)];
 if(stage===2)return part===0?[phoneme(r.vowel==='a_e'?'long_a':'short_a')]:[letterClip(r.end)];
 if(stage===4)return [wordClip(r[0])];
 return [];
}
async function say(urls){if(!urls.length)return;music.setSpeechActive(true);try{await speak(urls)}finally{music.setSpeechActive(false)}}
function hear(){if(active&&row<rounds.length&&stage!==5){music.unlock();void say(promptClips())}}
function effectSound(ok){music.play(ok?'forest-orb':'forest-wither');if(!ok){try{navigator.vibrate?.(36)}catch{}}}
function animate(ms,fn){
 return new Promise(resolve=>{const start=performance.now();function step(t){const u=clamp((t-start)/ms,0,1);fn(u);if(u<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)})
}
async function leap(to,duration=520,follow=false){
 const from={...actor},cam=camera,camX=cameraX;face=Math.sign(to.x-from.x)||face;pose='jump';music.play('jump');
 await animate(duration,u=>{const v=ease(u);actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v)-Math.sin(Math.PI*u)*(route?(stage===1?66:95):105)};if(follow){camera=mix(cam,routeCamera(stage,to.y),v);if(stage===2)cameraX=mix(camX,passageCamera(to.x),v)}clipProgress=u});
 actor={...to};pose='idle';clipProgress=undefined;music.play('land')
}
async function wrong(c){
 effectSound(false);setMode('wrong');const p=poseFor(c);effect={kind:'sink',x:route?c.x:p.x,y:route?c.y:p.y,value:c.value,start:time,scale:1};c.sunk=true;
 if(stage===2){const previous={...actor};await leap({x:c.x,y:c.y-1},400,true);await sleep(160);await leap(previous,480,true)}
 else if(stage===4){const old={...actor};await leap({x:p.x,y:p.y-13},360);music.play('splash');await sleep(150);await leap(old,390)}
 else await sleep(630);
 effect=null;c.sunk=false;busy=false;setMode('choose');updateButtons();hud();hear()
}
async function descend(c){
 setMode('jump');picked=c;effectSound(true);await leap({x:c.x,y:c.y-1},600,true);
 effect={kind:'pulse',x:c.x,y:c.y,start:time};await sleep(260);effect=null;picked=null;if(row===rounds.length-1){choices=[];buttons.replaceChildren();await leap(DESCENT_EXIT,680,true);await sleep(180)}await advance()
}
async function blend(c){
 const r=rounds[row];effectSound(true);setMode('jump');picked=c;
 await leap({x:c.x,y:c.y-1},620,true);
 effect={kind:'pulse',x:c.x,y:c.y,start:time};
 if(part===0){modelVowel=c.value;hud();await sleep(240);effect=null;picked=null;part=1;busy=false;setMode('choose');makeChoices();hear();return}
 modelEnd=c.value;hud();choices=[];buttons.replaceChildren();setMode('bridge');
 // Hear the assembled word, with silent e kept silent. The next cluster
 // lies to the right, in the same continuous passage.
 await Promise.race([say([letterClip(r.onset),phoneme(r.vowel==='a_e'?'long_a':'short_a'),letterClip(r.end),wordClip(r.word)]),sleep(3000)]);
 effect=null;picked=null;
 if(row===rounds.length-1){await leap(LAKE_SHORE,780,true);await sleep(350)}
 modelVowel=modelEnd='';part=0;await advance()
}
async function ride(c){
 setMode('jump');picked=c;effectSound(true);const p=poseFor(c);currentRaft={x:p.x,y:p.y,value:c.value};c.sunk=true;
 await leap({x:p.x,y:p.y-12},360);music.play('splash');
 setMode('ferry');choices=[];buttons.replaceChildren();const a={...currentRaft};
 await animate(1750,u=>{const v=ease(u);journeyOffset=590*v;currentRaft={x:mix(a.x,850,v),y:mix(a.y,495,v)+Math.sin(u*TAU*3)*7,value:c.value};actor={x:currentRaft.x,y:currentRaft.y-13};raftBob=Math.sin(u*TAU*4)*.05;trail.push({x:currentRaft.x-65,y:currentRaft.y,start:time});if(trail.length>35)trail.shift()});
 await leap({x:920,y:475},350);currentRaft=null;actor={x:110,y:475};journeyOffset=0;trail=[];picked=null;await advance()
}
async function unlock(c){
 effectSound(true);setMode('unlock');picked=c;const p=poseFor(c);await leap({x:p.x,y:p.y-13},390);
 effect={kind:'pulse',x:p.x,y:p.y,start:time};await Promise.race([say([wordClip(rounds[row][0])]),sleep(1800)]);await sleep(180);effect=null;picked=null;
 if(row===rounds.length-1){gateOpen=true;choices=[];buttons.replaceChildren();$('#picture').hidden=true;await leap({x:500,y:515},730);await sleep(900)}
 else actor={x:110,y:475};
 await advance()
}
async function choose(c){
 if(!active||busy||mode!=='choose'||c.sunk)return;
 busy=true;updateButtons();silence();music.setSpeechActive(false);
 if(c.value!==getAnswer()){await wrong(c);return}
 if(stage===1)await descend(c);else if(stage===2)await blend(c);else if(stage===4)await ride(c);else await unlock(c)
}
async function advance(){
 row++;save();if(row>=rounds.length){await finish();return}
 music.setForestGrowth(Math.floor(row*13/rounds.length));busy=false;setMode('choose');makeChoices();hear()
}
async function finish(){
 completeStage(stage);try{localStorage.removeItem(stateKey)}catch{}busy=true;choices=[];buttons.replaceChildren();hud();
 if(stage<5){
  setMode('transition');silence();music.setSpeechActive(false);music.play('forest-orb');
  const next=stage+1;
  if(next===3){await navigateStage(stageHref(next,true));return}
  // Same document, audio engine, profile and HUD. The shared Gorges title
  // briefly announces the new scene. Only the separate raft engine navigates.
  await showStageSplash(next,STAGES[next-1].title,{swap:()=>{switchStage(next)}});
  busy=false;setMode('choose');makeChoices();hear();return
 }
 active=false;setMode('finished');hud();music.play('forest-complete');
 $('#end-title').textContent='The golden light is free!';
 $('#next').textContent='Adventure complete';$('#next').onclick=()=>location.assign('./');$('#ending').hidden=false;
}
function switchStage(n){
 stage=n;meta=STAGES[stage-1];rounds=roundsFor(stage);stateKey=keyFor(stage);route=routeFor(stage);
 row=part=0;actor=route?{...ROUTE_START[stage]}:{x:110,y:475};camera=route?routeCamera(stage,actor.y):0;cameraX=0;
 journeyOffset=0;choices=[];currentRaft=null;raftBob=0;trail=[];picked=effect=null;gateOpen=false;pose='idle';modelVowel=modelEnd='';restore();
 history.replaceState(null,'',stageHref(stage,true));setMode('transition');hud();warmStage();
}
function resetThis(){try{localStorage.removeItem(stateKey)}catch{} if(stage===1){resetJourney();for(const n of [1,2,4,5])try{localStorage.removeItem('willena:crystal-lake-stage-'+n+':v1:'+profileId())}catch{}}location.assign(stageHref(stage))}
function warmStage(){warm(rounds.flatMap(x=>stage===1?[phoneme(x.sound)]:stage===2?[phoneme(x.vowel==='a_e'?'long_a':'short_a'),letterClip(x.end),wordClip(x.word)]:[wordClip(x[0])]))}
async function start(withSplash=false){
 if(active)return;active=true;busy=true;$('#cover').hidden=true;music.unlock();music.startForest(Math.floor(row*13/rounds.length),'frozen');warmStage();if(withSplash){setMode('transition');await showStageSplash(stage,meta.title)}busy=false;setMode('choose');makeChoices();hear()
}
$('#home').innerHTML=icon('home');$('#fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
setSound(!music.muted);bindBunnyMute($('#mute'),music,muted=>setSound(!muted));$('#listen').onclick=hear;
$('#stage-label').textContent='Crystal Lake • Long A • '+stage+'/5';$('#stage-name').textContent=meta.title;$('#story').textContent=meta.story;$('#story-ko').textContent=meta.ko;
$('#model').hidden=stage!==1;document.querySelectorAll('[data-phoneme]').forEach(b=>b.onclick=()=>{music.unlock();void say([{src:phoneme(b.dataset.phoneme),el:b},wordClip(b.dataset.phoneme==='short_a'?'cap':'cape')])});
$('#start').textContent=row?'Continue':'Play';$('#start').onclick=()=>start(false);$('#restart').hidden=!row&&!(stage===1&&getJourney().done.length);$('#restart').onclick=resetThis;$('#replay').onclick=resetThis;
addEventListener('pagehide',()=>{silence();music.stop()});
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);propUnit=Math.min(W/790,H/700);metric={x:propUnit/(W/1000),y:propUnit/(H/700)};setPropMetric(metric.x,metric.y,propUnit);foxSize=clamp(Math.min(W*.085,H*.135),46,82);fox.style.width=fox.style.height=foxSize+'px';placeButtons()
}
function tile(i){if(cached.has(i))return cached.get(i);const c=document.createElement('canvas');c.width=1000;c.height=700;const ctx=c.getContext('2d');c.lights=paintLakeJourney(ctx,1000,700,i*800,5);cached.set(i,c);for(const k of cached.keys())if(Math.abs(k-i)>2)cached.delete(k);return c}
function lake(origin){
 let i=Math.floor(origin/800),a=tile(i),b=tile(i+1);g.drawImage(a,i*800-origin,0);g.drawImage(b,(i+1)*800-origin,0);
 if(i!==lightTile){lights=collectLakeLights(a.lights,b.lights);lightTile=i}drawJourneyLife(g,1000,700,origin,time,5);
}
function light(x,y,origin){return lakeLight(lights,origin+x,y,time)}
function timber(x,y,v,scale,origin,alpha=1,full=false){
 g.save();g.translate(x,y);g.scale(scale*metric.x,scale*metric.y);g.globalAlpha=alpha;
 const lit=light(x,y,origin);
 if(full){g.save();g.translate(-31,0);drawWood(g,'',2,0,.50,lit);g.restore();g.save();g.translate(31,0);drawWood(g,'',1,1,.50,lit);g.restore();label(0,-2,fmt(v),Math.max(35,20/(propUnit*scale)), '#172e35');}
 else drawWood(g,fmt(v),v.charCodeAt(0),0,.52,lit);
 g.restore()
}
function stone(x,y,v,glowing=false){
 g.save();g.translate(x,y);g.scale(metric.x,metric.y);const w=84;
 path('M-84 -10L-69 -24 -15 -28 72 -23 84 -4 73 29 31 35 -63 28Z',glowing?'#586c66':'#455563');
 path('M-84 -10L-69 -24 -15 -28 72 -23 84 -4 64 9 -65 9Z',glowing?'#c5e0ca':'#a6c8ca');stroke('M-71 -17L-15 -23 67 -18','#c9e3d74f',2);
 label(0,-4,v,Math.max(34,20/propUnit),'#102c3e');g.restore()
}
function frame(t){
 time=t;g.setTransform(D*W/1000,0,0,D*H/700,0,0);g.clearRect(0,0,1000,700);
 const origin=stage===4?STRIDE+row*590+journeyOffset:stage===5?3*STRIDE:0;
 if(route){
  const selected={x:actor.x,y:actor.y};const sinking=choices.find(c=>c.sunk);
  if(stage===1)drawRoute(g,camera,t,stage,selected,sinking);else drawPassage(g,cameraX,t,selected,sinking);
  g.save();g.translate(-cameraX,-camera);
  choices.forEach(c=>{if(c.sunk)return;
   if(stage===1){drawDescentChoice(g,c.x,c.y,fmt(c.value),1.06,['#9edce1','#b8abef','#a9e4d0'][c.i],true,1)}
   else drawAscentChoice(g,c.x,c.y,fmt(c.value),c===picked)
  });
  if(effect?.kind==='sink'){
   let u=clamp((t-effect.start)/650,0,1);
   if(stage===1){drawDescentChoice(g,effect.x,effect.y+u*65*metric.y,fmt(effect.value),1.06,'#f3969b',false,1-u)}
   else {g.globalAlpha=1-u;for(let k=0;k<9;k++){const x=effect.x+(k-4)*15+(k-4)*u*9,y=effect.y-23+(k%3)*12+u*u*(60+k*7);g.save();g.translate(x,y);g.rotate(u*(k-4)*.4);path('M-13 -8L5 -12 15 5 1 12 -14 4Z',k%2?'#72929a':'#a3b4bb');g.restore()}g.globalAlpha=1}
  }
  if(effect?.kind==='pulse'){let u=clamp((t-effect.start)/600,0,1);g.strokeStyle='#d9ffe0';g.globalAlpha=1-u;g.lineWidth=3;g.beginPath();g.arc(effect.x,effect.y-20,20+u*75,0,TAU);g.stroke();g.globalAlpha=1}
  if(stage===2&&mode==='bridge'){g.save();g.translate(actor.x,actor.y-125*metric.y);g.scale(metric.x,metric.y);label(0,0,rounds[Math.min(row,rounds.length-1)].word,38,'#eaf8cb');g.restore()}
  g.restore()
 }else{
  lake(origin);
  if(stage===4){paintRapids(g,t,journeyOffset/590);for(const q of trail){let u=clamp((t-q.start)/700,0,1);if(u===1)continue;g.globalAlpha=(1-u)*.45;g.strokeStyle='#c9fff5';g.lineWidth=2;g.beginPath();g.ellipse(q.x-u*48,q.y+9,15+u*65,4+u*10,0,0,TAU);g.stroke();g.globalAlpha=1}}
  if(stage===5)drawGate(g,row,t,gateOpen);
  for(const c of choices){if(c.sunk||mode==='bridge')continue;const p=poseFor(c);
   if(stage===5)stone(p.x,p.y,c.value,c===picked);
   else if(stage===4){woodWake(g,p.x,p.y,1.15,t,.7,light(p.x,p.y,origin));timber(p.x,p.y,c.value,1.15,origin,1,true)}
   else timber(p.x,p.y,c.value==='i_e'?'i·e':c.value,1.25,origin,c===picked?.55:1);
  }
  if(currentRaft){g.save();g.translate(currentRaft.x,currentRaft.y);g.rotate(raftBob);g.translate(-currentRaft.x,-currentRaft.y);woodWake(g,currentRaft.x,currentRaft.y,1.25,t,1,light(currentRaft.x,currentRaft.y,origin));timber(currentRaft.x,currentRaft.y,currentRaft.value,1.25,origin,1,true);g.restore()}
  if(effect?.kind==='carry')timber(effect.x,effect.y,effect.value,1.15,origin,1);
  if(effect?.kind==='sink'){let u=clamp((t-effect.start)/650,0,1);splashRing(g,effect.x,effect.y,1.2,u,light(effect.x,effect.y,origin));timber(effect.x,effect.y+u*45,effect.value,1.15,origin,1-u,stage===4)}
  if(effect?.kind==='pulse'){let u=clamp((t-effect.start)/600,0,1);g.globalAlpha=1-u;g.strokeStyle='#ffe6a6';g.lineWidth=3;g.beginPath();g.arc(effect.x,effect.y,20+u*100,0,TAU);g.stroke();g.globalAlpha=1}
 }
 const sy=actor.y-(route?camera:0);fox.style.left=(actor.x-cameraX)/10+'%';fox.style.top=sy/7+'%';fox.style.setProperty('--facing',face);fox.style.rotate=stage===4&&currentRaft?raftBob*180/Math.PI+'deg':'0deg';
 const illum=route?[1-Math.min(.28,camera/2200),1-Math.min(.15,camera/3000),1]:light(actor.x,actor.y-36,origin).map(x=>Math.min(1.15,x+.14));
 if(matrix){const [r,b,c]=illum.map(v=>v.toFixed(3));matrix.setAttribute('values',r+' 0 0 0 0 0 '+b+' 0 0 0 0 0 '+c+' 0 0 0 0 0 1 0')}
 runner.frame(pose,t/1000,clipProgress);placeButtons();requestAnimationFrame(frame)
}
resize();addEventListener('resize',resize);hud();requestAnimationFrame(frame);if(q.get('flow')==='1'&&stage!==3)void start(true);
