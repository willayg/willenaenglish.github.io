(function native(){
'use strict';
const root=()=>document.getElementById('homeworkTrackerRoot');
const periods=[['recent','Most recent'],['week','This week'],['month','This month'],['all','All']];
const lines=[['Brown','New York','Sydney','Cambridge','Oxford'],['Stanford','Hawaii','Berkeley','Yale','MIT'],['Manchester','Boston','Chicago','Princeton','Pre-Harvard']];
const apps={W:'Word Genius',S:'Sentence Genius',G:'Grammar Genius'};
const labels={quiz:'Vocabulary quiz',speaking:'Speaking',spelling_test:'Spelling test',spelling_coach:'Spelling practice',coach:'Sentence practice',unscramble:'Word order',choose:'Choose the answer',check:'Right or Wrong?',hunt:'Spot the Mistake',translate:'Translation',typing:'Typing',listen:'Listening'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const chevron='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
let data=null,period='recent',loading=null,generation=0,people=[],opened=new Set();
let byClass=new Map();
const dateAt=d=>new Date(Date.parse(data.today+'T00:00:00Z')+(d-16)*86400000);
const fmt=d=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(dateAt(d));
const dateLabel=d=>new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'}).format(dateAt(d));
const offsetToday=16;
const todayDate=()=>dateAt(offsetToday);
function inPeriod(d,latest){return period==='recent'?d===latest:period==='week'?d>=16-(todayDate().getUTCDay()+6)%7:period==='month'?d>=17-todayDate().getUTCDate():true}
function prepare(d){
 if(!d||!d.roster||!d.progress||!Array.isArray(d.assignments)||!Number.isFinite(Date.parse(d.today)))throw Error('Homework data is unavailable.');
 data=d;byClass=new Map();
 for(const a of data.assignments){if(!byClass.has(a.cls))byClass.set(a.cls,[]);byClass.get(a.cls).push(a)}
 const times=new Map();for(const s of data.schedule||[]){const t=String(s.start_time||'').slice(0,5);if(t&&(!times.has(s.class_name)||t<times.get(s.class_name)))times.set(s.class_name,t)}
 const lineRank=c=>{const r=lines.findIndex(l=>l.includes(c));return r<0?3:r};
 const order=Object.keys(data.roster).sort((a,b)=>(times.get(a)||'99:99').localeCompare(times.get(b)||'99:99')||lineRank(a)-lineRank(b)||a.localeCompare(b));
 people=[];return order.map(c=>({name:c,time:times.get(c)||'',students:[...data.roster[c]].sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})).map(n=>{const key=c+'|'+n,p={index:people.length,c,n,key};people.push(p);return p})}));
}
let groups=[];
function work(p){
 const pr=data.progress[p.key]||{},md=(data.modeData||{})[p.key]||{};
 const all=(byClass.get(p.c)||[]).filter(a=>Object.prototype.hasOwnProperty.call(pr,a.id));
 const latest=Math.max(-Infinity,...all.map(a=>a.date));
 return all.filter(a=>inPeriod(a.date,latest)).map(a=>{
  const entries=Object.entries(md[a.id]||{}),details=entries.map(([name,done])=>({name,done:Number(done)||0,total:a.total/entries.length}));
  const done=details.length?details.reduce((s,x)=>s+x.done,0):Number(pr[a.id])||0;
  return {...a,details,done,complete:a.total>0&&done>=a.total};
 });
}
function last(p,as){
 const recorded=(data.lastWork||{})[p.key]||{};
 const ts=[...new Set(as.map(a=>a.date))].map(d=>recorded[d]).filter(s=>s&&Number.isFinite(Date.parse(s))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0];
 if(!ts)return {label:as.length?'No recorded activity':'No homework shown',time:''};
 const date=new Date(ts),parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 const get=k=>parts.find(p=>p.type===k)?.value;
 const key=[get('year'),get('month'),get('day')].join('-');
 const yesterday=dateAt(15).toISOString().slice(0,10);
 const day=key===data.today?'Today':key===yesterday?'Yesterday':new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'Asia/Seoul'}).format(date);
 return {label:'Last done',time:day+' · '+new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Seoul'}).format(date)};
}
function detail(p){
 const as=work(p),absent=(data.abs||{})[p.key]||[],makeups=(data.makeups||{})[p.key]||[];
 let out='';
 if(absent.length||makeups.length)out+='<div class="hwt-attendance">'+(absent.length?`<div>Library absence: ${absent.map(fmt).join(', ')}</div>`:'')+makeups.map(m=>`<div>Make-up: ${esc(m.date||'Not scheduled')}${m.status?' · '+esc(m.status):''}</div>`).join('')+'</div>';
 if(!as.length)return out+'<p class="hwt-empty">No homework shown for this period.</p>';
 const days=[...new Set(as.map(a=>a.date))].sort((a,b)=>b-a);
 return out+days.map(d=>{const rows=as.filter(a=>a.date===d).sort((a,b)=>Number(a.complete)-Number(b.complete)||a.due-b.due);return `<div class="hwt-day"><div class="hwt-day-head"><strong>${dateLabel(d)}</strong><span>${rows.filter(a=>a.complete).length}/${rows.length} done</span></div><ul class="hwt-assignments">${rows.map(a=>{
  const due=a.complete?'Done':a.due<16?'Overdue':a.due===16?'Due today':'Due '+fmt(a.due),tone=a.complete?'complete':a.due<16?'overdue':a.due===16?'today':'pending',missing=a.details.filter(m=>m.done<m.total),unit=a.app==='W'?'words':a.app==='S'?'sentences':'questions';
  const title=String(a.title||'Homework').replace('Oxford Skills World Reading with Writing','Skills World').replace('Oxford Buzz','Buzz');
  return `<li class="hwt-assignment"><div class="hwt-assignment-top"><span class="hwt-mark ${a.complete?'complete':a.done>0?'partial':'pending'}" aria-hidden="true">${a.complete?'✓':a.done>0?'◐':'○'}</span><div class="hwt-task"><strong>${esc(title)}</strong><small>${esc(apps[a.app]||a.app)}</small></div><span class="hwt-due ${tone}">${due}</span></div>${!a.complete?`<div class="hwt-exercises">${missing.length?missing.map(m=>`<div><span>${esc(labels[m.name]||String(m.name).replace(/_/g,' '))}</span><strong>${m.done}/${m.total} ${unit}</strong></div>`).join(''):`<div><span>Exercise progress</span><strong>${a.done}/${a.total}</strong></div>`}</div>`:''}</li>`;
 }).join('')}</ul></div>`}).join('');
}
function row(p){
 const as=work(p),l=last(p,as),ab=(data.abs||{})[p.key]||[],isOpen=opened.has(p.key);
 return `<details class="hwt-child" data-person="${p.index}"${isOpen?' open':''}><summary><div class="hwt-name"><strong>${esc(p.n)}</strong>${ab.length?`<small class="hwt-absence">Absent ${ab.map(fmt).join(', ')}</small>`:''}</div><div class="hwt-last"><small>${esc(l.label)}</small>${l.time?`<strong>${esc(l.time)}</strong>`:''}</div><span class="hwt-chevron">${chevron}</span></summary><div class="hwt-detail">${isOpen?detail(p):''}</div></details>`;
}
function render(){
 const host=root();if(!host||!data)return;
 host.innerHTML=`<div class="page-head hwt-head"><div><h1>Homework Tracker</h1><div class="panel-sub">${period==='recent'?'Latest homework for each student':period==='week'?'Homework given since Monday':period==='month'?'Homework given this month':'All active homework'}</div></div><button type="button" class="control hwt-refresh" data-hwt-refresh>Refresh</button></div><div class="hwt-toolbar" role="group" aria-label="Homework period">${periods.map(([id,label])=>`<button type="button" class="control hwt-filter${id===period?' active':''}" data-hwt-period="${id}" aria-pressed="${id===period}">${label}</button>`).join('')}</div><div class="hwt-list">${groups.map(g=>`<section class="panel hwt-class"><header class="panel-head"><span class="hwt-time">${esc(g.time||'—')}</span><h2>${esc(g.name)}</h2><span class="count-pill">${g.students.length} students</span></header>${g.students.map(row).join('')}${(data.unsupported||{})[g.name]?'<div class="hwt-scope-note">Some homework types are not yet included.</div>':''}</section>`).join('')}</div><p class="hwt-foot">Times follow the library timetable. Last done means the latest recorded successful homework exercise. Only supported active homework is shown; attendance covers the last eight days.</p>`;
}
function setPeriod(v){if(!periods.some(x=>x[0]===v))return;period=v;render()}
function bind(){
 const host=root();if(!host||host.dataset.hwtBound)return;host.dataset.hwtBound='1';
 host.addEventListener('click',e=>{const btn=e.target.closest('[data-hwt-period]');if(btn){setPeriod(btn.dataset.hwtPeriod);return}if(e.target.closest('[data-hwt-refresh]'))void open(true)});
 host.addEventListener('toggle',e=>{const card=e.target;if(!card.matches?.('details.hwt-child'))return;const p=people[Number(card.dataset.person)];if(!p)return;if(card.open){opened.add(p.key);card.querySelector('.hwt-detail').innerHTML=detail(p)}else opened.delete(p.key)},true);
}
function clear(){generation++;data=null;loading=null;people=[];groups=[];opened.clear();const host=root();if(host)host.innerHTML=''}
async function open(force=false){
 const host=root();if(!host)return;bind();
 if(loading)return loading;if(data&&!force){render();return}
 const id=++generation;host.innerHTML='<div class="panel hwt-loading"><div class="empty">Loading homework…</div></div>';
 loading=(async()=>{try{
 const response=await fetch('/api/homework-mockup-dec16?data=1',{credentials:'same-origin',cache:'no-store'});
 if(response.status===401||response.status===403)throw Error('Homework Tracker is not available for this account. Sign in again if your session expired.');
 if(!response.ok)throw Error('Could not load homework. Please retry.');
 const result=await response.json();if(id!==generation)return;
 groups=prepare(result);render();
 }catch(e){if(id!==generation)return;data=null;host.innerHTML=`<div class="panel hwt-loading"><div class="empty">${esc(e.message||'Unable to load homework.')}<br><button type="button" class="control hwt-refresh" data-hwt-refresh>Retry</button></div></div>`}finally{if(id===generation)loading=null}})();
 return loading;
}
window.WillenaHomeworkTracker={open,clear};
})();
