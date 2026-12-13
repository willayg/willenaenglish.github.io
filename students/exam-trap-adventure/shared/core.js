/* Shared game utilities. Level-specific rules and scene timing remain local. */
(function(global){'use strict';
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function timerText(t){let s=Math.floor(t/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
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
function answerState(container,button,ok){for(const b of container.children)b.disabled=true;button.classList.add(ok?'right':'wrong');}
function retry(container){for(const b of container.children){b.disabled=false;b.classList.remove('wrong')}}
/* Completion UI: scoring policy and ranking provider are intentionally separate. */
const grammarByLevel=Object.freeze({school11:'기말고사 · 킬러문항 15개',y1:'be동사의 현재형',j1:'be동사의 현재형',y2:'일반동사의 현재형',j2:'명령문',y3:'현재진행형',j3:'일반동사의 부정문과 의문문',j4:'must / have to',y4:'must / have to',y5:'기말고사 · 종합 복습',j5:'기말고사 · 종합 복습'});
// One provisional mission score policy. These are arcade scores, not account rewards.
const MISTAKE_PENALTY_MS=5000,RESULT_FADE_MS=650;
function adjustedTime(rawMs,mistakes=0){return Math.max(0,Number(rawMs)||0)+Math.max(0,Math.floor(Number(mistakes)||0))*MISTAKE_PENALTY_MS}
function missionStats({level,rawMs,questions,mistakes=0,restarts=0,attemptMode='retry'}){
 if(!Number.isFinite(rawMs)||rawMs<0||!Number.isInteger(questions)||questions<1||!Number.isInteger(mistakes)||mistakes<0||!Number.isInteger(restarts)||restarts<0)throw new TypeError('Invalid mission results');
 // Fixed one-chance exams retain exam percentage, not retry-based arcade accuracy.
 if(attemptMode==='fixed'){if(mistakes>questions)throw new TypeError('Too many mistakes for a fixed exam');const correct=questions-mistakes,ratio=correct/questions,acc=Math.round(ratio*100);return {level,timeMs:rawMs,rawMs,penaltyMs:0,accuracy:acc,mistakes,restarts,points:acc,stars:mistakes===0?3:ratio>=.8?2:ratio>=8/15?1:0,mission:true};}
 const ratio=questions/(questions+mistakes),acc=Math.round(ratio*100);
 return {level,timeMs:adjustedTime(rawMs,mistakes),rawMs,penaltyMs:mistakes*MISTAKE_PENALTY_MS,accuracy:acc,mistakes,restarts,points:acc,stars:mistakes===0?3:ratio>=.80?2:1,mission:true};
}
function finishMission(input){const stats=missionStats(input);finish('',undefined,stats);return stats}
let completionConfig=null,animation=0;
function mountFinish(config){
 completionConfig=config;
 const root=document.getElementById('finish');
 root.className='panel exam-results';
 root.innerHTML='<div class="results-inner"><div class="results-heading"><div class="results-check" aria-hidden="true">✓</div><h1>MISSION CLEARED</h1><p id="result-grammar" class="results-grammar" hidden></p><p id="result-test" class="results-test" hidden>PLAYTEST · NO REWARDS</p></div><div class="results-stars" hidden aria-label="별 점수 미정"></div><div class="results-metrics"><div class="results-primary"><small>TIME</small><strong id="result-time">—</strong><p id="result-penalty" class="results-penalty" hidden></p></div><div class="results-primary"><small>ACCURACY</small><strong id="result-accuracy">—</strong><div class="results-bar"><i></i></div></div><div><small>MISTAKES</small><strong id="result-mistakes">—</strong></div><div><small>RESTARTS</small><strong id="result-restarts">—</strong></div><div id="result-points-box" hidden><small id="result-points-label">POINTS</small><strong id="result-points">—</strong></div></div><p id="result" hidden></p><p id="rewardResult" hidden></p><section class="results-ranking"><h2>TOP 5 <span>BEST TIMES</span></h2><ol id="result-ranking"></ol><p id="result-ranking-status">아직 랭킹 기록이 없습니다.</p></section><a id="result-continue" class="results-continue" href="../map/">CONTINUE <span>→</span></a><button id="again" type="button" class="results-replay" hidden>PLAY AGAIN</button></div>';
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
`;document.head.append(css);}
}
function countPoints(value,delay=0){const el=document.getElementById('result-points');cancelAnimationFrame(animation);if(!Number.isFinite(value)){el.textContent='—';return}el.textContent='0';const start=performance.now()+delay;function frame(now){const p=Math.max(0,Math.min(1,(now-start)/850));el.textContent=String(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)animation=requestAnimationFrame(frame)}if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)el.textContent=String(value);else animation=requestAnimationFrame(frame);}
function renderRanking(rows){const list=document.getElementById('result-ranking'),status=document.getElementById('result-ranking-status');list.replaceChildren();const valid=Array.isArray(rows)?rows.filter(r=>r&&typeof r.name==='string'&&Number.isFinite(r.timeMs)&&r.timeMs>=0).slice(0,5):[];status.hidden=valid.length>0;for(const [i,r] of valid.entries()){const li=document.createElement('li');for(const value of [String(i+1),r.name,timerText(r.timeMs)]){const s=document.createElement('span');s.textContent=value;li.append(s)}list.append(li)}}
function finish(result,reward,stats={}){
 const quiz=document.getElementById('quiz'),root=document.getElementById('finish'),mission=stats.mission===true;
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 root.classList.toggle('mission-result',mission);
 if(mission&&!reduce){setTimeout(()=>{if(!root.hidden)quiz.hidden=true},RESULT_FADE_MS)}else quiz.hidden=true;
 const grammar=document.getElementById('result-grammar');const topic=grammarByLevel[stats.level]||'';grammar.textContent=topic;grammar.hidden=!topic;root.hidden=false;
 const params=new URLSearchParams(location.search),test=params.get('playtest')==='1';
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
 document.getElementById('result-points-label').textContent=mission?'MISSION SCORE / 100':'POINTS';
 document.getElementById('result-points-box').hidden=(!mission&&test)||!Number.isFinite(stats.points);if((mission||!test)&&Number.isFinite(stats.points))countPoints(stats.points,mission&&!reduce?RESULT_FADE_MS:0);
 const stars=root.querySelector('.results-stars'),n=Number.isInteger(stats.stars)?Math.max(0,Math.min(3,stats.stars)):null;stars.hidden=(!mission&&test)||n===null;stars.replaceChildren();if(n!==null)for(let i=0;i<3;i++){const star=document.createElement('span');star.textContent=i<n?'★':'☆';star.style.setProperty('--star-index',i);stars.append(star)}stars.setAttribute('aria-label',n===null?'별 점수 미정':n+' / 3');
 const heading=root.querySelector('h1');if(heading)heading.textContent=completionConfig?.heading||'MISSION CLEARED';const again=document.getElementById('again');if(completionConfig?.replay){again.hidden=false;again.onclick=()=>location.reload()}const story=params.get('story')==='1';document.getElementById('result-continue').href=completionConfig?.returnHref||(mission&&!!global.ExamTrapCentral?.stages?.[stats.level]?'../city/?district=school':test?'../map/?district=1':story?'../map/?story=1':'../map/');
 renderRanking([]);const rank=document.getElementById('result-ranking-status');rank.textContent=test?'테스트 플레이는 랭킹에 기록되지 않습니다.':typeof global.ExamTrapRanking==='function'?'랭킹 불러오는 중…':'랭킹 준비 중';
 if(!test&&typeof global.ExamTrapRanking==='function'){Promise.resolve().then(()=>global.ExamTrapRanking(stats.level)).then(rows=>{if(!root.hidden){rank.textContent='아직 랭킹 기록이 없습니다.';renderRanking(rows)}}).catch(()=>{rank.textContent='랭킹을 불러올 수 없습니다.'});}

}
global.ExamTrapCore=Object.freeze({shuffle,timerText,fitCamera,makeQuestions,accuracy,answerState,retry,mountFinish,finish,finishMission,missionStats,adjustedTime});})(window);