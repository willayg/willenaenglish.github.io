/* One attempt per question; fixed bank, shared UI/HUD/results and no account writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),C=window.ExamTrapCore,H=window.ExamTrapHUD,U=window.ExamTrapUI,Q=window.ExamTrapKillerQuestions,S=window.ExamTrapKillerScene,canvas=$('world'),g=canvas.getContext('2d');
H.mount({layout:'subway',subtitle:'중학교 · 기말고사',returnHref:'../city/?district=school',onReturn:()=>sound(false)});U.mount();C.mountFinish({reward:false,returnHref:'../city/?district=school',replay:true});H.fullscreen();
let mode='menu',stage=0,wrong=0,correct=0,busy=false,selected='girl',ready=false,start=0,sceneTime=0,last=0,origin=performance.now(),opening=null,nextAt=0,preview=0,currentEvent=null,conversation=null,endAt=0,finishTime=0,endStart=0,punch=false,nextScratch=0,nextSiren=0,nextClock=0,cueSerial=0,soundOn=true;
let beatStart=null,beatLocked=false,phoneStart=null;
let releaseSkip=()=>{};
const hideSkip=()=>{releaseSkip();releaseSkip=()=>{}};
function showSkip(action,label){hideSkip();releaseSkip=U.claimSkip(action,{label})}
const audio=window.ExamTrapVoice.createTimeline({level:'killer-exam',ambience:['school'],getEnabled:()=>soundOn,preloadVoices:true});
function sound(active){if(active&&soundOn&&!document.hidden){audio.prepare().catch(()=>{});}else audio.stop()}
function effects(...names){audio.tick({playing:!document.hidden&&soundOn,ambience:'school',voice:currentEvent?.id||null,effect:names.map(name=>({id:'exam-effect-'+(++cueSerial),name})),motor:mode==='play'?(stage>=10?.12:stage>=6?.045:0):0})}
const teacher={"4":"시험지에 집중하세요. 밖에 뭐가 있는지는 시험 범위가 아닙니다.","6":"아, 진짜… 기말고사인데 무슨 외계인이야…","7":"시험에 집중하세요!","10":"아직 다섯 문제 남았습니다. 포기하지 마세요!","11":"아니, 시험 좀 봅시다, 제발…","12":"시간이 추가되지는 않습니다.","13":"하아… 알겠습니다. 휴대폰 플래시만 켜세요. 검색하면 부정행위입니다.","14":"거기, 조용히 하세요!","15":"마지막 문제입니다! 답안지 마킹 확인하세요."};
function say(event){currentEvent=event;$('line').textContent=event?(event.speaker==='teacher'?'선생님: ':'학생: ')+event.text:'';if(event?.id==='intro-2')effects('exam-groan')}
const briefing=["자, 이번 시험에는 킬러문항이 열다섯 개나 있습니다.","선생님이 정말 열심히 만들었어요. 아주 어렵게!","문제를 만들어 놓고 보니 저도 감탄했습니다. 정말 잘 만들었더라고요. 하하!","자, 시험 시작하세요."];
function talk(lines,speaker='teacher',done=()=>{},prefix='line'){
 conversation?.stop();say(null);
 const events=lines.map((text,i)=>({id:prefix+'-'+i,speaker,text}));
 conversation=window.ExamTrapReviewConversation({eventAt:i=>events[i],count:events.length,onLine:say,onDone:()=>{conversation=null;say(null);done()},cueState:audio.cueState,replayCue:audio.replayCue,voiceEnabled:()=>soundOn&&window.ExamTrapVoice.voicesEnabled()});conversation.start()
}
function startExam(){if(mode!=='briefing')return;conversation?.stop();conversation=null;say(null);mode='play';$('app').dataset.view='play';$('quiz').hidden=false;hideSkip();start=performance.now();origin=start;sceneTime=0;beatStart=null;beatLocked=false;phoneStart=null;S.reset();show()}
function beginBrief(){opening=null;mode='briefing';$('app').dataset.view='briefing';$('quiz').hidden=true;showSkip(()=>{if(conversation?.active())conversation.skip();else startExam()},'Skip teacher introduction');origin=performance.now();sceneTime=0;S.reset();talk(briefing,'teacher',startExam,'intro')}
function hud(){H.update({stage,total:Q.length,compact:true});H.timer(C.timerText(mode==='play'?performance.now()-start:finishTime))}
function milestone(n){if(teacher[n])talk([teacher[n]],'teacher',()=>{if(n===13)phoneStart=sceneTime},'question-'+n);const cues=({1:['exam-dark'],2:['exam-thunder'],3:['exam-thunder','exam-birds'],4:['exam-ufo'],5:['exam-ufo','wind-gust'],6:['exam-siren'],7:['exam-rotor'],8:['exam-impact','rattle'],9:['exam-impact','exam-rotor'],10:['exam-impact','exam-ufo'],11:['exam-impact','exam-electric'],12:['exam-poweroff'],13:['exam-impact'],14:['exam-ominous'],15:['exam-roar','exam-siren','exam-impact']})[n]||[];if(cues.length)effects(...cues)}
function show(){if(stage===Q.length){finishTime=performance.now()-start;mode='ending';$('app').dataset.view='ending';$('quiz').hidden=true;busy=true;endStart=performance.now();endAt=Infinity;punch=false;showSkip(results,'Skip ending');talk(["삼, 이, 일. 시험 끝! 펜 놓으세요.","시험지와 오엠알 카드는 앞으로 제출하세요."],'teacher',()=>{effects('page');endAt=performance.now()+2600},'ending-teacher');effects('exam-bell');return}busy=false;beatLocked=true;beatStart=null;const q=Q[stage];U.renderQuestion(q.prompt,C.shuffle([...q.options]),answer);U.setAnswersEnabled(false);milestone(stage+1);hud()}
function answer(btn,value){if(mode!=='play'||busy||beatLocked)return;busy=true;const q=Q[stage],ok=value===q.answer;C.answerState($('answers'),btn,ok);if(ok)correct++;else{wrong++;for(const a of $('answers').children)if(a.textContent===q.answer)a.classList.add('right')}effects(ok?'correct':'wrong');$('feedback').textContent=ok?'Correct.':q.why;nextAt=performance.now()+(ok?500:1500)}
function begin(){if(!ready)return;hideSkip();mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;$('finish').hidden=true;stage=wrong=correct=0;busy=false;beatLocked=false;beatStart=null;phoneStart=null;nextAt=0;sceneTime=0;last=0;origin=performance.now();S.reset();nextScratch=0;nextSiren=0;nextClock=0;cueSerial=0;punch=false;conversation?.stop();conversation=null;say(null);audio.stop(true);sound(true);opening=U.createOpening('school11',beginBrief);hud();effects('exam-morning-birds')}
function results(){if(mode!=='ending')return;mode='finish';hideSkip();conversation?.stop();conversation=null;say(null);sound(false);C.finishMission({level:'school11',rawMs:finishTime,questions:Q.length,mistakes:wrong,restarts:0,attemptMode:'fixed'});}
$('girl').onclick=()=>{selected='girl';$('girl').setAttribute('aria-pressed','true');$('boy').setAttribute('aria-pressed','false')};$('boy').onclick=()=>{selected='boy';$('boy').setAttribute('aria-pressed','true');$('girl').setAttribute('aria-pressed','false')};
$('start').onclick=begin;$('reset').onclick=()=>location.reload();window.ExamTrapStory.installLaunch({returnHref:'../city/?district=school',manual:true});
$('sound').onclick=()=>{soundOn=!soundOn;H.sound(soundOn);sound(mode!=='menu'&&mode!=='finish')};
document.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>{preview=Number(b.dataset.preview);sceneTime=0;S.reset();if(ready)$('load').textContent='Scene preview · question '+preview});
document.addEventListener('keydown',e=>{if(mode==='play'&&!busy&&!beatLocked&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});
document.addEventListener('visibilitychange',()=>sound(!document.hidden&&mode!=='menu'&&mode!=='finish'));window.addEventListener('pagehide',()=>sound(false));
function loop(now){try{
 if(mode==='finish')return;
 if(now-last>=32){const dt=last?Math.min(.10,(now-last)/1000):0;last=now;if(!document.hidden)sceneTime+=dt;const n=mode==='menu'?preview:['intro','briefing'].includes(mode)?0:Math.min(15,stage+1),t=sceneTime;if(mode==='play'&&beatStart===null)beatStart=t;
 conversation?.tick(now,!document.hidden);S.render(g,n,t,selected,mode==='ending',mode==='menu'?null:currentEvent,mode==='menu'?undefined:phoneStart);
 if(mode==='play'&&beatLocked&&!document.hidden&&t-beatStart>=S.beatSeconds(n)&&!conversation?.active()&&(n!==13||phoneStart!==null&&t-phoneStart>=S.phoneSeconds)){beatLocked=false;U.setAnswersEnabled(true)}
 if(['intro','briefing','play','ending'].includes(mode)){audio.tick({playing:!document.hidden,ambience:'school',voice:currentEvent?.id||null,motor:mode==='play'?(n>=11?.12:n>=7?.045:0):0});}
 if(mode==='play'&&soundOn&&!document.hidden){if(now>=nextClock){effects('exam-clock');nextClock=now+1000}if(now>=nextScratch){effects('exam-pencil');nextScratch=now+450+Math.random()*650}if(n>=6&&now>=nextSiren){effects('exam-distant-siren');nextSiren=now+5600}}
 if(mode==='ending'&&!conversation?.active()&&now<endAt&&now>=endAt-1700&&!punch){punch=true;effects('page')}
 if(mode==='intro'&&opening?.frame(now).t>=1)opening.finish();
 if(mode==='play'){hud();if(busy&&nextAt&&now>=nextAt){nextAt=0;stage++;show()}}
 if(mode==='ending'&&now>=endAt&&!conversation?.active())results()
 }requestAnimationFrame(loop)
 }catch(e){console.error(e);$('load').textContent='Rendering error: '+e.message;$('line').textContent='Rendering error: '+e.message;window.ExamTrapLoading?.fail('Rendering error: '+e.message);sound(false)}}
 S.prepare().then(()=>{ready=true;$('start').disabled=false;$('load').textContent='Ready · 15 fixed killer questions';hud();window.ExamTrapLoading?.close();requestAnimationFrame(loop)}).catch(e=>{$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail('Artwork failed: '+e.message);console.error(e)});
})();
