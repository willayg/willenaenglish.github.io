import {slotsFor,chooseSlot,timeMinutes,timeLabel,kstNow,todayKST,classRows} from './daily-register.js?v=20261130-registerfix2';
function rotationOffset(schedule,date,start,anchor="2026-12-03"){
 const target=Date.parse(date+"T00:00:00Z"),base=Date.parse(anchor+"T00:00:00Z");
 const days=new Set(schedule.filter(s=>Number(s.start_time.slice(0,2))*60+Number(s.start_time.slice(3,5))===start).flatMap(s=>s.weekdays));
 if(!Number.isFinite(target)||!Number.isFinite(base)||!days.size)return 0;
 let n=0;
 for(let t=Math.min(target,base)+86400000;t<=Math.max(target,base);t+=86400000){if(days.has(new Date(t).getUTCDay()||7))n++}
 return target<base?-n:n;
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
  const nav='<div class="register-slots" role="group" aria-label="Library time slots">'+list.map(s=>'<button type="button" class="slot-button '+(s.start===slot?'selected':'')+'" aria-pressed="'+(s.start===slot)+'" data-lineup-slot="'+s.start+'"><strong data-no-translate>'+timeLabel(s.start)+'</strong></button>').join('')+'</div>';
  if(!active){content.innerHTML='<div class="empty">No scheduled Library Time</div>';return}
  const rows=rotateRows(active.classes.flatMap(cls=>classRows(getStudents(),records,cls)),rotationOffset(schedule,date,slot)),completed=done(),next=rows.find(r=>!completed.has(String(r.student_id)));
  const count=rows.filter(r=>completed.has(String(r.student_id))).length;
  content.innerHTML=nav+'<section class="panel lineup-panel"><div class="panel-head"><div><h2 data-no-translate>'+esc(date)+' · '+timeLabel(active.start)+'–'+timeLabel(active.end)+'</h2><span class="muted lineup-summary" data-no-translate>'+count+'/'+rows.length+'</span></div><span class="lineup-next">'+(next?'Next to leave':rows.length?'All students dismissed':'')+(next?' <strong data-no-translate>'+esc(next.student_name)+'</strong>':'')+'</span></div>'+(rows.length?'<div class="lineup-grid">'+rows.map((r,index)=>{
   const id=String(r.student_id),finished=completed.has(id);
   return '<div class="lineup-student'+(finished?' is-done':r===next?' is-next':'')+'"><span class="lineup-num">'+(index+1)+'</span><div><strong data-no-translate>'+esc(r.student_name)+'</strong><small data-no-translate>'+esc(r.korean_name||'')+'</small></div><button type="button" class="secondary" data-lineup-id="'+esc(id)+'" '+(readOnly?'disabled':'')+'>'+ (finished?'Undo':'Dismiss')+'</button></div>';
  }).join('')+'</div>':'<div class="empty">No students in this session.</div>')+'</section>';
  status.textContent=storageFailed?'Could not save on this device':'Saved on this device';
  root.querySelectorAll('[data-lineup-slot]').forEach(b=>b.onclick=()=>{slot=Number(b.dataset.lineupSlot);render()});
  root.querySelectorAll('[data-lineup-id]').forEach(b=>b.onclick=()=>{if(readOnly||date!==todayKST())return;const id=b.dataset.lineupId,set=done();if(set.has(id))set.delete(id);else set.add(id);save();render()});
 }
 async function show(){
  const token=++run,nextDate=todayKST(),sameDay=date===nextDate;
  ready=false;refresh.disabled=true;content.innerHTML='';status.textContent='Loading lineup…';status.classList.remove('error');
  try{
   const [s,d]=await Promise.all([api('register-schedule'),api('register-day',undefined,nextDate),ensureRoster()]);
   if(token!==run)return;
   if(!sameDay){doneBySlot.clear();slot=null}
   date=nextDate;schedule=s.schedule||[];records=d.records||[];
   const list=slotsFor(schedule,date);if(!list.some(s=>s.start===slot))slot=chooseSlot(list,timeMinutes(kstNow().slice(11,16)));
   ready=true;render();
  }catch(e){if(token===run){content.innerHTML='';status.textContent='Could not load lineup. Refresh to retry.';status.classList.add('error')}}
  finally{if(token===run)refresh.disabled=false}
 }
 refresh.onclick=show;
 return {show};
}
export {rotationOffset,rotateRows};
