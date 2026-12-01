/* Writing Genius staff reader. Intentional: reading submitted work, not AI grading. */
(()=>{
'use strict';
const BASE='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/writing_genius_teacher_submissions_v1';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const $=(sel,root=document)=>root.querySelector(sel);
const $$=(sel,root=document)=>[...root.querySelectorAll(sel)];
const kindName={sentence:'Free sentences',diary:'Daily diary',topic:'Topic writing'};
const state={rows:[],sessions:[],classes:[],activeId:null,activeSessionId:null,tab:'submissions',writingFilter:'submitted',reviewFilter:'needs',loaded:false,loading:false};

// This count is independent of the current filters and includes all active classes.
// A diary/topic remains pending until written teacher feedback is actually saved.
let badgeLoading=false;
function pendingFeedbackCount(entries){
 return (Array.isArray(entries)?entries:[]).filter(e=>e.status==='submitted'&&
  (e.kind==='diary'||e.kind==='topic')&&e.has_teacher_feedback!==true).length;
}
function updateFeedbackBadge(entries){
 const total=pendingFeedbackCount(entries);
 for(const nav of document.querySelectorAll('[data-view="writing-genius"]')){
  nav.style.position='relative';
  let badge=nav.querySelector('.wg-feedback-count');
  if(!badge){
   badge=make('span','wg-feedback-count');
   badge.setAttribute('aria-label','Writing submissions awaiting feedback');
   badge.style.cssText='position:absolute;top:3px;right:4px;z-index:3;box-sizing:border-box;min-width:19px;height:19px;flex:none;padding:0 4px;border:2px solid white;border-radius:999px;background:#d93646;color:#fff;font:700 11px/15px system-ui;text-align:center;white-space:nowrap;pointer-events:none;';
   const label=nav.querySelector('span:last-child');
   if(label)nav.insertBefore(badge,label);else nav.append(badge);
  }
  badge.textContent=total>99?'99+':String(total);
  badge.hidden=total===0;
  badge.style.display=total?'block':'none';
 }
}
async function refreshFeedbackBadge(){
 if(badgeLoading)return;
 badgeLoading=true;
 try{
  const data=await api(null);
  updateFeedbackBadge(data.entries);
 }catch(e){console.warn('[Writing Genius] Pending feedback count:',e.message)}
 finally{badgeLoading=false}
}
const formatDate=s=>s?new Date(s).toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—';
function make(tag,className,text){
 const node=document.createElement(tag);if(className)node.className=className;
 if(text!==undefined)node.textContent=text;return node;
}
function mount(){
 if($('#view-writing-genius'))return;
 const workspace=$('.workspace');if(!workspace)return;
 const view=make('section','view');view.id='view-writing-genius';
 view.innerHTML='<div class="page-head"><div><h1>Writing Genius</h1><div class="panel-sub">Submitted writing and saved drafts</div></div></div>'+
  '<div class="wg-t-tabs" role="tablist" aria-label="Writing Genius teacher views"><button type="button" class="wg-t-tab is-active" data-wg-tab="submissions">Writing Submissions</button><button type="button" class="wg-t-tab" data-wg-tab="practice">Sentence Practice</button></div>'+
  '<div class="wg-t-filter" id="wgTeacherWritingFilters"><label for="wgTeacherWritingStatus" style="font-size:13px;font-weight:600">Show</label><select class="control" id="wgTeacherWritingStatus" aria-label="Writing status"><option value="submitted">Submitted</option><option value="draft">Drafts</option><option value="all">All writing</option></select></div>'+
  '<div class="wg-t-filter" id="wgTeacherReviewFilters"><label for="wgTeacherReviewStatus" style="font-size:13px;font-weight:600">Feedback</label><select class="control" id="wgTeacherReviewStatus" aria-label="Teacher feedback status"><option value="needs">Needs feedback</option><option value="sent">Feedback sent</option><option value="all">All</option></select></div>'+
  '<div class="wg-t-filter"><select class="control" id="wgTeacherClass" aria-label="Class"><option value="">All classes</option></select>'+
  '<select class="control" id="wgTeacherKind" aria-label="Writing type"><option value="">All writing</option><option value="diary">Diaries</option><option value="topic">Topics</option></select>'+
  '<input class="control search" id="wgTeacherSearch" type="search" placeholder="Search student or title…" aria-label="Search submissions">'+
  '<button type="button" class="control" id="wgTeacherRefresh">Refresh</button></div>'+
  '<div class="wg-t-grid"><section class="panel wg-t-list-panel" aria-label="Writing submissions">'+
  '<div class="panel-head"><div class="panel-title">Submitted writing</div><span id="wgTeacherCount" class="count-pill">0</span></div>'+
  '<div id="wgTeacherList" class="wg-t-list"><p class="wg-t-empty">Select Writing Genius to load submissions.</p></div></section>'+
  '</div><div class="wg-t-modal" id="wgTeacherModal" hidden><div class="wg-t-modal-backdrop" data-wg-close></div><section class="wg-t-modal-dialog" role="dialog" aria-modal="true" aria-label="Student writing"><button type="button" class="wg-t-modal-close" id="wgTeacherModalClose" aria-label="Close">×</button><div id="wgTeacherDetail"></div></section></div>';
 workspace.append(view);
 $$('.wg-t-tab',view).forEach(b=>b.onclick=()=>{state.tab=b.dataset.wgTab;state.activeId=null;state.activeSessionId=null;closeDiaryModal();$$('.wg-t-tab',view).forEach(x=>x.classList.toggle('is-active',x===b));$('#wgTeacherKind').hidden=state.tab==='practice';$('#wgTeacherWritingFilters').hidden=state.tab==='practice';$('#wgTeacherReviewFilters').hidden=state.tab==='practice'||state.writingFilter!=='submitted';render()});
 $('#wgTeacherWritingStatus').onchange=e=>{state.writingFilter=e.target.value;$('#wgTeacherReviewFilters').hidden=state.writingFilter!=='submitted';render()};
 $('#wgTeacherReviewStatus').onchange=e=>{state.reviewFilter=e.target.value;render()};
 $('#wgTeacherClass').onchange=()=>void load();
 $('#wgTeacherKind').onchange=render;
 $('#wgTeacherSearch').oninput=render;
 $('#wgTeacherRefresh').onclick=()=>void load();
 $('#wgTeacherModalClose').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closeDiaryModal()});
 $('#wgTeacherModal').addEventListener('click',e=>{if(e.target.hasAttribute('data-wg-close'))closeDiaryModal()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDiaryModal()});
}
function addNav(){
 const rail=$('.rail');
 if(rail&&!rail.querySelector('[data-view="writing-genius"]')){
  const b=make('button','nav');
  b.type='button';b.dataset.view='writing-genius';
  b.innerHTML='<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H7a2 2 0 0 1-2-2V4Z"/><path d="M9 10h6M9 14h4M18 3l3 3"/></svg></span><span>Writing Genius</span>';
  rail.insertBefore(b,rail.querySelector('[data-view="apps"]')||rail.querySelector('.rail-spacer'));
  b.onclick=()=>openView();
 }
 const mobile=$('.mobile-tabs');
 if(mobile&&!mobile.querySelector('[data-view="writing-genius"]')){
  const b=make('button','mobile-tab');b.type='button';b.dataset.view='writing-genius';
  b.innerHTML='<b>W</b>Writing Genius';
  mobile.insertBefore(b,mobile.querySelector('[data-view="apps"]')||null);
  b.onclick=()=>openView();
 }
}
function show(){
 const view=$('#view-writing-genius');
 if(!view)return;
 $$('.view').forEach(node=>node.classList.toggle('active',node===view));
 $$('[data-view]').forEach(node=>node.classList.toggle('active',node.dataset.view==='writing-genius'));
}
async function token(force=false){
 let t=!force?window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'':'';
 if(t)return t;
 const endpoint='/.netlify/functions/supabase_auth?action=refresh&_='+Date.now();
 const response=await(window.WillenaAPI?.fetch?
  window.WillenaAPI.fetch(endpoint,{credentials:'include',cache:'no-store'}):
  fetch(endpoint,{credentials:'include',cache:'no-store'}));
 const body=await response.json().catch(()=>({}));
 if(!response.ok||!body.access_token)throw Error('Teacher login expired');
 window.WillenaAPI?.setLocalTokens?.(body.access_token,body.refresh_token||'');
 return body.access_token;
}
async function api(cls,endpoint=BASE){
 const call=t=>fetch(endpoint,{method:'POST',cache:'no-store',headers:{
   apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},
   body:JSON.stringify({p_class:cls||null})});
 let response=await call(await token());
 if(response.status===401)response=await call(await token(true));
 const data=await response.json().catch(()=>({}));
 if(!response.ok||data.success!==true)throw Error(data.message||data.error||'Writing Genius unavailable');
 return data;
}
async function load(){
 if(state.loading)return;state.loading=true;
 const list=$('#wgTeacherList');
 if(list)list.replaceChildren(make('p','wg-t-empty','Loading submissions…'));
 try{
  const cls=$('#wgTeacherClass')?.value||'';
  const [data,practice]=await Promise.all([api(cls),api(cls,'https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/writing_genius_teacher_sentence_sessions_v1')]);
  state.sessions=Array.isArray(practice.entries)?practice.entries:[];
  state.rows=Array.isArray(data.entries)?data.entries:[];
  if(!cls)updateFeedbackBadge(state.rows);else void refreshFeedbackBadge();
  state.classes=Array.isArray(data.classes)?data.classes:[];
  state.loaded=true;
  const select=$('#wgTeacherClass'),selected=select.value;
  select.replaceChildren();
  const all=make('option','','All classes');all.value='';select.append(all);
  for(const name of state.classes){const o=make('option','',name);o.value=name;select.append(o)}
  select.value=state.classes.includes(selected)?selected:'';
  render();
 }catch(e){
  state.loaded=false;
  if(list)list.replaceChildren(make('p','wg-t-empty','Could not load submissions: '+e.message));
 }finally{state.loading=false}
}
function reviewLines(entry){
 const feedback=entry.ai_feedback;
 const changes=Array.isArray(feedback?.improvements)?feedback.improvements:[];
 // The saved entry body is the student's final submitted text. Earlier wording
 // is available only in AI improvement pairs, not as a complete first draft.
 const final=String(entry.body||'');
 let draft=final,matched=0,unmatched=0;
 for(const x of changes){
  const before=String(x.original||'').trim(),after=String(x.better||'').trim();
  if(!before||!after||before===after)continue;
  const index=draft.indexOf(after);
  if(index<0){unmatched++;continue}
  draft=draft.slice(0,index)+before+draft.slice(index+after.length);
  matched++;
 }
 return {draft,final,changes,matched,unmatched};
}
// Compare the rendered versions, not merely the list of AI suggestions. This also
// handles saved suggestions that could not be applied to the original paragraph.
function writingDiff(original,corrected){
 const before=String(original||''),after=String(corrected||'');
 if(before===after)return {original:[],corrected:[],changed:false};
 const a=before.match(/\s+|\S+/g)||[],b=after.match(/\s+|\S+/g)||[];
 // Bound expensive comparisons for unusually long student submissions.
 if(a.length*b.length>300000)return {
  original:[{text:before,changed:true}],corrected:[{text:after,changed:true}],changed:true
 };
 const cols=b.length+1,dp=new Uint16Array((a.length+1)*cols);
 for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--){
  const p=i*cols+j;
  dp[p]=a[i]===b[j]?1+dp[(i+1)*cols+j+1]:
   Math.max(dp[(i+1)*cols+j],dp[i*cols+j+1]);
 }
 const left=[],right=[];let i=0,j=0;
 while(i<a.length||j<b.length){
  if(i<a.length&&j<b.length&&a[i]===b[j]){
   left.push({text:a[i],changed:false});right.push({text:b[j],changed:false});i++;j++;
  }else if(j<b.length&&(i===a.length||dp[i*cols+j+1]>=dp[(i+1)*cols+j])){
   right.push({text:b[j],changed:!/^\s+$/.test(b[j])});j++;
  }else{
   left.push({text:a[i],changed:!/^\s+$/.test(a[i])});i++;
  }
 }
 return {original:left,corrected:right,changed:true};
}
function appendDiffText(container,parts,kind){
 const fragment=document.createDocumentFragment();
 for(const part of parts){
  if(!part.changed){fragment.append(document.createTextNode(part.text));continue}
  const mark=make('mark','wg-t-diff-mark wg-t-diff-'+kind,part.text);
  fragment.append(mark);
 }
 container.replaceChildren(fragment);
}
function render(){
 if(state.tab==='practice'){renderPractice();return}
 const container=$('#wgTeacherList'),count=$('#wgTeacherCount');if(!container)return;
 const q=($('#wgTeacherSearch')?.value||'').trim().toLowerCase();
 const kind=$('#wgTeacherKind')?.value||'';
 const filter=state.writingFilter;
 const rows=state.rows.filter(e=>(filter==='all'||e.status===filter)&&(filter!=='submitted'||state.reviewFilter==='all'||(state.reviewFilter==='sent' ? e.has_teacher_feedback===true : e.has_teacher_feedback!==true))&&(!kind||e.kind===kind)&&(!q||[e.name,e.korean_name,e.title,e.class_name,e.body].some(v=>String(v||'').toLowerCase().includes(q))))
  .sort((a,b)=>new Date(b.activity_at||b.submitted_at||b.updated_at||0)-new Date(a.activity_at||a.submitted_at||a.updated_at||0));
 container.replaceChildren();count.textContent=String(rows.length);container.closest('.wg-t-list-panel')?.querySelector('.panel-title')?.replaceChildren(document.createTextNode(filter==='draft'?'Saved drafts':filter==='all'?'All writing':'Submitted writing'));
 if(!rows.length){container.append(make('p','wg-t-empty',state.loaded?'No matching writing in this view.':'No writing loaded.'));return}
 let previousDate='';
 const dateLabel=timestamp=>timestamp?new Date(timestamp).toLocaleDateString('en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Seoul'}):'Unknown date';
 for(const e of rows){
  const date=dateLabel(e.activity_at||e.submitted_at||e.updated_at);
  if(date!==previousDate){const group=make('h3','wg-t-date-heading',date);container.append(group);previousDate=date}
  const b=make('button','wg-t-item wg-t-submission-card');b.type='button';b.dataset.entryId=e.id;
  const koreanName=String(e.korean_name||'').trim();
  const englishName=String(e.name||'').trim();
  const displayName=koreanName&&englishName&&koreanName.toLowerCase()!==englishName.toLowerCase()
   ?koreanName+' ('+englishName+')':koreanName||englishName||'Student';
  b.append(make('strong','wg-t-item-name',displayName));
  const stages={started:'Draft opened',writing:'Writing draft',reviewed:'AI review done',speaking_done:'Speaking recorded',completed:'Completed'};
  b.append(make('span','wg-t-item-meta',(kindName[e.kind]||'Writing')+' · '+(stages[e.stage]||(e.status==='draft'?'Draft':'Completed'))));
  b.append(make('strong','wg-t-card-title',e.title||'Untitled'));
  const source=make('div','wg-t-attribution');
  source.style.cssText='display:flex;flex-direction:column;gap:2px;margin:6px 0;color:#607b88;font-size:11px;line-height:1.45;';
  const teacherLabel=name=>String(name||'').trim();
  source.append(make('span','','Assigned by: '+(e.assigned_teacher_id?(teacherLabel(e.assigned_teacher_name)||'Unknown teacher'):'Self-started')));
  if(e.has_teacher_feedback===true)source.append(make('span','','Feedback by: '+(teacherLabel(e.feedback_teacher_name)||'Unknown teacher')));
  else if(e.status==='draft'&&e.draft_assessment)source.append(make('span','','Draft assessed'));
  b.append(source);
  if(e.status==='draft'&&e.draft_assessment){const tag=make('span','wg-t-feedback-badge is-needed',({half:'Half done',revise:'Needs corrections',good:'Ready for final steps'}[e.draft_assessment]||'Draft assessed')+(e.draft_finish_mission?' · Finish mission':''));b.append(tag)}
  if(e.status==='submitted'){
   const sent=e.has_teacher_feedback===true;
   const badge=make('span','wg-t-feedback-badge '+(sent?'is-sent':'is-needed'),sent?'✓ Feedback sent':'● Needs feedback');
   if(sent&&e.feedback_sent_at)badge.title='Saved '+new Date(e.feedback_sent_at).toLocaleString('en-US',{timeZone:'Asia/Seoul'});
   b.append(badge);
  }
  b.onclick=()=>{state.activeId=e.id;detail(e);const modal=$('#wgTeacherModal');modal.hidden=false;document.body.classList.add('wg-modal-open');$('#wgTeacherModalClose').focus()};
  container.append(b);
 }
 if(!rows.some(e=>e.id===state.activeId))state.activeId=rows[0].id;

}
function closeDiaryModal(){const modal=$('#wgTeacherModal');if(modal)modal.hidden=true;document.body.classList.remove('wg-modal-open')}
async function feedbackApi(entryId,feedback,bonus){const access=await token();const response=await fetch('https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/writing_genius_teacher_feedback_v1',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+access,'Content-Type':'application/json'},body:JSON.stringify({p_entry_id:entryId,...(feedback!==undefined?{p_text:feedback}:{}),...(bonus!==undefined?{p_bonus:bonus}:{})})});const result=await response.json();if(!response.ok)throw Error(result.message||result.error||'Could not save feedback');return result}
async function draftAssessmentApi(entryId,assessment,feedback,finishMission){
 const access=await token();
 const payload={p_entry_id:entryId};
 if(assessment!==undefined)Object.assign(payload,{p_assessment:assessment,p_feedback:feedback||'',p_finish_mission:Boolean(finishMission)});
 const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/writing_genius_draft_assessment_v1';
 const call=t=>fetch(endpoint,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 let response=await call(access);
 if(response.status===401)response=await call(await token(true));
 const result=await response.json().catch(()=>({}));
 if(!response.ok||result.success!==true)throw Error(result.message||result.error||'Could not save draft assessment');
 return result;
}
function draftAssessmentForm(entry,host){
 const form=make('section','wg-t-feedback wg-t-draft-assessment');
 form.append(make('h3','','Teacher assessment · 초안 평가'));
 const description=make('p','wg-t-note','This stays a draft. The student can continue editing; no completion points are awarded.');
 const status=make('select','control wg-t-assessment-status');
 [['half','Half done · 마무리 필요'],['revise','Needs corrections · 수정 필요'],['good','Good draft · final steps needed']].forEach(([value,label])=>{const o=make('option','',label);o.value=value;status.append(o)});
 status.setAttribute('aria-label','Draft assessment');
 const textarea=make('textarea','wg-t-feedback-input');textarea.placeholder='Write feedback for the student…';textarea.maxLength=1500;
 const missionLabel=make('label','wg-t-mission-label');
 const checkbox=make('input');checkbox.type='checkbox';checkbox.checked=true;
 missionLabel.append(checkbox,document.createTextNode(' Send mission to finish this draft'));
 const save=make('button','wg-t-save-feedback','Save assessment & send mission');save.type='button';
 const note=make('p','wg-t-feedback-note','Loading assessment…');
 const updateText=()=>{save.textContent=checkbox.checked?'Save assessment & send mission':'Save assessment'};
 checkbox.onchange=updateText;
 form.append(description,status,textarea,missionLabel,save,note);host.append(form);
 draftAssessmentApi(entry.id).then(result=>{
   if(result.assessment)status.value=result.assessment;
   textarea.value=result.feedback||'';
   checkbox.checked=Boolean(result.finish_mission);
   updateText();note.textContent=result.updated_at?'Assessment saved · '+formatDate(result.updated_at):'No assessment yet.';
 }).catch(e=>note.textContent=e.message);
 save.onclick=async()=>{
   save.disabled=true;note.textContent='Saving…';
   try{
    await draftAssessmentApi(entry.id,status.value,textarea.value,checkbox.checked);
    note.textContent='Assessment saved. '+(checkbox.checked?'Finish mission flagged for this draft.':'No finish mission requested.');
    entry.draft_assessment=status.value;entry.draft_finish_mission=checkbox.checked;
    render();
   }catch(e){note.textContent=e.message}finally{save.disabled=false}
 };
}

// Parent-facing export: browser-only; never upload the student's text.
function wgExportWrap(ctx,parts,width){
 const lines=[];let current=[],used=0;
 const flush=()=>{while(current.length&&!current.at(-1).text.trim())current.pop();lines.push(current);current=[];used=0};
 const put=(text,changed)=>{const w=ctx.measureText(text).width;current.push({text,changed,w});used+=w};
 for(const part of parts){
  for(const token of String(part.text??'').replace(/\r\n?/g,'\n').match(/\n|[^\S\n]+|[^\s]+/gu)||[]){
   if(token==='\n'){flush();continue}
   const space=!token.trim(),w=ctx.measureText(token).width;
   if(used+w>width&&current.length)flush();
   if(space&&!current.length)continue;
   if(w<=width){put(token,part.changed);continue}
   let chunk='';
   for(const ch of Array.from(token)){
    if(chunk&&used+ctx.measureText(chunk+ch).width>width){put(chunk,part.changed);flush();chunk=''}
    chunk+=ch;
   }
   if(chunk)put(chunk,part.changed);
  }
 }
 flush();return lines;
}
function wgExportLogo(){
 return new Promise(resolve=>{
  const img=new Image();let finished=false;
  const done=value=>{if(finished)return;finished=true;clearTimeout(timer);resolve(value)};
  const timer=setTimeout(()=>done(null),3000);
  img.onload=()=>done(img);img.onerror=()=>done(null);
  img.src='/Assets/Images/willena-wordmark-white.svg?v=20261201';
 });
}
async function wgExportPages(entry,feedback,options={}){
 const font='"Poppins","Noto Sans KR","Malgun Gothic",Arial,sans-serif';
 if(document.fonts){try{await Promise.race([Promise.all([document.fonts.load('400 28px Poppins'),document.fonts.load('600 32px Poppins')]),new Promise(r=>setTimeout(r,1500))])}catch{}}
 const logo=await wgExportLogo();
 const W=1000,H=1414,pad=70,maxY=H-112,lineH=36;
 const teal='#237e86',ink='#203640',muted='#60747b';
 const name=[entry.korean_name,entry.name].map(x=>String(x||'').trim()).filter((x,i,a)=>x&&a.findIndex(v=>v.toLowerCase()===x.toLowerCase())===i).join(' / ')||'Student';
 const stamp=entry.submitted_at||entry.activity_at||entry.updated_at;
 const date=stamp?new Date(stamp).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Seoul'}):'';
 const meta=[entry.class_name,date].filter(Boolean).join('  ·  ');
 const pages=[];let canvas,ctx,y;
 const setFont=(weight,size)=>{ctx.font=weight+' '+size+'px '+font;ctx.textBaseline='top'};
 const line=(text,x,top,color=ink)=>{ctx.fillStyle=color;ctx.fillText(text,x,top)};
 const fit=(text,x,top,maxWidth,startSize,weight,color)=>{
  let size=startSize;setFont(weight,size);
  while(size>17&&ctx.measureText(text).width>maxWidth)setFont(weight,--size);
  ctx.fillStyle=color;ctx.fillText(text,x,top,maxWidth);
 };
 const newPage=()=>{
  canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  ctx=canvas.getContext('2d');if(!ctx)throw Error('Could not create export canvas.');
  pages.push(canvas);
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#237e86';ctx.fillRect(0,0,W,222);
  setFont(600,22);line('WRITING GENIUS',pad,37,'#d8f4f1');
  fit(entry.kind==='diary'?'My English diary':'My English writing',pad,70,620,40,600,'#ffffff');
  fit(name,pad,135,W-pad*2,31,600,'#ffffff');
  fit(meta,pad,178,W-pad*2,22,400,'#e1f4f2');
  if(logo&&logo.width&&logo.height){
   const scale=Math.min(210/logo.width,86/logo.height);
   ctx.drawImage(logo,W-pad-logo.width*scale,32,logo.width*scale,logo.height*scale);
  }else{
   setFont(600,21);ctx.textAlign='right';line('WILLENA',W-pad,37,'#ffffff');ctx.textAlign='left';
  }
  y=257;
 };
 const drawSection=(label,parts,kind)=>{
  setFont(400,26);
  const lines=wgExportWrap(ctx,parts,W-pad*2-38);
  let index=0;
  while(index<lines.length){
   if(y+65+lineH>maxY)newPage();
   setFont(600,23);line(label+(index?' · continued':''),pad,y,teal);
   y+=38;
   const count=Math.min(lines.length-index,Math.floor((maxY-y-24)/lineH));
   if(count<=0){newPage();continue}
   const height=count*lineH+24;
   ctx.fillStyle=kind==='original'?'#fdf7f8':kind==='feedback'?'#eef7f6':'#f8fafb';
   ctx.fillRect(pad,y,W-pad*2,height);
   ctx.fillStyle=kind==='original'?'#e6a0b4':kind==='feedback'?'#70c5bf':'#89c8c5';ctx.fillRect(pad,y,5,height);
   setFont(400,26);
   for(let i=0;i<count;i++){
    let x=pad+19;const top=y+12+i*lineH;
    for(const run of lines[index+i]){
     if(run.changed){
      ctx.fillStyle=kind==='original'?'#f6d6df':'#ccece6';ctx.fillRect(x,top-1,run.w,lineH-3);
     }
     line(run.text,x,top,run.changed?(kind==='original'?'#913d56':'#11665c'):ink);
     if(run.changed&&kind==='original'){ctx.fillStyle='#913d56';ctx.fillRect(x,top+15,run.w,1.5)}
     x+=run.w;
    }
   }
   index+=count;y+=height+24;
   if(index<lines.length)newPage();
  }
 };
 const plain=text=>[{text:String(text||''),changed:false}];
 newPage();
 const review=reviewLines(entry),showDraft=options.firstDraft!==false;
 const difference=showDraft?writingDiff(review.draft,review.final):{changed:false};
 if(showDraft&&review.matched){
  drawSection('First draft · 복원된 초안',difference.changed?difference.original:plain(review.draft),'original');
  if(y+58>maxY)newPage();
  setFont(400,18);line(review.unmatched?'Reconstructed from AI records; some earlier wording is unavailable.':'Reconstructed from AI correction records, not a saved verbatim draft.',pad,y,muted);y+=32;
 }else if(showDraft){
  if(y+58>maxY)newPage();
  setFont(600,23);line('First draft · 초안',pad,y,teal);y+=34;
  setFont(400,19);line('Original draft not available in saved records.',pad,y,muted);y+=38;
 }
 drawSection('Final version · 최종 제출본',difference.changed?difference.corrected:plain(review.final),'final');
 if(options.teacherFeedback!==false&&String(feedback||'').trim())drawSection('Teacher feedback · 선생님 코멘트',plain(String(feedback).trim()),'feedback');
 pages.forEach((page,i)=>{
  const c=page.getContext('2d');c.fillStyle='#d5e5e5';c.fillRect(pad,H-92,W-pad*2,2);
  c.font='500 19px '+font;c.textBaseline='top';c.fillStyle=muted;
  c.fillText('Willena English Academy',pad,H-70);
  c.textAlign='right';c.fillText((i+1)+' / '+pages.length,W-pad,H-70);c.textAlign='left';
 });
 return pages;
}
function wgExportBlob(canvas,type,quality){
 return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Could not create file.')),type,quality));
}
// A small, self-contained PDF writer for the already-rendered A4 pages.
// Binary JPEG streams are kept separate from ASCII PDF syntax.
async function wgExportPdf(pages){
 const enc=new TextEncoder(),parts=[],offsets=[0];let length=0;
 const push=value=>{const bytes=typeof value==='string'?enc.encode(value):value;parts.push(bytes);length+=bytes.byteLength};
 const obj=(id,head,bytes,tail='')=>{offsets[id]=length;push(id+' 0 obj\n'+head);if(bytes)push(bytes);push(tail+'\nendobj\n')};
 push('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 for(let i=0;i<pages.length;i++){
  const p=pages[i],id=3+i*3,image=id+1,content=id+2;
  const jpg=new Uint8Array(await (await wgExportBlob(p,'image/jpeg',0.94)).arrayBuffer());
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 '+image+' 0 R >> >> /Contents '+content+' 0 R >>');
  obj(image,'<< /Type /XObject /Subtype /Image /Width '+p.width+' /Height '+p.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.byteLength+' >>\nstream\n',jpg,'\nendstream');
  const stream='q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n';
  obj(content,'<< /Length '+enc.encode(stream).byteLength+' >>\nstream\n'+stream+'endstream');
 }
 const xref=length;
 push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 for(let i=1;i<offsets.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 push('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
async function wgExportFile(entry,feedback,format,options){
 const pages=await wgExportPages(entry,feedback,options);
 let blob;
 if(format==='pdf')blob=await wgExportPdf(pages);
 else{
  let canvas=pages[0];
  if(pages.length>1){
   if(pages.length>5)throw Error('This writing is too long for one image. Please use PDF.');
   canvas=document.createElement('canvas');canvas.width=pages[0].width;canvas.height=pages[0].height*pages.length;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Please use PDF for this longer writing.');
   pages.forEach((p,i)=>ctx.drawImage(p,0,i*p.height));
  }
  blob=await wgExportBlob(canvas,'image/png');
 }
 const who=String(entry.korean_name||entry.name||'student');
 const date=entry.submitted_at||entry.activity_at||entry.updated_at;
 const day=date?new Date(date).toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}):'';
 const base=[entry.class_name,who,'writing',day].filter(Boolean).join('_').replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,150);
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=base+'.'+format;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function wgExportControls(entry,head){
 const row=make('div','wg-t-export-row');row.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:12px 0 4px';
 const label=make('span','','Download');label.style.cssText='font-size:13px;font-weight:600;color:#267f89;margin-right:4px';
 const note=make('span','wg-t-note');note.setAttribute('role','status');note.style.margin='0';
 let savedFeedback='',loaded=false,busy=false;
 const choices=make('div','wg-t-export-options');
 choices.style.cssText='display:flex;align-items:center;gap:8px 18px;flex-wrap:wrap;margin:5px 0 12px';
 const checkbox=(title,checked)=>{
  const wrap=make('label');wrap.style.cssText='display:inline-flex;align-items:center;gap:8px;min-height:36px;font-size:13px;color:#315b63;cursor:pointer';
  const input=make('input');input.type='checkbox';input.checked=checked;
  input.style.cssText='width:19px;height:19px;accent-color:#237e86;margin:0;cursor:pointer';
  wrap.append(input,document.createTextNode(title));choices.append(wrap);return input;
 };
 const firstDraft=checkbox('First draft',true);
 const teacherFeedback=checkbox('Teacher feedback',true);
 const buttons=['png','pdf'].map(format=>{
  const button=make('button','control','');button.type='button';button.disabled=true;
  button.style.cssText='min-height:42px;padding:8px 14px;border:1px solid #b9dadd;border-radius:10px;background:#f1faf9;color:#246e76;display:inline-flex;align-items:center;gap:7px;font-weight:600;cursor:pointer';
  button.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 16v4h14v-4"/></svg>'+format.toUpperCase();
  button.setAttribute('aria-label','Download student writing as '+format.toUpperCase());
  button.onclick=async()=>{
   if(!loaded||busy)return;busy=true;buttons.forEach(b=>b.disabled=true);note.textContent='Preparing…';
   try{await wgExportFile(entry,savedFeedback,format,{firstDraft:firstDraft.checked,teacherFeedback:teacherFeedback.checked});note.textContent='File ready.'}catch(e){note.textContent=e.message||'Download failed.'}
   finally{busy=false;buttons.forEach(b=>b.disabled=!loaded)}
  };
  return button;
 });
 row.append(label,...buttons,note);head.append(choices,row);
 return (feedback,error=false)=>{
  savedFeedback=String(feedback||'');loaded=true;
  buttons.forEach(b=>b.disabled=busy);
  note.textContent=error?'Feedback unavailable; writing only.':'';
 };
}

function detail(entry){
 const host=$('#wgTeacherDetail');if(!host)return;host.replaceChildren();
 if(!entry){host.append(make('div','wg-t-empty','Choose student writing to read it.'));return}
 const head=make('div','wg-t-detail-head');
 const stages={started:'Draft opened',writing:'Writing draft',reviewed:'AI review done',speaking_done:'Speaking recorded',completed:'Completed'};
 head.append(make('span','wg-t-tag',(kindName[entry.kind]||entry.kind)+' · '+(stages[entry.stage]||entry.status)));
 head.append(make('h2','',entry.title||kindName[entry.kind]));
 head.append(make('p','',(entry.korean_name||entry.name||'Student')+' · '+(entry.class_name||'')+' · '+formatDate(entry.activity_at||entry.submitted_at||entry.updated_at)));
 const attribution=make('p','wg-t-note','Assigned by: '+(entry.assigned_teacher_id?(entry.assigned_teacher_name||'Unknown teacher'):'Self-started')+
  (entry.has_teacher_feedback===true?' · Feedback by: '+(entry.feedback_teacher_name||'Unknown teacher'):''));
 head.append(attribution);
 const setExportFeedback=entry.status==='submitted'?wgExportControls(entry,head):null;
 host.append(head);
 if(entry.prompt_text)host.append(make('div','wg-t-prompt',entry.prompt_text));
 const section=(title,body,cls)=>{const wrapper=make('section','wg-t-version');wrapper.append(make('h3','wg-t-version-title',title),make('div','wg-t-paper '+(cls||''),body));host.append(wrapper);return wrapper};
 if(entry.ai_feedback){
  const {draft,final,changes,matched,unmatched}=reviewLines(entry);
  const originalSection=section(matched?'First draft · AI 기록에서 복원':'Student submission · 학생이 제출한 글',draft);
  if(matched)originalSection.append(make('p','wg-t-note','Reconstructed from saved AI correction pairs; not a separately preserved verbatim first draft.'));
  const correctedSection=section('Final submitted version · 학생 최종 제출본',final,'wg-t-corrected');
  const difference=writingDiff(draft,final);
  if(difference.changed){
   const papers=$$('.wg-t-version .wg-t-paper',host);
   if(papers.length>=2){
    appendDiffText(papers[0],difference.original,'removed');
    appendDiffText(papers[1],difference.corrected,'added');
   }
   correctedSection.append(make('p','wg-t-diff-legend','Pink: earlier wording · Teal: wording in the final submission'));
  }else host.append(make('p','wg-t-note','No recoverable text differences in this saved submission.'));
  if(unmatched)host.append(make('p','wg-t-note',unmatched+' saved AI correction(s) could not be located in the final text. The reconstructed draft may be incomplete.'));
  if(changes.some(x=>x.clarified_better)){
   const alternatives=make('section','wg-t-version');
   alternatives.append(make('h3','wg-t-version-title','Clarified alternatives'));
   changes.forEach((x,i)=>{if(!x.clarified_better)return;const card=make('div','wg-t-alternative');card.append(make('small','', 'Sentence '+(i+1)),make('p','',x.clarified_better));alternatives.append(card)});
   host.append(alternatives);
  }
  if(!changes.length)host.append(make('p','wg-t-note','AI Willi suggested no corrections.'));
  else host.append(make('p','wg-t-note','AI suggestions are historical; the final submitted writing is shown above.'));
 }else{section('Student submission · 학생이 제출한 글',entry.body||'');host.append(make('p','wg-t-note','No saved AI correction is available to reconstruct an earlier draft.'))}
 if(entry.status!=='submitted'){draftAssessmentForm(entry,host);return}
 const form=make('section','wg-t-feedback');form.append(make('h3','','Teacher feedback'));
 const textarea=make('textarea','wg-t-feedback-input');textarea.placeholder='Write a message to the student…';textarea.maxLength=1500;
 const label=make('label','wg-t-bonus-label','Extra points (0–50, cumulative)');
 const input=make('input','wg-t-bonus-input');input.type='number';input.min='0';input.max='50';input.step='5';input.value='0';
 const note=make('p','wg-t-feedback-note','Loading feedback…');
 const save=make('button','wg-t-save-feedback','Send feedback & award points');save.type='button';
 label.append(input);form.append(textarea,label,save,note);host.append(form);
 feedbackApi(entry.id).then(result=>{setExportFeedback?.(result.feedback);textarea.value=result.feedback||'';input.value=result.bonus_points||0;note.textContent=result.feedback?.trim()?'Feedback already sent'+(entry.feedback_sent_at?' · '+new Date(entry.feedback_sent_at).toLocaleString('en-US',{timeZone:'Asia/Seoul'}):'')+(result.bonus_points?' · '+result.bonus_points+' points':''):'No teacher feedback yet.'}).catch(e=>{note.textContent=e.message;setExportFeedback?.('',true)});
 save.onclick=async()=>{const bonus=Number(input.value);if(!Number.isInteger(bonus)||bonus<0||bonus>50){note.textContent='Choose 0–50 points.';return}save.disabled=true;note.textContent='Saving…';try{const data=await feedbackApi(entry.id,textarea.value,bonus);setExportFeedback?.(data.feedback);note.textContent='Feedback sent!';entry.has_teacher_feedback=Boolean(String(data.feedback||'').trim());entry.feedback_sent_at=new Date().toISOString();render();void refreshFeedbackBadge();const splash=make('div','wg-t-sent-splash');splash.setAttribute('role','status');splash.innerHTML='<span class="wg-t-sent-check" aria-hidden="true">✓</span><strong>Feedback sent!</strong><span>학생에게 전달했어요.</span>';const dialog=$('.wg-t-modal-dialog');dialog?.append(splash);setTimeout(()=>{splash.remove();closeDiaryModal()},1200)}catch(e){note.textContent=e.message}finally{save.disabled=false}};
}
function renderPractice(){
 const container=$('#wgTeacherList'),count=$('#wgTeacherCount');if(!container)return;
 const query=($('#wgTeacherSearch')?.value||'').trim().toLowerCase();
 const rows=state.sessions.filter(e=>!query||[e.name,e.korean_name,e.class_name,e.book_title,e.unit_id].some(x=>String(x||'').toLowerCase().includes(query)))
  .sort((a,b)=>new Date(b.activity_at||0)-new Date(a.activity_at||0));
 container.replaceChildren();count.textContent=String(rows.length);
 if(!rows.length){container.append(make('p','wg-t-empty','No sentence practice yet.'));detailPractice();return}
 let lastDate='';
 for(const e of rows){
  const date=new Date(e.activity_at).toLocaleDateString('en-CA',{year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Seoul'});
  if(date!==lastDate){container.append(make('h3','wg-t-date-heading',date));lastDate=date}
  const responses=Array.isArray(e.responses)?e.responses:[];
  const total=Array.isArray(e.questions)?e.questions.length:0;
  const completed=responses.filter(x=>(x?.firstFeedback||x?.feedback)?.grade==='correct').length;
   const attempted=responses.filter(x=>x?.firstFeedback||x?.feedback).length;
   const attempts=responses.reduce((sum,x)=>sum+Math.max(0,Number(x?.attempts)||0),0);
  const b=make('button','wg-t-item wg-t-submission-card'+(e.id===state.activeSessionId?' is-selected':''));b.type='button';
  b.append(make('strong','wg-t-item-name',e.korean_name||e.name||'Student'),make('strong','wg-t-card-title',(e.book_title||e.book_id||'Book')+' · '+(e.unit_id||'Unit')));
  b.append(make('span','wg-t-item-meta',[e.class_name,e.assignment_id?'Homework':'Practice',e.status,attempted+' / '+total+' checked',completed+' correct',attempts+' attempts'].filter(Boolean).join(' · ')));
  b.onclick=()=>{state.activeSessionId=e.id;detailPractice(e);$('#wgTeacherModal').hidden=false;document.body.classList.add('wg-modal-open');$('#wgTeacherModalClose').focus()};
  container.append(b);
 }
 if(!rows.some(e=>e.id===state.activeSessionId))state.activeSessionId=rows[0].id;

}
function detailPractice(entry){
 const host=$('#wgTeacherDetail');if(!host)return;host.replaceChildren();
 if(!entry){host.append(make('div','wg-t-empty','Choose a sentence practice session.'));return}
 const head=make('div','wg-t-detail-head');
 head.append(make('span','wg-t-tag',entry.assignment_id?'Homework · '+(entry.status||'In progress'):(entry.status||'Practice')),make('h2','',(entry.book_title||entry.book_id||'Book')+' · '+(entry.unit_id||'Unit')));
 head.append(make('p','',(entry.korean_name||entry.name||'Student')+' · '+(entry.class_name||'')+' · '+formatDate(entry.activity_at)));
 host.append(head);
 const questions=Array.isArray(entry.questions)?entry.questions:[],responses=Array.isArray(entry.responses)?entry.responses:[];
 if(!questions.length){host.append(make('p','wg-t-empty','No questions saved for this session.'));return}
 questions.forEach((q,i)=>{
  const result=responses[i]||{},feedback=result.firstFeedback||result.feedback||{};
  const card=make('section','wg-t-version wg-t-practice-question');
  card.append(make('h3','wg-t-version-title','Sentence '+(i+1)+' · '+(feedback.grade||'Not checked')));
  const target=q?.model||q?.target||q?.sentence||q?.english||q?.answer||'';
  if(target)card.append(make('p','wg-t-prompt','Target: '+String(target)));
  const answer=result.revised||result.initial||result.draft||result.checked_text||result.answer||result.answer_text||'';
  card.append(make('div','wg-t-paper',answer?String(answer):'No answer recorded'));
  if(feedback.corrected_sentence||feedback.better)card.append(make('p','wg-t-note','AI suggestion: '+(feedback.corrected_sentence||feedback.better)));
  host.append(card);
 });
}
function openView(){try{localStorage.setItem('willena.teachers.activeView.v1','writing-genius')}catch{};show();if(!state.loaded)void load();else void refreshFeedbackBadge()}
function boot(){
 const css=make('link');css.rel='stylesheet';css.href='./writing-genius-teacher.css?v=20261115-first-draft1';
 document.head.append(css);addNav();mount();void refreshFeedbackBadge();
}
window.WritingGeniusTeacher={openView,refresh:load,refreshFeedbackBadge};
window.addEventListener('focus',()=>void refreshFeedbackBadge());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshFeedbackBadge()});
setInterval(()=>{if(!document.hidden)void refreshFeedbackBadge()},60000);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();