// Existing Willena student authentication. No guest mode, no class gating,
// no profile reassignment and no student data in the public lesson catalogue.
import './opening-splash.js?v=wide1';
import {testMode,entryRealm,isRealmOpen,MIN_PASS_STARS} from './journey-progress.js?v=starsgate1';
import {studentIdentity,staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/phonics_game_v1';
const apikey='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const localKey='willena-phonics-genius:v1',prefix='willena:phonics-achievements:v1:',starPrefix='willena:phonics-stars:v1:';
let verified=null,booting=null;
export function phonicsAccount(){return verified}
export function loginUrl(){return '/students/signin.html?next='+encodeURIComponent(location.pathname+location.search+location.hash)}
function tokenOwner(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||null}catch{return null}}
async function rpc(body,identity,url=endpoint){
 let t=await staffAccessToken();if(tokenOwner(t)!==identity)t=await staffAccessToken(true);
 if(tokenOwner(t)!==identity)throw Error('Sign back into the original Willena account.');
 const post=token=>fetch(url,{method:'POST',cache:'no-store',signal:AbortSignal.timeout?AbortSignal.timeout(15000):undefined,headers:{apikey,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let res=await post(t);
 if(res.status===401){t=await staffAccessToken(true);if(tokenOwner(t)!==identity)throw Error('Account changed. Sign in again.');res=await post(t)}
 const data=await res.json().catch(()=>({}));
 if(!res.ok||!data.success){const e=Error(data.message||'Could not connect to Phonics Genius.');e.status=res.status;e.code=data.code;throw e}
 if(data.account?.id!==identity)throw Error('Account changed. Sign in again.');
 return data;
}
function read(k,def){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
function write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
function initLocalAccount(account){
 const raw=read(localKey,{}),profiles=Array.isArray(raw.profiles)?raw.profiles:[];
 let profile=profiles.find(p=>p?.id===account.id);
 // Do not merge an earlier guest's progress into a real child's account.
 profile={...profile,id:account.id,name:String(account.name||'Player').slice(0,40),learned:profile?.learned||[],mastery:profile?.mastery||{},runner:profile?.runner===true,swim:profile?.swim===true};
 write(localKey,{...raw,profiles:[...profiles.filter(p=>p?.id!==account.id),profile],active:account.id,sound:raw.sound!==false});
}
export function mergeServerRealm(realm,progress,accountId){
 if(!accountId||!realm||!progress)return;
 const data=read(prefix+accountId,{letters:[],words:[],worlds:[],stages:[],progress:{}}),stages=Array.isArray(progress.stages)?progress.stages:progress.completed_stages||[];
 data.letters=Array.isArray(data.letters)?data.letters:[];data.words=Array.isArray(data.words)?data.words:[];
 if(Array.isArray(progress.words))data.words=[...new Set([...data.words,...progress.words])];
 data.worlds=[...new Set([...(Array.isArray(data.worlds)?data.worlds:[]),...(progress.done||progress.status==='complete'?[realm]:[])])];
 data.stages=[...new Set([...(Array.isArray(data.stages)?data.stages:[]),...stages.map(n=>realm+':'+n)])];
 data.progress=data.progress||{};
 const total=Number(progress.total),row=Number(progress.row);
 if(total>0&&row>=0){const old=data.progress[realm];if(!old||row/total>=(old.done||0)/(old.total||1))data.progress[realm]={done:Math.min(row,total),total}}
 write(prefix+accountId,data);
 const stars=Number(progress.best_stars??progress.stars);if(Number.isInteger(stars)&&stars>=0&&stars<=5){
  const s=read(starPrefix+accountId,{});s[realm]=Math.max(stars,Number(s[realm])||0);write(starPrefix+accountId,s)
 }
}
function accountOverlay(message='Checking your Willena account…'){
 globalThis.__phonicsOpening?.refresh();
 if(!document.querySelector('[data-phonics-loading-style]')){const link=document.createElement('link');link.rel='stylesheet';link.href='./opening-splash.css?v=bunnysignal1';link.setAttribute('data-phonics-loading-style','');document.head.append(link)}
 let node=document.getElementById('phonics-account-boot');
 if(!node){node=document.createElement('section');node.id='phonics-account-boot';node.setAttribute('data-phonics-loading','');node.setAttribute('role','status');node.style.cssText='position:fixed;inset:0;z-index:2147483647';document.body.append(node)}
 node.setAttribute('aria-label',message);node.innerHTML=`<div class="pg-boot-art" aria-hidden="true"></div><div class="pg-boot-title" aria-hidden="true"><img class="pg-brandmark" src="./phonics-genius-logo.svg?v=1" alt="Phonics Genius" width="718" height="419" decoding="async"></div><div class="pg-boot-bottom"><span class="pg-boot-progress" aria-hidden="true"><i></i><i></i><i></i></span></div>`;
 if(message!=='Checking your Willena account…'){const info=document.createElement('div');info.className='pg-boot-message';info.textContent=message;node.querySelector('.pg-boot-progress').remove();node.querySelector('.pg-boot-bottom').append(info)}
 return node
}
function signIn(){location.replace(loginUrl())}
function onAuthChanged(){if(!verified)return;const owner=tokenOwner(window.WillenaAPI?.getLocalAccessToken?.());if(owner&&owner===verified.id)return;accountOverlay('Account changed. Please sign in again.');signIn()}
function watchAccount(){
 window.addEventListener('auth:changed',onAuthChanged);
 window.addEventListener('storage',e=>{if(e.key==='user_logged_in'||e.key==='sb_access_token'||e.key==='user_logged_out'||e.key===null)onAuthChanged()});
}
export function ensurePhonicsAccount(){
 if(booting)return booting;if(verified)return Promise.resolve(verified);
 if(testMode()){verified=Object.freeze({id:'phonics-test-preview-v1',name:'Test mode',role:'preview',preview:true,reward_eligible:false});window.__phonicsAccount=verified;return Promise.resolve(verified)}
 booting=(async()=>{
  const node=accountOverlay();let identity;
  try{identity=await studentIdentity()}catch(e){
   // A previously valid local token is not a substitute for the signed-in
   // account. Use the existing login page and return to this precise lesson.
   signIn();return new Promise(()=>{})
  }
  if(!identity?.id){signIn();return new Promise(()=>{})}
  try{
   const status=await rpc({p_action:'status'},identity.id),a=status.account;
   if(!a?.id)throw Error('Approved Willena account required');
   verified=Object.freeze({...a});window.__phonicsAccount=verified;initLocalAccount(verified);
   for(const [realm,progress] of Object.entries(status.realms||{}))mergeServerRealm(realm,progress,verified.id);
   // A return to the tree also retries an interrupted finish for this account.
   if(verified.reward_eligible){void import('./phonics-rewards.js?v=starsgate1').then(m=>m.recoverLostRewards('lost-isles',verified.id)).catch(()=>{});await import('./phonics-stage-rewards.js?v=starsgate1').then(m=>m.bootstrapStageRewards()).catch(()=>{})}
   if(verified.reward_eligible){await syncInitialJourney(verified);window.addEventListener('phonics:checkpoints-changed',()=>{void syncJourney().catch(()=>{})});window.addEventListener('online',()=>{void syncJourney().catch(()=>{})})}
   watchAccount();node.remove();return verified
  }catch(e){
   const panel=accountOverlay(e.message||'Could not verify your account.');
   const retry=document.createElement('button');retry.textContent='Try again';retry.style.cssText='background:#f4e1a2;color:#234657;padding:12px 27px;border:0;border-radius:24px;font:700 18px system-ui';retry.onclick=()=>{globalThis.__phonicsOpening?.retainForRetry();location.reload()};
   const login=document.createElement('a');login.href=loginUrl();login.textContent='Sign in';login.style.color='#fff3bf';panel.querySelector('.pg-boot-bottom').append(retry,login);
   return new Promise(()=>{})
  }
 })();return booting
}
// An unavailable journey is not evidence of a locked level. On a new
// device (or when a cached journey cannot establish this deep link), retry
// before the shared entry guard runs. A confirmed cached pass can still open
// during a temporary outage; no local practice claim becomes a server pass.
async function syncInitialJourney(account){
 const requested=entryRealm(new URL(location.href));
 const cached=read('willena:phonics-passes:v1:'+account.id,null);
 const cacheUsable=()=>cached?.minStars===MIN_PASS_STARS&&Array.isArray(cached.worlds)&&
  (!requested||isRealmOpen(requested));
 try{return await syncJourney()}catch{
  if(cacheUsable())return null;
 }
 await new Promise(resolve=>setTimeout(resolve,500));
 try{return await syncJourney()}catch{
  if(cacheUsable())return null;
  throw Error('진행 상황을 불러오지 못했어요. 다시 시도해 주세요. / Could not load your progress.');
 }
}
// Read authoritative navigation checkpoints. Existing stored historical progress remains.
let journeyTask=null,journeyDirty=false;
const journeyEndpoint=endpoint.replace('phonics_game_v1','phonics_journey_v1');
function localCheckpointKeys(id){
 const a=read(prefix+id,{}),keys=new Set(Array.isArray(a.stages)?a.stages:[]);
 // Older completed world saves may predate stage records. Preserve those completions.
 const five=new Set(['short-a','short-e','short-i','short-o','short-u','long-a','long-i','long-o','long-u','whisper','windcliff']);
 for(const r of Array.isArray(a.worlds)?a.worlds:[]){const n=five.has(r)?5:r.startsWith('echo-')?4:1;for(let i=1;i<=n;i++)keys.add(r+':'+i)}
 return [...keys].filter(k=>typeof k==='string'&&/^[a-z-]+:[1-5]$/.test(k)).slice(0,150)
}
function mergeJourney(result,id){
 const d=read(prefix+id,{letters:[],words:[],worlds:[],stages:[],progress:{}});
 d.worlds=[...new Set([...(Array.isArray(d.worlds)?d.worlds:[]),...(result.worlds||[])])];
 d.stages=[...new Set([...(Array.isArray(d.stages)?d.stages:[]),...(result.stages||[])])];
 write(prefix+id,d);
 const previous=window.__phonicsJourney;
 const next=Object.freeze({accountId:id,worlds:result.worlds||[],stages:result.stages||[],minStars:result.min_stars||0});
 window.__phonicsJourney=next;
 if(next.minStars===3)write('willena:phonics-passes:v1:'+id,{worlds:next.worlds,minStars:next.minStars});
 if(previous?.minStars!==next.minStars||JSON.stringify(previous?.worlds)!==JSON.stringify(next.worlds))
  window.dispatchEvent(new CustomEvent('phonics:journey-synced',{detail:next}));
}
export function syncJourney(){
 const a=verified;if(!a?.reward_eligible||a.preview)return Promise.resolve(null);
 journeyDirty=true;if(journeyTask)return journeyTask;
 journeyTask=(async()=>{let result;while(journeyDirty){journeyDirty=false;result=await rpc({p_stages:[]},a.id,journeyEndpoint);mergeJourney(result,a.id)}return result})().finally(()=>{journeyTask=null});
 return journeyTask;
}
export async function phonicsRpc(body){
 const a=verified;if(!a||a.preview)throw Error('Sign in first. Test mode cannot access school rewards.');
 if(body.p_action==='start'&&body.p_realm==='lost-isles'){void import('./phonics-stage-rewards.js?v=starsgate1').then(m=>m.flushStageRewards()).catch(()=>{});void syncJourney().catch(()=>{});}
 const result=await rpc(body,a.id);
 if(result.realm)mergeServerRealm(result.realm,{...result,words:Array.isArray(result.course)?result.course.slice(0,result.row).filter(x=>x.stage>0).map(x=>x.word):[]},a.id);
 if(result.status==='complete')void syncJourney().catch(()=>{});
 if(result.new_points>0||result.status==='complete'){
  window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.stars||0}}));
  try{localStorage.setItem('stars:refresh',String(Date.now()))}catch{}
 }
 return result
}

export async function phonicsStageRpc(body){const a=verified;if(!a||a.preview||!a.reward_eligible)throw Error('Student account required for school rewards.');return rpc(body,a.id,endpoint.replace('phonics_game_v1','phonics_stage_game_v2'));}
