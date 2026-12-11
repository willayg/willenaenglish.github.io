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
const grammarByLevel=Object.freeze({y1:'be동사의 현재형',j1:'be동사의 현재형',y2:'일반동사의 현재형',j2:'명령문',y3:'현재진행형',j3:'일반동사의 부정문과 의문문'});
let completionConfig=null,animation=0;
function mountFinish(config){
 completionConfig=config;
 const root=document.getElementById('finish');
 root.className='panel exam-results';
 root.innerHTML='<div class="results-inner"><div class="results-heading"><h1>MISSION CLEARED</h1><p id="result-grammar" class="results-grammar" hidden></p></div><div class="results-stars" aria-label="별 점수 미정">☆ ☆ ☆</div><div class="results-metrics"><div><small>POINTS</small><strong id="result-points">—</strong></div><div><small>TIME</small><strong id="result-time">—</strong></div></div><p id="result"></p><p id="rewardResult" hidden></p><section class="results-ranking"><h2>TOP 5</h2><ol id="result-ranking"></ol><p id="result-ranking-status">아직 랭킹 기록이 없습니다.</p></section><a id="result-continue" class="results-continue" href="../map/">CONTINUE <span>→</span></a><button id="again" type="button" class="results-replay" hidden>PLAY AGAIN</button></div>';
 if(!document.getElementById('exam-results-style')){const css=document.createElement('style');css.id='exam-results-style';css.textContent=`
#finish.exam-results{position:fixed;inset:0;z-index:10000;width:100%;max-width:none;height:100%;max-height:none;margin:0;padding:clamp(16px,4vw,40px);border:0;border-radius:0;background:#000;color:#fff;overflow:auto;display:grid;place-items:center;box-sizing:border-box;animation:results-black .75s ease both}
#finish.exam-results[hidden]{display:none!important}
.results-inner{width:min(100%,500px);text-align:center;animation:results-reveal .65s .65s ease both;padding:12px 0 max(12px,env(safe-area-inset-bottom))}
#finish.exam-results h1{font:950 italic clamp(32px,7vw,58px)/1 system-ui;letter-spacing:-.055em;color:#ffe2aa;margin:0 0 10px}
.results-heading{margin:0 0 8px}#finish.exam-results .results-heading h1{margin:0}#finish.exam-results .results-grammar{font:800 clamp(17px,4.2vw,26px)/1.35 system-ui,sans-serif;letter-spacing:-.035em;color:#ffe2aa;margin:8px 0 0;word-break:keep-all}.results-grammar[hidden]{display:none!important}
.results-stars{font-size:clamp(38px,10vw,65px);line-height:1.25;color:#a89a7b;letter-spacing:.08em}
.results-metrics{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:14px 0}
.results-metrics small{display:block;font:800 11px system-ui;letter-spacing:.2em;color:#aeb6c1}
.results-metrics strong{display:block;font:950 clamp(32px,7vw,52px)/1.2 system-ui;color:#ffe2aa;font-variant-numeric:tabular-nums}
#finish.exam-results #result,#finish.exam-results #rewardResult{font-size:13px;color:#aeb6c1;margin:8px 0;line-height:1.4}
.results-ranking{border-top:1px solid #34343b;margin:20px auto 12px;padding:14px 0;max-width:390px}
.results-ranking h2{font-size:13px;letter-spacing:.22em;color:#f5d9a0;margin:0 0 9px}
.results-ranking ol{padding:0;list-style:none;margin:0}
.results-ranking li{display:grid;grid-template-columns:35px 1fr auto;text-align:left;padding:6px 12px;border-bottom:1px solid #24242b;font-variant-numeric:tabular-nums;font-size:14px;color:#f2eee6}
.results-ranking li span:last-child{text-align:right}
#result-ranking-status{font-size:13px;color:#9699a1;margin:8px 0}
#finish .results-continue{display:block;color:#ffe2aa!important;background:none!important;font:900 21px system-ui;letter-spacing:.1em;text-decoration:none;padding:14px 12px!important;margin:10px auto 0;border:1px solid #eac98d;border-radius:5px;width:min(100%,300px)}
#finish .results-continue:hover,#finish .results-continue:focus-visible{background:#30291a!important}
.results-continue span{margin-left:12px}
@keyframes results-black{from{background:transparent}to{background:#000}}
@keyframes results-reveal{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){#finish.exam-results,.results-inner{animation:none}}
`;document.head.append(css);}
}
function countPoints(value){const el=document.getElementById('result-points');cancelAnimationFrame(animation);if(!Number.isFinite(value)){el.textContent='—';return}const start=performance.now();function frame(now){const p=Math.min(1,(now-start)/850);el.textContent=String(Math.round(value*(1-Math.pow(1-p,3))));if(p<1)animation=requestAnimationFrame(frame)}if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)el.textContent=String(value);else animation=requestAnimationFrame(frame);}
function renderRanking(rows){const list=document.getElementById('result-ranking'),status=document.getElementById('result-ranking-status');list.replaceChildren();const valid=Array.isArray(rows)?rows.filter(r=>r&&typeof r.name==='string'&&Number.isFinite(r.timeMs)&&r.timeMs>=0).slice(0,5):[];status.hidden=valid.length>0;for(const [i,r] of valid.entries()){const li=document.createElement('li');for(const value of [String(i+1),r.name,timerText(r.timeMs)]){const s=document.createElement('span');s.textContent=value;li.append(s)}list.append(li)}}
function finish(result,reward,stats={}){
 document.getElementById('quiz').hidden=true;
 const root=document.getElementById('finish');const grammar=document.getElementById('result-grammar');const topic=grammarByLevel[stats.level]||'';grammar.textContent=topic;grammar.hidden=!topic;root.hidden=false;
 document.getElementById('result').textContent=result;
 const rewardEl=document.getElementById('rewardResult');rewardEl.hidden=!reward;rewardEl.textContent=reward||'';
 document.getElementById('result-time').textContent=Number.isFinite(stats.timeMs)?timerText(stats.timeMs):'—';
 countPoints(Number.isFinite(stats.points)?stats.points:null);
 const stars=root.querySelector('.results-stars');const n=Number.isInteger(stats.stars)?Math.max(0,Math.min(3,stats.stars)):null;stars.textContent=n===null?'☆ ☆ ☆':Array.from({length:3},(_,i)=>i<n?'★':'☆').join(' ');stars.setAttribute('aria-label',n===null?'별 점수 미정':n+' / 3');if(n!==null)stars.style.color='#ffd16c';
 const story=new URLSearchParams(location.search).get('story')==='1';document.getElementById('result-continue').href=story?'../map/?story=1':'../map/';
 renderRanking([]);if(typeof global.ExamTrapRanking==='function'){Promise.resolve().then(()=>global.ExamTrapRanking(stats.level)).then(rows=>{if(!root.hidden)renderRanking(rows)}).catch(()=>{document.getElementById('result-ranking-status').textContent='랭킹을 불러올 수 없습니다.'});}
}
global.ExamTrapCore=Object.freeze({shuffle,timerText,fitCamera,makeQuestions,accuracy,answerState,retry,mountFinish,finish});})(window);