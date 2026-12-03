import {fetchGrammarHomework,homeworkCards} from './homework.js?v=20261203-fresh1';
import {QuestionRenderer} from '../shared/student-question-renderer.js?v=20261025-shared-unified-v1';
import {gradeQuestion} from '../shared/question-grader.js?v=2.1.2';
import {mountAiWilliHelper,decorateAiWilliFeedback} from '../shared/ai-willi.js?v=1.1.0';
import {installWillenaKeyboard,hideWillenaKeyboard} from '../shared/willena-keyboard.js?v=1.5.1';
import {startStudentHeaderData,subscribeStudentHeaderData} from '../shared/student-header-data.js?v=1.0.0';
import {createStudentHistoryNavigation} from '../shared/student-history-navigation.js?v=1.0.0';
import {createStudentSessionResume} from '../shared/student-session-resume.js?v=1.0.0';
import {confirmSessionExit,setSessionProtection} from '../test-prep-v2/session-protection.js?v=1.3.0';
import {adaptStored,FORMS} from '../test-prep-v2/question-model.js?v=2.24.0';

const root=document.getElementById('screen');
const bottom=document.getElementById('bottom');
const nameEl=document.getElementById('user');
const pointsEl=document.getElementById('headerPoints');
const starsEl=document.getElementById('headerStars');
const avatarEl=document.getElementById('studentAvatar');
const PROGRESS_EDGE='https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/grammar-foundations-student-v1';
const PROGRESS_API_KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const CATALOG_URL='https://gxwfsqxyuufqtitspfqg.supabase.co/functions/v1/grammar-foundations-catalog';
const CHALLENGE_URL='https://gxwfsqxyuufqtitspfqg.supabase.co/functions/v1/grammar-foundations-challenge';
let modules=[];
let grammarHomework=[];
const homeworkAccess=new Set();
let progressMap=new Map();
let challengeProgressMap=new Map();
const challengeAvailability=new Map();
let state={group:null,module:null,stage:null,index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false};
let challengeState={module:null,questions:[],index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false,poolMeta:null};
const reviewerUnlock=(()=>{const p=new URLSearchParams(window.location.search);const h=new URLSearchParams(String(window.location.hash||'').replace(/^#/,''));return p.get('unlock')==='all'||h.get('unlock')==='all'||/\/unlock-all\/?$/i.test(window.location.pathname)})();
let nav=null;
const sessionStore=createStudentSessionResume({appId:'grammar-foundations'});
sessionStore.installBeforeUnload();

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot',"'":'&#39;'}[c]));
const koTitle=x=>x?.koreanTitle||x?.title||'';
const enTitle=x=>x?.englishTitle||'';
const token=()=>window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
function setBottom(html=''){bottom.innerHTML=html;bottom.hidden=!html}
function currentQuestion(){return state.stage?.questions?.[state.index]||null}
function currentChallengeQuestion(){return challengeState.questions?.[challengeState.index]||null}
function progressKey(moduleId,stageId){return `${moduleId}:${stageId}`}
function stageProgress(moduleId,stageId){return progressMap.get(progressKey(moduleId,stageId))||null}
function challengeProgress(moduleId){return challengeProgressMap.get(String(moduleId))||null}
function stageUnlocked(mod,index){return reviewerUnlock||homeworkAccess.has(progressKey(mod.id,mod.stages[index]?.id))||index===0||Boolean(stageProgress(mod.id,mod.stages[index-1]?.id)?.passed)}
function stagePct(row){return row?.total?Math.round((Number(row.best_score||0)/Number(row.total))*100):0}
function goldStage(m,s){const r=stageProgress(m.id,s.id);return !!(r&&Number(r.total)>0&&Number(r.best_score)>=Number(r.total))}
function goldModule(m){return !!(m?.stages?.length)&&m.stages.every(s=>goldStage(m,s))}
function modulePct(mod){if(!mod.stages.length)return 0;const passed=mod.stages.filter(s=>stageProgress(mod.id,s.id)?.passed).length;return Math.round((passed/mod.stages.length)*100)}
function passedCount(mod){return mod.stages.filter(s=>stageProgress(mod.id,s.id)?.passed).length}
function moduleComplete(mod){return reviewerUnlock||(Boolean(mod?.stages?.length)&&passedCount(mod)===mod.stages.length)}
function currentStage(mod){for(let i=0;i<mod.stages.length;i++){if(!stageProgress(mod.id,mod.stages[i].id)?.passed&&stageUnlocked(mod,i))return mod.stages[i]}return mod.stages[mod.stages.length-1]||null}
function findModule(id){return modules.find(m=>m.id===id)||null}
function findStage(mod,id){return mod?.stages?.find(s=>s.id===id)||null}
function passScore(mod){return Number(mod?.passScore)||8}
function groupNumber(mod){return Number(mod?.groupNumber)||1}
function groups(){
  const map=new Map();
  modules.forEach(mod=>{const n=groupNumber(mod);if(!map.has(n))map.set(n,[]);map.get(n).push(mod)});
  return [...map.entries()].sort((a,b)=>a[0]-b[0]).map(([number,items])=>({number,items:items.sort((a,b)=>(Number(a.groupOrder)||0)-(Number(b.groupOrder)||0))}));
}
function groupStats(group){
  const allStages=group.items.flatMap(m=>m.stages.map(s=>({module:m,stage:s})));
  const passed=allStages.filter(x=>stageProgress(x.module.id,x.stage.id)?.passed).length;
  const total=allStages.length;
  const pct=total?Math.round(passed/total*100):0;
  return {passed,total,pct,sets:group.items.length};
}
function resetRound(mod=null,stage=null){
  state={group:mod?groupNumber(mod):state.group,module:mod,stage,index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false,startedAt:Date.now()};
}
function resetChallenge(mod=null,questions=[],poolMeta=null){
  challengeState={module:mod,questions:Array.isArray(questions)?questions:[],index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false,poolMeta};
}
function saveRoundSnapshot(resumeIndex=state.index){
  if(!state.module||!state.stage)return null;
  return sessionStore.save({
    kind:'foundation',moduleId:state.module.id,stageId:state.stage.id,startedAt:state.startedAt||Date.now(),
    index:Math.max(0,Number(resumeIndex)||0),score:Number(state.score)||0,
    results:Array.isArray(state.results)?state.results:[],total:state.stage.questions.length
  });
}
function saveChallengeSnapshot(resumeIndex=challengeState.index){
  if(!challengeState.module||!challengeState.questions.length)return null;
  return sessionStore.save({
    kind:'challenge',moduleId:challengeState.module.id,
    questions:challengeState.questions,index:Math.max(0,Number(resumeIndex)||0),score:Number(challengeState.score)||0,
    results:Array.isArray(challengeState.results)?challengeState.results:[],total:challengeState.questions.length,poolMeta:challengeState.poolMeta||null
  });
}
function restoreRound(mod,stage){
  const row=sessionStore.load();
  if(!row||row.kind==='challenge'||String(row.moduleId)!==String(mod?.id)||String(row.stageId)!==String(stage?.id))return false;
  const index=Math.max(0,Math.min(Number(row.index)||0,stage.questions.length));
  if(index>=stage.questions.length){sessionStore.clear();return false}
  state={group:groupNumber(mod),module:mod,stage,index,score:Number(row.score)||0,renderer:null,checked:false,results:Array.isArray(row.results)?row.results:[],resultSaved:false,startedAt:Number(row.startedAt||row.updatedAt)||Date.now()};
  sessionStore.setActive(true);
  return true;
}
function restoreChallenge(mod){
  const row=sessionStore.load();
  if(!row||row.kind!=='challenge'||String(row.moduleId)!==String(mod?.id)||!Array.isArray(row.questions)||row.questions.length<5)return false;
  const index=Math.max(0,Math.min(Number(row.index)||0,row.questions.length));
  if(index>=row.questions.length){sessionStore.clear();return false}
  challengeState={module:mod,questions:row.questions,index,score:Number(row.score)||0,renderer:null,checked:false,results:Array.isArray(row.results)?row.results:[],resultSaved:false,poolMeta:row.poolMeta||null};
  sessionStore.setActive(true);
  return true;
}
function resumeRoute(){
  const row=sessionStore.load();if(!row)return null;
  const mod=findModule(row.moduleId);
  if(row.kind==='challenge'){
    if(!mod||!moduleComplete(mod)){sessionStore.clear();return null}
    return restoreChallenge(mod)?{view:'challenge',moduleId:mod.id}:null;
  }
  const stage=findStage(mod,row.stageId),idx=mod?.stages?.findIndex(s=>s.id===stage?.id)??-1;
  if(!mod||!stage||idx<0||!stageUnlocked(mod,idx)){sessionStore.clear();return null}
  return restoreRound(mod,stage)?{view:'practice',moduleId:mod.id,stageId:stage.id}:null;
}

async function refreshToken(){
  try{
    const routed=window.WillenaAPI?.fetch?window.WillenaAPI.fetch.bind(window.WillenaAPI):fetch;
    const res=await routed(`/.netlify/functions/supabase_auth?action=refresh&_=${Date.now()}`,{credentials:'include',cache:'no-store'});
    const data=await res.json().catch(()=>({}));
    if(res.ok&&data?.success&&data.access_token){window.WillenaAPI?.setLocalTokens?.(data.access_token,data.refresh_token||'');return data.access_token}
  }catch(e){console.warn('[grammar-foundations] token refresh failed',e)}
  return '';
}
async function requestProgressEdge(action,options,access){
  const headers={...(options.headers||{}),Authorization:`Bearer ${access}`,apikey:PROGRESS_API_KEY};
  return fetch(`${PROGRESS_EDGE}?action=${encodeURIComponent(action)}`,{...options,headers,cache:'no-store',credentials:'omit'});
}
async function progressEdge(action,options={}){
  let access=token()||await refreshToken();
  if(!access)throw new Error('AUTH_REQUIRED');
  let res=await requestProgressEdge(action,options,access);
  if(res.status===401){access=await refreshToken();if(!access)throw new Error('AUTH_REQUIRED');res=await requestProgressEdge(action,options,access)}
  const text=await res.text();let data={};
  try{data=JSON.parse(text)}catch{throw new Error(`Invalid progress response (${res.status})`)}
  if(!res.ok||data.success===false)throw new Error(data.error||`Progress request failed (${res.status})`);
  return data;
}
async function loadCatalog(){
  const res=await fetch(`${CATALOG_URL}?_=${Date.now()}`,{cache:'no-store'});
  if(!res.ok)throw new Error(`catalog ${res.status}`);
  const data=await res.json();
  modules=Array.isArray(data.sets)?data.sets:[];
  if(!modules.length)throw new Error('No published Grammar Genius sets');
}
async function loadProgress(){
  try{
    const data=await progressEdge('progress');
    progressMap=new Map((data.progress||[]).map(row=>[progressKey(row.module_id,row.stage_id),row]));
    challengeProgressMap=new Map((data.challenge_progress||[]).map(row=>[String(row.module_id),row]));
  }catch(e){console.warn('[grammar-foundations] progress load failed',e);progressMap=new Map();challengeProgressMap=new Map()}
}
async function saveStageResult(){
  const required=passScore(state.module);
  const payload={module_id:state.module.id,stage_id:state.stage.id,score:state.score,total:state.stage.questions.length,required_score:required,results:state.results};
  try{
    const data=await progressEdge('save_stage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(data.progress)progressMap.set(progressKey(data.progress.module_id,data.progress.stage_id),data.progress);
    await loadHomework();
    void window.WillenaMissionBasket?.refresh?.();
    return true;
  }catch(e){console.error('[grammar-foundations] progress save failed',e);return false}
}
async function saveChallengeResult(){
  const payload={
    module_id:challengeState.module.id,score:challengeState.score,total:challengeState.questions.length,
    question_ids:challengeState.questions.map(q=>q.id),results:challengeState.results
  };
  try{
    const data=await progressEdge('save_challenge',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(data.challenge_progress)challengeProgressMap.set(String(data.challenge_progress.module_id),data.challenge_progress);
    return {ok:true,required:Number(data.required_score)||Math.ceil(challengeState.questions.length*.8)};
  }catch(e){console.error('[grammar-foundations] challenge save failed',e);return {ok:false,required:Math.ceil(challengeState.questions.length*.8)}}
}
async function fetchChallenge(mod,{countOnly=false}={}){
  const suffix=countOnly?'&count_only=1':'';
  const res=await fetch(`${CHALLENGE_URL}?module=${encodeURIComponent(mod.id)}${suffix}&_=${Date.now()}`,{cache:'no-store'});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||`challenge ${res.status}`);
  return data;
}

function stepCard(group){
  const stats=groupStats(group),names=group.items.map(koTitle).filter(Boolean).join(' · ');
  return `<button class="gf-step-card exam-card" data-open-group="${group.number}"><div class="gf-target-head exam-head"><div class="gf-target-copy"><div class="exam-school">GRAMMAR GENIUS</div><h2 class="exam-title">Step ${group.number}</h2><div class="exam-book">${esc(names)}</div><div class="exam-meta"><span class="pill">${stats.sets} grammar sets</span><span class="pill">${stats.passed}/${stats.total} levels complete</span></div></div><div class="ring gf-ring" style="--p:${stats.pct}%"><b>${stats.pct}%</b></div></div><span class="gf-open-hint">Open Step ${group.number} →</span></button>`;
}
function lessonCard(mod){
  const pct=modulePct(mod),done=passedCount(mod),next=currentStage(mod),required=passScore(mod),challenge=challengeProgress(mod.id);
  return `<button class="gf-lesson-card exam-card${goldModule(mod)?" gf-gold":""}" data-open-module="${esc(mod.id)}"><div class="gf-target-head exam-head"><div class="gf-target-copy"><div class="exam-school">${esc(mod.lesson||`Step ${groupNumber(mod)}`)}</div><h2 class="exam-title">${esc(koTitle(mod))}</h2><div class="exam-book">${esc(enTitle(mod))} · ${done}/${mod.stages.length} levels complete</div><div class="exam-meta"><span class="pill">${done===mod.stages.length?'Complete':next?`Next: Level ${next.number}`:'No levels'}</span><span class="pill">${challenge?.passed?'실전 통과':`${required}/10 to pass`}</span></div></div><div class="ring gf-ring" style="--p:${pct}%"><b>${pct}%</b></div></div><span class="gf-open-hint">Open lesson →</span></button>`;
}
function stageCard(mod,s,index){
  const row=stageProgress(mod.id,s.id),unlocked=stageUnlocked(mod,index),passed=Boolean(row?.passed),pct=stagePct(row);
  const gold=goldStage(mod,s);const saved=sessionStore.load(),inProgress=Boolean(saved&&saved.kind!=='challenge'&&String(saved.moduleId)===String(mod.id)&&String(saved.stageId)===String(s.id));
  const status=gold?'★ Gold · 100%':inProgress?`In progress · ${Math.min(Number(saved.index)||0,s.questions.length)}/${s.questions.length}`:passed?`Passed · ${row.best_score}/${row.total}`:row?`Best ${row.best_score}/${row.total}`:unlocked?'Ready':'Locked';
  const cls=gold?' passed gf-gold':passed?' passed':unlocked?' active':' locked';
  return `<button class="gf-stage-card tile${cls}" data-module="${esc(mod.id)}" data-stage="${esc(s.id)}" ${unlocked?'':'disabled'}><div class="gf-stage-card-copy"><div class="gf-stage-label">LEVEL ${s.number}</div><h3>${esc(koTitle(s))}</h3><small>${esc(enTitle(s))}</small><span class="metric">${esc(status)}</span>${row?`<small>${row.attempt_count} attempt${row.attempt_count===1?'':'s'}</small>`:''}</div><div class="ring gf-stage-ring" style="--p:${pct}%"><b>${pct}%</b></div></button>`;
}
function challengeCard(mod,info){
  const row=challengeProgress(mod.id),saved=sessionStore.load(),inProgress=Boolean(saved&&saved.kind==='challenge'&&String(saved.moduleId)===String(mod.id));
  const status=inProgress?`진행 중 · ${Math.min(Number(saved.index)||0,Number(saved.total)||10)}/${Number(saved.total)||10}`:row?.passed?`통과 · Best ${row.best_score}/${row.total}`:row?`Best ${row.best_score}/${row.total}`:'Ready';
  return `<button class="gf-stage-card tile active gf-challenge-card" id="startChallenge"><div class="gf-stage-card-copy"><div class="gf-stage-label">CHALLENGE</div><h3>실전 문제</h3><small>Exam Challenge · ${Number(info.count)||10} questions</small><span class="metric">${esc(status)}</span><small>${Number(info.zPoolSize)||0} Z-style · ${Number(info.poolSize)||0} matched in pool</small></div><div class="ring gf-stage-ring" style="--p:${row?.passed?100:0}%"><b>${row?.passed?'✓':'GO'}</b></div></button>`;
}

async function loadHomework(){
 try{grammarHomework=await fetchGrammarHomework(token,refreshToken);homeworkAccess.clear();grammarHomework.forEach(h=>homeworkAccess.add(progressKey(h.module_id,h.stage_id)))}
 catch(error){console.warn('[Grammar Genius] homework feed unavailable',error);grammarHomework=[];homeworkAccess.clear()}
}
function savedSessionHomeCard(){
  const saved=sessionStore.load();
  const mod=findModule(saved?.moduleId);
  if(!saved||!mod)return '';
  if(saved.kind==='challenge'){
    if(!moduleComplete(mod))return '';
    return '<button type="button" class="gf-resume-card" id="gfResumeSession"><span class="gf-resume-icon" aria-hidden="true">↪</span><span><strong>이어서 학습하기 · Continue</strong><small>'+esc(koTitle(mod))+' · 실전 문제</small></span><span class="gf-resume-arrow" aria-hidden="true">→</span></button>';
  }
  const stage=findStage(mod,saved.stageId);
  const index=mod.stages.findIndex(row=>row.id===stage?.id);
  if(!stage||index<0||!stageUnlocked(mod,index))return '';
  const position=Math.min(Math.max(0,Number(saved.index)||0)+1,stage.questions.length);
  return '<button type="button" class="gf-resume-card" id="gfResumeSession"><span class="gf-resume-icon" aria-hidden="true">↪</span><span><strong>이어서 학습하기 · Continue</strong><small>'+esc(koTitle(mod))+' · Level '+esc(stage.number)+' · '+position+'/'+stage.questions.length+'</small></span><span class="gf-resume-arrow" aria-hidden="true">→</span></button>';
}
function focusedGrammarHomeworkHtml(){
 const wanted=new URLSearchParams(location.search).get('homework');
 if(!wanted)return homeworkCards(grammarHomework,progressMap);
 const chosen=grammarHomework.filter(row=>String(row.id)===wanted);
 const viewAll='<button type="button" id="gfViewAllHomework" class="gf-view-all-homework">모든 숙제 보기 · View all homework</button>';
 return '<div class="gf-focused-homework"><div class="gf-focused-title">✓ 선택한 숙제 · Your Homework</div>'+(
   chosen.length?homeworkCards(chosen,progressMap):'<p>선택한 숙제를 찾을 수 없어요. 현재 배정된 숙제를 확인하세요.</p>'
 )+viewAll+'</div>';
}
function renderHome(){
  document.querySelector('.header-title').textContent='Grammar Genius 내신';
  state={group:null,module:null,stage:null,index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false};setBottom('');
  root.innerHTML=`<h1 class="gf-title">Grammar Genius 내신</h1><div class="gf-kicker gf-title-en">중학교 문법 기초 학습</div><p class="gf-subtitle">Step을 골라 문법을 차근차근 완성하세요.</p>${savedSessionHomeCard()}${focusedGrammarHomeworkHtml()}<div class="gf-targets gf-step-grid">${groups().map(stepCard).join('')}</div>`;
  root.querySelectorAll('[data-open-group]').forEach(btn=>btn.onclick=()=>nav.navigate({view:'group',group:Number(btn.dataset.openGroup)}));
  root.querySelectorAll('[data-homework-stage]').forEach(btn=>btn.onclick=()=>{
    const h=grammarHomework.find(row=>String(row.id)===btn.dataset.homeworkId),saved=sessionStore.load();
    if(h?.fresh_session&&!h.complete&&saved&&saved.kind!=='challenge'&&String(saved.moduleId)===String(h.module_id)&&String(saved.stageId)===String(h.stage_id)&&Number(saved.startedAt||saved.updatedAt||0)<Math.max(Date.parse(h.created_at)||0,Date.parse(h.start_at)||0)){
      if(!window.confirm('새 숙제는 처음부터 풀어야 해요. 새로 시작할까요?'))return;
      sessionStore.clear();setSessionProtection(false);
    }
    void nav.navigate({view:'practice',moduleId:btn.dataset.homeworkModule,stageId:btn.dataset.homeworkStage});
  });
  document.getElementById('gfViewAllHomework')?.addEventListener('click',()=>{
    const url=new URL(location.href);url.searchParams.delete('homework');
    history.replaceState(history.state,'',url.pathname+url.search+url.hash);
    renderHome();
  });
  document.getElementById('gfResumeSession')?.addEventListener('click',()=>{
    const route=resumeRoute();
    if(route)void nav.navigate(route);
    else renderHome();
  });
}
function renderGroup(number){
  const group=groups().find(g=>g.number===Number(number));if(!group)return nav.replace({view:'home'});
  state={group:group.number,module:null,stage:null,index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false};setBottom('');
  const stats=groupStats(group);
  root.innerHTML=`<button class="back" id="groupBack">← Grammar Genius</button><div class="gf-step-heading"><div><div class="gf-kicker">GRAMMAR GENIUS</div><h1 class="gf-title">Step ${group.number}</h1><p class="gf-subtitle">${stats.sets}개 문법 항목 · ${stats.passed}/${stats.total} levels complete</p></div><div class="ring gf-ring" style="--p:${stats.pct}%"><b>${stats.pct}%</b></div></div><div class="gf-targets">${group.items.map(lessonCard).join('')}</div>`;
  document.getElementById('groupBack').onclick=()=>nav.navigate({view:'home'},{replace:true});
  root.querySelectorAll('[data-open-module]').forEach(btn=>btn.onclick=()=>nav.navigate({view:'module',moduleId:btn.dataset.openModule}));
}
async function hydrateChallengeCard(mod){
  const slot=document.getElementById('challengeSlot');if(!slot||slot.dataset.module!==String(mod.id))return;
  try{
    let info=challengeAvailability.get(mod.id);
    if(!info){info=await fetchChallenge(mod,{countOnly:true});challengeAvailability.set(mod.id,info)}
    const current=document.getElementById('challengeSlot');if(!current||current.dataset.module!==String(mod.id))return;
    if(!info.available){current.remove();return}
    current.innerHTML=`<div class="gf-level-heading"><div><div class="gf-kicker">Exam practice</div><h2>실전 문제</h2></div><span>5–10 questions</span></div><div class="gf-stage-grid">${challengeCard(mod,info)}</div>`;
    document.getElementById('startChallenge').onclick=()=>nav.navigate({view:'challenge',moduleId:mod.id});
  }catch(e){console.warn('[grammar-foundations] challenge availability failed',e);document.getElementById('challengeSlot')?.remove()}
}
function renderModule(mod){
  if(!mod)return nav.replace({view:'home'});const group=groupNumber(mod);
  state={group,module:mod,stage:null,index:0,score:0,renderer:null,checked:false,results:[],resultSaved:false};setBottom('');
  const pct=modulePct(mod),done=passedCount(mod),required=passScore(mod),next=currentStage(mod),complete=moduleComplete(mod);
  root.innerHTML=`<button class="back" id="moduleBack">← Step ${group}</button><section class="gf-module-overview exam-card${goldModule(mod)?" gf-gold":""}"><div class="gf-target-head exam-head"><div class="gf-target-copy"><div class="exam-school">Step ${group}</div><h2 class="exam-title">${esc(koTitle(mod))}</h2><div class="exam-book">${esc(enTitle(mod))} · ${done}/${mod.stages.length} levels complete</div><div class="exam-meta"><span class="pill">${goldModule(mod)?'★ Gold':complete?'Complete':next?`Next: Level ${next.number}`:'No levels'}</span><span class="pill">${required}/10 to pass</span></div></div><div class="ring gf-ring" style="--p:${pct}%"><b>${pct}%</b></div></div></section><div class="gf-level-heading"><div><div class="gf-kicker">Lesson levels</div><h2>Choose a level</h2></div><span>${done}/${mod.stages.length} complete</span></div><div class="gf-stage-grid">${mod.stages.map((s,i)=>stageCard(mod,s,i)).join('')}</div>${complete?`<div id="challengeSlot" data-module="${esc(mod.id)}"><div class="loading">실전 문제 확인 중…</div></div>`:''}`;
  document.getElementById('moduleBack').onclick=()=>nav.navigate({view:'group',group},{replace:true});
  root.querySelectorAll('[data-stage]:not([disabled])').forEach(btn=>btn.onclick=()=>nav.navigate({view:'guide',moduleId:btn.dataset.module,stageId:btn.dataset.stage}));
  if(complete)void hydrateChallengeCard(mod);
}
function renderGuide(mod,stage){
  const idx=mod?.stages?.findIndex(s=>s.id===stage?.id)??-1;if(!mod||!stage||idx<0||!stageUnlocked(mod,idx))return nav.replace({view:'module',moduleId:mod?.id});
  resetRound(mod,stage);setBottom('');const row=stageProgress(mod.id,stage.id),hasResume=sessionStore.matches(mod.id,stage.id)&&sessionStore.load()?.kind!=='challenge',saved=sessionStore.load();
  const startLabel=hasResume?`이어하기 · ${Math.min(Number(saved?.index)||0,stage.questions.length)}/${stage.questions.length}`:`${stage.questions.length}문제 시작 →`;
  root.innerHTML=`<button class="back" id="guideBack">← ${esc(koTitle(mod))}</button><div class="gf-guide"><div class="gf-kicker">Step ${state.group} · Level ${stage.number}</div><h2>${esc(koTitle(stage))}</h2><p>${esc(enTitle(stage))}</p>${stage.subtitle?`<p>${esc(stage.subtitle)}</p>`:''}${row?`<div class="gf-guide-score">Best ${row.best_score}/${row.total} · ${row.attempt_count} attempt${row.attempt_count===1?'':'s'}</div>`:''}${hasResume?'<div class="gf-guide-score">진행 중인 학습이 저장되어 있어요.</div>':''}<div class="gf-rule">${esc(stage.guide?.rule||'')}</div><div class="gf-example-list">${(stage.guide?.examples||[]).map(x=>`<div class="gf-example">${esc(x)}</div>`).join('')}</div><div class="gf-actions"><button class="gf-btn secondary" id="backModule">목록</button><button class="gf-btn primary" id="startStage">${startLabel}</button></div></div>`;
  document.getElementById('guideBack').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  document.getElementById('backModule').onclick=()=>nav.navigate({view:'module',moduleId:mod.id});
  document.getElementById('startStage').onclick=()=>nav.navigate({view:'practice',moduleId:mod.id,stageId:stage.id});
}
function renderPractice(mod,stage,{source}={}){
  if(!mod||!stage)return nav.replace({view:'home'});
  const same=state.module?.id===mod.id&&state.stage?.id===stage.id;
  if(!same||source==='push'||source==='init'||source==='replace'){
    if(!restoreRound(mod,stage)){resetRound(mod,stage);saveRoundSnapshot(0)}
  }
  state.group=groupNumber(mod);state.module=mod;state.stage=stage;
  if(state.index>=stage.questions.length)state.index=Math.max(0,stage.questions.length-1);
  saveRoundSnapshot(state.index);setSessionProtection(true);renderQuestion();
}
function renderQuestion(){
  const q=currentQuestion();if(!q){nav.navigate({view:'result',moduleId:state.module.id,stageId:state.stage.id});return}
  state.checked=false;const pct=Math.round((state.index/state.stage.questions.length)*100);
  root.innerHTML=`<button class="back" id="questionBack">← Level ${state.stage.number}</button><div class="gf-question-head"><div><div class="gf-kicker">Step ${state.group} · ${esc(koTitle(state.module))} · Level ${state.stage.number}</div><b>${esc(koTitle(state.stage))}</b><small>${esc(enTitle(state.stage))}</small></div><span class="gf-progress">${state.index+1} / ${state.stage.questions.length}</span></div><div class="progress gf-round-progress"><i style="width:${pct}%"></i></div><div class="gf-question-card" id="questionHost"></div>`;
  document.getElementById('questionBack').onclick=()=>nav.navigate({view:'module',moduleId:state.module.id},{replace:true});
  const host=document.getElementById('questionHost');
  state.renderer=new QuestionRenderer(host).render(q,{onChange:(_,has)=>{const btn=document.getElementById('checkAnswer');if(btn&&!state.checked)btn.disabled=!has}});
  setBottom('<button id="checkAnswer" disabled>Check Answer</button>');document.getElementById('checkAnswer').onclick=checkAnswer;
}
async function checkAnswer(){
  const q=currentQuestion(),renderer=state.renderer,btn=document.getElementById('checkAnswer');if(!q||!renderer||!btn)return;
  if(state.checked){
    state.index+=1;saveRoundSnapshot(state.index);
    if(state.index>=state.stage.questions.length){await nav.navigate({view:'result',moduleId:state.module.id,stageId:state.stage.id});return}
    renderQuestion();return;
  }
  btn.disabled=true;renderer.setDisabled(true);const response=renderer.getResponse();let result;
  try{result=await gradeQuestion(q,response)}catch(e){console.error('[grammar-foundations] grading failed',e);btn.disabled=false;renderer.setDisabled(false);return}
  state.checked=true;if(result.correct)state.score+=1;
  state.results.push({questionId:q.id,sourceKey:q.metadata?.sourceKey||null,correct:!!result.correct,response});
  saveRoundSnapshot(state.index+1);renderer.showFeedback(result);decorateAiWilliFeedback(root,result);
  if(!result.correct)mountAiWilliHelper({container:root,question:q,response,result,section:'grammar',practiceType:'grammar_foundations'});
  btn.disabled=false;btn.textContent=state.index===state.stage.questions.length-1?'Finish':'Next Question →';
}
async function renderResult(mod,stage){
  if(!mod||!stage)return nav.replace({view:'home'});
  state.group=groupNumber(mod);state.module=mod;state.stage=stage;setBottom('');sessionStore.clear();setSessionProtection(false);
  const required=passScore(mod),passed=state.score>=required,total=stage.questions.length;
  root.innerHTML=`<div class="gf-result"><div class="gf-kicker">Step ${state.group} · ${esc(koTitle(mod))} · ${esc(koTitle(stage))}</div><div class="gf-score">${state.score}/${total}</div><div class="gf-pass">${passed?'Passed ✓':'Redo this level'}</div><p id="saveStatus">${state.resultSaved?'Progress saved':'Saving progress…'}</p></div>`;
  let saved=state.resultSaved;if(!saved){saved=await saveStageResult();state.resultSaved=saved}
  const current=nav?.currentRoute();
  if(current?.view!=='result'||current.moduleId!==mod.id||current.stageId!==stage.id)return;
  const row=stageProgress(mod.id,stage.id),next=nextStage();
  root.innerHTML=`<div class="gf-result"><div class="gf-kicker">Step ${state.group} · ${esc(koTitle(mod))} · Level ${stage.number}</div><h2>${esc(koTitle(stage))}</h2><p>${esc(enTitle(stage))}</p><div class="gf-score">${state.score}/${total}</div><div class="gf-pass">${passed?'Passed ✓':'Redo this level'}</div><p>${passed?'좋아요. 다음 단계로 넘어갈 준비가 됐어요.':`통과하려면 ${required}/${total} 이상이 필요해요.`}</p>${row?`<div class="gf-result-best">Best ${row.best_score}/${row.total} · ${row.attempt_count} attempts</div>`:''}${saved?'':'<div class="gf-save-warning">Progress could not be saved. You can retry this round.</div>'}<div class="gf-result-actions"><button class="gf-btn secondary" id="resultModule">레벨 목록</button>${passed&&next?'<button class="gf-btn secondary" id="nextGuide">다음 레벨 보기</button>':''}<button class="gf-btn primary" id="redoStage">${passed?'다시 풀기':'Redo →'}</button></div></div>`;
  document.getElementById('resultModule').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  document.getElementById('redoStage').onclick=()=>nav.navigate({view:'practice',moduleId:mod.id,stageId:stage.id},{replace:true});
  if(passed&&next)document.getElementById('nextGuide').onclick=()=>nav.navigate({view:'guide',moduleId:mod.id,stageId:next.id},{replace:true});
}
function nextStage(){const i=state.module?.stages?.findIndex(s=>s.id===state.stage?.id)??-1;return i>=0?state.module.stages[i+1]||null:null}

async function renderChallenge(mod,{source}={}){
  if(!mod||!moduleComplete(mod))return nav.replace({view:'module',moduleId:mod?.id});
  setBottom('');
  if(!restoreChallenge(mod)){
    root.innerHTML=`<button class="back" id="challengeLoadBack">← ${esc(koTitle(mod))}</button><div class="loading">실전 문제 불러오는 중…</div>`;
    document.getElementById('challengeLoadBack').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
    try{
      const data=await fetchChallenge(mod);
      if(nav?.currentRoute()?.view!=='challenge'||nav.currentRoute().moduleId!==mod.id)return;
      if(!data.available||!Array.isArray(data.questions)){challengeAvailability.set(mod.id,data);return renderChallengeUnavailable(mod)}
      const questions=data.questions.map(adaptStored).filter(q=>q&&q.form!==FORMS.unsupported);
      if(questions.length<5)return renderChallengeUnavailable(mod);
      resetChallenge(mod,questions,{poolSize:data.poolSize,zPoolSize:data.zPoolSize,count:questions.length});
      saveChallengeSnapshot(0);
    }catch(e){console.error('[grammar-foundations] challenge load failed',e);if(nav?.currentRoute()?.view!=='challenge'||nav.currentRoute().moduleId!==mod.id)return;return renderChallengeError(mod,e)}
  }
  setSessionProtection(true);renderChallengeQuestion();
}
function renderChallengeUnavailable(mod){
  setSessionProtection(false);setBottom('');
  root.innerHTML=`<button class="back" id="challengeUnavailableBack">← ${esc(koTitle(mod))}</button><div class="gf-result"><div class="gf-kicker">EXAM CHALLENGE</div><h2>실전 문제 준비 중</h2><p>이 문법에 정확히 맞는 실전 문제가 아직 5개 미만이에요.</p><div class="gf-result-actions"><button class="gf-btn primary" id="challengeUnavailableModule">레벨 목록</button></div></div>`;
  document.getElementById('challengeUnavailableBack').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  document.getElementById('challengeUnavailableModule').onclick=()=>nav.navigate({view:'module',moduleId:mod.id});
}
function renderChallengeError(mod,error){
  setSessionProtection(false);setBottom('');
  root.innerHTML=`<button class="back" id="challengeErrorBack">← ${esc(koTitle(mod))}</button><div class="gf-result"><div class="gf-kicker">EXAM CHALLENGE</div><h2>실전 문제를 불러오지 못했어요</h2><p>${esc(error?.message||error||'Unknown error')}</p><div class="gf-result-actions"><button class="gf-btn primary" id="challengeRetry">다시 시도</button></div></div>`;
  document.getElementById('challengeErrorBack').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  document.getElementById('challengeRetry').onclick=()=>{sessionStore.clear();renderChallenge(mod,{source:'retry'})};
}
function renderChallengeQuestion(){
  const q=currentChallengeQuestion();if(!q){nav.navigate({view:'challenge-result',moduleId:challengeState.module.id});return}
  challengeState.checked=false;const total=challengeState.questions.length,pct=Math.round((challengeState.index/total)*100),source=q.source?.label||q.source?.code||'Exam';
  root.innerHTML=`<button class="back" id="challengeBack">← ${esc(koTitle(challengeState.module))}</button><div class="gf-question-head"><div><div class="gf-kicker">Step ${groupNumber(challengeState.module)} · ${esc(source)}</div><b>실전 문제</b><small>Exam Challenge · ${esc(enTitle(challengeState.module))}</small></div><span class="gf-progress">${challengeState.index+1} / ${total}</span></div><div class="progress gf-round-progress"><i style="width:${pct}%"></i></div><div class="gf-question-card" id="challengeQuestionHost"></div>`;
  document.getElementById('challengeBack').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  const host=document.getElementById('challengeQuestionHost');
  challengeState.renderer=new QuestionRenderer(host).render(q,{onChange:(_,has)=>{const btn=document.getElementById('checkChallenge');if(btn&&!challengeState.checked)btn.disabled=!has}});
  setBottom('<button id="checkChallenge" disabled>Check Answer</button>');document.getElementById('checkChallenge').onclick=checkChallengeAnswer;
}
async function checkChallengeAnswer(){
  const q=currentChallengeQuestion(),renderer=challengeState.renderer,btn=document.getElementById('checkChallenge');if(!q||!renderer||!btn)return;
  if(challengeState.checked){
    challengeState.index+=1;saveChallengeSnapshot(challengeState.index);
    if(challengeState.index>=challengeState.questions.length){await nav.navigate({view:'challenge-result',moduleId:challengeState.module.id});return}
    renderChallengeQuestion();return;
  }
  btn.disabled=true;renderer.setDisabled(true);const response=renderer.getResponse();let result;
  try{result=await gradeQuestion(q,response)}catch(e){console.error('[grammar-foundations] challenge grading failed',e);btn.disabled=false;renderer.setDisabled(false);return}
  challengeState.checked=true;if(result.correct)challengeState.score+=1;
  challengeState.results.push({questionId:q.id,correct:!!result.correct,response,source:q.source?.code||null,targets:q.tracking?.targets||[]});
  saveChallengeSnapshot(challengeState.index+1);renderer.showFeedback(result);decorateAiWilliFeedback(root,result);
  if(!result.correct)mountAiWilliHelper({container:root,question:q,response,result,section:'grammar',practiceType:'grammar_foundations_challenge'});
  btn.disabled=false;btn.textContent=challengeState.index===challengeState.questions.length-1?'Finish':'Next Question →';
}
async function renderChallengeResult(mod){
  if(!mod||!challengeState.questions.length)return nav.replace({view:'module',moduleId:mod?.id});
  setBottom('');setSessionProtection(false);
  const total=challengeState.questions.length,required=Math.ceil(total*.8),passed=challengeState.score>=required;
  const snapshot={...challengeState};sessionStore.clear();
  root.innerHTML=`<div class="gf-result"><div class="gf-kicker">Step ${groupNumber(mod)} · ${esc(koTitle(mod))}</div><h2>실전 문제</h2><p>Exam Challenge</p><div class="gf-score">${snapshot.score}/${total}</div><div class="gf-pass">${passed?'Passed ✓':'Try again'}</div><p>Saving challenge result…</p></div>`;
  challengeState=snapshot;
  let save={ok:challengeState.resultSaved,required};if(!challengeState.resultSaved){save=await saveChallengeResult();challengeState.resultSaved=save.ok}
  const current=nav?.currentRoute();
  if(current?.view!=='challenge-result'||current.moduleId!==mod.id)return;
  const row=challengeProgress(mod.id);
  root.innerHTML=`<div class="gf-result"><div class="gf-kicker">Step ${groupNumber(mod)} · ${esc(koTitle(mod))}</div><h2>실전 문제</h2><p>Exam Challenge</p><div class="gf-score">${challengeState.score}/${total}</div><div class="gf-pass">${passed?'Passed ✓':'Try again'}</div><p>${passed?'실전 문제까지 통과했어요.':`통과하려면 ${save.required}/${total} 이상이 필요해요.`}</p>${row?`<div class="gf-result-best">Best ${row.best_score}/${row.total} · ${row.attempt_count} attempts</div>`:''}${save.ok?'':'<div class="gf-save-warning">Challenge result could not be saved.</div>'}<div class="gf-result-actions"><button class="gf-btn secondary" id="challengeResultModule">레벨 목록</button><button class="gf-btn primary" id="redoChallenge">새 실전 문제 풀기</button></div></div>`;
  document.getElementById('challengeResultModule').onclick=()=>nav.navigate({view:'module',moduleId:mod.id},{replace:true});
  document.getElementById('redoChallenge').onclick=()=>{resetChallenge();sessionStore.clear();void nav.navigate({view:'challenge',moduleId:mod.id},{replace:true})};
}

function normalizeRoute(route={}){
  const view=['home','group','module','guide','practice','result','challenge','challenge-result'].includes(String(route.view))?String(route.view):'home';
  const out={view};
  if(view==='group')out.group=Number(route.group)||1;
  if(['module','guide','practice','result','challenge','challenge-result'].includes(view))out.moduleId=String(route.moduleId||'');
  if(['guide','practice','result'].includes(view))out.stageId=String(route.stageId||'');
  return out;
}
function validateRoute(route){
  if(route.view==='home')return true;
  if(route.view==='group')return Number.isFinite(route.group)&&route.group>0;
  if(!route.moduleId)return false;
  if(['guide','practice','result'].includes(route.view)&&!route.stageId)return false;
  return true;
}
async function navigationGuard(prev,next){
  const protectedView=prev?.view==='practice'||prev?.view==='challenge';
  const completing=(prev?.view==='practice'&&next?.view==='result')||(prev?.view==='challenge'&&next?.view==='challenge-result');
  if(!protectedView||completing||!sessionStore.isActive())return true;
  setSessionProtection(true);
  const ok=await confirmSessionExit();if(ok)sessionStore.setActive(false);return ok;
}
const grammarPath=new URLSearchParams(location.search).get('path')==='books'?'books':'naesin';
const grammarBookOutline=[["현재시제",["be동사의 현재형","일반동사의 현재형","현재시제의 의문문"]],["과거시제",["be동사의 과거형","일반동사의 과거형"]],["진행시제, 미래시제",["현재진행시제, 과거진행시제","진행시제의 부정문과 의문문","미래를 나타내는 will, be going to"]],["조동사",["can, may","must, have to, should"]],["명사",["명사","관사","인칭대명사"]],["형용사, 부사",["형용사","부사","비교 표현 (원급, 비교급, 최상급)"]],["to부정사, 동명사",["to부정사의 명사적 용법","to부정사의 형용사적 & 부사적 용법","동명사"]],["전치사",["시간을 나타내는 전치사","장소를 나타내는 전치사, 기타 전치사"]],["접속사",["and, but, or, so","when, before, after","because, if, that"]],["문장의 형태",["There is/are, 감각동사+형용사","수여동사+간접목적어+직접목적어","동사+목적어+목적격보어"]],["의문사 의문문, 명령문, 감탄문",["의문사가 있는 의문문 1","의문사가 있는 의문문 2","부가의문문, 선택의문문, 부정의문문","명령문, 감탄문"]]];
function renderBookHome(){
 setBottom('');
 const legacyHeader=document.querySelector('.header-title');
 if(legacyHeader)legacyHeader.textContent='Grammar Genius';
 document.getElementById('gfHomeButton')?.setAttribute('aria-label','Textbook grammar home');
 const chapters=grammarBookOutline.map(([chapter,units],i)=>'<details class="gf-book-chapter"><summary><span class="gf-book-chapter-number">CH '+String(i+1).padStart(2,'0')+'</span><span>'+esc(chapter)+'</span><span class="gf-book-chapter-count">'+units.length+' units</span></summary><div class="gf-book-units">'+units.map((t,j)=>'<div class="gf-book-unit"><strong>UNIT '+String(j+1).padStart(2,'0')+'</strong><span>'+esc(t)+'</span><small>준비 중</small></div>').join('')+'</div></details>').join('');
 root.innerHTML='<section class="gf-book-home"><div class="gf-book-kicker">GRAMMAR GENIUS</div><h1 class="gf-title">교재별 문법 학습</h1><p class="gf-subtitle">교재를 선택하고 단원별로 공부해요.</p><div class="gf-book-tile"><div class="gf-book-tile-icon" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 10c-7-5-14-5-19-3v31c6-2 13-1 19 3 6-4 13-5 19-3V7c-5-2-12-2-19 3Zm0 0v31" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></div><div><div class="gf-book-tile-label">TEXTBOOK</div><h2>Grammar Ten 완성 2</h2><p>11 Chapters · 31 Units</p></div></div><div class="gf-book-browser">'+chapters+'</div></section>';
}
function renderRoute(route,meta={}){
  hideWillenaKeyboard();
  window.dispatchEvent(new CustomEvent('grammar-genius:route-change',{detail:{view:route.view}}));
  if(!['practice','challenge'].includes(route.view))setSessionProtection(false);
  window.scrollTo({top:0,behavior:'auto'});
  if(route.view==='home')return renderHome();
  if(route.view==='group')return renderGroup(route.group);
  const mod=findModule(route.moduleId);
  if(route.view==='module')return renderModule(mod);
  if(route.view==='challenge')return renderChallenge(mod,meta);
  if(route.view==='challenge-result')return renderChallengeResult(mod);
  const stage=findStage(mod,route.stageId);
  if(route.view==='guide')return renderGuide(mod,stage);
  if(route.view==='practice')return renderPractice(mod,stage,meta);
  if(route.view==='result')return renderResult(mod,stage);
}

document.getElementById('gfHomeButton')?.addEventListener('click',()=>{
  if(grammarPath==='books'){renderBookHome();window.scrollTo({top:0,behavior:'smooth'});return;}
  if(!nav)return;
  if(nav.currentRoute()?.view==='home'){
    window.scrollTo({top:0,behavior:'smooth'});
    return;
  }
  void nav.navigate({view:'home'},{replace:true}).catch(error=>console.warn('[Grammar Genius] home navigation failed',error));
});

installWillenaKeyboard({submitSelector:'#bottom button'});
startStudentHeaderData();
subscribeStudentHeaderData(data=>{
  const name=data.name||'Student';if(nameEl)nameEl.textContent=name;
  if(pointsEl)pointsEl.textContent=typeof data.points==='number'?data.points.toLocaleString():'—';
  if(starsEl)starsEl.textContent=typeof data.stars==='number'?data.stars.toLocaleString():'—';
  if(avatarEl)avatarEl.textContent=data.avatar||name.charAt(0).toUpperCase()||'S';
});

async function boot(){
  if(grammarPath==='books'){renderBookHome();return;}
  root.innerHTML='<div class="loading">Loading Grammar Genius…</div>';
  try{
    await Promise.all([loadCatalog(),loadProgress()]);
    await loadHomework();
    const resume=resumeRoute();
    nav=createStudentHistoryNavigation({appId:'willena-grammar-foundations',views:['home','group','module','guide','practice','result','challenge','challenge-result'],normalize:normalizeRoute,validate:validateRoute,render:renderRoute,guard:navigationGuard,onBeforeChange:()=>hideWillenaKeyboard()});
    const initial=nav.init(resume||{view:'home'});renderRoute(initial,{source:'init'});
  }catch(e){
    console.error('[grammar-foundations] boot failed',e);setBottom('');
    root.innerHTML=`<div class="gf-result"><div class="gf-pass">Could not load lessons</div><p>${esc(e.message||e)}</p><div class="gf-result-actions"><button class="gf-btn primary" id="retryBoot">Try again</button></div></div>`;
    document.getElementById('retryBoot').onclick=boot;
  }finally{
    window.WillenaHomeworkDeepLinkSplash?.hide();
  }
}
void boot().finally(()=>window.WillenaGeniusBoot?.finish?.('ready'));