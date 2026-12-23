import {loadStaffPermissions} from '/Teachers/shared/staff-permissions.js?v=4';
const frame=document.getElementById('teacherSchedulerFrame');
const status=document.getElementById('schedulerHostStatus');
const nav=[...document.querySelectorAll('[data-view="scheduler"]')];
let access=0,pendingDate=null,ready=false;
const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
const permission=loadStaffPermissions().then(p=>{
 access=Number(p.scheduler)||0;
 if(access>0)for(const b of nav){b.hidden=false;b.style.removeProperty('display')}
 return access;
}).catch(()=>0);
function sendDate(){
 if(ready&&pendingDate){frame.contentWindow?.postMessage({type:'willena:scheduler:date',date:pendingDate},location.origin);pendingDate=null}
}
frame.addEventListener('load',()=>{ready=true;sendDate()});
async function activate(date){
 if(validDate(date))pendingDate=date;
 else if(!frame.getAttribute('src')){
  const q=new URLSearchParams(location.search);
  if(q.get('view')==='scheduler'&&validDate(q.get('date')))pendingDate=q.get('date');
 }
 if(!(await permission)){status.textContent='Scheduler access is unavailable for this account.';status.hidden=false;return false}
 if(!frame.getAttribute('src')){
  const url=new URL('/Teachers/scheduler/',location.origin);url.searchParams.set('nav','host');
  if(pendingDate){url.searchParams.set('date',pendingDate);pendingDate=null}
  frame.src=url.href;
 }else sendDate();
 status.hidden=true;frame.hidden=false;return true;
}
window.WillenaSchedulerHost={activate,async open(date){if(!(await permission))return false;pendingDate=validDate(date)?date:null;window.switchView('scheduler');return activate(date)}};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-open-scheduler]');
 if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();const d=new URL(a.href,location.origin).searchParams.get('date');
 void window.WillenaSchedulerHost.open(d).then(ok=>{if(!ok)location.href=a.href});
});
if(document.getElementById('view-scheduler')?.classList.contains('active'))void activate();
