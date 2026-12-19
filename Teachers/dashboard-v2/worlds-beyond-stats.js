/* Teacher-only Worlds Beyond analytics. This view never polls. */
(()=>{
'use strict';
const id='worlds-beyond-stats', root=document.getElementById('view-'+id);
if(!root)return;
const $=s=>root.querySelector(s);
const nav=[...document.querySelectorAll('[data-view="'+id+'"]')];
const tabs={worlds:'Worlds',quiz:'Beyond Quiz',spelling:'Beyond Spelling'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=new Intl.NumberFormat();
const date=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const time=v=>v&&!Number.isNaN(Date.parse(v))?date.format(new Date(v)):'Not recorded';
const sum=(list,key)=>list.reduce((n,row)=>n+(Number(row[key])||0),0);
const count=(list,mode)=>sum(list.filter(x=>x.mode===mode),'runs');
const format=n=>number.format(n);
const classPicker=$('#wbClass'), daysPicker=$('#wbDays'), modePicker=$('#wbMode'), studentSearch=$('#wbSearch');
const refresh=$('#wbRefresh'), msg=$('#wbMessage'), content=$('#wbContent');
let service=null, allowed=false, busy=false, rows=[], loadedDays=null;
function render(){
 const scope=classPicker.value, mode=modePicker.value, q=studentSearch.value.trim().toLowerCase();
 const result=rows.filter(r=>(!scope||r.className===scope)&&(!q||(r.name+' '+r.className).toLowerCase().includes(q)))
 .map(r=>{const units=mode?r.units.filter(u=>u.mode===mode):r.units;return {...r,units,last:units[0]?.lastAt};})
 .filter(r=>r.units.length)
 .sort((a,b)=>String(b.last||'').localeCompare(String(a.last||''))||a.name.localeCompare(b.name));
 const units=result.flatMap(r=>r.units);
 $('#wbKpis').innerHTML=[['Students with activity',result.length],['Worlds saved rounds',count(units,'worlds')],['Beyond Quiz clears',sum(units.filter(x=>x.mode==='quiz'),'clears')],['Beyond Spelling clears',sum(units.filter(x=>x.mode==='spelling'),'clears')]].filter(([label])=>!mode||label==='Students with activity'||(mode==='worlds'&&label.startsWith('Worlds'))||(mode==='quiz'&&label.includes('Quiz'))||(mode==='spelling'&&label.includes('Spelling'))).map(([label,n])=>'<div class="wb-kpi"><small>'+label+'</small><strong>'+format(n)+'</strong></div>').join('');
 $('#wbPlayers').innerHTML=result.map(r=>{
  const stats=Object.keys(tabs).filter(k=>!mode||mode===k).map(k=>{
   const list=r.units.filter(x=>x.mode===k), runs=sum(list,'runs'),clears=sum(list,'clears');
   const label=k==='worlds'?format(runs):format(clears)+' / '+format(runs);
   return '<span class="wb-stat"><small>'+tabs[k]+'</small><strong>'+label+'</strong></span>';
  }).join('');
  const entries=r.units.map(u=>'<tr><td>'+esc(tabs[u.mode]||'')+'</td><td>'+esc(u.book)+(u.unit==null?'':' · Unit '+esc(u.unit))+'</td><td>'+format(u.clears)+(u.mode==='worlds'?'':' / '+format(u.runs))+'</td><td>'+(u.bestStars==null?'—':format(u.bestStars)+' / 5')+'</td><td>'+esc(time(u.lastAt))+'</td></tr>').join('');
  return '<details class="wb-player"><summary><span class="wb-who"><strong>'+esc(r.name)+'</strong><small>'+esc(r.className)+'</small></span>'+stats+'<span class="wb-stat"><small>Last played</small><strong>'+esc(time(r.last))+'</strong></span></summary><div class="wb-scroll"><table><thead><tr><th>Mode</th><th>Book / unit</th><th>Rounds / clears</th><th>Best stars</th><th>Last played (KST)</th></tr></thead><tbody>'+entries+'</tbody></table></div></details>';
 }).join('')||'<p class="wb-empty">No players match these filters.</p>';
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
refresh.onclick=load;daysPicker.onchange=load;classPicker.onchange=modePicker.onchange=studentSearch.oninput=render;
void authorize();
})();
