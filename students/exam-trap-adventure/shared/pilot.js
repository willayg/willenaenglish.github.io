/* Chapter 1 personal records. Signed-out play stays local; admin playtests are never recorded.
   Explicit pilot URLs retain their original test leaderboard and reward behavior. */
(function(g){'use strict';
const ROOT='/students/exam-trap-adventure/',API='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/',KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const IDS=['y1','j1','y2','j2','y3','j3','y4','j4','y5','j5','school11','school12a','school12b'];
const params=new URLSearchParams(location.search),route=location.pathname.slice(ROOT.length).split('/')[0];
const page=['story','map','city','school-map','chapter-report','chapter-ending'].includes(route);
const legacy=params.get('playtest')!=='1'&&params.get('pilot')==='1';
const campaign=page||params.get('story')==='1'||params.get('map')==='1';
let requested=params.get('playtest')!=='1'&&(legacy||(campaign&&!!currentSubject()));
const progressRPC=legacy?'exam_trap_ch1_progress':'exam_trap_ch1_student_progress';
let active=false,owner='',best={},authorized=null,attempt=null,authModule=null,rankCache=null;
function subject(token){try{return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||''}catch(_){return ''}}
function currentSubject(){return subject(g.WillenaAPI?.getLocalAccessToken?.()||'')}
function tokenModule(){return authModule||(authModule=import('/students/sentence-genius/content.js'))}
async function auth(expected=''){
 const {studentIdentity,staffAccessToken}=await tokenModule();
 let id=expected||currentSubject();if(!id)id=(await studentIdentity()).id;
 let token=await staffAccessToken();if(subject(token)!==id)token=await staffAccessToken(true);
 if(!id||subject(token)!==id||currentSubject()!==id)throw Error('Account changed or sign-in expired');
 return {id,token,refresh:staffAccessToken};
}
async function rpc(name,args={},expected=owner){
 const a=await auth(expected),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 const send=t=>fetch(API+name,{method:'POST',cache:'no-store',signal:controller.signal,headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(args)});
 try{
  let r=await send(a.token);if(r.status===401){const t=await a.refresh(true);if(subject(t)!==a.id)throw Error('Account changed');r=await send(t)}
  if(!r.ok)throw Error('Request failed ('+r.status+')');
  const data=await r.json();if(currentSubject()!==a.id)throw Error('Account changed');return {id:a.id,data};
 }finally{clearTimeout(timer)}
}
async function membership(){const {data}=await rpc(progressRPC,{},'');return data?.allowed===true}
function apply(data){if(data?.allowed!==true)throw Error('Pilot access denied');best={};for(const id of IDS){const r=data.best?.[id];if(r&&Number.isFinite(r.adjusted_ms)&&Number.isFinite(r.raw_ms))best[id]=r}rankCache=null;return best}
function completed(){return IDS.filter(id=>Object.hasOwn(best,id))}
function records(){return {...best}}
function complete(){return completed().length===IDS.length}
function url(href){const u=new URL(href,location.href);if(legacy&&u.origin===location.origin&&u.pathname.startsWith(ROOT))u.searchParams.set('pilot','1');return u.href}
function pref(){return (legacy?'et-ch1-pending:':'et-ch1-student-pending:')+owner+':'}
function pending(){const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(pref()))out.push({key:k,body:JSON.parse(localStorage.getItem(k))})}return out.sort((a,b)=>(a.body.created||0)-(b.body.created||0))}
async function writePending(item){const {created,...args}=item.body;const {data}=await rpc(legacy?'exam_trap_ch1_record_reward':'exam_trap_ch1_student_record',args);if(legacy&&(!Number.isInteger(data?.reward?.points)||!Number.isInteger(data?.reward?.stars)))throw Error('Reward not confirmed');apply(data);if(!best[args.p_mission])throw Error('Record not confirmed');localStorage.removeItem(item.key);return data.reward}
async function flush(){for(const item of pending())await writePending(item)}
function gate(message,failed=false){
 let el=document.getElementById('et-pilot-gate');if(!document.body)return;
 if(!el){el=document.createElement('div');el.id='et-pilot-gate';el.setAttribute('role','status');el.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-content:center;gap:16px;padding:24px;background:#141d24;color:#f4e6c9;text-align:center;font:700 16px system-ui;visibility:visible!important';document.body.append(el)}
 el.replaceChildren();const title=document.createElement('strong');title.style.fontSize='25px';title.textContent='EXAM TRAP · CHAPTER 1';const p=document.createElement('p');p.textContent=message;el.append(title,p);
 if(failed){for(const [label,href] of [['다시 시도',location.href],['대시보드로','/students/dashboard.html']]){const a=document.createElement('a');a.textContent=label;a.href=href;a.style.cssText='padding:12px;background:#e6c375;color:#29383e;text-decoration:none;border-radius:6px';el.append(a)}}
}
function unlockGate(){delete document.documentElement.dataset.etPilotLoading;document.getElementById('et-pilot-gate')?.remove()}
let failure='';
async function initialize(){
 try{
  const initial=await rpc(progressRPC,{},'');
  if(!legacy&&initial.data?.allowed===false){requested=false;unlockGate();return true}
  owner=initial.id;apply(initial.data);
  // Test storage explicitly: a pending result must survive a lost response or reload.
  const probe=pref()+'probe';localStorage.setItem(probe,'1');localStorage.removeItem(probe);
  await flush();if(currentSubject()!==owner)throw Error('Account changed');
  active=true;
  unlockGate();return true;
 }catch(e){failure=e.message;active=false;gate('기록을 불러올 수 없습니다. 로그인 상태를 확인해 주세요.',true);return false}
}
let ready=Promise.resolve(false);
if(requested){
 document.documentElement.dataset.etPilotLoading='1';
 const style=document.createElement('style');style.textContent='html[data-et-pilot-loading] body > :not(#et-pilot-gate){visibility:hidden!important;pointer-events:none!important}html[data-et-pilot-loading]{background:#141d24}';document.head.append(style);
 const show=()=>{if(requested&&!active)gate(failure?'기록을 불러올 수 없습니다. 로그인 상태를 확인해 주세요.':'기록을 불러오는 중…',!!failure)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show,{once:true});else show();
 ready=initialize();
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 const changed=()=>{if(active&&currentSubject()!==owner){active=false;authorized=null;best={};document.documentElement.dataset.etPilotLoading='1';gate('계정이 변경되었습니다. 다시 로그인해 주세요.',true)}};
 window.addEventListener('auth:changed',changed);window.addEventListener('focus',changed);window.addEventListener('storage',e=>{if(e.key==='sb_access_token'||e.key===null)changed()});
}
function authorize(id){if(!active||currentSubject()!==owner||!IDS.includes(id)||params.get('playtest')==='1')return false;authorized=id;return true}
function returnHref(id){return url(id.startsWith('school')?'../school-map/':id.endsWith('4')||id.endsWith('5')?'../city/?district=school':'../map/?story=1')}
function replayURL(id){const s=g.ExamTrapStory?.stages[id],c=g.ExamTrapCentral?.stages[id];if(!s&&!c)return url('../map/');const u=new URL('../'+(s||c).path,location.href);u.searchParams.set('map','1');if(c){u.searchParams.set('story','1');u.searchParams.set('mission',id)}return url(u.href)}
function format(ms){const t=Math.floor(Number(ms)/100),s=Math.floor(t/10);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+'.'+t%10}
async function leaderboard(force=false){if(!legacy)return {};if(!active)throw Error('Pilot access denied');if(!rankCache||force){const {data}=await rpc('exam_trap_ch1_leaderboard');if(data?.allowed!==true)throw Error('Pilot access denied');rankCache=data.boards||{}}return rankCache}
function reportLink(){
 if(!legacy||!active||!complete()||document.getElementById('et-chapter-report-link'))return;
 const a=document.createElement('a');a.id='et-chapter-report-link';a.href=url('../chapter-report/');a.textContent='🏆 최고 기록표';a.style.cssText='position:fixed;z-index:1100;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));padding:10px 14px;border:1px solid #c4b080;border-radius:7px;background:#172831eb;color:#f9e3ad;text-decoration:none;font:800 13px system-ui;box-shadow:0 2px 8px #0005';document.body.append(a)
}
function finishResult(input){
 if(!active||authorized!==input.level)return;
 const root=document.getElementById('finish'),next=document.getElementById('result-continue'),again=document.getElementById('again'),ranking=document.getElementById('result-ranking'),rankStatus=document.getElementById('result-ranking-status');
 if(!root||!next||attempt)return;
 if(!legacy){const section=ranking?.closest('.results-ranking');if(section)section.hidden=true}
 const before=complete(),id=crypto.randomUUID();
 const body={p_attempt:id,p_mission:input.level,p_raw_ms:Math.max(1,Math.round(input.rawMs)),p_questions:input.questions,p_mistakes:input.mistakes??0,p_restarts:input.restarts??0,created:Date.now()};
 attempt={key:pref()+id,body};let saved=false,busy=false;
 const status=document.createElement('p');status.setAttribute('role','status');status.style.cssText='font-size:13px;color:#45544e;margin:12px 0;text-align:center;word-break:keep-all';next.before(status);
 const retry=document.createElement('button');retry.type='button';retry.textContent='다시 저장';retry.className='results-replay';retry.hidden=true;next.before(retry);
 next.setAttribute('aria-disabled','true');next.style.opacity='.5';next.addEventListener('click',e=>{if(!saved){e.preventDefault();e.stopImmediatePropagation()}},true);if(again)again.hidden=true;
 async function save(){
  if(busy||saved)return;busy=true;retry.hidden=true;status.textContent='기록을 저장하는 중…';if(rankStatus){rankStatus.hidden=false;rankStatus.textContent='기록 저장 후 순위를 불러옵니다.'}
  try{
   if(!active||currentSubject()!==owner)throw Error('Account changed');
   localStorage.setItem(attempt.key,JSON.stringify(body));const reward=await writePending(attempt);
   saved=true;authorized=null;next.removeAttribute('aria-disabled');next.style.opacity='';
   const pb=best[input.level];status.textContent=legacy?'저장 완료 · +'+reward.points+'P · 별 '+reward.stars+'/5 · 최고 기록 '+format(pb.adjusted_ms):'저장 완료 · 최고 기록 '+format(pb.adjusted_ms);
   const firstClear=!before&&complete();
   next.href=firstClear?url('../chapter-ending/'):returnHref(input.level);
   if(firstClear){
    const brand=root.querySelector('.report-brand');if(brand)brand.textContent='CHAPTER 1 CLEAR · 13 / 13';
   }
   if(again&&!firstClear){again.hidden=false;again.onclick=()=>location.assign(replayURL(input.level))}
   if(!legacy)return;
   try{
    const boards=await leaderboard(true),list=boards[input.level]||[];
    g.ExamTrapCore.renderRanking(list.map(r=>({rank:r.rank,name:String(r.name)+(r.is_me?' · 나':''),timeMs:r.time_ms,examCorrect:input.level==='school11'?r.exam_correct:null})));
    if(rankStatus){rankStatus.hidden=list.length>0;rankStatus.textContent='아직 기록이 없습니다.'}
   }catch(_){if(rankStatus){rankStatus.hidden=false;rankStatus.textContent='순위를 불러올 수 없습니다.'}}
  }catch(_){status.textContent='저장하지 못했습니다. 연결을 확인하고 다시 저장해 주세요.';retry.hidden=false}
  finally{busy=false}
 }
 retry.onclick=save;void save();
}
g.ExamTrapPilot=Object.freeze({get requested(){return requested},legacy,ready,get active(){return active},get owner(){return owner},membership,completed,records,complete,url,authorize,returnHref,replayURL,format,leaderboard,reportLink,finishResult});
})(window);