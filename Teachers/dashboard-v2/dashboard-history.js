(()=>{
'use strict';
let restoring=false;
let ready=false,started=false,queued=false,lastRoute='';

const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];

function activeView(){
  const view=$('.view.active');
  return view?.id?.startsWith('view-')?view.id.slice(5):'students';
}
function activeTab(){return document.querySelector('[data-students-tab][aria-selected="true"]')?.dataset.studentsTab==='live'?'live':'tracking'}
function baseState(){
  const view=activeView();
  return {teacherDashboard:true,view,tab:view==='students'?activeTab():null,drawer:null};
}
function routeKey(s){return s.view+'|'+(s.view==='students'?(s.tab||'tracking'):'')}
function isEmbedded(){return document.documentElement.classList.contains('willena-calendar-embed')}
function urlFor(view,tab){
  const u=new URL(location.href);
  u.searchParams.set('view',view||'students');
  if(view==='students')u.searchParams.set('tab',tab==='live'?'live':'tracking');else u.searchParams.delete('tab');
  return u.pathname+u.search+u.hash;
}
function stateUrl(s){return isEmbedded()?location.href:urlFor(s.view,s.tab)}
function sameDrawer(a,b){
  if(!a&&!b)return true;
  if(!a||!b||a.type!==b.type)return false;
  const keys=new Set([...Object.keys(a),...Object.keys(b)]);
  for(const k of keys){if(String(a[k]??'')!==String(b[k]??''))return false}
  return true;
}
function pushState(next){
  const cur=history.state&&history.state.teacherDashboard?history.state:baseState();
  if(routeKey(cur)===routeKey(next)&&sameDrawer(cur.drawer,next.drawer))return;
  history.pushState(next,'',stateUrl(next));
}
function pushView(){
  if(restoring||!started)return;
  const next=baseState(),key=routeKey(next);
  if(key===lastRoute)return;
  lastRoute=key;
  pushState(next);
}
function pushDrawer(type,payload={}){
  if(restoring||!started||!type)return;
  pushView();
  pushState({...baseState(),drawer:{type,...payload}});
}
function replaceDrawer(type,payload={}){
  if(restoring||!started||!type)return;
  pushView();
  const cur=history.state&&history.state.teacherDashboard?history.state:baseState();
  const next={...baseState(),drawer:{type,...payload}};
  if(routeKey(cur)===routeKey(next)&&sameDrawer(cur.drawer,next.drawer))return;
  if(cur.drawer?.type===type)history.replaceState(next,'',stateUrl(next));
  else pushState(next);
}
function closeStudentDirect(){window.TeacherStudentDrawer?.close?.()}
function closeGrammarDirect(){window.GrammarFoundationTeacher?.close?.()}
function closeNaesinDirect(){window.NaesinV2StudentDetail?.closeImmediate?.()}
function closeAllExcept(type){
  if(type!=='student')closeStudentDirect();
  if(type!=='grammar')closeGrammarDirect();
  if(type!=='naesin')closeNaesinDirect();
}
function requestClose(type){
  if(restoring)return false;
  const cur=history.state;
  if(cur?.teacherDashboard&&cur.drawer?.type===type){history.back();return true}
  if(type==='student')closeStudentDirect();
  if(type==='grammar')closeGrammarDirect();
  if(type==='naesin')closeNaesinDirect();
  return true;
}
function sourceButtons(view){
  return $$('[data-view]').filter(b=>b.dataset.view===view&&b.matches('.rail .nav,.mobile-tabs .mobile-tab'));
}
function availableButton(view){return sourceButtons(view).find(b=>!b.hidden&&b.style.display!=='none'&&!b.disabled)}
function openView(view,{tab=null,force=false}={}){
  const target=$('#view-'+CSS.escape(view||'students'));
  if(!target)return false;
  const btn=availableButton(view);
  // Reuse the actual visible/authorized navigation control; an URL never changes permissions.
  if(!btn&&!(view==='class-leaders'&&availableButton('leaderboard')))return false;
  if(!target.classList.contains('active')||force){
    if(btn)btn.click();
    else if(typeof window.switchView==='function')window.switchView(view);
  }
  if(view==='students'&&tab&&typeof window.openStudentsSubtab==='function')window.openStudentsSubtab(tab);
  return true;
}
function waitForView(view,timeout=4000){
  if(activeView()===view)return Promise.resolve(true);
  return new Promise(resolve=>{
    let timer=0;
    const done=()=>{observer.disconnect();clearTimeout(timer);resolve(activeView()===view)};
    const observer=new MutationObserver(()=>{if(activeView()===view)done()});
    observer.observe($('.workspace')||document.body,{attributes:true,subtree:true,attributeFilter:['class']});
    timer=setTimeout(done,timeout);
  })
}
function start(){
  if(started)return;
  started=true;
  const next=baseState();
  lastRoute=routeKey(next);
  history.replaceState(next,'',stateUrl(next));
}
async function restore(state){
  const next=state?.teacherDashboard?state:baseState();
  restoring=true;
  try{
    const target=next.view||'students';
    const opened=openView(target,{tab:next.tab||'tracking'})&&await waitForView(target);
    if(!opened)openView('students',{tab:'tracking'});
    lastRoute=routeKey(baseState());
    if(!opened&&!isEmbedded())history.replaceState(baseState(),'',stateUrl(baseState()));
    const d=opened?(next.drawer||null):null;
    closeAllExcept(d?.type);
    if(!d)return;
    if(d.type==='student'&&d.studentId)await window.TeacherStudentDrawer?.open?.(d.studentId);
    else if(d.type==='grammar'&&d.studentId){
      window.GrammarFoundationTeacher?.openView?.();
      await window.GrammarFoundationTeacher?.openStudent?.(d.studentId);
    }else if(d.type==='naesin'&&d.studentId&&d.planId){
      await window.NaesinV2StudentDetail?.open?.(d.studentId,d.planId,d.groupId||null);
    }
  }finally{
    setTimeout(()=>{restoring=false},0);
  }
}
function init(){
  if(ready)return;ready=true;
  // Native buttons, dynamically mounted tools, and programmatic view transitions all share one URL history.
  const workspace=$('.workspace');
  if(workspace)new MutationObserver(records=>{
    if(!started||restoring||queued||!records.some(r=>r.target instanceof Element&&r.target.matches('.view,[data-students-tab]')))return;
    queued=true;
    queueMicrotask(()=>{queued=false;if(!restoring)pushView()});
  }).observe(workspace,{subtree:true,attributes:true,attributeFilter:['class','aria-selected']});
  window.addEventListener('popstate',e=>{if(started)void restore(e.state)});
}
window.TeacherHistory={pushDrawer,replaceDrawer,requestClose,isRestoring:()=>restoring,restore,start,openView,waitForView,urlFor};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();