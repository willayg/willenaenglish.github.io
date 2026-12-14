/* Level 12B standalone playtest. Canonical question, HUD, opening, conversation,
 audio and results owners; no campaign writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),U=window.ExamTrapUI,C=window.ExamTrapCore,H=window.ExamTrapHUD,canvas=$('world'),ctx=canvas.getContext('2d'),returnHref='../school-map/';
const Q=[
['Where ___ Jimin be?','could','is able','can to'],
['___ you hear that sound?','Can','Are','Do can'],
['Jihoon cannot ___ his friend.','find','finds','to find'],
['He was able ___ open the lab door.','to','for','at'],
['Can you ___ the message?','read','reads','to read'],
['She could ___ the piano when she was six.','play','played','to play'],
['We ___ able to see the books.','are','can','is'],
['Jihoon can ___ over the mat.','jump','jumps','to jump'],
['Could he ___ in the cafeteria?','be','is','to be'],
['The teacher was ___ to help him.','able','can','could'],
['He could not ___ behind the boxes.','see','sees','to see'],
['Can you ___ me now?','hear','hears','to hear'],
['Both boys ___ leave together.','can','cans','can to'],
['They are able ___ use the east stairs.','to','at','for'],
['They could ___ through the broken door.','walk','walked','to walk'],
['Will they be able to ___ home?','get','got','getting']
];
const lines={0:[{id:'school12b-0-01',speaker:'jihoon',text:'나 화장실 좀 갔다 올게.'},{id:'school12b-0-02',speaker:'jimin',text:'응.'}],1:[{id:'school12b-1-01',speaker:'jihoon',text:'지민아? 어디 갔어?'}],2:[{id:'school12b-2-01',speaker:'jihoon',text:'지민아!'}],3:[{id:'school12b-3-01',speaker:'jihoon',text:'지민아, 여기 있어?'}],4:[{id:'school12b-4-01',speaker:'jihoon',text:'지민아!'}],5:[{id:'school12b-5-01',speaker:'jihoon',text:'여기도 없네.'}],6:[{id:'school12b-6-01',speaker:'jihoon',text:'지민아!'}],7:[{id:'school12b-7-01',speaker:'jihoon',text:'야, 지민아!'}],8:[{id:'school12b-8-01',speaker:'jihoon',text:'지민아?'}],9:[{id:'school12b-9-01',speaker:'jihoon',text:'지민아!'}],10:[{id:'school12b-10-01',speaker:'jihoon',text:'도대체 어디 간 거야?'}],11:[{id:'school12b-11-01',speaker:'jihoon',text:'지민아!'}]};
const roomDialogue={"music":[{"id":"school12b-music-01","speaker":"jihoon","text":"선생님, 지민이 못 보셨어요?"},{"id":"school12b-music-02","speaker":"teacher","text":"아, 진짜! 밖이 왜 이렇게 시끄러워? 지민이 못 봤어! 나가면서 문 좀 닫아!"},{"id":"school12b-music-03","speaker":"jihoon","text":"네! 죄송합니다. 가겠습니다!"}],"office":[{"id":"school12b-office-01","speaker":"jihoon","text":"선생님, 혹시 지민이 여기 왔어요?"},{"id":"school12b-office-02","speaker":"teacher","text":"아니. 복도에서 뛰지 마."},{"id":"school12b-office-03","speaker":"jihoon","text":"네, 알겠습니다."}]};
const reunion=[{id:'school12b-reunion-01',speaker:'jihoon',text:'야, 너 어디 있었어?'},{id:'school12b-reunion-02',speaker:'jimin',text:'똥 싸고 있었지.'},{id:'school12b-reunion-03',speaker:'jihoon',text:'지금까지?'},{id:'school12b-reunion-04',speaker:'jimin',text:'시험 시작할 때부터 똥 마려워 죽는 줄 알았어.'},{id:'school12b-reunion-05',speaker:'jihoon',text:'근데 왜 2층 화장실 안 갔어?'},{id:'school12b-reunion-06',speaker:'jimin',text:'2층은 비데 없잖아. 3층은 있어.'},{id:'school12b-reunion-07',speaker:'jihoon',text:'아. 그래도 말을 하고 가지.'},{id:'school12b-reunion-08',speaker:'jimin',text:'말했잖아.'},{id:'school12b-reunion-09',speaker:'jihoon',text:'안 했는데?'},{id:'school12b-reunion-10',speaker:'jimin',text:'했는데?'},{id:'school12b-reunion-11',speaker:'jihoon',text:'안 했어.'},{id:'school12b-reunion-12',speaker:'jimin',text:'했어.',blast:true}];
const life=window.ExamTrapLives.create();
const clock=C.createMissionClock();
let model,ready=false,mode='menu',stage=0,phase=0,motion=null,gate=false,opening=null,conversation=null,event=null,releaseSkip=()=>{},soundOn=window.ExamTrapAudio.soundEnabled(),serial=0,cam=null,last=0,finishMs=0,transition=null;
const audio=window.ExamTrapVoice.createTimeline({level:'school-escape-boys',ambience:[],effectLevel:'school-escape',getEnabled:()=>soundOn,preloadVoices:true,defaultMusic:'chapter1-quiet-piano'});
H.mount({layout:'subway',subtitle:'중학교 · 지민을 찾아서',returnHref,onReturn:()=>audio.stop(true)});U.mount();C.mountFinish({reward:false,returnHref,replay:true});H.fullscreen();H.sound(soundOn);
const voiceEnabled=()=>soundOn&&window.ExamTrapVoice.voicesEnabled();
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;let lineSince=0,lastEvent=null;
const battle=window.ExamTrapVoice.createSchoolBattleCues();let firedHits=new Set(),firedInteractions=new Set(),lastScene=null;
function audioFrame(now=performance.now(),effect=null){const active=mode==='play'&&stage>0&&stage<15;const cues=effect?[effect]:[];cues.push(...battle(now,active&&soundOn&&!document.hidden,!!event||audio.active()));audio.tick({playing:soundOn&&!document.hidden&&mode!=='menu'&&mode!=='finish',ambience:null,music:active&&!(stage===11&&phase>=1)&&!(stage===5&&model?.sceneKey(stage,phase)==='room5')?'school12-action-score':mode==='intro'||mode==='play'&&stage===0?'chapter1-quiet-piano':null,musicGain:gate?.32:.55,voice:voiceEnabled()?event?.id||null:null,beat:now/1000,effect:cues})}
function sound(name){audioFrame(performance.now(),{id:'boys-'+(++serial),name})}
let lastView=null;
function hud(now=performance.now()){H.update({stage:Math.min(stage+1,Q.length),total:Q.length,...life.hud(),compact:true});H.timer(C.timerText(C.adjustedTime(clock.elapsed(),life.mistakes)))}
function talk(events,done){if(!events?.length){done();return}gate=false;$('quiz').hidden=true;conversation=window.ExamTrapReviewConversation({clock:mode==='play'?clock:null,eventAt:i=>events[i],count:events.length,onLine:e=>{event=e;$('line').textContent=e?.text||'';if(e?.blast)sound('exam-heavy-blast')},onDone:()=>{conversation=null;event=null;releaseSkip();releaseSkip=()=>{};$('line').textContent='';done()},cueState:audio.cueState,replayCue:audio.replayCue,voiceEnabled});releaseSkip=U.claimSkip(()=>conversation?.skip(),{label:'Skip conversation'});conversation.start()}
function question(){if(mode!=='play')return;const [prompt,correct,...wrong]=Q[stage];$('quiz').hidden=false;gate=true;U.renderQuestion(prompt,C.shuffle([correct,...wrong]),(button,value)=>answer(button,value===correct));hud()}
function show(){phase=0;firedHits.clear();firedInteractions.clear();gate=false;talk(lines[stage],question)}
function answer(button,ok){if(!gate||motion||mode!=='play')return;gate=false;C.answerState($('answers'),button,ok,audio);if(!ok){const threat=model.failureThreat(stage,phase,lastView);motion=life.fail(threat);hud();$('feedback').textContent=life.feedback();event=null;$('line').textContent='';return}$('quiz').hidden=true;$('feedback').textContent='';motion={at:performance.now(),duration:reducedMotion?model.duration(stage,false):model.playDuration(stage),wrong:false,hit:false,blast:false}}
function begin(){if(!ready||mode!=='menu')return;audio.prepare().catch(console.warn);mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;cam=null;opening=U.createOpening('school12b',()=>{opening=null;mode='play';$('app').dataset.view='play';clock.start();show()})}
function end(now){mode='ending';finishMs=clock.stop();stage=15;phase=1;talk([{id:'school12b-ending-01',speaker:'jimin',text:'나 분명히 말했어.'},{id:'school12b-ending-02',speaker:'jihoon',text:'안 했다니까.'}],()=>{mode='finish';audio.stop(true);window.ExamTrapCentral.finish(campaignAuth,'school12b');C.finishMission({level:'school12b',rawMs:finishMs,questions:Q.length,...life.stats()})})}
function nextRoom(now){const cut=stage===14; if(cut){transition={at:now,swapped:false};gate=false;return}stage++;show()}
function transitionFrame(now){if(!transition)return 0;const elapsed=now-transition.at;if(elapsed>=240&&!transition.swapped){transition.swapped=true;stage++;phase=0;cam=null;}if(elapsed>=480){transition=null;show();return 0}return elapsed<240?elapsed/240:1-(elapsed-240)/240}
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('sound').onclick=()=>{soundOn=window.ExamTrapAudio.setSoundEnabled(!soundOn);H.sound(soundOn);if(soundOn){audio.prepare().catch(console.warn);audio.feedback('select')}else audio.stop()};$('start').disabled=true;let campaignAuth=null;const campaignReady=window.ExamTrapCentral.installSchool('school12b');
document.addEventListener('keydown',e=>{if(gate&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop()});window.addEventListener('pagehide',()=>audio.stop(true));
function loop(now){try{if(mode==='finish')return;const dt=Math.min(.08,(now-last)/1000||0);last=now;const box=canvas.parentElement,w=Math.min(1200,Math.max(1,Math.round(box.clientWidth*1.25))),h=Math.min(900,Math.max(1,Math.round(box.clientHeight*1.25)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;cam=null}
if(motion&&!motion.wrong&&!motion.paused){phase=reducedMotion?Math.min(1,(now-motion.at)/motion.duration):model.playPhase(stage,now-motion.at);for(const point of model.interactionPoints(stage)){if(phase>=point.at&&!firedInteractions.has(point.kind)){firedInteractions.add(point.kind);phase=point.at;const running=motion;running.paused=true;talk(roomDialogue[point.kind],()=>{if(motion!==running)return;running.at=performance.now()-(reducedMotion?running.duration*point.at:model.playTime(stage,point.at));running.paused=false});break}}}
if(mode==='play'&&motion&&!motion.wrong&&stage===12){const cross=model.crossPhase(stage,phase),who=cross===null?null:window.ExamTrapSchoolCrossover(cross).greeting;event=who?{id:who==='yerin'?'school12a-hello':'school12a-reply',speaker:who,text:who==='yerin'?'안녕.':'어, 예린아… 안녕!'}:null;$('line').textContent=event?.text||''}if(mode==='play'&&motion&&!motion.wrong&&stage===0&&!motion.blast&&phase>=.65){motion.blast=true;sound('exam-heavy-blast')}
const opacity=transitionFrame(now),intro=opening?.frame(now),bounds=model.roomBounds(stage,phase),scene=model.sceneKey(stage,phase);if(scene!==lastScene){cam=null;lastScene=scene;}
if(event?.id!==lastEvent){lastEvent=event?.id;lineSince=now}
const shot=model.cameraShot(stage,phase,{dialogue:event,moving:!!motion&&!motion.wrong&&!motion.paused,lineAge:Math.max(0,(now-lineSince)/1000),reduced:reducedMotion});
// Height-based framing rather than the old width-dominated zoom, so close-ups
// actually occur on landscape phones. Retain a minimum horizontal safety area.
const minZoom=Math.max(w/bounds.w,h/bounds.h);
const desired=Math.max(minZoom,Math.min(h/shot.height,w/(shot.span+180))*(intro?.s===undefined?1:.86+.14*intro.s));
const zoomK=1-Math.exp(-dt*(shot.kind==='calm'?2.6:shot.kind==='stunt'?12:shot.kind==='conversation'?5:7.5)),panK=1-Math.exp(-dt*(shot.kind==='calm'?5:shot.kind==='stunt'?16:shot.kind==='conversation'?7:11));
const zoom=cam&&!intro?Math.max(minZoom,cam.zoom+(desired-cam.zoom)*zoomK):desired,vw=w/zoom,vh=h/zoom;
const targetX=shot.x+(intro?U.introPan(0,intro.s,-65):0),targetY=shot.y+(0.5-shot.foot)*vh;
if(!cam||intro)cam={cx:targetX,cy:targetY,zoom};else{cam.cx+=(targetX-cam.cx)*panK;cam.cy+=(targetY-cam.cy)*panK;cam.zoom=zoom}
// Keep Jihoon in the shot even on very narrow viewports or after a sharp turn.
const actor=model.liftCamera(stage,phase),safe=Math.min(64,vw*.19);
if(shot.kind!=='conversation'){cam.cx=Math.max(actor.x-vw/2+safe,Math.min(actor.x+vw/2-safe,cam.cx))}
cam.x=Math.max(bounds.x,Math.min(bounds.x+bounds.w-vw,cam.cx-vw/2));cam.y=Math.max(bounds.y,Math.min(bounds.y+bounds.h-vh,cam.cy-vh/2));
lastView={x:cam.x,y:cam.y,w:vw,h:vh};
 const failure=life.frame(motion,now);
 if(failure){if(failure.threat&&failure.progress>=.12&&!motion.attackCue){motion.attackCue=true;sound('escape-alien-lunge')}if(failure.progress>=.46&&!motion.hitCue){motion.hitCue=true;sound('heavy-land')}}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(model.render({failure,width:w,height:h,scale:zoom,x:cam.x,y:cam.y,stage,phase,animate:!!motion&&!motion.wrong&&!motion.paused,clock:now/1000,actor:true,dialogue:event}),0,0);if(life.fade(failure)>0){ctx.fillStyle='rgba(0,0,0,'+life.fade(failure)+')';ctx.fillRect(0,0,w,h)}if(opacity>0){ctx.fillStyle='rgba(0,0,0,'+opacity+')';ctx.fillRect(0,0,w,h)}
if(mode!=='menu')audioFrame(now);conversation?.tick(now,!document.hidden);if(mode==='intro'&&intro?.t>=1)opening?.finish();
if(mode==='play'){hud(now);if(motion&&!motion.wrong){for(const [i,[at,name]] of model.cuePoints(stage).entries())if(phase>=at&&!firedHits.has(i)){firedHits.add(i);sound(name)}}if(motion&&!motion.paused&&now-motion.at>=motion.duration){const wrong=motion.wrong;motion=null;event=null;$('line').textContent='';if(wrong){if(life.resolve()==='restart'){audio.resetVoice();stage=0;phase=0;cam=null;lastView=null;transition=null;lastScene=null;show();}else{C.retry($('answers'));$('feedback').textContent='';gate=true}}else if(stage===Q.length-1)end(now);else if(stage===11)talk(reunion,()=>nextRoom(performance.now()));else nextRoom(now)}}requestAnimationFrame(loop)}catch(e){console.error(e);$('load').textContent='Render failed: '+e.message;window.ExamTrapLoading?.fail(e.message);audio.stop(true)}}
(async()=>{try{const action=await window.createSubwayLab(),review=await window.createReviewWalkLab('y5',action),boys=await window.createReviewWalkLab('j5',action),chars=await window.createSchoolEscapeCharacters(review,action,boys);model=window.createBoysEscapeModel(chars,review,action);campaignAuth=await campaignReady;if(!campaignAuth.allowed)return;ready=true;$('start').disabled=false;$('load').textContent='Ready · shared school hub, room searches and combat';hud();if(campaignAuth.standalone)window.ExamTrapLoading?.close();requestAnimationFrame(loop)}catch(e){console.error(e);$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail(e.message)}})();
})();