/* One attempt per question; fixed bank, shared UI/HUD/results and no account writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),C=window.ExamTrapCore,H=window.ExamTrapHUD,U=window.ExamTrapUI,Q=window.ExamTrapKillerQuestions,S=window.ExamTrapKillerScene,canvas=$('world'),g=canvas.getContext('2d');
H.mount({layout:'subway',subtitle:'중학교 · 기말고사'});U.mount();C.mountFinish({reward:false});H.fullscreen();
window.ExamTrapStory={stages:{school11:{time:'08:40',location:'중학교 · 교실'}}};
let mode='menu',stage=0,wrong=0,correct=0,busy=false,selected='girl',ready=false,start=0,sceneTime=0,last=0,origin=performance.now(),opening=null,nextAt=0,preview=1,currentEvent=null,conversation=null,endAt=0,finishTime=0,endStart=0,punch=false,nextScratch=0,nextSiren=0,cueSerial=0,soundOn=true;
const audio=window.ExamTrapVoice.createTimeline({level:'killer-exam',ambience:['school'],getEnabled:()=>soundOn,preloadVoices:false});
function sound(active){if(active&&soundOn&&!document.hidden){audio.prepare().catch(()=>{});}else audio.stop()}
function effects(...names){audio.tick({playing:!document.hidden&&soundOn,ambience:'school',voice:currentEvent?.id||null,effect:names.map(name=>({id:'exam-effect-'+(++cueSerial),name})),motor:mode==='play'?(stage>=10?.12:stage>=6?.045:0):0})}
const teacher={5:'창밖 보지 마세요.',7:'시험에 집중하세요.',9:'아직 시험 시간입니다.',11:'뒤에 있는 학생, 조용히 하세요.',12:'시간이 추가되지는 않습니다.',14:'OMR 카드 마킹 확인하세요.',15:'마지막 문제입니다. 답을 확인하세요.'};
function say(event){currentEvent=event;$('line').textContent=event?(event.speaker==='teacher'?'선생님: ':'학생: ')+event.text:''}
const briefing=['자, 여러분. 오늘 영어 기말고사에는 킬러문항이 무려 15개나 있습니다.','이번에는 제가 작정하고 아주 어렵게 냈어요.','문제를 만들어 놓고 보니 저도 감탄했습니다. 정말 잘 만들었더라고요. 하하!','한 문제도 틀리지 않을 자신 있나요? 자, 시험 시작하세요.'];
function talk(lines,speaker='teacher',done=()=>{},prefix='line'){
 conversation?.stop();say(null);
 const events=lines.map((text,i)=>({id:prefix+'-'+i,speaker,text}));
 conversation=window.ExamTrapReviewConversation({eventAt:i=>events[i],count:events.length,onLine:say,onDone:()=>{conversation=null;say(null);done()},cueState:audio.cueState,replayCue:audio.replayCue,voiceEnabled:()=>soundOn&&window.ExamTrapVoice.voicesEnabled()});conversation.start()
}
function startExam(){if(mode!=='briefing')return;conversation?.stop();conversation=null;say(null);mode='play';$('app').dataset.view='play';$('quiz').hidden=false;$('skip').hidden=true;start=performance.now();origin=start;S.reset();show()}
function beginBrief(){opening=null;mode='briefing';$('app').dataset.view='briefing';$('quiz').hidden=true;$('skip').hidden=false;origin=performance.now();S.reset();talk(briefing,'teacher',startExam,'intro')}
function hud(){H.update({stage,total:Q.length,compact:true});H.timer(C.timerText(mode==='play'?performance.now()-start:finishTime))}
function milestone(n){if(teacher[n])talk([teacher[n]],'teacher',()=>{},'question-'+n);const cues=[];if(n===5)cues.push('wind-gust');if(n===7||n===10)cues.push('exam-siren');if([9,11,14,15].includes(n))cues.push('exam-impact');if(n===11)cues.push('rattle');if(cues.length)effects(...cues)}
function show(){if(stage===Q.length){finishTime=performance.now()-start;mode='ending';$('app').dataset.view='ending';$('quiz').hidden=true;busy=true;endStart=performance.now();endAt=endStart+7200;punch=false;$('skip').hidden=false;talk(['시험 끝! 펜 놓고 답안지 걷으세요.'],'teacher',()=>{},'ending-teacher');effects('page');return}busy=false;const q=Q[stage];U.renderQuestion(q.prompt,C.shuffle([...q.options]),answer);milestone(stage+1);hud()}
function answer(btn,value){if(mode!=='play'||busy)return;busy=true;const q=Q[stage],ok=value===q.answer;C.answerState($('answers'),btn,ok);if(ok)correct++;else{wrong++;for(const a of $('answers').children)if(a.textContent===q.answer)a.classList.add('right')}effects(ok?'correct':'wrong');$('feedback').textContent=ok?'Correct.':q.why;nextAt=performance.now()+(ok?500:1500)}
function begin(){if(!ready)return;mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;$('finish').hidden=true;stage=wrong=correct=0;busy=false;nextAt=0;sceneTime=0;last=0;origin=performance.now();S.reset();nextScratch=0;nextSiren=0;cueSerial=0;punch=false;conversation?.stop();conversation=null;say(null);audio.stop(true);sound(true);opening=U.createOpening('school11',beginBrief);hud()}
function results(){if(mode!=='ending')return;mode='finish';$('skip').hidden=true;conversation?.stop();conversation=null;say(null);sound(false);C.finishMission({level:'school11',rawMs:finishTime,questions:Q.length,mistakes:wrong,restarts:0,attemptMode:'fixed'});$('result-grammar').textContent='기말고사 · 킬러문항 15개';$('result-grammar').hidden=false;$('finish').querySelector('h1').textContent=correct+' / 15 CORRECT';$('result-ranking-status').textContent='Standalone playtest · no ranking recorded.';$('result-continue').href='../city/?district=school';$('again').hidden=false;$('again').onclick=()=>location.reload()}
$('girl').onclick=()=>{selected='girl';$('girl').setAttribute('aria-pressed','true');$('boy').setAttribute('aria-pressed','false')};$('boy').onclick=()=>{selected='boy';$('boy').setAttribute('aria-pressed','true');$('girl').setAttribute('aria-pressed','false')};
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('map-return').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();sound(false);location.assign('../city/?district=school')},true);
$('sound').onclick=()=>{soundOn=!soundOn;H.sound(soundOn);sound(mode!=='menu'&&mode!=='finish')};$('skip').onclick=()=>{if(mode==='briefing'){if(conversation?.active())conversation.skip();else startExam()}else if(mode==='ending')results()};
document.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>{preview=Number(b.dataset.preview);S.reset();if(ready)$('load').textContent='Scene preview · question '+preview});
document.addEventListener('keydown',e=>{if(mode==='play'&&!busy&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});
document.addEventListener('visibilitychange',()=>sound(!document.hidden&&mode!=='menu'&&mode!=='finish'));window.addEventListener('pagehide',()=>sound(false));
function loop(now){try{
 if(now-last>=32){last=now;const n=mode==='menu'?preview:Math.min(15,stage+1),t=(now-origin)/1000;
 conversation?.tick(now,!document.hidden);S.render(g,n,t,selected,mode==='ending',mode==='menu'?null:currentEvent);
 if(['intro','briefing','play','ending'].includes(mode)){audio.tick({playing:!document.hidden,ambience:'school',voice:currentEvent?.id||null,motor:mode==='play'?(n>=11?.12:n>=7?.045:0):0});}
 if(mode==='play'&&soundOn&&!document.hidden){if(now>=nextScratch){effects('exam-pencil');nextScratch=now+450+Math.random()*650}if(n>=7&&n<13&&now>=nextSiren){effects('exam-distant-siren');nextSiren=now+5600}}
 if(mode==='ending'){if(now-endStart>4100&&!punch){punch=true;talk(['쌤, 이거 수행평가에도 들어가요?'],'student',()=>{},'ending-student')}if(now>endAt-900){g.save();g.fillStyle='rgba(0,0,0,'+Math.min(1,Math.max(0,(now-endAt+900)/900))+')';g.fillRect(0,0,canvas.width,canvas.height);g.restore()}}
 if(mode==='intro'&&opening?.frame(now).t>=1)opening.finish();
 if(mode==='play'){hud();if(busy&&nextAt&&now>=nextAt){nextAt=0;stage++;show()}}
 if(mode==='ending'&&now>=endAt)results()
 }requestAnimationFrame(loop)
 }catch(e){console.error(e);$('load').textContent='Rendering error: '+e.message;$('line').textContent='Rendering error: '+e.message;window.ExamTrapLoading?.fail('Rendering error: '+e.message);sound(false)}}
 S.prepare().then(()=>{ready=true;$('start').disabled=false;$('load').textContent='Ready · 15 fixed killer questions';hud();window.ExamTrapLoading?.close();requestAnimationFrame(loop)}).catch(e=>{$('load').textContent='Artwork failed: '+e.message;window.ExamTrapLoading?.fail('Artwork failed: '+e.message);console.error(e)});
})();
