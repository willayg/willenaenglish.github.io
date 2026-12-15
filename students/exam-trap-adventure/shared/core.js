/* Shared game utilities. Level-specific rules and scene timing remain local. */
(function(global){'use strict';
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function timerText(t){let s=Math.floor(t/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
/* Opt-in gameplay clock. A blocking conversation holds a pause lease; stale or
   duplicate releases cannot resume a restarted/stopped clock. */
function createMissionClock(now=()=>performance.now()){
 let total=0,since=null,running=false,leases=new Set();
 const elapsed=()=>total+(since===null?0:Math.max(0,now()-since));
 function start(){total=0;leases=new Set();running=true;since=now()}
 function pause(){
  if(!running)return ()=>{};
  const lease=Symbol('pause');if(!leases.size){total=elapsed();since=null}leases.add(lease);
  return ()=>{if(!leases.delete(lease)||!running)return;if(!leases.size)since=now()};
 }
 function stop(){total=elapsed();since=null;running=false;leases.clear();return total}
 return Object.freeze({start,pause,elapsed,stop});
}
function fitCamera(state,isCinematic,stair,dt,encounter=null){
 const world=state.cv.parentElement;const w=world&&world.clientWidth||800,h=world&&world.clientHeight||450;
 const ratio=isCinematic?800/450:Math.max(.45,Math.min(3.4,w/h));
 const tablet=typeof window.matchMedia==='function'&&window.matchMedia("(min-width: 600px) and (min-height: 460px) and (pointer: coarse), (min-width: 600px) and (min-height: 460px) and (max-aspect-ratio: 3/2)").matches;
 const portrait=tablet?ratio<1.12:typeof window.matchMedia==='function'?window.matchMedia('(orientation: portrait)').matches:ratio<1.12;
 // Pull back in portrait so the player can see approaching enemies and the next landing.
 const portraitHeight=Math.max(stair?580:520,Math.min(650,390/ratio));
 const baseHeight=isCinematic?450:portrait?portraitHeight:stair?455:395;
 const encounterHeight=encounter?Math.min(portrait?900:590,(encounter.span+145)/ratio):0;
 const targetHeight=isCinematic?450:Math.max(baseHeight,encounterHeight);
 const key=(isCinematic?'movie':'game')+':'+w+':'+h;
 const resized=key!==state.viewKey;
 if(resized){state.viewKey=key;state.viewRatio=ratio;state.cameraHeight=isCinematic?450:state.cameraHeight;
  const dw=isCinematic?1200:Math.min(1500,Math.max(600,Math.round(w*1.5)));
  const dh=isCinematic?675:Math.round(dw/ratio);
  // Cap high-DPI backing pixels on tall phones, without changing aspect.
  const shrink=Math.min(1,1440/Math.max(dw,dh));state.cv.width=Math.max(1,Math.round(dw*shrink));state.cv.height=Math.max(1,Math.round(dh*shrink));
 }
 const oldW=state.VW,oldH=state.VH;
 const zoomRate=targetHeight>state.cameraHeight?10:3.7;
 state.cameraHeight=isCinematic?450:state.cameraHeight+(targetHeight-state.cameraHeight)*Math.min(1,dt*zoomRate);
 state.VH=isCinematic?450:state.cameraHeight;state.VW=isCinematic?800:state.VH*state.viewRatio;
 // Keep the same screen anchor through changes of zoom and aspect.
 if(!isCinematic&&!state.cameraSnap){state.camX-=(state.VW-oldW)*.5;state.camY-=(state.VH-oldH)*.76;}
 state.g.setTransform(state.cv.width/state.VW,0,0,state.cv.height/state.VH,0,0);state.g.imageSmoothingEnabled=false;
}
function makeQuestions(bank,kind){return (kind==='be'?shuffle(bank):bank).map(([prompt,correct,...wrong])=>({prompt,correct,options:shuffle(kind==='be'?(prompt.startsWith('___')?['Am','Is','Are']:['am','is','are']):[correct,...wrong])}));}
function accuracy(correct,errors){return Math.round(100*correct/Math.max(1,correct+errors))}
function answerState(container,button,ok,audio){for(const b of container.children)b.disabled=true;button.classList.add(ok?'right':'wrong');audio?.feedback(ok?'correct':'wrong');}
function retry(container){for(const b of container.children){b.disabled=false;b.classList.remove('wrong')}}
/* Completion UI: scoring policy and ranking provider are intentionally separate. */
const grammarByLevel=Object.freeze({school11:'기말고사 · 킬러문항 15개',school12a:'There Is / There Are · 존재 구문',school12b:'Can / Could / Be Able To',y1:'be동사의 현재형',j1:'be동사의 현재형',y2:'일반동사의 현재형',j2:'명령문',y3:'현재진행형',j3:'일반동사의 부정문과 의문문',j4:'must / have to',y4:'must / have to',y5:'기말고사 · 종합 복습',j5:'기말고사 · 종합 복습'});
// One provisional mission score policy. These are arcade scores, not account rewards.
const MISTAKE_PENALTY_MS=5000,RESULT_FADE_MS=650;
function adjustedTime(rawMs,mistakes=0){return Math.max(0,Number(rawMs)||0)+Math.max(0,Math.floor(Number(mistakes)||0))*MISTAKE_PENALTY_MS}
function missionStats({level,rawMs,questions,mistakes=0,restarts=0,attemptMode='retry'}){
 if(!Number.isFinite(rawMs)||rawMs<0||!Number.isInteger(questions)||questions<1||!Number.isInteger(mistakes)||mistakes<0||!Number.isInteger(restarts)||restarts<0)throw new TypeError('Invalid mission results');
 // Fixed one-chance exams retain exam percentage, not retry-based arcade accuracy.
 if(attemptMode==='fixed'){if(mistakes>questions)throw new TypeError('Too many mistakes for a fixed exam');const correct=questions-mistakes,ratio=correct/questions,acc=Math.round(ratio*100);return {level,timeMs:rawMs,rawMs,penaltyMs:0,accuracy:acc,mistakes,restarts,points:2*correct,stars:Math.max(0,5-mistakes),mission:true};}
 const ratio=questions/(questions+mistakes),acc=Math.round(ratio*100);
 return {level,timeMs:adjustedTime(rawMs,mistakes),rawMs,penaltyMs:mistakes*MISTAKE_PENALTY_MS,accuracy:acc,mistakes,restarts,points:2*questions,stars:Math.max(0,5-mistakes),mission:true};
}
const guestTimeKey=id=>'exam-trap-ch1-guest-best-v1:'+id;
function guestRecord(id){
 try{const r=JSON.parse(localStorage.getItem(guestTimeKey(id))||'null');return Number.isFinite(r?.adjusted_ms)&&r.adjusted_ms>0?r:null}catch(_){return null}
}
function saveGuestRecord(stats){
 const p=new URLSearchParams(location.search),P=global.ExamTrapPilot;
 if(P?.requested||p.get('playtest')==='1'||(p.get('story')!=='1'&&p.get('map')!=='1'))return;
 if(!global.ExamTrapStory?.stages?.[stats.level]&&!global.ExamTrapCentral?.stages?.[stats.level])return;
 const ms=Math.max(1,Math.round(stats.timeMs));
 if(!Number.isFinite(ms))return;
 try{const old=guestRecord(stats.level);if(!old||ms<old.adjusted_ms)localStorage.setItem(guestTimeKey(stats.level),JSON.stringify({adjusted_ms:ms,mistakes:stats.mistakes}))}catch(_){}
}
function finishMission(input){
 const stats=missionStats(input);saveGuestRecord(stats);finish('',undefined,stats);
 const ending=global.ExamTrapCentral?.endingHref?.(input.level);
 if(ending){
  const next=document.getElementById('result-continue'),brand=document.querySelector('#finish .report-brand'),again=document.getElementById('again');
  if(next)next.href=ending;
  if(brand)brand.textContent='CHAPTER 1 CLEAR · 13 / 13';
  if(again)again.hidden=true;
 }
 global.ExamTrapPilot?.finishResult(input);return stats;
}
let completionConfig=null,animation=0;
function mountFinish(config){
 completionConfig=config;
 const root=document.getElementById('finish');
 root.className='panel exam-results';
 root.innerHTML='<div class="results-inner"><div class="results-heading"><div class="report-brand">EXAM TRAP ADVENTURE</div><div class="results-check" aria-hidden="true">✓</div><h1>MISSION CLEARED</h1><p id="result-grammar" class="results-grammar" hidden></p><p id="result-test" class="results-test" hidden>PLAYTEST · NO REWARDS</p></div><div class="report-grade" hidden><strong id="result-grade">—</strong><div><small>등급 / GRADE</small><b id="report-score">—</b><span> / 100</span></div></div><div class="results-stars" hidden aria-label="별 점수 미정"></div><div class="results-metrics"><div class="results-primary"><small>기록 · TIME</small><strong id="result-time">—</strong><p id="result-penalty" class="results-penalty" hidden></p></div><div class="results-primary"><small>ACCURACY</small><strong id="result-accuracy">—</strong><div class="results-bar"><i></i></div></div><div><small>오답 · MISTAKES</small><strong id="result-mistakes">—</strong></div><div><small>재시도 · RESTARTS</small><strong id="result-restarts">—</strong></div><div id="result-points-box" hidden><small id="result-points-label">POINTS</small><strong id="result-points">—</strong></div></div><p id="result" hidden></p><p id="rewardResult" hidden></p><section class="results-ranking"><h2>TOP 5 <span>BEST TIMES</span></h2><ol id="result-ranking"></ol><p id="result-ranking-status">아직 랭킹 기록이 없습니다.</p></section><a id="result-continue" class="results-continue" href="../map/">계속하기 · CONTINUE <span>→</span></a><button id="again" type="button" class="results-replay" hidden>↻ 다시 하기</button></div>';
 if(!document.getElementById('exam-results-style')){const css=document.createElement('style');css.id='exam-results-style';css.textContent=`

#finish.exam-results{position:fixed;inset:0;z-index:10000;width:100%;max-width:none;height:100%;max-height:none;margin:0;padding:clamp(14px,3vw,30px);border:0;border-radius:0;background:#10171b;color:#f4f0e7;overflow:auto;display:flex;align-items:safe center;justify-content:safe center;box-sizing:border-box;animation:results-black .45s ease both}
#finish.exam-results[hidden],#finish.exam-results [hidden]{display:none!important}
.results-inner{width:min(100%,520px);text-align:center;padding:12px 0 max(12px,env(safe-area-inset-bottom));animation:results-reveal .35s .25s ease both}
.results-check{display:grid;place-items:center;width:42px;height:42px;margin:0 auto 12px;border:1px solid #81b39c;border-radius:50%;color:#9cdbb4;background:#22382e;font-size:25px;font-weight:900}
#finish.exam-results h1{font:950 italic clamp(29px,6vw,46px)/1.05 system-ui;letter-spacing:-.045em;color:#ffe0a1;margin:0}
#finish.exam-results .results-grammar{font:800 clamp(17px,3.6vw,24px)/1.35 system-ui;color:#dce2da;margin:7px 0 0;word-break:keep-all}
.results-test{font-size:10px;letter-spacing:.12em;color:#a9bcb4;margin:9px 0 0}.results-stars{font-size:34px;color:#ffd16c;letter-spacing:.1em;margin-top:12px}
.results-metrics{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:22px 0 14px;text-align:left}
.results-metrics>div{background:#202c31;border:1px solid #36474c;border-radius:8px;padding:12px 15px;min-width:0}
.results-metrics small{display:block;font:800 10px system-ui;letter-spacing:.14em;color:#b6c6c3}
.results-metrics strong{display:block;font:900 clamp(22px,5vw,34px)/1.2 system-ui;color:#f1eee5;font-variant-numeric:tabular-nums;margin-top:4px}
.results-metrics .results-primary strong{font-size:clamp(32px,7vw,48px);color:#ffe0a1}
.results-metrics #result-accuracy{color:#a7d8b9}.results-bar{height:4px;border-radius:3px;background:#42534f;margin-top:6px;overflow:hidden}.results-bar i{display:block;height:100%;width:0;background:#9bd5ae;transition:width .65s ease}
#finish.exam-results #result,#finish.exam-results #rewardResult{font-size:13px;color:#b6c6c3;margin:8px 0;line-height:1.4}
.results-ranking{text-align:left;border-top:1px solid #39464a;padding:13px 0 8px;margin:0}
.results-ranking h2{display:flex;justify-content:space-between;align-items:center;font-size:12px;letter-spacing:.13em;color:#f1dfb9;margin:0 0 8px}.results-ranking h2 span{font-size:10px;color:#9eaea9}
.results-ranking ol{padding:0;list-style:none;margin:0}.results-ranking li{display:grid;grid-template-columns:30px 1fr auto;gap:8px;padding:7px 2px;border-bottom:1px solid #293b40;font-variant-numeric:tabular-nums;font-size:13px;color:#f1eee5}
#result-ranking-status{font-size:12px;color:#abb8b5;margin:5px 0}
#finish .results-continue{display:flex;align-items:center;justify-content:space-between;color:#172824!important;background:#efcc8a!important;font:900 17px system-ui;letter-spacing:.06em;text-decoration:none;padding:14px 18px!important;margin:14px 0 0;border:0;border-radius:7px;width:100%;box-sizing:border-box}
#finish .results-continue:hover,#finish .results-continue:focus-visible{background:#ffe0a1!important}
/* The fixed results panel itself performs the genuine scene-to-black fade.
   Keep gameplay frozen underneath until the screen is opaque. */
#finish.exam-results.mission-result{animation:mission-black .95s ease both;background:#10171b}
#finish.exam-results.mission-result .results-inner{animation:results-reveal .35s .65s both;visibility:visible}
#finish.exam-results.mission-result .results-continue{animation:mission-controls .01s .65s both}
#finish.exam-results.mission-result .results-stars span{display:inline-block;animation:mission-star .26s both;animation-delay:calc(.75s + var(--star-index)*.18s)}
.results-penalty{font:600 11px/1.35 system-ui;color:#e7bb94;margin:4px 0 0}
@keyframes mission-black{0%{background:transparent}68.421%{background:#000}100%{background:#10171b}}
@keyframes mission-controls{from{visibility:hidden}to{visibility:visible}}
@keyframes mission-star{from{opacity:0;transform:scale(.55)}to{opacity:1;transform:scale(1)}}
@keyframes results-black{from{background:#000}to{background:#10171b}}@keyframes results-reveal{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(orientation:landscape) and (max-height:520px){.results-inner{width:min(100%,720px);display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;align-items:center}.results-heading{grid-column:1}.results-stars{grid-column:1}.results-metrics{grid-column:2;grid-row:1/span 2;margin:0}.results-ranking{grid-column:1}.results-continue{grid-column:2}.results-check{display:none}}
@media(prefers-reduced-motion:reduce){#finish.exam-results,#finish.exam-results.mission-result,#finish.exam-results.mission-result .results-inner,#finish.exam-results.mission-result .results-continue,#finish.exam-results.mission-result .results-stars span,.results-inner{animation:none}.results-bar i{transition:none}}

/* Retro paper report card, scoped to mission results. Legacy non-mission results stay compatible. */
#finish.exam-results .report-brand,#finish.exam-results .report-grade{display:none}
#finish.exam-results.mission-result{background:#29383e}
#finish.exam-results.mission-result .results-inner{box-sizing:border-box;width:min(100%,480px);padding:18px;background:#eee7d0;border:4px solid #b5aa8e;box-shadow:inset 0 0 0 2px #fff7e1;color:#293b42;font-family:ui-monospace,monospace;display:block;text-align:center}
#finish.exam-results.mission-result .report-brand{display:block;font-size:10px;letter-spacing:.17em;color:#4d5c60;margin-bottom:7px}
#finish.exam-results.mission-result h1{font:900 clamp(23px,5vw,30px)/1.15 system-ui;letter-spacing:.2em;color:#293b42}
#finish.exam-results.mission-result .results-check,#finish.exam-results.mission-result .results-metrics>div:nth-child(2){display:none!important}
#finish.exam-results.mission-result .results-stars{font-size:30px;letter-spacing:.10em;color:#a87916;margin:0 0 13px;line-height:1.2;text-shadow:0 1px 0 #fff6d6}
#finish.exam-results.mission-result .results-stars .star-empty{color:#9a9988;text-shadow:none}
#finish.exam-results.mission-result #result-points-box{background:#f1e4bd}
#finish.exam-results.mission-result #result-points-box strong{color:#775313}
#finish.exam-results.mission-result .results-grammar{color:#52605d;font:700 13px/1.4 system-ui;margin:5px 0 0}
#finish.exam-results.mission-result .results-test{color:#65716b;font-size:10px}
#finish.exam-results.mission-result .report-grade{display:flex;align-items:center;justify-content:center;gap:24px;padding:13px 0;margin:13px 0;border-block:2px solid #777d71;text-align:left}
#finish.exam-results.mission-result #result-grade{display:block;border:4px double #a43f37;color:#a43f37;font:900 72px/.95 ui-monospace,monospace;padding:5px 18px;transform:rotate(-5deg)}
#finish.exam-results.mission-result .report-grade small{display:block;font-size:11px;letter-spacing:.12em;margin-bottom:4px}
#finish.exam-results.mission-result #report-score{font:900 32px/1.1 ui-monospace,monospace}
#finish.exam-results.mission-result .report-grade span{font-size:14px}
#finish.exam-results.mission-result .results-metrics{display:flex;flex-direction:column;gap:0;margin:0 0 14px;border:1px solid #9b9c8b;border-bottom:0}
#finish.exam-results.mission-result .results-metrics>div{display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;background:#e5dfc9;border:0;border-bottom:1px solid #9b9c8b;border-radius:0;padding:8px 10px}
#finish.exam-results.mission-result .results-metrics small{font:800 12px system-ui;color:#45544e;letter-spacing:.04em}
#finish.exam-results.mission-result .results-metrics strong{font:900 18px/1.2 ui-monospace,monospace;color:#293b42;margin:0}
#finish.exam-results.mission-result .results-penalty{grid-column:1/-1;text-align:right;color:#9b4a3d;margin:0;font-size:10px}
#finish.exam-results.mission-result .results-ranking{border:1px solid #9b9c8b;padding:0;margin:0}
#finish.exam-results.mission-result .results-ranking h2{background:#384e55;color:#fff4da;padding:8px;margin:0}
#finish.exam-results.mission-result .results-ranking h2 span{color:#e2dfcf}
#finish.exam-results.mission-result .results-ranking li{color:#293b42;border-color:#b5aa8e;padding:7px 8px}
#finish.exam-results.mission-result #result-ranking-status{color:#65716b;padding:10px;margin:0}
#finish.exam-results.mission-result .results-continue{border:2px solid #293b42;border-radius:0;background:#e6c375!important;box-shadow:0 3px #9b824b;color:#293b42!important;font:900 15px system-ui;padding:11px 12px!important;margin-top:14px}
#finish.exam-results.mission-result .results-replay{width:100%;margin-top:10px;border:2px solid #293b42;border-radius:0;background:#ddd8c4;color:#293b42;font:800 14px system-ui;padding:9px;min-height:40px}
#finish.exam-results.mission-result #result,#finish.exam-results.mission-result #rewardResult{color:#45544e}
@keyframes mission-black{0%{background:transparent}68.421%{background:#000}100%{background:#29383e}}
@media(orientation:landscape) and (max-height:520px){
#finish.exam-results.mission-result .results-inner{width:min(100%,700px);display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;padding:12px;align-items:center}
#finish.exam-results.mission-result .results-heading{grid-column:1;grid-row:1}
#finish.exam-results.mission-result .report-grade{grid-column:1;grid-row:2;margin:0;padding:8px 0}
#finish.exam-results.mission-result #result-grade{font-size:55px}
#finish.exam-results.mission-result .results-metrics{grid-column:2;grid-row:1/span 2;margin:0}
#finish.exam-results.mission-result .results-stars{grid-column:1;grid-row:3;margin:0;font-size:24px}
#finish.exam-results.mission-result .results-ranking{grid-column:1;grid-row:4/span 2}
#finish.exam-results.mission-result .results-continue{grid-column:2;grid-row:3;margin:0}
#finish.exam-results.mission-result .results-replay{grid-column:2;grid-row:4;margin:0}
}
`;document.head.append(css);}
}
function countPoints(value,delay=0){const el=document.getElementById('result-points');cancelAnimationFrame(animation);if(!Number.isFinite(value)){el.textContent='—';return}el.textContent='0';const start=performance.now()+delay;function frame(now){const p=Math.max(0,Math.min(1,(now-start)/850));el.textContent=String(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)animation=requestAnimationFrame(frame)}if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)el.textContent=String(value);else animation=requestAnimationFrame(frame);}
function renderRanking(rows){const list=document.getElementById('result-ranking'),status=document.getElementById('result-ranking-status');list.replaceChildren();const valid=Array.isArray(rows)?rows.filter(r=>r&&typeof r.name==='string'&&Number.isFinite(r.timeMs)&&r.timeMs>=0).slice(0,5):[];status.hidden=valid.length>0;for(const [i,r] of valid.entries()){const li=document.createElement('li');for(const value of [String(Number.isInteger(r.rank)?r.rank:i+1),r.name,Number.isInteger(r.examCorrect)?timerText(r.timeMs)+' · '+r.examCorrect+'/15':timerText(r.timeMs)]){const s=document.createElement('span');s.textContent=value;li.append(s)}list.append(li)}}
function finish(result,reward,stats={}){
 const quiz=document.getElementById('quiz'),root=document.getElementById('finish'),mission=stats.mission===true;
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('mission-result',mission);
 if(mission&&!reduce){setTimeout(()=>{if(!root.hidden)quiz.hidden=true},RESULT_FADE_MS)}else quiz.hidden=true;
 const grammar=document.getElementById('result-grammar');const topic=grammarByLevel[stats.level]||'';grammar.textContent=topic;grammar.hidden=!topic;root.hidden=false;
 const params=new URLSearchParams(location.search),test=params.get('playtest')==='1';
 const chapterCleared=!test&&params.get('story')==='1'&&['school12a','school12b'].includes(stats.level)&&global.ExamTrapCentral?.chapterClear();const brand=root.querySelector('.report-brand');if(brand)brand.textContent=chapterCleared?'CHAPTER 1 CLEAR · 13 / 13':'EXAM TRAP ADVENTURE';
 const rewardEl=document.getElementById('rewardResult');rewardEl.hidden=!reward||test;rewardEl.textContent=test?'':reward||'';
 const resultEl=document.getElementById('result');resultEl.textContent=result;resultEl.hidden=true;
 const numeric=(v,pattern)=>Number.isFinite(v)?v:(()=>{const m=String(result||'').match(pattern);return m?Number(m[1]):null})();
 const acc=numeric(stats.accuracy,/(\d+)\s*% accuracy/),errors=numeric(stats.mistakes,/(\d+)\s*mistakes/),restarts=numeric(stats.restarts,/(\d+)\s*restarts/);
 document.getElementById('result-time').textContent=Number.isFinite(stats.timeMs)?timerText(stats.timeMs):'—';
 const penalty=document.getElementById('result-penalty');penalty.hidden=!mission||!stats.penaltyMs;penalty.textContent=mission&&stats.penaltyMs?'+'+(stats.penaltyMs/1000)+'s mistake penalty':'';
 document.getElementById('result-accuracy').textContent=acc===null?'—':Math.max(0,Math.min(100,acc))+'%';
 root.querySelector('.results-bar i').style.width=(acc===null?0:Math.max(0,Math.min(100,acc)))+'%';
 document.getElementById('result-mistakes').textContent=errors===null?'—':String(errors);
 document.getElementById('result-restarts').textContent=restarts===null?'—':String(restarts);
 document.getElementById('result-test').hidden=!test;
 document.getElementById('result-points-label').textContent=mission?(global.ExamTrapPilot?.active&&global.ExamTrapPilot?.legacy?'포인트 · WILLENA POINTS':'포인트 · GAME POINTS'):'POINTS';
 const hasPoints=Number.isFinite(stats.points);
 document.getElementById('result-points-box').hidden=(!mission&&test)||!hasPoints;
 // Mission points are already final. Render them before the report is read, even if animation frames are delayed.
 if(mission){cancelAnimationFrame(animation);document.getElementById('result-points').textContent=hasPoints?String(stats.points):'—'}
 else if(!test&&hasPoints)countPoints(stats.points);
 const stars=root.querySelector('.results-stars'),maxStars=mission?5:3,n=Number.isInteger(stats.stars)?Math.max(0,Math.min(maxStars,stats.stars)):null;stars.hidden=(!mission&&test)||n===null;stars.replaceChildren();if(n!==null)for(let i=0;i<maxStars;i++){const star=document.createElement('span');star.textContent=i<n?'★':'☆';if(i>=n)star.className='star-empty';star.style.setProperty('--star-index',i);stars.append(star)}stars.setAttribute('aria-label',n===null?'별 점수 미정':n+' / '+maxStars);
 const heading=root.querySelector('h1');if(heading)heading.textContent=mission?'성 적 표':completionConfig?.heading||'MISSION CLEARED';const report=root.querySelector('.report-grade');report.hidden=!mission;const score=mission?acc:Number.isFinite(stats.points)?Math.max(0,Math.min(100,stats.points)):acc;document.getElementById('result-grade').textContent=score===null?'—':score>=90?'A':score>=80?'B':score>=70?'C':score>=60?'D':'E';document.getElementById('report-score').textContent=score===null?'—':String(Math.round(score));const again=document.getElementById('again');if(completionConfig?.replay){again.hidden=false;again.onclick=()=>location.reload()}const story=params.get('story')==='1';document.getElementById('result-continue').href=completionConfig?.returnHref||(mission&&!!global.ExamTrapCentral?.stages?.[stats.level]?'../city/?district=school':test?'../map/?district=1':story?'../map/?story=1':'../map/');
 renderRanking([]);const rank=document.getElementById('result-ranking-status');rank.textContent=test?'테스트 플레이는 랭킹에 기록되지 않습니다.':typeof global.ExamTrapRanking==='function'?'랭킹 불러오는 중…':'랭킹 준비 중';
 if(!test&&typeof global.ExamTrapRanking==='function'){Promise.resolve().then(()=>global.ExamTrapRanking(stats.level)).then(rows=>{if(!root.hidden){rank.textContent='아직 랭킹 기록이 없습니다.';renderRanking(rows)}}).catch(()=>{rank.textContent='랭킹을 불러올 수 없습니다.'});}

}
global.ExamTrapCore=Object.freeze({shuffle,timerText,fitCamera,makeQuestions,accuracy,answerState,retry,mountFinish,finish,finishMission,missionStats,guestRecord,adjustedTime,renderRanking,createMissionClock});})(window);