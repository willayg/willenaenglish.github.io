/* Teacher-only Phonics Genius analytics; follows the Worlds Beyond view. No polling or reward writes. */
(()=>{
'use strict';
const id='phonics-genius-stats',root=document.getElementById('view-'+id);
if(!root)return;
const $=s=>root.querySelector(s),nav=[...document.querySelectorAll('[data-view="'+id+'"]')];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number=new Intl.NumberFormat(), date=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Seoul',weekday:'short',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const time=v=>v&&!Number.isNaN(Date.parse(v))?date.format(new Date(v)):'Not recorded';
const format=v=>number.format(Number(v)||0),sum=(a,k)=>a.reduce((n,r)=>n+(Number(r[k])||0),0),accuracy=r=>Number(r.correct)+Number(r.wrong)>0?Math.round(100*Number(r.correct)/(Number(r.correct)+Number(r.wrong)))+'%':'—';
const titles={forest:'Sleeping Forest',river:'Desert Ravine / Forgotten River','short-a':'Orchard Heights · a','short-e':'Mushroom Vale · e','short-i':'Crystal Fjord · i','short-o':'Ember Canyon · o','short-u':'Moonlit Spires · u',frozen:'Frozen Portal','long-a':'Crystal Lake · a–e','long-i':'Amethyst Depths · i–e','long-o':'Ember Hollows · o–e','long-u':'Sapphire Sanctuary · u–e',bridge:'Broken Bridge','lost-isles':'Lost Isles',tombs:'Fairy Light Tombs','echo-long':'Echo Temple',whisper:'Whispering Woods',windcliff:'Windcliff Peaks',alien:'Alien Sporelands','echo-review':'Echo Temple Review',roaring:'Roaring Canyons',dunes:'Shifting Dunes',sky:'Sky Kingdom'};
const title=id=>titles[id]||id||'All adventures complete';
const classPicker=$('#pgClass'), daysPicker=$('#pgDays'),refresh=$('#pgRefresh'),msg=$('#pgMessage'),content=$('#pgContent'),body=$('#pgPlayers');
let service=null,allowed=false,busy=false,rows=[],loadedDays=null;
const progress=(done,total)=>'<span class="pg-progress"><progress value="'+Number(done)+'" max="'+Math.max(1,Number(total))+'" aria-label="'+Number(done)+' of '+Number(total)+'"></progress>'+format(done)+'/'+format(total)+'</span>';
function detail(r){
 const lines=r.units.map(u=>{const done=u.stages>=u.total,current=u.realm===r.nextRealm;
 return '<tr><td>'+esc(title(u.realm))+'</td><td class="'+(done?'pg-done':current?'pg-current':'')+'">'+(done?'Complete':current?'Next':u.stages>0?'In progress':'Locked')+'</td><td>'+format(u.stages)+'/'+format(u.total)+'</td><td>'+format(u.stars)+'/5</td><td>'+format(u.points)+'</td><td>'+format(u.allPoints)+'</td><td>'+accuracy(u)+'</td><td>'+format(u.runs)+'</td><td>'+esc(time(u.lastAt))+'</td><td>'+(u.manualCredit?'Manual completion credit':'')+'</td></tr>'}).join('');
 return '<table aria-label="Adventure breakdown"><thead><tr><th scope="col">Adventure</th><th scope="col">Status</th><th scope="col">Stages</th><th scope="col">Best stars</th><th scope="col">Period points</th><th scope="col">Lifetime points</th><th scope="col">Accuracy</th><th scope="col">Runs</th><th scope="col">Last activity</th><th scope="col">Notes</th></tr></thead><tbody>'+lines+'</tbody></table>';
}
function render(){
 const scope=classPicker.value,result=rows.filter(r=>!scope||r.className===scope).sort((a,b)=>String(b.lastAt||'').localeCompare(String(a.lastAt||''))||a.name.localeCompare(b.name));
 $('#pgTotal').textContent=format(result.length)+' '+(result.length===1?'player':'players')+' · '+format(sum(result,'completed'))+' worlds completed · '+format(sum(result,'points'))+' points earned';
 body.innerHTML=result.map((r,i)=>{const next=r.units.find(u=>u.realm===r.nextRealm),nextStage=next&&next.total>1?' · Stage '+(Number(next.stages)+1):'';
 return '<tr><td><button class="pg-student" type="button" aria-expanded="false" aria-controls="pgDetail'+i+'"><strong>'+esc(r.name)+'</strong></button><small>'+esc(r.className)+'</small></td><td>'+progress(r.completed,r.units.length)+'</td><td>'+esc(title(r.nextRealm)+nextStage)+'</td><td>'+format(r.stages)+'/'+format(r.total)+'</td><td>'+format(r.stars)+'</td><td>'+format(r.points)+'</td><td>'+accuracy(r)+'</td><td>'+esc(time(r.lastAt))+'</td></tr><tr id="pgDetail'+i+'" class="pg-detail" hidden><td colspan="8">'+detail(r)+'</td></tr>'}).join('')||'<tr><td colspan="8">No recorded play for this period.</td></tr>';
}
body.addEventListener('click',e=>{const button=e.target.closest('.pg-student');if(!button)return;const row=document.getElementById(button.getAttribute('aria-controls'));if(!row||!root.contains(row))return;row.hidden=!row.hidden;button.setAttribute('aria-expanded',String(!row.hidden));});
async function load(){
 if(!allowed||busy)return;
 const days=Number(daysPicker.value);busy=true;refresh.disabled=true;daysPicker.disabled=true;msg.hidden=false;msg.textContent='Loading Phonics Genius activity…';
 if(loadedDays!==days)content.hidden=true;
 try{
  const data=await service.staffPermissionRpc('phonics_genius_teacher_stats_v1',{p_days:days});
  if(!Array.isArray(data)||data.some(r=>!Array.isArray(r.units)||typeof r.name!=='string'||typeof r.className!=='string'))throw Error('Invalid stats response');
  if(!allowed)return;
  rows=data;loadedDays=days;const selection=classPicker.value;
  classPicker.innerHTML='<option value="">All classes</option>'+[...new Set(rows.map(r=>r.className))].sort((a,b)=>a.localeCompare(b)).map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('');
  classPicker.value=[...classPicker.options].some(o=>o.value===selection)?selection:'';
  render();content.hidden=false;msg.hidden=true;
 }catch{msg.textContent='Could not load Phonics Genius activity. Try Refresh.';}
 finally{busy=false;refresh.disabled=false;daysPicker.disabled=false;}
}
async function authorize(){
 try{
  service=await import('/Teachers/shared/staff-permissions.js?v=5');const p=await service.loadStaffPermissions();allowed=(p.genius_analytics||0)>=1;
  for(const el of nav){el.hidden=!allowed;el.style.display=allowed?'':'none'}
  if(!allowed){rows=[];loadedDays=null;body.textContent='';content.hidden=true;msg.hidden=false;msg.textContent='Teacher analytics permission required.';}
  else if(root.classList.contains('active')&&loadedDays===null)void load();
 }catch{msg.textContent='Could not check teacher access. Reload the dashboard to retry.';}
}
new MutationObserver(()=>{if(root.classList.contains('active')&&loadedDays===null)void load()}).observe(root,{attributes:true,attributeFilter:['class']});
window.addEventListener('willena:teacher-header-ready',authorize);refresh.onclick=load;daysPicker.onchange=load;classPicker.onchange=render;void authorize();
})();
