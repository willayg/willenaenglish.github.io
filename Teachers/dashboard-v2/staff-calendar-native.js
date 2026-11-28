// Native Willena Calendar: lives inside Teachers Dashboard, no separate login.
(()=>{
'use strict';
const API='/api/native-staff-calendar';
let canEdit=false;
const CATS={events:'Willena events',staff:'Staff',academic:'Academic',deadline:'Deadlines',makeup:'보강'};
const $=id=>document.getElementById(id);
const pad=n=>String(n).padStart(2,'0');
const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=String(s).split('-').map(Number);return new Date(y,m-1,d)};
const today=new Date();
const state={cursor:new Date(today.getFullYear(),today.getMonth(),1),mode:'month',events:[],visible:new Set(Object.keys(CATS)),loaded:false,loading:false,open:false,edit:null,saving:false,source:'native',staff:[],selfId:null,recipients:new Set(),staffError:''};
function node(tag,className,text){const n=document.createElement(tag);if(className)n.className=className;if(text!==undefined)n.textContent=text;return n}
function notice(s,error=false){const el=$('wcNotice');if(!el)return;el.textContent=s;el.hidden=!s;el.classList.toggle('error',error)}
async function api(method,path='',body){
 const headers={'Content-Type':'application/json'};
 const backup=window.WillenaAPI?.getLocalAccessToken?.()||'';
 if(backup.split('.').length===3)headers.Authorization='Bearer '+backup;
 const r=await fetch(API+path,{method,credentials:'include',cache:'no-store',headers,body:body?JSON.stringify(body):undefined});
 const text=await r.text();let j={};
 try{j=JSON.parse(text)}catch{}
 if(!r.ok||j.success===false)throw Error(j.error||'Calendar request failed ('+r.status+')');
 return j;
}
function weekStart(d){const r=new Date(d.getFullYear(),d.getMonth(),d.getDate());r.setDate(r.getDate()-r.getDay());return r}
function occurrence(e,d){
 const first=parse(e.event_date),now=dayKey(d);
 if(now<e.event_date)return false;
 if(e.repeat_rule==='weekly'){const delta=Math.round((d-first)/86400000);return delta%7===0}
 if(e.repeat_rule==='monthly')return d.getDate()===first.getDate();
 return now===e.event_date;
}
function onDay(d){return state.events.filter(e=>state.visible.has(e.category)&&occurrence(e,d)).sort((a,b)=>(a.event_time||'99:99').localeCompare(b.event_time||'99:99'))}
function button(label,cls,fn){const b=node('button',cls,label);b.type='button';b.onclick=fn;return b}
function render(){
 const grid=$('wcDays');if(!grid)return;
 const {cursor,mode}=state;
 const first=mode==='week'?weekStart(cursor):new Date(cursor.getFullYear(),cursor.getMonth(),1);
 if(mode==='month')first.setDate(first.getDate()-first.getDay());
 $('wcPeriod').textContent=mode==='month'?cursor.toLocaleDateString('en-US',{month:'long',year:'numeric'}):weekStart(cursor).toLocaleDateString('en-US',{month:'short',day:'numeric'})+' – '+new Date(weekStart(cursor).getFullYear(),weekStart(cursor).getMonth(),weekStart(cursor).getDate()+6).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
 $('wcMonth').classList.toggle('active',mode==='month');$('wcWeek').classList.toggle('active',mode==='week');
 grid.replaceChildren();
 const n=mode==='month'?42:7;
 for(let i=0;i<n;i++){
  const d=new Date(first.getFullYear(),first.getMonth(),first.getDate()+i);
  const cell=node('div','wc-day'+(mode==='month'&&d.getMonth()!==cursor.getMonth()?' other':'')+(dayKey(d)===dayKey(today)?' today':''));
  cell.tabIndex=0;cell.setAttribute('role','button');cell.setAttribute('aria-label','Add event on '+dayKey(d));
  cell.append(node('span','wc-day-number',d.getDate()));
  const events=onDay(d),max=mode==='month'?3:12;
  for(const ev of events.slice(0,max)){
   const b=button('','wc-event '+ev.category,()=>edit(ev));
   const time=ev.event_time?.slice(0,5)||'';
   if(time)b.append(node('span','wc-time',time+'  '));
   b.append(document.createTextNode(ev.title));b.title=ev.title+(time?' · '+time:'');cell.append(b);
  }
  if(events.length>max)cell.append(node('div','wc-more','+'+(events.length-max)+' more'));
  cell.addEventListener('click',e=>{if(!e.target.closest('button'))edit(null,dayKey(d))});
  cell.addEventListener('keydown',e=>{if(e.target===cell&&(e.key==='Enter'||e.key===' ')){e.preventDefault();edit(null,dayKey(d))}});
  grid.append(cell);
 }
 upcoming();
}
function upcoming(){
 const list=$('wcUpcoming');if(!list)return;list.replaceChildren();
 let count=0;
 for(let i=0;i<90&&count<8;i++){
  const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i);
  for(const ev of onDay(d)){
   const b=button('','',()=>edit(ev));
   b.append(node('small','',d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+(ev.event_time?' · '+ev.event_time.slice(0,5):'')));
   b.append(node('strong','',ev.title));
   list.append(b);if(++count===8)break;
  }
 }
 if(!count)list.append(node('p','wc-empty','No upcoming events.'));
}
async function load(){
 if(state.loading)return;
 state.loading=true;notice('Loading Willena Calendar…');
 try{
  const start=new Date(today.getFullYear()-1,today.getMonth(),1);
  const end=new Date(Math.max(today.getFullYear(),state.cursor.getFullYear())+2,11,31);
  const data=await api('GET','?from='+dayKey(start)+'&to='+dayKey(end));
  state.events=data.events||[];state.loaded=true;notice('');render()
 }catch(e){notice(e.message,true)}
 finally{state.loading=false}
}
async function loadStaff(){
 try{
  const data=await api('GET','?staff=1');
  state.staff=data.staff||[];state.selfId=data.self_id||null;state.staffError='';
 }catch(e){state.staff=[];state.staffError=e.message;}
}
function renderRecipients(){
 const area=$('wcRecipients');if(!area)return;area.replaceChildren();
 if(state.staffError){area.append(node('p','wc-recipient-error','Unable to load staff: '+state.staffError));}
 else if(!state.staff.length){area.append(node('p','wc-recipient-error','No active staff members found.'));}
 else for(const member of state.staff){
  const label=node('label','wc-recipient-row');const checkbox=node('input');checkbox.type='checkbox';checkbox.value=member.id;
  checkbox.checked=state.recipients.has(member.id);checkbox.onchange=()=>{checkbox.checked?state.recipients.add(member.id):state.recipients.delete(member.id);updateRecipientSummary()};
  label.append(checkbox,node('span','',member.name+(member.id===state.selfId?' (me)':'')));area.append(label);
 }
 updateRecipientSummary();
}
function updateRecipientSummary(){
 $('wcRecipientSummary').textContent=state.recipients.size===0?'Nobody will be notified':state.recipients.size+' staff member'+(state.recipients.size===1?'':'s')+' selected';
}
function edit(ev=null,date=dayKey(today)){
 if(!canEdit&&ev?.source!=='scheduler'){if(ev)notice(ev.title+(ev.notes?' · '+ev.notes:''));return;}
 if(ev?.source==='scheduler'){window.open('/Teachers/scheduler/?date='+encodeURIComponent(ev.event_date),'_blank','noopener');return;}
 const dialog=$('wcDialog');if(!dialog||!state.loaded)return;
 state.edit=ev?.id||null;
 $('wcDialogTitle').textContent=ev?'Edit event':'New event';
 $('wcTitle').value=ev?.title||'';
 $('wcDate').value=ev?.event_date||date;
 $('wcTime').value=ev?.event_time?.slice(0,5)||'';
 $('wcCategory').value=ev?.category||'events';
 $('wcRepeat').value=ev?.repeat_rule||'none';
 $('wcRepeat').disabled=false;
 $('wcNotes').value=ev?.notes||'';
 $('wcReminder').value=String(ev?.reminder_minutes??5);
 state.recipients=new Set(ev?(ev.notify_recipient_ids===null?state.staff.map(x=>x.id):(ev.notify_recipient_ids||[])):(state.selfId?[state.selfId]:[]));renderRecipients();
 $('wcNotifyStaff').checked=!ev;
 $('wcDelete').hidden=!ev;$('wcFormError').textContent='';
 dialog.showModal();$('wcTitle').focus();
}
async function save(e){
 e.preventDefault();if(state.saving)return;state.saving=true;
 const item={id:state.edit,title:$('wcTitle').value.trim(),date:$('wcDate').value,time:$('wcTime').value,category:$('wcCategory').value,repeat:$('wcRepeat').value,notes:$('wcNotes').value.trim(),reminder_minutes:Number($('wcReminder').value),notify_staff:$('wcNotifyStaff').checked&&state.recipients.size>0,notify_recipient_ids:[...state.recipients]};
 const submit=$('wcSave');submit.disabled=true;
 if(state.staffError||!state.staff.length){$('wcFormError').textContent='Staff list is unavailable. Please refresh before saving.';state.saving=false;submit.disabled=false;return;}
 try{const result=await api(state.edit?'PATCH':'POST','',item);$('wcDialog').close();await load();if(item.notify_staff){const accepted=Number(result.notification_accepted||0),devices=Number(result.notification_devices||0);const detail=(result.notification_errors||[]).join('; ');notice('Event saved. Push provider accepted '+accepted+' of '+devices+' device notification'+(devices===1?'':'s')+'.'+(detail?' '+detail:''),accepted===0||!!detail)}}
 catch(e){$('wcFormError').textContent=e.message}
 finally{state.saving=false;submit.disabled=false}
}
async function remove(){
 if(state.saving||!state.edit||!confirm('Delete this event and all repeats?'))return;
 state.saving=true;
 try{await api('DELETE','',{id:state.edit});$('wcDialog').close();await load()}
 catch(e){$('wcFormError').textContent=e.message}
 finally{state.saving=false}
}
function init(){
 if(state.open)return;state.open=true;
 $('wcNew').onclick=()=>edit();
 $('wcPrev').onclick=()=>{state.cursor=state.mode==='month'?new Date(state.cursor.getFullYear(),state.cursor.getMonth()-1,1):new Date(state.cursor.getFullYear(),state.cursor.getMonth(),state.cursor.getDate()-7);render()};
 $('wcNext').onclick=()=>{state.cursor=state.mode==='month'?new Date(state.cursor.getFullYear(),state.cursor.getMonth()+1,1):new Date(state.cursor.getFullYear(),state.cursor.getMonth(),state.cursor.getDate()+7);render()};
 $('wcToday').onclick=()=>{state.cursor=new Date(today);render()};
 $('wcMonth').onclick=()=>{state.mode='month';render()};
 $('wcWeek').onclick=()=>{state.mode='week';render()};
 $('wcRefresh').onclick=()=>load();
 $('wcForm').addEventListener('submit',save);
 document.querySelectorAll('[data-wc-recipients]').forEach(b=>b.addEventListener('click',()=>{const mode=b.dataset.wcRecipients;state.recipients=new Set(mode==='all'?state.staff.map(x=>x.id):mode==='self'&&state.selfId?[state.selfId]:[]);renderRecipients()}));
 $('wcCancel').onclick=$('wcClose').onclick=()=>$('wcDialog').close();
 $('wcDelete').onclick=remove;
 const filt=$('wcFilters');for(const [id,label]of Object.entries(CATS)){
  const b=button('','wc-filter',()=>{state.visible.has(id)?state.visible.delete(id):state.visible.add(id);b.classList.toggle('off',!state.visible.has(id));render()});
  b.append(node('span','wc-dot '+id));b.append(document.createTextNode(label));filt.append(b)
 }
 render();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('view-staff-calendar')?.classList.contains('active'))load()});
}
window.WillenaStaffCalendar={async open(){try{const m=await import('/Teachers/shared/staff-permissions.js?v=1'),p=await m.loadStaffPermissions(true);if((p.staff_calendar||0)<1){notice('Calendar access denied',true);return}canEdit=p.staff_calendar>=2;init();$('wcNew').hidden=!canEdit;loadStaff().then(()=>load());window.WillenaPush?.refresh?.()}catch(e){notice(e.message,true)}}};
})();
