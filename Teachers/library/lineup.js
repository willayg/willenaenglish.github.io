import {slotsFor,chooseSlot,timeMinutes,timeLabel,kstNow,todayKST,classRows} from './daily-register.js?v=20261203-exception1';
import {staffPermissionRpc} from '/Teachers/shared/staff-permissions.js?v=1';
async function eventRequest(action='list',date=null,slot=null){
 const rows=await staffPermissionRpc('library_lineup_events_v1',{p_action:action,p_date:date,p_slot:slot});
 if(!Array.isArray(rows)||rows.some(r=>!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isInteger(r.slot)))throw Error('Invalid lineup data');
 return rows;
}
function addDays(date,n){return new Date(Date.parse(date+'T00:00:00Z')+86400000*n).toISOString().slice(0,10)}
function nextLineup(schedule,date,start,events){
 const held=new Set(events.filter(e=>e.slot===start).map(e=>e.date));
 for(let i=1;i<=7*(held.size+1);i++){
  const d=addDays(date,i);
  if(!held.has(d)&&slotsFor(schedule,d).some(s=>s.start===start))return d;
 }
 return '';
}
function rotationOffset(schedule,date,start,anchor="2026-12-03",events=[]){
 const target=Date.parse(date+"T00:00:00Z"),base=Date.parse(anchor+"T00:00:00Z");
 const days=new Set(schedule.filter(s=>Number(s.start_time.slice(0,2))*60+Number(s.start_time.slice(3,5))===start).flatMap(s=>s.weekdays));
 if(!Number.isFinite(target)||!Number.isFinite(base)||!days.size)return 0;
 let n=0;
 for(let t=Math.min(target,base)+86400000;t<=Math.max(target,base);t+=86400000){if(days.has(new Date(t).getUTCDay()||7))n++}
 // Hold the event day's position through the next scheduled session.
 const skipped=new Set(events.filter(e=>e.slot===start&&e.date>=anchor&&e.date<date&&days.has(new Date(e.date+'T00:00:00Z').getUTCDay()||7)).map(e=>e.date));
 return target<base?-n:n-skipped.size;
}
function rotateRows(rows,offset){
 const sorted=[...new Map(rows.map(r=>[r.student_id,r])).values()].sort((a,b)=>String(a.student_name||"").localeCompare(String(b.student_name||""),"en")||String(a.student_id).localeCompare(String(b.student_id),"en"));
 if(!sorted.length)return [];
 const i=((offset%sorted.length)+sorted.length)%sorted.length;
 return [...sorted.slice(i),...sorted.slice(0,i)].filter(r=>r.attendance!=="absent");
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountLineup({root,api,getStudents,ensureRoster,readOnly=false}){
 const $=s=>root.querySelector(s),content=$('#lineupContent'),status=$('#lineupStatus'),refresh=$('#lineupRefresh');
 let date='',schedule=[],records=[],slot=null,run=0,ready=false,doneBySlot=new Map(),storageFailed=false;
 const key=()=> 'willena.library.lineup.v1.'+date+'.'+slot;
 const dialog=$('#lineupDialog'),eventButton=$('#lineupEvent'),day=$('#lineupDate'),scope=$('#lineupScope'),hint=$('#lineupHint'),apply=$('#lineupApply'),restore=$('#lineupRestore'),close=$('#lineupClose'),upcoming=$('#lineupUpcoming');
 let events=[],saving=false;
 const deferred=(d,start)=>events.some(e=>e.date===d&&e.slot===start);
 function showChoices(preferred='all'){
  const available=slotsFor(schedule,day.value);
  scope.innerHTML='<option value="all">All sessions</option>'+available.map(s=>'<option value="'+s.start+'">'+timeLabel(s.start)+'–'+timeLabel(s.end)+'</option>').join('');
  scope.value=available.some(s=>String(s.start)===String(preferred))?String(preferred):'all';
  updateChoice();
 }
 function updateChoice(){
  const valid=day.value>=day.min&&day.value<=day.max;
  const all=valid?slotsFor(schedule,day.value):[],selected=all.filter(s=>scope.value==='all'||s.start===Number(scope.value));
  const held=selected.filter(s=>deferred(day.value,s.start)).length;
  scope.disabled=saving||!all.length;
  apply.hidden=!!selected.length&&held===selected.length;
  apply.disabled=saving||!selected.length||readOnly;
  restore.hidden=!held;
  restore.disabled=saving||!held||readOnly;
  hint.classList.remove('error');
  hint.textContent=saving?'Saving event day…':!valid?'Choose a date from today through the next year.':!all.length?'No sessions on this date.':held===selected.length?'All selected sessions are deferred.':held?'Some sessions are already deferred.':'This change applies on all devices.';
 }
 function openEvents(preferred='all'){
  if(!ready||saving||readOnly)return;
  if(date!==todayKST()){void show();return}
  day.min=date;day.max=addDays(date,365);day.value=date;
  showChoices(preferred);
  const dates=[...new Set(events.filter(e=>e.date>=date).map(e=>e.date))].sort();
  upcoming.innerHTML=dates.length?'<strong>Deferred sessions</strong>':'';
  for(const d of dates){
   const starts=events.filter(e=>e.date===d).map(e=>e.slot),all=slotsFor(schedule,d);
   const full=all.length&&all.every(s=>starts.includes(s.start));
   const button=document.createElement('button');
   button.type='button';button.className='secondary';
   button.innerHTML='<span data-no-translate>'+esc(d)+' · </span>'+(full?'All sessions':starts.map(timeLabel).join(', '));
   button.onclick=()=>{if(!saving){day.value=d;showChoices(starts.length===1?starts[0]:'all');scope.focus()}};
   upcoming.append(button);
  }
  dialog.showModal();
 }
 async function changeEvent(action){
  if(saving||readOnly||!ready)return;
  if(date!==todayKST()){dialog.close();void show();return}
  updateChoice();
  const button=action==='defer'?apply:restore;
  if(button.disabled||button.hidden)return;
  const d=day.value,start=scope.value==='all'?null:Number(scope.value);
  saving=true;refresh.disabled=day.disabled=close.disabled=true;updateChoice();
  try{
   const result=await eventRequest(action,d,start);
   events=result;
   const notice=(action==='defer'?'Event day saved':'Lineup restored');
   dialog.close();render();
   status.innerHTML='<span>'+notice+'</span> · <span data-no-translate>'+esc(d)+'</span> · '+(start===null?'<span>All sessions</span>':timeLabel(start));
   eventButton.focus();
  }catch{
   dialog.close();ready=false;eventButton.disabled=true;content.innerHTML='';
   status.classList.add('error');status.textContent='Could not verify the change. Refresh and check again.';
  }finally{saving=false;refresh.disabled=day.disabled=close.disabled=false}
 }
 eventButton.onclick=()=>openEvents();
 day.onchange=()=>showChoices();scope.onchange=updateChoice;
 close.onclick=()=>dialog.close();dialog.oncancel=e=>{if(saving)e.preventDefault()};
 apply.onclick=()=>changeEvent('defer');restore.onclick=()=>changeEvent('restore');
 function done(){
  if(!doneBySlot.has(slot)){
   let ids=[];try{const raw=JSON.parse(localStorage.getItem(key())||'[]');if(Array.isArray(raw))ids=raw.filter(x=>typeof x==='string')}catch{storageFailed=true}
   doneBySlot.set(slot,new Set(ids));
  }
  return doneBySlot.get(slot);
 }
 function save(){
  try{localStorage.setItem(key(),JSON.stringify([...done()]));storageFailed=false}catch{storageFailed=true}
 }
 function render(){
  if(!ready)return;
  const list=slotsFor(schedule,date),active=list.find(s=>s.start===slot);
  eventButton.hidden=readOnly;eventButton.disabled=false;
  status.textContent=storageFailed?'Could not save on this device':'Saved on this device';
  const nav='<div class="register-slots" role="group" aria-label="Library time slots">'+list.map(s=>'<button type="button" class="slot-button '+(s.start===slot?'selected':'')+(deferred(date,s.start)?' has-event':'')+'" aria-pressed="'+(s.start===slot)+'" data-lineup-slot="'+s.start+'"><strong data-no-translate>'+timeLabel(s.start)+'</strong>'+(deferred(date,s.start)?'<small>Deferred</small>':'')+'</button>').join('')+'</div>';
  if(!active){content.innerHTML='<div class="empty">No scheduled Library Time</div>';return}
  const bindSlots=()=>root.querySelectorAll('[data-lineup-slot]').forEach(b=>b.onclick=()=>{slot=Number(b.dataset.lineupSlot);render()});
  if(deferred(date,slot)){
   const next=nextLineup(schedule,date,slot,events);
   content.innerHTML=nav+'<section class="lineup-deferred"><div><strong data-no-translate>'+esc(date)+' · '+timeLabel(slot)+'–'+timeLabel(active.end)+'</strong><h2>Lineup deferred</h2><span>Next lineup</span> <strong data-no-translate>'+esc(next)+' · '+timeLabel(slot)+'</strong></div>'+(readOnly?'':'<button type="button" class="secondary" id="lineupManage">Manage event day</button>')+'</section>';
   if(!readOnly)$('#lineupManage').onclick=()=>openEvents(slot);
   bindSlots();return;
  }
  const rows=rotateRows(active.classes.flatMap(cls=>classRows(getStudents(),records,cls)),rotationOffset(schedule,date,slot,undefined,events)),completed=done(),next=rows.find(r=>!completed.has(String(r.student_id)));
  const count=rows.filter(r=>completed.has(String(r.student_id))).length;
  content.innerHTML=nav+'<section class="panel lineup-panel"><div class="panel-head"><div><h2 data-no-translate>'+esc(date)+' · '+timeLabel(active.start)+'–'+timeLabel(active.end)+'</h2><span class="muted lineup-summary" data-no-translate>'+count+'/'+rows.length+'</span></div><span class="lineup-next">'+(next?'Next to leave':rows.length?'All students dismissed':'')+(next?' <strong data-no-translate>'+esc(next.student_name)+'</strong>':'')+'</span></div>'+(rows.length?'<div class="lineup-grid">'+rows.map((r,index)=>{
   const id=String(r.student_id),finished=completed.has(id);
   return '<div class="lineup-student'+(finished?' is-done':r===next?' is-next':'')+'"><span class="lineup-num">'+(index+1)+'</span><div><strong data-no-translate>'+esc(r.student_name)+'</strong><small data-no-translate>'+esc(r.korean_name||'')+'</small></div><button type="button" class="secondary" data-lineup-id="'+esc(id)+'" '+(readOnly?'disabled':'')+'>'+ (finished?'Undo':'Dismiss')+'</button></div>';
  }).join('')+'</div>':'<div class="empty">No students in this session.</div>')+'</section>';
  bindSlots();
  root.querySelectorAll('[data-lineup-id]').forEach(b=>b.onclick=()=>{if(readOnly||date!==todayKST())return;const id=b.dataset.lineupId,set=done();if(set.has(id))set.delete(id);else set.add(id);save();render()});
 }
 async function show(){
  if(saving)return;
  if(dialog.open)dialog.close();
  eventButton.disabled=true;
  const token=++run,nextDate=todayKST(),sameDay=date===nextDate;
  ready=false;refresh.disabled=true;content.innerHTML='';status.textContent='Loading lineup…';status.classList.remove('error');
  try{
   const [s,d,shared]=await Promise.all([api('register-schedule'),api('register-day',undefined,nextDate),eventRequest(),ensureRoster()]);
   if(token!==run)return;
   if(!sameDay){doneBySlot.clear();slot=null}
   date=nextDate;events=shared;schedule=s.schedule||[];records=d.records||[];
   const list=slotsFor(schedule,date);if(!list.some(s=>s.start===slot))slot=chooseSlot(list,timeMinutes(kstNow().slice(11,16)));
   ready=true;render();
  }catch(e){if(token===run){content.innerHTML='';status.textContent='Could not load lineup. Refresh to retry.';status.classList.add('error')}}
  finally{if(token===run)refresh.disabled=false}
 }
 refresh.onclick=show;
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!root.hidden&&ready&&!dialog.open&&!saving)void show()});
 return {show};
}
export {rotationOffset,rotateRows};
