(function(){
'use strict';

const REV='AR1.44';
const ACTIVE_VIEW_ID='view-naesin-v2';
const INTERVAL_MS=60000;
 let failures=0,retryAt=0,enabled=true;
let running=false;
let timer=null;
let lastRunAt=0;

function view(){return document.getElementById(ACTIVE_VIEW_ID)}
function isActive(){return !!(window.NaesinV2?.isActive?.()||view()?.classList.contains('active'))}
function canPoll(){return document.visibilityState!=='hidden'&&isActive()}
 function matrixVisible(){const node=view()?.querySelector('#na2Tests');return Boolean(node&&node.getClientRects().length)}

async function refresh(reason='manual'){
  const manual=reason==='manual'||reason==='button';
  if(running||!canPoll()||(!manual&&(Date.now()<retryAt||(lastRunAt&&Date.now()-lastRunAt<INTERVAL_MS))))return false;
  running=true;
  const jobs=[];
  if((manual||matrixVisible())&&typeof window.NaesinV2?.refreshVisibleMatrices==='function')jobs.push(window.NaesinV2.refreshVisibleMatrices());
  if(typeof window.NaesinV2StudentDetail?.refreshCurrent==='function')jobs.push(window.NaesinV2StudentDetail.refreshCurrent());
  if(!jobs.length){running=false;return false;}
  try{
    const results=await Promise.allSettled(jobs);
    if(results.some(r=>r.status==='rejected'||r.value?.error))throw Error('Snapshot unavailable');
    failures=0;retryAt=0;lastRunAt=Date.now();
    window.dispatchEvent(new CustomEvent('naesin-v2:refreshed',{detail:{reason,at:lastRunAt}}));
    return true;
  }catch(error){
    failures++;retryAt=Date.now()+Math.min(300000,INTERVAL_MS*2**(failures-1));
    console.warn('[Naesin V2 Auto Refresh] refresh failed',error);
    return false;
  }finally{running=false}
}

function schedule(){
  if(timer)clearTimeout(timer);
  if(!enabled)return;
  timer=setTimeout(async()=>{
    timer=null;
    try{if(canPoll())await refresh('interval')}finally{schedule()}
  },Math.max(INTERVAL_MS,retryAt-Date.now())+Math.floor(Math.random()*5000));
}
function stop(){enabled=false;if(timer){clearTimeout(timer);timer=null}return true}
function start(){enabled=true;if(!timer)schedule();return true}

function mountRefreshButton(){
  const root=view(),head=root?.querySelector('.na2-head');
  if(!head||head.querySelector('[data-na2-refresh]'))return;
  const add=head.querySelector('#na2Add'),btn=document.createElement('button');
  btn.type='button';btn.className='na2-add na2-refresh';btn.dataset.na2Refresh='1';btn.textContent='↻ 새로고침';
  btn.addEventListener('click',async()=>{if(running)return;const old=btn.textContent;btn.disabled=true;btn.textContent='새로고침 중…';try{await refresh('button')}finally{btn.disabled=false;btn.textContent=old}});
  if(add?.parentElement&&head.contains(add))add.parentElement.insertBefore(btn,add);
  else head.appendChild(btn);
}
function mount(){
  start();
  try{mountRefreshButton()}catch(error){console.warn('[Naesin V2 Auto Refresh] button unavailable',error)}
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&isActive())void refresh('visible')});
  window.addEventListener('naesin-v2:shown',()=>{void refresh('shown')});
  if(canPoll())void refresh('mount');
  window.NaesinV2AutoRefresh={version:REV,intervalMs:INTERVAL_MS,refreshNow:()=>refresh('manual'),start,stop,getLastRunAt:()=>lastRunAt};
  console.info(`[Naesin V2 Auto Refresh] ${REV} mounted (${INTERVAL_MS/1000}s snapshot polling while visible)`);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();