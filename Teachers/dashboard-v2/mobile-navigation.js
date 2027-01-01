
(()=>{
'use strict';
// Categories reuse native, role-gated buttons. No second map of permissions or tool loaders.
const groups=[
 {id:'teach',label:'Teach',title:'Teaching',icon:'<path d="M4 4h16v13H4zM8 21h8m-4-4v4M8 8h8m-8 4h5"/>',views:['lesson-log','assignments','homework-tracker','writing-genius','genius-live','teacher-resources']},
 {id:'track',label:'Students',title:'Students & tracking',icon:'<path d="M4 20v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2M16 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0z"/>',views:['students','classes','leaderboard','class-leaders','monthly-reports','genius-usage','app-adoption','level-tests','worlds-beyond-stats','phonics-genius-stats','exam-trap-tracker']},
 {id:'study',label:'Study',title:'Curriculum & study',icon:'<path d="M12 6v15M3 4h4a5 5 0 0 1 5 5 5 5 0 0 1 5-5h4v15h-4a5 5 0 0 0-5 3 5 5 0 0 0-5-3H3z"/>',views:['vocab','sentence-genius','free-talking-genius','grammar-foundations','grammar-books','naesin-v2','curriculum','class-curriculum','achievement-tests']},
 {id:'games',label:'Games',title:'Games & app tracking',icon:'<path d="M7 8h10c3 0 5 3 5 7v2c0 3-2 4-4 2l-3-3H9l-3 3c-2 2-4 1-4-2v-2c0-4 2-7 5-7zM6 13h4m-2-2v4m7-1h.01m3-2h.01"/>',views:['puzzles','english-arcade','genius-apps','apps']},
 {id:'tools',label:'Tools',title:'Operations & tools',icon:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M19 5l-3 3m-8 8-3 3"/><circle cx="12" cy="12" r="5"/>',views:['scheduler','staff-calendar','utilities','makeup']}
];
const labels={students:'Student tracking',classes:'Class overview',leaderboard:'Leaderboard','class-leaders':'Leaders by class','lesson-log':'Lesson Log',assignments:'Work / Assignments','homework-tracker':'Homework','monthly-reports':'Monthly Reports','teacher-resources':'Teacher Resources','genius-live':'Genius Live','vocab':'Word Genius','sentence-genius':'Sentence Genius','writing-genius':'Writing Genius','free-talking-genius':'Free Talking Genius','grammar-foundations':'Grammar Foundations','grammar-books':'Grammar Books','naesin-v2':'Exam Prep','achievement-tests':'Achievement Tests','worlds-beyond-stats':'Worlds Beyond','phonics-genius-stats':'Phonics Genius','app-adoption':'App Adoption','english-arcade':'English Arcade','apps':'Apps','staff-calendar':'Willena Calendar','scheduler':'Scheduler','utilities':'Utilities','puzzles':'Puzzles'};
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const viewOf=b=>b.dataset.view;
const allowed=b=>!b.hidden&&b.style.display!=='none'&&!b.disabled;
const active=()=>$('.view.active')?.id?.slice(5)||'students';
const currentTab=()=> $('[data-students-tab][aria-selected="true"]')?.dataset.studentsTab==='live'?'live':'tracking';
const categoryFor=view=>groups.find(g=>g.views.includes(view))||(view?.includes('genius')?groups[2]:groups[4]);
let openId='',selectedButton=null,bar,sheet,backdrop,menuTitle,toolList,scheduled=false;
function entries(){
 const map=new Map();
 for(const b of $$('.rail .nav[data-view],.mobile-tabs .mobile-tab[data-view]')){
  if(!allowed(b))continue;
  const view=viewOf(b),target=$('#view-'+CSS.escape(view));
  if(!target||map.has(view))continue;
  const label=labels[view]||b.title||b.querySelector('span:last-child')?.textContent.trim()||b.textContent.trim()||view;
  map.set(view,{view,label,button:b});
  if(view==='students')map.set('students:live',{view,tab:'live',label:'Live Classroom',button:b});
  if(view==='leaderboard'&&$('#view-class-leaders'))map.set('class-leaders',{view:'class-leaders',label:labels['class-leaders']});
 }
 return [...map.values()];
}
function localUrl(view,tab){
 const params=new URLSearchParams();
 params.set('view',view);
 if(view==='students')params.set('tab',tab==='live'?'live':'tracking');
 return '/Teachers/?'+params.toString();
}
function dismiss(returnFocus=true){
 if(!openId)return;
 openId='';
 sheet.hidden=true;backdrop.hidden=true;
 for(const b of bar.querySelectorAll('[data-category]'))b.setAttribute('aria-expanded','false');
 if(returnFocus)selectedButton?.focus();
 selectedButton=null;
}
function navigate(entry){
 const view=entry.view;
 dismiss(true);
 if(window.TeacherHistory?.openView){
  const ok=window.TeacherHistory.openView(view,{tab:view==='students'?(entry.tab||'tracking'):null});
  if(!ok)return;
 }else if(entry.button){
  entry.button.click();
  if(view==='students')window.openStudentsSubtab?.(entry.tab||'tracking');
 }
}
function sync(){
 scheduled=false;
 if(!bar)return;
 const view=active(),tab=currentTab(),items=entries(),current=categoryFor(view);
 for(const b of bar.querySelectorAll('[data-category]')){
  const group=groups.find(g=>g.id===b.dataset.category);
  b.classList.toggle('is-current',group===current);
  b.setAttribute('aria-current',group===current?'true':'false');
  b.setAttribute('aria-expanded',String(openId===group.id));
  b.disabled=!items.some(i=>categoryFor(i.view)===group);
 }
 if(!openId)return;
 const group=groups.find(g=>g.id===openId),listed=items.filter(i=>categoryFor(i.view)===group);
 const rank=i=>{const n=group.views.indexOf(i.view);return n<0?999:n}
 listed.sort((a,b)=>rank(a)-rank(b));
 if(!listed.length){dismiss();return}
 menuTitle.textContent=group.title;
 const signature=listed.map(i=>i.view+':'+(i.tab||'')+':'+i.label).join('|')+'|'+view+'|'+tab;
 if(toolList.dataset.signature===signature)return;
 toolList.dataset.signature=signature;
 const frag=document.createDocumentFragment();
 for(const i of listed){
  const a=document.createElement('a');
  a.href=localUrl(i.view,i.tab);a.className='teacher-mobile-tool';
  a.textContent=i.label;
  if(i.view===view&&(i.view!=='students'||(i.tab||'tracking')===tab))a.setAttribute('aria-current','page');
  a.addEventListener('click',e=>{
   if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   e.preventDefault();navigate(i);
  });
  frag.append(a);
 }
 toolList.replaceChildren(frag);
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
function show(group,button){
 if(openId===group.id){dismiss();return}
 openId=group.id;selectedButton=button;
 sheet.hidden=false;backdrop.hidden=false;sync();
 toolList.querySelector('a[aria-current="page"],a')?.focus();
}
function wireHeader(){
 const header=$('.teacher-header');if(!header)return;
 const live=$('#liveNowLaunch'),actions=$('.th-actions',header),menu=$('.th-menu-mount',header);
 if(live&&actions&&menu&&live.parentElement!==actions)actions.insertBefore(live,menu);
}
function boot(){
 const old=$('.mobile-tabs');
 if(!old||document.documentElement.classList.contains('willena-calendar-embed'))return;
 bar=document.createElement('nav');bar.className='teacher-mobile-nav';bar.setAttribute('aria-label','Teacher categories');
 sheet=document.createElement('section');sheet.className='teacher-mobile-sheet';sheet.id='teacherMobileTools';sheet.hidden=true;sheet.setAttribute('aria-label','Category tools');
 const heading=document.createElement('div');heading.className='teacher-mobile-sheet-head';menuTitle=document.createElement('strong');
 const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Close category');close.onclick=()=>dismiss();
 heading.append(menuTitle,close);toolList=document.createElement('div');toolList.className='teacher-mobile-tool-list';sheet.append(heading,toolList);
 backdrop=document.createElement('button');backdrop.className='teacher-mobile-backdrop';backdrop.type='button';backdrop.hidden=true;backdrop.setAttribute('aria-label','Close category menu');backdrop.tabIndex=-1;backdrop.onclick=()=>dismiss();
 for(const group of groups){
  const b=document.createElement('button');b.type='button';b.dataset.category=group.id;b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',sheet.id);
  b.innerHTML='<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+group.icon+'</svg><span>'+group.label+'</span>';
  b.onclick=()=>show(group,b);bar.append(b);
 }
 old.after(backdrop,sheet,bar);
 document.documentElement.classList.add('teacher-mobile-ready');
 const options={subtree:true,childList:true,attributes:true,attributeFilter:['hidden','style','class','disabled']};
 new MutationObserver(schedule).observe(old,options);
 const rail=$('.rail');if(rail)new MutationObserver(schedule).observe(rail,options);
 const ws=$('.workspace');if(ws)new MutationObserver(records=>{
  if(records.some(r=>r.target instanceof Element&&r.target.matches('.view,[data-students-tab]')))schedule()
 }).observe(ws,{subtree:true,attributes:true,attributeFilter:['class','aria-selected']});
 window.addEventListener('willena:teacher-header-ready',wireHeader);
 wireHeader();
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('.teacher-header a.th-brand,.teacher-header a[data-th-teacher]');
  if(!a||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!window.TeacherHistory?.openView)return;
  if(window.TeacherHistory.openView('students',{tab:'tracking'})){e.preventDefault();dismiss(false)}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&openId){e.preventDefault();dismiss()}});
 window.addEventListener('popstate',()=>{dismiss(false);schedule()});
 window.matchMedia('(min-width:701px)').addEventListener?.('change',e=>{if(e.matches)dismiss(false)});
 sync();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
