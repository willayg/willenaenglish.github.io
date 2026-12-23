import {bookKey,koreaToday,lessonRows,saveLessonRecord,teachingContext} from './lesson-records.js';
import '../dashboard-v2/lesson-log-pages.js';

const escapeHtml=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const flags=['QR listening','Genius apps','Diary','Word test','Finish / correct'];
export const blockedTeachingDay=state=>['event','holiday','closed','cancelled'].includes(state?.kind);
export function teachingDayLabel(state){
 if(!state)return '';
 const kind={event:'Scheduled event',holiday:'Holiday',closed:'Academy closed',cancelled:'Class cancelled',unscheduled:'No scheduled lesson'}[state.kind];
 return kind?[kind,state.title].filter(Boolean).join(' · '):'';
}
function addStyles(){
 if(document.getElementById('willena-teaching-editor-style'))return;
 const style=document.createElement('style');style.id='willena-teaching-editor-style';
 style.textContent=`
 .willena-teaching-editor{position:fixed;inset:0 0 0 auto;margin:0;width:min(480px,100vw);height:100dvh;max-height:100dvh;max-width:100vw;border:0;border-left:1px solid #d7e3e5;background:white;color:#263b43;padding:0;box-shadow:-6px 0 24px #183a4826;font:14px system-ui;z-index:10000}
 .willena-teaching-editor::backdrop{background:#20343b35}
 .willena-teaching-editor form{display:flex;flex-direction:column;gap:12px;height:100%;padding:18px;overflow:auto}
 .willena-teaching-editor h2,.willena-teaching-editor p{margin:0}
 .willena-teaching-editor label{display:grid;gap:5px;font-weight:600}
 .willena-teaching-editor input:not([type=checkbox]),.willena-teaching-editor select,.willena-teaching-editor textarea{width:100%;padding:9px;border:1px solid #cbdadd;border-radius:7px;font:inherit;background:white;color:inherit}
 .willena-teaching-editor textarea{resize:vertical}
 .willena-teaching-editor button,.willena-teaching-editor a{font:inherit;color:#246d76}
 .willena-teaching-editor button{background:#edf8f8;border:1px solid #a8cdd0;border-radius:7px;padding:8px 12px;cursor:pointer}
 .willena-teaching-editor .te-actions,.willena-teaching-editor .te-flags{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
 .willena-teaching-editor .te-flags label{display:flex;align-items:center;font-weight:400}
 .willena-teaching-editor .te-status{color:#536d75;min-height:1.3em}
 .willena-teaching-editor .te-error{color:#a12b2b}
 .willena-teaching-editor .te-footer{margin-top:auto;display:flex;gap:8px;flex-wrap:wrap}
 `;document.head.append(style);
}

// Both interfaces save to willena_lesson_log_v1, using its RLS and revision check.
export async function openLessonRecordEditor({date,classId,book='',onSaved=()=>{},onRoster=null}){
 addStyles();
 const dialog=document.createElement('dialog');dialog.className='willena-teaching-editor';
 dialog.innerHTML='<form><h2>Teaching record</h2><p role="status">Loading…</p><button type="button" data-close>Close</button></form>';
 document.body.append(dialog);dialog.showModal();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 const form=dialog.querySelector('form');
 form.querySelector('[data-close]').onclick=()=>dialog.close();
 const message=(text,error=false)=>{const el=form.querySelector('.te-status')||form.querySelector('[role=status]');if(el){el.textContent=text;el.classList.toggle('te-error',error)}};
 try{
  const [ctx,rows]=await Promise.all([teachingContext(date),lessonRows(date)]);
  if(!dialog.isConnected)return;
  const cls=ctx.classes.find(c=>c.id===classId);
  if(!cls)throw Error('Class unavailable.');
  const state=ctx.class_days?.[classId];
  if(blockedTeachingDay(state)){
   form.innerHTML='<h2>'+escapeHtml(cls.display_name||cls.name)+'</h2><p>'+escapeHtml(date)+'</p><p>'+escapeHtml(teachingDayLabel(state))+'</p><p>No textbook pages or homework are required.</p><button type="button" data-close>Close</button>';
   form.querySelector('[data-close]').onclick=()=>dialog.close();return;
  }
  const classRows=rows.filter(r=>r.class_id===classId);
  const books=[...new Set([...(cls.books||[]).map(b=>b.title),...classRows.map(r=>r.book_title),book,'General / event'].filter(Boolean))];
  let chosen=book||classRows.find(r=>r.status!=='imported')?.book_title||books[0],record=null,dirty=false;
  if(!books.some(b=>bookKey(b)===bookKey(chosen)))books.push(chosen);
  chosen=books.find(b=>bookKey(b)===bookKey(chosen))||chosen;
  form.innerHTML='<h2>'+escapeHtml(cls.display_name||cls.name)+'</h2><p>'+escapeHtml(date)+(state?.kind==='unscheduled'?' · No scheduled lesson':'')+'</p>'+
   '<label>Book<select name="book">'+books.map(b=>'<option>'+escapeHtml(b)+'</option>').join('')+'</select></label><button type="button" data-book>Other book</button>'+
   '<label>Teacher<input name="teacher" maxlength="120" required></label>'+
   '<label>Classwork / textbook pages<textarea name="classwork" maxlength="2000" rows="3"></textarea></label>'+
   '<label>Homework<textarea name="homework" maxlength="2000" rows="3"></textarea></label>'+
   '<div class="te-flags">'+flags.map(f=>'<label><input type="checkbox" name="flag" value="'+escapeHtml(f)+'">'+escapeHtml(f)+'</label>').join('')+'</div>'+
   '<label>Lesson notes<textarea name="notes" maxlength="4000" rows="3"></textarea></label>'+
   '<p class="te-status" role="status"></p><a data-log>Open Lesson Log for online homework</a>'+
   '<div class="te-footer"><button type="submit" value="planned">Save plan</button><button type="submit" value="completed">Save completed lesson</button><button type="button" data-close>Close</button></div>';
  const field=name=>form.elements.namedItem(name);
  const slot=ctx.schedule?.find(s=>s.class_name===cls.name);
  const assignedTeacher=(slot?.one_off||ctx.rotation_confirmed)&&ctx.staff?.find(p=>p.id===slot?.teacher_id)?.name;
  field('book').value=chosen;
  const find=()=>classRows.find(r=>r.status!=='imported'&&bookKey(r.book_title)===bookKey(chosen));
  function populate(){
   record=find();
   const imported=classRows.find(r=>r.status==='imported'&&bookKey(r.book_title)===bookKey(chosen));
   const source=record||imported||{};
   const pages=window.WillenaLessonPages;
   field('teacher').value=source.teacher_label||assignedTeacher||ctx.self?.name||'';
   field('classwork').value=pages.withLegacy(source,'sb');
   field('homework').value=pages.withLegacy(source,'wb');
   field('notes').value=source.notes||'';
   form.querySelectorAll('[name=flag]').forEach(x=>x.checked=(source.homework_flags||[]).includes(x.value));
   const link=form.querySelector('[data-log]');
   link.href='/Teachers/?'+new URLSearchParams({view:'lesson-log',lessonDate:date,classId,book:chosen});
   link.target='_blank';link.rel='noopener';
   message(record?(record.status==='completed'?'Completed lesson':'Planned lesson'):imported?'Original sheet entry loaded as a draft.':'New lesson plan');
   form.querySelector('[value=planned]').disabled=record?.status==='completed';
   form.querySelector('[value=completed]').disabled=date>koreaToday();
   dirty=false;
  }
  populate();
  form.querySelector('[data-close]').onclick=()=>{if(!dirty||confirm('Discard unsaved lesson changes?'))dialog.close()};
  dialog.addEventListener('cancel',e=>{if(dirty&&!confirm('Discard unsaved lesson changes?'))e.preventDefault()});
  form.addEventListener('input',()=>{dirty=true});
  field('book').onchange=()=>{
   if(dirty&&!confirm('Discard unsaved lesson changes?')){field('book').value=chosen;return}
   chosen=field('book').value;populate();
  };
  form.querySelector('[data-book]').onclick=()=>{
   const title=prompt('Book title')?.trim().slice(0,200);if(!title)return;
   if(dirty&&!confirm('Discard unsaved lesson changes?'))return;
   let option=[...field('book').options].find(o=>bookKey(o.value)===bookKey(title));
   if(!option){option=new Option(title,title);field('book').add(option)}
   chosen=option.value;field('book').value=chosen;populate();
  };
  let saving=false;
  dialog.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
  form.addEventListener('submit',async e=>{
   e.preventDefault();const status=e.submitter?.value||'planned';
   if(status==='completed'&&date>koreaToday()){message('Future lessons can only be saved as plans.',true);return}
   const classwork=field('classwork').value,homework=field('homework').value,notes=field('notes').value;
   const homework_flags=[...form.querySelectorAll('[name=flag]:checked')].map(x=>x.value);
   if(!classwork.trim()&&!homework.trim()&&!notes.trim()&&!homework_flags.length){message('Enter classwork, homework or notes.',true);return}
   const pages=window.WillenaLessonPages;
   const fields={teacher_label:field('teacher').value.trim(),classwork,homework,notes,homework_flags,status};
   for(const [kind,value] of [['sb',classwork],['wb',homework]]){
    const ranges=pages.parse(value,kind)[kind],one=ranges.length===1?ranges[0]:null;
    fields[kind+'_start']=one?.[0]??null;fields[kind+'_end']=one?.[1]??null;
   }
   if(saving)return;
   saving=true;const buttons=[...form.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
   try{
    record=await saveLessonRecord({id:record?.id,updated_at:record?.updated_at,class_id:classId,lesson_date:date,book_title:chosen,fields});
    const index=classRows.findIndex(r=>r.id===record.id);
    if(index<0)classRows.push(record);else classRows[index]=record;
    dirty=false;message(status==='completed'?'Lesson saved.':'Plan saved.');
    onSaved(record);
   }catch(err){message(err.message,true)}
   finally{saving=false;buttons.forEach(b=>b.disabled=false);form.querySelector('[value=planned]').disabled=record?.status==='completed';form.querySelector('[value=completed]').disabled=date>koreaToday()}
  });
 }catch(err){message(err.message,true)}
}
