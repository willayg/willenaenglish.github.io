/* Y01–Y12 standalone. Shared school geometry, art, quiz/HUD, conversation,
 audio, opening and result owners. Local content and choreography only.
 Twelve There is / There are questions; no campaign registration or reward writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),U=window.ExamTrapUI,C=window.ExamTrapCore,H=window.ExamTrapHUD,canvas=$('world'),ctx=canvas.getContext('2d'),returnHref='../school-map/';
const Q=[
 ['There ___ a bag on the floor.','is','are','am'],
 ['There ___ two staircases in the school.','are','is','be'],
 ['___ there an exit on the first floor?','Is','Are','Do'],
 ['There ___ any safe exits here.','aren’t','isn’t','not are'],
 ['There ___ some broken glass by the door.','is','are','am'],
 ['___ there any students in the corridor?','Are','Is','Does'],
 ['There ___ a staircase at the other end.','is','are','have'],
 ['There ___ an alien in the science room.','is','are','has'],
 ['There ___ several books on the table.','are','is','has'],
 ['There ___ much time left.','isn’t','aren’t','don’t'],
 ['How many answer sheets ___ there?','are','is','have'],
 ['___ there enough room in the helicopter?','Is','Are','Does']
];
const lines=[
 [{speaker:'subin',text:'예린아, 우리 빨리 집에 가자.'},{speaker:'yerin',text:'응. 일단 여기서 나가자.'}],
 [],[],[{speaker:'subin',text:'어? 문이 왜 저래?'}],
 [{speaker:'yerin',text:'이쪽으로 와! 빨리!'}],
 [],[{speaker:'subin',text:'야, 같이 가!'}],[],[],
 [{speaker:'yerin',text:'옥상으로 가자!'}],[],
 [{speaker:'subin',text:'예린아! 헬리콥터다!'}]
];
H.mount({layout:'subway',subtitle:'중학교 · 학교 탈출',returnHref,onReturn:()=>audio.stop(true)});U.mount();C.mountFinish({reward:false,returnHref,replay:true});H.fullscreen();
const audio=window.ExamTrapVoice.createTimeline({level:'school-escape',ambience:[],getEnabled:()=>soundOn,preloadVoices:true,defaultMusic:'chapter1-quiet-piano'});
const firedHits=new Set();
const life=window.ExamTrapLives.create();
const clock=C.createMissionClock();
let model,mode='menu',stage=0,attempts=0,opening=null,motion=null,phase=0,currentEvent=null,conversation=null,releaseSkip=()=>{},soundOn=window.ExamTrapAudio.soundEnabled(),ready=false,cam=null,last=0,gate=false,finishAt=0,finishMs=0,impact=false,serial=0;
H.sound(soundOn);
let lastView=null;
function hud(now=performance.now()){H.update({stage:Math.min(stage,Q.length),total:Q.length,...life.hud(),compact:true});H.timer(C.timerText(C.adjustedTime(clock.elapsed(),life.mistakes)))}
function ambientBed(){
 return mode==='ending'||(stage===11&&phase>=.46)?'school-rescue-flight':stage===11?'school-rescue-roof':'school-invasion';
}
const voiceIds={"subin|예린아, 우리 빨리 집에 가자.":"school12a-leave-01","yerin|응. 일단 여기서 나가자.":"school12a-leave-02","subin|어? 문이 왜 저래?":"school12a-door","yerin|수빈아, 뒤로!":"school12a-warning","yerin|이쪽으로 와! 빨리!":"school12a-retreat","yerin|안녕.":"school12a-hello","jihoon|어, 예린아… 안녕!":"school12a-reply","subin|야, 같이 가!":"school12a-stairs","yerin|옥상으로 가자!":"school12a-roof","teacher|답이랑 OMR 카드, 다시 다 확인했니?":"school12a-teacher-check","girls|네, 확인했습니다, 선생님!":"school12a-girls-check","subin|예린아! 헬리콥터다!":"school12a-helicopter","subin|예린아! 빨리 타!":"school12a-board","yerin|이제 살았다.":"school12a-ending-01","yerin|잠깐만… 우리 OMR 카드 어디 있어?":"school12a-ending-02","subin|교실에 있잖아.":"school12a-ending-03","subin|잠깐, 학교가 무너지면 우리 답안지도 없어지는 거 아니야?":"school12a-ending-05","yerin|나 이번에 진짜 100점인데…":"school12a-ending-04","teacher|거기 둘! 잠깐만 멈춰 봐!":"school12a-teacher-stop","teacher|시험 문제는 다 풀었니? OMR 카드도 다시 한번 확인했고?":"school12a-teacher-check-v2","teacher|알았어. 잘 가.":"school12a-teacher-dismiss","yerin|네? 선생님?":"school12a-teacher-huh-yerin","subin|네! 다 풀고 확인까지 했습니다!":"school12a-teacher-yes-subin","yerin|네! 가겠습니다!":"school12a-teacher-bye-yerin"};
const voiceEnabled=()=>soundOn&&window.ExamTrapVoice.voicesEnabled();
const voiceId=e=>e?.id||voiceIds[e?.speaker+'|'+e?.text]||null;
let voiceQueue=[],voiceSeen=new Set();
function currentVoice(now){
 if(!voiceEnabled()){voiceQueue=[];return null}
 if(conversation)return voiceId(currentEvent);
 while(voiceQueue.length){
  const item=voiceQueue[0],status=audio.cueState(item.id);
  if(status==='ended'||status==='unavailable'||(status!=='playing'&&now-item.at>5000)){voiceQueue.shift();continue}
  return item.id;
 }
 return null;
}
const schoolBattle=window.ExamTrapVoice.createSchoolBattleCues();let actionStarted=false;
function audioFrame(now=performance.now(),effect=null){
 const cues=effect?[effect]:[];
 if(mode==='play'&&(stage>2||stage===2&&phase>=.78))actionStarted=true;
 cues.push(...schoolBattle(now,mode==='play'&&soundOn&&!document.hidden&&stage<11,!!currentEvent||audio.active()));
 effect=cues;

 audio.tick({playing:soundOn&&!document.hidden&&mode!=='menu'&&mode!=='finish',ambience:null,
  music:mode==='ending'?(endingMusic?'exam-proud':null):mode==='play'&&actionStarted?'school12-action-score':mode==='intro'||mode==='play'?'chapter1-quiet-piano':null,
  voice:currentVoice(now),beat:now/1000,musicGain:mode==='ending'&&!endingMusic?0:mode==='play'?(gate?.32:.55):.35,motor:0,effect});
}
function sound(name){audioFrame(performance.now(),{id:'escape-'+(++serial),name})}
function say(e){
 if(e?.cutMusic)endingMusic=false;
 currentEvent=e;$('line').textContent=e?e.text:'';
 const id=voiceId(e);
 if(id&&!conversation&&voiceEnabled()&&!voiceSeen.has(id)){
  voiceSeen.add(id);
  // Urgent warning overrides the previous question's incidental line.
  if(id==='school12a-warning')voiceQueue=[];
  voiceQueue.push({id,at:performance.now()});
 }
}
function talk(events,done){
 if(!events.length){done();return}
 conversation?.stop();voiceQueue=[];releaseSkip();$('quiz').hidden=true;
 conversation=window.ExamTrapReviewConversation({clock:mode==='play'?clock:null,eventAt:i=>({...events[i],id:voiceId(events[i])}),count:events.length,onLine:say,onDone:()=>{conversation=null;releaseSkip();releaseSkip=()=>{};say(null);done()},cueState:audio.cueState,replayCue:audio.replayCue,voiceEnabled});
 releaseSkip=U.claimSkip(()=>conversation?.skip(),{label:'Skip conversation'});conversation.start()
}
function question(){if(mode!=='play')return;const [prompt,correct,...wrong]=Q[stage];$('quiz').hidden=false;gate=true;U.renderQuestion(prompt,C.shuffle([correct,...wrong]),(button,value)=>answer(button,value===correct));hud()}
function show(){phase=0;impact=false;firedHits.clear();gate=false;say(null);if(stage===0){talk(lines[stage],question);return}if(stage===3){if(lines[stage][0])say(lines[stage][0]);sound('escape-glass-rattle');}question()}
function answer(button,ok){if(mode!=='play'||!gate||motion||conversation)return;gate=false;attempts++;C.answerState($('answers'),button,ok,audio);if(!ok){const threat=model.failureThreat(stage,phase,lastView);motion=life.fail(threat);hud();$('feedback').textContent=life.feedback();say(null);voiceQueue=[];return}
 $('feedback').textContent='';$('quiz').hidden=true;if(stage>3&&lines[stage][0])say(lines[stage][0]);motion={at:performance.now(),duration:model.duration(stage,false),wrong:false}
}
function begin(){if(!ready||mode!=='menu')return;voiceSeen.clear();voiceQueue=[];audio.prepare().catch(console.warn);audio.stop(true);mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;cam=null;opening=U.createOpening('school12a',()=>{opening=null;mode='play';$('app').dataset.view='play';clock.start();show()})}
let endingMusic=true;
function end(now){
 mode='ending';gate=false;finishAt=now;finishMs=clock.stop();stage=Q.length-1;phase=1;endingMusic=true;
 talk([{speaker:'yerin',text:'이제 살았다.'},{speaker:'yerin',text:'잠깐만… 우리 OMR 카드 어디 있어?',cutMusic:true},{speaker:'subin',text:'교실에 있잖아.'},{speaker:'subin',text:'잠깐, 학교가 무너지면 우리 답안지도 없어지는 거 아니야?'},{speaker:'yerin',text:'나 이번에 진짜 100점인데…'}],()=>{mode='finish';audio.stop(true);window.ExamTrapCentral.finish(campaignAuth,'school12a');C.finishMission({level:'school12a',rawMs:finishMs,questions:Q.length,...life.stats()})})
}
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('sound').onclick=()=>{soundOn=window.ExamTrapAudio.setSoundEnabled(!soundOn);H.sound(soundOn);if(soundOn){audio.prepare().catch(console.warn);audio.feedback('select')}else audio.stop()};$('start').disabled=true;let campaignAuth=null;const campaignReady=window.ExamTrapCentral.installSchool('school12a');
document.addEventListener('keydown',e=>{if(gate&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.stop()});window.addEventListener('pagehide',()=>audio.stop(true));
function loop(now){try{
 if(mode==='finish')return;
 const dt=Math.min(.08,(now-last)/1000||0);last=now;const box=canvas.parentElement,w=Math.min(1200,Math.max(1,Math.round(box.clientWidth*1.25))),h=Math.min(900,Math.max(1,Math.round(box.clientHeight*1.25)));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;cam=null}
 if(motion&&!motion.wrong&&!motion.teacherHold){
  phase=Math.min(1,(now-motion.at)/motion.duration);
  if(stage===10&&phase>=.32&&!motion.teacherCalled){
   motion.teacherCalled=true;
   talk([{"speaker":"teacher","text":"거기 둘! 잠깐만 멈춰 봐!"}],()=>{if(motion)motion.teacherCallDone=true});
  }
  if(stage===10&&phase>=.45&&!motion.teacherChecked){
   phase=.45;motion.teacherHold=true;motion.teacherChecked=true;
  }
 }
 if(stage===10&&motion?.teacherHold&&motion.teacherCallDone&&!motion.teacherReplyStarted){
  motion.teacherReplyStarted=true;
  talk([{"speaker":"yerin","text":"네? 선생님?"},{"speaker":"teacher","text":"시험 문제는 다 풀었니? OMR 카드도 다시 한번 확인했고?"},{"speaker":"subin","text":"네! 다 풀고 확인까지 했습니다!"},{"speaker":"teacher","text":"알았어. 잘 가."},{"speaker":"yerin","text":"네! 가겠습니다!"}],()=>{if(motion)motion.bowAt=performance.now()});
 }
 if(stage===10&&motion?.bowAt&&now-motion.bowAt>=750){motion.at=now-.45*motion.duration;motion.teacherHold=false;motion.bowAt=0;}
 const endingSeconds=mode==='ending'?Math.max(0,(now-finishAt)/1000):0;
 const intro=opening?.frame(now),q=model.liftCamera(stage,phase,endingSeconds);
 const shot=model.cameraShot?.(stage,phase)||{zoom:1,focusX:q.x,weight:0,inside:stage<11},lead=model.cameraLead?.(stage,phase)||0;
 const bounds={left:0,right:1800,top:-1420,bottom:36};
 const baseZoom=Math.min(h/500,w/550)*(1+.08*Math.max(0,Math.min(1,(600-box.clientWidth)/240)))*(intro?.s===undefined?1:.72+.28*intro.s);
 const minZoom=shot.inside?Math.max(w/(bounds.right-bounds.left),h/(bounds.bottom-bounds.top)):0;
 const targetZoom=Math.max(minZoom,baseZoom*shot.zoom);
 const k=1-Math.exp(-Math.max(0,dt)*12);
 let zoom=cam&&!intro?Math.max(minZoom,cam.zoom+(targetZoom-cam.zoom)*k):targetZoom;
 const viewW=w/zoom,viewH=h/zoom;
 // Track the action centre during a stunt, but the table's offscreen
 // bypass takes priority. Framing returns to the normal hero follow.
 const focusX=q.x+(shot.focusX-q.x)*(shot.weight>0?1-lead:0);
 const x=focusX-viewW*.5+lead*Math.max(0,viewW*.5-54)+(intro?U.introPan(0,intro.s,-120):0),y=q.y-viewH*.77;
 if(!cam||intro)cam={x,y,zoom};else{
  // Keep the previous camera's centre and vertical framing stable as it zooms.
  cam.x+=(w/cam.zoom-viewW)*.5;cam.y+=(h/cam.zoom-viewH)*.77;
  cam.x+=(x-cam.x)*k;cam.y+=(y-cam.y)*k;cam.zoom=zoom;
 }
 if(lead>=.999)cam.x=Math.max(cam.x,q.x-54);
 // Clamp the final interpolated viewport, not just its target: even during
 // fast staircase turns and zoom transitions, no off-building edges appear.
 // Rooftop extraction and the airborne finale intentionally remain free.
 if(shot.inside){
  cam.x=Math.max(bounds.left,Math.min(bounds.right-viewW,cam.x));
  cam.y=Math.max(bounds.top,Math.min(bounds.bottom-viewH,cam.y));
 }
 lastView={x:cam.x,y:cam.y,w:viewW,h:viewH};
 const failure=life.frame(motion,now);
 if(failure){if(failure.threat&&failure.progress>=.12&&!motion.attackCue){motion.attackCue=true;sound('escape-alien-lunge')}if(failure.progress>=.46&&!motion.hitCue){motion.hitCue=true;sound('heavy-land')}}
 ctx.imageSmoothingEnabled=false;ctx.drawImage(model.render({failure,width:w,height:h,scale:zoom,x:cam.x,y:cam.y,stage,phase,animate:!!motion&&!motion.wrong&&!motion.teacherHold,actor:true,wrong:false,clock:now/1000,endingSeconds,dialogue:currentEvent,teacherHold:!!motion?.teacherHold,bowProgress:motion?.bowAt?Math.max(0,Math.min(1,(now-motion.bowAt)/750)):null,routeOverlay:false}),0,0);if(life.fade(failure)>0){ctx.fillStyle='rgba(0,0,0,'+life.fade(failure)+')';ctx.fillRect(0,0,w,h)}
 if(mode!=='menu')audioFrame(now);
 conversation?.tick(now,!document.hidden);
 if(mode==='intro'&&intro?.t>=1)opening?.finish();
 if(mode==='play'){hud(now);if([4,6,9].includes(stage)&&motion&&!motion.wrong&&phase>=.65&&currentEvent&&!conversation)say(null);if(stage===5&&motion&&!motion.wrong){const greeting=phase>=.38&&phase<.49?{speaker:'yerin',text:'안녕.'}:phase>=.49&&phase<.94?{speaker:'jihoon',text:'어, 예린아… 안녕!'}:null;if(greeting?.text!==currentEvent?.text)say(greeting)}if(motion&&!motion.wrong){
  const cues=[];
  if(stage===2)cues.push([.78,'escape-alien-growl']);
  if(stage===3)cues.push([.29,'escape-glass-break'],[.42,'escape-alien-lunge'],[.57,'escape-alien-gallop']);
  for(const [i,at] of (model.impactPhases?.(stage)||[]).entries()){
   cues.push([Math.max(0,at-.075),'escape-alien-lunge'],[at,'escape-alien-hit'],[Math.min(.98,at+.07),'escape-alien-fall']);
  }
  for(const [i,[at,name]] of cues.entries()){const key=stage+':'+i+':'+name;if(phase>=at&&!firedHits.has(key)){firedHits.add(key);sound(name)}}
 }if(stage===3&&motion&&!motion.wrong&&phase>=.045&&phase<.29&&currentEvent?.speaker!=='yerin')say({speaker:'yerin',text:'수빈아, 뒤로!'});if(stage===3&&phase>.63&&currentEvent&&!conversation)say(null);if(stage===11&&motion&&!motion.wrong){if(phase>=.25&&!impact){impact=true;say({speaker:'subin',text:'예린아! 빨리 타!'})}}if(stage===11&&phase>=.78&&currentEvent&&!conversation)say(null);
 if(motion&&!motion.teacherHold&&now-motion.at>=motion.duration){const wrong=motion.wrong;motion=null;if(wrong){if(life.resolve()==='restart'){audio.resetVoice();stage=0;phase=0;cam=null;lastView=null;actionStarted=false;voiceQueue=[];voiceSeen.clear();show();}else{C.retry($('answers'));$('feedback').textContent='';gate=true}}else if(stage===Q.length-1)end(now);else{stage++;show()}}}
 requestAnimationFrame(loop);
 }catch(e){console.error(e);$('load').textContent='Render failed: '+e.message;window.ExamTrapLoading?.fail('Render failed: '+e.message);audio.stop(true)}
}
(async()=>{try{const action=await window.createSubwayLab(),review=await window.createReviewWalkLab('y5',action),boys=await window.createReviewWalkLab('j5',action),chars=await window.createSchoolEscapeCharacters(review,action,boys);model=window.createSchoolEscapeMapPreview(chars);campaignAuth=await campaignReady;if(!campaignAuth.allowed)return;ready=true;$('start').disabled=false;$('load').textContent='Ready · all twelve escape beats';hud();if(campaignAuth.standalone)window.ExamTrapLoading?.close();requestAnimationFrame(loop)}catch(e){console.error(e);$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail('Artwork failed: '+e.message)}})();
})();
