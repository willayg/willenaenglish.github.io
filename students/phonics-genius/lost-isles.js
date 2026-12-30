import {stageRoute} from './phonics-navigation.js?v=nav1';
import {letterCard,wordCard,soundCard,comboCard} from './lesson-catalogue.js?v=1';
import {phonicsAccount,mergeServerRealm} from './phonics-account.js?v=finale2';
import {createPhonicsRewardSession} from './phonics-rewards.js?v=finale2';
import {CHAPTERS,COUNT,TOTAL,STEP,base,chapterOf,newRun,validRun,choicesFor,decompose,maskWord,GLYPHS,EXAMPLES,wordClip,soundClip,narration,firstRow,rating} from './lost-isles-data.js?v=account1';
import {paintWorld,effects,ripple,clueSvg,starSvg} from './lost-isles-art.js?v=finale2';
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
let chapter=chapterOf(row),part=0,mode='cover',busy=true,choices=[],answer='',collected=[],carried=null,selected=null,serial=0,speechSerial=0,guideAt=0,guideTarget=null,lockedPart=0,ending=false,pose='idle',face=1,jumpProgress=null,actor={x:base(row)+85,y:0},camera=base(row),W=760,H=700,S=1,D=1,water=500,tide=0,tideGoal=0,themeBlend=0,particles=[],motion=null,frameTime=0,lastTime=0,storyMotion=null,storySkip=null,garden=false,holdUntil=0,returnHint=false,lessonToken=0;
let rise=1,resumePart=0,starting=false;
const rewards=createPhonicsRewardSession('lost-isles',{onReceipt:receipt=>showReceipt(receipt),onPending:()=>showReceipt(null)});
function sendGrade(value){if(schoolRun)rewards.answer(row,part,value)}
function showReceipt(receipt=rewards.receipt){const scored=schoolRun&&receipt?.status==='complete';globalThis.__phonicsLostFinaleReceipt={started:schoolRun,complete:!!scored,realmDone:!!scored,points:scored?Number(receipt.points)||0:0,stars:scored?Number(receipt.stars)||0:!schoolRun&&row===TOTAL&&!preview?rating(correct,wrong):0};window.dispatchEvent(new CustomEvent('phonics:finale-receipt',{detail:{realm:'lost-isles',pending:schoolRun&&!receipt&&rewards.pending>0}}));const box=$('#reward-status'),retry=$('#reward-retry');if(!box||!retry)return;if(!schoolRun){box.textContent='Practice · no school points';retry.hidden=true;return}if(!receipt||receipt.status!=='complete'){box.textContent=rewards.pending?'Saving Willena rewards…':'';retry.hidden=!rewards.pending;return}const s=receipt.stars||0;box.textContent='+'+receipt.points+' points · '+Math.round(100*receipt.correct/Math.max(1,receipt.correct+receipt.wrong))+'% correct';retry.hidden=true;$('#stars').innerHTML=Array.from({length:5},(_,i)=>starSvg(i<s)).join('');$('#stars').setAttribute('aria-label',s+' of 5 stars');}
$('#reward-retry').onclick=()=>{void rewards.retry().then(showReceipt).catch(()=>showReceipt(null))};
function modeSet(m){mode=m;Object.assign(document.body.dataset,{mode:m,row:String(row),chapter:String(chapter+1),part:String(part),busy:String(busy)})}
function save(){
 try{localStorage.setItem(saveKey,JSON.stringify({run,row,correct,wrong}))}catch{}
 // Canonical achievements come only from the server receipt.
}
function changeStage(n){if(n<1||n>5||n===chapter+1&&!preview)return;const z=new URL(location.href);z.searchParams.set('stage',String(n));z.searchParams.set('stage-nav','1');z.searchParams.set('v','lineart1');stageRoute(z)}
const hud=bindJourneyHud({header:$('#header'),home:$('#home'),listenWrap:$('#listen-wrap'),listen:$('#listen'),chapters:$('#stages'),utilities:$('#utilities'),mute:$('#mute'),fullscreen:$('#fullscreen'),onListen:()=>{if(!busy&&row<TOTAL){music.unlock();void hear()}},onStage:changeStage,theme:'isles'});
bindBunnyMute($('#mute'),music,muted=>{setSound(!muted);if(!muted&&!busy)void hear()});setSound(!music.muted);
const HEAD='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2m-2 5h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zm-12 0H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></svg>';
$('#teach-play').innerHTML=HEAD;
function resize(){const width=innerWidth,height=innerHeight;let oldWater=water;S=Math.min(width/760,height/640);W=width/S;H=height/S;D=Math.min(devicePixelRatio||1,2);canvas.width=fx.width=Math.round(width*D);canvas.height=fx.height=Math.round(height*D);water=H*(H>900?.62:.70);const delta=water-oldWater;if(Number.isFinite(actor.y))actor.y+=delta;camera=targetCam(row);if(motion){motion.from.y+=delta;motion.to.y+=delta}if(mode==='cover')actor=shore(row);positionButtons()}
window.addEventListener('resize',resize);function targetCam(n){return base(n)-(W-760)/2}
function shore(n){return{x:base(n)+85,y:water-94}}
function rootPos(){return mode==='garden'?{x:base(TOTAL)+220,y:water-104}:shore(row)}
resize();actor=shore(row);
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
 const r=current();const i=c.i,b=base(row),stage=r?.stage??chapter;let x,y,scale=1,alpha=1;
 if(stage===2){
  // Three water lanes with distinct flow rates, physical depth, and continuous
  // looping beyond the island's edges; current selection freezes at tap.
  const lane=c.lane;const travel=((t-c.born)*(.032+lane*.004)+c.offset)%980;
  x=b-100+travel;y=water-123+lane*58;
  scale=[.75,.88,1.02][lane];alpha=clamp(Math.min((x-(b+100))/90,(b+790-x)/90),0,1);
 }else{
  const n=choices.length;
  x=b+235+i*(n===4?151:206);
  y=water-(stage===1?[110,184,132,207][i]:stage===3?[120,151,126][i]:[114,192,138][i]);
  scale=stage===1?.88:stage===3?.89:1;
 }
 if(c.fixed){x=c.fixed.x;y=c.fixed.y;scale=c.fixed.scale;alpha=1}
 const born=clamp((t-c.born)/420,0,1);
 if(stage!==2){const u=smooth(born);y+=22*(1-u);alpha*=u;scale*=.78+.22*u}
 if(c.state==='sink'){const v=clamp((t-c.changed)/560,0,1);y+=70*smooth(v);alpha*=1-v;scale*=1-v*.15}
 return {x,y,scale,alpha}
}
function positionButtons(){const t=frameTime||performance.now();for(const c of choices){const p=choicePose(c,t),el=c.el;if(!el)continue;const w=Math.max(48,150*S*p.scale),h=Math.max(48,(chapter===2?65:90)*S*p.scale);el.style.left=(p.x-camera)*S+'px';el.style.top=(p.y-(chapter===2?14:17))*S+'px';el.style.width=w+'px';el.style.height=h+'px';el.disabled=busy||p.alpha<.6||c.state==='sink';el.style.pointerEvents=el.disabled?'none':'auto'}
 const ret=$('#return'),guide=$('#guide');
 if(!ret.hidden){const p=shore(row);ret.style.left=(p.x-camera)*S+'px';ret.style.top=(p.y-37)*S+'px';ret.style.width=Math.max(70,135*S)+'px';ret.style.height=Math.max(66,130*S)+'px';ret.disabled=busy}
 const hint=mode==='carry'&&returnHint?shore(row):guideTarget?choicePose(guideTarget,t):null;
 guide.hidden=!(hint&&t>=guideAt&&!busy&&(mode==='choose'||mode==='carry'));
 if(!guide.hidden){guide.style.left=(hint.x-camera)*S+'px';guide.style.top=(hint.y-34)*S+'px'}
}
function render(t){
 frameTime=t;const dt=Math.min(.06,(t-(lastTime||t))/1000);lastTime=t;tide=lerp(tide,tideGoal,Math.min(1,dt*1.55));themeBlend=lerp(themeBlend,0,Math.min(1,dt*1.5));
 if(motion){const u=clamp((t-motion.start)/motion.duration,0,1),v=smooth(u);actor.x=lerp(motion.from.x,motion.to.x,v);actor.y=lerp(motion.from.y,motion.to.y,v)-(motion.arc||0)*Math.sin(Math.PI*u);camera=lerp(motion.camFrom,motion.camTo,v);jumpProgress=u;if(u>=1){const done=motion.done;motion=null;pose='idle';jumpProgress=null;done()}}
 if(storyMotion){const u=clamp((t-storyMotion.start)/storyMotion.duration,0,1);camera=lerp(storyMotion.from,storyMotion.to,smooth(u))}
 const paintChoices=choices.map(c=>{const p=choicePose(c,t);return {...p,x:p.x-camera,value:c.value,state:c.state,i:c.i}});
 g.setTransform(D*S,0,0,D*S,0,0);g.clearRect(0,0,W,H);
 paintWorld(g,{W,H,camera,water,time:t,row:garden?TOTAL:row,tide,chapter,blend:themeBlend,choices:paintChoices,actor,selected,mode,energy:row%COUNT,garden:garden||ending&&row===TOTAL,rise});
 // sprite and all touch controls use the exact same camera and coordinates.
 const size=clamp(102*S,48,102);fox.style.width=fox.style.height=size+'px';fox.style.left=(actor.x-camera)*S+'px';fox.style.top=actor.y*S+'px';fox.style.setProperty('--facing',face);runner.frame(pose,t/1000,jumpProgress);
 fox.hidden=mode==='story'||(mode==='cover'&&row===TOTAL);
 $('#carried').hidden=!carried;if(carried){$('#carried').textContent=carried;$('#carried').style.left=(actor.x-camera)*S+'px';$('#carried').style.top=(actor.y*S-size*.76)+'px'}
 positionButtons();fg.setTransform(D*S,0,0,D*S,0,0);fg.clearRect(0,0,W,H);particles=particles.filter(p=>t-p.start<p.life);effects(fg,{particles:particles.map(p=>({...p,x:p.x-camera})),time:t,water,actor});requestAnimationFrame(render)
}
requestAnimationFrame(render);
function travel(to,{arc=0,duration=850,cam=targetCam(row),p='run'}={}){
 return new Promise(resolve=>{const t=performance.now();face=to.x>=actor.x?1:-1;pose=p;motion={from:{...actor},to:{...to},start:t,duration:reduced?140:duration,arc,camFrom:camera,camTo:cam,done:resolve}})
}
function flight(c){const p=choicePose(c,performance.now());c.fixed=p;setChoiceState(c,'idle');return travel({x:p.x,y:p.y-(chapter===2?26:42)},{arc:chapter===2?105:105,duration:640,cam:targetCam(row),p:'jump'})}
function clear(){board.replaceChildren();choices=[];guideTarget=null;guideAt=Infinity;returnHint=false;$('#return').hidden=true;$('#guide').hidden=true;carried=null}
function setupChoices(){
 clear();const r=current();if(!r)return;
 const data=choicesFor(r,part);answer=data.answer;let lanes=[0,1,2].sort(()=>Math.random()-.5);
 // Seeded starting spacing puts the three pads at different horizontal
 // positions, and separate lanes guarantee they can never overlap.
 choices=data.values.map((value,i)=>{
  const el=document.createElement('button');el.type='button';el.dataset.value=value;el.setAttribute('aria-label',value);el.textContent=value;
  const c={el,value,i,lane:lanes[i%3],offset:330+(i*203)%500,born:performance.now()+i*32,state:'idle'};el.onclick=()=>void choose(c);board.append(el);return c
 });
 if(row%COUNT===0&&part===0){guideTarget=choices.find(c=>c.value===answer);guideAt=performance.now()+8000}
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
 chapter=chapterOf(row);face=1;part=resumePart;resumePart=0;collected=current()?.stage===3?decompose(current().word,current().f).slice(0,part):[];returnHint=false;serial++;actor=shore(row);camera=targetCam(row);renderHud();tideGoal=(row%COUNT)/COUNT;clear();
 if(chapter===0)await teach();else setupChoices()
}
async function choose(c){
 if(busy||mode!=='choose'||!choices.includes(c))return;
 const r=current(),good=c.value===answer;busy=true;serial++;silence();music.setSpeechActive(false);modeSet('jump');guideTarget=null;$('#guide').hidden=true;
 if(chapter!==3){music.play('jump');await flight(c);music.play('land');if(chapter===2){wave(actor.x,water+7,'#c6f3df');spawn('spark',actor.x,actor.y+20,'#d8f4e6',7)}}
 if(chapter===1){carried=c.value;selected=c;setChoiceState(c,'sink');busy=false;returnHint=row%COUNT===0;guideAt=performance.now()+(row%COUNT===0?600:Infinity);modeSet('carry');$('#return').hidden=false;renderHud();return}
 sendGrade(c.value);
 if(chapter===3){setChoiceState(c,good?'right':'wrong');music.play(good?'collect':'break');pulse(base(row)+420,water-172,good);if(good){correct++;collected.push(c.value);part++;renderHud();await wait(520);if(part<decompose(r.word,r.f).length){setupChoices();return}await succeed(r,c,false);return}wrong++;save();await wait(550);setupChoices();return}
 if(good){correct++;await succeed(r,c,true)}else{wrong++;save();await fail(c)}
}
$('#return').onclick=async()=>{if(busy||mode!=='carry')return;busy=true;serial++;silence();modeSet('returning');const c=selected,r=current(),good=carried===answer;$('#return').hidden=true;$('#guide').hidden=true;music.play('jump');await travel(shore(row),{arc:100,duration:620,p:'jump'});sendGrade(c.value);carried=null;renderHud();
 if(good){correct++;await succeed(r,c,false)}else{wrong++;save();music.play('break');music.play('splash');pulse(actor.x,actor.y-40,false);spawn('spark',actor.x,actor.y+20,'#9ed7de',14);await wait(520);setupChoices()}
};
async function fail(c){
 setChoiceState(c,'wrong');pulse(actor.x,actor.y,false);music.play('forest-wither');music.play('break');await wait(240);setChoiceState(c,'sink');music.play('splash');spawn('spark',actor.x,water+10,'#b6e7e2',15);tideGoal=Math.max(0,tideGoal-.07);await travel(shore(row),{arc:96,duration:610,p:'jump'});setupChoices()
}
async function succeed(r,c,onPad){
 setChoiceState(c,'right');pulse(actor.x,actor.y,true);music.play('forest-orb');tideGoal=Math.min(1,(row%COUNT+1)/COUNT);if(chapter===2)for(const other of choices)if(other!==c)setChoiceState(other,'sink');
 modeSet('correct');const token=serial;
 // Show the completed blend, then finish its full recorded pronunciation.
 // Wait for the audio, not a hardcoded duration, so final consonants survive.
 const slots=$('#slots');slots.replaceChildren(...decompose(r.word,r.f).map((v,i)=>Object.assign(document.createElement('span'),{textContent:v,className:i===decompose(r.word,r.f).indexOf(GLYPHS[r.f])?'collected':''})));$('#clue').hidden=r.stage===4?false:true;
 await Promise.all([say([wordClip(r.word)]),wait(440)]);if(token!==serial)return;
 const oldChapter=chapter;const next=row+1;
 if(chapter===2&&onPad&&c.fixed){modeSet('ride');const start={...c.fixed};const endX=base(row)+795;const rideStart=performance.now();await new Promise(resolve=>{function tick(t){const u=clamp((t-rideStart)/(reduced?180:1200),0,1);c.fixed={...start,x:lerp(start.x,Math.max(start.x,endX),smooth(u)),y:start.y+Math.sin(u*Math.PI*3)*3};actor={x:c.fixed.x,y:c.fixed.y-26};if(u<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});wave(c.fixed.x,water+12,'#d0f7de')}
 clear();modeSet('crossing');music.play(chapter===2?'splash':'jump');const end=shore(next);
 await travel(end,{arc:chapter===2?130:110,duration:chapter===2?1300:920,cam:targetCam(next),p:'jump'});row=next;save();
 // One continuous world, no inter-stage splash. Fade palette with the tide.
 music.setForestGrowth(Math.round(row/TOTAL*13));if(chapterOf(row)!==oldChapter){themeBlend=1;music.play('ascent');spawn('petal',actor.x,actor.y-60,CHAPTERS[Math.min(4,oldChapter+1)].color,18)}
 await beginRound()
}
const introScenes=[['Beyond the sea, the old islands lie sleeping beneath the waves.','바다 너머 오래된 섬들이 파도 아래 잠들어 있어요.',0,160],['Listen for their hidden sounds,','숨겨진 소리를 잘 들어요.',base(6)+70,base(6)+260],['and bring the Lost Isles back to the light.','잃어버린 섬들을 빛으로 되돌려 주세요.',base(18),base(18)+220]];
const outroScenes=[['You have called the islands home.','섬들이 다시 돌아왔어요.',base(24),base(24)+240],['The tide is calm, and the sea remembers your magic.','잔잔한 바다가 너의 마법을 기억해요.',base(TOTAL)-220,base(TOTAL)+40],['Well done, Bunny Fox!','잘했어, 바니 폭스!',base(TOTAL),base(TOTAL)+110]];
async function story(outro=false){
 const seq=outro?outroScenes:introScenes,clip=narration[outro?'outro':'intro'];busy=true;modeSet('story');$('#story').hidden=false;let skipped=false;
 storySkip=()=>{skipped=true;silence()};$('#skip').onclick=storySkip;
 const speech=clip?say([clip]):Promise.resolve(false);
 for(let i=0;i<seq.length&&!skipped;i++){const [en,ko,a,b]=seq[i];$('#story-fade').style.opacity='1';await wait(500);if(skipped)break;$('#story-en').textContent=en;$('#story-ko').textContent=ko;camera=a-(W-760)/2;storyMotion={from:camera,to:b-(W-760)/2,start:performance.now(),duration:3200};$('#story-fade').style.opacity='0';
  const until=performance.now()+ (reduced?550:i===0?3100:2900);while(!skipped&&performance.now()<until)await wait(150)
 }
 if(!skipped)await speech;storyMotion=null;storySkip=null;$('#story').hidden=true;$('#story-fade').style.opacity='0';camera=targetCam(row)
}
async function finish(){
 busy=true;clear();ending=true;row=Math.min(row,TOTAL);renderHud();save();
 if(!preview&&row===TOTAL){garden=true;rise=0;camera=targetCam(TOTAL)+100;modeSet('awakening');const start=performance.now();await new Promise(resolve=>{function tick(t){rise=smooth(clamp((t-start)/(reduced?180:2300),0,1));if(rise<1)requestAnimationFrame(tick);else resolve()}requestAnimationFrame(tick)});music.play('forest-complete');spawn('petal',base(TOTAL)+280,water-160,'#f8d0cf',40);await wait(600);await story(true);camera=targetCam(TOTAL)+100;actor={x:base(TOTAL)+170,y:water-104};spawn('petal',actor.x,actor.y-55,'#f8c4c8',34)}
 modeSet('finish');if(phonicsAccount()?.preview&&row===TOTAL&&!preview)mergeServerRealm('lost-isles',{done:true,stages:[1,2,3,4,5],stars:rating(correct,wrong)},phonicsAccount().id);const shownStars=schoolRun?(rewards.receipt?.status==='complete'?rewards.receipt.stars:0):rating(correct,wrong);$('#stars').innerHTML=Array.from({length:5},(_,i)=>starSvg(i<shownStars)).join('');$('#stars').setAttribute('aria-label',shownStars+' of 5 stars');$('#finish').hidden=false;$('#explore').hidden=!(row===TOTAL&&!preview);showReceipt();if(schoolRun)void rewards.flush().then(showReceipt).catch(()=>showReceipt(null));
}
function enterGarden(){garden=true;ending=true;busy=false;modeSet('garden');$('#finish').hidden=true;$('#garden-exit').hidden=false;camera=targetCam(TOTAL)+100;actor={x:base(TOTAL)+155,y:water-104};const box=$('#garden-touches');box.replaceChildren();for(let i=0;i<5;i++){const x=base(TOTAL)+130+i*75,y=water-142-(i%2)*15,b=document.createElement('button');b.setAttribute('aria-label','Explore magical flower '+(i+1));b.style.left=(x-camera)*S+'px';b.style.top=y*S+'px';b.style.width=b.style.height=Math.max(48,92*S)+'px';b.onclick=()=>{music.play('collect',i);spawn('petal',x,y,['#f3c2cc','#f4da99','#b2ffe2'][i%3],22);wave(x,water+12,'#edffda')};box.append(b)}}
$('#explore').onclick=enterGarden;$('#back-to-finish').onclick=()=>{$('#garden-touches').replaceChildren();$('#garden-exit').hidden=true;modeSet('finish');$('#finish').hidden=false};
async function restart(){if(starting)return;starting=true;try{if(schoolRun)await rewards.start(true);try{localStorage.removeItem(saveKey)}catch{}location.reload()}catch(e){starting=false;$('#reward-status').textContent=e.message||'Could not restart. Try again.'}}
$('#again').onclick=restart;$('#restart').onclick=restart;$('#restart').hidden=row===startRow;
$('#start').textContent=q.get('explore')==='1'&&row===TOTAL?'Explore · 탐험':row>startRow&&row<TOTAL?'Continue · 계속':'Play · 시작';
$('#start').onclick=async()=>{if(starting)return;starting=true;music.unlock();const launch=$('#start');launch.disabled=true;try{
 if(schoolRun){launch.textContent='Loading · 불러오는 중';const receipt=await rewards.start();if(!receipt||!validRun(receipt.course))throw Error('Could not load the verified journey.');run=receipt.course;row=receipt.row;resumePart=receipt.part||0;correct=receipt.correct;wrong=receipt.wrong;chapter=chapterOf(row);actor=shore(row);camera=targetCam(row);save()}
 }catch(e){launch.textContent='Try again · 다시 시도';launch.disabled=false;starting=false;if(e.rewardPending)$('#restart').hidden=false;console.warn('Phonics progress',e.message);return}
 music.startForest(Math.round(row/TOTAL*13),'isles');setSound(!music.muted);$('#cover').hidden=true;starting=false;if(q.get('explore')==='1'&&!preview&&(row===TOTAL||phonicsAccount()?.preview)){row=TOTAL;enterGarden();return}if(!preview&&row===0&&q.get('story')!=='0'){await story(false);actor={x:shore(0).x-100,y:shore(0).y};camera=targetCam(0);await travel(shore(0),{duration:650,p:'run'})}await beginRound()};
window.addEventListener('pagehide',()=>{silence();music.stop();runner.close();rewards.close()});

export const lessonTargets=()=>Object.entries(EXAMPLES).map(([family,word])=>comboCard(GLYPHS[family],soundClip(family),word,wordClip(word)));

