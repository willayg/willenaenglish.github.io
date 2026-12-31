import {stageRoute} from './phonics-navigation.js?v=nav1';
import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {firstIncompleteStage} from './journey-progress.js?v=starsgate1';
import {recordPractice} from './achievement-ledger.js?v=account1';
import {COURSE,CHAPTERS,countParts,targets,wordClip,phoneme,blendClip,BASES,origin,berth,inArena,arenaCharge,ARENA_END} from './windcliff-data.js?v=5';
import {paintCliffs,choicePose,CLUES} from './windcliff-art.js?v=10';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=windcliff1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {icon} from './icons.js?v=3';

const $=s=>document.querySelector(s),param=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const introClip="https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_b1afdd27e8f66c3cd5c35aebd3e7f2bd7e6f30f8.mp3",outroClip="https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_e7f3c22507fd0bb839cda0f9d0ad52b5972f31a6.mp3";
const board=$('#wind-stones'),canvas=$('#wind-scene'),g=canvas.getContext('2d'),fox=$('#wind-fox'),runner=mountRunner(fox,''),music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});
const verifyMotion=ms=>reduced?120:ms;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u),sleep=ms=>new Promise(r=>setTimeout(r,ms)),TAU=Math.PI*2;
const profile=()=>{if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'};
let preview=Number(param.get('stage'))||0,previewRow=preview>=1&&preview<=5?COURSE.findIndex(r=>r.chapter===preview-1):0;
let key='willena:windcliff:v1:'+profile()+(preview?':preview-'+preview:'');
let row=preview?previewRow:Math.max(0,COURSE.findIndex(r=>r.chapter===firstIncompleteStage('windcliff')-1));
try{if(param.get('fresh')!=='1'){const s=JSON.parse(localStorage.getItem(key));if(Number.isInteger(s?.row)&&s.row>=previewRow&&s.row<=COURSE.length)row=s.row}else{localStorage.removeItem(key);const url=new URL(location.href);url.searchParams.delete('fresh');history.replaceState(history.state,'',url)}}catch{}
let part=0,actor=berth(Math.min(row,COURSE.length)),camera=origin(Math.min(row,COURSE.length)),chapter=COURSE[Math.min(row,COURSE.length-1)].chapter,mode='cover',busy=true,active=false,choices=[],chosen=[],pose='idle',clipProgress,face=1,wind=null,gateLit=COURSE.slice(0,row).filter(r=>r.chapter===4).length,gateOpen=row===COURSE.length,storyTime=0,storyBase=0,storySkip=null,speechSerial=0,W=1,H=1,D=1,metric={x:1,y:1},unit=1,lastFrame=0,hintTimer=0,carried=null,dialIndex=0,dialValues=[],gateCharge=0,riding=null,roundTime=0,kite=null,carpetVariant=0,dawnMix=null;
function save(){try{localStorage.setItem(key,JSON.stringify({row,version:1}))}catch{}if(!preview){const stages=[];for(let i=0;i<5;i++){const end=COURSE.reduce((last,r,j)=>r.chapter===i?j:last,-1)+1;if(end&&row>=end)stages.push(i+1)}recordPractice({realm:'windcliff',words:COURSE.slice(0,row).filter(r=>["word","picture"].includes(r.mode)).map(r=>r.word),done:row>=COURSE.length,stages,progress:row,total:COURSE.length})}}
function setMode(m){mode=m;Object.assign(document.body.dataset,{mode:m,row:String(row),part:String(part),chapter:String(chapter+1)})}
function hud(){
 const r=COURSE[row];setMode(mode);const charge=arenaCharge(row,chosen);$('#wind-charge').hidden=chapter!==2;$('#wind-charge').innerHTML=Array.from({length:8},(_,i)=>'<i class="'+(i<charge?'lit':'')+'"></i>').join('');
 $('#wind-chapters').innerHTML=CHAPTERS.map((s,i)=>'<button type="button" data-stage="'+(i+1)+'" class="'+(i<chapter?'done':i===chapter?'current':'')+'" aria-label="Stage '+(i+1)+': '+s.title+'" '+(i===chapter?'aria-current="step"':'')+' title="'+s.title+'">'+(i+1)+'</button>').join('');
 const gem=COURSE.map((_,i)=>{const a=i*TAU/COURSE.length-Math.PI/2,c=i<row?'#d9f3b8':i===row?'#c1f2ef':'#536e85';return '<path d="M0 -5L3.4 -2.2L3.4 2.2 0 5 -3.4 2.2 -3.4 -2.2Z" transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/COURSE.length)+')" fill="'+c+'" stroke="#abd8d9" stroke-width=".55"/>'}).join('');
 $('#wind-listen').innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#293f59e8" stroke="#abd4d3"/><circle cx="50" cy="50" r="29" fill="#27475c" stroke="#86acb8"/>'+gem+'<g transform="translate(32 32) scale(1.5)" fill="none" stroke="#e2fff2" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g></svg>';
 $('#wind-caption').textContent=mode==='release-wind'?'The winds are free!':mode==='catch'?'Catch the wind!':mode==='carry'?'Bring it to the chime':mode==='dial'?'Turn the stone to match':mode==='wrong'?'Listen again':mode==='wind'?'Ride the wind!':r?.mode==='pair'?(r.where==='initial'?(part?'Second starting sound':'First starting sound'):(part?'Last sound':'Next-to-last sound')):r?.mode==='recognize'?'Wake the matching wind kite':r?.mode==='picture'?'Find the picture word':'Find the word';
 $('#wind-caption').hidden=chapter===2;
 $('#wind-slots').innerHTML=r?.mode==='pair'?[0,1].map(i=>'<span class="'+(chosen[i]?'filled':'')+'">'+(chosen[i]||'·')+'</span>').join(''):'';
 $('#wind-clue').hidden=r?.mode!=='picture'||mode==='wind';$('#wind-clue').innerHTML=r?.mode==='picture'?(CLUES[r.word]||''):'';
}
function shuffle(values,salt){const a=[...values];let seed=(row+1)*8123+part*131+salt*97;for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;let j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function resize(){W=canvas.clientWidth||1;H=canvas.clientHeight||1;D=Math.min(devicePixelRatio||1,2);canvas.width=W*D;canvas.height=H*D;unit=Math.max(.58,Math.min(1.05,W/1000,H/700));metric={x:unit/(W/1000),y:unit/(H/700)}}
new ResizeObserver(resize).observe(canvas);resize();
function arenaScale(){return Math.min(unit*.73,W/1000*1.27,H/700*.96)}
function arenaMetric(){const s=arenaScale();return {x:s/(W/1000),y:s/(H/700)}}
function buttonPositions(t){const u=chapter===2?arenaScale():unit;const ret=$('#wind-return');if(!ret.hidden){const b=berth(row);ret.style.left=(b.x-camera)*W/1000+'px';ret.style.top=(b.y*H/700-70*u)+'px';ret.style.width=Math.max(68,(ret.classList.contains('unguided')?172:154)*u)+'px';ret.style.height=Math.max(68,154*u)+'px'}for(const c of choices){const p=choicePose(COURSE[row],part,c.i,t,row,roundTime);const b=c.el;b.style.left=(p.x-camera)*W/1000+'px';b.style.top=p.y*H/700-24*u+'px';b.style.width=Math.max(chapter===2?48:64,157*u)+'px';b.style.height=Math.max(44,92*u)+'px';b.disabled=busy||(chapter!==0&&t<c.born+240)}}
function foxSize(){return clamp(Math.min(W,H)*.13,52,93)*(chapter===2?.78:1)}
function kiteGrip(){const size=foxSize();return {x:actor.x+size*.23*1000/W,y:actor.y-size*.22*700/H}}
function frame(t){lastFrame=t;
 if(mode==='story'&&storyTime){const d=(t-storyTime)/1000;camera=storyBase+(reduced?0:180*Math.sin(Math.min(1,d/9)*Math.PI));}
 g.setTransform(D*W/1000,0,0,D*H/700,0,0);g.clearRect(0,0,1000,700);
 if(riding&&mode==='ride'){actor=choicePose(COURSE[row],part,riding.i,t,row,roundTime)}
 if(kite?.attached){const grip=kiteGrip(),swing=Math.sin(t/290)*8;kite.x=grip.x+(42+swing)*metric.x;kite.y=grip.y-(85+Math.cos(t/410)*5)*metric.y;kite.angle=.10+Math.sin(t/370)*.09;kite.grip=grip}
 paintCliffs(g,{camera,time:t,chapter,metric,activeRound:row,activePart:part,choices,actor,wind,gateLit,gateOpen,roundTime,gateCharge,carried,kite,charge:arenaCharge(row,chosen),arenaMetric:arenaMetric(),dawnMix});buttonPositions(t);
 $('#wind-carried').hidden=!carried; if(carried){$('#wind-carried').textContent=carried;$('#wind-carried').style.left=(actor.x-camera)*W/1000+'px';$('#wind-carried').style.top=(actor.y*H/700-75*unit)+'px'}
 const size=foxSize();fox.style.rotate=kite?.attached?(-8+Math.sin(t/340)*3)+'deg':'';fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-camera)*W/1000+'px';fox.style.top=actor.y*H/700+'px';fox.style.setProperty('--facing',face);runner.frame(pose,t/1000,clipProgress);
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
async function say(steps){const gen=++speechSerial;music.setSpeechActive(true);try{return await speak(steps)}finally{if(gen===speechSerial)music.setSpeechActive(false)}}
function cue(){const r=COURSE[row];if(!r)return [];
 if(r.mode==='recognize')return blendClip(r.blend)?[blendClip(r.blend)]:[...r.blend].map(phoneme);
 if(r.mode==='pair')return [phoneme(r.blend[part])];
 return [wordClip(r)];
}
function hear(){if(active&&!busy&&row<COURSE.length){music.unlock();void say(cue())}}
function clearChoices(){clearTimeout(hintTimer);choices=[];board.replaceChildren();$('#wind-dial').hidden=true;$('#wind-return').hidden=true;riding=null}
function makeChoices(){
 let r=COURSE[row];clearChoices();if(!r)return;
 const {answer,options}=targets(r,part);const arr=shuffle(options,0);roundTime=performance.now();gateCharge=0;
 if(r.mode==='picture'){dialValues=arr;dialIndex=0;$('#wind-dial').hidden=false;paintDial();busy=false;setMode('dial');hud();hear();return}
 choices=arr.map((value,i)=>{const b=document.createElement('button');b.className='wind-stone';b.type='button';b.dataset.value=value;b.setAttribute('aria-label',value);const c={value,i,el:b,state:'idle',start:performance.now(),born:performance.now()+i*34};b.onclick=()=>choose(c);board.append(b);return c});
 busy=false;setMode('choose');hud();buttonPositions(performance.now());if(r.chapter===1||r.chapter===2)music.play('wind-crystal');
 hintTimer=setTimeout(()=>{if(!busy&&row<COURSE.length){hear()}},12500);
 hear()
}
async function teach(r){
 const lesson=$('#wind-lesson'),pieces=$('#wind-pieces'),word=$('#wind-model-word');
 busy=true;setMode('teaching');hud();pieces.classList.remove('joined','fused');pieces.replaceChildren();word.textContent='';
 $('#wind-model-label').textContent=r.where==='initial'?'Two starting sounds':'Two ending sounds';
 for(const c of r.blend){const e=document.createElement('span');e.className='sound-bit';e.textContent=c;pieces.append(e)}
 lesson.hidden=false;await sleep(reduced?80:350);
 const cells=[...pieces.children];await say([...r.blend].map((c,i)=>({src:phoneme(c),el:cells[i]})));
 const merged=document.createElement('span');merged.className='fused-rune';merged.textContent=r.blend;merged.setAttribute('aria-hidden','true');pieces.append(merged);
 await sleep(reduced?30:180);pieces.classList.add('joined');await sleep(reduced?40:360);pieces.classList.add('fused');music.play('wind-fusion');await sleep(reduced?30:180);
 merged.removeAttribute('aria-hidden');if(blendClip(r.blend))await say([{src:blendClip(r.blend),el:merged}]);
 const index=r.where==='initial'?0:r.word.length-r.blend.length;
 word.innerHTML=r.word.slice(0,index)+'<b>'+r.word.slice(index,index+r.blend.length)+'</b>'+r.word.slice(index+r.blend.length);
 music.play('wind-fusion');await say([{src:wordClip(r),el:word}]);await sleep(700);lesson.hidden=true;
}
async function beginRound(){
 if(row>=COURSE.length){await finish();return}
 busy=true;chosen=[];part=0;chapter=COURSE[row].chapter;clearChoices();hud();
 const r=COURSE[row];warm([wordClip(r),blendClip(r.blend),...r.blend.split('').map(phoneme)].filter(Boolean));
 if(r.mode==='recognize'||r.mode==='pair')await teach(r);
 makeChoices()
}
function animate(ms,callback){return new Promise(resolve=>{const start=performance.now();function tick(t){const u=clamp((t-start)/ms,0,1);callback(u,t);if(u<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})}
async function leap(c){const from={...actor};pose='jump';music.play('wind-jump');await animate(reduced?250:650,(v,t)=>{const dest=choicePose(COURSE[row],part,c.i,t,row,roundTime),u=ease(v);actor={x:mix(from.x,dest.x,u),y:mix(from.y,dest.y,u)-Math.sin(Math.PI*v)*100};clipProgress=v});actor=choicePose(COURSE[row],part,c.i,performance.now(),row,roundTime);pose='idle';clipProgress=undefined;music.play(chapter===3?'wind-carpet-land':'wind-land')}
async function catchKite(c){
 const start=choicePose(COURSE[row],part,c.i,performance.now(),row,roundTime),ground={...actor};
 kite={...start,value:c.value,angle:0,attached:false,alpha:1,start:performance.now()};
 clearChoices();setMode('catch');hud();pose='idle';face=1;music.play('wind-kite-swoop');
 // The chosen kite banks back towards Bunny Fox first, then she jumps to its tail.
 await animate(reduced?220:1150,(u,t)=>{
  const v=ease(u),jump=clamp((u-.59)/.41,0,1);
  if(jump>0){pose='jump';clipProgress=.18+jump*.30;actor={x:ground.x,y:ground.y-Math.sin(jump*Math.PI/2)*30*metric.y}}
  const grip=kiteGrip();const destination={x:grip.x+42*metric.x,y:grip.y-85*metric.y};
  kite.x=mix(start.x,destination.x,v);kite.y=mix(start.y,destination.y,v)-Math.sin(Math.PI*u)*40*metric.y;kite.angle=-Math.sin(Math.PI*u)*.32;
 });
 kite.attached=true;pose='jump';clipProgress=.48;music.play('wind-kite-catch');
}
async function carryByKite(){
 const from={...actor},to=berth(row+1),cam=camera,nextCam=origin(row+1),duration=reduced?400:2450;
 setMode('wind');hud();wind={start:performance.now(),duration,type:'kite'};pose='jump';clipProgress=.48;face=1;music.play('wind-flight');
 await animate(duration,u=>{const v=ease(u),lift=Math.pow(Math.sin(Math.PI*u),.95)*178;
  actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y-29*metric.y,v)-lift+Math.sin(u*TAU*2)*8*Math.sin(Math.PI*u)};camera=mix(cam,nextCam,v)
 });
 // Let the tail slide free, the kite rides the next gust, and Bunny Fox drops gently onto the ledge.
 const suspended={...actor};kite.attached=false;kite.grip=null;const release={x:kite.x,y:kite.y};wind=null;
 await animate(reduced?150:560,u=>{actor={x:to.x,y:mix(suspended.y,to.y,Math.min(1,u*1.8)**2)};clipProgress=.55+.45*Math.min(1,u*1.8);kite.x=release.x+200*metric.x*u;kite.y=release.y-100*metric.y*u;kite.angle=.3*u;kite.alpha=1-u;if(u>.56&&pose!=='idle'){pose='idle';clipProgress=undefined;music.play('wind-land')}});
 actor=to;camera=nextCam;kite=null;pose='idle';clipProgress=undefined;
}
async function flyToNext(){
 if(chapter===0&&kite?.attached){await carryByKite();return}

 const from={...actor},to=berth(row+1),cam=camera,nextCam=origin(row+1),awakening=chapter===2&&row===ARENA_END-1,duration=reduced?430:awakening?3300:2050;if(awakening)dawnMix=0;
 setMode('wind');hud();wind={start:performance.now(),duration,type:chapter===3?'raft':'wind',variant:carpetVariant};pose=chapter===3?'idle':'jump';face=1;music.play(chapter===3?'wind-carpet-flight':chapter===2?'wind-ravine-gust':'wind-flight');
 await animate(duration,u=>{if(awakening)dawnMix=ease(clamp((u-.06)/.9,0,1));const v=ease(u),lift=chapter===3?Math.sin(u*TAU*2)*11:Math.pow(Math.sin(Math.PI*u),.85)*245;actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v)-lift+Math.sin(u*TAU*2)*9*Math.sin(Math.PI*u)};camera=mix(cam,nextCam,v);clipProgress=chapter===3?undefined:clamp(u*.65,.12,.8)});
 actor=to;camera=nextCam;wind=null;pose='idle';clipProgress=undefined;music.play('wind-land');await sleep(180)
}
function paintDial(){
 $('#wind-dial-word').textContent=dialValues[dialIndex]||'';
 $('#wind-dial-word').animate([{transform:'translateY(9px)',opacity:.35},{transform:'translateY(0)',opacity:1}],{duration:180});
}
$('#wind-dial-prev').onclick=()=>{if(!busy){dialIndex=(dialIndex+dialValues.length-1)%dialValues.length;music.play('wind-dial');paintDial()}};
$('#wind-dial-next').onclick=()=>{if(!busy){dialIndex=(dialIndex+1)%dialValues.length;music.play('wind-dial');paintDial()}};
$('#wind-dial-try').onclick=()=>choose({value:dialValues[dialIndex],state:'idle',i:dialIndex});
async function returnWithRune(c,r){
 carried=c.value;setMode('carry');hud();const ret=$('#wind-return');const guided=arenaCharge(row,chosen)===0;ret.classList.toggle('unguided',!guided);ret.textContent=guided?'여기':'';ret.setAttribute('aria-label','Return to the wind chime');ret.hidden=false;buttonPositions(performance.now());
 await new Promise(resolve=>{$('#wind-return').onclick=()=>{if(mode!=='carry')return;$('#wind-return').hidden=true;resolve()}});
 const from={...actor},dest={x:origin(row,part)+180,y:berth(row).y};
 pose='jump';face=-1;music.play('wind-jump');
 await animate(reduced?250:720,u=>{actor={x:mix(from.x,dest.x,ease(u)),y:mix(from.y,dest.y,ease(u))-Math.sin(Math.PI*u)*84};clipProgress=u});
 actor=dest;face=1;pose='idle';clipProgress=undefined;carried=null;music.play('wind-rune-charge',arenaCharge(row,chosen)+1);
}
async function choose(c){
 if(!active||busy||(!choices.includes(c)&&COURSE[row]?.mode!=='picture'))return;clearTimeout(hintTimer);busy=true;silence();const r=COURSE[row],a=targets(r,part).answer;
 const rewardRow=row-COURSE.findIndex(q=>q.chapter===r.chapter);rewardAnswer('windcliff',r.chapter+1,rewardRow,part,String(rewardRow),c.value,a,countParts(r));
 if(c.value!==a){c.start=performance.now();c.state='wrong';setMode('wrong');hud();music.play('wind-wrong');try{navigator.vibrate?.([45,35,65])}catch{};await sleep(800);c.state='idle';busy=false;setMode(r.mode==='picture'?'dial':'choose');hud();hear();return}
 c.state='correct';c.start=performance.now();setMode('jump');hud();music.play('wind-select');
 if(r.mode==='picture'){$('#wind-dial').classList.add('solved');await sleep(250);$('#wind-dial').hidden=true;$('#wind-dial').classList.remove('solved');setMode('release-wind');hud();music.play('wind-vent');await animate(reduced?180:1000,u=>{gateCharge=ease(u)});await sleep(420)}
 else if(r.chapter===0){await Promise.all([catchKite(c),say([blendClip(r.blend),wordClip(r)].filter(Boolean))])}
 else {await leap(c);if(r.chapter===2)await returnWithRune(c,r);if(r.chapter===3){carpetVariant=c.i;riding=c;setMode('ride');await sleep(verifyMotion(1400));}}

 if(r.mode==='pair'){chosen[part]=a;hud();await say([phoneme(a)])}else if(r.chapter!==0)await say([wordClip(r)]);
 if(part<countParts(r)-1){const cam=camera;clearChoices();part++;setMode('transition');if(inArena(row)){await sleep(320)}else await animate(reduced?120:500,u=>{camera=mix(cam,origin(row,part),ease(u))});makeChoices();return}
 if(r.mode==='pair'){// Both distinct consonants have now been articulated.
  await say([blendClip(r.blend),wordClip(r)].filter(Boolean));
 }
 clearChoices();if(r.chapter===4)gateLit++;
 music.setForestGrowth(Math.min(13,Math.round((row+1)/COURSE.length*13)));
 if(inArena(row)&&row<ARENA_END-1){setMode('transition');hud();music.play('wind-fusion');await sleep(550)}else await flyToNext();
 row++;if(row===COURSE.length||COURSE[row].chapter!==r.chapter)rewardFinish('windcliff',r.chapter+1);save();chapter=COURSE[Math.min(row,COURSE.length-1)].chapter;dawnMix=null;part=0;chosen=[];setMode('transition');hud();
 if(row>=COURSE.length){await finish();return}await beginRound()
}
async function story(kind){
 busy=true;setMode('story');hud();const el=$('#wind-story');el.hidden=false;storyBase=camera;storyTime=performance.now();const isIntro=kind==='intro';
 $('#wind-story-en').textContent=isIntro?'Beyond the ravine lies Windcliff Peaks. Two sounds together can wake the winds. Listen carefully, and ride them to the summit.':'The winds have returned. The peaks are singing again. Well done, little explorer!';
 $('#wind-story-ko').textContent=isIntro?'협곡 너머 바람 봉우리가 있어요. 두 소리가 모이면 바람이 깨어나요. 잘 듣고 정상까지 날아가요.':'바람이 돌아왔어요. 봉우리들이 다시 노래해요. 잘했어요!';
 let done;const skip=new Promise(r=>done=r);storySkip=()=>{silence();done()};
 await Promise.race([(async()=>{await say([isIntro?introClip:outroClip]);await sleep(800)})(),skip]);
 storySkip=null;el.hidden=true;storyTime=0;camera=storyBase;
}
async function finish(){
 row=COURSE.length;gateOpen=true;gateLit=3;active=false;busy=true;clearChoices();setMode('transition');hud();save();music.play('wind-finale');await sleep(600);
 await story('outro');setMode('finished');$('#wind-finish').hidden=false;
}
$('#wind-home').innerHTML=icon('home');$('#wind-fullscreen').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
$('#wind-fullscreen').onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
$('#wind-listen').onclick=hear;$('#wind-skip').onclick=()=>storySkip?.();setSound(!music.muted);bindBunnyMute($('#wind-mute'),music,muted=>setSound(!muted));
async function start(){
 if(active)return;active=true;busy=true;$('#wind-cover').hidden=true;music.unlock();music.startForest(Math.round(row/COURSE.length*13),'windcliff');warm([introClip,outroClip]);
 if(row>=COURSE.length){await finish();return}
 if(row===0&&param.get('story')!=='0')await story('intro');await beginRound()
}
async function jumpStage(n){resetStageRewards('windcliff',n);
 if(n<1||n>5)return;
 // While an animation or spoken lesson is active, a navigation cleanly stops
 // asynchronous movement. In the normal interactive state switch immediately.
 if(busy){const url=new URL(location.href);url.searchParams.set('stage',String(n));url.searchParams.set('story','0');url.searchParams.set('fresh','1');url.searchParams.set('v','14');stageRoute(url);return}
 silence();music.unlock();clearChoices();preview=n;previewRow=COURSE.findIndex(r=>r.chapter===n-1);key='willena:windcliff:v1:'+profile()+':preview-'+n;row=previewRow;chapter=n-1;part=0;chosen=[];active=true;busy=true;pose='idle';clipProgress=undefined;face=1;wind=null;kite=null;carried=null;dawnMix=null;gateCharge=0;gateOpen=false;gateLit=COURSE.slice(0,row).filter(r=>r.chapter===4).length;actor=berth(row);camera=origin(row);music.setForestGrowth(Math.round(row/COURSE.length*13));
 const url=new URL(location.href);url.searchParams.set('stage',String(n));url.searchParams.set('story','0');url.searchParams.set('v','14');url.searchParams.delete('fresh');stageRoute(url,{inPlace:true});save();setMode('transition');hud();await beginRound()
}
$('#wind-chapters').addEventListener('click',e=>{const b=e.target.closest('[data-stage]');if(b){e.preventDefault();void jumpStage(Number(b.dataset.stage))}});
function restart(){for(let n=1;n<=5;n++)resetStageRewards('windcliff',n);try{localStorage.removeItem(key)}catch{}location.reload()}
registerStageRecovery('windcliff',n=>{const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('fresh','1');u.searchParams.set('story','0');resetStageRewards('windcliff',n);stageRoute(u.href)});
$('#wind-start').onclick=start;$('#wind-restart').onclick=restart;$('#wind-again').onclick=restart;if(row>previewRow){$('#wind-start').textContent=row===COURSE.length?'Visit summit':'Continue';$('#wind-restart').hidden=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else hear()});window.addEventListener('pagehide',()=>{silence();music.stop?.()});
hud();

export const lessonTargets=()=>[...new Map(COURSE.map(r=>[r.blend,comboCard(r.blend,blendClip(r.blend),r.word,wordClip(r))])).values(),...new Map(COURSE.map(r=>[r.word,wordCard(r.word,wordClip(r))])).values()];
