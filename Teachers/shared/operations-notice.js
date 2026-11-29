
import {loadStaffPermissions} from '/Teachers/shared/staff-permissions.js?v=4';
let busy=false,box=null;
function today(){return new Date(Date.now()+9*3600000).toISOString().slice(0,10)}
function mount(rows){
 if(!rows.length){if(box)box.hidden=true;return}
 const main=document.querySelector('main.workspace');if(!main)return;
 if(!box){box=document.createElement('div');box.setAttribute('role','status');box.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;margin:0 0 8px;border:1px solid #d4e2e1;background:#edf4f3;color:#315e65;font:500 12px/1.4 system-ui,sans-serif;border-radius:4px';main.prepend(box)}
 box.replaceChildren();box.hidden=false;const text=document.createElement('span'),first=rows[0],latest=rows.find(r=>r.brief_date===today())||first;
 text.textContent=(latest.brief_date===today()?'오늘':latest.brief_date.slice(5))+' 일일 브리핑 '+(latest.revision>1?'수정됨 · v'+latest.revision:'발행 완료');
 box.append(text);for(const r of rows.slice(0,3)){const link=document.createElement('a');link.href='/Teachers/scheduler/?view=brief&published=1&date='+encodeURIComponent(r.brief_date);link.textContent=(r.brief_date===today()?'오늘':r.brief_date.slice(5))+' 보기'+(r.revision>1?' · v'+r.revision:'');link.style.cssText='color:#315e65;font-weight:650;text-decoration:underline';box.append(link)}
}
async function refresh(){if(busy||document.hidden)return;busy=true;try{const p=await loadStaffPermissions();if((p.scheduler||0)<1){mount([]);return}const headers={};try{const token=localStorage.getItem('sb_access_token')||window.WillenaAPI?.getLocalAccessToken?.();if(token)headers.Authorization='Bearer '+token}catch{}const res=await fetch('/api/scheduler?action=brief-notice',{headers,credentials:'include',cache:'no-store'});if(!res.ok){mount([]);return}const data=await res.json();mount(data.briefings||[])}catch{mount([])}finally{busy=false}}
window.addEventListener('willena:teacher-header-ready',refresh);document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh);refresh();setInterval(refresh,60000);
