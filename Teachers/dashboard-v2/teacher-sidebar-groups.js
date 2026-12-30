(function groupedNav(){
'use strict';
const groups=[
 {id:'teaching',label:'Teaching',icon:'<path d="M14 22v-4a2 2 0 0 0-4 0v4"/><path d="M18 10h2a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2"/><path d="M18 5v17"/><path d="m4 6 8-4 8 4"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>',views:['lesson-log','scheduler','homework-tracker','assignments','teacher-resources','writing-genius','genius-live']},
 {id:'tracking',label:'Tracking',icon:'<path d="M8 20V10"/><path d="M12 20V4"/><path d="M16 20v-6"/>',views:['students','classes','monthly-reports','leaderboard','class-leaders','genius-usage','exam-trap-tracker','worlds-beyond-stats','phonics-genius-stats','level-tests']},
 {id:'curriculum',label:'Curriculum',icon:'<path d="M12 7v14"/><path d="M3 18V5a1 1 0 0 1 1-1h3a5 5 0 0 1 5 5 5 5 0 0 1 5-5h3a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-4a4 4 0 0 0-4 2 4 4 0 0 0-4-2H4a1 1 0 0 1-1-1Z"/>',views:['genius-apps','class-curriculum','curriculum','vocab','sentence-genius','free-talking-genius','grammar-foundations','naesin-v2','achievement-tests','puzzles','english-arcade','apps']},
 {id:'operations',label:'Operations',icon:'<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.09a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.09a2 2 0 0 1 1 1.74v.5a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.09a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.09a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.09a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',views:['utilities','staff-calendar','makeup']}
];
const defaultOpen=['teaching','tracking'];
function groupFor(button){const v=button.dataset.view;return groups.find(g=>g.views.includes(v))||(v?.includes('genius')?groups[2]:groups[3])}
function accountKey(){try{const token=window.WillenaAPI?.getLocalAccessToken?.();if(!token)return '';const payload=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return typeof payload.sub==='string'&&/^[a-f0-9-]{36}$/i.test(payload.sub)?'willena.teacher.rail.groups.v1:'+payload.sub:''}catch{return ''}}
function boot(){
 const rail=document.querySelector('.layout > .rail');if(!rail||rail.dataset.groupedNav==='1')return;rail.dataset.groupedNav='1';
 const headings=new Map();let storageKey='',expanded=new Set(defaultOpen),lastActive='',queued=false;
 const visible=el=>!el.hidden&&el.style.display!=='none';
 function persist(){try{if(storageKey)localStorage.setItem(storageKey,JSON.stringify([...expanded]))}catch{}}
 function restore(){const k=accountKey();if(!k||k===storageKey)return;storageKey=k;expanded=new Set(defaultOpen);try{const value=JSON.parse(localStorage.getItem(k));if(Array.isArray(value))expanded=new Set(value.filter(v=>groups.some(g=>g.id===v)))}catch{}lastActive=''}
 function make(g){const h=document.createElement('button');h.type='button';h.className='teacher-group-heading';h.dataset.groupId=g.id;h.title=g.label;
 h.innerHTML='<svg class="tg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+g.icon+'</svg><span class="tg-label">'+g.label+'</span><span class="tg-alerts"><span class="tg-pill tg-red" hidden></span><span class="tg-pill tg-amber" hidden></span></span><svg class="tg-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
 h.addEventListener('click',()=>{if(expanded.has(g.id))expanded.delete(g.id);else expanded.add(g.id);persist();sync()});headings.set(g.id,h);return h}
 const setAttr=(el,k,v)=>{if(el.getAttribute(k)!==v)el.setAttribute(k,v)};
 const setHidden=(el,v)=>{if(el.hidden!==v)el.hidden=v};
 function badgeNumber(el){const s=el.textContent.trim();if(s==='99+')return 100;return /^\d+$/.test(s)?Number(s):0}
 function countAlerts(items){let red=0,amber=0;for(const item of items.filter(visible)){for(const n of item.querySelectorAll('.whn-badge,.wg-feedback-count')){if(!visible(n))continue;if(n.classList.contains('whn-amber'))amber+=badgeNumber(n);else red+=badgeNumber(n)}}return {red,amber}}
 function sync(){
  restore();
  const buttons=[...rail.querySelectorAll(':scope > .nav[data-view]')];const active=buttons.find(b=>b.classList.contains('active')&&visible(b));if(active?.dataset.view!==lastActive){lastActive=active?.dataset.view||'';if(active){expanded.add(groupFor(active).id);persist()}}
  const desired=[];
  for(const g of groups){const h=headings.get(g.id)||make(g);const items=buttons.filter(b=>groupFor(b)===g).sort((a,b)=>{const rank=v=>{const i=g.views.indexOf(v);return i<0?999:i};return rank(a.dataset.view)-rank(b.dataset.view)});desired.push(h,...items);const open=expanded.has(g.id);setHidden(h,!items.some(visible));setAttr(h,'aria-expanded',String(open));h.classList.toggle('tg-active',!!active&&groupFor(active)===g);const counts=countAlerts(items);for(const tone of ['red','amber']){const pill=h.querySelector('.tg-'+tone),n=counts[tone];setHidden(pill,open||!n);const val=n>99?'99+':String(n);if(pill.textContent!==val)pill.textContent=val;setAttr(pill,'aria-label',val+(tone==='red'?' red alerts':' amber alerts'))}
   for(const item of items){item.classList.toggle('tg-child',true);item.classList.toggle('tg-folded',!open)}
  }
  const current=[...rail.children].filter(el=>el.classList.contains('teacher-group-heading')||el.matches('.nav[data-view]'));if(current.length!==desired.length||desired.some((el,i)=>current[i]!==el)){const spacer=rail.querySelector(':scope > .rail-spacer');for(const el of desired)rail.insertBefore(el,spacer||null)}
 }
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;sync()})}
 sync();new MutationObserver(schedule).observe(rail,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class','hidden','style']});window.addEventListener('willena:teacher-header-ready',schedule);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
