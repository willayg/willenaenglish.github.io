import {assignmentOverview} from './assignment-overview.js?v=2.25.184';
import {assignmentMetrics,loadAssignmentResults} from './assignment-results.js?v=2.25.181';
import {QuestionRenderer} from './question-renderer-accessible.js?v=20261203-shared-sentence-marks';
import {gradeQuestion} from '../shared/question-grader.js?v=2.4.4';
import {createQuestionSession} from './question-session.js?v=2.25.181';
import {loadPracticeContent,questionAllowedForStudent} from './practice-loader.js?v=2.25.181';
import {createPerfDebug} from './perf-debug.js?v=1.0.0';
import {resolveContentIds,reviewQuestionFromItem} from './content-source.js?v=20261026-multi-answer-fix';
import {initTracking,refreshTrackingState,refreshPlanSnapshot,setTrackingContext,startSession,recordAttempt,completeSession,homeworkSet,loadHomeworkArchives,archiveHomework,trackingState} from './tracking-client.js?v=20261102-mobile-refresh';
import {startVocabularyLearning} from './vocab-learning.js?v=20261106-tracking-context-fix';
import {startSentencePracticeV1,stopSentencePracticeV1,startTextMaster,stopTextMaster,textMasterAllowed,loadTextMasterCatalog} from './sentence-practice-v1.js?v=20261204-dialogues';
import {loadCardStats,invalidateCardStats,getStatsDiagnostics,formatCardMetric,formatAccuracy,reviewCounts} from './stats-client.js?v=2.16a';
import {loadReviewQueue,refreshReviewQueue} from './targeted-review-client.js?v=1.0.0';
import {renderMockTestPreflight,stopMockTest} from './mock-test.js?v=1.4.3';
import {initNavigation,navigate,replaceRoute,back,currentRoute} from './navigation.js?v=20261204-text-master-rollout';
import {setSessionProtection} from './session-protection.js?v=1.3.1';
import {loadPerformanceAssignments,performanceAssignmentsForPlan,performanceAssignmentById} from './performance-source.js?v=1.0.0';
import {startPerformanceLearning,stopPerformanceLearning} from './performance-learning.js?v=1.0.0';

const $=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot',"'":'&#39;'}[c]));
const root=$('#screen'),bottom=$('#bottom'),userEl=$('#user');
let state={plan:null,lesson:null,ids:null,practice:null,queue:[],index:0,score:0,wrongIds:[],checked:false,startedAt:0,renderer:null,cardStats:new Map(),lastResult:null,reviewData:null};
const perf=createPerfDebug({getStatsDiagnostics});
const PRACTICES={
  vocabulary:{label:'단어 학습',desc:'카드 · 뜻 · 철자',kind:'vocab-learning'},
  vocab_test:{label:'어휘 시험',desc:'정의 · 문맥 · 철자',kind:'vocab-test'},
  communication:{label:'Communication',desc:'핵심 대화 표현',kind:'stored'},
  grammar:{label:'Grammar',desc:'핵심 문법',kind:'stored'},
  sentences:{label:'본문외우기',desc:'본문 문장 완성',kind:'sentence-v1'},
  text_master:{label:'본문 · 대화문 Master',desc:'한국어 해석 · 영어 말하기 (테스트)',kind:'text-master'} ,
  reading:{label:'Reading',desc:'본문 이해',kind:'stored'},
  constructed_response:{label:'서술형',desc:'저장된 영작 · 교정 · 다답형',kind:'written'}
};

function scopeFor(plan){const scope=plan?.group?.scope||{},lessons=Array.isArray(scope.lessons)?scope.lessons.filter(x=>x?.lesson).map(x=>({...x,external:false})):[],external=Array.isArray(scope.external_passages)?scope.external_passages.map(x=>({...x,lesson:x?.lesson||x?.label||x?.unit_label||'',external:true})).filter(x=>x.lesson&&x.unit_id):[];if(lessons.length||external.length)return[...lessons,...external];return(plan?.units||[]).map(lesson=>({lesson,sections:plan?.practice_types||[],external:false}))}
function sectionsFor(plan,lesson){const row=scopeFor(plan).find(x=>String(x.lesson)===String(lesson)),sections=new Set((row?.sections||[]).map(x=>String(x).toLowerCase()));if(sections.has('vocabulary'))sections.add('vocab_test');sections.add('sentences');sections.delete('text_master');return sections}
function planById(id){return(trackingState().plans||[]).find(p=>String(p.id)===String(id))||null}
function taskById(plan,id){return (plan?.tasks||[]).find(t=>String(t.id)===String(id))||null}
function taskIsExternal(plan,task){return scopeFor(plan).some(x=>x.external&&String(x.unit_id||'')===String(task?.unit_id||''))}
function activeTasks(plan){return(plan?.tasks||[]).filter(t=>t?.active!==false)}
function tasksForUnit(plan,unitId){if(!unitId)return[];return activeTasks(plan).filter(t=>String(t?.unit_id||'')===String(unitId))}
function standaloneTasks(plan){const scoped=new Set(scopeFor(plan).map(x=>String(x?.unit_id||'')).filter(Boolean));return activeTasks(plan).filter(t=>!t?.unit_id||!scoped.has(String(t.unit_id)))}
function taskProgress(t){const p=t?.progress||{},done=Number(p.done)||0,target=Math.max(1,Number(p.target)||Number(t?.target_count)||10),percent=Math.min(100,Math.round(Number(p.percent)||done/target*100||0)),due=t?.due_at?new Date(t.due_at).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'}):'';return{done,target,percent,due}}
function inlineAssignments(plan,unitId){const rows=tasksForUnit(plan,unitId);if(!rows.length)return'';return `<div class="lesson-unit-assignments">${rows.map(t=>{const p=assignmentMetrics(t),label=PRACTICES[t.practice_type]?.label||t.practice_type||'과제';return `<button type="button" class="lesson-unit-assignment ${p.complete?'done':''}" data-task="${esc(t.id)}"><span class="lesson-unit-assignment-copy"><span class="lesson-unit-assignment-kicker"><b>선생님 과제 · ${esc(label)}</b>${p.due?`<span>마감 ${esc(p.due)}</span>`:''}</span><span class="assignment-result-breakdown">${esc(p.resultLabel)}</span></span><span class="lesson-unit-assignment-progress"><strong>${esc(p.statusLabel)}</strong><small>${p.done}/${p.target}문항 풀이</small></span></button>`}).join('')}</div>`}
function trackingId(q){return String(q?.tracking?.questionId||q?.id||'')}
function fieldState(key){return{get:()=>state[key],set:value=>{state[key]=value}}}
function setBottom(html=''){bottom.innerHTML=html;bottom.hidden=!html}
function error(message){root.innerHTML=`<div class="error">${esc(message)}</div>`;setBottom('')}
function updateUser(){const u=trackingState().user;userEl.textContent=u?.name||u?.username||'Student'}
function ring(p,label=null){const n=Math.max(0,Math.min(100,Math.round(Number(p)||0)));return `<span class="ring" style="--p:${n}%"><b>${label==null?`${n}%`:esc(label)}</b></span>`}
function emptyStat(){return{completed:0,total:0,coverage:0,accuracy:0,accuracySample:0}}
function hasCardData(plan){return state.cardStats.has(String(plan?.id||''))}
function cardData(plan){return state.cardStats.get(String(plan?.id||''))||{plan:emptyStat(),lessons:{}}}
function lessonRouteMatches(planId=state.plan?.id,lesson=state.lesson){const r=currentRoute();return r.view==='lesson'&&String(r.planId)===String(planId)&&String(r.lesson)===String(lesson)}
function practiceRouteMatches(practice,planId=state.plan?.id,lesson=state.lesson){const r=currentRoute();return r.view==='practice'&&String(r.planId)===String(planId)&&String(r.lesson)===String(lesson)&&String(r.practice)===String(practice)}
function reviewRouteMatches(planId=state.plan?.id){const r=currentRoute();return r.view==='review'&&String(r.planId)===String(planId)}
function mockRouteMatches(planId=state.plan?.id){const r=currentRoute();return r.view==='mock'&&String(r.planId)===String(planId)}
async function loadPlanCardStats(plan,{force=false}={}){try{const data=await loadCardStats(plan,trackingState().user?.id,{force});state.cardStats.set(String(plan.id),data);return data}catch(e){console.warn('[test-prep-v2] card stats failed',e);const fallback={plan:emptyStat(),lessons:{}};state.cardStats.set(String(plan.id),fallback);return fallback}}
async function refreshPlanCardStats(plan){invalidateCardStats(plan?.id);return loadPlanCardStats(plan,{force:true})}
async function preloadCardStats(){const plans=trackingState().plans||[];await Promise.all(plans.map(p=>loadPlanCardStats(p)))}
function mockCard(){return `<button class="wrong-card mock-entry-card" type="button" data-mock><span class="wrong-copy"><b>실전모의고사</b><small>25문항 · 45분 · 제출 후 채점</small></span><span class="wrong-cta">시험지 구성 →</span></button>`}
function reviewCard(plan,loaded){const r=reviewCounts(plan),total=(Number(r.now)||0)+(Number(r.later)||0),disabled=!loaded||!total;return `<button class="wrong-card" type="button" data-review ${disabled?'disabled':''}><span class="wrong-copy"><b>오답 집중 학습</b></span><span class="wrong-stats"><span class="wrong-stat"><strong>${loaded?r.now:'—'}</strong><small>지금 할 문제</small></span><span class="wrong-stat"><strong>${loaded?r.later:'—'}</strong><small>1시간 후 재복습</small></span><span class="wrong-stat"><strong>${loaded?total:'—'}</strong><small>총 남은 문제</small></span></span><span class="wrong-cta">${loaded?(total?'복습 선택 →':'오답 없음'):'불러오는 중…'}</span></button>`}
function assignmentCards(plan){const rows=standaloneTasks(plan);if(!rows.length)return'';return `<section class="assignment-section"><div class="assignment-section-title"><h3>선생님 과제</h3><span>${rows.length}개</span></div><div class="assignment-list">${rows.map(t=>{const p=assignmentMetrics(t),external=taskIsExternal(plan,t);return `<button type="button" class="assignment-card ${p.complete?'done':''}" data-task="${esc(t.id)}"><span class="assignment-main"><span class="assignment-kicker"><span>${esc(PRACTICES[t.practice_type]?.label||t.practice_type||'과제')}</span>${external?'<span class="external">외부지문</span>':''}</span><strong class="assignment-title">${esc(t.title||`${t.lesson||''} ${PRACTICES[t.practice_type]?.label||t.practice_type||''}`)}</strong><span class="assignment-meta"><span>${esc(t.lesson||'')}</span>${p.due?`<span>마감 ${esc(p.due)}</span>`:''}</span><span class="assignment-result-breakdown">${esc(p.resultLabel)}</span></span><span class="assignment-progress"><strong>${esc(p.statusLabel)}</strong><small>${p.done}/${p.target}문항 풀이</small></span></button>`}).join('')}</div></section>`}
function performanceCards(plan){const rows=performanceAssignmentsForPlan(plan.id);if(!rows.length)return'';return `<div class="performance-section-title">수행평가</div><div class="grid">${rows.map(a=>`<button class="tile performance-card" data-performance="${esc(a.id)}"><div class="exam-head"><div><span class="exam-school">수행평가</span><h3>${esc(a.title||'수행평가')}</h3><p>${esc(a.unit_key||'')}</p><span class="metric">${a.due_date?`${esc(a.due_date)}까지`:'문장 암기 · 쓰기 연습'}</span></div><span class="ring" style="--p:0%"><b>→</b></span></div></button>`).join('')}</div>`}

const BASKET_STATE='willena_testprep_v2_homework_basket_expanded';
let archivedHomework=new Set(),basketTab='active';
async function refreshArchivedHomework(){const r=await loadHomeworkArchives();archivedHomework=new Set((r.archives||[]).map(a=>String(a.task_id)))}
function basketExpanded(){return sessionStorage.getItem(BASKET_STATE)!=='0'}
function wireBasket(){
 const toggle=root.querySelector('[data-basket-toggle]');
 if(toggle)toggle.onclick=()=>{
  const next=toggle.getAttribute('aria-expanded')!=='true';
  sessionStorage.setItem(BASKET_STATE,next?'1':'0');
  toggle.setAttribute('aria-expanded',String(next));
  const list=toggle.closest('.homework-basket')?.querySelector('.homework-basket-content');
  if(list)list.hidden=!next;
  const arrow=toggle.querySelector('.homework-basket-chevron');if(arrow)arrow.textContent=next?'▾':'▸';
 };
 root.querySelectorAll('[data-basket-tab]').forEach(btn=>btn.onclick=()=>{
  basketTab=btn.dataset.basketTab;
  renderRoute(currentRoute());
 });
 root.querySelectorAll('[data-home-task]').forEach(b=>b.onclick=async()=>{
  const p=planById(b.dataset.homePlan),t=p&&taskById(p,b.dataset.homeTask);
  if(!t)return;
  if(b.dataset.homeArchived==='1')return;
  if(b.dataset.homeGold==='1'){
   if(b.disabled)return;
   b.disabled=true;
   try{
    await archiveHomework(t.id);
    archivedHomework.add(String(t.id));
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      b.classList.add('homework-burst');
      const rect=b.getBoundingClientRect();
      const burst=document.createElement('div');burst.className='homework-burst-particles';burst.setAttribute('aria-hidden','true');
      for(let i=0;i<14;i++){const star=document.createElement('span');star.textContent=i%3?'✦':'★';star.style.setProperty('--angle',String(i*360/14)+'deg');burst.appendChild(star)}
      burst.style.left=(rect.left+rect.width/2)+'px';burst.style.top=(rect.top+rect.height/2)+'px';document.body.appendChild(burst);
      await new Promise(resolve=>setTimeout(resolve,650));burst.remove();
    }
    renderRoute(currentRoute());
   }catch(e){b.disabled=false;console.warn('[homework archive]',e);alert(e.message||'보관에 실패했습니다. 다시 시도해 주세요.')}
   return;
  }
  navigate({view:'practice',planId:p.id,lesson:t.lesson,practice:t.practice_type,taskId:t.id});
 });
}

function verbMemoryTopics(plan){
  const book=String(plan?.book_key||''),units=Array.isArray(plan?.units)?plan.units:[];
  const has=n=>units.some(u=>new RegExp('^Lesson '+n+'($|[^0-9])','i').test(String(u)))&&scopeFor(plan).some(l=>new RegExp('^Lesson '+n+'($|[^0-9])','i').test(String(l.lesson))&&(l.sections||[]).includes('grammar'));
  if(!(plan?.practice_types||[]).includes('grammar'))return [];
  const a=[];
  if(book==='middle1-donga-leebyungmin'&&has(5)&&has(6))a.push({id:'inf-gerund',title:'to부정사 / 동명사'});
  if(book==='middle1-donga-leebyungmin'&&has(8))a.push({id:'dative-donga',title:'수여동사'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(8))a.push({id:'dative-ybm',title:'수여동사'});
  if(book==='middle1-donga-leebyungmin'&&has(6))a.push({id:'sensory-donga',title:'감각동사'});
  if(book==='middle2-donga-leebyungmin'&&has(7))a.push({id:'relative-object-donga2',title:'목적격 관계대명사'});
  if(book==='middle2-donga-leebyungmin'&&has(8))a.push({id:'wh-infinitive-donga2',title:'의문사 + to부정사'});
  if(book==='middle1-donga-leebyungmin'&&has(7))a.push({id:'comparative-donga',title:'비교급'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(7))a.push({id:'comparison-ybm',title:'비교급 / 최상급'});
  if(book==='middle1-donga-leebyungmin'&&has(7))a.push({id:'reflexive-donga',title:'재귀대명사'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(5))a.push({id:'reflexive-ybm',title:'재귀대명사'});
  if(book==='middle2-donga-leebyungmin'&&has(8))a.push({id:'so-that-donga2',title:'so ~ that'});
  if(book==='middle2-donga-leebyungmin'&&has(7))a.push({id:'although-donga2',title:'접속사 although'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(8))a.push({id:'purpose-infinitive-ybm',title:'목적의 to부정사'});
  if(book==='middle1-donga-leebyungmin'&&has(5))a.push({id:'it-donga',title:'비인칭 주어 it'});
  if(book==='middle1-donga-leebyungmin'&&has(4))a.push({id:'there-be-donga',title:'There is / There are'},{id:'past-donga',title:'과거시제'});
  if(book==='middle1-donga-leebyungmin'&&has(7))a.push({id:'when-donga',title:'접속사 when'});
  if(book==='middle1-donga-leebyungmin'&&has(8))a.push({id:'that-donga',title:'접속사 that'},{id:'should-donga',title:'조동사 should'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(6))a.push({id:'when-ybm',title:'접속사 when'},{id:'should-ybm',title:'조동사 should'});
  if(book==='middle1-ybm-kimeunhyeong'&&has(5))a.push({id:'nominal-infinitive-ybm',title:'명사적 용법 to부정사'});
  return a;
}
function verbMemoryCards(plans){
 const eligible=plans.filter(p=>verbMemoryTopics(p).length);
 if(!eligible.length)return '';
 const total=eligible.reduce((n,p)=>n+verbMemoryTopics(p).length,0);
 return `<button type="button" class="exam-card" data-verb-memory data-vm-plans="${esc(eligible.map(p=>p.id).join(','))}" style="display:flex;align-items:center;justify-content:space-between;text-align:left;padding:17px 20px;min-height:76px"><span><strong style="display:block;font-size:20px">문법 암기 <span data-vm-new hidden style="font-size:12px;color:var(--cyan-dark);margin-left:5px">필수 복습</span></strong><small data-vm-count style="display:block;color:var(--muted);margin-top:5px">${total}개 문법 · 핵심 정리 및 암기</small><small data-vm-notice hidden style="display:block;color:var(--cyan-dark);font-weight:700;margin-top:6px"></small></span><span data-vm-ring>${ring(0,"…")}</span></button>`;
}
let memoryModuleLoaded=null;
const verbMemoryModule=()=>import('./verb-memory-v1.js?v=20261203-shared-sentence-marks').then(mod=>(memoryModuleLoaded=mod,mod));
function memoryDepth(route){return route.memoryPanel==='exercise'?3:route.memoryPanel==='topic'?2:1}
window.addEventListener('willena:identity-confirmed',()=>{
  const route=currentRoute();
  if(route?.view==='grammar-memory'&&!document.querySelector('dialog.vm-dialog[open]'))void renderMemoryRoute(route).catch(e=>console.warn('[verb-memory] resume failed',e));
});
async function renderMemoryRoute(route){
  const ids=String(route.memoryPlans||'').split(',').filter(id=>planById(id));
  if(!ids.length||!ids.includes(route.planId)){await replaceRoute({view:'home'});return}
  if(!root.querySelector('[data-verb-memory]')){
    if(route.memoryOrigin==='plan')renderLessons(planById(route.planId));else renderHome();
  }
  const mod=await verbMemoryModule();
  if(JSON.stringify(currentRoute())!==JSON.stringify(route))return;
  const identity=window.WillenaIdleIdentity;
  if(identity?.blocksGrammarEntry?.()){void identity.check();return;}
  const controls={
    topic:(planId,deckId)=>navigate({...route,memoryPanel:'topic',memoryTopicPlan:planId,memoryDeck:deckId}),
    exercise:()=>navigate({...route,memoryPanel:'exercise'}),
    back:()=>back(),
    menu:()=>{const n=memoryDepth(currentRoute())-1;if(n>0)back(n)},
    close:()=>back(memoryDepth(currentRoute()))
  };
  await mod.openVerbMemory(ids,QuestionRenderer,controls,route);
}
async function refreshVerbMemoryCard(b){
 const host=b.querySelector('[data-vm-ring]');
 if(!host)return;
 try{
   const {loadVerbMemoryProgress}=await verbMemoryModule();
   const s=await loadVerbMemoryProgress(b.dataset.vmPlans.split(',').filter(Boolean));
   if(!b.isConnected)return;
   host.innerHTML=ring(s.percent);
   b.classList.toggle('vm-review-highlight',s.total>s.completed);const mark=b.querySelector('[data-vm-new]');if(mark)mark.hidden=s.total===s.completed;
   const count=b.querySelector('[data-vm-count]');if(count)count.textContent=s.total+'개 문법 · 핵심 정리 및 암기';
   const notice=b.querySelector('[data-vm-notice]');if(notice){notice.hidden=s.total<=s.completed;notice.textContent='시험 전 필수 복습 · 남은 문법 '+(s.total-s.completed)+'개 · 지금 시작하기 →';}
   host.setAttribute('aria-label',s.completed+' / '+s.total+' 문법 완료');
   b.title=s.completed+' / '+s.total+' 문법 완료';
 }catch(e){
   if(b.isConnected&&!host.dataset.loaded){host.innerHTML=ring(0,'—');host.title='진행률을 불러오지 못했습니다.'}
   console.warn('[verb-memory-progress]',e);return;
 }
 host.dataset.loaded='1';host.title='';
}
window.addEventListener('willena:verb-memory-progress',()=>{for(const b of root.querySelectorAll('[data-verb-memory]'))void refreshVerbMemoryCard(b)});
function wireVerbMemory(){
 for(const b of root.querySelectorAll('[data-verb-memory]')){
   void refreshVerbMemoryCard(b);
   b.onclick=async()=>{
     if(b.disabled)return;b.disabled=true;
     try{const ids=b.dataset.vmPlans.split(',').filter(Boolean),route=currentRoute();if(b.isConnected&&ids.length)await navigate({view:'grammar-memory',planId:route.view==='plan'?route.planId:ids[0],memoryPlans:ids.join(','),memoryOrigin:route.view==='plan'?'plan':'home',memoryPanel:'menu'})}
     catch(e){console.error('[verb-memory]',e);if(b.isConnected)alert('문법 암기를 열지 못했습니다. 다시 시도해 주세요.')}
     finally{b.disabled=false}
   };
 }
}

function textMasterCard(plans){
 if(!textMasterAllowed()||!plans.length)return '';
 return '<button type="button" class="exam-card" data-text-master data-tm-plans="'+esc(plans.map(p=>p.id).join(','))+'" style="display:flex;align-items:center;justify-content:space-between;text-align:left;padding:17px 20px;min-height:76px"><span><strong style="display:block;font-size:20px">본문 · 대화문 Master</strong><small data-tm-count style="display:block;color:var(--muted);margin-top:5px">한국어 해석 · 영어 말하기</small></span><span data-tm-ring>'+ring(0,'…')+'</span></button>';
}
let tmMenuData=null,tmMenuRequest=null;
async function getTextMasterRows(){if(tmMenuRequest)return tmMenuRequest;tmMenuRequest=loadTextMasterCatalog().then(rows=>(tmMenuData=rows,rows)).finally(()=>tmMenuRequest=null);return tmMenuRequest}
function paintTextMasterCard(button,rows){if(!button.isConnected)return;const ids=button.dataset.tmPlans.split(','),visible=rows.filter(r=>ids.includes(String(r.plan_id))),total=visible.reduce((n,r)=>n+3*r.total,0),done=visible.reduce((n,r)=>n+r.meaning+r.assisted+r.mastered,0);if(!total){button.hidden=true;return}button.hidden=false;button.querySelector('[data-tm-ring]').innerHTML=ring(Math.round(100*done/total));button.querySelector('[data-tm-count]').textContent=visible.length+'개 본문 · 한국어 해석 · 영어 말하기'}
function wireTextMaster(){const button=root.querySelector('[data-text-master]');if(!button)return;button.onclick=()=>{const route=currentRoute(),id=button.dataset.tmPlans.split(',')[0];if(id)void navigate({view:'text-master-menu',planId:id,textOrigin:route.view==='plan'?'plan':'home'})};if(tmMenuData)paintTextMasterCard(button,tmMenuData);void getTextMasterRows().then(rows=>paintTextMasterCard(button,rows)).catch(e=>console.warn('[text-master] card',e))}
window.addEventListener('willena:text-master-progress',()=>{const button=root.querySelector('[data-text-master]');if(button)void getTextMasterRows().then(rows=>paintTextMasterCard(button,rows)).catch(()=>{})});
function textMasterModeTotals(rows){const total=rows.reduce((n,r)=>n+Number(r.total||0),0);return {korean:{done:rows.reduce((n,r)=>n+Number(r.meaning||0),0),total},english:{done:rows.reduce((n,r)=>n+Number(r.assisted||0)+Number(r.mastered||0),0),total:total*2}}}
function paintTextMasterModeRings(rows){const modes=textMasterModeTotals(rows);for(const [mode,{done,total}] of Object.entries(modes)){const target=root.querySelector('[data-tm-mode-ring="'+mode+'"]'),count=root.querySelector('[data-tm-mode-count="'+mode+'"]');if(target)target.innerHTML=ring(total?Math.min(100,Math.round(100*done/total)):0);if(count)count.textContent=done+' / '+total+' 완료'}}
async function renderTextMasterMenu(route){
 if(!textMasterAllowed()){await replaceRoute({view:'home'});return}
 const english=route.textMode==='english',current=()=>JSON.stringify(currentRoute())===JSON.stringify(route);
 setBottom('');root.innerHTML='<button type="button" class="back" id="tmMenuBack">← 시험 대비</button><div class="heading"><div><h2>본문 · 대화문 Master</h2><p>원하는 연습부터 시작하세요.</p></div></div><div role="group" aria-label="연습 선택" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:18px"><button data-tm-mode="korean" class="exam-card" style="padding:15px;'+(!english?'border-color:var(--cyan-dark)':'')+'"><span data-tm-mode-ring="korean" style="display:flex;justify-content:center;margin:0 auto 10px">'+ring(0,'…')+'</span><strong>한국어 해석</strong><small style="display:block;color:var(--muted)">영어 → 한국어</small><small data-tm-mode-count="korean" style="display:block;color:var(--muted);margin-top:5px"></small></button><button data-tm-mode="english" class="exam-card" style="padding:15px;'+(english?'border-color:var(--cyan-dark)':'')+'"><span data-tm-mode-ring="english" style="display:flex;justify-content:center;margin:0 auto 10px">'+ring(0,'…')+'</span><strong>영어 말하기</strong><small style="display:block;color:var(--muted)">한국어 → 영어</small><small data-tm-mode-count="english" style="display:block;color:var(--muted);margin-top:5px"></small></button></div><div id="tmMenuContent" class="loading">본문 목록을 불러오는 중...</div>';
 $('#tmMenuBack').onclick=back;root.querySelectorAll('[data-tm-mode]').forEach(btn=>btn.onclick=()=>{if(btn.dataset.tmMode!==route.textMode)void replaceRoute({...route,textMode:btn.dataset.tmMode})});
 try{const all=await getTextMasterRows();if(!current())return;const rows=all.filter(r=>route.textOrigin!=='plan'||String(r.plan_id)===String(route.planId)).sort((a,b)=>String(a.book_label).localeCompare(String(b.book_label),'ko')||String(a.lesson).localeCompare(String(b.lesson),'ko',{numeric:true})||Number(a.dialogue)-Number(b.dialogue)||String(a.title).localeCompare(String(b.title))),blocks=[];paintTextMasterModeRings(rows);let book='',lesson='',kind='';
 for(let i=0;i<rows.length;i++){const p=rows[i];if(book!==p.book_label){book=p.book_label;lesson='';kind='';blocks.push('<div class="heading" style="margin-top:18px"><h2 style="font-size:18px">'+esc(book)+'</h2></div>')}if(lesson!==p.lesson){lesson=p.lesson;kind='';blocks.push('<h3 style="margin:15px 0 7px;font-size:14px;color:var(--muted)">'+esc(lesson)+'</h3>')}const nextKind=p.dialogue?'대화문':'본문';if(kind!==nextKind){kind=nextKind;blocks.push('<div style="font-size:12px;font-weight:800;color:var(--cyan-dark);margin:9px 0 5px">'+kind+'</div>')}const done=english?p.assisted+p.mastered:p.meaning,total=p.total*(english?2:1);blocks.push('<button type="button" class="exam-card" data-tm-passage="'+i+'" style="display:flex;align-items:center;justify-content:space-between;text-align:left;padding:13px 16px;min-height:68px"><span><strong style="display:block;font-size:16px">'+esc(p.title)+'</strong><small style="display:block;color:var(--muted);margin-top:5px">'+(p.dialogue?'대화문':'본문')+' · '+p.total+(p.dialogue?'개 대화 차례 · ':'문장 · ')+(english?'연습 ':'해석 ')+done+'/'+total+(english&&p.bestEnglish!==null?' · 최고 '+p.bestEnglish+'%':'')+'</small></span>'+ring(Math.round(done/total*100))+'</button>')}
 const container=$('#tmMenuContent');container.className='';container.innerHTML=blocks.join('')||'<div class="empty">배정된 본문 또는 대화문이 없습니다.</div>';container.querySelectorAll('[data-tm-passage]').forEach(btn=>btn.onclick=()=>{const p=rows[Number(btn.dataset.tmPassage)];if(p)void navigate({view:'text-master',planId:p.plan_id,lesson:p.lesson,passageId:p.passage_id,textUnit:p.unit_id,textOrigin:route.textOrigin,textMode:route.textMode,textMenuPlan:route.planId})})
 }catch(e){if(current())$('#tmMenuContent').textContent='본문 목록을 불러오지 못했어요. 다시 시도해 주세요.'}
}
async function renderTextMasterPassage(route){
 if(!textMasterAllowed()){await replaceRoute({view:'home'});return}
 const plan=planById(route.planId),current=()=>JSON.stringify(currentRoute())===JSON.stringify(route);
 setBottom('');root.innerHTML='<div class="loading">본문 문장을 불러오는 중...</div>';
 try{const rows=await getTextMasterRows();if(!current())return;const row=rows.find(x=>String(x.plan_id)===String(route.planId)&&x.passage_id===route.passageId&&(!route.textUnit||x.unit_id===route.textUnit));if(!plan||!row)throw Error('배정된 본문이 아닙니다.');root.innerHTML='<div id="textMasterHost"></div>';await startTextMaster({host:$('#textMasterHost'),plan,lesson:row.lesson,unitId:row.unit_id,passageId:row.passage_id,mode:route.textMode,onExit:back})}catch(e){if(current()){root.innerHTML='<button class="back" id="tmFailBack">← 본문 목록</button><div class="empty">본문을 불러오지 못했습니다. 다시 시도해 주세요.</div>';$('#tmFailBack').onclick=back;console.warn('[text-master]',e)}}
}
function renderHome(){state={...state,plan:null,lesson:null,practice:null,queue:[],index:0,renderer:null,reviewData:null};const plans=trackingState().plans||[];setBottom('');root.innerHTML=`<div class="heading"><div><h2>내 시험 대비</h2><p>학교 시험 범위를 선택하세요.</p></div></div>${verbMemoryCards(plans)}${textMasterCard(plans)}${assignmentOverview(plans,esc,basketExpanded(),archivedHomework,basketTab)}${plans.length?plans.map(p=>{const loaded=hasCardData(p),s=cardData(p).plan,r=reviewCounts(p),school=p.group?.school||'학교 시험';return `<button class="exam-card" data-plan="${esc(p.id)}"><div class="exam-head"><div><span class="exam-school">${esc(school)}</span><h3 class="exam-title">${esc(p.exam_name||'시험 대비')}</h3><div class="exam-book">${esc(p.book_label||'')}</div></div>${loaded?ring(s.coverage):ring(0,'…')}</div><div class="exam-meta">${loaded?`<span class="pill">${esc(formatCardMetric(s))}</span><span class="pill">${esc(formatAccuracy(s))}</span>`:'<span class="pill">통계 불러오는 중…</span>'}${p.exam_date?`<span class="pill">${esc(p.exam_date)}</span>`:''}${r.now?`<span class="pill">오답 지금 ${r.now}</span>`:''}${r.later?`<span class="pill">나중 ${r.later}</span>`:''}${activeTasks(p).length?`<span class="pill">과제 ${activeTasks(p).length}</span>`:''}</div></button>`}).join(''):'<div class="empty">지정된 시험 대비가 없습니다.</div>'}`;root.querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>navigate({view:'plan',planId:b.dataset.plan}));wireBasket();wireVerbMemory();wireTextMaster()}
function renderLessons(plan){state.plan=plan;state.lesson=null;state.practice=null;const lessons=scopeFor(plan),data=cardData(plan),loaded=hasCardData(plan);setBottom('');root.innerHTML=`<button class="back" id="homeBack">← 시험 대비</button><div class="heading"><div><h2>${esc(plan.book_label||'')}</h2><p>${esc(plan.exam_name||'Lesson 선택')}</p></div></div>${verbMemoryCards([plan])}${textMasterCard([plan])}${assignmentOverview(trackingState().plans||[],esc,basketExpanded(),archivedHomework,basketTab)}${reviewCard(plan,loaded)}${lessons.length?`<div class="grid">${lessons.map(l=>{const s=data.lessons?.[String(l.lesson)]?.summary||emptyStat();return `<article class="tile lesson-unit-card"><button type="button" class="lesson-unit-main" data-lesson="${esc(l.lesson)}"><div class="exam-head"><div>${l.external?'<span class="exam-school">외부지문</span>':''}<h3>${esc(l.lesson)}</h3><p>${esc((l.sections||[]).join(' · '))}</p><span class="metric">${loaded?`${esc(formatCardMetric(s))} · ${esc(formatAccuracy(s))}`:'통계 불러오는 중…'}</span></div>${loaded?ring(s.coverage):ring(0,'…')}</div></button></article>`}).join('')}</div>`:'<div class="empty">Lesson 범위가 없습니다.</div>'}${performanceCards(plan)}${mockCard()}`;$('#homeBack').onclick=back;wireBasket();wireVerbMemory();wireTextMaster();root.querySelector('[data-mock]')?.addEventListener('click',()=>navigate({view:'mock',planId:plan.id}));root.querySelector('[data-review]')?.addEventListener('click',()=>navigate({view:'review-select',planId:plan.id}));root.querySelectorAll('[data-task]').forEach(b=>{b.onclick=()=>{const t=taskById(plan,b.dataset.task);if(t)navigate({view:'practice',planId:plan.id,lesson:t.lesson,practice:t.practice_type,taskId:t.id})}});root.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>navigate({view:'lesson',planId:plan.id,lesson:b.dataset.lesson}));root.querySelectorAll('[data-performance]').forEach(b=>b.onclick=()=>navigate({view:'performance',planId:plan.id,assignmentId:b.dataset.performance}))}
async function renderLesson(plan,lesson){state.plan=plan;state.lesson=lesson;state.practice=null;state.renderer=null;const sections=sectionsFor(plan,lesson),data=cardData(plan).lessons?.[String(lesson)]||{summary:emptyStat(),practices:{}},loaded=hasCardData(plan);setBottom('');if(!lessonRouteMatches(plan.id,lesson))return;const available=Object.entries(PRACTICES).filter(([k])=>sections.has(k));root.innerHTML=`<button class="back" id="lessonBack">← ${esc(plan.book_label||'시험 대비')}</button><div class="lesson-head"><div class="heading"><div><h2>${esc(lesson)}</h2><p>${esc(plan.book_label||'')}</p></div></div></div>${available.length?`<div class="journey">${available.map(([k,p],i)=>{const s=data.practices?.[k]||emptyStat();return `<div class="journey-stop" data-practice="${k}"><div class="station">${i+1}</div><div class="stop-copy"><b>${esc(p.label)}</b><small>${esc(p.desc)}</small><div class="mini"><i style="width:${loaded?s.coverage:0}%"></i></div></div><div class="stop-stat">${loaded?`${s.completed} / ${s.total}`:'…'}<small>${loaded?(s.accuracySample?`${s.accuracy}% accuracy`:'— accuracy'):'loading'}</small></div></div>`}).join('')}</div>`:'<div class="empty">이 Lesson에 활성화된 영역이 없습니다.</div>'}`;$('#lessonBack').onclick=back;root.querySelectorAll('[data-practice]').forEach(b=>b.onclick=()=>navigate({view:'practice',planId:plan.id,lesson,practice:b.dataset.practice}))}

async function refreshAfterSentencePractice(){
  try{
    if(state.plan?.id)await refreshPlanSnapshot(state.plan.id);
    await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));
    const fresh=planById(state.plan?.id);
    if(fresh)state.plan=fresh;
    if(state.plan)await refreshPlanCardStats(state.plan);
  }catch(e){console.warn('[test-prep-v2] sentence stats refresh failed',e)}
  back();
}

async function refreshAfterPracticeExit({sessionClosed=false}={}){
  const planId=state.plan?.id;
  try{
    if(!sessionClosed)await completeSession({correct:state.score,total:state.index+(state.checked?1:0),wrongIds:state.wrongIds});
    if(planId)await refreshPlanSnapshot(planId);
    await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));
    const fresh=planById(planId);
    if(fresh)state.plan=fresh;
    if(state.plan)await refreshPlanCardStats(state.plan);
  }catch(e){console.warn('[test-prep-v2] practice-exit stats refresh failed',e)}
  back();
}

async function startPracticeRoute(plan,lesson,practice,taskId=null){const config=PRACTICES[practice];if(!config||(practice==='text_master'&&!textMasterAllowed())){return replaceRoute({view:'lesson',planId:plan.id,lesson})}const task=taskId?taskById(plan,taskId):null;state.plan=plan;state.lesson=lesson;state.practice=practice;state.queue=[];state.index=0;state.score=0;state.wrongIds=[];state.checked=false;state.renderer=null;root.innerHTML='<div class="loading">문제를 불러오는 중...</div>';setBottom('');try{const ids=await resolveContentIds(plan,lesson,task?.unit_id||null);if(!practiceRouteMatches(practice,plan.id,lesson))return;state.ids=ids;setTrackingContext(plan,lesson);if(practice==='text_master'){root.innerHTML='<div id="sentencePracticeHost"></div>';await startTextMaster({host:$('#sentencePracticeHost'),plan,lesson,unitId:ids.unitId,onExit:back});return}if(practice==='sentences'){root.innerHTML='<div id="sentencePracticeHost"></div>';const host=$('#sentencePracticeHost');await startSentencePracticeV1({host,plan,lesson,unitId:ids.unitId,onExit:refreshAfterSentencePractice});return}const frozen=task?await homeworkSet(task.id):null;const loaded=await loadPracticeContent({kind:config.kind,practice,unitId:ids.unitId,studentId:trackingState().user?.id||null,planId:plan.id,lesson,count:task?Math.max(1,Number(task.target_count)||10):20,homework:!!task,fixedQuestionIds:frozen?.initialized?frozen.question_ids:null});if(!practiceRouteMatches(practice,plan.id,lesson))return;if(loaded.mode==='workflow'&&loaded.kind==='vocab-learning'){root.innerHTML='<div id="vocabActivityHost"></div>';const host=$('#vocabActivityHost');await startVocabularyLearning({host,plan,lesson,unitId:ids.unitId,onExit:()=>refreshAfterPracticeExit({sessionClosed:true})});return}if(!loaded.rawCount){root.innerHTML=`<button class="back" id="emptyBack">← ${esc(lesson)}</button><div class="empty">이 영역에 사용할 문제가 없습니다.</div>`;$('#emptyBack').onclick=back;return}if(!loaded.pool.length){root.innerHTML=`<button class="back" id="emptyBack">← ${esc(lesson)}</button><div class="empty">선택할 수 있는 문제가 없습니다.</div>`;$('#emptyBack').onclick=back;return}state.queue=loaded.pool;
if(task){
 if(['sentences','vocabulary'].includes(practice))throw Error('이 숙제 유형의 고정 문제 세트는 아직 지원하지 않습니다.');
 let hw=frozen;
 if(!hw.initialized){
   const chosen=[...new Map(loaded.pool.map(q=>[trackingId(q),q])).values()];
   const target=Math.max(1,Number(task.target_count)||10);
   if(!chosen.length)throw Error('이 숙제에 사용할 문제가 없습니다.');
   hw=await homeworkSet(task.id,chosen.slice(0,Math.min(target,chosen.length)).map(trackingId));
 }
 if(hw.complete){await refreshTrackingState();await loadAssignmentResults().catch(()=>{});return homeworkCompleteScreen(hw)}
 const ids=hw.next_question_ids||[];
 const map=new Map(loaded.pool.map(q=>[trackingId(q),q]));
 const next=ids.map(id=>map.get(String(id)));
 if(!next.length||next.some(q=>!q))throw Error('저장된 숙제 문제를 찾을 수 없습니다. 선생님에게 알려 주세요.');
 state.queue=next;state.homeworkTaskId=task.id;state.homeworkPool=loaded.pool;
}else state.homeworkTaskId=null;
await startSession(practice);if(!practiceRouteMatches(practice,plan.id,lesson))return;renderQuestion()}catch(e){if(!practiceRouteMatches(state.practice))return;console.error('[test-prep-v2] start failed',e);error(e.message||'문제를 불러오지 못했습니다.')}}
function current(){return state.queue[state.index]||null}
function headerFor(q){const code=q.source?.code||'',source=code?`<span class="badge ${code.toLowerCase()}" title="${code==='Z'?'Zocbo':code==='W'?'Willena authored':'Book reference'}">${code}</span>`:'';return `<div class="practice-head"><div><button class="back" id="practiceBack" data-session-back>← ${esc(state.lesson)}</button><div class="practice-meta">${source}<span>${esc(state.plan.book_label||'')}</span><span>·</span><span>${esc(PRACTICES[state.practice]?.label||state.practice)}</span></div></div><strong>${state.index+1} / ${state.queue.length}</strong></div><div class="progress"><i style="width:${Math.round(state.index/Math.max(1,state.queue.length)*100)}%"></i></div>`}
let practiceQuestionSession=null;
function getPracticeQuestionSession(){if(practiceQuestionSession)return practiceQuestionSession;practiceQuestionSession=createQuestionSession({root,bottom,Renderer:QuestionRenderer,gradeQuestion,recordAttempt,isActive:()=>practiceRouteMatches(state.practice),getEntry:current,getQuestion:q=>q,renderHeader:(_,q)=>headerFor(q),getPracticeType:()=>state.practice,onCorrect:()=>{state.score++},onWrong:(_,q)=>{state.wrongIds.push(trackingId(q))},onFinished:finishPractice,disableSavedProgress:()=>!!state.homeworkTaskId,onBack:()=>refreshAfterPracticeExit(),checkedState:fieldState('checked'),indexState:fieldState('index'),startedAtState:fieldState('startedAt'),rendererState:fieldState('renderer'),queueLength:()=>state.queue.length,buttonIds:{skip:'skipQuestion',check:'checkAnswer'},logLabel:'practice'});return practiceQuestionSession}
function renderQuestion(){return getPracticeQuestionSession().render()}
async function checkAnswer(){return getPracticeQuestionSession().check()}
async function skipQuestion(){return getPracticeQuestionSession().skip()}
function homeworkCompleteScreen(hw){
 // A completed mission no longer has in-progress work to protect.
 setSessionProtection(false);
 state.homeworkTaskId=null;setBottom('');
 root.innerHTML='<div class="card result homework-gold-result"><div class="score">★ GOLD ★</div><h2>숙제 완료!</h2><div class="statline">최종 완료 100% · 전체 정확도 '+(hw.overall_accuracy_percent??'—')+'%</div><button class="tile" id="homeworkDone" style="min-height:auto;margin-top:20px">숙제 바구니로 돌아가기</button></div>';
 $('#homeworkDone').onclick=()=>navigate({view:'home'});
}
async function finishPractice(){
 const route=currentRoute();if(route.view!=='practice')return;
 setBottom('');
 if(state.homeworkTaskId){
  const id=state.homeworkTaskId;
  try{
   const result=await completeSession({correct:state.score,total:state.queue.length,wrongIds:state.wrongIds});
   if(result?.queued)throw Error('답안이 아직 저장되지 않았어요.');
   let hw=await homeworkSet(id);
   if(hw.complete){await refreshTrackingState();await loadAssignmentResults().catch(()=>{});return homeworkCompleteScreen(hw)}
   const lookup=new Map(state.homeworkPool.map(q=>[trackingId(q),q]));
   const ids=hw.next_question_ids||[],next=ids.map(x=>lookup.get(String(x)));
   if(!next.length||next.some(q=>!q))throw Error('복습 문제를 다시 불러오지 못했습니다.');
   state.queue=next;state.index=0;state.score=0;state.wrongIds=[];state.checked=false;state.renderer=null;
   await startSession(state.practice);
   renderQuestion();
   return;
  }catch(e){
   root.innerHTML='<div class="error">숙제 답안 저장을 확인하지 못했습니다. '+esc(e.message)+'</div><button class="tile" id="retryHomeworkSave">다시 시도</button>';
   $('#retryHomeworkSave').onclick=finishPractice;
   return;
  }
 }
 try{await completeSession({correct:state.score,total:state.queue.length,wrongIds:state.wrongIds});if(state.plan?.id)await refreshPlanSnapshot(state.plan.id);await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));const fresh=planById(state.plan.id);if(fresh)state.plan=fresh;await refreshPlanCardStats(state.plan)}catch(e){console.warn('[test-prep-v2] finish/refresh failed',e)}
 if(!practiceRouteMatches(state.practice,route.planId,route.lesson))return;
 const pct=state.queue.length?Math.round(state.score/state.queue.length*100):0;
 state.lastResult={planId:route.planId,lesson:route.lesson,practice:route.practice,score:state.score,total:state.queue.length,wrong:state.wrongIds.length,pct};
 await replaceRoute({view:'result',planId:route.planId,lesson:route.lesson,practice:route.practice});
}
async function returnToLessonFresh(plan,route){
  const btn=$('#resultBack');if(btn){btn.disabled=true;btn.textContent='업데이트 중...'}
  try{
    if(plan?.id)await refreshPlanSnapshot(plan.id);
    await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));
    const fresh=planById(plan?.id);
    if(fresh)state.plan=fresh;
    if(state.plan)await refreshPlanCardStats(state.plan);
  }catch(e){console.warn('[test-prep-v2] result-back refresh failed',e)}
  await replaceRoute({view:'lesson',planId:route.planId,lesson:route.lesson});
}
function renderResult(plan,route){const r=state.lastResult;if(!r||String(r.planId)!==String(route.planId)||String(r.lesson)!==String(route.lesson)||String(r.practice)!==String(route.practice)){replaceRoute({view:'lesson',planId:route.planId,lesson:route.lesson});return}state.plan=plan;state.lesson=route.lesson;state.practice=null;setBottom('');root.innerHTML=`<div class="card result"><div class="score">${r.score}/${r.total}</div><h2>${r.pct>=80?'좋아요!':'한 번 더 확인해 보세요.'}</h2><div class="statline">정답률 ${r.pct}% · 틀린/건너뛴 문제 ${r.wrong}개</div><div style="margin-top:22px"><button class="tile" id="resultBack" style="text-align:center;min-height:auto">${esc(route.lesson)}로 돌아가기</button></div></div>`;$('#resultBack').onclick=()=>returnToLessonFresh(plan,route)}

function reviewWaitText(iso){if(!iso)return'';const ms=new Date(iso).getTime()-Date.now();if(!Number.isFinite(ms)||ms<=0)return'곧 다시 복습할 수 있어요.';const mins=Math.max(1,Math.ceil(ms/60000));return mins>=60?`약 ${Math.ceil(mins/60)}시간 후 다시 복습할 수 있어요.`:`약 ${mins}분 후 다시 복습할 수 있어요.`}
function reviewOverview(data){const s=data?.summary||{};return `<div class="review-overview"><div><b>${s.now||0}</b><span>지금</span></div><div><b>${s.later||0}</b><span>나중</span></div><div><b>${s.cleared||0}</b><span>완료</span></div></div>`}
const REVIEW_CATEGORIES=[
 {key:'grammar',label:'문법',types:['grammar']},
 {key:'vocabulary',label:'어휘',types:['vocabulary','vocab_test']},
 {key:'reading',label:'본문',types:['reading']},
 {key:'communication',label:'대화문',types:['communication']},
 {key:'constructed_response',label:'서술형',types:['constructed_response']}
];
function reviewFilter(route=currentRoute()){
 const category=REVIEW_CATEGORIES.find(c=>c.key===route.reviewCategory);
 return {unitId:route.reviewUnit||null,practiceTypes:category?.types||null};
}
let reviewPickerRequest=0;
async function renderReviewPicker(plan){
 const request=++reviewPickerRequest;
 state.plan=plan;state.lesson=null;state.practice=null;state.renderer=null;setBottom('');
 const active=()=>request===reviewPickerRequest&&currentRoute()?.view==='review-select'&&String(currentRoute()?.planId)===String(plan.id);
 root.innerHTML='<button class="back" id="reviewPickerBack">← 시험 범위</button><div class="heading"><h2>오답 집중 학습</h2></div><div class="loading">오답을 불러오는 중...</div>';
 $('#reviewPickerBack').onclick=back;
 try{
  const data=await loadReviewQueue(plan,{force:true,limit:1});
  if(!active())return;
  const s=data.summary||{},units=new Map();
  for(const g of data.groups||[]){if(!g.unitId)continue;if(!units.has(g.unitId))units.set(g.unitId,{id:g.unitId,lesson:g.lesson,groups:[]});units.get(g.unitId).groups.push(g)}
  const scope=scopeFor(plan);
  const rank=u=>{const i=scope.findIndex(x=>String(x.unit_id||'')===u.id||String(x.lesson)===u.lesson);return i<0?999:i};
  const rows=[...units.values()].sort((a,b)=>rank(a)-rank(b)||a.lesson.localeCompare(b.lesson,undefined,{numeric:true}));
  const count=(u,types)=>u.groups.filter(g=>types.includes(g.practiceType)).reduce((a,g)=>({now:a.now+g.now,later:a.later+g.later}),{now:0,later:0});
  root.innerHTML=`<button class="back" id="reviewPickerBack">← 시험 범위</button><div class="heading"><div><h2>오답 집중 학습</h2><p>${esc(plan.exam_name||'전체 시험 범위')}</p></div></div>${reviewOverview(data)}<button class="review-target-all" data-review-all ${s.now?'':'disabled'}><span><b>전체 범위 오답</b><small>모든 단원 · 최대 20문항</small></span><strong>${s.now||0} <span>→</span></strong></button><div class="review-target-rows">${rows.map(u=>{const cats=REVIEW_CATEGORIES.map(c=>({...c,...count(u,c.types)})).filter(c=>c.now||c.later||u.groups.some(g=>c.types.includes(g.practiceType)));if(!cats.some(c=>c.now||c.later))return '';return `<section class="review-target-unit"><div class="review-target-unit-head"><b>${esc(u.lesson)}</b><small>${cats.reduce((n,c)=>n+c.now,0)}개 지금</small></div><div class="review-target-grid">${cats.map(c=>`<button type="button" data-review-unit="${esc(u.id)}" data-review-category="${esc(c.key)}" ${c.now?'':'disabled'} aria-label="${esc(u.lesson+' '+c.label+' '+c.now+'개')}"><span>${esc(c.label)}</span><strong>${c.now}</strong>${c.later?`<small>나중 ${c.later}</small>`:''}</button>`).join('')}</div></section>`}).join('')}</div>${!s.total?'<div class="review-message"><h3>오답을 모두 정리했어요!</h3></div>':!s.now?`<div class="review-message"><p>${esc(reviewWaitText(s.nextReviewAt))}</p></div>`:''}`;
  $('#reviewPickerBack').onclick=back;
  root.querySelector('[data-review-all]')?.addEventListener('click',()=>navigate({view:'review',planId:plan.id}));
  root.querySelectorAll('[data-review-unit]').forEach(b=>b.addEventListener('click',()=>navigate({view:'review',planId:plan.id,reviewUnit:b.dataset.reviewUnit,reviewCategory:b.dataset.reviewCategory})));
 }catch(e){if(!active())return;root.innerHTML=`<button class="back" id="reviewPickerBack">← 시험 범위</button><div class="error">${esc(e.message||'오답을 불러오지 못했습니다.')}</div><button class="review-secondary" id="reviewPickerRetry">다시 시도</button>`;$('#reviewPickerBack').onclick=back;$('#reviewPickerRetry').onclick=()=>renderReviewPicker(plan)}
}
async function startReviewRoute(plan){const filter=reviewFilter();state.plan=plan;state.lesson=null;state.practice=null;state.queue=[];state.index=0;state.score=0;state.wrongIds=[];state.checked=false;state.renderer=null;state.reviewData=null;root.innerHTML='<div class="loading">오답을 준비하는 중...</div>';setBottom('');try{const data=await loadReviewQueue(plan,{force:true,limit:20,...filter});if(!reviewRouteMatches(plan.id))return;const queue=(data.items||[]).map(item=>({item,question:reviewQuestionFromItem(item)})).filter(x=>x.question&&questionAllowedForStudent(x.question,trackingState().user?.id||null));state.reviewData=data;state.queue=queue;if(!queue.length){renderReviewWaiting(plan,data);return}renderReviewQuestion()}catch(e){if(!reviewRouteMatches(plan.id))return;console.error('[test-prep-v2] review load failed',e);root.innerHTML=`<button class="back" id="reviewLoadBack">← 시험 범위</button><div class="error">${esc(e.message||'오답을 불러오지 못했습니다.')}</div>`;$('#reviewLoadBack').onclick=back}}
function renderReviewWaiting(plan,data){if(!reviewRouteMatches(plan.id))return;const s=data?.summary||{},missing=Number(data?.meta?.missingContent)||0;setBottom('');let title='오답을 모두 정리했어요!',copy='지금 복습할 문제가 없습니다.';if((s.now||0)>0&&!state.queue.length){title='오답 내용을 불러오지 못했어요.';copy=missing?`현재 콘텐츠와 연결되지 않은 오답이 ${missing}개 있습니다.`:'잠시 후 다시 시도해 주세요.'}else if((s.later||0)>0){title='지금 할 오답은 끝났어요.';copy=`${s.later}개는 잠시 뒤 다시 확인합니다. ${reviewWaitText(s.nextReviewAt)}`}root.innerHTML=`<button class="back" id="reviewWaitBack">← ${esc(plan.book_label||'시험 범위')}</button><div class="heading"><div><h2>오답 복습</h2><p>${esc(plan.exam_name||'전체 시험 범위')}</p></div></div><div class="review-panel">${reviewOverview(data)}<div class="review-message"><h3>${esc(title)}</h3><p>${esc(copy)}</p></div></div>`;$('#reviewWaitBack').onclick=back}
function currentReview(){return state.queue[state.index]||null}
function reviewHeader(item,q){const code=q.source?.code||'',source=code?`<span class="badge ${code.toLowerCase()}">${code}</span>`:'';const label=PRACTICES[item.practiceType]?.label||item.practiceType;return `<div class="practice-head"><div><button class="back" id="reviewBack" data-session-back>← 오답</button><div class="practice-meta">${source}<span>${esc(item.lesson)}</span><span>·</span><span>${esc(label)}</span></div></div><strong>${state.index+1} / ${state.queue.length}</strong></div><div class="progress"><i style="width:${Math.round(state.index/Math.max(1,state.queue.length)*100)}%"></i></div>`}
let reviewQuestionSession=null;
function getReviewQuestionSession(){if(reviewQuestionSession)return reviewQuestionSession;reviewQuestionSession=createQuestionSession({root,bottom,Renderer:QuestionRenderer,gradeQuestion,recordAttempt,isActive:()=>reviewRouteMatches(),getEntry:currentReview,getQuestion:row=>row?.question,renderHeader:(row,q)=>reviewHeader(row.item,q),getPracticeType:row=>row.item.practiceType,getAttemptExtras:row=>({source:'wrong-review',metadata:{review_stage_before:row.item.reviewStage,canonical_id:row.item.canonicalId}}),onBeforeRender:row=>{state.lesson=row.item.lesson;state.practice=row.item.practiceType;setTrackingContext(state.plan,row.item.lesson)},onCorrect:()=>{state.score++},onWrong:row=>{state.wrongIds.push(row.item.canonicalId)},onFinished:finishReview,onBack:back,checkedState:fieldState('checked'),indexState:fieldState('index'),startedAtState:fieldState('startedAt'),rendererState:fieldState('renderer'),queueLength:()=>state.queue.length,buttonIds:{skip:'skipReview',check:'checkReview'},logLabel:'review'});return reviewQuestionSession}
function renderReviewQuestion(){return getReviewQuestionSession().render()}
async function checkReviewAnswer(){return getReviewQuestionSession().check()}
async function skipReviewQuestion(){return getReviewQuestionSession().skip()}
async function finishReview(){const route=currentRoute();if(route.view!=='review')return;const answered=state.queue.length,correct=state.score;setBottom('');root.innerHTML='<div class="loading">오답 결과를 정리하는 중...</div>';let data=state.reviewData;try{await completeSession({correct,total:answered,wrongIds:state.wrongIds});if(state.plan?.id)await refreshPlanSnapshot(state.plan.id);await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));const fresh=planById(state.plan.id);if(fresh)state.plan=fresh;await refreshPlanCardStats(state.plan);data=await refreshReviewQueue(state.plan,{limit:20,...reviewFilter(route)});state.reviewData=data}catch(e){console.warn('[test-prep-v2] review finish refresh failed',e)}if(!reviewRouteMatches(route.planId))return;renderReviewDone(state.plan,data,answered,correct)}
function renderReviewDone(plan,data,answered,correct){const s=data?.summary||{},canContinue=(s.now||0)>0;setBottom('');root.innerHTML=`<button class="back" id="reviewDoneBack">← ${esc(plan.book_label||'시험 범위')}</button><div class="card result review-result"><div class="score">${correct}/${answered}</div><h2>${canContinue?'이번 묶음 복습 완료':'지금 할 오답 완료'}</h2><div class="statline">${canContinue?`지금 ${s.now}개 · 나중 ${s.later||0}개`:(s.later?`${s.later}개는 1시간 후 다시 복습해요.`:'모든 오답을 정리했어요.')}</div>${reviewOverview(data)}<div class="review-actions">${canContinue?'<button class="review-primary" id="reviewContinue">다음 오답 계속하기 →</button>':''}<button class="review-secondary" id="reviewReturn">오답 선택으로 돌아가기</button></div></div>`;$('#reviewDoneBack').onclick=back;$('#reviewReturn').onclick=back;$('#reviewContinue')?.addEventListener('click',()=>replaceRoute({...currentRoute(),view:'review',planId:plan.id}))}

function beforeRouteChange(previous,next){
  if(previous?.view==='text-master')stopTextMaster();
  if(previous?.view==='grammar-memory'&&next?.view!=='grammar-memory')memoryModuleLoaded?.closeVerbMemory();
  if(previous?.view==='performance'&&next?.view!=='performance'){stopPerformanceLearning().catch(e=>console.warn('[test-prep-v2] performance leave close failed',e));setBottom('');return}
  if(previous?.view==='practice'&&previous.practice==='text_master'){stopTextMaster();setBottom('');return}
  if(previous?.view==='practice'&&next?.view!=='practice'){
    try{window.speechSynthesis?.cancel?.()}catch(_){ }
    // finishPractice already closed + refreshed before moving practice -> result.
    if(next?.view==='result'){state.renderer=null;setBottom('');return}
    const planId=previous.planId||state.plan?.id||null;
    const closeAndRefresh=async()=>{
      try{
        if(previous.practice==='sentences')await stopSentencePracticeV1();
        else if(previous.practice==='vocabulary')await completeSession({correct:0,total:0,wrongIds:[]});
        else await completeSession({correct:state.score,total:state.index+(state.checked?1:0),wrongIds:state.wrongIds});
        if(planId)await refreshPlanSnapshot(planId);
        await refreshTrackingState();await loadAssignmentResults().catch(e=>console.warn('[test-prep-v2] assignment results refresh unavailable',e));
        const fresh=planById(planId);
        if(fresh)state.plan=fresh;
        if(state.plan)await refreshPlanCardStats(state.plan);
        const route=currentRoute();
        if(route&&['home','plan','lesson'].includes(route.view))await renderRoute(route);
      }catch(e){console.warn('[test-prep-v2] practice leave refresh failed',e)}
    };
    closeAndRefresh();
    state.renderer=null;setBottom('');return;
  }
  if(previous?.view==='review'&&next?.view!=='review'){completeSession({correct:state.score,total:state.index+(state.checked?1:0),wrongIds:state.wrongIds}).catch(e=>console.warn('[test-prep-v2] review leave close failed',e));state.renderer=null;setBottom('');return}
  if(previous?.view==='mock'&&next?.view!=='mock'){stopMockTest();state.renderer=null;setBottom('')}
}
async function renderRoute(route){if(route.view==='text-master-menu'){await renderTextMasterMenu(route);return}if(route.view==='text-master'){await renderTextMasterPassage(route);return}if(route.view==='grammar-memory'){await renderMemoryRoute(route);return}if(route.view==='home'){renderHome();return}const plan=planById(route.planId);if(!plan){await replaceRoute({view:'home'});return}if(route.view==='plan'){renderLessons(plan);return}if(route.view==='performance'){const assignment=performanceAssignmentById(route.assignmentId);if(!assignment||String(assignment.plan_id)!==String(plan.id)){await replaceRoute({view:'plan',planId:plan.id});return}state.plan=plan;state.lesson=assignment.unit_key||null;state.practice='performance';state.renderer=null;setBottom('');await startPerformanceLearning({host:root,bottom,plan,assignment,studentId:trackingState().user?.id||null,onExit:back});return}if(route.view==='mock'){state.plan=plan;state.lesson=null;state.practice=null;state.renderer=null;setBottom('');await renderMockTestPreflight({host:root,plan,studentId:trackingState().user?.id||null,onBack:back});return}if(route.view==='lesson'){await renderLesson(plan,route.lesson);return}if(route.view==='practice'){await startPracticeRoute(plan,route.lesson,route.practice,route.taskId||null);return}if(route.view==='review-select'){await renderReviewPicker(plan);return}if(route.view==='review'){await startReviewRoute(plan);return}if(route.view==='result'){renderResult(plan,route)}}
async function refreshVisibleStats(){const route=currentRoute();if(route&&['home','plan','lesson'].includes(route.view))await renderRoute(route)}

async function boot(){try{perf.update();root.innerHTML='<div class="loading">Test Prep v2.25을 준비하는 중...</div>';await initTracking();if(!trackingState().user)return;await refreshArchivedHomework().catch(e=>console.warn('[v2] archive load failed',e));perf.mark('auth');try{await loadAssignmentResults()}catch(e){console.warn('[test-prep-v2] assignment results unavailable',e)}updateUser();try{await loadPerformanceAssignments()}catch(e){console.warn('[test-prep-v2] performance assignments unavailable',e)}let route=initNavigation({render:renderRoute,beforeRouteChange,initialRoute:{view:'home'}});if(route.view==='practice'||route.view==='result'){route={view:'lesson',planId:route.planId,lesson:route.lesson};await replaceRoute(route,{render:false})}if(route.view==='review'){route={view:'plan',planId:route.planId};await replaceRoute(route,{render:false})}await renderRoute(route);
const params=new URLSearchParams(location.search);
const focusedTaskId=params.get('homework');
if(params.get('grammar-memory')==='1'&&!focusedTaskId){
  const url=new URL(location.href);url.searchParams.delete('grammar-memory');history.replaceState(history.state,'',url);
  if(currentRoute().view!=='home')await replaceRoute({view:'home'});
  const b=root.querySelector('[data-verb-memory]'),ids=b?.dataset.vmPlans.split(',').filter(Boolean)||[];
  if(ids.length)await navigate({view:'grammar-memory',planId:ids[0],memoryPlans:ids.join(','),memoryOrigin:'home',memoryPanel:'menu'});
}
if(focusedTaskId){
  const match=(trackingState().plans||[]).map(plan=>({plan,task:taskById(plan,focusedTaskId)})).find(x=>x.task&&x.task.active!==false);
  if(match&&match.task.lesson&&PRACTICES[match.task.practice_type]){
    await navigate({view:'practice',planId:match.plan.id,lesson:match.task.lesson,practice:match.task.practice_type,taskId:match.task.id});
  }else{
    const notice=document.createElement('div');
    notice.className='card';notice.setAttribute('role','alert');
    notice.style.cssText='border:2px solid #b8e9ed;border-radius:18px;padding:18px;margin:16px 0;color:#267e87;background:#fff';
    notice.textContent='선택한 숙제를 찾을 수 없어요. 배정된 숙제 목록을 확인하세요.';
    root.prepend(notice);
  }
}
perf.mark('ui');preloadCardStats().then(async()=>{perf.mark('stats');await refreshVisibleStats()}).catch(e=>{console.warn('[test-prep-v2] background stats failed',e);perf.mark('stats')})}catch(e){console.error('[test-prep-v2] boot failed',e);error(e.message||'앱을 시작하지 못했습니다.');perf.update()}finally{window.WillenaHomeworkDeepLinkSplash?.hide()}}
boot();