/* One attempt per question; fixed bank, shared UI/HUD/results and no account writes. */
(function(){'use strict';
const $=id=>document.getElementById(id),C=window.ExamTrapCore,H=window.ExamTrapHUD,U=window.ExamTrapUI,Q=window.ExamTrapKillerQuestions,S=window.ExamTrapKillerScene,canvas=$('world'),g=canvas.getContext('2d');
H.mount({layout:'subway',subtitle:'중학교 · 기말고사'});U.mount();C.mountFinish({reward:false});H.fullscreen();
window.ExamTrapStory={stages:{school11:{time:'08:40',location:'중학교 · 교실'}}};
let mode='menu',stage=0,wrong=0,correct=0,busy=false,selected='girl',ready=false,start=0,sceneTime=0,last=0,origin=performance.now(),opening=null,nextAt=0,preview=1,teacherLine='',lineUntil=0,endAt=0,finishTime=0,endStart=0,punch=false,nextScratch=0,nextSiren=0,briefIndex=0;
const audioState={soundOn:true,audio:null,master:null,noiseBuffer:null},audio=window.ExamTrapAudio.create(audioState),ambience=new Audio('../ambience/school.mp3');ambience.loop=true;ambience.volume=.12;
function sound(active){if(active&&audioState.soundOn&&!document.hidden){audio.unlockAudio();ambience.play().catch(()=>{})}else{ambience.pause();audio.stopMotor()}}
const teacher={5:'창밖 보지 마세요.',7:'시험에 집중하세요.',9:'아직 시험 시간입니다.',11:'뒤에 있는 학생, 조용히 하세요.',12:'시간이 추가되지는 않습니다.',14:'OMR 카드 마킹 확인하세요.',15:'마지막 문제입니다. 답을 확인하세요.'};
function say(text,ms=4000){teacherLine=text;lineUntil=performance.now()+ms;$('call').textContent=text;$('call').hidden=false}
const briefing=[{text:'자, 여러분. 오늘 영어 기말고사에는 킬러문항이 무려 15개나 있습니다.',ms:4400},{text:'이번에는 제가 작정하고 아주 어렵게 냈어요.',ms:3500},{text:'문제를 만들어 놓고 보니 저도 감탄했습니다. 정말 잘 만들었더라고요. 하하!',ms:4900},{text:'한 문제도 틀리지 않을 자신 있나요? 자, 시험 시작하세요.',ms:3900}];
function startExam(){if(mode!=='briefing')return;mode='play';$('app').dataset.view='play';$('quiz').hidden=false;$('skip').hidden=true;teacherLine='';$('call').hidden=true;start=performance.now();origin=start;S.reset();show()}
function nextBrief(){if(mode!=='briefing')return;if(briefIndex>=briefing.length){startExam();return}const line=briefing[briefIndex++];say(line.text,line.ms)}
function beginBrief(){opening=null;mode='briefing';$('app').dataset.view='briefing';$('quiz').hidden=true;$('skip').hidden=false;briefIndex=0;origin=performance.now();S.reset();nextBrief()}
function hud(){H.update({stage,total:Q.length,compact:true});H.timer(C.timerText(mode==='play'?performance.now()-start:finishTime))}
function milestone(n){if(teacher[n])say(teacher[n],n===1?5000:3500);if(n===5)audio.sfx('wind-gust');if(n===7||n===10){audio.tone('sine',520,820,1.0,.10);audio.tone('sine',820,520,1.0,.10,1)}if(n===9||n===11||n===14||n===15){audio.sfx('heavy-land');audio.hiss(380,1.1,.12);audio.tone('triangle',85,32,.8,.10)}if(n===11)audio.sfx('rattle')}
function show(){if(stage===Q.length){finishTime=performance.now()-start;mode='ending';$('app').dataset.view='ending';$('quiz').hidden=true;busy=true;endStart=performance.now();endAt=endStart+7200;punch=false;$('skip').hidden=false;say('시험 끝! 펜 놓고 답안지 걷으세요.',2100);audio.sfx('page');audio.stopMotor();return}busy=false;const q=Q[stage];U.renderQuestion(q.prompt,C.shuffle([...q.options]),answer);milestone(stage+1);hud()}
function answer(btn,value){if(mode!=='play'||busy)return;busy=true;const q=Q[stage],ok=value===q.answer;C.answerState($('answers'),btn,ok);if(ok)correct++;else{wrong++;for(const a of $('answers').children)if(a.textContent===q.answer)a.classList.add('right')}audio.sfx(ok?'correct':'wrong');$('feedback').textContent=ok?'Correct.':q.why;nextAt=performance.now()+(ok?500:1500)}
function begin(){if(!ready)return;mode='intro';$('app').dataset.view='intro';$('menu').hidden=true;$('quiz').hidden=true;$('finish').hidden=true;stage=wrong=correct=0;busy=false;nextAt=0;sceneTime=0;last=0;origin=performance.now();S.reset();nextScratch=0;nextSiren=0;punch=false;sound(true);opening=U.createOpening('school11',beginBrief);hud()}
function results(){if(mode!=='ending')return;mode='finish';$('skip').hidden=true;$('call').hidden=true;sound(false);const acc=Math.round(correct/Q.length*100);C.finish('',undefined,{level:'school11',timeMs:finishTime,rawMs:finishTime,accuracy:acc,mistakes:wrong,restarts:0,points:acc,stars:correct===15?3:correct>=12?2:correct>=8?1:0,mission:true});$('result-grammar').textContent='기말고사 · 킬러문항 15개';$('result-grammar').hidden=false;$('finish').querySelector('h1').textContent=correct+' / 15 CORRECT';$('result-ranking-status').textContent='Standalone playtest · no ranking recorded.';$('result-continue').href='../city/?district=school';$('again').hidden=false;$('again').onclick=()=>location.reload()}
$('girl').onclick=()=>{selected='girl';$('girl').setAttribute('aria-pressed','true');$('boy').setAttribute('aria-pressed','false')};$('boy').onclick=()=>{selected='boy';$('boy').setAttribute('aria-pressed','true');$('girl').setAttribute('aria-pressed','false')};
$('start').onclick=begin;$('reset').onclick=()=>location.reload();$('map-return').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();sound(false);location.assign('../city/?district=school')},true);
$('sound').onclick=()=>{audioState.soundOn=!audioState.soundOn;H.sound(audioState.soundOn);sound(mode!=='menu'&&mode!=='finish')};$('skip').onclick=()=>{if(mode==='briefing')startExam();else if(mode==='ending')results()};
document.querySelectorAll('[data-preview]').forEach(b=>b.onclick=()=>{preview=Number(b.dataset.preview);S.reset();if(ready)say('Scene preview · question '+preview,1700)});
document.addEventListener('keydown',e=>{if(mode==='play'&&!busy&&['1','2','3'].includes(e.key))$('answers').children[+e.key-1]?.click()});
document.addEventListener('visibilitychange',()=>sound(!document.hidden&&mode!=='menu'&&mode!=='finish'));window.addEventListener('pagehide',()=>sound(false));
function loop(now){try{
 if(now-last>=32){last=now;const n=mode==='menu'?preview:Math.min(15,stage+1),t=(now-origin)/1000;
 S.render(g,n,t,selected,mode==='ending',mode!=='menu'&&!!teacherLine&&now<lineUntil&&!punch);
 if(mode==='play'&&audioState.soundOn&&!document.hidden){if(now>=nextScratch){audio.hiss(1900,.12,.023);nextScratch=now+450+Math.random()*650}if(n>=7&&n<13&&now>=nextSiren){audio.tone('sine',400,620,1.15,.026);audio.tone('sine',620,400,1.15,.026,1.15);nextSiren=now+5600}audio.motorLevel(n>=11?.12:n>=7?.045:0)}
 if(mode==='ending'){if(now-endStart>4100&&!punch){punch=true;say('쌤, 이거 수행평가에도 들어가요?',2100)}if(now>endAt-900){g.save();g.fillStyle='rgba(0,0,0,'+Math.min(1,Math.max(0,(now-endAt+900)/900))+')';g.fillRect(0,0,canvas.width,canvas.height);g.restore()}}
 if(teacherLine&&now>=lineUntil){teacherLine='';$('call').hidden=true;if(mode==='briefing')nextBrief()}
 if(mode==='intro'&&opening?.frame(now).t>=1)opening.finish();
 if(mode==='play'){hud();if(busy&&nextAt&&now>=nextAt){nextAt=0;stage++;show()}}
 if(mode==='ending'&&now>=endAt)results()
 }requestAnimationFrame(loop)
 }catch(e){console.error(e);$('load').textContent='Rendering error: '+e.message;$('call').textContent='Rendering error: '+e.message;$('call').hidden=false;sound(false)}}
 S.prepare().then(()=>{ready=true;$('start').disabled=false;$('load').textContent='Ready · 15 fixed killer questions';hud();requestAnimationFrame(loop)}).catch(e=>{$('load').textContent='Artwork failed: '+e.message;console.error(e)});
})();
