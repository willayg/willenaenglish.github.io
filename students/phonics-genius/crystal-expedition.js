import {stageRoute,goAdventure,routeCheckpoint,saveRouteCheckpoint,navigationEpoch} from './phonics-navigation.js?v=nav1';
import {showPhonicsFinale} from './phonics-finale.js?v=starsgate1';
import {retryStageRewards} from './phonics-stage-rewards.js?v=starsgate1';
import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=1';
import {readPractice} from './achievement-ledger.js?v=account1';
import {createMagicBlendPresenter,buildBlendPlan,blendTargets,BLEND_STEPS} from './magic-e-blend.js?v=2';
import {steam,geyser} from './cave-life.js?v=2';
import {STAGES,DESCENT,BLENDS,LONG_A_CROSSINGS,RAPIDS,GATE,wordClip,phoneme,letterClip,profileId,getJourney,completeStage,resetJourney,stageHref,REALM,VOWEL,raftKey,longSymbol,formatVowel,blendSound,stageKey,allRealmsDone,firstIncompleteRealm,resetAllRealms} from './long-a-data.js?v=progress1';
import {drawRoute,drawPassage,setPropMetric,drawDescentChoice,drawAscentChoice,drawCrystalFeedback,drawLakeMouth,DESCENT_PATH,ASCENT_PATH,ROUTE_START,DESCENT_EXIT,LAKE_SHORE,PASSAGE_OFFSET,LAKE_OFFSET,FALL_DROP,routeCamera,passageCamera,paintRapids,drawGate,drawCascade,drawPlungePool,drawFallCliff,drawGateMagic,PICTURES} from './crystal-expedition-art.js?v=finale2';
import {drawCrystalGarden,GARDEN_OBJECTS,gardenPath,gardenObjectPose,GARDEN_WIDTH} from './crystal-garden-art.js?v=5';
import {mountStoneRotationLock,warmStoneGlyphs} from './stone-rotation-lock.js?v=reward4';
import {showStageSplash,navigateStage} from './stage-transition.js?v=nav1';
import {drawWood,drawRapidsPlank,drawBrokenRapidsPlank,woodWake,splashRing,litColor} from './lake-crossing-art.js?v=11';
import {makeRapidWave,rapidPose,boardRapid,releaseRapid,canCatchRapid,missedRapidWave,rapidsDepth} from './rapids-flow.js?v=4';
import {mountRaftCrossing} from './stone-crossing.js?v=starsgate1';
import {STRIDE,paintLakeJourney,drawJourneyLife,collectLakeLights,lakeLight} from './lake-journey-world.js?v=wildlife1';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=ice-portal1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {icon} from './icons.js?v=3';
const $=s=>document.querySelector(s),q=new URLSearchParams(location.search);
let stage=Math.max(1,Math.min(5,Number(q.get('stage'))||getJourney().stage));
// Stage 3 mounts the proven raft controller into this same canvas and HUD.
const RAPIDS_START=STRIDE*LONG_A_CROSSINGS.length,RAPIDS_STEP=780,LAKE_END=LONG_A_CROSSINGS.length;
const FALL_X=RAPIDS_START+RAPIDS_STEP*RAPIDS.length+625,GATE_ORIGIN=FALL_X-40,WORLD_COUNT=Math.ceil((FALL_X+1100)/STRIDE);
let raftController=null,perched=null,departingBoard=null,retiredPlanks=[],riverArrival=null,lastFrame=0,riverWave=0,lastRapidLanes=[];
const rapidUnit=()=>Math.max(.60,propUnit)*.8;
const rapidLimit=()=>FALL_X-160;
const roundsFor=n=>n===1?DESCENT:n===2?BLENDS:n===3?LONG_A_CROSSINGS:n===4?RAPIDS:GATE;
let meta=STAGES[stage-1],rounds=roundsFor(stage);
const g=$('#scene').getContext('2d'),canvas=g.canvas,fox=$('#fox'),runner=mountRunner(fox,''),matrix=$('#fox-light-matrix'),buttons=$('#stones');
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=u=>u*u*(3-2*u);
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const keyFor=n=>stageKey(n);
let stateKey=keyFor(stage);const GLYPH_TABLETS=[[365,580],[455,500],[550,568],[645,478],[735,530],[818,408]];let lockState=null,activeTablet=null;
let row=0,part=0,mode='cover',busy=true,active=false,time=0,W=1,H=1,D=1,foxSize=58,face=1;
const routeFor=n=>n===1?DESCENT_PATH:n===2?ASCENT_PATH:null;
let route=routeFor(stage),cameraX=0,metric={x:1,y:1},propUnit=1;
let actor=route?{...ROUTE_START[stage]}:{x:110,y:475},camera=route?routeCamera(stage,actor.y):0,journeyOffset=0,choices=[],picked=null,effect=null,pose='idle',clipProgress,gateOpen=false,modelOnset='',modelVowel='',modelEnd='';
let garden=false,gardenEffects={},gardenTarget=null,gardenCamera=0,gardenEntry=false,gateLit=0,gateOpening=0,gatePulse=null;
let currentRaft=null,raftBob=0,trail=[],lights=[],lightTile=-1,cached=new Map(),token=0,foxOpacity=1,speechSerial=0;
const reduceCrystalMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const choiceColors=VOWEL==='a'?['#9edce1','#b8abef','#a9e4d0']:[REALM.gem[4],REALM.gem[1],REALM.gem[0]];
function setInitialPlace(n){if(n===4){actor={x:RAPIDS_START+85,y:486};cameraX=RAPIDS_START;camera=0}else if(n===5){actor={x:330,y:545};cameraX=0;camera=0}else if(n===3){actor={x:85,y:486};cameraX=0;camera=0}}
setInitialPlace(stage);
function restore(){try{const s=JSON.parse(localStorage.getItem(stateKey));if(s&&Number.isInteger(s.row)&&s.row>=0&&s.row<rounds.length){row=s.row;if(stage===5){if(s.lock?.row===row&&s.lock?.word===rounds[row][0])lockState=s.lock;if(lockState){const p=GLYPH_TABLETS[row];actor={x:p[0],y:p[1]-13}}else if(row){const p=GLYPH_TABLETS[row-1];actor={x:p[0],y:p[1]-13}}}else if(route&&row){const past=route[stage===1?row-1:row*BLEND_STEPS-1];const p=past.reduce((best,v)=>Math.abs(v[0]-Number(s.x||485))<Math.abs(best[0]-Number(s.x||485))?v:best,past[0]);actor={x:p[0],y:p[1]};camera=routeCamera(stage,actor.y);cameraX=stage===2?passageCamera(actor.x):0}else if(stage===4&&row){const x=Number(s.x);actor={x:Number.isFinite(x)&&x>=RAPIDS_START+row*RAPIDS_STEP-400&&x<=RAPIDS_START+row*RAPIDS_STEP+245?x:RAPIDS_START+row*RAPIDS_STEP+85,y:486};cameraX=Math.max(RAPIDS_START,actor.x-240);perched=boardRapid({value:rounds[row-1][0],i:0,y:actor.y},{x:actor.x,y:actor.y},performance.now(),RAPIDS_START+row*RAPIDS_STEP+255);}}}catch{}}
restore();
const save=()=>{try{localStorage.setItem(stateKey,JSON.stringify({row,x:actor.x,y:actor.y,...(stage===5&&lockState?{lock:lockState}:{})}))}catch{}};
const glyphLock=mountStoneRotationLock($('#stone-lock'),{onTurn:()=>music.play('land',.22),onHear:()=>{music.unlock();void say([wordClip(rounds[row][0])])},onWrong:value=>{rewardAnswer('long-'+VOWEL,5,row,0,String(row),value,rounds[row][0]);effectSound(false)},onCancel:()=>{activeTablet=null;busy=false;setMode('choose');updateButtons();hud()},onChange:state=>{lockState={row,...state};save()},onCorrect:async word=>{if(stage!==5||mode!=='lock'||!activeTablet||word!==rounds[row][0])return;lockState=null;rewardAnswer('long-'+VOWEL,5,row,0,String(row),word,rounds[row][0]);await unlock(activeTablet);activeTablet=null}});
const blendPresenter=createMagicBlendPresenter({speak:say,wordClip,phoneme,letterClip,blendSound,playCue:kind=>music.play(kind==='join'?'forest-orb':'forest-orb',kind==='join'?.23:.32)});
function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
function stroke(d,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(d))}
function oval(x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function label(x,y,value,size=30,color='#e7f6f0'){g.font='600 '+size+'px Poppins,sans-serif';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(value,x,y)}
const fmt=formatVowel;
const targets=r=>blendTargets(r,VOWEL,letterClip,phoneme,blendSound);
function shuffle(values,salt=0){let a=values.slice(),n=(row+2)*9131+stage*721+salt*131;for(let i=a.length-1;i>0;i--){n=(n*1664525+1013904223)>>>0;let j=n%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function hud(){
 document.body.dataset.stage=stage;document.body.dataset.round=row;document.body.dataset.part=part;document.body.dataset.mode=mode;
 const done=getJourney().done;
 $('#stage-meter').innerHTML=STAGES.map(s=>'<button class="'+(s.id===stage?'current ':'')+(done.includes(s.id)?'done':'')+'" aria-label="Stage '+s.id+': '+s.title+'" data-stage-jump="'+s.id+'">'+s.id+'</button>').join('');
 $('#stage-meter').querySelectorAll('button').forEach(b=>b.onclick=()=>{if(mode==='transition')return;const n=Number(b.dataset.stageJump);if(n!==stage){busy=true;void navigateStage(stageHref(n,true))}});
 const gems=rounds.map((_,i)=>{const a=i*TAU/rounds.length-Math.PI/2;return '<g transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/rounds.length)+')"><path d="M0 -6L4 -2.7L4 2.7L0 6L-4 2.7L-4 -2.7Z" fill="'+(i<row?'#c6eeb8':i===row?'#9ed4dc':'#42596b')+'" stroke="#a1d4cc" stroke-width=".6"/></g>'}).join('');
 $('#listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#263d4fe6" stroke="#93c6b4"/><circle cx="50" cy="50" r="29" fill="#253b4a" stroke="#629d9a"/>'+gems+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#a8e4dc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 $('#instruction').textContent=mode==='wrong'?'Try again':mode==='plunge'?(REALM.ending==='geyser'?'Up the geyser!':'Down the waterfall!'):mode==='ferry'?'Wonderful!':stage===5?'Find the glowing stone':stage===2?(rounds[row]?targets(rounds[row])[part].caption:meta.caption):meta.caption;
 const parts=$('#parts');parts.replaceChildren();
 if(stage===2&&row<rounds.length){
  const arr=[modelOnset||'·',modelVowel?VOWEL:'·',modelEnd||'·',modelVowel===longSymbol?'e':''];
  arr.filter(Boolean).forEach((c,i)=>{const b=document.createElement('span');b.textContent=c;b.className=i===3?'silent chosen':(i===0&&modelOnset||i===1&&modelVowel||i===2&&modelEnd)?'chosen':'';parts.append(b)})
 }
 $('#picture').hidden=true;
}
function setMode(s){mode=s;document.body.dataset.mode=s;document.body.dataset.round=row;document.body.dataset.part=part}
function aria(v){return fmt(v).replace('·','-')}
function poseFor(c,t=time){
 if(route)return {x:c.x-cameraX,y:c.y-camera};
 if(stage===4){const p=riverPose(c,t);return {x:p.x-cameraX,y:p.y-camera}}
 return {x:c.x,y:c.y}
}
function riverPose(c,t=time){return rapidPose(c,t)}
function placeButtons(){
 for(const c of choices){const p=poseFor(c),b=c.button;if(!b)continue;
  const unit=stage===4?rapidUnit():route?Math.max(.65,propUnit):propUnit,activeY=route?metric.y*unit/propUnit:metric.y,depth=stage===4?riverPose(c).scale:1;
  b.style.left=p.x/10+'%';b.style.top=(route?p.y-(stage===1?42:31)*activeY:p.y)/7+'%';b.style.width=Math.max(52,(stage===4?188:156)*unit*depth)+'px';b.style.height=stage===4?Math.max(36,Math.min(H/700*65,68*unit*depth))+'px':Math.max(52,(stage===2?86:route?100:79)*unit*depth)+'px';if(route)b.disabled=busy||(!reduceCrystalMotion&&time-c.start<180+c.i*65);if(stage===4){b.style.visibility=c.sunk||p.x<-130||p.x>1130?'hidden':'visible';b.disabled=busy||c.sunk||!canCatchRapid(riverPose(c),actor.x,cameraX,rapidLimit(row));}
 }
}
function renderChoices(){
 buttons.replaceChildren();for(const c of choices){let b=document.createElement('button');b.className='stone';b.dataset.value=c.value;b.setAttribute('aria-label',stage===5?'Discover ancient tablet '+(row+1):aria(c.value));if(stage===4){b.onclick=e=>{if(e.detail===0)choose(c)}}else b.onclick=()=>choose(c);b.disabled=busy;c.button=b;buttons.append(b)}placeButtons()
}
function updateButtons(){for(const c of choices)if(c.button)c.button.disabled=busy}
// Hit-test the current moving wood at pointer-down, including a generous
// margin outside the artwork. Shared nearest-lane arbitration prevents
// an expanded touch zone from choosing the neighbouring plank.
$('#world').addEventListener('pointerdown',e=>{
 if(stage!==4||mode!=='choose'||busy||!active)return;
 const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
 let best=null,score=Infinity;
 for(const c of choices){if(c.sunk)continue;const p=riverPose(c,performance.now());
  if(!canCatchRapid(p,actor.x,cameraX,rapidLimit(row)))continue;
  const sx=(p.x-cameraX)*W/1000,sy=(p.y-camera)*H/700,dx=Math.abs(x-sx),dy=Math.abs(y-sy);
  const rx=Math.max(34,92*rapidUnit()*p.scale+13),ry=Math.max(21,H/700*32);
  if(dx>rx||dy>ry)continue;const distance=(dx/rx)**2+(dy/ry)**2;
  if(distance<score){score=distance;best=c}
 }
 if(best){e.preventDefault();e.stopPropagation();void choose(best)}
},{capture:true,passive:false});
function makeChoices(){
 if(row>=rounds.length)return;
 const item=rounds[row];let vals,ys,xs;
 if(stage===1){vals=shuffle(item.options);xs=route[row].map(p=>p[0]);ys=route[row].map(p=>p[1])}
 else if(stage===2){vals=shuffle(targets(item)[part].options,part);const points=route[row*BLEND_STEPS+part];xs=points.map(p=>p[0]);ys=points.map(p=>p[1])}
 else if(stage===4){const trailing=retiredPlanks.map(({board})=>({lane:board.lane,x:riverPose(board,time).x}));choices=makeRapidWave(shuffle(item,riverWave),RAPIDS_START+row*RAPIDS_STEP,actor.x,time,riverWave,{cameraX,previousLanes:lastRapidLanes,occupiedLane:perched?.lane??-1,trailing,clearance:Math.max(155,194*rapidUnit()/(W/1000)*1.24)});lastRapidLanes=choices.map(c=>c.lane);renderChoices();hud();return}
 else if(stage===5){const [x,y]=GLYPH_TABLETS[row];choices=[{value:'tablet',i:row,x,y,start:time}];renderChoices();hud();return}
 choices=vals.map((value,i)=>({value,i,x:xs[i],y:ys[i],start:time}));renderChoices();hud()
}
function getAnswer(){const r=rounds[row];return stage===1?r.answer:stage===2?targets(r)[part].answer:r[0]}
function promptClips(){const r=rounds[row];if(!r)return [];
 if(stage===1)return [phoneme(r.sound)];
 if(stage===2)return [targets(r)[part].audio];
 if(stage===4)return [wordClip(r[0])];
 return [];
}
async function say(urls){if(!urls.length)return;const serial=++speechSerial;music.setSpeechActive(true);try{await speak(urls)}finally{if(serial===speechSerial)music.setSpeechActive(false)}}
function hear(){if(stage===2&&busy)return;if(stage===3&&raftController){raftController.hear();return}if(active&&row<rounds.length&&stage!==5){music.unlock();void say(promptClips())}}
function effectSound(ok){music.play(ok?'forest-orb':'forest-wither');if(!ok){try{navigator.vibrate?.(route?[45,25,60]:36)}catch{}}}
function animate(ms,fn){
 return new Promise(resolve=>{const start=performance.now();function step(t){const u=clamp((t-start)/ms,0,1);fn(u);if(u<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)})
}
async function leap(to,duration=520,follow=false){
 const from={...actor},cam=camera,camX=cameraX;face=Math.sign(to.x-from.x)||face;pose='jump';music.play('jump');
 await animate(duration,u=>{const v=ease(u);actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v)-Math.sin(Math.PI*u)*(route?(stage===1?66:95):105)};if(follow){camera=mix(cam,routeCamera(stage,to.y),v);if(stage===2)cameraX=mix(camX,passageCamera(to.x),v)}clipProgress=u});
 actor={...to};pose='idle';clipProgress=undefined;music.play('land')
}
async function awaitForwardBoard(c,duration){
 // The pointer registers immediately. An incoming plank is selected and
 // highlighted, then BF waits just long enough for a forward landing.
 while(riverPose(c,performance.now()+duration).x<actor.x+16)await new Promise(requestAnimationFrame);
}
async function leapRiver(c,duration=600,allowBack=false){const from={...actor};pose='jump';face=1;music.play('jump');await animate(duration,u=>{const p=riverPose(c,performance.now()),v=ease(u);actor={x:allowBack?mix(from.x,p.x,v):Math.max(actor.x,from.x,mix(from.x,p.x,v)),y:mix(from.y,p.y-13,v)-Math.sin(Math.PI*u)*104};clipProgress=u});const p=riverPose(c,performance.now());actor={x:p.x,y:p.y-13};pose='idle';clipProgress=undefined;music.play('land')}
async function wrong(c){
 effectSound(false);setMode('wrong');const p=poseFor(c);effect={kind:route?'electric':'sink',x:route?c.x:p.x,y:route?c.y:p.y,value:c.value,i:c.i,start:performance.now(),duration:stage===2?1040:720};c.sunk=true;
 if(stage===2){const previous={...actor};await leap({x:c.x,y:c.y-1},400,true);await sleep(160);await leap(previous,480,true)}
 else if(stage===4){const safe=perched;effect=null;c.sunk=false;picked=c;await awaitForwardBoard(c,530);const old={...actor};departingBoard=safe;perched=null;await leapRiver(c,530);const wet=riverPose(c,performance.now());c.sunk=true;effect={kind:'sink',x:wet.x,y:wet.y,value:c.value,start:time};music.play('splash');await animate(390,u=>{actor={x:wet.x,y:wet.y-13+u*35}});if(safe){await leapRiver(safe,630,true);perched=safe}else await leap(old,560);departingBoard=null;picked=null;face=1;}
 else await sleep(720);
 effect=null;if(stage!==4)c.sunk=false;busy=false;setMode('choose');updateButtons();hud();hear()
}
async function descend(c){
 setMode('jump');picked=c;effectSound(true);await leap({x:c.x,y:c.y-1},600,true);
 effect={kind:'pulse',x:c.x,y:c.y,value:c.value,i:c.i,start:performance.now(),duration:520};await sleep(520);effect=null;picked=null;if(row===rounds.length-1){choices=[];buttons.replaceChildren();await leap(DESCENT_EXIT,680,true);await sleep(180)}await advance()
}
async function beginBlendRound(){
 if(stage!==2||row>=rounds.length||!active)return;
 busy=true;choices=[];buttons.replaceChildren();modelOnset=modelVowel=modelEnd='';part=0;setMode('blend-demo');hud();
 const r=rounds[row],plan=buildBlendPlan(r);
 warm([wordClip(r.word),...(plan.long&&plan.baseIsWord?[wordClip(plan.base)]:[]),letterClip(r.onset),phoneme('short_'+plan.vowel),phoneme(blendSound(r)),letterClip(r.end)]);
 await blendPresenter.present(r,'preview');
 if(stage!==2||!active)return;
 busy=false;setMode('choose');makeChoices();hear();
}
async function blend(c){
 const r=rounds[row];effectSound(true);setMode('jump');picked=c;
 await leap({x:c.x,y:c.y-1},620,true);
 effect={kind:'pulse',x:c.x,y:c.y,value:c.value,i:c.i,start:performance.now(),duration:650};
 if(part===0)modelOnset=c.value;else if(part===1)modelVowel=c.value;else modelEnd=c.value;
 hud();if(part<BLEND_STEPS-1){await sleep(650);effect=null;picked=null;part++;busy=false;setMode('choose');makeChoices();hear();return}
 choices=[];buttons.replaceChildren();setMode('blend-result');
 // Reward all three correct jumps with the whole word and its actual glyph.
 // The full recording finishes before the next model starts, even on mobile.
 await blendPresenter.present(r,'result');
 effect=null;picked=null;
 if(row===rounds.length-1){await leap(LAKE_SHORE,780,true);await sleep(350)}
 modelOnset=modelVowel=modelEnd='';part=0;await advance()
}
// Keep the selected board alive and moving after landing. The next group
// flows in immediately. There is no ferry animation or reset to the left.
async function ride(c){
 setMode('jump');picked=c;face=1;effectSound(true);const spoken=say([wordClip(c.value)]);await awaitForwardBoard(c,620);const former=perched;departingBoard=null;perched=null;if(former){retiredPlanks.push({board:releaseRapid(former,time),start:time+110,breaking:true});music.play('splash',.22);}
 await leapRiver(c,620);perched=boardRapid(c,riverPose(c,performance.now()),performance.now(),RAPIDS_START+(row+1)*RAPIDS_STEP+245);for(const other of choices)if(other!==c&&!other.sunk)retiredPlanks.push({board:other,start:time});departingBoard=null;choices=[];buttons.replaceChildren();music.play('splash',.35);
 const p=riverPose(perched,time);trail.push({x:p.x,y:p.y,start:time});picked=null;await Promise.race([spoken,sleep(1300)]);
 if(row===rounds.length-1){await rushToFalls();await advance();return}
 await advance()
}
async function rushToFalls(){
 setMode('ferry');busy=true;choices=[];buttons.replaceChildren();hud();
 const p=riverPose(perched,time),from={x:p.x,y:p.y};perched=null;
 currentRaft={...from,value:rounds[row][0]};const lip={x:FALL_X+8,y:470};
 await animate(2600,u=>{const v=ease(u);currentRaft={x:mix(from.x,lip.x,v),y:mix(from.y,lip.y,v)+Math.sin(u*TAU*5)*9,value:rounds[row][0]};actor={x:currentRaft.x,y:currentRaft.y-13};raftBob=Math.sin(u*TAU*7)*.095;trail.push({x:currentRaft.x-60,y:currentRaft.y,start:time});if(trail.length>40)trail.shift()});
 retiredPlanks=[];departingBoard=null;trail=[]; // Retired upper-river debris must never follow the cinematic camera into the lower chamber.
 if(REALM.ending==='rapids'){
  const fromFox={...actor},fromCam=cameraX;const shore={x:GATE_ORIGIN+330,y:545};
  await animate(1900,u=>{const v=ease(u);cameraX=mix(fromCam,GATE_ORIGIN,v);actor={x:mix(fromFox.x,shore.x,v),y:mix(fromFox.y,shore.y,v)-Math.sin(Math.PI*u)*28};currentRaft={x:actor.x,y:actor.y+13,value:rounds[row][0]};raftBob=.08*Math.sin(u*TAU*4)});
  currentRaft=null;pose='idle';cameraX=GATE_ORIGIN;camera=0;riverArrival={x:330,y:545};return;
 }
 if(REALM.ending==='geyser'){
  const fromFox={...actor},fromCam=cameraX;
  setMode('geyser');pose='jump';music.play('splash');currentRaft=null;
  await animate(2300,u=>{const v=ease(u);actor={x:mix(fromFox.x,GATE_ORIGIN+330,v),y:mix(fromFox.y,545,v)-Math.sin(Math.PI*u)*245};cameraX=mix(fromCam,GATE_ORIGIN,v);clipProgress=u;effect={kind:'geyser',x:actor.x,y:540,start:time,power:.3+Math.sin(Math.PI*u)*1.35}});
  effect=null;pose='idle';clipProgress=undefined;camera=0;cameraX=GATE_ORIGIN;riverArrival={x:330,y:545};return;
 }
 setMode('plunge');hud();pose='jump';music.play('jump');const cam={x:cameraX,y:camera};
 const landing={x:GATE_ORIGIN+64,y:FALL_DROP+440},shore={x:GATE_ORIGIN+330,y:FALL_DROP+545},fromFox={...actor};
 await animate(2300,u=>{
  const fall=u*u,travel=ease(u);currentRaft={x:mix(lip.x,FALL_X+100,travel),y:lip.y+fall*(FALL_DROP+95),value:rounds[row][0]};raftBob=.95*travel;
  actor={x:mix(fromFox.x,landing.x,travel),y:mix(fromFox.y,landing.y,fall)-Math.sin(Math.PI*u)*52};clipProgress=u;
  cameraX=mix(cam.x,GATE_ORIGIN,travel);camera=mix(cam.y,FALL_DROP,fall)
 });
 currentRaft=null;pose='idle';clipProgress=undefined;actor=landing;cameraX=GATE_ORIGIN;camera=FALL_DROP;
 music.play('splash');effect={kind:'plunge',x:landing.x,y:landing.y,start:time};
 // Enter the water feet-first, vanish fully beneath the turbulent surface,
 // then emerge before jumping to the gate's dry shore.
 await animate(340,u=>{actor={x:landing.x,y:landing.y+68*u};foxOpacity=1-u});await sleep(360);foxOpacity=0;await animate(460,u=>{actor={x:landing.x+45*u,y:landing.y+68*(1-u)};foxOpacity=u});foxOpacity=1;effect={kind:'plunge',x:actor.x,y:actor.y,start:time};music.play('splash',.35);await leap(shore,680);effect=null;riverArrival={x:shore.x-GATE_ORIGIN,y:shore.y-FALL_DROP};
}
async function discoverGlyph(c){
 if(!active||busy||mode!=='choose'||stage!==5||c!==choices[0])return;busy=true;updateButtons();activeTablet=c;setMode('glyph-jump');if(Math.hypot(actor.x-c.x,actor.y-(c.y-13))>2)await leap({x:c.x,y:c.y-13},460);setMode('lock');glyphLock.open(rounds[row][0],{alternatives:rounds[row].slice(1),saved:lockState,fallbackSvg:PICTURES[rounds[row][0]]})
}
async function unlock(c){
 effectSound(true);setMode('unlock');picked=c;const p=poseFor(c);if(Math.hypot(actor.x-p.x,actor.y-(p.y-13))>2)await leap({x:p.x,y:p.y-13},390);
 effect={kind:'pulse',x:p.x,y:p.y,start:time};gatePulse={x:p.x,y:p.y,index:row,start:time};const answered=row;
 await Promise.all([Promise.race([say([wordClip(rounds[row][0])]),sleep(1800)]),(async()=>{await sleep(390);gateLit=Math.max(gateLit,answered+1);music.play('forest-orb');await sleep(700)})()]);effect=null;picked=null;gatePulse=null;
 if(row===rounds.length-1){gateOpen=true;choices=[];buttons.replaceChildren();$('#picture').hidden=true;music.play('forest-complete');await animate(1750,u=>{gateOpening=ease(u)});await leap({x:825,y:313},860);await sleep(280)}
 // Stay on the last correct stone; no teleport back to the left.
 await advance()
}
async function choose(c){
 if(!active||busy||mode!=='choose'||c.sunk)return;if(stage===5){await discoverGlyph(c);return}if(stage===4&&!canCatchRapid(riverPose(c,performance.now()),actor.x,cameraX,rapidLimit(row)))return;
 busy=true;updateButtons();silence();music.setSpeechActive(false);
 rewardAnswer('long-'+VOWEL,stage,row,stage===2?part:0,String(row),c.value,getAnswer(),stage===2?BLEND_STEPS:1);
 if(c.value!==getAnswer()){await wrong(c);return}
 if(stage===1)await descend(c);else if(stage===2)await blend(c);else if(stage===4)await ride(c);else await unlock(c)
}
async function advance(){
 row++;riverWave=0;save();if(row>=rounds.length){await finish();return}
 music.setForestGrowth(Math.floor(row*13/rounds.length));if(stage===2){await beginBlendRound();return}busy=false;setMode('choose');makeChoices();hear()
}
// One Turtle King closing line per region, before the existing shared reward card.
const CRYSTAL_ENDINGS=Object.freeze({
 "a": {
  "en": "Wonderful, Bunny Fox! The amethyst door is open. Follow the river into the crystal depths.",
  "ko": "잘했어요, 바니 폭스! 자수정 문이 열렸어요. 강을 따라 수정 동굴 깊은 곳으로 가요.",
  "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_b9f5b11d1437247f3be3d621a814981f74cfc484.mp3"
 },
 "i": {
  "en": "You did it! The emerald door shines again. A warm glow is waiting beyond it.",
  "ko": "해냈어요! 에메랄드 문이 다시 빛나요. 문 너머에는 따뜻한 빛이 기다리고 있어요.",
  "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_3e8a9fac8c8ddfb1c4a3bcc06af67d64873db12a.mp3"
 },
 "o": {
  "en": "Well done! The ruby door is open. One last sapphire door stands between you and the crystal garden.",
  "ko": "잘했어요! 루비 문이 열렸어요. 수정 정원까지 마지막 사파이어 문 하나만 남았어요.",
  "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_30275dae1bc2c5dcb88c87e124981082be12a32d.mp3"
 },
 "u": {
  "en": "The sapphire door is open! You have awakened all four crystal doors. The crystal garden is yours to explore.",
  "ko": "사파이어 문이 열렸어요! 네 개의 수정 문을 모두 깨웠네요. 이제 수정 정원을 탐험해요.",
  "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_e4db111108492555f76ec50627ae4c35f981f93b.mp3"
 }
});
async function narrateCrystalEnding(){
 const line=CRYSTAL_ENDINGS[VOWEL];if(!line)return;
 // Keep the opened gate visible. Subtitles use the same quiet glass treatment
 // as the cave HUD, and skip never writes or changes a reward.
 const panel=document.createElement('section');panel.id='crystal-ending-story';panel.setAttribute('role','region');panel.setAttribute('aria-label','Turtle King');
 panel.style.cssText='position:fixed;z-index:1000;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(86vw,700px);box-sizing:border-box;padding:12px 16px;border-radius:16px;border:1px solid #a6d8cc88;background:#122b42e8;color:#fff3df;text-align:center;font:600 clamp(15px,3.2vw,22px)/1.4 Poppins,system-ui,sans-serif;box-shadow:0 5px 18px #06162688;';
 const en=document.createElement('p'),ko=document.createElement('p'),skip=document.createElement('button');
 en.textContent=line.en;en.style.margin='0';ko.textContent=line.ko;ko.lang='ko';ko.style.cssText='margin:6px 0 0;color:#dbdfdf;font-size:.76em';skip.type='button';skip.textContent='Skip';skip.setAttribute('aria-label','Skip story');skip.style.cssText='margin-top:8px;padding:6px 18px;min-height:44px;border:1px solid #aecac8;border-radius:999px;color:#fff3df;background:#24465c;font:inherit;font-size:14px;cursor:pointer';
 panel.append(en,ko,skip);document.body.append(panel);
 let stop;const skipped=new Promise(r=>stop=r);skip.onclick=()=>{silence();stop()};
 try{await Promise.race([Promise.all([say([line.audio]),sleep(2100)]),skipped])}
 finally{panel.remove()}
}
async function finish(){
 rewardFinish('long-'+VOWEL,stage);completeStage(stage);saveRouteCheckpoint({stage,vowel:VOWEL,completed:true});try{localStorage.removeItem(stateKey)}catch{}busy=true;choices=[];buttons.replaceChildren();hud();
 if(stage===1){
  setMode('transition');silence();music.setSpeechActive(false);music.play('forest-orb');
  const from={x:cameraX-PASSAGE_OFFSET.x,y:camera-PASSAGE_OFFSET.y};switchStage(2);
  // Same global coordinate at the shaft exit and passage entrance.
  cameraX=from.x;camera=from.y;actor={...ROUTE_START[2]};
  await animate(1300,u=>{const v=ease(u);cameraX=mix(from.x,0,v);camera=mix(from.y,0,v)});
  await beginBlendRound();return
 }
 if(stage===2){
  setMode('transition');silence();music.setSpeechActive(false);
  const cam=cameraX,dest=LAKE_SHORE.x-85;await animate(1100,u=>{cameraX=mix(cam,dest,ease(u))});
  switchStage(3);enterRaft(true);return
 }
 if(stage===4){
  // The pool was already visible during the waterfall descent; changing
  // the learning stage changes only the exercise, not the environment.
  setMode('transition');silence();music.setSpeechActive(false);switchStage(5);
  if(riverArrival)actor={...riverArrival};busy=false;setMode('choose');makeChoices();return
 }
 active=false;setMode('finished');hud();
 const finaleEpoch=navigationEpoch();await narrateCrystalEnding();if(finaleEpoch!==navigationEpoch())return;
 const destination=REALM.next||firstIncompleteRealm();
 // Each vowel gets the shared reward celebration before its existing doorway
 // animation. The final garden remains exclusive to the complete expedition.
 showPhonicsFinale('long-'+VOWEL,{retry:retryStageRewards,
  replay:()=>{for(const n of [1,2,3,4,5]){resetStageRewards('long-'+VOWEL,n);try{localStorage.removeItem(n===3?raftKey():keyFor(n))}catch{}}goAdventure(stageHref(1,false,VOWEL))},
  next:destination&&VOWEL!=='u'?()=>walkThroughDoor(destination,1):null,
  ...(VOWEL==='u'&&allRealmsDone()?{explore:()=>enterGarden()}:{} )
 });
}

async function walkThroughDoor(v,stage=1,garden=false){
 const epoch=navigationEpoch();setMode('garden-entry');gardenEntry=true;pose='run';face=1;const fade=$('#garden-fade'),from={...actor};fade.hidden=false;fade.style.opacity='0';
 await animate(850,u=>{actor={x:mix(from.x,850,u),y:from.y};fade.style.opacity=String(clamp(u*1.35-.2,0,1));foxOpacity=1-u*.88});
 if(epoch!==navigationEpoch())return;goAdventure(stageHref(stage,true,v)+'&door=1'+(garden?'&garden=1':''));
}
// The garden is a separate visual room, never another homework/mastery task.
async function enterGarden(){
 setMode('garden-entry');gardenEntry=true;pose='run';face=1;
 const fade=$('#garden-fade'),from={...actor};fade.hidden=false;fade.style.opacity='0';
 await animate(800,u=>{actor={x:mix(from.x,850,u),y:from.y};fade.style.opacity=String(clamp(u*1.35-.2,0,1));foxOpacity=1-u*.88});fade.style.opacity='1';
 garden=true;gatePulse=null;gateOpening=1;actor={x:35,y:gardenPath(35)};foxOpacity=1;gardenEffects={};gardenTarget=null;gardenCamera=0;pose='run';setMode('garden');music.setForestGrowth(13);
 $('#garden-controls').hidden=false;$('#garden-targets').replaceChildren();
 for(const obj of GARDEN_OBJECTS){const b=document.createElement('button');b.type='button';b.className='garden-target';b.setAttribute('aria-label',obj.name);b.dataset.gardenObject=obj.id;if(obj.id==='snake'){b.style.zIndex='3';b.style.width='clamp(44px,6vw,82px)';b.style.height='clamp(44px,8vh,70px)'}b.style.left=obj.x/10+'%';b.style.top=obj.y/7+'%';b.onclick=e=>{e.stopPropagation();touchGarden(obj.id)};$('#garden-targets').append(b)}
 await animate(950,u=>{actor={x:mix(35,151,ease(u)),y:gardenPath(mix(35,151,ease(u)))};fade.style.opacity=String(1-u)});fade.hidden=true;pose='idle';gardenEntry=false;busy=false;touchGarden('tree',false);
}
function touchGarden(id,move=true){if(!garden||gardenEntry)return;const base=GARDEN_OBJECTS.find(o=>o.id===id);if(!base)return;const obj=gardenObjectPose(base,performance.now());gardenEffects[id]=performance.now();music.play(id==='pool'?'splash':'forest-orb',.45);if(move)gardenTarget=clamp(obj.x,38,GARDEN_WIDTH-38)}
$('#world').addEventListener('pointerdown',e=>{if(!garden||gardenEntry||e.target.closest('button'))return;const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/W*1000+gardenCamera,y=(e.clientY-rect.top)/H*700;const nearby=GARDEN_OBJECTS.map(base=>{const o=gardenObjectPose(base,performance.now());return {o,d:Math.hypot((x-o.x),y-o.y)}}).sort((a,b)=>a.d-b.d)[0];if(nearby?.d<78){touchGarden(nearby.o.id);return}gardenTarget=clamp(x,38,GARDEN_WIDTH-38)},{passive:true});
$('#garden-replay').onclick=()=>$('#replay').click();
$('#garden-left').onclick=()=>{if(garden&&!gardenEntry)gardenTarget=clamp(actor.x-620,38,GARDEN_WIDTH-38)};
$('#garden-right').onclick=()=>{if(garden&&!gardenEntry)gardenTarget=clamp(actor.x+620,38,GARDEN_WIDTH-38)};
$('#garden-return').onclick=()=>{if(garden&&!gardenEntry)gardenTarget=150};

function enterRaft(fresh=false){
 raftController=mountRaftCrossing({runner,music,fresh,worldCount:WORLD_COUNT,bankCount:LAKE_END,
 onUpdate:(r,p,m)=>{row=r;part=p;mode=m;},
 onFinish:p=>{rewardFinish('long-'+VOWEL,3);completeStage(3);saveRouteCheckpoint({stage:3,vowel:VOWEL,completed:true});raftController=null;switchStage(4);resize();actor={x:p.actorX,y:p.actorY};cameraX=p.cameraX;camera=0;
 // Continue from the last island, panning downstream in the actual lake.
 const cam=cameraX;void animate(840,u=>cameraX=mix(cam,RAPIDS_START,ease(u))).then(()=>{busy=false;setMode('choose');makeChoices();hear()})}
 });
}
function switchStage(n){
 blendPresenter.hide();stage=n;meta=STAGES[stage-1];rounds=roundsFor(stage);stateKey=keyFor(stage);route=routeFor(stage);
 row=part=0;actor=route?{...ROUTE_START[stage]}:{x:110,y:475};camera=route?routeCamera(stage,actor.y):0;cameraX=0;
 journeyOffset=0;foxOpacity=1;choices=[];currentRaft=null;raftBob=0;trail=[];perched=departingBoard=null;retiredPlanks=[];riverWave=0;lastRapidLanes=[];picked=effect=null;gateOpen=false;gateLit=gateOpening=0;gatePulse=null;lockState=null;activeTablet=null;glyphLock.close();pose='idle';modelOnset=modelVowel=modelEnd='';setInitialPlace(n);if(n!==3)save();
 stageRoute(stageHref(stage,true),{inPlace:true});setMode('transition');hud();warmStage();
}
registerStageRecovery('long-'+VOWEL,n=>{resetStageRewards('long-'+VOWEL,n);try{localStorage.removeItem(n===3?raftKey():keyFor(n))}catch{}goAdventure(stageHref(n,true))});
function resetThis(){resetStageRewards('long-'+VOWEL,stage);if(stage===1)for(let n=2;n<=5;n++)resetStageRewards('long-'+VOWEL,n);try{localStorage.removeItem(stage===3?raftKey():stateKey)}catch{} if(stage===1){resetJourney();for(const n of [1,2,4,5])try{localStorage.removeItem(keyFor(n))}catch{}}goAdventure(stageHref(stage))}
function warmStage(){if(stage===5){warmStoneGlyphs(rounds.map(x=>x[0]));warm([CRYSTAL_ENDINGS[VOWEL].audio])}if(stage===2)warmStoneGlyphs(rounds.map(x=>x.word));warm(rounds.flatMap(x=>stage===3?[x.audio]:stage===1?[phoneme(x.sound)]:stage===2?[letterClip(x.onset),phoneme(blendSound(x)),letterClip(x.end),wordClip(x.word)]:[wordClip(x[0])]))}
async function start(withSplash=false){
 const checkpoint=routeCheckpoint();if(checkpoint?.completed&&checkpoint.stage===stage&&checkpoint.vowel===VOWEL&&stage<5){$('#stage-name').textContent='Stage '+stage+' complete';$('#story').textContent='';$('#story-ko').textContent='잘했어요!';$('#start').textContent='Continue';$('#start').onclick=()=>stageRoute(stageHref(stage+1,true));$('#cover').hidden=false;return}
 if(active)return;active=true;busy=true;$('#cover').hidden=true;
 if(q.get('door')==='1'){const fade=$('#garden-fade');fade.hidden=false;fade.style.opacity='1';await animate(700,u=>{fade.style.opacity=String(1-u)});fade.hidden=true}
 music.unlock();music.startForest(Math.floor(row*13/rounds.length),'frozen');warmStage();if(withSplash){setMode('transition');await showStageSplash(stage,meta.title)}if(stage===3){enterRaft();return}if(stage===2){await beginBlendRound();return}busy=false;setMode('choose');makeChoices();hear()
}
$('#home').innerHTML=icon('home');$('#fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
setSound(!music.muted);bindBunnyMute($('#mute'),music,muted=>setSound(!muted));$('#listen').onclick=hear;
document.title='Bunny Fox · '+REALM.title+' — Long '+VOWEL.toUpperCase();
document.body.dataset.realm=VOWEL;document.documentElement.style.setProperty('--realm-gem',REALM.light);
$('#stage-label').textContent=REALM.title+' • Long '+VOWEL.toUpperCase()+' • '+stage+'/5';$('#stage-name').textContent=meta.title;$('#story').textContent=stage===5?'Find six ancient pictures. Turn the stones to unlock the gate.':meta.story;$('#story-ko').textContent=stage===5?'그림을 찾고 돌을 돌려 문을 열어요.':meta.ko;
$('#model').hidden=stage!==1;
const modelButtons=[...document.querySelectorAll('[data-phoneme]')];
modelButtons.forEach((b,i)=>{b.dataset.phoneme=(i?'long_':'short_')+VOWEL;b.textContent=i?fmt(longSymbol):VOWEL;b.onclick=()=>{music.unlock();void say([{src:phoneme(b.dataset.phoneme),el:b},wordClip(REALM.examples[i])])}});

const earnedCrystal=['long-a','long-i','long-o','long-u'].every(id=>readPractice(profileId()).worlds.includes(id));
const canExplore=q.get('garden')==='1'&&VOWEL==='u'&&(globalThis.__phonicsAccount?.preview===true||allRealmsDone()||earnedCrystal);
async function exploreCompleted(){if(!canExplore||garden)return;$('#cover').hidden=true;music.unlock();music.startForest(13,'frozen');actor={x:825,y:313};await enterGarden()}
$('#start').textContent=canExplore?'Explore garden':row||lockState?'Continue':'Play';$('#start').onclick=()=>canExplore?exploreCompleted():start(false);$('#restart').hidden=!row&&!lockState&&!(stage===1&&getJourney().done.length);$('#restart').onclick=resetThis;$('#replay').onclick=()=>{for(const v of ['a','i','o','u'])for(let n=1;n<=5;n++)resetStageRewards('long-'+v,n);resetAllRealms();goAdventure(stageHref(1,false,'a'))};
addEventListener('pagehide',()=>{silence();music.stop()});
function resize(){
 if(raftController)return;
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);propUnit=Math.min(W/790,H/700);metric={x:propUnit/(W/1000),y:propUnit/(H/700)};setPropMetric(metric.x,metric.y,propUnit);foxSize=clamp(Math.min(W*.085,H*.135),46,82);fox.style.width=fox.style.height=foxSize+'px';placeButtons()
}
function tile(i){if(cached.has(i))return cached.get(i);const c=document.createElement('canvas');c.width=1000;c.height=700;const ctx=c.getContext('2d');c.lights=paintLakeJourney(ctx,1000,700,i*800,WORLD_COUNT,LAKE_END);cached.set(i,c);for(const k of cached.keys())if(Math.abs(k-i)>2)cached.delete(k);return c}
function lake(origin){
 let i=Math.floor(origin/800),a=tile(i),b=tile(i+1);g.drawImage(a,i*800-origin,0);g.drawImage(b,(i+1)*800-origin,0);
 if(i!==lightTile){lights=collectLakeLights(a.lights,b.lights);lightTile=i}drawJourneyLife(g,1000,700,origin,time,WORLD_COUNT,LAKE_END,lights);
}
function light(x,y,origin){return lakeLight(lights,origin+x,y,time)}
function timber(x,y,v,scale,origin,alpha=1,full=false,rotation=0){
 g.save();g.translate(x,y);g.scale(scale*metric.x,scale*metric.y);g.globalAlpha=alpha;
 const lit=light(x,y,origin);
 if(full){const k=rapidUnit()/propUnit;g.scale(k,k);drawRapidsPlank(g,fmt(v),v.charCodeAt(0),lit,rotation,[light(x-80,y-18,origin),light(x+80,y-18,origin)])}
 else drawWood(g,fmt(v),v.charCodeAt(0),0,.52,lit);
 g.restore()
}
function drawCurrentBoard(x,y,v,depth,origin,rotation=0,alpha=1){
 if(x<-180||x>1180)return;const k=rapidUnit()/propUnit,sx=metric.x*k*depth,sy=metric.y*k*depth,lit=light(x,y,origin);
 // Bow wave and two trailing lines are drawn in the water plane from
 // the actual position of this plank. They inherit nearby crystal light.
 g.save();g.translate(x,y);g.scale(sx,sy);const shimmer=g.createRadialGradient(0,12,5,0,18,102);shimmer.addColorStop(0,litColor('#c9fff3',lit)+'45');shimmer.addColorStop(1,litColor('#c9fff3',lit)+'00');g.globalAlpha=alpha*.72;g.fillStyle=shimmer;g.beginPath();g.ellipse(0,18,100,23,0,0,TAU);g.fill();g.globalAlpha=alpha*.64;g.strokeStyle=litColor('#c8f8ed',lit);g.lineWidth=1.25;g.beginPath();g.moveTo(62,1);g.quadraticCurveTo(89,4,77,12);g.quadraticCurveTo(63,20,24,19);g.stroke();
 for(let j=0;j<3;j++){const drift=(time*.07+j*31)%92;g.globalAlpha=alpha*.36*(1-drift/105);g.beginPath();g.moveTo(-42-drift,8);g.quadraticCurveTo(-64-drift,2,-89-drift,-4-j*3);g.moveTo(-46-drift,15);g.quadraticCurveTo(-68-drift,24,-92-drift,28+j*3);g.stroke()}
 g.restore();timber(x,y,v,depth,origin,alpha,true,rotation)
}
function drawBreakingBoard(x,y,v,depth,origin,rot,u){
 if(x<-200||x>1200||u>=1)return;const k=rapidUnit()/propUnit,sx=metric.x*k*depth,sy=metric.y*k*depth,lit=light(x,y,origin);
 g.save();g.translate(x,y);g.scale(sx,sy);
 drawBrokenRapidsPlank(g,fmt(v),v.charCodeAt(0),lit,rot,u,[light(x-80,y-18,origin),light(x+80,y-18,origin)]);
 // Impact foam, circular ripples and rising bubbles as the last fragments sink.
 for(let j=0;j<3;j++){const p=clamp(u*1.33-j*.13,0,1);g.globalAlpha=.65*(1-p);g.strokeStyle=litColor('#d0fff3',lit);g.lineWidth=1.3;g.beginPath();g.ellipse(0,12,16+p*59,3+p*14,0,0,TAU);g.stroke()}
 for(let j=0;j<11;j++){const p=(u*1.5+j*.11)%1;g.globalAlpha=.50*(1-p)*Math.sin(Math.PI*u);g.strokeStyle=litColor('#dbfffa',lit);g.lineWidth=.9;g.beginPath();g.arc((j-5)*8+Math.sin(j*2+p)*7,15-p*18,1.5+p*2,0,TAU);g.stroke()}
 g.restore();
}
// A real series of mineral tablets is discovered across the pool. The
// active one reflects warm golden light; the still sleeping tablets remain
// visible as quiet stone, without writing the answer on any surface.
function drawGlyphTablet(x,y,index,lit,t){
 const active=index===row&&row<rounds.length&&!gateOpen,done=index<lit;g.save();g.translate(x,y);g.scale(metric.x,metric.y);
 if(active||done){const q=g.createRadialGradient(0,-12,5,0,-12,83);q.addColorStop(0,active?REALM.gem[4]+'85':'#c5e9be45');q.addColorStop(1,REALM.gem[4]+'00');g.fillStyle=q;g.fillRect(-85,-100,170,180)}
 path('M-65 -11L-51 -25 -6 -29 54 -22 66 -4 55 24 -42 29 -60 17Z','#394e5b');
 path('M-65 -11L-51 -25 -6 -29 54 -22 66 -4 50 11 -54 12Z',active?REALM.gem[1]:done?'#8ebcac':'#78949a');path('M-54 12L50 11 55 24 -42 29 -60 17Z',active?REALM.gem[2]:'#4c6970');
 stroke('M-50 -18L-6 -25 49 -18','#d6dfbe83',2);
 const c=active?REALM.gem[0]:done?'#d0f0c0':'#3e666e';stroke('M0 -20L11 -6 0 7 -11 -6Z',c,2.6);stroke('M-23 -4h8m30 0h8M-6 -7l6 -5 6 5m-6 -5v11',c,1.7);
 if(active){g.globalAlpha=.45+.3*Math.sin(t/160);g.strokeStyle=REALM.gem[4];g.lineWidth=2;g.beginPath();g.ellipse(0,0,74,26,0,0,TAU);g.stroke();g.globalAlpha=1}
 if(done){g.fillStyle='#dcf4c6';g.beginPath();g.arc(0,-6,3,0,TAU);g.fill()}
 g.restore()
}
function stone(x,y,v,glowing=false){
 g.save();g.translate(x,y);g.scale(metric.x,metric.y);const w=84;
 path('M-84 -10L-69 -24 -15 -28 72 -23 84 -4 73 29 31 35 -63 28Z',glowing?'#586c66':'#455563');
 path('M-84 -10L-69 -24 -15 -28 72 -23 84 -4 64 9 -65 9Z',glowing?'#c5e0ca':'#a6c8ca');stroke('M-71 -17L-15 -23 67 -18','#c9e3d74f',2);
 label(0,-4,v,Math.max(34,20/propUnit),'#102c3e');g.restore()
}
// All zones share the global cave coordinates. Draw the neighbouring
// region when the camera reaches an edge instead of changing backdrops.
function connectedCave(t,selected,sinking){
 const wx=stage===1?cameraX:PASSAGE_OFFSET.x+cameraX,wy=stage===1?camera:PASSAGE_OFFSET.y+camera;
 if(wx<1000){g.save();g.beginPath();g.rect(0,0,Math.min(1000,1000-wx),700);g.clip();g.translate(-wx,0);drawRoute(g,wy,t,1,stage===1?selected:null,stage===1?sinking:null);g.restore()}
 const left=Math.max(0,1000-wx),right=Math.min(1000,LAKE_OFFSET.x-wx);
 if(right>left&&wy+700>PASSAGE_OFFSET.y){g.save();g.beginPath();g.rect(left,Math.max(0,PASSAGE_OFFSET.y-wy),right-left,700);g.clip();g.translate(0,PASSAGE_OFFSET.y-wy);drawPassage(g,wx-PASSAGE_OFFSET.x,t,stage===2?selected:null,stage===2?sinking:null);g.restore()}
 if(wx<1100&&wx+1000>920&&wy+700>PASSAGE_OFFSET.y){g.save();g.translate(1000-wx,PASSAGE_OFFSET.y-wy);path('M-65 -215Q-27 -91 -51 48L-76 149 -38 228 -47 310 7 382 28 310 19 204 42 100 70 -40 35 -167Z','#314c5d');path('M-65 -215Q-27 -91 -51 48L-76 149 -38 228 -47 310 7 382L-3 268 1 151 30 79 21 -67Z','#5a76825e');stroke('M-25 -66Q-10 12 -22 87L-39 154M-16 230L0 285','#97b9bb45',2.8);g.restore()}
 if(wx+1000>LAKE_OFFSET.x-245){
  // The chamber opens along a winding stone lip. By the time the
  // camera reaches the first island the join is fully behind the player.
  const edge=LAKE_OFFSET.x-wx,yy=LAKE_OFFSET.y-wy;
  g.save();g.beginPath();g.moveTo(edge-28,yy);g.bezierCurveTo(edge-87,yy+80,edge-190,yy+113,edge-176,yy+218);g.bezierCurveTo(edge-242,yy+300,edge-193,yy+392,edge-122,yy+466);g.bezierCurveTo(edge-100,yy+526,edge-39,yy+599,edge-6,yy+700);g.lineTo(edge+1400,yy+700);g.lineTo(edge+1400,yy);g.closePath();g.clip();g.translate(0,yy);lake(wx-LAKE_OFFSET.x);g.restore();
  g.save();g.translate(edge,yy);drawLakeMouth(g,t);g.restore();
 }
}
function frame(t){
 if(raftController){requestAnimationFrame(frame);return}
 const dt=Math.min(.06,Math.max(0,(t-lastFrame)/1000||0));lastFrame=t;time=t;
 if(stage===4){face=1;if(perched&&pose==='idle'&&mode!=='plunge'&&mode!=='transition'){const p=riverPose(perched,t);actor={x:p.x,y:p.y-13};if(t%95<dt*1000)trail.push({x:p.x-45,y:p.y,start:t})}
  if(mode!=='plunge'&&mode!=='transition'){const safeX=mode==='wrong'?(departingBoard?riverPose(departingBoard,t).x:cameraX+235):actor.x;// Track the actual world coordinate, not a lagging eased camera that catches up after landing.
   cameraX=Math.max(cameraX,Math.max(RAPIDS_START,Math.min(GATE_ORIGIN,safeX-235)))}
  if(active&&!busy&&mode==='choose'&&missedRapidWave(choices,t,cameraX,rapidLimit(row))){for(const old of choices)if(!old.sunk)retiredPlanks.push({board:old,start:time});riverWave++;makeChoices();hear()}
  trail=trail.filter(p=>t-p.start<1100);retiredPlanks=retiredPlanks.filter(p=>t-p.start<(p.breaking?1250:20000)&&riverPose(p.board,t).x<Math.min(cameraX+1400,FALL_X-120))}g.setTransform(D*W/1000,0,0,D*H/700,0,0);g.clearRect(0,0,1000,700);
 const origin=stage===4?cameraX:stage===5?GATE_ORIGIN:0;
 if(garden){
  if(!gardenEntry&&gardenTarget!=null){const d=gardenTarget-actor.x;if(Math.abs(d)<2){gardenTarget=null;pose='idle'}else{face=Math.sign(d);pose='run';actor.x+=face*Math.min(Math.abs(d),dt*190);actor.y=gardenPath(actor.x)}}
  const wanted=clamp(actor.x-440,0,GARDEN_WIDTH-1000);gardenCamera=mix(gardenCamera,wanted,Math.min(1,dt*5.2));if(Math.abs(gardenCamera-wanted)<.4)gardenCamera=wanted;
  drawCrystalGarden(g,t,gardenEffects,gardenCamera);
  for(const base of GARDEN_OBJECTS){const obj=gardenObjectPose(base,t),target=$('[data-garden-object="'+obj.id+'"]');if(target){const x=obj.x-gardenCamera;target.style.left=x/10+'%';target.style.top=obj.y/7+'%';target.hidden=x<20||x>980;if(obj.id==='snake')target.dataset.depth=obj.wet>.65?'submerged':obj.wet>.03?'surface':'bank'}}
  $('#garden-left').hidden=actor.x<=42;$('#garden-right').hidden=actor.x>=GARDEN_WIDTH-42;
  const size=foxSize;fox.style.opacity=String(foxOpacity);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-gardenCamera)/10+'%';fox.style.top=actor.y/7+'%';fox.style.setProperty('--facing',face);fox.style.rotate='0deg';if(matrix)matrix.setAttribute('values','1.05 0 0 0 0 0 1.01 0 0 0 0 0 .98 0 0 0 0 0 1 0');runner.frame(pose,t/1000,clipProgress);requestAnimationFrame(frame);return
 }
 if(route){
  const selected={x:actor.x,y:actor.y};const sinking=choices.find(c=>c.sunk);
  connectedCave(t,selected,sinking);
  if(VOWEL!=='a'){g.save();g.globalCompositeOperation='multiply';g.fillStyle=VOWEL==='o'?'#db9a91':VOWEL==='i'?'#d9d2f0':'#b2d9ff';g.fillRect(0,0,1000,700);g.restore()}
  g.save();g.translate(-cameraX,-camera);
  const drawOption=(c,t)=>{
   const age=Math.max(0,t-c.start-65*c.i),growth=reduceCrystalMotion?1:1-Math.pow(1-clamp(age/550,0,1),3);
   // Reveal facets from the bedrock upwards, retaining the crystal's
   // proportions. The inscription becomes visible with its mineral face.
   const k=Math.max(1,.65/propUnit),sx=metric.x*k,sy=metric.y*k;
   g.save();g.translate(c.x,c.y);
   if(growth<1){g.beginPath();g.rect(-175*sx,-135*sy*growth,350*sx,(135*growth+34)*sy);g.clip()}
   if(stage===1)drawDescentChoice(g,0,0,fmt(c.value),1.06,choiceColors[c.i]||choiceColors[0],true,1);
   else drawAscentChoice(g,0,0,fmt(c.value),c===picked);
   g.restore();
   if(growth<1&&growth>.04&&!reduceCrystalMotion)drawCrystalFeedback(g,c.x,c.y,stage,'growth',growth,age/550,c.i);
  };
  choices.forEach(c=>{if(!c.sunk)drawOption(c,t)});
  if(effect?.kind==='electric'){
   const u=clamp((t-effect.start)/effect.duration,0,1);
   if(stage===1)drawDescentChoice(g,effect.x,effect.y,fmt(effect.value),1.06,'#d88a9d',true,1);
   else drawAscentChoice(g,effect.x,effect.y,fmt(effect.value),false);
   drawCrystalFeedback(g,effect.x,effect.y,stage,'wrong',u,(t-effect.start)/1000,effect.i,reduceCrystalMotion);
  }
  if(effect?.kind==='pulse'){
   const u=clamp((t-effect.start)/effect.duration,0,1);
   if(u<1){
    if(!choices.some(c=>c.x===effect.x&&c.y===effect.y)){
     if(stage===1)drawDescentChoice(g,effect.x,effect.y,fmt(effect.value),1.06,choiceColors[effect.i]||choiceColors[0],true,1);
     else drawAscentChoice(g,effect.x,effect.y,fmt(effect.value),true);
    }
    drawCrystalFeedback(g,effect.x,effect.y,stage,'correct',u,(t-effect.start)/1000,effect.i,reduceCrystalMotion)
   }
  }
  if(stage===2&&mode==='bridge'){g.save();g.translate(actor.x,actor.y-125*metric.y);g.scale(metric.x,metric.y);label(0,0,rounds[Math.min(row,rounds.length-1)].word,38,'#eaf8cb');g.restore()}
  g.restore()
 }else{
  if(stage===4){
   const falling=REALM.ending==='falls'&&origin+1000>FALL_X-200,fx=FALL_X-origin;
   const flatDoor=REALM.ending!=='falls'&&origin+1000>GATE_ORIGIN;
   if(falling){g.save();g.translate(GATE_ORIGIN-origin,FALL_DROP-camera);drawPlungePool(g,t);g.restore();drawFallCliff(g,fx,-camera)}
   g.save();g.translate(0,-camera);g.beginPath();
   if(falling){g.moveTo(-1200,0);g.lineTo(fx+150,0);g.lineTo(fx+150,280);g.lineTo(fx-120,635);g.lineTo(-1200,700);g.closePath()}else g.rect(0,0,1000,700);
   g.clip();lake(origin);paintRapids(g,t,origin);g.restore();
   if(flatDoor){g.save();g.translate(GATE_ORIGIN-origin,0);g.beginPath();g.moveTo(70,0);g.bezierCurveTo(190,135,-24,270,110,390);g.bezierCurveTo(150,460,30,570,170,700);g.lineTo(1150,700);g.lineTo(1150,0);g.closePath();g.clip();drawPlungePool(g,t);drawGate(g,0,t,false);g.restore()}
   if(falling){drawCascade(g,fx,405-camera,t);g.save();g.translate(GATE_ORIGIN-origin,FALL_DROP-camera);drawGate(g,0,t,false);g.restore()}
   for(const q of trail){const u=clamp((t-q.start)/1100,0,1);if(u>=1)continue;g.globalAlpha=(1-u)*.55;g.strokeStyle='#d8fff3';g.lineWidth=2;g.beginPath();g.ellipse(q.x-cameraX-u*48,q.y-camera+10,14+u*64,4+u*11,0,0,TAU);g.stroke();g.globalAlpha=1}
  }else if(stage===5){g.save();drawPlungePool(g,t);g.restore();if(REALM.ending==='falls')drawCascade(g,FALL_X-GATE_ORIGIN,405-FALL_DROP,t);if(VOWEL==='o')for(let j=0;j<5;j++)steam(g,70+j*130,560,t,1.4,j);drawGate(g,Math.max(row,gateLit),t,gateOpening)}else lake(0);
  for(const c of choices){if(c.sunk||mode==='bridge')continue;const p=poseFor(c);
   if(stage===5)continue;
   else if(stage===4){const q=riverPose(c,t);if(c===picked){g.save();g.globalAlpha=.4+.14*Math.sin(t/170);g.strokeStyle='#e4fff0';g.lineWidth=2;g.beginPath();g.ellipse(p.x,p.y+5,90*rapidUnit()/(W/1000)*q.scale,34*rapidUnit()/(H/700)*q.scale,0,0,TAU);g.stroke();g.restore()}drawCurrentBoard(p.x,p.y,c.value,q.scale,origin,q.rot,1)}
  }
  if(stage===4){for(const r of retiredPlanks){const p=riverPose(r.board,t);if(p.x>=FALL_X-120)continue;if(r.breaking)drawBreakingBoard(p.x-cameraX,p.y-camera,r.board.value,p.scale,origin,p.rot,clamp((t-r.start)/1150,0,1));else drawCurrentBoard(p.x-cameraX,p.y-camera,r.board.value,p.scale,origin,p.rot,1)}if(departingBoard){const p=riverPose(departingBoard,t);drawCurrentBoard(p.x-cameraX,p.y-camera,departingBoard.value,p.scale,origin,p.rot,1)}}
  if(stage===4&&perched&&!choices.includes(perched)){const p=riverPose(perched,t);drawCurrentBoard(p.x-cameraX,p.y-camera,perched.value,p.scale,origin,p.rot,1)}
  if(currentRaft){const x=currentRaft.x-cameraX,y=currentRaft.y-camera;drawCurrentBoard(x,y,currentRaft.value,rapidsDepth(currentRaft.y),origin,raftBob,1)}
  if(stage===5&&!garden){for(let i=0;i<GLYPH_TABLETS.length;i++){const [x,y]=GLYPH_TABLETS[i];drawGlyphTablet(x,y,i,Math.max(row,gateLit),t)}}
  if(stage===5&&gatePulse)drawGateMagic(g,gatePulse,t);
  if(effect?.kind==='sink'){let u=clamp((t-effect.start)/650,0,1),x=stage===4?effect.x-cameraX:effect.x,y=stage===4?effect.y-camera:effect.y;splashRing(g,x,y,1.2,u,light(x,y,origin));timber(x,y+u*45,effect.value,stage===4?rapidsDepth(effect.y):1.1,origin,1-u,stage===4,u*.8)}
  if(effect?.kind==='geyser')geyser(g,effect.x-cameraX,effect.y,t,effect.power);
  if(effect?.kind==='plunge'){const u=clamp((t-effect.start)/850,0,1),x=effect.x-cameraX,y=effect.y-camera;splashRing(g,x,y,3,u,[1,1,1]);for(let j=0;j<22;j++){const xx=x+Math.cos(j*2.4)*95*u,yy=y-Math.sin(j*2.4)*70*u-150*u*(1-u);oval(xx,yy,2.2*(1-u)+.7,3*(1-u)+.7,'#d8ffffb9')}}
  if(effect?.kind==='pulse'){let u=clamp((t-effect.start)/600,0,1),x=stage===4?effect.x-cameraX:effect.x,y=stage===4?effect.y-camera:effect.y;g.globalAlpha=1-u;g.strokeStyle='#ffe6a6';g.lineWidth=3;g.beginPath();g.arc(x,y,20+u*100,0,TAU);g.stroke();g.globalAlpha=1}
 }
 const sy=actor.y-(route||stage===4?camera:0);const size=stage===4?foxSize*rapidsDepth(actor.y):foxSize;fox.style.opacity=String(foxOpacity);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-cameraX)/10+'%';fox.style.top=sy/7+'%';fox.style.setProperty('--facing',face);fox.style.rotate=stage===4&&currentRaft?raftBob*180/Math.PI+'deg':'0deg';
 const illum=route?[1-Math.min(.28,Math.max(0,camera)/2200),1-Math.min(.15,Math.max(0,camera)/3000),1]:stage===5?[1.08,.99,.78]:light(actor.x-cameraX,actor.y-camera-36,origin).map(x=>Math.min(1.15,x+.14));
 if(matrix){const [r,b,c]=illum.map(v=>v.toFixed(3));matrix.setAttribute('values',r+' 0 0 0 0 0 '+b+' 0 0 0 0 0 '+c+' 0 0 0 0 0 1 0')}
 runner.frame(pose,t/1000,clipProgress);placeButtons();requestAnimationFrame(frame)
}
resize();addEventListener('resize',resize);hud();requestAnimationFrame(frame);if(q.get('flow')==='1'&&q.get('door')!=='1')void (canExplore?exploreCompleted():start(true));


export const lessonTargets=()=>[comboCard(VOWEL,phoneme('short_'+VOWEL),REALM.examples[0],wordClip(REALM.examples[0])),comboCard(VOWEL+'–e',phoneme('long_'+VOWEL),REALM.examples[1],wordClip(REALM.examples[1])),...(VOWEL==='u'?[soundCard('vowel_extra_oo_long','u–e','tube',wordClip('tube'))]:[]),...[...new Set([...BLENDS.map(x=>x.word),...LONG_A_CROSSINGS.map(x=>x.target),...RAPIDS.map(x=>x[0]),...GATE.map(x=>x[0])])].map(w=>wordCard(w,wordClip(w)))];
