/* Dashboard initial reveal; authoritative identity always precedes learner data. */
(()=>{
'use strict';
const root=document.documentElement;
root.classList.add('dashboard-starting');
let authResolve,profileResolve,accountResolve,readyResolve,authSettled=false,profileSettled=false,accountSettled=false,done=false,confirmed=false;
const auth=new Promise(r=>authResolve=r),profile=new Promise(r=>profileResolve=r),account=new Promise(r=>accountResolve=r),ready=new Promise(r=>readyResolve=r);
let identity=false,layout=false,basket=false,core=false,waitingForMap=false,mapTimer=0,basketTimer=0;
let mapReady=false,rankReady=false,rankTimer=0,slowTimer=0,waitingForConfirmation=false;
const layoutOK=()=>layout&&(basket||basketTimer===-1);
function reveal(){
 if(done||!identity||!confirmed||!core||!layoutOK())return;
 if(!mapReady&&!waitingForMap&&root.dataset.abDashboardView==='map'){
  waitingForMap=true;mapTimer=setTimeout(()=>{mapReady=true;reveal()},1600);return;
 }
 if(root.dataset.abDashboardView==='map'&&!mapReady)return;
 if((root.dataset.abDashboardView==='rank'||root.classList.contains('leaderboard-only'))&&!rankReady){if(!rankTimer)rankTimer=setTimeout(()=>{rankReady=true;reveal()},1200);return;}
 done=true;clearTimeout(slowTimer);clearTimeout(mapTimer);clearTimeout(rankTimer);clearTimeout(basketTimer);
 root.classList.add('dashboard-revealed');root.classList.remove('dashboard-starting');
 const cover=document.getElementById('dashboardStartup');if(cover){cover.setAttribute('aria-hidden','true');cover.inert=true;setTimeout(()=>cover.remove(),250)}
 window.WillenaGeniusBoot?.finish?.('ready');readyResolve(true);
}
function setAuth(who){
 if(authSettled)return;authSettled=true;identity=!!who;
 authResolve(who||null);if(!who){setProfile(null);setAccount(null);readyResolve(false)}
}
function setProfile(value){if(profileSettled)return;profileSettled=true;profileResolve(value)}
function setAccount(value){if(accountSettled)return;accountSettled=true;accountResolve(value);if(value?.role){root.dataset.dashboardAccount=value.role;if(value.role!=='student'||!value.approved)root.classList.add('dashboard-nonstudent')}}
function layoutReady(){
 if(layout)return;layout=true;
 if(!basket){basketTimer=setTimeout(()=>{basketTimer=-1;reveal()},900)}
 reveal()
}
function resetSlowNotice(){
 clearTimeout(slowTimer);
 const title=document.getElementById('dashboardStartupStatus');if(title)title.textContent='윌레나를 준비하고 있어요';
 const retry=document.getElementById('dashboardStartupRetry');if(retry)retry.hidden=true;
}
function armSlowNotice(){
 clearTimeout(slowTimer);
 if(done||waitingForConfirmation)return;
 slowTimer=setTimeout(()=>{if(!done&&!waitingForConfirmation){const title=document.getElementById('dashboardStartupStatus');if(title)title.textContent='연결이 조금 늦어지고 있어요.';const retry=document.getElementById('dashboardStartupRetry');if(retry)retry.hidden=false}},9000);
}
window.WillenaDashboardStartup={auth,profile,account,ready,setAuth,setProfile,setAccount,
 confirmationPending(){if(!done){waitingForConfirmation=true;resetSlowNotice()}},
 confirmReady(){const wasWaiting=waitingForConfirmation;waitingForConfirmation=false;confirmed=true;reveal();if(wasWaiting&&!done)armSlowNotice()},
 get starting(){return !done},coreReady(){core=true;reveal()},layoutReady,basketReady(){basket=true;clearTimeout(basketTimer);reveal()},
 mapReady(){mapReady=true;clearTimeout(mapTimer);reveal()},rankReady(){rankReady=true;clearTimeout(rankTimer);reveal()}};
armSlowNotice();
document.addEventListener('DOMContentLoaded',()=>{document.getElementById('dashboardStartupRetry')?.addEventListener('click',()=>location.reload())},{once:true});
})();
