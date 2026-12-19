(function native(){
'use strict';
const root=()=>document.getElementById('homeworkTrackerRoot');
const periods=[['recent','Last HW'],['week','This week'],['month','This month'],['all','All']];
const lines=[['Brown','New York','Sydney','Cambridge','Oxford'],['Stanford','Hawaii','Berkeley','Yale','MIT'],['Manchester','Boston','Chicago','Princeton','Pre-Harvard']];
const apps={W:'Word Genius',S:'Sentence Genius',G:'Grammar Genius',writing:'Writing Genius',talking:'Free Talking Genius',sentence:'Sentence Genius',word:'Word Genius',grammar:'Grammar Genius'};
const labels={quiz:'Vocabulary quiz',speaking:'Speaking',spelling_test:'Spelling test',spelling_coach:'Spelling practice',coach:'Sentence practice',unscramble:'Word order',choose:'Choose the answer',check:'Right or Wrong?',hunt:'Spot the Mistake',translate:'Translation',typing:'Typing',listen:'Listening'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
let data=null,period='recent',loading=null,generation=0,people=[],opened=new Set(),collapsedClasses=new Set();
let byClass=new Map(),onlineByPerson=new Map();
const dateAt=d=>new Date(Date.parse(data.today+'T00:00:00Z')+(d-16)*86400000);
const fmt=d=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(dateAt(d));
const dateLabel=d=>new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(dateAt(d));
const offsetToday=16;
const todayDate=()=>dateAt(offsetToday);
function inPeriod(d,latest){return period==='recent'?d===latest:period==='week'?d>=16-(todayDate().getUTCDay()+6)%7:period==='month'?d>=17-todayDate().getUTCDate():true}
const personKey=(c,id)=>c+'|'+id;
function indexOnline(d,online){
 const roster=Object.fromEntries(Object.entries(d.roster).map(([c,list])=>[c,[...list]])),index=new Map(),ids={...(d.studentIds||{})};
 const names=new Map(Object.entries(ids).map(([key,id])=>[personKey(key.split('|')[0],id),key.slice(key.indexOf('|')+1)]));
 const pilots=new Map((online?.students||[]).map(s=>[String(s.id),String(s.class||'')]));
 const offset=day=>{const stamp=Date.parse(day+'T00:00:00Z'),today=Date.parse(d.today+'T00:00:00Z');return Number.isFinite(stamp)?16+Math.round((stamp-today)/86400000):16};
 const kstDay=value=>{const date=new Date(value);return value&&Number.isFinite(+date)?new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).format(date):''};
 for(const p of online?.packages||[]){
  if(!['published','archived'].includes(p.state))continue;
  const cls=String(p.title||'').split(' · Homework · ');
  if(cls.length!==2||!cls[0])continue;
  const c=cls[0];
  for(const r of p.recipients||[]){
   if(r.excused_at)continue;
   const uid=String(r.id||'');let name=names.get(personKey(c,uid));
   if(!name&&c.toLowerCase()==='test'&&pilots.get(uid)?.toLowerCase()==='test'){
    if(!roster[c])roster[c]=[];
    const initial=String(r.name||'Student');name=initial;
    for(let n=2;roster[c].includes(name);n++)name=initial+' ('+n+')';
    roster[c].push(name);ids[c+'|'+name]=uid;names.set(personKey(c,uid),name);
   }
   if(!name)continue;
   const k=personKey(c,uid),list=index.get(k)||[];
   for(const a of r.activities||[]){
    const total=Math.max(0,Number(a.progress?.total)||0),done=Math.min(total,Math.max(0,Number(a.progress?.done)||0));
    const complete=total>0&&done>=total;
    const exact=p.state==='published'&&a.start_mode==='continue'?String(a.native_assignment_id||'').toLowerCase():'';
    if(exact&&list.some(x=>x.nativeId===exact))continue;
    list.push({id:a.id,cls:c,date:offset(p.lesson_date),due:offset(kstDay(p.due_at)),completedAt:complete?r.completed_at:null,archived:p.state==='archived',reviewedAt:r.reviewed_at,app:a.app,title:a.title,total,done,complete,nativeId:exact,online:true,details:[]});
   }
   index.set(k,list);
  }
 }
 return {roster,ids,index};
}
function prepare(d,online){
 if(!d||!d.roster||!d.progress||!Array.isArray(d.assignments)||!Number.isFinite(Date.parse(d.today)))throw Error('Homework data is unavailable.');
 data=d;byClass=new Map();const combined=indexOnline(data,online);onlineByPerson=combined.index;
 for(const a of data.assignments){if(!byClass.has(a.cls))byClass.set(a.cls,[]);byClass.get(a.cls).push(a)}
 const times=new Map();for(const s of data.schedule||[]){const t=String(s.start_time||'').slice(0,5);if(t&&(!times.has(s.class_name)||t<times.get(s.class_name)))times.set(s.class_name,t)}
 const lineRank=c=>{const r=lines.findIndex(l=>l.includes(c));return r<0?3:r};
 const order=Object.keys(combined.roster).sort((a,b)=>(times.get(a)||'99:99').localeCompare(times.get(b)||'99:99')||lineRank(a)-lineRank(b)||a.localeCompare(b));
 people=[];return order.map(c=>({name:c,time:times.get(c)||'',students:[...combined.roster[c]].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(n=>{const key=c+'|'+n,p={index:people.length,c,n,key,uid:combined.ids[key]};people.push(p);return p})}));
}
let groups=[];
function work(p){
 const pr=data.progress[p.key]||{},md=(data.modeData||{})[p.key]||{};
 const online=p.uid?onlineByPerson.get(personKey(p.c,p.uid))||[]:[];
 const linked=new Set(online.map(a=>a.nativeId).filter(Boolean));
 const legacy=(byClass.get(p.c)||[]).filter(a=>!linked.has(String(a.nativeId||'').toLowerCase())&&Object.prototype.hasOwnProperty.call(pr,a.id)).map(a=>{
  const entries=Object.entries(md[a.id]||{}),details=entries.map(([name,done])=>({name,done:Number(done)||0,total:a.total/entries.length}));
  const done=details.length?details.reduce((s,x)=>s+x.done,0):Number(pr[a.id])||0;
  return {...a,details,done,complete:a.total>0&&done>=a.total};
 });
 const all=[...legacy,...online];const latest=Math.max(-Infinity,...all.filter(a=>!a.archived).map(a=>a.date));
 return all.filter(a=>a.archived?period==='all':inPeriod(a.date,latest));
}
function progressBar(as){
 if(!as.length)return '<span class="hwt-none" title="No supported homework in this period">—</span>';
 const percent=Math.round(100*as.reduce((sum,a)=>sum+(a.total>0?Math.max(0,Math.min(1,a.done/a.total)):0),0)/as.length);
 const complete=as.every(a=>a.complete);
 const shown=complete?100:Math.min(99,percent);
 return `<div class="hwt-progress${complete?' complete':''}"><div class="hwt-track" role="progressbar" aria-label="Homework progress" aria-valuenow="${shown}" aria-valuemin="0" aria-valuemax="100"><i style="width:${shown}%"></i></div><strong>${complete?'✓':shown+'%'}</strong></div>`;
}
function detail(p){
 const as=work(p),absent=(data.abs||{})[p.key]||[],makeups=(data.makeups||{})[p.key]||[];
 let out='';
 if(absent.length||makeups.length)out+='<div class="hwt-attendance">'+(absent.length?`<div>Library absence: ${absent.map(fmt).join(', ')}</div>`:'')+makeups.map(m=>`<div>Make-up: ${esc(m.date||'Not scheduled')}${m.status?' · '+esc(m.status):''}</div>`).join('')+'</div>';
 if(!as.length)return out+'<p class="hwt-empty">No homework shown for this period.</p>';
 const days=[...new Set(as.map(a=>a.date))].sort((a,b)=>b-a);
 return out+days.map(d=>{const rows=as.filter(a=>a.date===d).sort((a,b)=>Number(a.complete)-Number(b.complete)||a.due-b.due);return `<div class="hwt-day"><div class="hwt-day-head"><strong>${dateLabel(d)}</strong><span>${rows.filter(a=>a.complete).length}/${rows.length} done</span></div><ul class="hwt-assignments">${rows.map(a=>{
  const due=a.archived?'Archived':a.complete?(a.reviewedAt?'Done · checked':'Done'):a.due<16?'Overdue':a.due===16?'Due today':'Due '+fmt(a.due),tone=a.complete?'complete':a.due<16?'overdue':a.due===16?'today':'pending',missing=a.details.filter(m=>m.done<m.total),unit=a.app==='W'?'words':a.app==='S'?'sentences':'questions';
  const title=String(a.title||'Homework').replace('Oxford Skills World Reading with Writing','Skills World').replace('Oxford Buzz','Buzz');
  return `<li class="hwt-assignment"><div class="hwt-assignment-top"><span class="hwt-mark ${a.complete?'complete':a.done>0?'partial':'pending'}" aria-hidden="true">${a.complete?'✓':a.done>0?'◐':'○'}</span><div class="hwt-task"><strong>${esc(title)}</strong><small>${esc(apps[a.app]||a.app)}</small></div><span class="hwt-due ${tone}">${due}</span></div>${!a.complete?`<div class="hwt-exercises">${missing.length?missing.map(m=>`<div><span>${esc(labels[m.name]||String(m.name).replace(/_/g,' '))}</span><strong>${m.done}/${m.total} ${unit}</strong></div>`).join(''):`<div><span>Exercise progress</span><strong>${a.done}/${a.total}</strong></div>`}</div>`:''}</li>`;
 }).join('')}</ul></div>`}).join('');
}
function row(p){
 const as=work(p),isOpen=opened.has(p.key);
 return `<details class="hwt-child" data-person="${p.index}"${isOpen?' open':''}><summary><div class="hwt-name"><strong>${esc(p.n)}</strong></div>${progressBar(as)}<span class="hwt-chevron">${chevron}</span></summary><div class="hwt-detail">${isOpen?detail(p):''}</div></details>`;
}
function classCard(g){
 return `<details class="panel hwt-class" data-class-name="${esc(g.name)}"${collapsedClasses.has(g.name)?'':' open'}><summary class="panel-head hwt-class-head"><span class="hwt-time">${esc(g.time||'—')}</span><span class="hwt-class-name">${esc(g.name)}</span><span class="hwt-class-chevron">${chevron}</span></summary><div class="hwt-class-body">${g.students.map(row).join('')}${(data.unsupported||{})[g.name]?'<div class="hwt-scope-note">Some homework types are not yet included.</div>':''}</div></details>`;
}
function render(){
 const host=root();if(!host||!data)return;
 host.innerHTML=`<div class="page-head hwt-head"><div><h1>Homework</h1></div><button type="button" class="control hwt-refresh" data-hwt-refresh>Refresh</button></div><div class="hwt-toolbar" role="group" aria-label="Homework period">${periods.map(([id,label])=>`<button type="button" class="control hwt-filter${id===period?' active':''}" data-hwt-period="${id}" aria-pressed="${id===period}">${label}</button>`).join('')}</div><div class="hwt-list">${groups.map(classCard).join('')}</div><p class="hwt-foot">Shows supported earlier assignments and online homework in the selected period. To check off new completions by the day they were done, use Lesson Log → Online homework.</p>`;
}
function setPeriod(v){if(!periods.some(x=>x[0]===v))return;period=v;render()}
function bind(){
 const host=root();if(!host||host.dataset.hwtBound)return;host.dataset.hwtBound='1';
 host.addEventListener('click',e=>{const btn=e.target.closest('[data-hwt-period]');if(btn){setPeriod(btn.dataset.hwtPeriod);return}if(e.target.closest('[data-hwt-refresh]'))void open(true)});
 host.addEventListener('toggle',e=>{const card=e.target;if(card.isConnected===false)return;if(card.matches?.('details.hwt-class')){if(card.open)collapsedClasses.delete(card.dataset.className);else collapsedClasses.add(card.dataset.className);return}if(!card.matches?.('details.hwt-child'))return;const p=people[Number(card.dataset.person)];if(!p)return;if(card.open){opened.add(p.key);card.querySelector('.hwt-detail').innerHTML=detail(p)}else opened.delete(p.key)},true);
}
function clear(){generation++;data=null;onlineByPerson.clear();loading=null;people=[];groups=[];opened.clear();collapsedClasses.clear();const host=root();if(host)host.innerHTML=''}
async function readOnline(){
 let access;try{access=await window.WillenaOnlineHomeworkTrackerAccess?.()}catch{return {data:null,unavailable:true}}
 if(!access)return {data:null,unavailable:false};
 try{
  const {token,url,key}=access;
  const response=await fetch(url,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({p_action:'summary'})});
  const j=await response.json();
  if(!response.ok||!j.allowed||!['owner','viewer'].includes(j.kind))throw Error('Online homework not available');
  if(window.WillenaAPI?.getLocalAccessToken?.()!==token)return {data:null,unavailable:true};
  return {data:j,unavailable:false};
 }catch{return {data:null,unavailable:true}}
}
async function open(force=false){
 const host=root();if(!host)return;bind();
 if(loading)return loading;if(data&&!force){render();return}
 const id=++generation;host.innerHTML='<div class="panel hwt-loading"><div class="empty">Loading homework…</div></div>';
 loading=(async()=>{try{
 const [response,online]=await Promise.all([fetch('/api/homework-mockup-dec16?data=1',{credentials:'same-origin',cache:'no-store'}),readOnline()]);
 if(response.status===401||response.status===403)throw Error('Homework is not available for this account. Sign in again if your session expired.');
 if(!response.ok)throw Error('Could not load homework. Please retry.');
 const result=await response.json();if(id!==generation)return;
 groups=prepare(result,online.data);render();if(online.unavailable)host.querySelector('.hwt-head')?.insertAdjacentHTML('afterend','<p role="status">Online homework did not load. Earlier homework is shown; use Refresh to try again.</p>');
 }catch(e){if(id!==generation)return;data=null;host.innerHTML=`<div class="panel hwt-loading"><div class="empty">${esc(e.message||'Unable to load homework.')}<br><button type="button" class="control hwt-refresh" data-hwt-refresh>Retry</button></div></div>`}finally{if(id===generation)loading=null}})();
 return loading;
}
window.WillenaHomeworkTracker={open,clear};
})();
