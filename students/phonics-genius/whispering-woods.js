import {stageRoute} from './phonics-navigation.js?v=nav1';
import {rewardAnswer,rewardFinish,resetStageRewards,registerStageRecovery} from './phonics-stage-rewards.js?v=starsgate1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=sky1';
import {firstIncompleteStage} from './journey-progress.js?v=starsgate1';
import {recordPractice} from './achievement-ledger.js?v=account1';
import {bindJourneyHud} from './journey-hud.js?v=1';
import {COURSE,CHAPTERS,STARTS,DIGRAPHS,countParts,choices as optionsFor,prompt,wordClip,units,origin,berth,seedCharge,mask,inBrood} from './whispering-woods-data.js?v=2';
import {paintWoods,choicePose,CLUES} from './whispering-woods-art.js?v=4';
import {mountRunner} from './runner.js?v=jump4';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=windcliff1';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {icon} from './icons.js?v=3';
const NARRATION=[{"en":"Beyond the cliffs, deep in a strange forest, the trees speak a language of their own.","ko":"절벽 너머 깊은 숲에서는 나무들이 저마다의 신비한 언어로 이야기해요.","src":"https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_3f850a79cc25f688f424401534204ea18c5c2840.mp3"},{"en":"Two letters can make one sound. Listen closely to the creatures of the woods.","ko":"두 글자가 한 소리를 만들 수 있어요. 숲속 생물들의 소리를 잘 들어 보세요.","src":"https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_ba4f5f863496c3218e19069930847d0f986dd988.mp3"},{"en":"Find their sounds, and bring the forest's voice back to life.","ko":"소리를 찾아 숲의 목소리를 다시 깨워 주세요.","src":"https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_a489e148017943e31b53cc9c3aa0c2e13ad61264.mp3"},{"en":"You have found the hidden sounds. Now, even this strange forest can sing.","ko":"숨겨진 소리를 모두 찾았어요. 이제 이 신비한 숲도 노래할 수 있어요.","src":"https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_87fa783a99715fe6ab81f0017c1d1991f2a619d1.mp3"}];
const $=s=>document.querySelector(s),param=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas=$('#wind-scene'),g=canvas.getContext('2d'),board=$('#wind-stones'),fox=$('#wind-fox'),runner=mountRunner(fox,''),music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),ease=u=>u*u*(3-2*u),mix=(a,b,u)=>a+(b-a)*u,wait=ms=>new Promise(r=>setTimeout(r,ms)),motion=ms=>reduced?Math.min(180,ms):ms,TAU=Math.PI*2;
function profile(){if(globalThis.__phonicsAccount?.id)return globalThis.__phonicsAccount.id;try{const p=JSON.parse(localStorage.getItem('willena-phonics-genius:v1'));if(p?.profiles?.some(x=>x.id===p.active))return p.active}catch{}return 'guest'}
let preview=clamp(Number(param.get('stage'))||0,0,5),startRow=preview?STARTS[preview-1]:0;
let key='willena:whispering-woods:v1:'+profile()+(preview?':preview-'+preview:'');
let row=preview?startRow:STARTS[firstIncompleteStage('whisper')-1];try{if(param.get('fresh')!=='1'){const s=JSON.parse(localStorage.getItem(key));if(Number.isInteger(s?.row)&&s.row>=startRow&&s.row<=COURSE.length)row=s.row}else{localStorage.removeItem(key);const u=new URL(location.href);u.searchParams.delete('fresh');history.replaceState(history.state,'',u)}}catch{}
let part=0,chapter=COURSE[Math.min(row,COURSE.length-1)].chapter,actor=berth(row),camera=origin(row),mode='cover',active=false,busy=true,choices=[],retiring=[],chosen=[],trail=[],carried=null,riding=null,travel=null,bloom=Math.max(0,row-STARTS[4]),bursts=[],pose='idle',progress,face=1,W=1,H=1,D=1,U=1,metric={x:1,y:1},serial=0,roundTime=0,storySkip=null,storyPan=false,storyStart=0,storyBase=0,storyShot=0,storyChapter=0;
function save(){try{localStorage.setItem(key,JSON.stringify({row,version:1}))}catch{}if(!preview){const stages=[];for(let i=0;i<5;i++){const end=COURSE.reduce((last,r,j)=>r.chapter===i?j:last,-1)+1;if(end&&row>=end)stages.push(i+1)}recordPractice({realm:'whisper',words:COURSE.slice(0,row).filter(r=>["build","hear","read","seed"].includes(r.mode)).map(r=>r.word),done:row>=COURSE.length,stages,progress:row,total:COURSE.length})}}
function setMode(m){mode=m;Object.assign(document.body.dataset,{mode:m,row:String(row),part:String(part),chapter:String(chapter+1)})}
function resize(){W=canvas.clientWidth||1;H=canvas.clientHeight||1;D=Math.min(devicePixelRatio||1,2);canvas.width=W*D;canvas.height=H*D;U=Math.max(.5,Math.min(1.05,W/1000,H/700));metric={x:U/(W/1000),y:U/(H/700)}}
new ResizeObserver(resize).observe(canvas);resize();
function shuffle(values,salt){const a=[...values];let seed=(row+1)*7547+part*137+salt*97;for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function hud(){
 const r=COURSE[row];setMode(mode);journey.update({labels:CHAPTERS.map(s=>s.title),stage:chapter,total:COURSE.length,completed:row});
 if(r?.mode==='build')$('#wind-slots').innerHTML=r.units.map((u,i)=>'<span class="'+(chosen[i]?'filled':'')+(u.text.length===2?' digraph':'')+'">'+(chosen[i]||'·')+'</span>').join('');
 else if(r?.mode==='seed'){const m=mask(r);$('#wind-slots').innerHTML='<span class="seed-mask"><b>'+m.left+'</b><em>'+(chosen[0]||'··')+'</em><b>'+m.right+'</b></span>'}
 else $('#wind-slots').replaceChildren();
 $('#wind-charge').hidden=chapter!==2;$('#wind-charge').innerHTML=Array.from({length:6},(_,i)=>'<i class="'+(i<seedCharge(row)+(chosen[0]?1:0)?'lit':'')+'"></i>').join('');
 $('#wind-clue').hidden=r?.mode!=='read'||mode==='travel';$('#wind-clue').innerHTML=r?.mode==='read'?(CLUES[r.word]||''):'';
}
const PIHALF=Math.PI/2;
function optionMetric(){return metric}
function positions(t){const ret=$('#wind-return');if(!ret.hidden){const b=berth(row);ret.style.left=(b.x-camera)*W/1000+'px';ret.style.top=b.y*H/700-55*U+'px';ret.style.width=ret.style.height=Math.max(69,145*U)+'px'}
 const r=COURSE[row];for(const c of choices){const p=choicePose(r,part,c.i,t,row,roundTime);const b=c.el;b.style.left=(p.x-camera)*W/1000+'px';b.style.top=p.y*H/700-25*U+'px';b.style.width=Math.max(50,143*U)+'px';b.style.height=Math.max(44,104*U)+'px';b.disabled=busy||t<c.born+200}}
function frame(t){
 if(storyPan){const u=Math.min(1,(t-storyStart)/7000);camera=storyBase+(storyShot%2?-1:1)*u*240;}
 if(riding&&mode==='ride')actor=choicePose(COURSE[row],part,riding.i,t,row,roundTime);
 g.setTransform(D*W/1000,0,0,D*H/700,0,0);g.clearRect(0,0,1000,700);bursts=bursts.filter(b=>t-b.t<850);retiring=retiring.filter(c=>t-c.retired<c.duration);
 paintWoods(g,{camera,time:t,chapter:storyPan?storyChapter:chapter,metric,activeRow:row,part,choices,actor,trail,travel,carried,charge:seedCharge(row)+(chosen[0]&&inBrood(row)?1:0),bloom,explore:mode==='explore',bursts,roundTime,retiring});
 positions(t);
 const size=clamp(Math.min(W,H)*.135,46,91);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-camera)*W/1000+'px';fox.style.top=actor.y*H/700+'px';fox.style.setProperty('--facing',face);runner.frame(pose,t/1000,progress);
 const held=$('#wind-carried');held.hidden=!carried;if(carried){held.textContent=carried;held.style.left=(actor.x-camera)*W/1000+'px';held.style.top=actor.y*H/700-size*.85+'px'}
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
async function say(steps){const token=++serial;music.setSpeechActive(true);try{return await speak(steps)}finally{if(token===serial)music.setSpeechActive(false)}}
function hear(){if(active&&!busy&&row<COURSE.length){music.unlock();void say(prompt(COURSE[row],part))}}
function clearChoices(){
 const r=COURSE[row],now=performance.now();if(r&&r.mode!=='hear')for(const c of choices){const s=choicePose(r,part,c.i,now,row,roundTime);retiring.push({...s,value:c.value,state:c.state,start:c.start,born:c.born,chapter:r.chapter,kind:r.mode==='seed'?'seed':'flower',retired:now,duration:motion(435)})}
 choices=[];board.replaceChildren();$('#wind-return').hidden=true;riding=null}
function makeChoices(){const r=COURSE[row];clearChoices();if(!r)return;roundTime=performance.now();const {options}=optionsFor(r,part,row);
 choices=shuffle(options,0).map((value,i)=>{const el=document.createElement('button');el.className='wind-stone';el.type='button';el.dataset.value=value;el.setAttribute('aria-label',value);const c={value,i,el,state:'idle',born:performance.now()+i*67,start:performance.now()};el.onclick=()=>choose(c);board.append(el);return c});
 busy=false;setMode('choose');hud();positions(performance.now());music.play('wind-crystal');if(r.mode!=='read')hear()
}
async function teach(r){
 if(r.mode!=='sound'&&r.mode!=='build')return;
 busy=true;setMode('teaching');hud();const lesson=$('#wind-lesson'),pieces=$('#wind-pieces'),word=$('#wind-model-word');pieces.classList.remove('joined','fused','word-pieces');pieces.replaceChildren();word.textContent='';
 lesson.hidden=false;
 if(r.mode==='sound'){
   $('#wind-model-label').textContent='One sound · 한 소리';
   for(const l of DIGRAPHS[r.key].text){const e=document.createElement('span');e.className='sound-bit';e.textContent=l;pieces.append(e)}
   await wait(motion(530));const fused=document.createElement('span');fused.className='fused-rune';fused.textContent=DIGRAPHS[r.key].text;pieces.append(fused);pieces.classList.add('joined');await wait(motion(360));pieces.classList.add('fused');music.play('wind-fusion');await wait(motion(150));
   await say([{src:prompt(r,0)[0],el:fused}]);word.innerHTML=r.word.replace(DIGRAPHS[r.key].text,'<b>'+DIGRAPHS[r.key].text+'</b>');await say([{src:wordClip(r.word),el:word}]);await wait(motion(550))
 }else{
   $('#wind-model-label').textContent='Blend the sounds';
   pieces.classList.add('word-pieces');for(const u of r.units){const e=document.createElement('span');e.className='sound-bit';e.textContent=u.text;if(u.text.length===2)e.classList.add('digraph');pieces.append(e)}
   await wait(motion(300));const cells=[...pieces.children];await say(r.units.map((u,i)=>({src:u.audio,el:cells[i]})));const fused=document.createElement('span');fused.className='fused-rune full-word';fused.textContent=r.word;pieces.append(fused);pieces.classList.add('joined');await wait(motion(340));pieces.classList.add('fused');music.play('wind-fusion');await wait(motion(180));await say([{src:wordClip(r.word),el:fused}]);await wait(motion(650))
 }
 lesson.hidden=true
}
async function beginRound(){if(row>=COURSE.length){await finish();return}busy=true;chosen=[];part=0;trail=[{...actor}];chapter=COURSE[row].chapter;clearChoices();hud();const r=COURSE[row];warm([wordClip(r.word),...prompt(r,0),...(r.units||[]).map(u=>u.audio)].filter(Boolean));await teach(r);makeChoices()}
function animate(ms,onFrame){return new Promise(resolve=>{const t0=performance.now();function tick(t){const u=clamp((t-t0)/Math.max(1,ms),0,1);onFrame(u,t);if(u<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)})}
async function leap(c){const from={...actor},r=COURSE[row];pose='jump';music.play('wind-jump');await animate(motion(690),(u,t)=>{const dest=choicePose(r,part,c.i,t,row,roundTime),v=ease(u);face=dest.x>=from.x?1:-1;actor={x:mix(from.x,dest.x,v),y:mix(from.y,dest.y,v)-Math.sin(Math.PI*u)*100};progress=u});actor=choicePose(r,part,c.i,performance.now(),row,roundTime);pose='idle';progress=undefined;music.play(r.mode==='hear'?'wind-carpet-land':'wind-land')}
async function carrySeed(c){
 carried=c.value;setMode('carry');hud();const ret=$('#wind-return'),first=seedCharge(row)===0;ret.hidden=false;ret.classList.toggle('unguided',!first);ret.textContent=first?'여기':'';ret.setAttribute('aria-label','Return seed to the nest');positions(performance.now());
 await new Promise(resolve=>{ret.onclick=()=>{if(mode!=='carry')return;ret.hidden=true;resolve()}});
 const from={...actor},to=berth(row);pose='jump';face=-1;music.play('wind-jump');await animate(motion(800),u=>{actor={x:mix(from.x,to.x,ease(u)),y:mix(from.y,to.y,ease(u))-Math.sin(u*Math.PI)*95};progress=u});actor=to;face=1;pose='idle';progress=undefined;carried=null;bursts.push({...actor,y:actor.y-45,t:performance.now()});music.play('wind-rune-charge',seedCharge(row)+1);await wait(motion(230))
}
async function advance(r){
 const from={...actor},to=berth(row+1),cam=camera,nextCam=origin(row+1),isJelly=r.mode==='hear';
 const duration=motion(isJelly?2200:inBrood(row)?1870:1350);
 setMode('travel');hud();travel={kind:isJelly?'jelly':'spore',variant:chosen[0]||0,start:performance.now(),duration};pose=isJelly?'idle':'jump';face=1;music.play(isJelly?'wind-carpet-flight':inBrood(row)?'wind-ravine-gust':'wind-flight');
 await animate(duration,u=>{const v=ease(u);actor={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v)-(isJelly?Math.sin(u*TAU*2)*8:Math.sin(Math.PI*u)*149)};camera=mix(cam,nextCam,v);progress=isJelly?undefined:clamp(u,.1,.9)});
 actor=to;camera=nextCam;travel=null;pose='idle';progress=undefined;music.play('wind-land')
}
async function choose(c){
 const r=COURSE[row];if(!active||busy||!choices.includes(c)||!r)return;busy=true;silence();const a=optionsFor(r,part,row).answer;
 const rewardRow=row-STARTS[r.chapter];rewardAnswer('whisper',r.chapter+1,rewardRow,part,String(rewardRow),c.value,a,countParts(r));
 if(c.value!==a){c.state='wrong';c.start=performance.now();setMode('wrong');music.play('wind-wrong');try{navigator.vibrate?.([45,35,55])}catch{}await wait(motion(680));c.state='idle';busy=false;setMode('choose');hud();if(r.mode!=='read')hear();return}
 c.state='correct';c.start=performance.now();setMode('jump');hud();music.play('wind-select');if(r.mode!=='hear')await wait(motion(420));await leap(c);
 if(r.mode==='seed'){await carrySeed(c);chosen[0]=a;hud();await say([DIGRAPHS[r.key].id?prompt({mode:'sound',key:r.key},0)[0]:null,wordClip(r.word)].filter(Boolean))}
 else if(r.mode==='build'){chosen[part]=a;trail.push({...actor});hud();await say([r.units[part].audio])}
 else if(r.mode==='sound'){await say([prompt(r,0)[0],wordClip(r.word)])}
 else if(r.mode==='hear'){riding=c;setMode('ride');await say([wordClip(r.word)]);await wait(motion(820))}
 else{bloom=Math.max(bloom,row-STARTS[4]+1);bursts.push({x:berth(row).x,y:berth(row).y-85,t:performance.now()});music.play('wind-vent');await say([wordClip(r.word)]);await wait(motion(420))}
 if(part<countParts(r)-1){const cam=camera;clearChoices();part++;setMode('transition');await animate(motion(480),u=>{camera=mix(cam,origin(row,part),ease(u))});makeChoices();return}
 if(r.mode==='build')await say([wordClip(r.word)]);
 clearChoices();music.setForestGrowth(Math.round((row+1)/COURSE.length*13));
 if(inBrood(row)&&row<STARTS[3]-1){await wait(motion(450))}else await advance(r);
 row++;if(row===COURSE.length||COURSE[row].chapter!==r.chapter)rewardFinish('whisper',r.chapter+1);save();part=0;chosen=[];chapter=COURSE[Math.min(row,COURSE.length-1)].chapter;setMode('transition');hud();await beginRound()
}
async function opening(kind='intro'){
 const outro=kind==='outro',first=outro?3:0,last=outro?4:3;
 busy=true;storyPan=!outro;setMode('story');const el=$('#wind-story');el.hidden=false;const homeCamera=camera;
 let done,introCancelled=false;const skip=new Promise(r=>done=r);storySkip=()=>{introCancelled=true;silence();done()};
 await Promise.race([(async()=>{for(let i=first;i<last;i++){
   if(introCancelled)break;if(!outro){storyShot=i;storyChapter=i;storyBase=origin(STARTS[i])+180;storyStart=performance.now()}
   $('#wind-story-en').textContent=NARRATION[i].en;$('#wind-story-ko').textContent=NARRATION[i].ko;el.classList.remove('woods-fade');void el.offsetWidth;el.classList.add('woods-fade');
   if(i+1<last)warm([NARRATION[i+1].src]);
   await say([NARRATION[i].src]);if(introCancelled)break;await wait(motion(400));if(introCancelled)break;el.classList.add('woods-out');await wait(motion(430));el.classList.remove('woods-out')
 }})(),skip]);storySkip=null;el.hidden=true;el.classList.remove('woods-fade','woods-out');storyPan=false;camera=homeCamera
}
async function finish(){row=COURSE.length;save();active=false;busy=true;clearChoices();bloom=4;music.setForestGrowth(13);music.play('wind-finale');await opening('outro');setMode('finished');hud();$('#wind-finish').hidden=false}
function restart(){for(let n=1;n<=5;n++)resetStageRewards('whisper',n);try{localStorage.removeItem(key)}catch{}location.reload()}
function explore(){if(row!==COURSE.length)return;silence();$('#wind-finish').hidden=true;mode='explore';setMode('explore');hud();busy=false;active=true}
canvas.addEventListener('pointerdown',e=>{if(mode!=='explore'||busy)return;const b=berth(row),dest={x:clamp(camera+e.clientX/W*1000,b.x-30,b.x+365),y:b.y};busy=true;const from={...actor};face=dest.x>from.x?1:-1;pose='jump';music.play('wind-jump');animate(motion(620),u=>{actor={x:mix(from.x,dest.x,ease(u)),y:mix(from.y,dest.y,ease(u))-Math.sin(Math.PI*u)*65};progress=u}).then(()=>{actor=dest;pose='idle';progress=undefined;busy=false;bursts.push({x:dest.x,y:dest.y-60,t:performance.now()});music.play('wind-fusion')})});
async function start(){if(active)return;active=true;busy=true;$('#wind-cover').hidden=true;music.unlock();music.startForest(Math.round(row/COURSE.length*13),'forest');warm([NARRATION[0].src,NARRATION[3].src]);if(row===0&&param.get('story')!=='0')await opening();await beginRound()}
async function jumpStage(n){resetStageRewards('whisper',n);if(n<1||n>5)return;if(busy){const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('story','0');u.searchParams.set('fresh','1');stageRoute(u);return}silence();music.unlock();clearChoices();preview=n;startRow=STARTS[n-1];key='willena:whispering-woods:v1:'+profile()+':preview-'+n;row=startRow;chapter=n-1;part=0;chosen=[];trail=[];carried=null;travel=null;actor=berth(row);camera=origin(row);pose='idle';progress=undefined;face=1;bloom=Math.max(0,row-STARTS[4]);active=true;busy=true;music.setForestGrowth(Math.round(row/COURSE.length*13));const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('story','0');u.searchParams.delete('fresh');stageRoute(u,{inPlace:true});save();setMode('transition');await beginRound()}
const journey=bindJourneyHud({header:$('#wind-header'),home:$('#wind-home'),listenWrap:$('#wind-listen-wrap'),listen:$('#wind-listen'),chapters:$('#wind-chapters'),utilities:$('.utilities'),mute:$('#wind-mute'),fullscreen:$('#wind-fullscreen'),onListen:hear,onStage:n=>void jumpStage(n)});
registerStageRecovery('whisper',n=>{const u=new URL(location.href);u.searchParams.set('stage',String(n));u.searchParams.set('fresh','1');u.searchParams.set('story','0');resetStageRewards('whisper',n);stageRoute(u.href)});
$('#wind-skip').onclick=()=>storySkip?.();$('#wind-start').onclick=start;$('#wind-restart').onclick=restart;$('#wind-again').onclick=restart;$('#wind-explore').onclick=explore;
setSound(!music.muted);bindBunnyMute($('#wind-mute'),music,m=>setSound(!m));if(row>startRow){$('#wind-start').textContent=row===COURSE.length?'Visit the woods':'Continue';$('#wind-restart').hidden=false}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else if(COURSE[row]?.mode!=='read')hear()});window.addEventListener('pagehide',()=>{silence();music.stop?.()});hud();

export const lessonTargets=()=>[...Object.entries(DIGRAPHS).map(([k,r])=>comboCard(r.text,prompt({mode:'sound',key:k},0)[0],r.example,wordClip(r.example))),...new Map(COURSE.map(r=>[r.word,wordCard(r.word,wordClip(r.word))])).values()];
