(function lessonLog(){
'use strict';
const root=document.getElementById('lessonLogRoot');if(!root)return;
const BASE='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/',KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const COLS='id,class_id,lesson_date,book_title,source_book_title,teacher_label,classwork,homework,notes,sb_start,sb_end,wb_start,wb_end,homework_flags,status,updated_at,online_homework_package_ids';
const FLAGS=['QR listening','Genius apps','Diary','Word test','Finish / correct'];
const today=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const shift=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=s=>String(s||'').trim().toLowerCase().replace(/^oxford\s+/,'').replace(/^skills world\s+/,'').replace(/\breading with writing\b/g,'reading and writing').replace(/\bgrammer\b/g,'grammar').replace(/\s+/g,' ');
const fmt=(a,b)=>a==null||a===''?'':a===b||b==null||b===''?String(a):a+'–'+b;
const status=s=>({imported:'Sheet entry',planned:'Planned',completed:'Completed'}[s]||'Not recorded');

function kstMinute(now=Date.now()){const d=new Date(now+9*3600000);return d.getUTCHours()*60+d.getUTCMinutes()}
function timeMinute(value){const m=/^(\d{2}):(\d{2})(?::\d{2})?$/.exec(String(value||''));if(!m)return NaN;const h=Number(m[1]),n=Number(m[2]);return h<24&&n<60?h*60+n:NaN}
function timeLabel(m){return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function ownSlots(ctx){if(!ctx?.schedule_access||!ctx.self?.id)return [];return (ctx.schedule||[]).filter(s=>s.teacher_id===ctx.self.id&&(!ctx.day?.suspend_all||s.one_off)).map(s=>{const start=timeMinute(s.start_time),duration=Number(s.duration_minutes),c=ctx.classes.find(c=>c.name===s.class_name);return {c,start,end:start+duration,duration,oneOff:s.one_off,title:s.title}}).filter(s=>s.c&&Number.isFinite(s.start)&&Number.isFinite(s.duration)&&s.duration>0).sort((a,b)=>a.start-b.start)}
function classAt(ctx,minute){const slots=ownSlots(ctx),active=slots.filter(s=>minute>=s.start&&minute<s.end);if(active.length>1)return {kind:'overlap',slot:null};if(active.length===1)return {kind:'current',slot:active[0]};const next=slots.find(s=>s.start>minute);return next?{kind:'next',slot:next}:{kind:slots.length?'finished':'none',slot:null}}

const st={date:today(),mode:'daily',follow:true,ctx:null,line:'',cid:'',book:'',rows:[],dayRows:[],form:null,busy:false,saving:false,dirty:false,onlyMine:true,msg:'',error:false,epoch:0,more:false,switching:false};
 const historyCache=new Map(), HISTORY_TTL=60000;
const linkParams=new URLSearchParams(location.search);
let initialBook='';
if(linkParams.get('view')==='lesson-log'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(linkParams.get('classId')||'')){
 const date=linkParams.get('lessonDate')||'';
 if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date>='2000-01-01'&&date<='2100-01-01'&&!isNaN(Date.parse(date))&&new Date(date+'T00:00:00Z').toISOString().slice(0,10)===date){
  st.date=date;st.cid=linkParams.get('classId');st.follow=false;st.onlyMine=false;initialBook=(linkParams.get('book')||'').slice(0,200);
 }
}
let module,recordModule;
async function recordsModule(){return recordModule||(recordModule=await import('/Teachers/shared/lesson-records.js?v=1'))}
const dayState=c=>st.ctx?.class_days?.[c?.id];
const blockedDay=c=>['event','holiday','closed','cancelled'].includes(dayState(c)?.kind);
const vacationHomeworkDay=c=>['event','holiday'].includes(dayState(c)?.kind);
const dayLabel=c=>{const d=dayState(c),label={event:'Scheduled event',holiday:'Holiday',closed:'Academy closed',cancelled:'Class cancelled',unscheduled:'No scheduled lesson'}[d?.kind];return label?[label,d.title].filter(Boolean).join(' · '):''};
async function helper(){return module||(module=await import('/Teachers/shared/staff-permissions.js?v=5'))}
async function rest(p,method='GET',body){return (await recordsModule()).lessonRequest(p,method,body)}
const cls=()=>st.ctx?.classes.find(c=>c.id===st.cid);
const schedule=c=>st.ctx?.schedule?.find(x=>x.class_name===c?.name);
const staffName=id=>st.ctx?.staff?.find(x=>x.id===id)?.name||'';
const mine=c=>Boolean(st.ctx?.schedule_access&&st.ctx?.self?.id&&schedule(c)?.teacher_id===st.ctx.self.id);
const matching=r=>key(r.book_title)===key(st.book)||(!r.book_title&&st.book==='General / event');
const current=()=>st.dayRows.find(r=>r.class_id===st.cid&&matching(r)&&r.status!=='imported');
const imported=()=>st.dayRows.filter(r=>r.class_id===st.cid&&matching(r)&&r.status==='imported');
const previous=(b=st.book)=>st.rows.find(r=>r.lesson_date<st.date&&r.status!=='planned'&&key(r.book_title)===key(b));
function choices(){const vals=[...(cls()?.books||[]).map(b=>b.title),...st.dayRows.filter(r=>r.class_id===st.cid).map(r=>r.book_title),...st.rows.map(r=>r.book_title),st.book,'General / event'];return vals.filter((v,i)=>v&&vals.findIndex(x=>key(x)===key(v))===i)}
function formFrom(r){return {id:r.id,updated_at:r.updated_at,teacher_label:r.teacher_label||'',classwork:P.withLegacy(r,'sb'),homework:P.withLegacy(r,'wb'),notes:r.notes||'',homework_flags:[...(r.homework_flags||[])]}}


const P=window.WillenaLessonPages;
if(!P)throw Error('Lesson page recognition module unavailable');
const rowRanges=(r,k)=>P.parse(P.withLegacy(r,k),k)[k];
const rowPages=(r,k)=>{const a=rowRanges(r,k);return a.length===1?a[0]:null};
const priorRows=()=>st.rows.filter(r=>r.lesson_date<st.date&&r.status!=='planned'&&matching(r));
const formPages=k=>P.parse(st.form?.[k==='sb'?'classwork':'homework'],k)[k];
function mappedWB(sb){
 if(!sb.length)return null;
 const title=key(st.book);
 if(/^buzz [1346]$/.test(title)&&sb.every(([a,z])=>a>=4&&z<=39))return {pages:P.merge(sb.map(([a,z])=>[a-2,z-2])),label:'Estimated from Buzz lesson history'};
 if(/^everybody up [256]$/.test(title)){
  const map=P.mapEverybodyUp(sb);if(!map)return null;
  const verified=/[56]$/.test(title)||(title==='everybody up 2'&&sb.every(([a,b])=>a>=16&&b<=25));
  return {pages:map.pages,label:(verified?'Everybody Up 3rd ed. teacher’s guide':'EU 3rd-edition pattern — Level 2 beyond Unit 2 not verified')+(map.omitted?' · Exam Trainer has no regular WB mapping':'')};
 }
 return null
}
function suggestWB(fallback=false){
 const map=mappedWB(formPages('sb'));
 if(map){st.form.homework=P.replaceKind(st.form.homework,'wb',map.pages);st.wbHint=map.label;return true}
 const last=priorRows().map(r=>rowRanges(r,'wb')).find(a=>a.length);
 if(fallback&&last&&last.at(-1)[1]<9998){const n=last.at(-1)[1];st.form.homework=P.replaceKind(st.form.homework,'wb',[[n+1,n+2]]);st.wbHint='Next workbook pages — correspondence unverified';return true}
 st.wbHint='No reliable matching pages — homework kept';return false
}
function suggestPages(){const prev=priorRows().map(r=>rowRanges(r,'sb')).find(a=>a.length);if(prev&&prev.at(-1)[1]<9998){const n=prev.at(-1)[1];st.form.classwork=P.replaceKind(st.form.classwork,'sb',[[n+1,n+2]])}suggestWB(true)}
function importedDraft(r){const f=formFrom(r);f.id=null;f.updated_at=null;return f}
function warnings(){
 const f=st.form;if(!f)return [];
 const hw=P.parse(f.homework,'wb'),sb=formPages('sb'),map=mappedWB(sb),out=[];
 const past=priorRows();
 for(const kind of ['wb','sb']){
  const duplicates=past.filter(r=>P.overlap(hw[kind],P.parse(P.withLegacy(r,'wb'),'wb')[kind]));
  if(duplicates.length){const latest=duplicates[0];out.push(kind.toUpperCase()+' homework overlaps an earlier assignment ('+latest.lesson_date+'). '+(latest.status==='imported'?'Check sheet entry.':'Check before repeating.'))}
 }
 if(hw.wb.length&&map?.pages.length&&P.pretty(hw.wb)!==P.pretty(map.pages))out.push('WB '+P.pretty(hw.wb)+' differs from '+(map.label.includes('teacher’s guide')?'guide pages ':'suggested pages ')+P.pretty(map.pages)+'. Check whether intentional.');
 if(sb.length&&hw.sb.some(a=>a[1]>sb.at(-1)[1]))out.push('SB homework includes pages beyond today’s classwork. Check whether intentional.');
 return out
}
function recognition(value,kind){const v=P.parse(value,kind),unit=P.unitText(value);return [v.sb.length?'SB '+P.pretty(v.sb):'',v.wb.length?'WB '+P.pretty(v.wb):'',unit].filter(Boolean).join(' · ')}
function refreshWarnings(){const box=root.querySelector('.ll-warnings');if(!box)return;const ws=warnings();box.replaceChildren();for(const msg of ws){const d=document.createElement('div');d.textContent=msg;box.append(d)}box.hidden=!ws.length;const hint=root.querySelector('.ll-wb-hint');if(hint)hint.textContent=st.wbHint||'';for(const [field,kind] of [['classwork','sb'],['homework','wb']]){const el=root.querySelector('[data-recognition="'+field+'"]');if(el){const value=recognition(st.form?.[field],kind);el.textContent=value?'Recognized: '+value:'';el.hidden=!value}}}

function reset(){const c=current(),s=schedule(cls()),source=imported().find(r=>r.classwork||r.homework||r.notes);st.wbHint='';st.wbEdited=false;st.form=c?formFrom(c):source?importedDraft(source):{id:null,teacher_label:((s?.one_off||st.ctx.rotation_confirmed)&&staffName(s?.teacher_id))||st.ctx.self.name||'',classwork:'',homework:'',notes:'',homework_flags:[]};if(!c){if(source){st.wbEdited=Boolean(st.form.homework.trim());if(!st.wbEdited)suggestWB(false);st.form.teacher_label=st.form.teacher_label||st.ctx.self.name||''}else if(!blockedDay(cls()))suggestPages()}else st.wbEdited=true;st.dirty=false;st.msg='';st.error=false}
function pickBook(preferred){const c=cls();const r=st.dayRows.find(r=>r.class_id===st.cid&&r.status!=='imported')||st.dayRows.find(r=>r.class_id===st.cid&&r.book_title);const b=preferred||r?.book_title||c?.books?.[0]?.title||'General / event';st.book=choices().find(x=>key(x)===key(b))||b;reset()}
function leave(){return !st.dirty||window.confirm('Discard unsaved lesson changes?')}
async function getHistory(cid,epoch,useCache=false){const cached=historyCache.get(cid);if(useCache&&cached&&Date.now()-cached.at<HISTORY_TTL)return cached.rows.slice();const rows=await rest({select:COLS,class_id:'eq.'+cid,order:'lesson_date.desc,id.desc',limit:'250'})||[];if(epoch===st.epoch)historyCache.set(cid,{at:Date.now(),rows:rows.slice()});return rows}
 async function history(cid,epoch){const data=await getHistory(cid,epoch);if(epoch!==st.epoch)return false;st.rows=data;st.more=st.rows.length===250;return true}
async function load(date=st.date,cid=st.cid,book=initialBook){initialBook='';if(st.saving||st.switching)return;historyCache.clear();const epoch=++st.epoch;st.date=date;st.busy=true;st.form=null;st.dirty=false;st.msg='';st.error=false;render();try{const h=await helper();const [ctx,rows]=await Promise.all([(await recordsModule()).teachingContext(date),rest({select:COLS,lesson_date:'eq.'+date,order:'class_id.asc,book_title.asc',limit:'500'})]);if(epoch!==st.epoch)return;if(!Array.isArray(ctx?.classes)||!ctx.self)throw Error('Invalid classroom context.');st.ctx=ctx;st.dayRows=rows||[];const own=ctx.classes.filter(mine);const live=st.follow&&date===today()?classAt(ctx,kstMinute()).slot?.c:null;const c=live||ctx.classes.find(x=>x.id===cid)||(st.onlyMine&&own[0])||ctx.classes.find(x=>x.name===document.getElementById('classSelect')?.value)||ctx.classes[0];if(!c){st.cid='';st.rows=[];return}if(st.cid!==c.id)st.book='';st.cid=c.id;st.line=c.line;if(st.onlyMine&&own.length&&!mine(c))st.onlyMine=false;st.rows=[];if(await history(c.id,epoch))pickBook(book)}catch(e){if(epoch===st.epoch){st.msg=e.message;st.error=true}}finally{if(epoch===st.epoch){st.busy=false;render()}}}
async function select(c,manual=false){
 if(st.saving||(st.busy&&!st.switching)||(!st.switching&&!leave()))return;
 if(manual)st.follow=false;
 if(c.id===st.cid&&!st.switching&&st.form){paintFollow();return}
 const epoch=++st.epoch;st.switching=true;st.busy=true;
 const panel=root.querySelector('.ll-panel');
 if(panel){panel.inert=true;panel.setAttribute('aria-busy','true');panel.style.opacity='.7';panel.style.cursor='wait'}
 paintFollow();
 let switched=false;
 try{
  const rows=await getHistory(c.id,epoch,true);
  if(epoch!==st.epoch)return;
  if(st.onlyMine&&!mine(c))st.onlyMine=false;
  st.cid=c.id;st.line=c.line;st.book='';st.rows=rows;st.more=rows.length===250;st.dirty=false;st.msg='';st.error=false;pickBook('');
  switched=true;
 }catch(e){if(epoch===st.epoch){st.msg=e.message;st.error=true}}
 finally{if(epoch===st.epoch){st.busy=false;st.switching=false;if(switched)renderSelection();else{unlockPanel(panel);const m=root.querySelector('.ll-message');if(m){m.textContent=st.msg;m.classList.add('error')}else if(st.msg)window.alert(st.msg)}}}
}
function work(r,hw=false){return [P.withLegacy(r,hw?'wb':'sb'),hw?(r.homework_flags||[]).join(' + '):''].filter(Boolean).join(' · ')||'—'}
const b=(label,act,val='',cls='',disabled=false)=>`<button type="button" class="ll-btn ${cls}" data-act="${act}" data-val="${esc(val)}"${disabled?' disabled':''}>${esc(label)}</button>`;
const tag=s=>`<span class="ll-status ${esc(s||'')}">${status(s)}</span>`;
const text=(k,v,label,rows)=>rows?`<textarea data-field="${k}" aria-label="${esc(label)}" placeholder="${esc(label)}" rows="${rows}">${esc(v)}</textarea>`:`<input data-field="${k}" aria-label="${esc(label)}" value="${esc(v)}" maxlength="120">`;
function reference(r,label,action=''){return `<div class="ll-reference"><small>${esc(r.lesson_date)} · ${esc(r.teacher_label||'Teacher not recorded')}</small><strong class="ll-reference-work">${esc(work(r))}</strong><small>HW: ${esc(work(r,true))}</small>${r.notes?`<p>${esc(r.notes)}</p>`:''}${action}</div>`}
function homeworkText(f=st.form){if(!f)return '';const raw=String(f.homework||'').trim();const flags=(f.homework_flags||[]).filter(x=>!raw.toLowerCase().includes(x.toLowerCase()));return [raw,...flags].filter(Boolean).join('\n')}
function hwFeedback(message){const el=root.querySelector('.ll-homework-feedback');if(el){el.textContent=message;el.hidden=!message}}
async function copyHomework(){
 const value=homeworkText();if(!value){hwFeedback('No homework entered.');return}
 try{if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');await navigator.clipboard.writeText(value);hwFeedback('Copied');return}catch{}
 const el=document.createElement('textarea');el.value=value;el.style.cssText='position:fixed;top:0;left:-10000px';document.body.appendChild(el);el.select();let ok=false;try{ok=document.execCommand('copy')}catch{}finally{el.remove()}
 if(ok)hwFeedback('Copied');else{hwFeedback('Copy unavailable — select the homework text to copy.');}
}
function showHomework(){
 const value=homeworkText();if(!value){hwFeedback('No homework entered.');return}
 const previousFocus=document.activeElement;
 const dialog=document.createElement('dialog');dialog.className='ll-homework-display';dialog.setAttribute('aria-label','Homework display');dialog.innerHTML='<div class="ll-hw-display-top"><span class="ll-hw-display-book"></span><button type="button" class="ll-hw-display-close" aria-label="Close homework display">Exit full screen</button></div><main class="ll-hw-display-main"><h1>Homework</h1><div class="ll-hw-display-content"></div></main>';
 dialog.querySelector('.ll-hw-display-book').textContent=st.book||'';const content=dialog.querySelector('.ll-hw-display-content');content.textContent=value;if(value.length>180)dialog.classList.add('ll-hw-long');
 dialog.querySelector('.ll-hw-display-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>{if(document.fullscreenElement===dialog)document.exitFullscreen?.().catch(()=>{});dialog.remove();previousFocus?.focus?.()},{once:true});
 document.body.appendChild(dialog);dialog.showModal();
 if(!document.fullscreenElement&&dialog.requestFullscreen){try{dialog.requestFullscreen().catch(()=>{})}catch{}}
}

function openOneOff(){
 if(!st.ctx?.schedule_edit||st.busy||st.saving)return;
 const previousFocus=document.activeElement,dlg=document.createElement('dialog');
 dlg.className='ll-one-off-dialog';dlg.setAttribute('aria-labelledby','llOneOffTitle');
 const isTest=c=>String(c?.name||'').trim().toLowerCase()==='test';
 const classes=st.ctx.classes.filter(c=>!isTest(c)||st.ctx.can_schedule_test_one_off===true),staff=st.ctx.staff||[];
 dlg.innerHTML=`<form><h2 id="llOneOffTitle">Add one-off class</h2><p>Add a single lesson to the schedule and the Lesson Log. The weekly timetable stays the same.</p>
 <div class="ll-one-off-fields">
 <label>Date (Korea time)<input type="date" name="date" min="2000-01-01" max="2100-01-01" value="${esc(st.date||today())}" required></label>
 <label>Class<select name="classId" required>${classes.map(c=>`<option value="${esc(c.id)}"${c.id===st.cid?' selected':''}>${esc(c.display_name||c.name)}</option>`).join('')}</select></label>
 <label>Start time<input type="time" name="time" required></label>
 <label>Minutes<input type="number" min="5" max="360" step="1" value="60" name="duration" required></label>
 <label class="wide">Teacher<select name="teacher" required>${staff.map(p=>`<option value="${esc(p.id)}"${p.id===st.ctx.self.id?' selected':''}>${esc(p.name)}</option>`).join('')}</select></label>
 <label class="wide">Title (optional)<input type="text" name="title" maxlength="120" placeholder="e.g. Special class or pilot lesson"></label>
 </div><p class="ll-one-off-status" role="status"></p>
 <div class="ll-one-off-actions"><button type="button" data-close>Cancel</button><button type="submit">Add to schedule</button></div></form>`;
 const form=dlg.querySelector('form'),submit=form.querySelector('[type=submit]'),close=form.querySelector('[data-close]'),feedback=form.querySelector('[role=status]');
 let pending=false, requestId=crypto.randomUUID();
 const teacherSelect=form.elements.namedItem('teacher'),classSelect=form.elements.namedItem('classId');
 const syncTeacher=()=>{
  const privateTest=isTest(classes.find(c=>c.id===classSelect.value));
  teacherSelect.disabled=privateTest;
  teacherSelect.title=privateTest?'Only your account can teach this Test one-off.':'';
  if(privateTest)teacherSelect.value=st.ctx.self.id;
 };
 classSelect.addEventListener('change',syncTeacher);
 syncTeacher();
 form.addEventListener('input',()=>{if(!pending)requestId=crypto.randomUUID()});
 close.onclick=()=>{if(!pending)dlg.close()};
 dlg.addEventListener('cancel',e=>{if(pending)e.preventDefault()});
 dlg.addEventListener('close',()=>{dlg.remove();if(previousFocus?.isConnected)previousFocus.focus()},{once:true});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(pending||!leave())return;
  const d=new FormData(form),date=String(d.get('date')),cid=String(d.get('classId'));
  pending=true;submit.disabled=true;close.disabled=true;feedback.textContent='Adding class…';
  try{
   const h=await helper();
   await h.staffPermissionRpc('willena_one_off_class_action_v1',{p_action:'add',p_slot:requestId,p_date:date,p_class_id:cid,p_time:String(d.get('time')),p_duration:Number(d.get('duration')),p_teacher_id:teacherSelect.value,p_title:String(d.get('title'))});
   dlg.close();st.follow=false;st.mode='daily';await load(date,cid);if(!st.error){st.msg='One-off class added to the schedule.';render()}
  }catch(err){feedback.textContent=err.message||'The class could not be added.'}
  finally{pending=false;submit.disabled=false;close.disabled=false}
 });
 document.body.appendChild(dlg);dlg.showModal();
}
async function cancelOneOff(){
 const slot=schedule(cls());if(!slot?.one_off||!st.ctx?.schedule_edit||st.saving||!window.confirm('Remove this one-off class from the schedule? Any saved lesson notes will stay.'))return;
 if(!leave())return;st.saving=true;render();
 try{const h=await helper();await h.staffPermissionRpc('willena_one_off_class_action_v1',{p_action:'cancel',p_slot:slot.id});st.saving=false;await load(st.date,st.cid,st.book);if(!st.error){st.msg='One-off class removed from the schedule.';render()}}
 catch(err){st.msg=err.message||'The class could not be removed.';st.error=true}
 finally{st.saving=false;render()}
}
function daily(c){if(blockedDay(c)){
 const entries=st.dayRows.filter(r=>r.class_id===c.id);
 return `<div class="ll-panel-head"><div><h2>${esc(c.display_name||c.name)}</h2><small>${esc(st.date)}</small></div></div><div class="ll-empty"><strong>${esc(dayLabel(c))}</strong><p>No regular lesson or textbook pages are required.</p>${vacationHomeworkDay(c)?`<div class="ll-section"><h3>Vacation homework</h3><p>Assign online practice without starting classwork.</p><div class="ll-chips">${choices().filter(x=>x!=='General / event').map(x=>b(x,'book',x,key(x)===key(st.book)?'active':'')).join('')}</div><div data-vacation-homework></div><p class="ll-message ${st.error?'error':''}" role="status">${esc(st.msg)}</p></div>`:''}${st.ctx?.schedule_access?'<a class="ll-btn ll-scheduler-link" data-open-scheduler href="/Teachers/?view=scheduler&amp;date='+encodeURIComponent(st.date)+'">View in Scheduler</a>':''}</div>${entries.length?'<details><summary>Existing lesson records</summary>'+entries.map(r=>reference(r,'')).join('')+'</details>':''}`;
 }const f=st.form,r=current(),p=previous(),sources=imported(),sch=schedule(c);return `<div class="ll-panel-head"><div><h2>${esc(c.display_name||c.name)}</h2><small>${esc(c.line)} Line${sch?' · '+esc(String(sch.start_time||'').slice(0,5)):''}</small>${sch?.one_off?`<small class="ll-one-off-badge">One-off class${sch.title?' · '+esc(sch.title):''}</small>`:''}</div>${sch?.one_off&&st.ctx.schedule_edit?b('Remove from schedule','cancel-one-off','','small',st.saving):''}${tag(r?.status||sources[0]?.status)}${b(st.saving?'Saving…':'Save completed lesson','save','completed','primary',st.saving||st.date>today())}</div><div class="ll-section ll-bookbar"><div class="ll-chips">${choices().map(x=>b(x,'book',x,key(x)===key(st.book)?'active':'')).join('')}${b('+ Other book','other','','')}</div></div><div class="ll-editor-grid"><aside class="ll-reference-col"><h3>Previous lesson</h3>${p?reference(p,'Last lesson',b('Use next pages','nextpages','','small')):'<small>No previous entry for this book.</small>'}${sources.length>1?`<details class="ll-source-details"><summary>${sources.length} original entries</summary>${sources.map(x=>reference(x,'',!r?b('Use as draft','copy',x.id,'small'):'')).join('')}</details>`:''}<div class="ll-resource-link"><a href="/Teachers/resources/?book=${esc(encodeURIComponent(st.book==='General / event'?'General':st.book))}" target="_blank" rel="noopener">Teacher resources ↗</a> <a href="/Teachers/resources/?book=${esc(encodeURIComponent(st.book==='General / event'?'General':st.book))}&amp;audio=1" target="_blank" rel="noopener" aria-label="Textbook audio" title="Textbook audio" style="display:inline-flex;align-items:center;justify-content:center;min-width:36px;min-height:36px;vertical-align:middle"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 14v-3a9 9 0 1 1 18 0v3"/><rect x="3" y="12" width="4.5" height="7.5" rx="1.8"/><rect x="16.5" y="12" width="4.5" height="7.5" rx="1.8"/></svg></a></div></aside><div class="ll-today-col"><div class="ll-today-heading"><h3>Today’s lesson</h3>${st.ctx?.schedule_access?'<a href="/Teachers/scheduler/?date='+encodeURIComponent(st.date)+'">Scheduler</a>':''}<label class="ll-teacher-inline"><span>Teacher</span>${text('teacher_label',f.teacher_label,'Teacher')}</label></div><div class="ll-work-pair" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:16px;align-items:start"><div class="ll-edit-section" style="min-width:0"><h3>Classwork</h3>${text('classwork',f.classwork,'SB 38–39, Unit 3, test, writing…',2)}<small class="ll-recognition" data-recognition="classwork" hidden></small></div><div class="ll-edit-section" style="min-width:0"><div class="ll-inline-heading" style="flex-wrap:wrap"><h3>Homework</h3><div class="ll-homework-actions">${b('Match WB to SB','matchwb','','small')}${b('Copy','copyhw','','small')}${b('Full screen','showhw','','small')}</div></div><small class="ll-homework-feedback" role="status" hidden></small><small class="ll-wb-hint">${esc(st.wbHint||'')}</small><div class="ll-chips ll-extra-actions">${b('+ SB homework','extra','SB ','small')}${b('+ Writing','extra','Writing: ','small')}</div>${text('homework',f.homework,'WB 30 and 50, SB pages, writing, QR…',2)}<small class="ll-recognition" data-recognition="homework" hidden></small><div class="ll-chips ll-home-flags">${FLAGS.map(x=>b(x,'flag',x,f.homework_flags.includes(x)?'active':'')).join('')}</div><div class="ll-warnings" role="status" aria-live="polite" hidden></div></div></div><div class="ll-edit-section"><h3>Handover</h3>${text('notes',f.notes,'Notes for the next teacher…',1)}</div></div></div><footer class="ll-footer"><span class="ll-message ${st.error?'error':''}" role="status">${esc(st.msg||(st.dirty?'Unsaved changes':''))}</span>${b('Reset','reset','','',st.saving)}${b('Save plan','save','planned','',st.saving)}${b(st.saving?'Saving…':'Save completed lesson','save','completed','primary',st.saving||st.date>today())}</footer>`}
function historyView(c){return `<div class="ll-panel-head"><h2>${esc(c.display_name||c.name)}</h2><small>Lesson history</small></div><div class="ll-table-wrap"><table><thead><tr>${['Date','Teacher / book','Classwork','Homework','Notes',''].map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${st.rows.map(r=>`<tr><td>${esc(r.lesson_date)}<br>${tag(r.status)}</td><td><strong>${esc(r.teacher_label||'—')}</strong><br><small>${esc(r.book_title||'General / event')}</small></td><td>${esc(work(r))}</td><td>${esc(work(r,true))}</td><td>${esc(r.notes||'—')}</td><td>${b('Open','openrow',r.id,'small')}</td></tr>`).join('')||'<tr><td colspan="6">No lessons recorded.</td></tr>'}</tbody></table></div>${st.more?b('Load older lessons','more','',''):''}`}
function progress(c){return `<div class="ll-panel-head"><h2>${esc(c.display_name||c.name)}</h2><small>Book progress</small></div><div class="ll-progress">${choices().filter(x=>x!=='General / event').map(x=>{const r=st.rows.find(r=>r.lesson_date<=st.date&&r.status!=='planned'&&key(r.book_title)===key(x));return `<article><h3>${esc(x)}</h3>${r?`${tag(r.status)}<strong class="ll-big">${esc(rowRanges(r,'sb').length?'SB '+P.pretty(rowRanges(r,'sb')):work(r))}</strong><small>${esc(r.lesson_date)} · ${esc(r.teacher_label||'—')}</small><p>Homework: ${esc(work(r,true))}</p>`:'<p>No recorded coverage yet.</p>'}${b('Record lesson','record',x,'small')}</article>`}).join('')}</div>`}
function liveInfo(){const minute=kstMinute(),ctx=st.ctx;let label='';let state='';const {kind,slot}=classAt(ctx,minute);if(st.date!==today())label='Viewing '+st.date;else if(!ctx?.schedule_access)label='Schedule unavailable';else if(kind==='overlap')label='Overlapping classes — check schedule';else if(slot){label=(kind==='current'?'Teaching now: ':'Next: ')+(slot.title||slot.c.display_name||slot.c.name)+' · '+timeLabel(slot.start)+'–'+timeLabel(slot.end);state=kind;if(!ctx.rotation_confirmed&&!slot.oneOff)label+=' (provisional rotation)'}else label=kind==='finished'?'Teaching finished for today':ctx.day?.suspend_all?'No regular classes today':'No teaching assignment found';return {clock:timeLabel(minute),label,state,slot}}
function paintLive(){const info=liveInfo(),clock=root.querySelector('.ll-live-clock'),label=root.querySelector('.ll-live-label');if(clock)clock.textContent=info.clock;if(label){label.textContent=info.label;label.dataset.state=info.state}root.querySelectorAll('[data-act="class"]').forEach(el=>{const isCurrent=st.date===today()&&info.state==='current'&&info.slot?.c.id===el.dataset.val;el.classList.toggle('ll-teaching-now',isCurrent)})}
function tickLive(){if(document.hidden||!root.closest('.view')?.classList.contains('active')||!st.ctx)return;paintLive();if(!st.follow||st.mode!=='daily'||st.busy||st.saving||st.dirty||document.querySelector('dialog[open]')||root.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable="true"]'))return;if(st.date!==today()){st.onlyMine=true;void load(today(),null);return}const {slot}=classAt(st.ctx,kstMinute());if(slot&&slot.c.id!==st.cid){st.onlyMine=true;void select(slot.c)}}
function followNow(){if(!leave())return;st.follow=true;st.onlyMine=true;st.mode='daily';void load(today(),null)}
function renderMarkup(){const c=cls(),ctx=st.ctx;const own=ctx?.classes.filter(mine)||[];const lines=ctx?[...new Set(ctx.classes.map(c=>c.line))]:[];const list=ctx?.classes.filter(c=>c.line===st.line&&(!st.onlyMine||!own.length||mine(c)||blockedDay(c)))||[];const loading=st.busy&&!st.form;return `<div class="ll-top"><div class="ll-date">${b('‹','day','-1','',st.saving)}<input type="date" data-date aria-label="Lesson date" value="${esc(st.date)}" min="2000-01-01" max="2100-01-01"${st.saving?' disabled':''}>${b('›','day','1','',st.saving)}${b('Today','today','','',st.saving)}<div class="ll-live"><strong class="ll-live-clock"></strong><span class="ll-live-label"></span></div>${b(st.follow?'Following now':'Follow now','follow','',st.follow?'active':'',st.busy||st.saving)}</div><div class="ll-tabs">${[['daily','Daily log'],['history','History'],['progress','Book progress']].map(([m,l])=>b(l,'tab',m,st.mode===m?'active':'',st.saving)).join('')}${ctx?.schedule_edit?b('+ One-off class','add-one-off','','ll-add-one-off',st.busy||st.saving):''}${b('Refresh','refresh','','refresh',st.saving)}</div></div>${ctx?`<div class="ll-linebar">${lines.map(l=>b(l+' Line','line',l,st.line===l?'active':'',st.busy||st.saving)).join('')}${own.length?b(st.onlyMine?'My classes':'All classes','mine','',st.onlyMine?'active':'',st.busy||st.saving):''}</div>${ctx.day?.title?`<p class="ll-day-note">${esc(ctx.day.title)}</p>`:''}<div class="ll-grid"><nav class="ll-classes" aria-label="Classes in selected line">${list.map(x=>{const rs=st.dayRows.filter(r=>r.class_id===x.id);const s=rs.some(r=>r.status==='completed')?'completed':rs.some(r=>r.status==='planned')?'planned':rs.length?'imported':'';const sch=schedule(x);return `<button type="button" class="ll-class ${st.cid===x.id?'active':''}" data-act="class" data-val="${esc(x.id)}" aria-pressed="${st.cid===x.id}"${st.busy||st.saving?' disabled':''}><span><strong>${esc(x.display_name||x.name)}</strong>${sch?`<small>${esc(String(sch.start_time||'').slice(0,5))}${ctx.rotation_confirmed||sch.one_off?' · '+esc(staffName(sch.teacher_id)):''}${sch.one_off?' · One-off':''}</small>`:''}</span>${blockedDay(x)?'<small class="ll-day-note">'+esc(dayLabel(x))+'</small>':'<i class="ll-dot '+s+'" title="'+status(s)+'"></i>'}</button>`}).join('')}<div class="ll-legend"><span><i class="ll-dot completed"></i> Done</span><span><i class="ll-dot planned"></i> Plan</span><span><i class="ll-dot imported"></i> Sheet</span></div></nav><div class="ll-panel">${loading?'<div class="ll-empty">Loading lessons…</div>':!st.form||!c?`<div class="ll-empty">${esc(st.msg||'No classes available.')}${st.error?b('Retry','refresh'):''}</div>`:st.mode==='daily'?daily(c):st.mode==='history'?historyView(c):progress(c)}</div></div>`:`<div class="ll-empty">${esc(st.msg||'Loading lesson log…')}${st.error?b('Retry','refresh'):''}</div>`}`;
 }
 function finishRender(){refreshWarnings();paintLive();if(st.saving)root.querySelectorAll('input,textarea,button').forEach(x=>x.disabled=true)}
 function render(){if(st.autoSaving)return;root.innerHTML=renderMarkup();finishRender()}
 function paintFollow(){const el=root.querySelector('[data-act="follow"]');if(el){el.textContent=st.follow?'Following now':'Follow now';el.classList.toggle('active',st.follow)}}
 function unlockPanel(panel){if(!panel)return;panel.inert=false;panel.removeAttribute('aria-busy');panel.style.removeProperty('opacity');panel.style.removeProperty('cursor')}
 function syncTabBar(current,next){
  if(!current||!next)return;
  const before=[...current.children],after=[...next.children];
  const identity=el=>el.dataset.act?el.dataset.act+':'+el.dataset.val:el.className;
  if(before.length!==after.length||before.some((el,i)=>identity(el)!==identity(after[i]))){current.replaceChildren(...after);return}
  before.forEach((el,i)=>{const target=after[i];for(const attr of [...el.attributes])if(!target.hasAttribute(attr.name))el.removeAttribute(attr.name);for(const attr of [...target.attributes])if(el.getAttribute(attr.name)!==attr.value)el.setAttribute(attr.name,attr.value);if(el.innerHTML!==target.innerHTML)el.innerHTML=target.innerHTML});
 }
 function renderSelection(){
  const panel=root.querySelector('.ll-panel'),nav=root.querySelector('.ll-classes'),linebar=root.querySelector('.ll-linebar');
  if(!panel||!nav||!linebar){render();return}
  const scroll=[];for(let el=root;el;el=el.parentElement)if(el.scrollTop||el.scrollLeft)scroll.push([el,el.scrollTop,el.scrollLeft]);
  const x=window.scrollX,y=window.scrollY,navLeft=nav.scrollLeft;
  const template=document.createElement('template');template.innerHTML=renderMarkup();
  const next=template.content,nextPanel=next.querySelector('.ll-panel');
  if(!nextPanel){render();return}
  syncTabBar(linebar,next.querySelector('.ll-linebar'));syncTabBar(nav,next.querySelector('.ll-classes'));
  panel.replaceChildren(...nextPanel.childNodes);unlockPanel(panel);
  paintFollow();finishRender();nav.scrollLeft=navLeft;
  for(const [el,top,left] of scroll){if(el.scrollTop!==top)el.scrollTop=top;if(el.scrollLeft!==left)el.scrollLeft=left}
  if(window.scrollX!==x||window.scrollY!==y)window.scrollTo({left:x,top:y,behavior:'instant'});
 }
let draftTimer=null,draftSave=null,editRevision=0;
function saveMessage(){const m=root.querySelector('.ll-message');if(m){m.textContent=st.msg||(st.dirty?'Unsaved changes':'');m.classList.toggle('error',st.error)}}
function meaningful(f){return !!(f&&(f.classwork.trim()||f.homework.trim()||f.notes.trim()||f.homework_flags.length))}
function queueDraft(){
 clearTimeout(draftTimer);const f=st.form;
 draftTimer=setTimeout(()=>{if(st.form!==f||!st.dirty||!meaningful(f)||!f.teacher_label.trim()||st.mode!=='daily'||st.busy||st.switching||st.saving)return;void autosaveDraft()},1800);
}
function dirty(){editRevision++;st.dirty=true;st.error=false;st.msg='Unsaved changes';saveMessage();queueDraft()}
function autosaveDraft(){
 if(draftSave)return draftSave;
 if(!st.form||!st.dirty||!meaningful(st.form)||!st.form.teacher_label.trim()||st.busy||st.switching||st.saving)return Promise.resolve(false);
 const status=current()?.status==='completed'?'completed':'planned';
 draftSave=save(status,{background:true}).finally(()=>{draftSave=null;if(st.dirty&&!st.error&&meaningful(st.form))queueDraft()});
 return draftSave;
}
root.addEventListener('input',e=>{const k=e.target.dataset.field;if(k&&st.form&&(!st.saving||st.autoSaving)){st.form[k]=e.target.value;if(k==='homework'){st.wbEdited=true;st.wbHint=''}dirty();refreshWarnings()}});
root.addEventListener('change',e=>{if(e.target.dataset.field==='classwork'&&!st.wbEdited&&st.form){if(suggestWB(false)){const h=root.querySelector('[data-field="homework"]');if(h)h.value=st.form.homework;dirty();}refreshWarnings()}if(e.target.hasAttribute('data-date')){if(st.switching||st.saving){e.target.value=st.date;return}const v=e.target.value;if(v&&leave()){st.follow=false;load(v)}else render()}});
root.addEventListener('click',async e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled||st.saving)return;const a=el.dataset.act,v=el.dataset.val;if(st.switching&&!['line','class'].includes(a))return;switch(a){
case 'day':if(leave()){st.follow=false;load(shift(st.date,Number(v)))}return;
case 'today':followNow();return;
case 'follow':if(st.follow){st.follow=false;render()}else followNow();return;
case 'add-one-off':openOneOff();return;
case 'cancel-one-off':await cancelOneOff();return;
case 'refresh':if(leave())load(st.date,st.cid,st.book);return;
case 'tab':st.mode=v;if(v!=='daily')st.follow=false;render();return;
case 'line':{if(v===st.line&&!st.switching)return;const cs=st.ctx.classes.filter(c=>c.line===v);const c=(st.onlyMine&&cs.find(mine))||cs[0];if(c)select(c,true);return}
case 'class':{if(v===st.cid&&!st.switching)return;const c=st.ctx.classes.find(x=>x.id===v);if(c)select(c,true);return}
case 'mine':if(!leave())return;st.follow=false;st.dirty=false;st.onlyMine=!st.onlyMine;if(st.onlyMine&&!mine(cls())){const c=st.ctx.classes.find(mine);if(c)select(c);else render()}else render();return;
case 'book':case 'record':if(leave()){st.book=v;st.mode='daily';reset();render()}return;
case 'other':if(leave()){const v=prompt('Book title');if(v?.trim()){st.book=v.trim().slice(0,200);reset();render()}}return;
case 'flag':st.form.homework_flags=st.form.homework_flags.includes(v)?st.form.homework_flags.filter(x=>x!==v):[...st.form.homework_flags,v];dirty();render();return;
case 'reset':if(leave()){reset();render()}return;
case 'copy':{const r=st.dayRows.find(x=>x.id===v&&x.status==='imported');if(r&&leave()){st.form=importedDraft(r);st.wbEdited=Boolean(st.form.homework.trim());st.wbHint='';dirty();st.msg='Copied from original sheet. Check before saving.';render()}return}
case 'nextpages':st.wbEdited=false;suggestPages();dirty();render();return;
case 'matchwb':{if(suggestWB(false)){st.wbEdited=false;dirty()}render();return}
case 'extra':{const el=root.querySelector('[data-field="homework"]');if(!el)return;st.form.homework+=(st.form.homework.trim()?'\n':'')+v;st.wbEdited=true;st.wbHint='';el.value=st.form.homework;dirty();refreshWarnings();el.focus();el.setSelectionRange(el.value.length,el.value.length);return}
case 'openrow':{const r=st.rows.find(x=>x.id===v);if(r&&leave()){st.follow=false;st.mode='daily';load(r.lesson_date,r.class_id,r.book_title||'General / event')}return}
case 'more':if(st.busy)return;st.busy=true;try{const cid=st.cid;const rows=await rest({select:COLS,class_id:'eq.'+cid,order:'lesson_date.desc,id.desc',limit:'250',offset:String(st.rows.length)});if(cid===st.cid){st.rows.push(...rows);st.more=rows.length===250}}catch(err){st.msg=err.message;st.error=true}finally{st.busy=false;render()}return;
case 'copyhw':await copyHomework();return;
case 'showhw':showHomework();return;
case 'save':await save(v);return;
}});
async function save(status,{background=false}={}){
 if(st.busy||st.saving||st.switching||!st.form||blockedDay(cls()))return false;
 clearTimeout(draftTimer);
 const f=st.form,rev=editRevision,cid=st.cid,date=st.date,book=st.book;
 let saving=false;
 try{
  if(status==='completed'&&date>today())throw Error('Future lessons can only be saved as plans.');
  const fields={teacher_label:f.teacher_label.trim(),classwork:f.classwork,homework:f.homework,notes:f.notes,homework_flags:[...f.homework_flags],status};
  for(const k of ['sb','wb']){const ranges=formPages(k),one=ranges.length===1?ranges[0]:null;fields[k+'_start']=one?.[0]??null;fields[k+'_end']=one?.[1]??null}
  if(fields.classwork.length>2000||fields.homework.length>2000||fields.notes.length>4000)throw Error('Lesson text is too long.');
  if(!fields.teacher_label)throw Error('Enter teacher name.');
  if(!meaningful(f))throw Error('Enter classwork, homework or handover notes.');
  st.saving=true;st.autoSaving=background;saving=true;st.error=false;st.msg=background?'Autosaving…':'Saving…';
  if(background)saveMessage();else render();
  const r=await (await recordsModule()).saveLessonRecord({id:f.id,updated_at:f.updated_at,class_id:cid,lesson_date:date,book_title:book,fields});
  historyCache.delete(cid);
  if(st.form!==f||st.cid!==cid||st.date!==date||st.book!==book)throw Error('Lesson changed while saving. Refresh the original entry.');
  st.dayRows=[...st.dayRows.filter(x=>x.id!==r.id),r];st.rows=[r,...st.rows.filter(x=>x.id!==r.id)].sort((a,b)=>b.lesson_date.localeCompare(a.lesson_date));
  if(background){
   // Keep the editor and any input typed during the request intact.
   f.id=r.id;f.updated_at=r.updated_at;st.dirty=editRevision!==rev;
   st.msg=st.dirty?'Unsaved changes':'Autosaved';
   const dot=root.querySelector('[data-act="class"][aria-pressed="true"] .ll-dot');
   if(dot){dot.className='ll-dot '+r.status;dot.title=r.status==='completed'?'Done':'Plan'}
  }else{st.form=formFrom(r);st.wbEdited=true;st.dirty=false;st.msg=status==='completed'?'Lesson saved.':'Plan saved.'}
  return true;
 }catch(e){st.msg=(background?'Autosave failed: ':'')+e.message;st.error=true;st.dirty=true;return false}
 finally{if(saving){st.saving=false;st.autoSaving=false}if(background)saveMessage();else render()}
}
async function ensureSavedLessonForClasswork(expected,summary){
 if(blockedDay(cls()))throw Error('No regular classwork is scheduled today.');
 if(draftSave)await draftSave;
 const live=onlineContext();
 if(!live||!expected||['classId','book','date'].some(k=>live[k]!==expected[k]))throw Error('Lesson changed. Reopen Classwork from the original class and date.');
 if(!st.form.id&&!st.form.classwork.trim()){
  st.form.classwork=String(summary||'Online classwork').trim().slice(0,2000);dirty();
  const input=root.querySelector('[data-field="classwork"]');if(input)input.value=st.form.classwork;
 }
 if(st.dirty||!st.form.id){
  if(!st.form.teacher_label.trim()){st.form.teacher_label=st.ctx?.self?.name||'';const input=root.querySelector('[data-field="teacher_label"]');if(input)input.value=st.form.teacher_label}
  if(!await save(current()?.status==='completed'?'completed':'planned',{background:true}))throw Error('Unable to save the original lesson: '+(st.msg||'Try again.'));
 }
 const saved=onlineContext();if(!saved?.lessonId||saved.dirty)throw Error('Lesson was not saved. Check the Lesson Log and retry.');
 return saved;
}
// On a special day, create a homework-only plan, never a completed lesson.
async function prepareVacationHomework(expected){
 if(!vacationHomeworkDay(cls())||!expected||st.date!==expected.date||st.cid!==expected.classId||st.book!==expected.book||st.busy||st.saving||st.switching)throw Error('Reopen Vacation homework for the selected class.');
 if(current()?.id)return onlineContext();
 const cid=st.cid,date=st.date,book=st.book;
 st.saving=true;st.msg='Preparing vacation homework…';st.error=false;render();
 try{
  const r=await (await recordsModule()).saveLessonRecord({class_id:cid,lesson_date:date,book_title:book,fields:{teacher_label:st.ctx.self.name,homework:'Vacation homework plan',classwork:'',notes:'',homework_flags:[],status:'planned',sb_start:null,sb_end:null,wb_start:null,wb_end:null}});
  historyCache.delete(cid);st.dayRows=[...st.dayRows.filter(x=>x.id!==r.id),r];st.rows=[r,...st.rows.filter(x=>x.id!==r.id)].sort((a,b)=>b.lesson_date.localeCompare(a.lesson_date));
  st.form=formFrom(r);st.dirty=false;st.msg='';
 }catch(e){st.msg=e.message;st.error=true;throw e}
 finally{st.saving=false;render()}
 return onlineContext();
}
function onlineContext(){
 return st.form&&!st.busy&&(!st.saving||st.autoSaving)&&st.mode==='daily'?{classId:st.cid,className:cls()?.name||'',book:st.book,date:st.date,lessonId:st.form.id||'',vacationHomework:vacationHomeworkDay(cls()),classBooks:choices().filter(x=>x!=='General / event'),dirty:st.dirty,classwork:st.form.classwork||'',sbRanges:formPages('sb'),homeworkSbRanges:P.parse(st.form.homework||'').sb,wbRanges:formPages('wb')}:null;
}
async function linkOnlineHomework(expected,line,packageId){
 const context=onlineContext();
 if(!context||!expected.lessonId||['classId','book','date','lessonId'].some(k=>context[k]!==expected[k]))throw Error('Open the original saved lesson and try again.');
 if(st.dirty)throw Error('Save your Lesson Log edits first, then retry the link.');
 if(!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(packageId||''))throw Error('Could not identify the published homework.');
 const summary=String(line||'').trim();
 if(!summary.startsWith('Online homework (')||summary.length>1200||/[\r\n]/.test(summary))throw Error('Invalid online homework summary.');
 const currentForm=st.form;
 const has=(value)=>String(value||'').split(/\r?\n/).some(row=>row.trim()===summary);
 const select={id:'eq.'+expected.lessonId,class_id:'eq.'+expected.classId,lesson_date:'eq.'+expected.date,select:COLS};
 const verify=async()=>{const rows=await rest(select);if(!Array.isArray(rows)||rows.length!==1||key(rows[0].book_title)!==key(expected.book))throw Error('Could not verify the original lesson.');return rows[0]};
 st.saving=true;let changed=false;
 try{
  const before=await verify();
  const ids=Array.isArray(before.online_homework_package_ids)?before.online_homework_package_ids:[];
  if(!has(before.homework)||!ids.includes(packageId)){
   const h=await helper();
   const linked=await h.staffPermissionRpc('link_pilot_homework_lesson_v1',{p_lesson:expected.lessonId,p_package:packageId,p_expected_updated_at:before.updated_at,p_summary:summary});
   if(linked!==expected.lessonId)throw Error('Could not verify the Lesson Log link.');
   changed=true;
  }
  const saved=await verify();
  if(!has(saved.homework)||!saved.online_homework_package_ids?.includes(packageId))throw Error('The summary was not verified in the saved lesson.');
  if(changed)(await recordsModule()).notifyLessonChange();
  historyCache.delete(expected.classId);
  st.dayRows=[...st.dayRows.filter(x=>x.id!==saved.id),saved];
  st.rows=[saved,...st.rows.filter(x=>x.id!==saved.id)].sort((a,b)=>b.lesson_date.localeCompare(a.lesson_date));
  if(st.form===currentForm){st.form=formFrom(saved);st.wbEdited=true;st.msg='Online homework linked to the saved lesson.';st.error=false}
  return {lessonId:saved.id};
 }finally{st.saving=false;render()}
}
window.WillenaLessonLog={onlineContext,linkOnlineHomework,ensureSavedLessonForClasswork,prepareVacationHomework,open(){if(!st.busy&&!st.saving&&!st.dirty)load(st.date,st.cid,initialBook||st.book);else if(!st.busy){render();tickLive()}}};
void recordsModule().then(m=>m.onLessonChange(()=>{
 if(!st.busy&&!st.saving&&!st.dirty&&root.closest('.view')?.classList.contains('active'))void load(st.date,st.cid,st.book);
}));
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!st.busy&&!st.saving&&!st.dirty&&root.closest('.view')?.classList.contains('active')&&!document.querySelector('dialog[open]'))void load(st.date,st.cid,st.book);
});
setInterval(tickLive,15000);
let checkingSharedRecords=false;
const revision=rows=>JSON.stringify((rows||[]).map(r=>[r.id,r.updated_at]).sort((a,b)=>a[0].localeCompare(b[0])));
const scheduleRevision=ctx=>JSON.stringify([ctx?.class_days,ctx?.day,ctx?.schedule]);
function canRefreshSharedRecords(){
 return !document.hidden&&root.closest('.view')?.classList.contains('active')&&st.ctx&&
  !st.busy&&!st.saving&&!st.switching&&!st.dirty&&!document.querySelector('dialog[open]')&&
  !(root.contains(document.activeElement)&&document.activeElement.matches('input,textarea,select,[contenteditable="true"]'));
}
setInterval(async()=>{
 if(checkingSharedRecords||!canRefreshSharedRecords())return;
 checkingSharedRecords=true;
 const date=st.date,epoch=st.epoch;
 try{
  const [ctx,rows]=await Promise.all([(await recordsModule()).teachingContext(date),
   rest({select:COLS,lesson_date:'eq.'+date,order:'class_id.asc,book_title.asc',limit:'500'})]);
  if(epoch===st.epoch&&date===st.date&&canRefreshSharedRecords()&&
    (revision(rows)!==revision(st.dayRows)||scheduleRevision(ctx)!==scheduleRevision(st.ctx)))
   await load(date,st.cid,st.book);
 }catch{ /* Retain the current editor if a background refresh fails. */ }
 finally{checkingSharedRecords=false}
},60000);
document.addEventListener('visibilitychange',tickLive);
window.addEventListener('beforeunload',e=>{if(st.dirty){e.preventDefault();e.returnValue=''}});
if(root.closest('.view')?.classList.contains('active'))window.WillenaLessonLog.open();
})();
