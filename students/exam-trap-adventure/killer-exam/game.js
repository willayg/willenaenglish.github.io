/* One attempt per question; balanced randomized bank, shared UI/HUD/results and no account writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),C=window.ExamTrapCore,H=window.ExamTrapHUD,U=window.ExamTrapUI,B=window.ExamTrapKillerQuestionBank,S=window.ExamTrapKillerScene,canvas=$('world'),g=canvas.getContext('2d');
H.mount({layout:'subway',subtitle:'중학교 · 기말고사',returnHref:'../school-map/',onReturn:()=>sound(false)});U.mount();C.mountFinish({reward:false,returnHref:'../school-map/',replay:true});H.fullscreen();
const clock=C.createMissionClock();
let Q=[],mode='menu',stage=0,wrong=0,correct=0,busy=false,selected='girl',ready=false,sceneTime=0,last=0,origin=performance.now(),opening=null,nextAt=0,preview=0,currentEvent=null,conversation=null,endAt=0,finishTime=0,endStart=0,punch=false,nextScratch=0,nextSiren=0,nextClock=0,cueSerial=0,soundOn=window.ExamTrapAudio.soundEnabled();
H.sound(soundOn);
let perfectEnding=false,perfectStart=null,perfectImpact=false,perfectSkipReady=false,previewPerfect=false;
let beatStart=null,beatLocked=false,phoneStart=null,musicDuckUntil=0,lastBattle=0,phoneClicks=0;const playedBeat=new Set();
let releaseSkip=()=>{};
const hideSkip=()=>{releaseSkip();releaseSkip=()=>{}};
function showSkip(action,label){hideSkip();releaseSkip=U.claimSkip(action,{label})}
const audio=window.ExamTrapVoice.createTimeline({level:'killer-exam',ambience:['school'],getEnabled:()=>soundOn,preloadVoices:true,defaultMusic:'chapter1-quiet-piano'});
function sound(active){if(active&&soundOn&&!document.hidden){audio.prepare().catch(()=>{});}else audio.stop()}
function soundState(){const n=mode==='play'||mode==='ending'?Math.min(15,stage+1):0,e=beatStart===null?0:sceneTime-beatStart;return {playing:!document.hidden&&soundOn,ambience:n>=12?null:n>=6?null:'school',voice:currentEvent?.id||null,motor:n>=6&&!(n===12&&e<1.1)?.045:0,music:n===0?'chapter1-quiet-piano':n>=12?'exam-blackout':n>=4?'exam-tension':'exam-proud',beat:sceneTime,musicGain:n===12&&e<1.1?0:sceneTime<musicDuckUntil?.10:mode==='play'&&!busy&&!beatLocked?.26:.42}}
function effects(...names){if(names.some(n=>['exam-heavy-blast','exam-impact','exam-jet','exam-thunder','exam-power-cut'].includes(n)))musicDuckUntil=sceneTime+2.0;audio.tick({...soundState(),effect:names.map(name=>({id:'exam-effect-'+(++cueSerial),name}))})}
function timedEffects(n,e){const schedule={8:[[.55,'exam-impact'],[1.2,'exam-combat'],[1.85,'exam-impact']],9:[[.8,'exam-tank'],[1.4,'exam-impact']],10:[[0,'exam-jet'],[1.5,'exam-combat'],[2.1,'exam-impact'],[4.0,'exam-heavy-blast']],11:[[0,'exam-jet'],[1.05,'exam-bomb-drop'],[1.75,'exam-bomb-drop'],[1.95,'exam-heavy-blast'],[2.65,'exam-heavy-blast'],[3.35,'exam-heavy-blast'],[4.6,'exam-impact'],[5.4,'exam-heavy-blast']],12:[[0,'exam-electric'],[.65,'exam-power-cut'],[2.1,'exam-heavy-blast']],14:[[.8,'exam-impact']],15:[[.8,'exam-heavy-blast'],[3.2,'exam-impact']]};
 for(const [i,[at,name]] of (schedule[n]||[]).entries()){const key=n+':'+i;if(e>=at&&!playedBeat.has(key)){playedBeat.add(key);effects(name)}}}

const teacher={"4":"시험지에 집중하세요. 밖에 뭐가 있는지는 시험 범위가 아닙니다.","6":"아, 진짜… 기말고사인데 무슨 외계인이야…","7":"시험에 집중하세요!","10":"10분 남았습니다! 서두르세요!","11":"아니, 시험 좀 봅시다, 제발…","12":"시간이 추가되지는 않습니다.","13":"하아… 알겠습니다. 휴대폰 플래시만 켜세요. 검색하면 부정행위입니다.","14":"거기, 조용히 하세요!","15":"마지막 문제입니다! 답안지 마킹 확인하세요."};
function say(event){currentEvent=event;$('line').textContent=event?(event.speaker==='teacher'?'선생님: ':event.speaker==='jimin'?'지민: ':event.speaker==='jihoon'?'지훈: ':'학생: ')+event.text:'';if(event?.id==='intro-2')effects('exam-groan')}
const briefing=["자, 이번 시험에는 킬러문항이 열다섯 개나 있습니다.","선생님이 정말 열심히 만들었어요. 아주 어렵게!","문제를 만들어 놓고 보니 저도 감탄했습니다. 정말 잘 만들었더라고요. 하하!","자, 시험 시작하세요."];
function talk(lines,speaker='teacher',done=()=>{},prefix='line'){
 conversation?.stop();say(null);
 const events=lines.map((line,i)=>typeof line==='string'?{id:prefix+'-'+i,speaker,text:line}:line);
 conversation=window.ExamTrapReviewConversation({clock:mode==='play'&&beatLocked?clock:null,eventAt:i=>events[i],count:events.length,onLine:say,onDone:()=>{conversation=null;say(null);done()},cueState:audio.cueState,replayCue:audio.replayCue,voiceEnabled:()=>soundOn&&window.ExamTrapVoice.voicesEnabled()});conversation.start()
}
function startExam(){if(mode!=='briefing')return;conversation?.stop();conversation=null;say(null);mode='play';$('app').dataset.view='play';$('quiz').hidden=false;hideSkip();clock.start();origin=performance.now();sceneTime=0;beatStart=null;beatLocked=false;phoneStart=null;S.reset();show()}
function beginBrief(){opening=null;mode='briefing';$('app').dataset.view='briefing';$('quiz').hidden=true;showSkip(()=>{if(conversation?.active())conversation.skip();else startExam()},'Skip teacher introduction');origin=performance.now();sceneTime=0;S.reset();talk(briefing,'teacher',startExam,'intro')}
function hud(){H.update({stage,total:B.total,compact:true});H.timer(C.timerText(mode==='play'?clock.elapsed():finishTime))}
function milestone(n){if(n===4)talk([{id:'question-4-student',speaker:'jimin',text:"어? 쌤, 밖이 왜 이렇게 갑자기 어두워졌어요?"},{id:'question-4-0',speaker:'teacher',text:teacher[4]}]);else if(n===13)talk([{id:'question-13-jimin',speaker:'jimin',text:"쌤! 너무 어두워서 안 보여요!"},{id:'question-13-jihoon',speaker:'jihoon',text:"진짜 아무것도 안 보여요!"},{id:'question-13-0',speaker:'teacher',text:teacher[13]}],'teacher',()=>{phoneStart=sceneTime});else if(teacher[n])talk([teacher[n]],'teacher',()=>{},'question-'+n);const cues=({1:[],2:['exam-dark','exam-thunder','exam-birds'],3:['exam-thunder'],4:['exam-ufo'],5:['exam-ufo','wind-gust'],6:['exam-siren'],7:['exam-rotor'],8:['rattle'],9:[],10:[],11:[],12:[],13:[],14:['exam-ominous'],15:['exam-roar','exam-siren']})[n]||[];if(cues.length)effects(...cues)}
function show(){if(stage===Q.length){finishTime=clock.stop();mode='ending';$('app').dataset.view='ending';$('quiz').hidden=true;busy=true;endStart=performance.now();endAt=Infinity;punch=false;perfectEnding=correct===Q.length&&wrong===0;perfectStart=null;perfectImpact=false;perfectSkipReady=false;if(!perfectEnding)showSkip(results,'Skip ending');talk(["삼, 이, 일. 시험 끝! 펜 놓으세요.","시험지와 오엠알 카드는 앞으로 제출하세요."],'teacher',()=>{effects('page');endAt=performance.now()+2600},'ending-teacher');effects('exam-bell');return}busy=false;beatLocked=true;beatStart=null;const q=Q[stage];U.renderQuestion(q.prompt,C.shuffle([...q.options]),answer);U.setAnswersEnabled(false);milestone(stage+1);hud()}
function answer(btn,value){if(mode!=='play'||busy||beatLocked)return;busy=true;const q=Q[stage],ok=value===q.answer;C.answerState($('answers'),btn,ok,audio);if(ok)correct++;else{wrong++;for(const a of $('answers').children)if(a.textContent===q.answer)a.classList.add('right')}$('feedback').textContent=ok?'Correct.':q.why;nextAt=performance.now()+(ok?500:1500)}
function begin(){if(!ready||mode!=='menu')return;Q=B.draw();perfectEnding=false;perfectStart=null;perfectImpact=false;perfectSkipReady=false;hideSkip();mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;$('finish').hidden=true;stage=wrong=correct=0;busy=false;beatLocked=false;beatStart=null;phoneStart=null;nextAt=0;sceneTime=0;last=0;origin=performance.now();S.reset();nextScratch=0;nextSiren=0;nextClock=0;cueSerial=0;playedBeat.clear();musicDuckUntil=0;lastBattle=0;phoneClicks=0;punch=false;conversation?.stop();conversation=null;say(null);audio.stop(true);sound(true);opening=U.createOpening('school11',beginBrief);hud();effects('exam-morning-birds')}
function results(){if(mode!=='ending')return;mode='finish';hideSkip();conversation?.stop();conversation=null;say(null);sound(false);window.ExamTrapCentral.finish(campaignAuth,'school11');C.finishMission({level:'school11',rawMs:finishTime,questions:Q.length,mistakes:wrong,restarts:0,attemptMode:'fixed'});}
$('girl').onclick=()=>{selected='girl';$('girl').setAttribute('aria-pressed','true');$('boy').setAttribute('aria-pressed','false')};$('boy').onclick=()=>{selected='boy';$('boy').setAttribute('aria-pressed','true');$('girl').setAttribute('aria-pressed','false')};
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('start').disabled=true;let campaignAuth=null;const campaignReady=window.ExamTrapCentral.installSchool('school11');
$('sound').onclick=()=>{soundOn=window.ExamTrapAudio.setSoundEnabled(!soundOn);H.sound(soundOn);sound(mode!=='menu'&&mode!=='finish');if(soundOn)audio.feedback('select')};
document.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>{preview=Number(b.dataset.preview);previewPerfect=b.dataset.perfect==='true';sceneTime=0;S.reset();if(ready)$('load').textContent='Scene preview · question '+preview});
document.addEventListener('keydown',e=>{if(mode==='play'&&!busy&&!beatLocked&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});
document.addEventListener('visibilitychange',()=>sound(!document.hidden&&mode!=='menu'&&mode!=='finish'));window.addEventListener('pagehide',()=>sound(false));
function loop(now){try{
 if(mode==='finish')return;
 if(now-last>=32){const dt=last?Math.min(.10,(now-last)/1000):0;last=now;if(!document.hidden)sceneTime+=dt;const n=mode==='menu'?preview:['intro','briefing'].includes(mode)?0:Math.min(15,stage+1),t=sceneTime;if(mode==='play'&&beatStart===null)beatStart=t;
 conversation?.tick(now,!document.hidden);if(mode==='ending'&&perfectEnding&&perfectStart===null)perfectStart=t;
 const crashElapsed=mode==='ending'&&perfectEnding?t-perfectStart:mode==='menu'&&previewPerfect?t:null;
 if(mode==='ending'&&perfectEnding){if(crashElapsed>=2.1&&!perfectImpact){perfectImpact=true;effects('exam-heavy-blast')}if(crashElapsed>=S.perfectCrashSeconds&&!perfectSkipReady){perfectSkipReady=true;showSkip(results,'Skip ending')}}
 S.render(g,n,t,selected,mode==='ending'||mode==='menu'&&previewPerfect,mode==='menu'?null:currentEvent,mode==='menu'?undefined:phoneStart,crashElapsed);
 if(mode==='play'&&beatLocked&&!document.hidden&&t-beatStart>=S.beatSeconds(n)&&!conversation?.active()&&(n!==13||phoneStart!==null&&t-phoneStart>=S.phoneSeconds)){beatLocked=false;U.setAnswersEnabled(true)}
 if(['intro','briefing','play','ending'].includes(mode)){audio.tick(soundState());}
 if(mode==='play'&&!document.hidden){timedEffects(n,t-beatStart);if(n>=13&&phoneStart!==null){const count=Math.min(12,Math.max(0,Math.floor((t-phoneStart)/.135)+1));if(count>phoneClicks){phoneClicks=count;effects('exam-phone')}}if(n>=6&&!(n===12&&t-beatStart<1.1)&&t-lastBattle>2.6){lastBattle=t;effects(n>=12?'exam-impact':'exam-combat')}}
 if(mode==='play'&&soundOn&&!document.hidden&&!(n===12&&t-beatStart<1.1)){if(now>=nextClock){effects('exam-clock');nextClock=now+1000}if(n<12&&now>=nextScratch){effects('exam-pencil');nextScratch=now+450+Math.random()*650}if(n>=6&&now>=nextSiren){effects('exam-distant-siren');nextSiren=now+5600}}
 if(mode==='ending'&&!conversation?.active()&&now<endAt&&now>=endAt-1700&&!punch){punch=true;effects('page')}
 if(mode==='intro'&&opening?.frame(now).t>=1)opening.finish();
 if(mode==='play'){hud();if(busy&&nextAt&&now>=nextAt){nextAt=0;stage++;show()}}
 if(mode==='ending'&&now>=endAt&&!conversation?.active()&&(!perfectEnding||perfectSkipReady))results()
 }requestAnimationFrame(loop)
 }catch(e){console.error(e);$('load').textContent='Rendering error: '+e.message;$('line').textContent='Rendering error: '+e.message;window.ExamTrapLoading?.fail('Rendering error: '+e.message);sound(false)}}
 Promise.all([S.prepare(),campaignReady]).then(([,auth])=>{campaignAuth=auth;if(!auth.allowed)return;ready=true;$('start').disabled=false;$('load').textContent='Ready · 15 randomized killer questions';hud();if(campaignAuth.standalone)window.ExamTrapLoading?.close();requestAnimationFrame(loop)}).catch(e=>{$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail('Artwork failed: '+e.message);console.error(e)});
})();
