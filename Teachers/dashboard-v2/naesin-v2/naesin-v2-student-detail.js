(function(){
'use strict';
const LABELS={vocabulary:'단어 학습',vocab_test:'어휘 문제',grammar:'문법',sentences:'본문',communication:'의사소통',reading:'독해',constructed_response:'서술형'};
const ORDER=['vocabulary','vocab_test','grammar','sentences','communication','reading','constructed_response'];
const GRAMMAR_KO={be_present:'be동사 현재형',simple_present:'일반동사 현재형',questions:'의문문',imperatives:'명령문',modal_can_will:'조동사 can / will',present_progressive:'현재진행형',simple_past:'과거시제',gerund:'동명사',be_going_to:'be going to 미래 표현',there_is_are:'There is / There are 구문',comparison:'비교 표현',to_infinitives:'to부정사',that_clauses:'that절',time_clauses:'시간 부사절',ditransitive_verbs:'수여동사 (4형식)',dummy_it:'비인칭·가주어 it',to_infinitive_object:'to부정사의 목적어 역할',sensory_linking_verbs:'감각동사 + 형용사',comparatives:'비교급',when_clause:'when절',that_clause:'that절',to_infinitive_nominal:'to부정사의 명사적 용법',reflexive_pronouns:'재귀대명사',should:'조동사 should',when_time_clause:'접속사 when의 시간 부사절',superlatives:'최상급',to_infinitive_purpose:'to부정사의 부사적 용법 (목적)',dummy_it_to_infinitive:'가주어 it + to부정사',comparative_correlative:'the 비교급, the 비교급',subject_verb_agreement:'주어와 동사의 수일치',perception_verbs:'지각동사',present_participle:'현재분사',as_as_comparison:'원급 비교 as ~ as',noun_modifier:'명사를 수식하는 표현',passive_voice:'수동태',have_to:'have to',infinitive_to:'to부정사',irregular_verbs:'불규칙 동사'};
let current={studentId:null,planId:null,groupId:null,data:null,wrongData:null,wrongLoading:false,wrongFilter:'all',grammarOpen:null,tab:'progress',progressRows:null,progressFilters:{},progressMode:'rolling',progressAttemptHistory:null,progressShowRetries:true};
let refreshPromise=null;
const q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c])),n=v=>Number.isFinite(Number(v))?Number(v):0,maybePct=v=>v==null?'—':`${Math.round(Number(v)||0)}%`,scoreClass=v=>v==null?'':Number(v)>=80?'score-good':Number(v)>=50?'score-mid':'score-low',examType=v=>v==='final'?'기말고사':'중간고사',nameOf=s=>s?.korean_name||s?.name||s?.username||'Student';
function fmtDate(v){if(!v)return'—';const d=new Date(v);return Number.isNaN(d.getTime())?'—':d.toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}
function mount(){if(q('#na2DetailBg'))return;const bg=document.createElement('div');bg.className='na2-detail-bg';bg.id='na2DetailBg';bg.innerHTML=`<section class="na2-detail-modal" role="dialog" aria-modal="true" aria-labelledby="na2DetailName"><header class="na2-detail-head"><div class="na2-detail-title"><h2 id="na2DetailName">학생</h2><p id="na2DetailMeta"></p></div><div class="na2-detail-actions"><div class="na2-detail-nav" aria-label="학생 이동"><button class="na2-detail-nav-btn" id="na2DetailPrev" type="button" aria-label="이전 학생" title="이전 학생" disabled>‹</button><span class="na2-detail-nav-count" id="na2DetailPosition" aria-live="polite"></span><button class="na2-detail-nav-btn" id="na2DetailNext" type="button" aria-label="다음 학생" title="다음 학생" disabled>›</button></div><button class="na2-detail-close" id="na2DetailClose" type="button" aria-label="닫기">×</button></div></header><nav class="na2-detail-tabs" id="na2DetailTabs"><button type="button" data-tab="progress" class="active">학습 성장</button><button type="button" data-tab="lessons">레슨 진도</button><button type="button" data-tab="summary">요약</button><button type="button" data-tab="wrong">오답</button><button type="button" data-tab="activity">활동</button><button type="button" data-tab="grammar">문법 패턴</button></nav><div class="na2-detail-body" id="na2DetailBody"><div class="na2-detail-loading">불러오는 중…</div></div></section>`;document.body.appendChild(bg);q('#na2DetailClose').onclick=close;q('#na2DetailPrev').addEventListener('click',()=>moveStudent(-1));q('#na2DetailNext').addEventListener('click',()=>moveStudent(1));bg.addEventListener('click',e=>{if(e.target===bg)close()});q('#na2DetailTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b)setTab(b.dataset.tab)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bg.classList.contains('open'))close()})}
function openBg(){mount();q('#na2DetailBg').classList.add('open');document.body.classList.add('na2-modal-open')}
function isOpen(){return !!q('#na2DetailBg')?.classList.contains('open')}
function closeDirect(){q('#na2DetailBg')?.classList.remove('open');document.body.classList.remove('na2-modal-open')}
function close(){if(window.TeacherHistory&&!window.TeacherHistory.isRestoring?.()){window.TeacherHistory.requestClose?.('naesin');return}closeDirect()}
function navigableStudents(){
  const groupId=String(current.groupId||'');
  const test=qa('.na2-test[data-group-id]').find(el=>String(el.dataset.groupId||'')===groupId);
  const visible=test?qa('tbody tr[data-student-id][data-plan-id]',test).map(row=>({
    studentId:row.dataset.studentId,planId:row.dataset.planId
  })).filter(row=>row.studentId&&row.planId):[];
  if(visible.length)return visible;
  const cached=window.NaesinV2Data?.getCachedGroupMatrix?.(groupId);
  return (Array.isArray(cached?.members)?cached.members:[]).map(member=>({
    studentId:member.student_id||member.student?.id,planId:member.plan_id
  })).filter(row=>row.studentId&&row.planId);
}
function navPosition(){
  const students=navigableStudents();
  const index=students.findIndex(student=>String(student.planId)===String(current.planId)&&String(student.studentId)===String(current.studentId));
  return{students,index};
}
function updateStudentNavigation(){
  const {students,index}=navPosition();
  const prev=q('#na2DetailPrev'),next=q('#na2DetailNext'),label=q('#na2DetailPosition');
  if(prev)prev.disabled=index<=0;
  if(next)next.disabled=index<0||index>=students.length-1;
  if(label)label.textContent=index<0?'':(index+1)+' / '+students.length;
}
function moveStudent(direction){
  if(!isOpen())return;
  const {students,index}=navPosition();
  const next=students[index+direction];
  if(!next)return;
  const options={tab:current.tab,progressFilters:{...(current.progressFilters||{})},progressMode:current.progressMode,progressShowRetries:current.progressShowRetries,replaceHistory:true};
  void open(next.studentId,next.planId,current.groupId,options);
}
function setHeader(data){const student=data?.student||{},group=data?.group||{},stats=data?.stats||{};q('#na2DetailName').textContent=nameOf(student);q('#na2DetailMeta').textContent=[group.school,group.term?`${group.term}학기 ${examType(group.exam_type)}`:null,group.book_label||stats.book_label].filter(Boolean).join(' · ')}
function metricCard(value,label,sub='',cls=''){return `<div class="na2-kpi"><strong class="${esc(cls)}">${esc(value)}</strong><span>${esc(label)}</span>${sub?`<small>${esc(sub)}</small>`:''}</div>`}
function skillRows(skills){const map=new Map((Array.isArray(skills)?skills:[]).map(x=>[x.practice_type,x]));return ORDER.map(key=>{const s=map.get(key)||{},coverage=Math.max(0,Math.min(100,s.total?Math.round(n(s.completed)/n(s.total)*100):0));return `<div class="na2-skill-row"><div class="na2-skill-name">${esc(LABELS[key]||key)}</div><div class="na2-skill-metric"><strong class="${scoreClass(s.recent_accuracy)}">${esc(maybePct(s.recent_accuracy))}</strong><small>최근 ${n(s.recent_count)}문항</small></div><div class="na2-skill-metric all"><strong class="${scoreClass(s.unique_accuracy)}">${esc(maybePct(s.unique_accuracy))}</strong><small>전체 ${n(s.unique_count)}문항</small></div><div class="na2-skill-progress"><progress class="na2-skill-progressbar" max="100" value="${coverage}">${coverage}%</progress><small>${n(s.completed)} / ${n(s.total)}</small></div></div>`}).join('')}
function lessonRows(lessons){if(!Array.isArray(lessons)||!lessons.length)return '<div class="na2-detail-empty">레슨 데이터가 없습니다.</div>';return lessons.map(l=>`<div class="na2-lesson-summary"><div><strong>${esc(l.lesson||'Lesson')}</strong><small>${n(l.completed)} / ${n(l.total)} 완료</small></div><div><b class="${scoreClass(l.recent_accuracy)}">${esc(maybePct(l.recent_accuracy))}</b><small>최근 ${n(l.recent_count)}문항</small></div><div><b class="${scoreClass(l.unique_accuracy)}">${esc(maybePct(l.unique_accuracy))}</b><small>전체</small></div></div>`).join('')}
function renderSummary(){const d=current.data||{},stats=d.stats||{},s=stats.summary||{},review=stats.review||{},activity=d.activity||{};q('#na2DetailBody').innerHTML=`<div class="na2-kpi-grid">${metricCard(maybePct(s.recent150_accuracy),'최근 150',`${n(s.recent150_count)}문항`,scoreClass(s.recent150_accuracy))}${metricCard(maybePct(s.unique_accuracy),'전체 정확도',`${n(s.unique_count)}문항`,scoreClass(s.unique_accuracy))}${metricCard(n(review.wrong_now),'현재 오답')}${metricCard(n(activity.active_days),'최근 10일 학습일',`${n(activity.total_attempts)}회 시도`)}</div><section class="na2-detail-section"><div class="na2-section-head"><h3>영역별 정확도</h3><span>최근 50 / 전체</span></div><div class="na2-skill-list">${skillRows(stats.skills)}</div></section><section class="na2-detail-section"><div class="na2-section-head"><h3>레슨</h3><span>최근 / 전체</span></div><div class="na2-lesson-list">${lessonRows(stats.lessons)}</div></section><div class="na2-last-activity">마지막 학습 <strong>${esc(fmtDate(s.last_activity))}</strong></div>`}
function activityChart(days){const rows=Array.isArray(days)?days:[];if(!rows.length)return '<div class="na2-detail-empty">활동 데이터가 없습니다.</div>';const vals=rows.map(x=>n(x.attempts)),max=Math.max(1,...vals),w=760,h=210,left=34,right=18,top=24,bottom=50,pw=w-left-right,ph=h-top-bottom,pts=vals.map((v,i)=>({x:left+(rows.length===1?0:pw*i/(rows.length-1)),y:top+ph-(v/max)*ph,v})),line=pts.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),labels=rows.map((r,i)=>{const d=new Date(`${r.date}T00:00:00`),txt=Number.isNaN(d.getTime())?String(r.date):d.toLocaleDateString('en-US',{weekday:'short',month:'numeric',day:'numeric'});return `<text x="${pts[i].x}" y="${h-14}" text-anchor="middle">${esc(txt)}</text>`}).join(''),dots=pts.map(p=>`<circle cx="${p.x}" cy="${p.y}" r="4"></circle>${p.v?`<text class="value" x="${p.x}" y="${Math.max(14,p.y-10)}" text-anchor="middle">${p.v}</text>`:''}`).join('');return `<div class="na2-chart-wrap"><svg class="na2-activity-chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="최근 10일 학습 활동"><line class="axis" x1="${left}" y1="${top+ph}" x2="${w-right}" y2="${top+ph}"></line><polyline points="${line}"></polyline>${dots}${labels}</svg></div>`}
function renderActivity(){const a=current.data?.activity||{};q('#na2DetailBody').innerHTML=`<div class="na2-activity-kpis">${metricCard(n(a.total_attempts),'최근 10일 시도')}${metricCard(n(a.active_days),'학습한 날')}</div><section class="na2-detail-section"><div class="na2-section-head"><h3>최근 10일 활동</h3><span>시도 수</span></div>${activityChart(a.days)}</section>`;requestAnimationFrame(()=>window.NaesinV2ResponseTime?.render?.())}
function renderLessons(){const body=q('#na2DetailBody');body.innerHTML='<div class="na2-lessons-tab"><div class="na2-lessons-head"><div><h3>레슨 진도</h3><p>레슨을 눌러 학습 영역별 진행 상황을 확인하세요.</p></div><span>최근 평균 · 완료율 · 전체 평균 · 오답</span></div><div id="na2LessonJourneyMount"></div></div>';window.NaesinV2LessonJourney?.render?.(q('#na2LessonJourneyMount'),current.data)}
function answer(v){if(v==null||v==='')return'—';if(Array.isArray(v))return v.map(answer).join(' / ');if(typeof v==='object')return answer(v.text??v.answer??v.value??v.word??v.response??JSON.stringify(v));if(typeof v==='string'){const t=v.trim();if((t.startsWith('[')&&t.endsWith(']'))||(t.startsWith('{')&&t.endsWith('}'))){try{return answer(JSON.parse(t))}catch(_){}}}return String(v)}
function contextText(v){if(v==null||v==='')return'';if(typeof v==='string')return v;if(Array.isArray(v))return v.map(contextText).filter(Boolean).join(' / ');if(typeof v==='object'){const order=['korean','translation_ko','definition','definition_en','sentence','text','passage','dialogue','initial'];const parts=[];for(const k of order)if(v[k]!=null&&v[k]!=='')parts.push(contextText(v[k]));return parts.filter(Boolean).join(' / ')}return String(v)}
function rawType(r){return String(r.question_type||r.type||r.practice_type||r.section||'other').trim()||'other'}
function typeKo(raw){const k=String(raw||'').toLowerCase();if(k.includes('vocab'))return'어휘 문제';if(k.includes('grammar'))return'문법';if(k.includes('commun')||k.includes('dialog'))return'의사소통';if(k.includes('read'))return'독해';if(k.includes('sentence')||k.includes('본문'))return'본문';if(k.includes('construct')||k.includes('writ'))return'서술형';if(k.includes('listen'))return'듣기';if(k.includes('spell'))return'철자';if(k.includes('multiple')||k==='mcq')return'객관식';if(k.includes('blank')||k.includes('gap'))return'빈칸';if(k.includes('order')||k.includes('arrang'))return'문장 배열';if(k.includes('translat'))return'해석';return'기타'}
function repeatCount(r){return Math.max(n(r.wrong_count),n(r.incorrect_count),n(r.times_wrong),n(r.repeat_count),n(r.wrong_attempts),1)}
function koreaDateKey(v){const d=v instanceof Date?v:new Date(v);if(Number.isNaN(d.getTime()))return'';const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),get=t=>parts.find(p=>p.type===t)?.value||'';return `${get('year')}-${get('month')}-${get('day')}`}
function isTodayWrong(r){return koreaDateKey(r?.attempted_at)===koreaDateKey(new Date())}
function wrongFilterBar(allItems){const today=allItems.filter(isTodayWrong).length,all=allItems.length;return `<div class="na2-wrong-filter" style="display:flex;gap:6px;align-items:center;margin-right:auto"><button type="button" class="na2-print-action ${current.wrongFilter==='all'?'':'secondary'}" data-wrong-filter="all">전체 ${all}</button><button type="button" class="na2-print-action ${current.wrongFilter==='today'?'':'secondary'}" data-wrong-filter="today">오늘 ${today}</button></div>`}
function wrongTypeRows(items){const counts=new Map();items.forEach(r=>{const key=rawType(r);counts.set(key,(counts.get(key)||0)+1)});const rows=[...counts.entries()].sort((a,b)=>b[1]-a[1]),max=Math.max(1,...rows.map(x=>x[1]));return rows.map(([raw,count])=>`<div class="na2-wrong-type-row"><div class="na2-wrong-type-label"><span class="kr">${esc(typeKo(raw))}</span><span class="en">${esc(raw)}</span></div><progress class="na2-wrong-type-progress" max="${max}" value="${count}">${count}</progress><b>${count}</b></div>`).join('')}
function exactWrong(r){const raw=rawType(r),ctx=contextText(r.context),student=r.selected_display||answer(r.selected_answer??r.student_answer),correct=r.correct_display||answer(r.correct_answer);return `<article class="na2-exact-wrong"><div class="na2-exact-meta"><span>${esc(r.lesson||r.unit_key||'Lesson')}</span><span>${esc(typeKo(raw))}</span><span>${esc(raw)}</span>${repeatCount(r)>1?`<span class="repeat">${repeatCount(r)}회 오답</span>`:''}</div><p>${esc(r.prompt||'Recorded question')}</p>${ctx?`<div class="na2-exact-context">${esc(ctx)}</div>`:''}<div class="na2-answer-row"><div class="na2-answer-box"><small>학생 답</small><strong>${esc(student)}</strong></div><div class="na2-answer-box ok"><small>정답</small><strong>${esc(correct)}</strong></div></div></article>`}
function printContext(){const student=current.data?.student||{},group=current.data?.group||{};return{studentId:current.studentId,planId:current.planId,student:nameOf(student),exam:[group.school,group.term?`${group.term}학기 ${examType(group.exam_type)}`:null,group.book_label].filter(Boolean).join(' · '),wrongFilter:current.wrongFilter==='today'?'today':'all'}}
function paintWrong(){const body=q('#na2DetailBody'),allItems=Array.isArray(current.wrongData?.items)?current.wrongData.items:[],items=current.wrongFilter==='today'?allItems.filter(isTodayWrong):allItems,repeat=items.filter(r=>repeatCount(r)>1).length,types=new Set(items.map(rawType)),isToday=current.wrongFilter==='today';body.innerHTML=`<div class="na2-wrong-topbar">${wrongFilterBar(allItems)}<button type="button" class="na2-print-action secondary" data-wrong-editor>오답 프린트 편집</button><button type="button" class="na2-print-action" data-wrong-pdf>PDF 만들기</button></div><div class="na2-wrong-summary"><div class="na2-wrong-stat"><b>${items.length}</b><span>${isToday?'오늘 오답':'현재 오답'}</span></div><div class="na2-wrong-stat"><b>${repeat}</b><span>반복 오답</span></div><div class="na2-wrong-stat"><b>${types.size}</b><span>오답 유형</span></div></div>${items.length?`<div class="na2-wrong-grid"><section class="na2-detail-section na2-wrong-panel"><div class="na2-section-head"><h3>오답 유형</h3><span>${isToday?'오늘 오답 기준':'현재 오답 기준'}</span></div><div class="na2-wrong-type-list">${wrongTypeRows(items)}</div></section><section class="na2-detail-section na2-wrong-panel"><div class="na2-section-head"><h3>정확한 오답 문제</h3><span>${items.length}문항</span></div><div class="na2-exact-wrongs">${items.map(exactWrong).join('')}</div></section></div>`:`<div class="na2-detail-empty">${isToday?'오늘 발생한 현재 오답이 없습니다.':'현재 남아 있는 오답이 없습니다.'}</div>`}`;qa('[data-wrong-filter]',body).forEach(btn=>btn.addEventListener('click',()=>{current.wrongFilter=btn.dataset.wrongFilter==='today'?'today':'all';paintWrong()}));q('[data-wrong-editor]',body)?.addEventListener('click',()=>window.NaesinV2Print?.openEditor?.(printContext()));q('[data-wrong-pdf]',body)?.addEventListener('click',()=>window.NaesinV2Print?.makePdf?.(printContext()))}
async function ensureWrongData(){
 const target=current;
 if(target.wrongData)return target.wrongData;
 if(target.wrongLoading){
   while(target.wrongLoading)await new Promise(r=>setTimeout(r,30));
   return target.wrongData||{items:[]};
 }
 target.wrongLoading=true;
 try{
   target.wrongData=await window.NaesinV2Data?.loadWrongDetail?.(target.studentId,target.planId)||{items:[]};
   return target.wrongData;
 }finally{target.wrongLoading=false}
}
async function renderWrong(){const target=current,body=q('#na2DetailBody');if(target.wrongData){paintWrong();return}body.innerHTML='<div class="na2-detail-loading">현재 오답을 불러오는 중…</div>';try{await ensureWrongData();if(current===target&&current.tab==='wrong')paintWrong()}catch(e){if(current!==target||current.tab!=='wrong')return;body.innerHTML=`<div class="na2-detail-error"><b>오답을 불러오지 못했습니다.</b><span>${esc(e.message||'Unknown error')}</span><button type="button" data-wrong-retry>다시 시도</button></div>`;q('[data-wrong-retry]',body)?.addEventListener('click',()=>{window.NaesinV2Data?.invalidateWrongDetail?.(current.studentId,current.planId);current.wrongData=null;renderWrong()})}}
function grammarWrongCard(r){const ctx=contextText(r.context),student=r.selected_display||answer(r.selected_answer),correct=r.correct_display||answer(r.correct_answer);return `<article class="na2-grammar-wrong"><div class="na2-exact-meta"><span>${esc(r.lesson||'Lesson')}</span><span>${esc(typeKo(r.question_type||'grammar'))}</span>${n(r.wrong_count)>1?`<span class="repeat">${n(r.wrong_count)}회 오답</span>`:''}</div><p>${esc(r.prompt||'Recorded question')}</p>${ctx?`<div class="na2-exact-context">${esc(ctx)}</div>`:''}<div class="na2-answer-row"><div class="na2-answer-box"><small>학생 답</small><strong>${esc(student)}</strong></div><div class="na2-answer-box ok"><small>정답</small><strong>${esc(correct)}</strong></div></div></article>`}
function grammarKey(r){return `${String(r?.lesson||'')}\u001f${String(r?.target||'')}`}
function grammarRows(){const rows=current.data?.grammar_patterns||current.data?.stats?.grammar_patterns||[];return (Array.isArray(rows)?rows:[]).filter(r=>n(r.recent_count)>0||n(r.unique_count)>0||n(r.current_wrong)>0)}
function grammarHuman(v){return String(v||'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim()}
function grammarKo(v){return GRAMMAR_KO[String(v||'').trim().toLowerCase()]||'기타 문법'}
function grammarTargets(w){const out=[];const add=v=>{if(v==null)return;if(Array.isArray(v)){v.forEach(add);return}const s=String(v).trim().toLowerCase();if(s&&!out.includes(s))out.push(s)};add(w?.target);add(w?.targets);add(w?.raw_targets);add(w?.metadata?.target);add(w?.metadata?.targets);return out}
function grammarMatches(items,r){const lesson=String(r?.lesson||''),target=String(r?.target||'').trim().toLowerCase();return (Array.isArray(items)?items:[]).filter(w=>{const kind=String(w?.practice_type||w?.section||w?.question_type||'').toLowerCase();return (kind.includes('grammar')||grammarTargets(w).length)&&String(w.lesson||w.unit_key||'')===lesson&&grammarTargets(w).includes(target)})}
function paintGrammar(){const body=q('#na2DetailBody'),rows=grammarRows();if(!rows.length){current.grammarOpen=null;body.innerHTML='<div class="na2-detail-empty">이 학생이 시도한 문법 패턴 데이터가 없습니다.</div>';return}body.innerHTML=`<div class="na2-grammar-head"><div><h3>문법 패턴</h3><p>최근 = 이 패턴의 최신 50개 고유 문제 · 같은 문제는 가장 최근 답만 반영</p></div><span>${rows.length}개 패턴</span></div><div class="na2-grammar-list">${rows.map((r,i)=>`<button type="button" class="na2-grammar-row" data-grammar-index="${i}"><span class="na2-grammar-copy"><b>${esc(grammarKo(r.target))}</b><small>${esc(grammarHuman(r.target))}${r.lesson?` · ${esc(r.lesson)}`:''}</small></span><span class="na2-grammar-metric"><b class="${scoreClass(r.recent_accuracy)}">${esc(maybePct(r.recent_accuracy))}</b><small>최근 ${n(r.recent_count)}문항</small></span><span class="na2-grammar-metric"><b class="${scoreClass(r.unique_accuracy)}">${esc(maybePct(r.unique_accuracy))}</b><small>전체 ${n(r.unique_count)}문항</small></span><span class="na2-grammar-metric wrong"><b>${n(r.current_wrong)}</b><small>현재 오답</small></span><span class="na2-grammar-metric repeat"><b>${n(r.repeated_wrong)}</b><small>반복 오답</small></span><i>›</i></button><div class="na2-grammar-expand" data-grammar-expand="${i}" hidden></div>`).join('')}</div>`;
const openPanel=async i=>{const r=rows[i],panel=q(`[data-grammar-expand="${i}"]`,body);if(!r||!panel)return;panel.hidden=false;if(current.wrongData){const matching=grammarMatches(current.wrongData.items,r);panel.innerHTML=matching.length?matching.map(grammarWrongCard).join(''):'<div class="na2-grammar-no-wrong">현재 남아 있는 오답이 없습니다.</div>';return}panel.innerHTML='<div class="na2-detail-loading">이 패턴의 오답 문제를 불러오는 중…</div>';try{const data=await ensureWrongData();if(current.tab!=='grammar'||current.grammarOpen!==grammarKey(r))return;const matching=grammarMatches(data.items,r);panel.innerHTML=matching.length?matching.map(grammarWrongCard).join(''):'<div class="na2-grammar-no-wrong">현재 남아 있는 오답이 없습니다.</div>'}catch(e){panel.innerHTML=`<div class="na2-detail-error"><span>${esc(e.message||'오답을 불러오지 못했습니다.')}</span></div>`}};
qa('[data-grammar-index]',body).forEach(btn=>btn.addEventListener('click',()=>{const i=Number(btn.dataset.grammarIndex),r=rows[i],panel=q(`[data-grammar-expand="${i}"]`,body);if(!r||!panel)return;const opening=panel.hidden;qa('.na2-grammar-expand',body).forEach(x=>x.hidden=true);qa('.na2-grammar-row',body).forEach(x=>x.classList.remove('open'));current.grammarOpen=opening?grammarKey(r):null;if(opening){btn.classList.add('open');void openPanel(i)}}));if(current.grammarOpen){const i=rows.findIndex(r=>grammarKey(r)===current.grammarOpen);if(i>=0){q(`[data-grammar-index="${i}"]`,body)?.classList.add('open');void openPanel(i)}else current.grammarOpen=null}}
function renderGrammar(){paintGrammar()}

function renderProgress(){
  const body=q('#na2DetailBody');
  if(!window.NaesinV2Progress){
    body.innerHTML='<div class="na2-detail-error">학습 성장 모듈을 불러오지 못했습니다.</div>';
    return;
  }
  window.NaesinV2Progress.render({state:current,body});
}

function renderCurrentTab(){if(!current.data)return;if(current.tab==='lessons')renderLessons();else if(current.tab==='summary')renderSummary();else if(current.tab==='wrong')renderWrong();else if(current.tab==='activity')renderActivity();else if(current.tab==='grammar')renderGrammar();else if(current.tab==='progress')renderProgress()}
function setTab(tab){current.tab=tab||'progress';qa('#na2DetailTabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===current.tab));renderCurrentTab()}
async function refreshCurrent(){if(!isOpen()||!current.planId)return{skipped:true};if(refreshPromise)return refreshPromise;const snapshot={planId:current.planId};const body=q('#na2DetailBody'),scrollTop=body?.scrollTop||0;refreshPromise=(async()=>{const data=await window.NaesinV2Data?.refreshStudentOverview?.(snapshot.planId);if(!isOpen()||String(current.planId)!==String(snapshot.planId))return{stale:true};if(data){current.data=data;setHeader(data)}renderCurrentTab();requestAnimationFrame(()=>{const fresh=q('#na2DetailBody');if(fresh)fresh.scrollTop=scrollTop});return{updated:true,tab:current.tab}})().catch(error=>{console.warn('[Naesin V2 Student Detail] silent refresh failed',error);return{error:true}}).finally(()=>{refreshPromise=null});return refreshPromise}
async function open(studentId,planId,groupId,options={}){
  const previousTab=options.tab||'progress';
  const nextState={studentId,planId,groupId,data:null,wrongData:null,wrongLoading:false,wrongFilter:'all',grammarOpen:null,tab:previousTab,progressRows:null,progressFilters:{...(options.progressFilters||{})},progressMode:options.progressMode||'rolling',progressAttemptHistory:null,progressShowRetries:options.progressShowRetries!==false};
  current=nextState;
  openBg();
  const payload={studentId,planId,groupId};
  if(options.replaceHistory&&window.TeacherHistory?.replaceDrawer)window.TeacherHistory.replaceDrawer('naesin',payload);
  else window.TeacherHistory?.pushDrawer?.('naesin',payload);
  q('#na2DetailName').textContent='학생';
  q('#na2DetailMeta').textContent='불러오는 중…';
  qa('#na2DetailTabs [data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===previousTab));
  q('#na2DetailBody').innerHTML='<div class="na2-detail-loading">학생 통계를 불러오는 중…</div>';
  updateStudentNavigation();
  try{
    const data=await window.NaesinV2Data?.loadStudentOverview?.(planId);
    if(current!==nextState||!isOpen())return;
    current.data=data;
    setHeader(data);
    updateStudentNavigation();
    renderCurrentTab();
  }catch(e){
    if(current!==nextState||!isOpen())return;
    q('#na2DetailBody').innerHTML=`<div class="na2-detail-error"><b>학생 정보를 불러오지 못했습니다.</b><span>${esc(e.message||'Unknown error')}</span><button type="button" id="na2DetailRetry">다시 시도</button></div>`;
    q('#na2DetailRetry')?.addEventListener('click',()=>{
      window.NaesinV2Data?.invalidateStudentOverview?.(planId);
      open(studentId,planId,groupId,{tab:current.tab,progressFilters:current.progressFilters,progressMode:current.progressMode,progressShowRetries:current.progressShowRetries,replaceHistory:true});
    });
  }
}
window.NaesinV2StudentDetail={open,close,closeImmediate:closeDirect,refreshCurrent,isOpen,getCurrentData:()=>current.data,getContext:()=>({studentId:current.studentId,planId:current.planId,groupId:current.groupId,tab:current.tab}),version:'r14.69-progress-extracted'};
})();

// Response-time analytics share the student-detail bundle to avoid missing-script HTML responses.
(function(){
'use strict';
const ORDER=['grammar','reading','vocab_test','communication','sentences','constructed_response'];
const LABELS={grammar:'문법',reading:'독해',vocab_test:'어휘 문제',communication:'의사소통',sentences:'본문',constructed_response:'서술형'};
const q=(s,r=document)=>r.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Number.isFinite(Number(v))?Number(v):0;
const sec=ms=>{const value=Number(ms);if(!Number.isFinite(value)||value<=0)return'—';const seconds=value/1000;return seconds<10?`${seconds.toFixed(1)}초`:`${Math.round(seconds)}초`};
const pct=v=>v==null?'—':`${Math.round(Number(v)||0)}%`;
function styles(){if(q('#na2ResponseTimeStyles'))return;const s=document.createElement('style');s.id='na2ResponseTimeStyles';s.textContent=`
.na2-response-time{margin:18px 0 0;padding:18px;border:1px solid rgba(31,71,78,.11);border-radius:18px;background:#fff}
.na2-response-time-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:14px}
.na2-response-time-head h3{margin:0;color:#203039;font-size:18px;line-height:1.25}.na2-response-time-head p{margin:5px 0 0;color:#718187;font-size:12px;line-height:1.45}
.na2-response-scope{flex:0 0 auto;padding:5px 9px;border-radius:999px;background:#eaf6f6;color:#19777e;font-size:10px;font-weight:800}
.na2-response-skills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.na2-response-card{padding:15px 16px;border:1px solid rgba(31,71,78,.09);border-radius:15px;background:#f9fbfb}
.na2-response-main{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.na2-response-main b{font-size:14px;color:#253f45}.na2-response-main strong{font-size:25px;line-height:1;color:#167780;white-space:nowrap}
.na2-response-caption{margin-top:5px;color:#6f8085;font-size:11px;font-weight:700}.na2-response-split{display:flex;gap:12px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(31,71,78,.08);font-size:11px;color:#65777c}.na2-response-split span b{color:#314e54}
.na2-response-flags{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}.na2-response-flag{padding:4px 7px;border-radius:999px;background:#eef3f3;color:#607277;font-size:10px;font-weight:700}.na2-response-flag.fast{background:#eef7f5;color:#34776e}.na2-response-flag.slow{background:#f8f2eb;color:#8a6944}
.na2-response-time-empty{padding:16px;text-align:center;color:#7a8a8f;font-size:12px}.na2-response-time-note{margin-top:12px;color:#87959a;font-size:10px;line-height:1.5}@media(max-width:680px){.na2-response-skills{grid-template-columns:1fr}.na2-response-card{padding:14px}.na2-response-main strong{font-size:23px}}`;document.head.appendChild(s)}
function timingHtml(rows){const map=new Map((Array.isArray(rows)?rows:[]).map(r=>[r.practice_type==null?'__overall__':r.practice_type,r]));const skills=ORDER.map(key=>({key,row:map.get(key)})).filter(x=>x.row&&num(x.row.valid_attempt_count)>0);if(!skills.length)return `<section class="na2-response-time"><div class="na2-response-time-head"><div><h3>문제 풀이 속도</h3><p>각 영역에서 한 문제를 푸는 데 걸리는 보통 시간을 보여줍니다.</p></div><span class="na2-response-scope">현재 시험 범위</span></div><div class="na2-response-time-empty">아직 응답 시간 데이터가 없습니다.</div></section>`;const cards=skills.map(({key,row})=>{const count=num(row.valid_attempt_count),low=count<10;return `<article class="na2-response-card"><div class="na2-response-main"><b>${esc(LABELS[key]||key)}</b><strong>${esc(sec(row.median_response_ms))}</strong></div><div class="na2-response-caption">보통 응답 시간 · ${count}문항${low?' · 표본 적음':''}</div><div class="na2-response-split"><span>정답일 때 <b>${esc(sec(row.median_correct_ms))}</b></span><span>오답일 때 <b>${esc(sec(row.median_wrong_ms))}</b></span></div><div class="na2-response-flags"><span class="na2-response-flag fast">아주 빠른 답 &lt;5초 ${esc(pct(row.fast_under_5s_pct))}</span><span class="na2-response-flag slow">긴 고민 &gt;60초 ${esc(pct(row.slow_over_60s_pct))}</span></div></article>`}).join('');return `<section class="na2-response-time"><div class="na2-response-time-head"><div><h3>문제 풀이 속도</h3><p><b>중앙값</b>을 사용합니다. 즉, 극단적으로 빠르거나 느린 몇 문제보다 학생의 ‘보통 속도’를 보여줍니다.</p></div><span class="na2-response-scope">현재 시험 범위</span></div><div class="na2-response-skills">${cards}</div><div class="na2-response-time-note">10분을 넘긴 기록은 보통 응답 시간 계산에서 제외합니다. 단어 학습 드릴은 예전 기록 방식이 달라 이 표에서는 제외했습니다.</div></section>`}
function render(){styles();const body=q('#na2DetailBody'),active=q('#na2DetailTabs [data-tab="activity"].active');if(!body||!active)return;let mount=q('#na2ResponseTimeMount',body);if(!mount){mount=document.createElement('div');mount.id='na2ResponseTimeMount';const chart=q('.na2-detail-section',body);if(chart)chart.insertAdjacentElement('afterend',mount);else body.appendChild(mount)}const data=window.NaesinV2StudentDetail?.getCurrentData?.()||{};const rows=data.response_times||data.stats?.response_times||[];mount.innerHTML=timingHtml(rows)}
styles();
window.NaesinV2ResponseTime={render,version:'2.0.0-snapshot'};
})();
