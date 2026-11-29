(function(){
'use strict';

var tests=[];
var archivedTests=[];
var loaded=false;
var archivedLoaded=false;
var loading=false;
var activeFilter='all';
var activeDetail=null;
var activeRow=null;
var suppressClickUntil=0;
var selected=new Set();
var endpoint='/.netlify/functions/admin_classes';
var byId=function(id){return document.getElementById(id)};
var scoringReady=null;

function ensureScoring(){
 if(window.WillenaLevelTestScoring)return Promise.resolve(window.WillenaLevelTestScoring);
 if(scoringReady)return scoringReady;
 scoringReady=new Promise(function(resolve,reject){
  var script=document.createElement('script');
  script.src='/free-level-test/js/canonical-answer-scoring.js?v=20260806-score3';
  script.onload=function(){resolve(window.WillenaLevelTestScoring||null)};
  script.onerror=function(){reject(new Error('Could not load level-test scoring'))};
  document.head.appendChild(script);
 });
 return scoringReady;
}
function repairPayload(payload){
 var scoring=window.WillenaLevelTestScoring;
 if(scoring&&typeof scoring.repairPayload==='function'){
  try{return scoring.repairPayload(payload)||payload}catch(error){console.warn('Level-test scoring repair failed',error)}
 }
 return payload;
}

var words={
 en:{all:'All',online:'Online test',internal:'Willena Student',visitor:'Face-to-face test',newLabel:'New',archived:'Archived',name:'Name',date:'Date',level:'Level',status:'Status',source:'Source',search:'Search student, class or school',refresh:'Refresh',completed:'Completed',progress:'In progress',loading:'Loading level tests…',loadingArchive:'Loading archived level tests…',none:'No matching level tests.',noneArchive:'No archived level tests.',restore:'Restore',archive:'Archive',fullReport:'Full report',fullResults:'Full test results',miniReport:'Mini report',studentInfo:'Student information',englishName:'English name',koreanName:'Korean name',phone:'Phone',school:'School',grade:'Grade',studentClass:'Class',username:'Username',email:'Email',notRecorded:'Not recorded',estimated:'ESTIMATED STARTING LEVEL',estimatedNote:'Based on the recorded recommended level and the same skill model used by the full report.',skills:'Estimated level by skill',teacherAssessment:'Teacher assessment',notAssessed:'Not assessed',teacherNote:'This skill will be assessed directly by the teacher.',speakingPendingNote:'Speaking assessment has not been completed.',evidenceNote:'At least three questions are needed to estimate this skill.',studentAnswer:'Student answer',correctAnswer:'Correct answer',correct:'Correct',needsWork:'Needs work',answers:'answers',archiveSelected:'Archive selected',restoreSelected:'Restore selected',selectAll:'Select all visible tests'},
 ko:{all:'전체',online:'온라인 테스트',internal:'윌레나 재원생',visitor:'대면 테스트',newLabel:'신규',archived:'보관함',name:'이름',date:'날짜',level:'레벨',status:'상태',source:'응시 유형',search:'학생, 반 또는 학교 검색',refresh:'새로고침',completed:'완료',progress:'진행 중',loading:'레벨 테스트를 불러오는 중…',loadingArchive:'보관된 레벨 테스트를 불러오는 중…',none:'검색 결과가 없습니다.',noneArchive:'보관된 레벨 테스트가 없습니다.',restore:'복원',archive:'보관',fullReport:'전체 보고서',fullResults:'전체 테스트 결과',miniReport:'간단 보고서',studentInfo:'학생 정보',englishName:'영어 이름',koreanName:'한국 이름',phone:'전화번호',school:'학교',grade:'학년',studentClass:'반',username:'아이디',email:'이메일',notRecorded:'미입력',estimated:'예상 시작 레벨',estimatedNote:'저장된 추천 레벨과 전체 보고서에 사용된 동일한 영역별 분석을 바탕으로 합니다.',skills:'영역별 예상 레벨',teacherAssessment:'교사 평가',notAssessed:'평가되지 않음',teacherNote:'이 영역은 원어민 원장님이 직접 평가합니다.',speakingPendingNote:'말하기 평가가 아직 완료되지 않았습니다.',evidenceNote:'이 영역을 평가하려면 최소 3문항이 필요합니다.',studentAnswer:'학생 답변',correctAnswer:'정답',correct:'정답',needsWork:'오답',answers:'개 답변',archiveSelected:'선택 항목 보관',restoreSelected:'선택 항목 복원',selectAll:'현재 보이는 테스트 모두 선택'}
};
function lang(){return window.AdminI18n&&window.AdminI18n.language==='ko'?'ko':'en'}
function tr(key){return(words[lang()]||words.en)[key]||key}
function esc(value){return String(value==null?'':value).replace(/[&<>"']/g,function(char){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]})}
async function api(url,options){
 // Review and archive calls use the verified Supabase service instead of the older shared class worker.
 if(url===endpoint||url.startsWith(endpoint+'?')){
   const query=new URL(url,location.origin).searchParams;let action=query.get('action')||'';
   if(options?.body)try{action=JSON.parse(options.body).action||action}catch{}
   if(['list_level_tests','list_archived_level_tests','level_test_detail','set_level_test_archived'].includes(action)){
     const m=await import('/Teachers/shared/staff-permissions.js?v=4'),p=await m.loadStaffPermissions(true);
     const write=action==='set_level_test_archived';
     if((p.level_test_review||0)<(write?2:1))throw Error('Level test permission denied');
     const token=await m.staffAccessToken();
     const response=await fetch('https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/level-test-admin'+(query.size?'?'+query:''),{method:options?.method||'GET',headers:{Authorization:'Bearer '+token,apikey:'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e','Content-Type':'application/json'},body:options?.body,cache:'no-store'});
     const data=await response.json().catch(()=>({}));if(!response.ok||data.success===false)throw Error(data.error||'Level test request failed');return data;
   }
 }
 if(typeof window.verifiedSession==='function'){
  var session=await window.verifiedSession();
  if(!session)throw new Error('Not signed in');
 }
 if(typeof window.api==='function')return window.api(url,options||{});
 var response=await window.fetch(url,Object.assign({credentials:'include',cache:'no-store',headers:{'Content-Type':'application/json'}},options||{}));
 var data=await response.json().catch(function(){return{}});
 if(!response.ok||data.success===false)throw new Error(data.error||'Request failed '+response.status);
 return data;
}

function labelSource(source){return source==='prospective'?tr('online'):source==='internal'?tr('internal'):tr('visitor')}
function labelStatus(status){return status==='completed'?tr('completed'):tr('progress')}
function publicLevel(level){var n=Number(level);if(!n)return'—';return n<=2?'S'+n:String(n-2)}
function fullLevel(level){var n=Number(level);if(!n)return'Not estimated';return n<=2?'Starter '+n:'Level '+(n-2)}
function when(row){var raw=row.completed_at||row.started_at||row.updated_at;if(!raw)return'—';try{return new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(raw))}catch(_){return raw}}
function name(row){return row.student_name||row.korean_name||row.username||'Student'}
function skillFor(value){var normalized=String(value||'').trim().toLowerCase();if(normalized.indexOf('unscramble')>=0||normalized.indexOf('sentence_build')>=0||normalized==='sentence_making')return'sentence_building';return({vocabulary:'vocabulary',grammar:'grammar',grammar_error:'grammar',question_response:'grammar',listening:'listening',reading:'reading',speaking:'speaking',writing:'writing'})[normalized]||'other'}
function skillName(value){var labels=lang()==='ko'?{vocabulary:'어휘',grammar:'문법',listening:'듣기',reading:'읽기',sentence_building:'문장 구조 파악 능력',speaking:'말하기',writing:'쓰기',other:'기타'}:{vocabulary:'Vocabulary',grammar:'Grammar',listening:'Listening',reading:'Reading',sentence_building:'Sentence making',speaking:'Speaking',writing:'Writing',other:'Other'};return labels[value]||String(value||labels.other)}

function rowKey(row){return String(row.source||'')+':'+String(row.id||'')}
function currentList(){return activeFilter==='archived'?archivedTests:tests}
function findRow(id){return currentList().find(function(item){return String(item.id)===String(id)})}
function filtered(){
 var query=(byId('levelTestSearch').value||'').trim().toLowerCase();
 return currentList().filter(function(row){
  var hay=[name(row),row.korean_name,row.username,row.class_name,row.school,row.phone].join(' ').toLowerCase();
  var matches=activeFilter==='archived'||activeFilter==='all'||activeFilter==='new'&&row.is_new||row.source===activeFilter;
  return matches&&(!query||hay.indexOf(query)>=0);
 });
}
function clearSelection(){selected.clear();updateBulkControls(filtered())}

function ensureBulkUi(){
 if(!document.getElementById('levelTestBulkStyles')){
  var style=document.createElement('style');
  style.id='levelTestBulkStyles';
  style.textContent='.level-test-select-head,.level-test-select-cell{width:46px;text-align:center!important;padding-left:10px!important;padding-right:6px!important}.level-test-row-select,.level-test-select-all{width:18px;height:18px;accent-color:#19777e;cursor:pointer}.level-test-bulk-action{white-space:nowrap}.level-test-bulk-action[hidden]{display:none!important}.level-test-table tr.is-bulk-selected{background:#eef9fa!important}@media(max-width:720px){.level-test-select-head,.level-test-select-cell{width:38px;padding-left:7px!important;padding-right:3px!important}.level-test-row-select,.level-test-select-all{width:20px;height:20px}}';
  document.head.appendChild(style);
 }
 var header=document.querySelector('.level-test-table thead tr');
 if(header&&!byId('levelTestSelectAll')){
  var th=document.createElement('th');
  th.className='level-test-select-head';
  th.innerHTML='<input type="checkbox" id="levelTestSelectAll" class="level-test-select-all" aria-label="'+esc(tr('selectAll'))+'">';
  header.insertBefore(th,header.firstChild);
  byId('levelTestSelectAll').addEventListener('click',function(event){event.stopPropagation()});
  byId('levelTestSelectAll').addEventListener('change',function(){
   var rows=filtered();
   if(this.checked){rows.forEach(function(row){selected.add(rowKey(row))})}
   else{rows.forEach(function(row){selected.delete(rowKey(row))})}
   render();
  });
 }
 var toolbar=document.querySelector('.level-test-toolbar');
 if(toolbar&&!byId('levelTestBulkAction')){
  var button=document.createElement('button');
  button.type='button';
  button.className='btn level-test-bulk-action';
  button.id='levelTestBulkAction';
  button.hidden=true;
  button.addEventListener('click',bulkArchiveSelected);
  var refresh=byId('levelTestRefresh');
  toolbar.insertBefore(button,refresh||null);
 }
}
function updateBulkControls(visibleRows){
 ensureBulkUi();
 var list=currentList();
 var valid=new Set(list.map(rowKey));
 Array.from(selected).forEach(function(key){if(!valid.has(key))selected.delete(key)});
 var visibleKeys=(visibleRows||[]).map(rowKey);
 var selectedVisible=visibleKeys.filter(function(key){return selected.has(key)}).length;
 var all=byId('levelTestSelectAll');
 if(all){
  all.checked=visibleKeys.length>0&&selectedVisible===visibleKeys.length;
  all.indeterminate=selectedVisible>0&&selectedVisible<visibleKeys.length;
  all.setAttribute('aria-label',tr('selectAll'));
 }
 var button=byId('levelTestBulkAction');
 if(button){
  var count=selected.size;
  button.hidden=!count;
  button.disabled=false;
  button.textContent=(activeFilter==='archived'?tr('restoreSelected'):tr('archiveSelected'))+(count?' ('+count+')':'');
 }
}

function localizeStatic(){
 var buttons=byId('levelTestFilters').querySelectorAll('[data-test-filter]'),labels={all:'all',prospective:'online',internal:'internal',visitor:'visitor',new:'newLabel',archived:'archived'};
 buttons.forEach(function(button){var key=labels[button.dataset.testFilter],count=button.querySelector('b'),dot=button.querySelector('i'),text=tr(key);button.textContent=text+' ';if(dot)button.prepend(dot);if(count)button.append(count)});
 byId('levelTestSearch').placeholder=tr('search');
 byId('levelTestRefresh').textContent=tr('refresh');
 var headings=document.querySelectorAll('.level-test-table th:not(.level-test-select-head)');
 ['name','date','level','status','source'].forEach(function(key,index){if(headings[index])headings[index].textContent=tr(key)});
 byId('levelTestFullReport').textContent=tr('fullReport');
 byId('levelTestFullResults').textContent=tr('fullResults');
 if(byId('levelTestManualOverride'))byId('levelTestManualOverride').textContent='Manual override';
 byId('levelTestResultsBack').textContent='← '+tr('miniReport');
 var resultsTitle=document.querySelector('.level-test-results-head h2');if(resultsTitle)resultsTitle.textContent=tr('fullResults');
 if(activeRow){byId('levelTestDetailSource').textContent=labelSource(activeRow.source);setArchiveButton(activeFilter==='archived')}
 render();
}

function render(){
 ensureBulkUi();
 var rows=filtered(),body=byId('levelTestRows'),archived=activeFilter==='archived';
 byId('levelTestNewCount').textContent=tests.filter(function(row){return row.is_new}).length;
 byId('levelTestArchivedCount').textContent=archivedTests.length;
 if(!rows.length){
  body.innerHTML='<tr><td colspan="6" class="level-test-empty">'+(archived?tr('noneArchive'):tr('none'))+'</td></tr>';
  updateBulkControls(rows);
  return;
 }
 body.innerHTML=rows.map(function(row){
  var student=name(row),key=rowKey(row),checked=selected.has(key);
  return'<tr class="'+(row.is_new?'is-new ':'')+(checked?'is-bulk-selected':'')+'" data-level-test-id="'+esc(row.id)+'" data-source="'+esc(row.source)+'" data-archived="'+(archived?'true':'false')+'" data-swipe-label="'+(archived?tr('restore'):tr('archive'))+'">'+
   '<td class="level-test-select-cell"><input type="checkbox" class="level-test-row-select" data-row-key="'+esc(key)+'" aria-label="Select '+esc(student)+'" '+(checked?'checked':'')+'></td>'+
   '<td><div class="level-test-person"><div class="ava">'+esc(student.charAt(0).toUpperCase())+'</div><div><b>'+esc(student)+'</b>'+(row.is_new?'<span class="level-test-new">'+tr('newLabel')+'</span>':'')+'<div class="mut">'+esc(row.grade||row.school||'')+'</div></div></div></td>'+
   '<td>'+esc(when(row))+'</td><td><span class="level-test-level">'+publicLevel(row.recommended_level)+'</span></td><td><span class="level-test-status '+esc(row.status)+'">'+labelStatus(row.status)+'</span></td><td><span class="level-test-source '+esc(row.source)+'">'+labelSource(row.source)+'</span></td></tr>';
 }).join('');
 body.querySelectorAll('.level-test-row-select').forEach(function(box){
  box.addEventListener('click',function(event){event.stopPropagation()});
  box.addEventListener('change',function(){if(this.checked)selected.add(this.dataset.rowKey);else selected.delete(this.dataset.rowKey);render()});
 });
 body.querySelectorAll('[data-level-test-id]').forEach(function(element){
  element.onclick=function(event){if(event.target.closest('.level-test-select-cell'))return;if(Date.now()<suppressClickUntil)return;open(element.getAttribute('data-level-test-id'))};
  bindSwipe(element);
 });
 updateBulkControls(rows);
}

function answer(value){if(Array.isArray(value))return value.join(' ');if(value&&typeof value==='object')return JSON.stringify(value);if(value===null||value===undefined||value==='')return'No answer';return String(value)}
function sentenceText(value){if(typeof value==='string'){var encoded=value.trim();if(encoded.charAt(0)==='['&&encoded.charAt(encoded.length-1)===']'){try{var decoded=JSON.parse(encoded);if(Array.isArray(decoded))value=decoded}catch(_){}}}return answer(value).normalize('NFKC').toLocaleLowerCase('en-US').replace(/[.,!?;:。！？、，；：]+$/gu,'').replace(/\s+/g,' ').trim()}
function repairResponse(row){if(String(row.item_type||row.question_type)!=='sentence_unscramble')return row;row.is_correct=sentenceText(row.selected_answer)===sentenceText(row.correct_answer);return row}
function infoField(label,value){return'<div><small>'+esc(label)+'</small><b>'+esc(value||tr('notRecorded'))+'</b></div>'}
function levelParts(level){var n=Math.max(1,Math.min(12,Number(level)||1));return{label:n<=2?'Starter':'Level',number:n<=2?n:n-2}}
function skillSummary(skill,level){
 var n=Math.max(1,Math.min(12,Number(level)||1)),band=n<=2?0:n<=5?1:n<=8?2:3;
 var summaries={
  vocabulary:['Recognises familiar classroom words, objects, and common actions.','Understands an expanding range of everyday words and useful expressions.','Understands broader vocabulary across school, daily life, and short texts.','Handles precise and less familiar vocabulary across a wide range of topics.'],
  grammar:['Recognises basic word order and very short sentence patterns.','Understands common sentence patterns, questions, and basic tense forms.','Uses a wider range of grammar to understand connected ideas and details.','Handles complex sentence structures and subtle grammatical relationships.'],
  listening:['Understands familiar words and very short spoken prompts.','Follows short everyday exchanges and simple classroom instructions.','Understands connected speech about familiar topics and key supporting details.','Follows longer, faster speech and identifies meaning, detail, and attitude.'],
  reading:['Recognises familiar words and meaning in very short sentences.','Understands short texts about familiar people, places, and routines.','Reads connected texts and identifies main ideas and supporting details.','Understands longer texts, implied meaning, and more complex organisation.'],
  sentence_building:['Builds very short sentences from familiar words and patterns.','Forms clear everyday sentences using common grammar and word order.','Builds longer, connected sentences with increasing accuracy and variety.','Constructs precise, flexible sentences using complex patterns.'],
  writing:['Writes familiar words and very short modelled sentences.','Writes short connected sentences about familiar topics.','Develops organised paragraphs with useful detail and varied language.','Writes extended, well-organised responses with precise language.'],
  speaking:['Responds with familiar words and short practised phrases.','Answers simple questions and talks briefly about familiar topics.','Speaks in connected sentences and explains ideas with useful detail.','Communicates fluently and flexibly across less familiar topics.']
 };
 return(summaries[skill]||['Shows emerging ability in this area.','Shows developing ability in this area.','Shows secure ability in this area.','Shows advanced ability in this area.'])[band];
}
function levelSegments(level){
 var current=Math.max(1,Math.min(12,Number(level)||1)),html='';
 html+='<i class="is-starter '+(current<=2?'is-current':'is-complete')+'"></i>';
 for(var displayLevel=1;displayLevel<=12;displayLevel++){
  var internalLevel=displayLevel+2;
  html+='<i class="'+(internalLevel<current?'is-complete':internalLevel===current?'is-current':'')+'"></i>';
 }
 return html;
}
function renderMini(data){
 var responses=Array.isArray(data.responses)?data.responses:[],candidate=data.candidate||{},attempt=data.attempt||{};
 var manual=attempt?.metadata?.manual_report||null;
 var calculator=window.WillenaLevelReportCalculation.create({attempt:attempt,responses:responses});
 var overall=Number(manual?.overall)||calculator.overall(),parts=levelParts(overall);
 data.responses=responses;
 var order=['vocabulary','grammar','listening','reading','sentence_building','writing','speaking'];
 var skills=order.map(function(key){
  var manualLevel=manual?.skillLevels?.[key],result=calculator.estimate(key),level=manualLevel==null?result.level:Number(manualLevel),label,note;
  if(manualLevel!=null){label=fullLevel(level);note=manual?.skillNotes?.[key]||skillSummary(key,level)}
  else if(result.assessed){label=fullLevel(level)+(result.plus?'+':'');note=skillSummary(key,level)}
  else if(key==='writing'){label=tr('teacherAssessment');note=tr('teacherNote')}
  else if(key==='speaking'){label=tr('notAssessed');note=tr('speakingPendingNote')}
  else{label=tr('notAssessed');note=tr('evidenceNote')}
  return'<article class="level-test-mini-skill '+(result.assessed?'':'is-unassessed')+'"><div class="level-test-mini-skill-head"><h4>'+skillName(key)+'</h4><span>'+esc(label)+'</span></div>'+(result.assessed?'<div class="level-test-mini-segments" aria-label="'+esc(label)+'">'+levelSegments(level)+'</div>':'')+'<p>'+esc(note)+'</p></article>';
 }).join('');
 byId('levelTestDetailBody').innerHTML='<section class="level-test-profile"><h3>Student information</h3><div class="level-test-info">'+infoField('English name',candidate.student_name)+infoField('Korean name',candidate.korean_name)+infoField('Phone',candidate.phone)+infoField('School',candidate.school_name)+infoField('Grade',candidate.school_grade)+infoField('Class',candidate.class_name)+infoField('Username',candidate.username)+infoField('Email',candidate.email)+'</div></section><section class="level-test-mini-report"><section class="level-test-mini-hero"><small>ESTIMATED STARTING LEVEL</small><div class="level-test-mini-level"><span>'+parts.label+'</span><strong>'+parts.number+'</strong></div><p>Based on the same corrected response evidence and skill model used by the full report.</p><div class="level-test-mini-segments level-test-mini-placement-pips" role="img" aria-label="'+esc(fullLevel(overall))+' placement result">'+levelSegments(overall)+'</div><div class="level-test-mini-placement-stages"><span>Starter</span><span>Foundation</span><span>Elementary</span><span>Intermediate</span><span>Advanced</span><span>Proficient</span></div></section><section class="level-test-mini-skill-card"><h3>Estimated level by skill</h3><div class="level-test-mini-skills">'+skills+'</div></section></section>';
}
function renderFullResults(){
 if(!activeDetail)return;
 var rows=activeDetail.responses||[],groups={};
 rows.forEach(function(row){var key=row.skill||skillFor(row.item_type||row.question_type);(groups[key]||(groups[key]=[])).push(row)});
 var order=['vocabulary','grammar','listening','reading','sentence_building','writing','speaking','other'];
 byId('levelTestResultsMeta').textContent=name(activeDetail.candidate||{})+' · '+rows.length+' answers';
 byId('levelTestResultsBody').innerHTML=order.filter(function(key){return groups[key]&&groups[key].length}).map(function(key){
  var category=groups[key],correct=category.filter(function(x){return x.is_correct===true}).length;
  return'<section class="level-test-result-category"><div class="level-test-result-category-head"><h3>'+skillName(key)+'</h3><span>'+correct+' of '+category.length+' correct</span></div>'+category.map(function(row){return'<article class="level-test-answer '+(row.is_correct?'correct':'wrong')+'"><div class="level-test-answer-number">'+esc(row.answer_index)+'</div><div><h4>'+esc(row.prompt_snapshot||'Question')+'</h4><dl><div><dt>Student answer</dt><dd>'+esc(answer(row.selected_answer))+'</dd></div><div><dt>Correct answer</dt><dd>'+esc(answer(row.correct_answer))+'</dd></div></dl></div><span class="level-test-answer-state">'+(row.is_correct?'Correct':'Needs work')+'</span></article>'}).join('')+'</section>';
 }).join('')||'<p class="level-test-empty">No responses were recorded.</p>';
 byId('levelTestResults').classList.add('show');
 byId('levelTestResults').setAttribute('aria-hidden','false');
}

function setArchiveButton(archived){var button=byId('levelTestArchive');button.textContent=archived?tr('restore'):tr('archive');button.classList.toggle('is-restore',archived);button.disabled=false}

function updateVisitorEnrollButton(){
 var button=byId('levelTestEnroll');
 if(!button)return;
 var visitor=activeRow&&activeRow.source==='visitor';
 button.hidden=!visitor;
 button.disabled=!visitor||!activeDetail;
 var linked=activeDetail?.candidate?.metadata?.enrolled_student_id||activeDetail?.attempt?.metadata?.enrolled_student_id;
 button.textContent=linked?'Enrolled ✓':'Enroll student';
 button.disabled=button.disabled||Boolean(linked);
}
function closeVisitorEnrollModal(){
 var el=byId('visitorEnrollModal');if(el)el.remove();
}
async function openVisitorEnrollModal(){
 if(!activeRow||activeRow.source!=='visitor'||!activeDetail)return;
 var row=activeRow, candidate=activeDetail.candidate||{};
 var linked=candidate.metadata?.enrolled_student_id||activeDetail.attempt?.metadata?.enrolled_student_id;
 if(linked)return;
 var cls=[];
 try {
  var response=await api(endpoint);
  cls=(response.classes||[]).map(function(c){return typeof c==='string'?c:(c.name||c.class_name||'')}).filter(Boolean);
 } catch(error){console.warn('Could not load classes for enrolment',error)}
 cls=Array.from(new Set(cls)).sort(function(a,b){return a.localeCompare(b,undefined,{numeric:true})});
 closeVisitorEnrollModal();
 var wrapper=document.createElement('div');
 wrapper.id='visitorEnrollModal';wrapper.className='visitor-enroll-backdrop';
 wrapper.innerHTML='<div class="visitor-enroll-panel" role="dialog" aria-modal="true" aria-labelledby="visitorEnrollHeading">'+
  '<div class="visitor-enroll-head"><h2 id="visitorEnrollHeading">Enroll student</h2><button type="button" class="visitor-enroll-close" aria-label="Close">×</button></div>'+
  '<form id="visitorEnrollForm" class="visitor-enroll-form">'+
  '<p class="visitor-enroll-intro">Create a regular Willena student account. The visitor level-test results will be kept.</p>'+
  '<label>English name<input name="name" autocomplete="off" required value="'+esc(candidate.english_name||'')+'"></label>'+
  '<label>Korean name<input name="korean_name" value="'+esc(candidate.korean_name||candidate.student_name||row.student_name||'')+'"></label>'+
  '<label>Class<select name="class_name" required><option value="">Select class</option>'+cls.map(function(x){return '<option value="'+esc(x)+'">'+esc(x)+'</option>'}).join('')+'</select></label>'+
  '<label>School<input name="school" value="'+esc(candidate.school_name||row.school||'')+'"></label>'+
  '<label>Grade<input name="grade" value="'+esc(candidate.school_grade||row.grade||'')+'"></label>'+
  '<label>Phone<input name="phone" value="'+esc(candidate.phone||'')+'"></label>'+
  '<label>Username<input name="username" required minlength="3" maxlength="40" autocomplete="off" placeholder="student login"></label>'+
  '<label>Temporary password<input name="password" type="text" minlength="8" required autocomplete="new-password" placeholder="8 characters minimum"></label>'+
  '<p id="visitorEnrollError" class="visitor-enroll-error" role="alert"></p>'+
  '<div class="visitor-enroll-actions"><button type="button" data-cancel>Cancel</button><button type="submit" class="primary">Create student</button></div>'+
  '</form></div>';
 document.body.appendChild(wrapper);
 wrapper.querySelectorAll('[data-cancel],.visitor-enroll-close').forEach(function(btn){btn.addEventListener('click',closeVisitorEnrollModal)});
 wrapper.addEventListener('click',function(e){if(e.target===wrapper)closeVisitorEnrollModal()});
 wrapper.querySelector('form').addEventListener('submit',async function(e){
  e.preventDefault();
  var form=e.currentTarget, data=new FormData(form), get=function(key){return String(data.get(key)||'').trim()};
  var payload={action:'enroll_visitor_student',attempt_id:row.id,
   name:get('name'),korean_name:get('korean_name'),class_name:get('class_name'),
   grade:get('grade'),school:get('school'),phone:get('phone'),
   username:get('username').toLowerCase(),password:get('password')};
  var error=byId('visitorEnrollError'),submit=form.querySelector('[type="submit"]');
  if(!/^[a-z0-9._-]{3,40}$/.test(payload.username)){error.textContent='Enter a valid username (3–40 lowercase letters, numbers, . _ -).';return}
  if(payload.password.length<8){error.textContent='Password must be at least 8 characters.';return}
  if(!payload.class_name){error.textContent='Choose a class.';return}
  submit.disabled=true;submit.textContent='Creating…';error.textContent='';
  try {
   var result=await api(endpoint,{method:'POST',body:JSON.stringify(payload)});
   if(!result.success)throw new Error(result.error||'Enrolment failed');
   closeVisitorEnrollModal();
   if(activeRow&&activeRow.id===row.id) {
    activeDetail.candidate=Object.assign({},candidate,{metadata:Object.assign({},candidate.metadata||{},{enrolled_student_id:result.user_id})});
    updateVisitorEnrollButton();
   }
   toast(result.already_enrolled?'Already enrolled':'Student enrolled successfully');
   window.dispatchEvent(new CustomEvent('willena-student-enrolled',{detail:{user_id:result.user_id,username:result.username}}));
  }catch(ex){error.textContent=ex.message||'Could not enroll student'}
  finally{submit.disabled=false;submit.textContent='Create student'}
 });
 wrapper.querySelector('[name="name"]').focus();
}
function open(id){
 var row=findRow(id);if(!row)return;
 activeDetail=null;activeRow=row;
 byId('levelTestDetailSource').className='level-test-source '+row.source;
 byId('levelTestDetailSource').textContent=labelSource(row.source);
 byId('levelTestDetailName').textContent=name(row);
 byId('levelTestDetailMeta').textContent=[row.class_name||row.school,when(row)].filter(Boolean).join(' · ');
 byId('levelTestDetailBody').innerHTML='<p class="level-test-empty">Loading mini report…</p>';
 updateVisitorEnrollButton();byId('levelTestArchive').disabled=true;byId('levelTestManualOverride').disabled=true;byId('levelTestFullReport').disabled=true;byId('levelTestFullResults').disabled=true;
 setArchiveButton(activeFilter==='archived');
 byId('levelTestResults').classList.remove('show');
 var drawer=byId('levelTestDrawer');drawer.classList.add('show');drawer.setAttribute('aria-hidden','false');
 Promise.all([api(endpoint,{method:'POST',body:JSON.stringify({action:'level_test_detail',source:row.source,attempt_id:row.id})}),ensureScoring()]).then(function(results){
  var data=repairPayload(results[0]);activeDetail=data;row.is_new=false;render();renderMini(data);setArchiveButton(activeFilter==='archived');updateVisitorEnrollButton();
  byId('levelTestManualOverride').disabled=false;byId('levelTestFullReport').disabled=false;byId('levelTestFullResults').disabled=false;
 }).catch(function(error){byId('levelTestDetailBody').innerHTML='<p class="level-test-empty">'+esc(error.message)+'</p>'});
}
function closeResults(){byId('levelTestResults').classList.remove('show');byId('levelTestResults').setAttribute('aria-hidden','true')}
function close(){closeResults();var drawer=byId('levelTestDrawer');drawer.classList.remove('show');drawer.setAttribute('aria-hidden','true');activeDetail=null;activeRow=null;closeVisitorEnrollModal();updateVisitorEnrollButton()}
function toast(text,action,onAction,duration){if(typeof window.showToast==='function')window.showToast(text,{action:action||'',onAction:onAction||null,duration:duration||5000});else window.alert(text)}

async function setArchived(row,archived,options){
 options=options||{};if(!row)return;
 var sourceList=archived?tests:archivedTests,targetList=archived?archivedTests:tests,index=sourceList.indexOf(row);
 if(index>=0)sourceList.splice(index,1);
 row.archived_at=archived?new Date().toISOString():null;
 targetList.unshift(row);
 selected.delete(rowKey(row));
 render();
 if(options.closeDrawer)close();
 try{
  await api(endpoint,{method:'POST',body:JSON.stringify({action:'set_level_test_archived',source:row.source,attempt_id:row.id,archived:archived})});
  archivedLoaded=true;byId('levelTestArchivedCount').textContent=archivedTests.length;
  if(archived){toast(name(row)+' archived','Undo',function(){setArchived(row,false,{silent:true})},8000)}
  else if(!options.silent)toast(name(row)+' restored','',null,4500);
 }catch(error){
  var targetIndex=targetList.indexOf(row);if(targetIndex>=0)targetList.splice(targetIndex,1);
  if(index>=0)sourceList.splice(index,0,row);else sourceList.unshift(row);
  row.archived_at=archived?null:new Date().toISOString();render();toast('Could not '+(archived?'archive':'restore')+': '+error.message,'',null,6500);
 }
}
async function bulkArchiveSelected(){
 var button=byId('levelTestBulkAction');
 var rows=currentList().filter(function(row){return selected.has(rowKey(row))});
 if(!rows.length)return;
 var targetArchived=activeFilter!=='archived';
 if(button){button.disabled=true;button.textContent=(targetArchived?tr('archiveSelected'):tr('restoreSelected'))+'…'}
 var results=await Promise.allSettled(rows.map(function(row){return api(endpoint,{method:'POST',body:JSON.stringify({action:'set_level_test_archived',source:row.source,attempt_id:row.id,archived:targetArchived})})}));
 var failed=results.filter(function(result){return result.status==='rejected'}).length;
 var succeeded=rows.length-failed;
 selected.clear();
 await load(true);
 if(failed)toast((targetArchived?'Archived ':'Restored ')+succeeded+'; '+failed+' failed','',null,6500);
 else toast((targetArchived?'Archived ':'Restored ')+succeeded+' tests','',null,4500);
}
function bindSwipe(element){
 if(!window.matchMedia('(max-width: 720px), (pointer: coarse)').matches)return;
 var startX=0,startY=0,lastX=0,tracking=false,horizontal=false;
 function reset(){element.classList.remove('is-swiping','is-swipe-ready');element.style.setProperty('--swipe-x','0px')}
 element.addEventListener('pointerdown',function(event){if(event.target.closest('.level-test-select-cell')||event.pointerType==='mouse')return;startX=event.clientX;startY=event.clientY;lastX=0;tracking=true;horizontal=false;element.classList.add('is-swiping');element.setPointerCapture&&element.setPointerCapture(event.pointerId)});
 element.addEventListener('pointermove',function(event){if(!tracking)return;var dx=event.clientX-startX,dy=event.clientY-startY;if(!horizontal&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){tracking=false;reset();return}if(dx>8&&Math.abs(dx)>Math.abs(dy))horizontal=true;if(!horizontal)return;lastX=Math.max(0,Math.min(145,dx));element.style.setProperty('--swipe-x',lastX+'px');element.classList.toggle('is-swipe-ready',lastX>=100)});
 function finish(){if(!tracking){reset();return}tracking=false;if(horizontal)suppressClickUntil=Date.now()+450;var commit=horizontal&&lastX>=100,row=findRow(element.getAttribute('data-level-test-id'));reset();if(commit){if(navigator.vibrate)navigator.vibrate(18);setArchived(row,activeFilter!=='archived')}}
 element.addEventListener('pointerup',finish);element.addEventListener('pointercancel',function(){tracking=false;reset()});
}

async function loadArchived(force){
 if(loading||archivedLoaded&&!force){render();return}
 loading=true;selected.clear();byId('levelTestRows').innerHTML='<tr><td colspan="6" class="level-test-empty">'+tr('loadingArchive')+'</td></tr>';
 try{var data=await api(endpoint+'?action=list_archived_level_tests');archivedTests=Array.isArray(data.tests)?data.tests:[];archivedLoaded=true;render()}
 catch(error){byId('levelTestRows').innerHTML='<tr><td colspan="6" class="level-test-empty">'+esc(error.message)+'</td></tr>'}
 finally{loading=false}
}
async function load(force){
 if(loading||loaded&&!force)return;
 loading=true;selected.clear();byId('levelTestRows').innerHTML='<tr><td colspan="6" class="level-test-empty">'+tr('loading')+'</td></tr>';
 try{
  var results=await Promise.all([api(endpoint+'?action=list_level_tests'),api(endpoint+'?action=list_archived_level_tests')]);
  var data=results[0],archived=results[1];
  archivedTests=Array.isArray(archived.tests)?archived.tests:[];archivedLoaded=true;
  var archivedIds=new Set(archivedTests.map(function(row){return row.source+':'+row.id}));
  tests=(Array.isArray(data.tests)?data.tests:[]).filter(function(row){return!archivedIds.has(row.source+':'+row.id)});
  loaded=true;render();
 }catch(error){byId('levelTestRows').innerHTML='<tr><td colspan="6" class="level-test-empty">'+esc(error.message)+'</td></tr>'}
 finally{loading=false}
}

document.querySelectorAll('[data-page="levelTests"]').forEach(function(button){button.addEventListener('click',function(){load(false)})});
byId('levelTestEnroll')?.addEventListener('click',openVisitorEnrollModal);
byId('levelTestSearch').addEventListener('input',render);
byId('levelTestRefresh').addEventListener('click',function(){if(activeFilter==='archived')loadArchived(true);else load(true)});
byId('levelTestFilters').querySelectorAll('[data-test-filter]').forEach(function(button){button.onclick=function(){activeFilter=button.dataset.testFilter;selected.clear();byId('levelTestFilters').querySelectorAll('button').forEach(function(x){x.classList.toggle('active',x===button)});if(activeFilter==='archived')loadArchived(false);else render()}});
byId('levelTestFullReport').onclick=function(){
 if(!activeDetail)return;
 if(activeDetail.attempt?.metadata?.manual_report){
   window.open('/Teachers/tools/manual-level-report/?source='+encodeURIComponent(activeDetail.source)+'&attempt_id='+encodeURIComponent(activeDetail.attempt.id),'_blank','noopener');
 }else{
   window.open('/free-level-test/admin-report-v2/?teacher=1&admin=1&source='+encodeURIComponent(activeDetail.source)+'&attempt_id='+encodeURIComponent(activeDetail.attempt.id),'_blank','noopener');
 }
};
byId('levelTestArchive').onclick=function(){if(activeRow)setArchived(activeRow,activeFilter!=='archived',{closeDrawer:true})};
byId('levelTestManualOverride').onclick=function(){
 if(!activeDetail||!activeRow)return;
 if(typeof window.WillenaOpenManualLevelReport==='function'){
   var ref={source:activeRow.source,attempt_id:activeRow.id};
   close();
   window.WillenaOpenManualLevelReport(ref);
 }
};
byId('levelTestFullResults').onclick=renderFullResults;
byId('levelTestResultsBack').onclick=closeResults;
document.querySelectorAll('[data-close-level-test]').forEach(function(button){button.addEventListener('click',close)});
document.addEventListener('keydown',function(event){if(event.key==='Escape'){if(byId('levelTestResults').classList.contains('show'))closeResults();else close()}});
document.addEventListener('willena-language-change',localizeStatic);
ensureBulkUi();
localizeStatic();
})();
