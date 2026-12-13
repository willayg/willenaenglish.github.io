/* Level 12B standalone playtest. Canonical question, HUD, opening, conversation,
 audio and results owners; no campaign writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),U=window.ExamTrapUI,C=window.ExamTrapCore,H=window.ExamTrapHUD,canvas=$('world'),ctx=canvas.getContext('2d'),returnHref='../school-map/';
const Q=[
['Jihoon ___ run very fast.','can','cans','can to'],
['___ you hear that noise?','Can','Are','Do can'],
['Jimin cannot ___ here.','stay','stays','to stay'],
['She could ___ the stairs quickly.','climb','climbed','to climb'],
['We ___ able to see the playground.','are','can','is'],
['He was able ___ open the window.','to','for','at'],
['___ you climb down this wall?','Can','Are','Does'],
['They could not ___ the door.','open','opened','to open'],
['Both boys ___ run across the field.','can','cans','can to'],
['I will be able ___ help you.','to','for','at'],
['Jimin ___ able to jump over it yesterday.','was','were','can'],
['Can he ___ the alien?','avoid','avoids','to avoid'],
['We may be able to ___ a way out.','find','found','finding'],
['Could you ___ this machine?','start','started','to start'],
['They ___ able to escape now.','are','is','can'],
['Will we be able to ___ our answer sheets?','get','got','getting']
];
const lines={0:[{speaker:'jihoon',text:'나 화장실 좀 갔다 올게.'},{speaker:'jimin',text:'응.'}],2:[{speaker:'jihoon',text:'지민아?' }],3:[{speaker:'jihoon',text:'야, 어디 갔었어?'},{speaker:'jimin',text:'똥 싸고 왔어.'},{speaker:'jihoon',text:'지금?'},{speaker:'jimin',text:'시험 볼 때부터 참았어.'},{speaker:'jihoon',text:'아.'},{speaker:'jimin',text:'가자.',blast:true}],5:[{speaker:'jihoon',text:'계단 막혔어.'},{speaker:'jimin',text:'창문으로 나가면 되겠다.'},{speaker:'jihoon',text:'응.'}],7:[{speaker:'jimin',text:'뛰자.'}],12:[{speaker:'jimin',text:'이거 운전할 줄 알아?'},{speaker:'jihoon',text:'아니.'},{speaker:'jimin',text:'나도.'}]};
let model,ready=false,mode='menu',stage=0,phase=0,motion=null,gate=false,errors=0,start=0,opening=null,conversation=null,event=null,releaseSkip=()=>{},soundOn=true,serial=0,cam=null,last=0,finishMs=0;
const audio=window.ExamTrapVoice.createTimeline({level:'school-escape-boys',ambience:['school-invasion'],getEnabled:()=>soundOn,preloadVoices:false});
H.mount({layout:'subway',subtitle:'중학교 · 학교 탈출',returnHref,onReturn:()=>audio.stop(true)});U.mount();C.mountFinish({reward:false,returnHref,replay:true});H.fullscreen();
function sound(name){audio.tick({playing:soundOn,ambience:'school-invasion',effect:{id:'boys-'+(++serial),name},beat:performance.now()/1000})}
function hud(now=performance.now()){H.update({stage:Math.min(stage+1,Q.length),total:Q.length,compact:true});H.timer(C.timerText(mode==='ending'?C.adjustedTime(finishMs,errors):start?C.adjustedTime(now-start,errors):0))}
function talk(events,done){if(!events?.length){done();return}gate=false;$('quiz').hidden=true;conversation=window.ExamTrapReviewConversation({eventAt:i=>events[i],count:events.length,onLine:e=>{event=e;$('line').textContent=e?.text||'';if(e?.blast)sound('exam-heavy-blast')},onDone:()=>{conversation=null;event=null;releaseSkip();releaseSkip=()=>{};$('line').textContent='';done()},voiceEnabled:()=>false});releaseSkip=U.claimSkip(()=>conversation?.skip(),{label:'Skip conversation'});conversation.start()}
function question(){if(mode!=='play')return;const [prompt,correct,...wrong]=Q[stage];$('quiz').hidden=false;gate=true;U.renderQuestion(prompt,C.shuffle([correct,...wrong]),(button,value)=>answer(button,value===correct));hud()}
function show(){phase=0;gate=false;talk(lines[stage],question)}
function answer(button,ok){if(!gate||motion||mode!=='play')return;gate=false;C.answerState($('answers'),button,ok);sound(ok?'correct':'wrong');if(!ok){errors++;$('feedback').textContent='Try again.';motion={at:performance.now(),duration:650,wrong:true};return}$('quiz').hidden=true;$('feedback').textContent='';motion={at:performance.now(),duration:model.duration(stage,false),wrong:false,hit:false,blast:false}}
function begin(){if(!ready||mode!=='menu')return;audio.prepare().catch(console.warn);mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;cam=null;opening=U.createOpening('school12b',()=>{opening=null;mode='play';$('app').dataset.view='play';start=performance.now();show()})}
function end(now){mode='ending';finishMs=now-start;stage=15;phase=1;talk([{speaker:'jimin',text:'야, 너 시험 잘 봤어?'},{speaker:'jihoon',text:'백 점인 것 같은데.'},{speaker:'jimin',text:'나도.'},{speaker:'jihoon',text:'우리 OMR 카드 학교에 있잖아.'},{speaker:'jimin',text:'아.'}],()=>{mode='finish';audio.stop(true);C.finishMission({level:'school12b',rawMs:finishMs,questions:Q.length,mistakes:errors,restarts:0})})}
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('sound').onclick=()=>{soundOn=!soundOn;H.sound(soundOn);if(soundOn)audio.prepare().catch(console.warn);else audio.stop()};window.ExamTrapStory.installLaunch({returnHref,manual:true});
document.addEventListener('keydown',e=>{if(gate&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop()});window.addEventListener('pagehide',()=>audio.stop(true));
function loop(now){try{if(mode==='finish')return;const dt=Math.min(.08,(now-last)/1000||0);last=now;const box=canvas.parentElement,w=Math.min(1200,Math.max(1,Math.round(box.clientWidth*1.25))),h=Math.min(900,Math.max(1,Math.round(box.clientHeight*1.25)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;cam=null}
if(motion&&!motion.wrong)phase=Math.min(1,(now-motion.at)/motion.duration);
if(mode==='play'&&motion&&!motion.wrong&&stage===3){const who=window.ExamTrapSchoolCrossover(phase).greeting;event=who?{speaker:who,text:who==='yerin'?'안녕.':'응.'}:null;$('line').textContent=event?.text||''}if(mode==='play'&&motion&&!motion.wrong&&stage===1&&!motion.blast&&phase>=.20){motion.blast=true;sound('exam-heavy-blast')}
const intro=opening?.frame(now),p=model.liftCamera(stage,phase),fight=stage>=9&&stage<=11&&phase>.32&&phase<.73,inside=stage<5||stage===5&&phase<.42;
const zoom=Math.max(inside?Math.max(w/1800,h/1456):0,Math.min(h/420,w/600)*(fight?1.2:1)*(intro?.s===undefined?1:.75+.25*intro.s)),vw=w/zoom,vh=h/zoom;
let x=p.x-vw*.48+(intro?U.introPan(0,intro.s,-90):0),y=p.y-vh*.76;const k=1-Math.exp(-dt*18);if(!cam||intro)cam={x,y,zoom};else{cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.zoom=zoom}if(inside){cam.x=Math.max(0,Math.min(1800-vw,cam.x));cam.y=Math.max(-1420,Math.min(36-vh,cam.y))}
ctx.imageSmoothingEnabled=false;ctx.drawImage(model.render({width:w,height:h,scale:zoom,x:cam.x,y:cam.y,stage,phase,animate:!!motion&&!motion.wrong,clock:now/1000,actor:true,dialogue:event}),0,0);
if(mode!=='menu')audio.tick({playing:soundOn&&!document.hidden,ambience:'school-invasion',beat:now/1000});conversation?.tick(now,!document.hidden);if(mode==='intro'&&intro?.t>=1)opening?.finish();
if(mode==='play'){hud(now);if(motion&&!motion.wrong&&!motion.hit&&phase>=.55&&[5,8,9,10,11].includes(stage)){motion.hit=true;sound(stage===5?'escape-glass-break':stage===8?'escape-alien-gallop':'escape-alien-hit')}if(motion&&now-motion.at>=motion.duration){const wrong=motion.wrong;motion=null;event=null;$('line').textContent='';if(wrong){C.retry($('answers'));$('feedback').textContent='';gate=true}else if(stage===Q.length-1)end(now);else{stage++;show()}}}requestAnimationFrame(loop)}catch(e){console.error(e);$('load').textContent='Render failed: '+e.message;window.ExamTrapLoading?.fail(e.message);audio.stop(true)}}
(async()=>{try{const action=await window.createSubwayLab(),review=await window.createReviewWalkLab('y5',action),boys=await window.createReviewWalkLab('j5',action),chars=await window.createSchoolEscapeCharacters(review,action,boys);model=window.createBoysEscapeModel(chars,review,action);ready=true;$('start').disabled=false;$('load').textContent='Ready · sixteen escape beats · no progress or rewards saved';hud();window.ExamTrapLoading?.close();requestAnimationFrame(loop)}catch(e){console.error(e);$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail(e.message)}})();
})();