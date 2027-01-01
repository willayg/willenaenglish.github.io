(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const far=$('#far'),mid=$('#mid'),near=$('#near');
let currentUserId='',dashboardAccount=null,overviewPending=null,lastOverviewAt=0,lastFocus=0,overviewTimer=0,currentScope='global',currentPeriod='month',currentMetric='super',visibleCount=5,currentData=null,leaderRequest=0,renderedQuery='';
const classCache=new Map(),globalCache=new Map();
function addShapes(layer,specs){if(!layer)return;specs.forEach(([type,x,y,size,color,rot=0])=>{const e=document.createElement('span');e.className=`shape ${type}`;e.style.left=x+'%';e.style.top=y+'px';e.style.width=size+'px';e.style.height=(type==='pillshape'?Math.max(14,Math.round(size*.28)):size)+'px';if(type==='ringshape'||type==='plusshape')e.style.color=color;else e.style.background=color;if(rot)e.style.transform=`rotate(${rot}deg)`;layer.appendChild(e)})}
addShapes(far,[['circle',5,80,14,'#ff9bc5'],['pillshape',46,118,38,'#a9c4ff',12],['ringshape',88,150,28,'#82dfe5'],['diamond',18,210,16,'#b7afff'],['circle',54,245,10,'#9fe6bf'],['plusshape',76,275,20,'#ffd76f'],['ringshape',32,312,20,'#ffb9d7'],['circle',72,340,12,'#9fe6bf'],['diamond',92,378,13,'#72dce3'],['pillshape',11,410,54,'#ffd76f',-15],['circle',48,448,11,'#b7afff'],['ringshape',86,470,24,'#ff9bc5'],['plusshape',6,505,16,'#82dfe5'],['diamond',34,540,14,'#72dce3'],['pillshape',72,566,40,'#9fe6bf',8],['plusshape',64,600,18,'#9b8cff'],['circle',8,665,16,'#a9c4ff'],['ringshape',47,696,18,'#ffd76f'],['diamond',89,730,18,'#ffb9d7'],['circle',58,760,10,'#82dfe5'],['ringshape',20,790,26,'#9fe6bf'],['pillshape',43,824,44,'#a9c4ff',-11],['plusshape',77,860,18,'#72dce3'],['diamond',13,895,12,'#b7afff'],['circle',82,930,13,'#ffd76f'],['ringshape',54,962,20,'#72dce3'],['pillshape',28,990,46,'#ff9bc5',20],['plusshape',91,1028,16,'#9fe6bf'],['diamond',72,1060,16,'#b7afff'],['circle',18,1098,11,'#ffb9d7'],['circle',62,1130,12,'#82dfe5'],['pillshape',38,1164,42,'#ffd76f',10],['ringshape',9,1200,24,'#ffd76f'],['diamond',49,1236,14,'#72dce3'],['plusshape',87,1270,20,'#ff9bc5']]);
addShapes(mid,[['circle',4,170,34,'#ff92bc'],['diamond',50,205,20,'#a9c4ff'],['ringshape',84,240,46,'#72dce3'],['pillshape',8,278,68,'#9fe6bf',-10],['diamond',24,315,24,'#ffd76f'],['circle',52,348,24,'#ffb9d7'],['plusshape',71,380,30,'#9b8cff'],['ringshape',91,414,34,'#ffd76f'],['circle',60,445,28,'#9fe6bf'],['diamond',35,486,22,'#72dce3'],['pillshape',7,525,82,'#a9c4ff',15],['plusshape',48,558,24,'#9fe6bf'],['diamond',88,590,26,'#ff9ec7'],['circle',62,626,26,'#ffd76f'],['ringshape',15,665,40,'#8fe3e8'],['pillshape',77,700,72,'#b7afff',12],['plusshape',60,735,28,'#ffd76f'],['diamond',29,774,20,'#72dce3'],['circle',87,815,38,'#9fe6bf'],['ringshape',8,852,34,'#ff92bc'],['diamond',67,890,28,'#ff9ec7'],['plusshape',45,924,24,'#9b8cff'],['ringshape',28,960,38,'#a9c4ff'],['circle',8,996,26,'#72dce3'],['pillshape',76,1035,78,'#ffd76f',-18],['diamond',42,1074,22,'#9fe6bf'],['plusshape',8,1115,26,'#ff92bc'],['ringshape',91,1152,34,'#a9c4ff'],['circle',70,1190,30,'#72dce3'],['pillshape',34,1230,70,'#ff9ec7',14]]);
addShapes(near,[['ringshape',66,90,76,'#8fe3e8'],['diamond',10,180,34,'#ff9bc5'],['plusshape',88,275,44,'#72dce3'],['circle',72,365,58,'#ffd76f'],['ringshape',5,455,64,'#9b8cff'],['pillshape',80,545,106,'#a9c4ff',14],['diamond',14,640,42,'#9fe6bf'],['plusshape',82,735,46,'#ff9ec7'],['circle',88,835,72,'#9fe6bf'],['ringshape',18,930,62,'#ffd76f'],['diamond',70,1025,40,'#ff9bc5'],['pillshape',6,1120,112,'#ff9ec7',-12],['plusshape',88,1210,42,'#72dce3']]);
async function jsonFetch(url,opts){const r=await WillenaAPI.fetch(url,opts);const d=await r.json().catch(()=>({}));return{r,d}}
async function getSession(){let x=await jsonFetch(`/.netlify/functions/supabase_auth?action=whoami&_=${Date.now()}`,{cache:'no-store'});if(x.r.ok&&x.d.success)return x.d;try{const ref=await jsonFetch(`/.netlify/functions/supabase_auth?action=refresh&_=${Date.now()}`,{cache:'no-store'});if(ref.r.ok&&ref.d.success){if(ref.d.access_token&&WillenaAPI.setLocalTokens)WillenaAPI.setLocalTokens(ref.d.access_token,'');x=await jsonFetch(`/.netlify/functions/supabase_auth?action=whoami&_=${Date.now()}`,{cache:'no-store'});if(x.r.ok&&x.d.success)return x.d}}catch{}return null}
function firstLetter(v){return String(v||'Student').trim().charAt(0).toUpperCase()||'S'}
function applyProfile(name,avatar,cls){const n=name||'Student';if($('#profileName'))$('#profileName').textContent=n;if($('#headerName'))$('#headerName').textContent=n;const av=avatar||firstLetter(n);window.WillenaAvatar.render($('#profileAvatar'),av);window.WillenaAvatar.render($('.avatar'),av);if(cls&&$('#headerClass'))$('#headerClass').textContent=cls}
function applyOverview(ov){if(!ov||ov.stars==null||ov.points==null||!Number.isFinite(Number(ov.stars))||!Number.isFinite(Number(ov.points)))return false;const stars=Number(ov.stars),pts=Number(ov.points);document.documentElement.dataset.dashboardStats='ready';if(Number.isFinite(stars)&&$('#headerStars'))$('#headerStars').textContent=`⭐ ${stars.toLocaleString()}`;if(Number.isFinite(pts)&&$('#headerPoints'))$('#headerPoints').textContent=`+ ${pts.toLocaleString()}`;window.__willenaDashboardOverview={points:Number.isFinite(pts)?pts:null};document.dispatchEvent(new CustomEvent('willena:profile-overview',{detail:window.__willenaDashboardOverview}));return true}
function loadOverview(){if(overviewPending)return overviewPending;if(!currentUserId||dashboardAccount?.role!=='student'||!dashboardAccount.approved)return Promise.resolve();lastOverviewAt=Date.now();overviewPending=(async()=>{
 try{const {r,d}=await jsonFetch(`/.netlify/functions/progress_summary?section=overview&_=${Date.now()}`);
 if(!r.ok||!applyOverview(d))throw Error('Overview unavailable ('+r.status+')');
 try{sessionStorage.setItem('willena:dashboard-overview-v1:'+currentUserId,JSON.stringify({at:Date.now(),points:Number(d.points),stars:Number(d.stars)}))}catch{}
 }catch(e){console.warn('[dashboard] overview',e);if(document.documentElement.dataset.dashboardStats!=='ready'){document.documentElement.dataset.dashboardStats='error';for(const el of [$('#headerStars'),$('#headerPoints')]){if(el){el.textContent='확인 불가';el.setAttribute('aria-label','Progress unavailable')}}}}
 })().finally(()=>{overviewPending=null});return overviewPending}
function scheduleOverview(){clearTimeout(overviewTimer);overviewTimer=setTimeout(loadOverview,300)}
function updateTabUI(scope){$$('.scope-tabs .tab').forEach(btn=>{const active=btn.dataset.scope===scope;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',active?'true':'false')})}
function updatePeriodUI(){ $$('.period-tabs .tab').forEach(btn=>{const active=btn.dataset.period===currentPeriod;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',active?'true':'false')}); }
function updateLeaderboardTitle(data=currentData){const label=currentPeriod==='all'?'ALL TIME':'THIS MONTH';const scope=currentScope==='class'?(data?.class||'MY CLASS'):'EVERYBODY';if($('#leaderClass'))$('#leaderClass').textContent=`${scope} · ${label}`;}
function updateMetricUI(metric){$$('.metric-tab').forEach(btn=>{const active=btn.dataset.metric===metric;btn.classList.toggle('active',active);btn.setAttribute('aria-selected',active?'true':'false')});const c=$('#metricCaption');if(c)c.textContent=metric==='points'?'Points':metric==='stars'?'Stars':'Super Points'}
function normalizeEntries(raw){return (Array.isArray(raw)?raw:[]).map(e=>({...e,name:e.name||'Student',stars:Number(e.stars)||0,points:Number(e.points)||0,superScore:Number.isFinite(Number(e.superScore))?Number(e.superScore):Math.round(((Number(e.stars)||0)*(Number(e.points)||0))/1000)}))}
function sortedEntries(data){return normalizeEntries(data?.leaderboard).sort((a,b)=>a.rank-b.rank)}
function metricText(e){if(currentMetric==='points')return `${e.points.toLocaleString()} 🪙`;if(currentMetric==='stars')return `${e.stars.toLocaleString()} ⭐`;return `${e.superScore.toLocaleString()} ⚡`}
function renderLeaderboard(){const rows=$('#leaderRows'),more=$('#leaderMore');if(!rows)return;const data=currentData,scope=currentScope,list=sortedEntries(data);updateLeaderboardTitle(data);if(!list.length){rows.innerHTML=`<div class="loading">No ${scope==='class'?'class ':''}leaderboard data yet.</div>`;if(more)more.hidden=true;return}const shown=list.slice(0,visibleCount);rows.replaceChildren(...shown.map((e,i)=>{const row=document.createElement('div');row.className='row'+(e.self?' self':'');const rank=document.createElement('div');rank.className='rank';rank.textContent=String(e.rank||i+1);const avatar=document.createElement('div');avatar.className='leader-avatar';avatar.setAttribute('aria-hidden','true');if(e.avatar&&window.WillenaAvatar){window.WillenaAvatar.render(avatar,e.avatar)}else{avatar.textContent=firstLetter(e.name)}const name=document.createElement('div');name.className='name';name.textContent=e.name+(e.self?' · You':'');const score=document.createElement('div');score.className='score';score.textContent=metricText(e);row.append(rank,avatar,name,score);return row}));if(more){more.hidden=visibleCount>=list.length;more.textContent=visibleCount+5>=list.length?'Show all':'More'}}
 function leaderboardCacheKey(metric,period){return (period==='all'?'all':new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'}).slice(0,7))+'|'+currentUserId+'|'+metric;}
 async function fetchLeaderboard(scope,metric,period,forceRefresh=false){
   const section=scope==='global'?'leaderboard_stars_global':'leaderboard_stars_class',cache=scope==='global'?globalCache:classCache,key=leaderboardCacheKey(metric,period);
  const cached=cache.get(key);if(!forceRefresh&&cached&&Date.now()-cached.at<60000)return cached.data;
  const url='https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/willena-monthly-leaderboard-v2?'+new URLSearchParams({section,metric,timeframe:period});
  let token=WillenaAPI.getLocalAccessToken?.();
  async function refreshToken(){const {r,d}=await jsonFetch('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{cache:'no-store'});if(r.ok&&d.success&&d.access_token){WillenaAPI.setLocalTokens?.(d.access_token,'');return d.access_token}return null}
  if(!token)token=await refreshToken();
  if(!token)throw Error('Please sign in again.');
  const request=t=>fetch(url,{headers:{Authorization:'Bearer '+t},credentials:'omit',cache:'no-store'});
  let r=await request(token);
  if(r.status===401){token=await refreshToken();if(token)r=await request(token)}
  const d=await r.json().catch(()=>({}));
  if(!r.ok||d.success!==true||!Array.isArray(d.leaderboard)){const e=Error(d.error||'Leaderboard unavailable');e.status=r.status;throw e}
  cache.set(key,{at:Date.now(),data:d});return d;
}
async function loadLeaderboard(scope=currentScope,forceRefresh=false){
  const rows=$('#leaderRows');if(!rows||!currentUserId)return;if(!dashboardAccount){rows.textContent='계정 권한을 확인하지 못했어요. 다시 시도하세요.';return;}if(dashboardAccount.role==='agents'||!dashboardAccount.approved){rows.textContent='학생 랭킹을 사용할 수 없는 계정입니다.';return;}
  const request=++leaderRequest,metric=currentMetric,period=currentPeriod;
   const key=leaderboardCacheKey(metric,period),query=scope+'|'+key,previous=query===renderedQuery?currentData:null,cached=(scope==='global'?globalCache:classCache).get(key)?.data;
   currentScope=scope;if(!previous)visibleCount=5;currentData=previous||cached||null;renderedQuery=query;updateTabUI(scope);updatePeriodUI();updateLeaderboardTitle();
   if(currentData){if(!previous)renderLeaderboard()}else{rows.innerHTML='<div class="loading">Loading leaderboard…</div>';const more=$('#leaderMore');if(more)more.hidden=true;}


  try{
    const d=await fetchLeaderboard(scope,metric,period,forceRefresh);
    if(request!==leaderRequest)return;
    currentData=d;window.dispatchEvent(new CustomEvent('willena:leaderboard-data',{detail:{scope,metric,period,data:d}}));renderLeaderboard();
   }catch(e){if(request!==leaderRequest)return;console.error('[dashboard] leaderboard',e);if(!currentData)rows.innerHTML=e.status===403?'<div class="loading">이 계정은 랭킹을 볼 수 없습니다.</div>':'<div class="loading">랭킹을 불러오지 못했어요. 다시 시도하세요.</div>'}
}

const grammarNoticeSeen=new Set();
async function showGrammarMemoryNotice(uid){
 if(!uid||document.documentElement.classList.contains('leaderboard-only'))return;
 const link=document.querySelector('a[href="/students/test-prep-v2/"]');
 const key='willena:grammar-memory-launch:20261201-v2:'+uid;
 let token=window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token')||'';
 const send=t=>fetch('https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/verb_memory_notice_v1',{method:'POST',headers:{apikey:'sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e',Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}',cache:'no-store',credentials:'omit'});
 async function refresh(){const {r,d}=await jsonFetch('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{cache:'no-store'});if(r.ok&&d.success&&d.access_token){window.WillenaAPI?.setLocalTokens?.(d.access_token,'');return d.access_token}return ''}
 try{
   if(!token)token=await refresh();if(!token)return;
   let res=await send(token);if(res.status===401){token=await refresh();if(token)res=await send(token)}
   if(!res.ok||currentUserId!==uid)return;
   const data=await res.json();const count=Number(data?.incomplete);
   if(!Number.isFinite(count)||count<=0)return;
   const style=document.createElement('style');style.textContent='.vm-login-alert{margin:12px 14px;padding:14px 16px;border:2px solid #278b91;border-radius:16px;background:var(--dash-card,#fff);color:var(--dash-ink,#233238);display:flex;gap:10px;align-items:center;flex-wrap:wrap}.vm-login-alert-copy{flex:1;min-width:180px}.vm-login-alert strong{display:block;font-size:18px}.vm-login-alert p{margin:4px 0;font-size:13px}.vm-login-start{background:#177d82;color:white!important;font-weight:800;border-radius:10px;padding:11px 14px;text-decoration:none;white-space:nowrap}.vm-login-dismiss{border:0;background:transparent;color:inherit;font:inherit;padding:10px}.vm-login-highlight{outline:3px solid #278b91!important;outline-offset:3px}.vm-login-label{font-size:11px;display:block;margin-top:3px;color:#177d82;font-weight:800}';document.head.append(style);
   link?.closest('.node-card')?.classList.add('vm-login-highlight');
   if(link&&!link.querySelector('.vm-login-label')){const tag=document.createElement('span');tag.className='vm-login-label';tag.textContent='문법 암기';link.append(tag)}
   let seen=grammarNoticeSeen.has(key);try{seen=seen||sessionStorage.getItem(key)==='1'}catch(_){}
   if(seen||document.querySelector('.vm-login-alert'))return;
   const head=document.querySelector('.header');if(!head)return;
   const banner=document.createElement('section');banner.className='vm-login-alert';banner.setAttribute('role','alert');banner.innerHTML='<div class="vm-login-alert-copy"><strong>시험 대비 문법 암기</strong><p>시험 범위 핵심 문법을 모두 복습하세요.</p></div><a class="vm-login-start" href="/students/test-prep-v2/?grammar-memory=1">지금 시작하기</a><button class="vm-login-dismiss" type="button" aria-label="알림 닫기">나중에</button>';
   banner.querySelector('p').textContent='시험 범위 핵심 문법 '+count+'개가 남아 있어요. 시험 전에 모두 복습하세요.';
   const ack=()=>{grammarNoticeSeen.add(key);try{sessionStorage.setItem(key,'1')}catch(_){}banner.remove()};
   banner.querySelector('a').addEventListener('click',ack);banner.querySelector('button').addEventListener('click',ack);
   head.insertAdjacentElement('afterend',banner);
 }catch(e){console.warn('[grammar-memory notice] unavailable',e)}
}

 async function bootIdentity(){
 const boot=window.WillenaDashboardStartup;
 const redirect=()=>{boot?.setAuth(null);location.replace('/students/signin.html?next='+encodeURIComponent(location.pathname+location.search))};
 if(!window.WillenaAPI){redirect();return}
 try{
  const who=await getSession();if(!who){redirect();return}
  currentUserId=who.user_id||who.id||'';if(!currentUserId){redirect();return}
  document.documentElement.dataset.dashboardStats='loading';
  // The token is normally written by sign-in; cookie-only sessions need one refresh before parallel readers start.
  if(!WillenaAPI.getLocalAccessToken?.()){try{const {r,d}=await jsonFetch('/.netlify/functions/supabase_auth?action=refresh&_='+Date.now(),{cache:'no-store'});if(r.ok&&d.access_token)WillenaAPI.setLocalTokens?.(d.access_token,'')}catch{}}
  boot?.setAuth(who);
  let name=who.name||who.full_name||who.username||who.display_name||'';
  if(name)applyProfile(name,who.avatar||'',who.class||'');
  // Existing self-profile endpoint uses the authenticated cookie and includes
  // identity, avatar, role, approval and class in one response.
  const selfProfile=async()=>{
   const result=await jsonFetch(`/.netlify/functions/supabase_auth?action=get_profile&_=${Date.now()}`);
   if(result.r.ok&&result.d.success&&result.d.role)return result.d;
   // Keep the already-used account resolution path for older gateway deployments.
   const [named,verified]=await Promise.all([jsonFetch(`/.netlify/functions/supabase_auth?action=get_profile_name&_=${Date.now()}`),import('/students/sentence-genius/content.js').then(m=>m.signedInProfile(currentUserId))]);
   if(!named.r.ok||!named.d.success||!verified?.role)throw Error('Account profile unavailable');
   return {...named.d,role:verified.role,approved:verified.approved,class:verified.className};
  };
  const accountTask=selfProfile().then(d=>{
   const p={role:String(d.role).toLowerCase(),approved:d.approved===true,className:String(d.class||''),name:String(d.name||d.username||name||'')};
   if(!p.name)throw Error('Account name unavailable');
   applyProfile(p.name,d.avatar||'',p.className);boot?.setProfile({id:currentUserId,name:p.name,className:p.className});
   dashboardAccount=p;boot?.setAccount(p);
   if(p.role==='student'&&p.approved){try{const cached=JSON.parse(sessionStorage.getItem('willena:dashboard-overview-v1:'+currentUserId)||'null');if(cached&&Date.now()-cached.at<60000&&Number.isFinite(cached.points)&&Number.isFinite(cached.stars))applyOverview(cached)}catch{}}
   else{document.documentElement.classList.add('dashboard-nonstudent');document.documentElement.dataset.dashboardStats='unavailable';}
   return p
  }).catch(e=>{
   console.warn('[dashboard] account role unavailable',e);boot?.setProfile(name?{id:currentUserId,name,className:who.class||''}:null);boot?.setAccount(null);document.documentElement.dataset.dashboardStats='error';for(const el of [$('#headerStars'),$('#headerPoints')])if(el)el.textContent='확인 불가';return null
  });
  const overview=accountTask.then(p=>p?.role==='student'&&p.approved?loadOverview():undefined);
  void accountTask.then(()=>loadLeaderboard('global',true)).finally(()=>boot?.rankReady());
  let timer;await Promise.race([Promise.allSettled([accountTask,overview]),new Promise(r=>{timer=setTimeout(r,4000)})]);clearTimeout(timer);
  if(boot)boot.coreReady();else window.WillenaGeniusBoot?.finish?.('ready');
 }catch(e){console.error('[dashboard] identity',e);redirect()}
}
$$('.scope-tabs .tab').forEach(btn=>btn.addEventListener('click',()=>loadLeaderboard(btn.dataset.scope||'global',false)));
$$('.period-tabs .tab').forEach(btn=>btn.addEventListener('click',()=>{const period=btn.dataset.period||'month';if(period===currentPeriod)return;currentPeriod=period;loadLeaderboard(currentScope,false)}));
$$('.metric-tab').forEach(btn=>btn.addEventListener('click',()=>{currentMetric=btn.dataset.metric||'super';updateMetricUI(currentMetric);loadLeaderboard(currentScope,false)}));
$('#leaderMore')?.addEventListener('click',()=>{visibleCount+=5;renderLeaderboard()});
window.addEventListener('points:update',e=>{if(Number.isFinite(Number(e.detail?.total))&&$('#headerPoints'))$('#headerPoints').textContent=`+ ${Number(e.detail.total).toLocaleString()}`;else scheduleOverview()});
window.addEventListener('stars:optimistic-bump',scheduleOverview);window.addEventListener('stars:refresh',()=>{scheduleOverview();classCache.clear();globalCache.clear();if(currentUserId)loadLeaderboard(currentScope,true)});window.addEventListener('session:ended',()=>{scheduleOverview();classCache.clear();globalCache.clear();if(currentUserId)loadLeaderboard(currentScope,true)});window.addEventListener('focus',()=>{if(!currentUserId||window.WillenaDashboardStartup?.starting||Date.now()-lastFocus<15000)return;lastFocus=Date.now();if(Date.now()-lastOverviewAt>=15000)loadOverview();loadLeaderboard(currentScope,false)});
window.addEventListener('willena:avatar-changed',e=>{const avatar=e.detail?.avatar;if(!avatar||!currentUserId)return;const patch=data=>{if(!Array.isArray(data?.leaderboard))return;for(const row of data.leaderboard){if(row.self||row.user_id===currentUserId)row.avatar=avatar}};patch(currentData);for(const entry of classCache.values())patch(entry.data);for(const entry of globalCache.values())patch(entry.data);if(currentData)renderLeaderboard()});
updateTabUI('global');updateMetricUI('super');bootIdentity();
})();