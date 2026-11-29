// Shared staff permission resolver. Database is authoritative; do not persist rights in localStorage.
const BASE='https://fiieuiktlsivwfgyivai.supabase.co',KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
export async function staffAccessToken(force=false){
 let t=window.WillenaAPI?.getLocalAccessToken?.()||'';
 let valid=false;try{valid=t.split('.').length===3&&JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000>Date.now()+30000}catch{}
 if(!force&&valid)return t;
 const fn=window.WillenaAPI?.fetch||window.fetch.bind(window);
 const r=await fn('/.netlify/functions/supabase_auth?action=refresh',{credentials:'include',cache:'no-store'}),j=await r.json();
 if(!r.ok||!j.access_token)throw Error('Staff session unavailable');
 window.WillenaAPI?.setLocalTokens?.(j.access_token,j.refresh_token||'');return j.access_token;
}
export async function staffPermissionRpc(name,body={}){
 let token=window.WillenaAPI?.getLocalAccessToken?.()||'';
 const refresh=async()=>{const fn=window.WillenaAPI?.fetch||window.fetch.bind(window);const r=await fn('/.netlify/functions/supabase_auth?action=refresh',{credentials:'include',cache:'no-store'});const j=await r.json();if(!r.ok||!j.access_token)throw Error('Staff session unavailable');window.WillenaAPI?.setLocalTokens?.(j.access_token,j.refresh_token||'');return j.access_token};
 const send=t=>fetch(BASE+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store'});
 if(!token)token=await refresh();let r=await send(token);if(r.status===401)r=await send(await refresh());const j=await r.json().catch(()=>null);if(!r.ok)throw Error(j?.message||'Permissions unavailable');return j;
}
let current=null,pending=null;
export function loadStaffPermissions(force=false){if(!force&&current)return Promise.resolve(current);if(pending)return pending;pending=staffPermissionRpc('willena_staff_permissions_my_v1').then(v=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid permissions response');current=Object.freeze(v);return current}).finally(()=>{pending=null});return pending}
export function hasStaffPermission(feature,level=1){return (current?.[feature]||0)>=level}
export function hideRestrictedNavigation(p,root=document){const rules={'[data-view="makeup"]':'scheduler','[data-view="staff-calendar"]':'staff_calendar','[data-th-library],button[title="Library"]':'library','[data-library-section="makeup"]':'scheduler','[data-view="teachers-manager"]':'staff_management','[data-view="admissions"]':'admissions','[data-view="enquiries"]':'enquiries','[data-view="biweekly"]':'biweekly_reports','a[href*="/Teachers/resources/"]':'teacher_resources','[data-view="monthly-reports"]':'monthly_ai_reports','[data-view="leaderboard"],[data-view="class-leaders"]':'monthly_leaderboard','[data-view="genius-live"]':'genius_live','[data-view="genius-usage"]':'genius_analytics','[data-view="level-tests"]':'level_test_review','[data-view="naesin-v2"]':'naesin_groups'};for(const [selector,key] of Object.entries(rules))for(const el of root.querySelectorAll(selector)){if((p[key]||0)<1){el.hidden=true;el.style.display='none'}}}

export function hideAdminClassSetup(p,root=document){if((p.class_setup||0)<1)for(const el of root.querySelectorAll('[data-view="classes"]')){el.hidden=true;el.style.display='none'}}
