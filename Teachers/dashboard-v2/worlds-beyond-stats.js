/* Teacher-only Worlds Beyond analytics. This view never polls. */
(()=>{
'use strict';
const id='worlds-beyond-stats', root=document.getElementById('view-'+id);
if(!root)return;
const $=s=>root.querySelector(s);
const nav=[...document.querySelectorAll('[data-view="'+id+'"]')];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=new Intl.NumberFormat();
const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const time=v=>v&&!Number.isNaN(Date.parse(v))?date.format(new Date(v)):'Not recorded';
const sum=(list,key)=>list.reduce((n,row)=>n+(Number(row[key])||0),0);
const format=n=>number.format(n);
const classPicker=$('#wbClass'), daysPicker=$('#wbDays');
const refresh=$('#wbRefresh'), msg=$('#wbMessage'), content=$('#wbContent');
let service=null, allowed=false, busy=false, rows=[], loadedDays=null;
function render(){
 const scope=classPicker.value;
 const result=rows.filter(r=>!scope||r.className===scope)
  .map(r=>({...r,clears:sum(r.units,'clears'),last:r.units[0]?.lastAt}))
  .sort((a,b)=>String(b.last||'').localeCompare(String(a.last||''))||a.name.localeCompare(b.name));
 const rounds=sum(result,'clears'),players=result.length;
 const header=$('#wbPlayers').closest('table').querySelector('thead tr');
 if(header)header.innerHTML='<th>Student</th><th>Words</th><th>Spelling</th><th>Sentences</th><th>Christmas</th><th>Total</th><th>Last played (KST)</th>';
 const count=(r,mode)=>format(sum(r.units.filter(u=>u.mode===mode),'clears'));
 $('#wbTotal').textContent=format(players)+' '+(players===1?'player':'players')+' · '+format(rounds)+' finished '+(rounds===1?'round':'rounds');
 $('#wbPlayers').innerHTML=result.map(r=>'<tr><td><strong>'+esc(r.name)+'</strong><small>'+esc(r.className)+'</small></td><td>'+count(r,'quiz')+'</td><td>'+count(r,'spelling')+'</td><td>'+count(r,'worlds')+'</td><td>'+count(r,'christmas')+'/3</td><td>'+format(r.clears)+'</td><td>'+esc(time(r.last))+'</td></tr>').join('')||'<tr><td colspan="7">No recorded play for this period.</td></tr>';
}
async function load(){
 if(!allowed||busy)return;
 const days=Number(daysPicker.value);busy=true;refresh.disabled=true;daysPicker.disabled=true;
 msg.hidden=false;msg.textContent='Loading Worlds Beyond activity…';
 if(loadedDays!==days)content.hidden=true;
 try{
  const data=await service.staffPermissionRpc('worlds_beyond_teacher_stats_v1',{p_days:days});
  if(!Array.isArray(data)||data.some(r=>!Array.isArray(r.units)))throw Error('Invalid stats response');
  if(!allowed)return;
  rows=data;loadedDays=days;
  const selection=classPicker.value;
  classPicker.innerHTML='<option value="">All classes</option>'+[...new Set(rows.map(r=>r.className))].sort((a,b)=>a.localeCompare(b)).map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
  classPicker.value=[...classPicker.options].some(o=>o.value===selection)?selection:'';
  render();content.hidden=false;msg.hidden=true;
 }catch{msg.textContent='Could not load Worlds Beyond activity. Try Refresh.';}
 finally{busy=false;refresh.disabled=false;daysPicker.disabled=false;}
}
async function authorize(){
 try{
  service=await import('/Teachers/shared/staff-permissions.js?v=5');
  const p=await service.loadStaffPermissions();allowed=(p.genius_analytics||0)>=1;
  for(const el of nav){el.hidden=!allowed;el.style.display=allowed?'':'none'}
  if(!allowed){rows=[];loadedDays=null;content.hidden=true;msg.hidden=false;msg.textContent='Teacher analytics permission required.';}
  else if(root.classList.contains('active')&&loadedDays===null)void load();
 }catch{msg.textContent='Could not check teacher access. Reload the dashboard to retry.';}
}
new MutationObserver(()=>{if(root.classList.contains('active')&&loadedDays===null)void load()}).observe(root,{attributes:true,attributeFilter:['class']});
window.addEventListener('willena:teacher-header-ready',authorize);
refresh.onclick=load;daysPicker.onchange=load;classPicker.onchange=render;
void authorize();
})();
