import {stageRoute} from './phonics-navigation.js?v=nav1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=1';
import {phonicsAccount,mergeServerRealm} from './phonics-account.js?v=finale2';
import {createPhonicsRewardSession} from './phonics-rewards.js?v=finale2';
import {CHAPTERS,COUNT,TOTAL,STEP,base,chapterOf,newRun,validRun,choicesFor,decompose,maskWord,GLYPHS,EXAMPLES,wordClip,soundClip,narration,firstRow,rating} from './lost-isles-data.js?v=account1';
import {paintRoamingIsles,effects,ripple,clueSvg,starSvg} from './lost-isles-art.js?v=roam1';
import {CHAPTER_SPAN,ISLES,GAPS,chapterStart,chapterBounds,islandAt,gapAt,padAt,floorY,bob,snapX,shrineX,choiceSpots,walkPlan} from './lost-isles-roam-world.js?v=roam1';
import {bindJourneyHud} from './journey-hud.js?v=1';
import {mountRunner} from './runner.js?v=jump4';
import {speak,silence,setSound,warm} from './audio.js?v=4';
import {activeProfile} from './achievement-ledger.js?v=account1';
import {createBunnyAudio,bindBunnyMute} from '../bunny-fox/audio.js?v=isles1';
const $=x=>document.querySelector(x),canvas=$('#scene'),g=canvas.getContext('2d'),fx=$('#effects'),fg=fx.getContext('2d'),fox=$('#fox'),runner=mountRunner(fox,''),board=$('#choices'),q=new URLSearchParams(location.search);
const music=createBunnyAudio({muteKey:'willena:phonics:forest-ambience-muted'}),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,reduced?Math.min(ms,180):ms)),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),smooth=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const profile=activeProfile(),requested=Number(q.get('stage')),preview=Number.isInteger(requested)&&requested>=1&&requested<=5?requested:0,startRow=preview?firstRow(preview):0;
const schoolRun=!preview&&phonicsAccount()?.reward_eligible===true;
const saveKey='willena:lost-isles:v1:'+profile+(preview?':preview-'+preview:schoolRun?'':':staff-preview');
let saved=null;try{saved=JSON.parse(localStorage.getItem(saveKey))}catch{}
let run=validRun(saved?.run)?saved.run:newRun(),row=clamp(Number.isInteger(saved?.row)?saved.row:startRow,startRow,TOTAL),correct=Math.max(0,Number.isInteger(saved?.correct)?saved.correct:0),wrong=Math.max(0,Number.isInteger(saved?.wrong)?saved.wrong:0);
if(preview)row=clamp(row,startRow,Math.min(TOTAL,startRow+COUNT));
let chapter=chapterOf(row),part=0,mode='cover',busy=true,choices=[],answer='',collected=[],carried=null,selected=null,serial=0,speechSerial=0,guideAt=0,guideTarget=null,lockedPart=0,ending=false,pose='idle',face=1,jumpProgress=null,actor={x:chapterStart(chapterOf(row)),y:0},camera=0,W=760,H=700,S=1,D=1,water=500,tide=0,tideGoal=0,themeBlend=0,particles=[],motion=null,frameTime=0,lastTime=0,storyMotion=null,storySkip=null,garden=false,holdUntil=0,returnHint=false,lessonToken=0;
let rise=1,resumePart=clamp(Number(saved?.part)||0,0,3),starting=false,walkToken=0,boat=null,ferries={},cameraReady=false;
const rewards=createPhonicsRewardSession('lost-isles',{onReceipt:receipt=>showReceipt(receipt),onPending:()=>showReceipt(null)});
function sendGrade(value){return !schoolRun||!!rewards.answer(row,part,value)}
function showReceipt(receipt=rewards.receipt){const scored=schoolRun&&receipt?.status==='complete';globalThis.__phonicsLostFinaleReceipt={started:schoolRun,complete:!!scored,realmDone:!!scored,points:scored?Number(receipt.points)||0:0,stars:scored?Number(receipt.stars)||0:!schoolRun&&row===TOTAL&&!preview?rating(correct,wrong):0};window.dispatchEvent(new CustomEvent('phonics:finale-receipt',{detail:{realm:'lost-isles',pending:schoolRun&&!receipt&&rewards.pending>0}}));const box=$('#reward-status'),retry=$('#reward-retry');if(!box||!retry)return;if(!schoolRun){box.textContent='Practice · no school points';retry.hidden=true;return}if(!receipt||receipt.status!=='complete'){box.textContent=rewards.pending?'Saving Willena rewards…':'';retry.hidden=!rewards.pending;return}const s=receipt.stars||0;box.textContent='+'+receipt.points+' points · '+Math.round(100*receipt.correct/Math.max(1,receipt.correct+receipt.wrong))+'% correct';retry.hidden=true;$('#stars').innerHTML=Array.from({length:5},(_,i)=>starSvg(i<s)).join('');$('#stars').setAttribute('aria-label',s+' of 5 stars');}
$('#reward-retry').onclick=()=>{void rewards.retry().then(showReceipt).catch(()=>showReceipt(null))};
function modeSet(m){mode=m;Object.assign(document.body.dataset,{mode:m,row:String(row),chapter:String(chapter+1),part:String(part),busy:String(busy)})}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({run,row,part,correct,wrong}))}catch{}
 // Canonical achievements come only from the server receipt.
}
function changeStage(n){if(n<1||n>5||n===chapter+1&&!preview)return;const z=new URL(location.href);z.searchParams.set('stage',String(n));z.searchParams.set('stage-nav','1');z.searchParams.set('v','isles-roam1');stageRoute(z)}
const hud=bindJourneyHud({header:$('#header'),home:$('#home'),listenWrap:$('#listen-wrap'),listen:$('#listen'),chapters:$('#stages'),utilities:$('#utilities'),mute:$('#mute'),fullscreen:$('#fullscreen'),onListen:()=>{if(!busy&&row<TOTAL){music.unlock();void hear()}},onStage:changeStage,theme:'isles'});
bindBunnyMute($('#mute'),music,muted=>{setSound(!muted);if(!muted&&!busy)void hear()});setSound(!music.muted);
const HEAD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2m-2 5h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zm-12 0H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></svg>';
$('#teach-play').innerHTML=HEAD;
function ground(x,t=frameTime||performance.now()){return floorY(x,water,t)}
function chapterPosition(n){return n<TOTAL?chapterStart(chapterOf(n)):ISLES[14].a+125}
const worldEnd=ISLES[14].b;
function targetCam(x=actor.x){return clamp(x-W*.49,-50,Math.max(0,worldEnd+60-W))}
function resize(){
 const width=innerWidth,height=innerHeight;S=clamp(Math.min(width/760,height/540),.66,1.6);
 W=width/S;H=height/S;D=Math.min(devicePixelRatio||1,1.85);
 canvas.width=fx.width=Math.round(width*D);canvas.height=fx.height=Math.round(height*D);
 water=H*(H>900?.65:H>650?.74:.80);
 actor.y=ground(actor.x);camera=targetCam();positionButtons()
}
window.addEventListener('resize',resize);
function shore(n){const ch=chapterOf(n),x=ch===1&&n<TOTAL?shrineX(ch):chapterPosition(n);return{x,y:ground(x)}}
function reposition(x){actor={x,y:ground(x)};camera=targetCam(x);cameraReady=false}
resize();reposition(shore(row).x);
function current(){return run[row]}
function renderHud(){const r=current();hud.update({labels:CHAPTERS.map(x=>x.name),stage:chapter,total:TOTAL,completed:row});
 const slots=$('#slots');slots.replaceChildren();$('#clue').hidden=true;$('#fallback').hidden=true;
 if(!r)return;if(r.stage===1){const [a,b]=maskWord(r);if(a){let s=document.createElement('span');s.textContent=a;slots.append(s)}let s=document.createElement('span');s.className=carried===answer?'collected':'blank';s.textContent=carried===answer?carried:' ';slots.append(s);if(b){let e=document.createElement('span');e.textContent=b;slots.append(e)}}
 if(r.stage===3){decompose(r.word,r.f).forEach((x,i)=>{const s=document.createElement('span');s.className=i<part?'collected':'blank';s.textContent=i<part?collected[i]:' ';slots.append(s)})}
 if(r.stage===4||(r.stage===3&&['blue','glue','pie','tie','book','moon','foot','wood','pool','spoon','night','light','chew','stew'].includes(r.word))){$('#clue').hidden=false;$('#clue').innerHTML=clueSvg(r.word)}
}
async function say(urls){if(music.muted)return 'muted';if(!urls?.length)return false;const t=++speechSerial;music.setSpeechActive(true);try{return await speak(urls)}finally{if(t===speechSerial)music.setSpeechActive(false)}}
async function hear(){
 const r=current();if(!r||busy)return;
 const id=serial;let urls=r.stage===0&&!r.f.startsWith('oo')?[soundClip(r.f),wordClip(r.word)]:[wordClip(r.word)];
 const ok=await say(urls.filter(Boolean));if(id!==serial)return;
 // Text is shown only if the sound cannot play, keeping the activity usable
 // on silent devices and spotty connections, never falsely marking it correct.
 // Muting is a choice, not a failure: it must never reveal the answer.
 if(ok===false){$('#fallback').textContent=r.stage===0&&!r.f.startsWith('oo')?GLYPHS[r.f]:r.word;$('#fallback').hidden=false}
}
function spawn(kind,x,y,color='#e3f6ca',num=15){const now=performance.now();for(let i=0;i<num;i++){const a=i*2.399,rad=25+Math.random()*74;particles.push({kind,x,y,vx:Math.cos(a)*rad,vy:Math.sin(a)*rad-33,color,size:kind==='petal'?7+Math.random()*9:2+Math.random()*5,start:now,life:kind==='petal'?1250:700+Math.random()*300})}if(particles.length>170)particles=particles.slice(-170)}
function wave(x,y,color){particles.push({kind:'ring',x,y,vx:0,vy:0,size:24,start:performance.now(),life:880,color})}
function pulse(x,y,good){spawn('spark',x,y,good?'#ffedac':'#ff9aaf',18);wave(x,water+12,good?'#d8ffe5':'#f9a7b1');if(!good)try{navigator.vibrate?.(55)}catch{}}
function setChoiceState(c,state){c.state=state;c.changed=performance.now()}
function choicePose(c,t){
 let x=c.x,y=ground(x,t)-94+Math.sin(t*.0022+c.i*1.8)*3.8,scale=1,alpha=1;
 const born=clamp((t-c.born)/320,0,1);alpha*=smooth(born);y+=12*(1-born);
 if(c.state==='sink'){const v=clamp((t-c.changed)/560,0,1);y+=44*smooth(v);alpha*=1-v}
 return{x,y,scale,alpha}
}
function positionButtons(){
 const t=frameTime||performance.now();for(const c of choices){
  const p=choicePose(c,t),el=c.el;if(!el)continue;
  // Visible letter and touch rectangle use the same world coordinate and
  // minimum 48px effective hit size on a phone.
  el.style.left=Math.round((p.x-camera)*S)+'px';el.style.top=Math.round((floorY(c.x,water,0)-94)*S)+'px';
  el.style.width=Math.max(48,(Math.max(60,32+c.value.length*12))*S)+'px';el.style.height=Math.max(48,60*S)+'px';
  el.disabled=busy||mode!=='choose'||p.alpha<.55||c.state==='sink';el.style.pointerEvents=el.disabled?'none':'auto';
 }
 const ret=$('#return'),guide=$('#guide'),sx=shrineX(chapter);
 if(!ret.hidden){const at=(sx-camera)*S,off=at<50||at>innerWidth-50;ret.style.left=clamp(at,52,innerWidth-52)+'px';ret.style.top=(off?innerHeight*.81:(ground(sx,t)-45)*S)+'px';ret.style.width=off?'64px':Math.max(72,125*S)+'px';ret.style.height=off?'50px':Math.max(65,113*S)+'px';ret.classList.toggle('offscreen-shrine',off);ret.textContent=off?(at<50?'‹':'›')+' ◈':'';ret.disabled=busy}
 const hint=mode==='carry'&&returnHint?{x:sx,y:ground(sx,t)-90}:guideTarget?choicePose(guideTarget,t):null;
 guide.hidden=!(hint&&t>=guideAt&&!busy&&(mode==='choose'||mode==='carry'));
 if(!guide.hidden){const hx=clamp((hint.x-camera)*S,37,innerWidth-37);guide.style.left=hx+'px';guide.style.top=clamp((hint.y-29)*S,innerHeight*.3,innerHeight*.83)+'px';guide.dataset.direction=hx===37?'left':hx===innerWidth-37?'right':'here';guide.textContent=hx===37?'‹':hx===innerWidth-37?'›':'여기'}
 const {a,b}=chapterBounds(chapter);const show=!busy&&['choose','carry','garden'].includes(mode);
 $('#roam-left').hidden=!show||actor.x<=a+25;$('#roam-right').hidden=!show||actor.x>=b-25;
 // Reward garden targets also follow the camera as the player explores.
 for(const el of $('#garden-touches').children){const x=Number(el.dataset.x);el.style.left=(x-camera)*S+'px';el.style.top=(ground(x,t)-34)*S+'px'}
}
function render(t){
 frameTime=t;const dt=Math.min(.06,(t-(lastTime||t))/1000);lastTime=t;
 tide=lerp(tide,tideGoal,Math.min(1,dt*1.55));themeBlend=lerp(themeBlend,0,Math.min(1,dt*1.5));
 if(motion){
  const u=clamp((t-motion.start)/motion.duration,0,1),v=motion.gap?smooth(u):u;
  actor.x=lerp(motion.from,motion.to,v);actor.y=ground(actor.x,t);
  if(motion.gap){boat={...motion.gap,x:actor.x,face};actor.y=water-26+bob(t,motion.gap.id);pose='idle'}
  else{boat=null;pose='run'}
  if(u>=1){const m=motion;motion=null;if(m.gap)ferries[m.gap.id]=clamp(m.to,m.gap.a+46,m.gap.b-46);boat=null;pose='idle';actor.y=ground(actor.x,t);m.done()}
 }else if(!storyMotion){actor.y=ground(actor.x,t)}
 if(storyMotion){const u=clamp((t-storyMotion.start)/storyMotion.duration,0,1);camera=lerp(storyMotion.from,storyMotion.to,smooth(u))}
 else{const wanted=targetCam();camera=lerp(camera,wanted,cameraReady?Math.min(1,dt*8):1);cameraReady=true}
 const paintChoices=choices.map(c=>{const p=choicePose(c,t);return {...p,x:p.x-camera,value:c.value,state:c.state,i:c.i}});
 g.setTransform(D*S,0,0,D*S,0,0);g.clearRect(0,0,W,H);
 paintRoamingIsles(g,{W,H,camera,water,time:t,row:garden?TOTAL:row,tide,chapter,blend:themeBlend,choices:paintChoices,actor,mode,energy:row%COUNT,garden:garden||ending&&row===TOTAL,rise,boat,ferries});
 const size=clamp(98*S,59,120);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-camera)*S+'px';fox.style.top=actor.y*S+'px';fox.style.setProperty('--facing',face);runner.frame(pose,t/1000,jumpProgress);
 fox.hidden=mode==='story'||(mode==='cover'&&row===TOTAL);
 const carriedNode=$('#carried');carriedNode.hidden=!carried;if(carried){carriedNode.textContent=carried;carriedNode.style.left=(actor.x-camera)*S+'px';carriedNode.style.top=(actor.y*S-size*.76)+'px'}
 positionButtons();fg.setTransform(D*S,0,0,D*S,0,0);fg.clearRect(0,0,W,H);
 particles=particles.filter(p=>t-p.start<p.life);effects(fg,{particles:particles.map(p=>({...p,x:p.x-camera})),time:t,water,actor});
 Object.assign(document.body.dataset,{x:String(Math.round(actor.x)),boat:boat?.type||'',moving:String(!!motion),camera:String(Math.round(camera))});
 requestAnimationFrame(render)
}
requestAnimationFrame(render);
// Interruptible tap-to-walk. Crossing a channel automatically boards a
// little sailing boat (or a buoyant petal raft), with a real deck and wake.
// Tapping a letter in view uses the same journey, then collects the letter.
function cancelWalk(){walkToken++;if(motion){const m=motion;motion=null;boat=null;pose='idle';m.done()}}
async function walkTo(x){
 cancelWalk();const token=walkToken,segments=walkPlan(actor.x,x);
 for(const segment of segments){
  if(token!==walkToken)return false;
  face=segment.to>=segment.from?1:-1;
  if(segment.gap){music.play('splash');wave(segment.from,water+10,'#d8ffe1');}
  pose=segment.gap?'idle':'run';
  const ms=Math.max(120,segment.distance/(segment.gap?205:650)*1000);
  await new Promise(done=>{motion={from:segment.from,to:segment.to,gap:segment.gap,duration:reduced?140:ms,start:performance.now(),done}});
  if(token!==walkToken)return false;if(segment.gap)wave(actor.x,water+9,'#d8ffe1')
 }
 pose='idle';return token===walkToken
}
function freeWalk(x){if(!busy&&['choose','carry','garden'].includes(mode)){music.unlock();void walkTo(snapX(x,chapter))}}
const moveBy=sign=>freeWalk(actor.x+sign*Math.max(300,W*.74));
$('#roam-left').onclick=()=>moveBy(-1);$('#roam-right').onclick=()=>moveBy(1);
$('#world').addEventListener('pointerdown',e=>{if(e.target.closest('button')||busy||!['choose','carry','garden'].includes(mode))return;freeWalk(camera+e.clientX/S)});
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveBy(e.key==='ArrowLeft'?-1:1)}});
function clear(){board.replaceChildren();choices=[];guideTarget=null;guideAt=Infinity;returnHint=false;$('#return').hidden=true;$('#guide').hidden=true;carried=null}
function setupChoices(){
 clear();const r=current();if(!r)return;
 // Stable placements for a question: a wrong answer does not teleport all
 // the other letters; the child can explore and try the remaining choices.
 let seed=2166136261;for(const ch of r.word+'|'+row+'|'+part){seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0}
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const data=choicesFor(r,part,rng);answer=data.answer;const spots=choiceSpots(row,part,data.values.length);
 choices=data.values.map((value,i)=>{
  const el=document.createElement('button');el.type='button';el.dataset.value=value;el.setAttribute('aria-label',value);el.textContent=value;
  const c={el,value,i,x:spots[i],born:performance.now()+i*32,state:'idle'};el.onclick=()=>void choose(c);board.append(el);return c
 });
 if(row===0&&part===0){guideTarget=choices.find(c=>c.value===answer);guideAt=performance.now()+8000}
 busy=false;modeSet('choose');renderHud();positionButtons();warm([wordClip(r.word),soundClip(r.f)]);void hear()
}
async function teach(){
 const r=current();if(!r||r.stage!==0)return;
 const token=++lessonToken;busy=true;modeSet('teaching');$('#teaching').hidden=false;$('#teach-sound').textContent=GLYPHS[r.f];const [pre,post]=maskWord(r);$('#teach-word').replaceChildren(document.createTextNode(pre),Object.assign(document.createElement('b'),{textContent:GLYPHS[r.f]}),document.createTextNode(post));
 const play=()=>say([soundClip(r.f),wordClip(r.word)].filter(Boolean));$('#teach-play').onclick=()=>void play();$('#teaching').onclick=e=>{if(e.target.closest('#teach-play'))return;lessonToken++;silence();$('#teaching').hidden=true;setupChoices()};
 await play();await wait(500);if(token!==lessonToken||mode!=='teaching')return;$('#teaching').hidden=true;setupChoices()
}
async function beginRound(){
 if(row>=TOTAL||(preview&&row>=startRow+COUNT)){await finish();return}
 chapter=chapterOf(row);part=resumePart;resumePart=0;collected=current()?.stage===3?decompose(current().word,current().f).slice(0,part):[];returnHint=false;serial++;renderHud();tideGoal=(row%COUNT)/COUNT;clear();
 if(chapter===0)await teach();else setupChoices()
}
async function choose(c){
 if(busy||mode!=='choose'||!choices.includes(c))return;
 const r=current(),good=c.value===answer;busy=true;serial++;silence();music.setSpeechActive(false);modeSet('walking');guideTarget=null;$('#guide').hidden=true;
 if(!await walkTo(c.x))return;
 // First discover it, then bring it home on the tidal-garden beach.
 if(chapter===1){carried=c.value;selected=c;setChoiceState(c,'sink');busy=false;returnHint=row%COUNT===0;guideAt=performance.now()+(row%COUNT===0?750:Infinity);modeSet('carry');$('#return').hidden=false;renderHud();music.play('collect');return}
 if(!sendGrade(c.value)){busy=false;modeSet('choose');$('#fallback').textContent='다시 시도';$('#fallback').hidden=false;return}
 if(chapter===3){setChoiceState(c,good?'right':'wrong');music.play(good?'collect':'break');pulse(actor.x,actor.y-37,good);if(good){correct++;collected.push(c.value);part++;renderHud();await wait(360);if(part<decompose(r.word,r.f).length){save();setupChoices();return}await succeed(r,c,false);return}wrong++;save();await wait(480);c.state='idle';busy=false;modeSet('choose');return}
 if(good){correct++;await succeed(r,c,true)}else{wrong++;save();await fail(c)}
}
$('#return').onclick=async()=>{
 if(busy||mode!=='carry')return;busy=true;serial++;silence();modeSet('returning');const c=selected,r=current(),good=carried===answer;$('#return').hidden=true;$('#guide').hidden=true;
 if(!await walkTo(shrineX(chapter)))return;
 if(!sendGrade(c.value)){busy=false;modeSet('carry');$('#return').hidden=false;return}
 carried=null;renderHud();
 if(good){correct++;await succeed(r,c,false)}else{wrong++;save();music.play('break');pulse(actor.x,actor.y-42,false);await wait(480);setupChoices()}
};
async function fail(c){
 setChoiceState(c,'wrong');pulse(actor.x,actor.y-38,false);music.play('forest-wither');music.play('break');await wait(490);c.state='idle';tideGoal=Math.max(0,tideGoal-.07);busy=false;modeSet('choose');renderHud();void hear()
}
async function succeed(r,c,onPad){
 setChoiceState(c,'right');pulse(actor.x,actor.y-43,true);music.play('forest-orb');tideGoal=Math.min(1,(row%COUNT+1)/COUNT);
 modeSet('correct');const token=serial;
 const slots=$('#slots');slots.replaceChildren(...decompose(r.word,r.f).map((v,i)=>Object.assign(document.createElement('span'),{textContent:v,className:v===GLYPHS[r.f]?'collected':''})));$('#clue').hidden=r.stage!==4;
 await Promise.all([say([wordClip(r.word)]),wait(360)]);if(token!==serial)return;
 const oldChapter=chapter,next=row+1;clear();row=next;part=0;save();
 music.setForestGrowth(Math.round(row/TOTAL*13));
 if(row<TOTAL&&chapterOf(row)!==oldChapter&&!preview){modeSet('crossing');music.play('ascent');await walkTo(shore(row).x);chapter=chapterOf(row);themeBlend=1;spawn('petal',actor.x,actor.y-55,CHAPTERS[chapter].color,24)}
 await beginRound()
}
const introScenes=[['Beyond the sea, the old islands lie sleeping beneath the waves.','바다 너머 오래된 섬들이 파도 아래 잠들어 있어요.',0,340],['Listen for their hidden sounds,','숨겨진 소리를 잘 들어요.',chapterStart(1)+370,chapterStart(1)-20],['and bring the Lost Isles back to the light.','잃어버린 섬들을 빛으로 되돌려 주세요.',null,null]];
const outroScenes=[['You have called the islands home.','섬들이 다시 돌아왔어요.',chapterStart(4),chapterStart(4)+270],['The tide is calm, and the sea remembers your magic.','잔잔한 바다가 너의 마법을 기억해요.',ISLES[13].a+360,ISLES[13].a+30],['Well done, Bunny Fox!','잘했어, 바니 폭스!',null,null]];
async function story(outro=false){
 const seq=outro?outroScenes:introScenes,clip=narration[outro?'outro':'intro'];busy=true;modeSet('story');$('#story').hidden=false;let skipped=false;
 storySkip=()=>{skipped=true;silence()};$('#skip').onclick=storySkip;
 const speech=clip?say([clip]):Promise.resolve(false);
 for(let i=0;i<seq.length&&!skipped;i++){const [en,ko,a,b]=seq[i];$('#story-fade').style.opacity='1';await wait(500);if(skipped)break;$('#story-en').textContent=en;$('#story-ko').textContent=ko;/* Alternate establishing and reverse views, then hold the actual landing point. */ const end=b===null?targetCam():clamp(b-(W-760)/2,-50,Math.max(0,worldEnd+60-W));camera=a===null||reduced?end:clamp(a-(W-760)/2,-50,Math.max(0,worldEnd+60-W));storyMotion={from:camera,to:end,start:performance.now(),duration:reduced?1:2700};$('#story-fade').style.opacity='0';
  const until=performance.now()+ (reduced?550:i===0?3100:2900);while(!skipped&&performance.now()<until)await wait(150)
 }
 if(!skipped)await speech;storyMotion=null;storySkip=null;$('#story').hidden=true;$('#story-fade').style.opacity='0';camera=targetCam()
}
async function finish(){
 busy=true;clear();ending=true;row=Math.min(row,TOTAL);part=0;renderHud();save();
 if(!preview&&row===TOTAL){
  modeSet('awakening');await walkTo(ISLES[14].a+195);garden=true;rise=1;music.play('forest-complete');spawn('petal',actor.x,actor.y-65,'#f8d0cf',40);await wait(600);await story(true);reposition(ISLES[14].a+195);spawn('petal',actor.x,actor.y-55,'#f8c4c8',34)
 }
 modeSet('finish');if(phonicsAccount()?.preview&&row===TOTAL&&!preview)mergeServerRealm('lost-isles',{done:true,stages:[1,2,3,4,5],stars:rating(correct,wrong)},phonicsAccount().id);const shownStars=schoolRun?(rewards.receipt?.status==='complete'?rewards.receipt.stars:0):rating(correct,wrong);$('#stars').innerHTML=Array.from({length:5},(_,i)=>starSvg(i<shownStars)).join('');$('#stars').setAttribute('aria-label',shownStars+' of 5 stars');$('#finish').hidden=false;$('#explore').hidden=!(row===TOTAL&&!preview);showReceipt();if(schoolRun)void rewards.flush().then(showReceipt).catch(()=>showReceipt(null))
}
function enterGarden(){
 garden=true;ending=true;busy=false;chapter=4;modeSet('garden');$('#finish').hidden=true;$('#garden-exit').hidden=false;reposition(ISLES[14].a+125);
 const box=$('#garden-touches');box.replaceChildren();for(let i=0;i<9;i++){
  const x=ISLES[14].a+60+i*65,b=document.createElement('button');b.dataset.x=x;b.setAttribute('aria-label','Explore magical flower '+(i+1));b.style.width=b.style.height=Math.max(48,72*S)+'px';b.onclick=async()=>{if(mode!=='garden'||busy)return;await walkTo(x);if(mode!=='garden')return;music.play('collect',i);spawn('petal',x,ground(x)-35,['#f3c2cc','#f4da99','#b2ffe2'][i%3],22);wave(x,water+12,'#edffda')};box.append(b)
 }
}
$('#explore').onclick=enterGarden;$('#back-to-finish').onclick=()=>{cancelWalk();busy=true;$('#garden-touches').replaceChildren();$('#garden-exit').hidden=true;modeSet('finish');$('#finish').hidden=false};
async function restart(){if(starting)return;starting=true;try{if(schoolRun)await rewards.start(true);try{localStorage.removeItem(saveKey)}catch{}location.reload()}catch(e){starting=false;$('#reward-status').textContent=e.message||'Could not restart. Try again.'}}
$('#again').onclick=restart;$('#restart').onclick=restart;$('#restart').hidden=row===startRow;
$('#start').textContent=q.get('explore')==='1'&&row===TOTAL?'Explore · 탐험':row>startRow&&row<TOTAL?'Continue · 계속':'Play · 시작';
$('#start').onclick=async()=>{if(starting)return;starting=true;music.unlock();const launch=$('#start');launch.disabled=true;try{
 if(schoolRun){launch.textContent='Loading · 불러오는 중';const receipt=await rewards.start();if(!receipt||!validRun(receipt.course))throw Error('Could not load the verified journey.');run=receipt.course;row=receipt.row;resumePart=receipt.part||0;correct=receipt.correct;wrong=receipt.wrong;chapter=chapterOf(row);part=resumePart;reposition(shore(row).x);save()}
 }catch(e){launch.textContent='Try again · 다시 시도';launch.disabled=false;starting=false;if(e.rewardPending)$('#restart').hidden=false;console.warn('Phonics progress',e.message);return}
 music.startForest(Math.round(row/TOTAL*13),'isles');setSound(!music.muted);$('#cover').hidden=true;starting=false;if(q.get('explore')==='1'&&!preview&&(row===TOTAL||phonicsAccount()?.preview)){row=TOTAL;enterGarden();return}if(!preview&&row===0&&q.get('story')!=='0'){await story(false);reposition(shore(0).x-75);await walkTo(shore(0).x)}await beginRound()};
window.addEventListener('pagehide',()=>{cancelWalk();silence();music.stop();runner.close();rewards.close()});

export const lessonTargets=()=>Object.entries(EXAMPLES).map(([family,word])=>comboCard(GLYPHS[family],soundClip(family),word,wordClip(word)));


