import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/bunny_fox_christmas_v1';
const key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const allowed=new Set(['worlds','tunnels','spelling']);
const inflight=new Map();
function uid(token){try{return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub||null}catch{return null}}
const outboxKey=id=>'willena:christmas-2026:pending:'+id;
function pending(id){try{const x=JSON.parse(localStorage.getItem(outboxKey(id))||'{}');return x&&typeof x==='object'?x:{}}catch{return {}}}
function stash(id,level,answers){try{const q=pending(id);if(answers)q[level]=answers;else delete q[level];localStorage.setItem(outboxKey(id),JSON.stringify(q))}catch{}}
async function currentToken(){try{return await staffAccessToken()}catch{return null}}
function localOwner(){return uid(window.WillenaAPI?.getLocalAccessToken?.())}
// Capture identity at launch. A later sign-in on a shared tablet cannot inherit this run.
export function beginChristmasRun(){
 const run={owner:localOwner()};
 if(!run.owner)run.ready=currentToken().then(token=>{run.owner=uid(token)});
 return run;
}
const practiceKey=id=>'willena:christmas-2026:practice:'+(id||'guest');
function rememberPractice(id,level){
 try{sessionStorage.setItem(practiceKey(id)+':'+level,'1')}catch{}
}
function practiceLevels(id){
 try{return [...allowed].filter(level=>sessionStorage.getItem(practiceKey(id)+':'+level)==='1')}catch{return []}
}
function deadline(){
 if(typeof AbortSignal!=='undefined'&&AbortSignal.timeout)return AbortSignal.timeout(16000);
 const controller=new AbortController();
 setTimeout(()=>controller.abort(),16000);
 return controller.signal;
}
async function rpc(token,body){
 const owner=uid(token);if(!owner)throw Error('Sign in first');
 const post=t=>fetch(endpoint,{method:'POST',cache:'no-store',signal:deadline(),keepalive:true,headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let r=await post(token);if(r.status===401){const fresh=await staffAccessToken(true);if(uid(fresh)!==owner)throw Error('Account changed. Sign in again.');r=await post(fresh)}
 const data=await r.json().catch(()=>({}));if(!r.ok||data.success!==true)throw Error(data.message||'Could not confirm Christmas rewards');
 const active=localOwner();if(active&&active!==owner)throw Error('Account changed. Sign in again.');
 return data;
}
async function claimWithToken(token,level,answers){
 if(!allowed.has(level)||!Array.isArray(answers))throw Error('Invalid level');
 const id=uid(token);if(!id)throw Error('Sign in first');const k=id+':'+level;
 if(inflight.has(k))return inflight.get(k);
 stash(id,level,answers);
 const work=rpc(token,{p_action:'claim',p_level:level,p_answers:answers}).then(result=>{stash(id,level,null);if(result.eligible&&(result.points||result.stars||result.jelly)){window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.stars||0}}));try{localStorage.setItem('stars:refresh',String(Date.now()))}catch{}}return result}).finally(()=>inflight.delete(k));
 inflight.set(k,work);return work;
}
export async function christmasStatus(){
 const before=localOwner(),t=await currentToken();
 if(before&&uid(t)!==before)throw Error('Sign back into the original account.');
 if(!uid(t))return {eligible:false,guest:true,cleared:practiceLevels(null)};
 const id=uid(t);
 // Recover a completed level whose network request was interrupted.
 for(const [level,answers] of Object.entries(pending(id))){if(allowed.has(level)&&Array.isArray(answers)){try{await claimWithToken(t,level,answers)}catch{}}}
 const status=await rpc(t,{p_action:'status'});
 if(!status.eligible)status.cleared=practiceLevels(id);
 status.pending=Object.keys(pending(id)).filter(k=>allowed.has(k)&&!status.cleared.includes(k));
 return status;
}
// Older cached pages passed the callback in the fourth position.
const initialOwner=localOwner();
export function renderChristmasReceipt(target,level,answers,run,onResult=()=>{}){
 if(typeof run==='function'){onResult=run;run=null}
 if(!run)run=initialOwner?{owner:initialOwner}:beginChristmasRun();
 const copy=answers.slice();target.hidden=false;target.replaceChildren();const info=document.createElement('div');info.setAttribute('role','status');info.style.cssText='color:inherit;font-weight:700;font-size:clamp(14px,3vw,20px);padding:6px 0;text-align:center';target.append(info);
 const retry=document.createElement('button');retry.type='button';retry.textContent='Retry saving';retry.hidden=true;target.append(retry);
 // Persist before the first await, even when a refresh or navigation interrupts saving.
 if(run.owner)stash(run.owner,level,copy);
 async function save(){
  if(!info.isConnected)return;retry.hidden=true;info.textContent='Saving Christmas rewards…';
  try{
   if(run.ready)await run.ready;
   if(!run.owner){rememberPractice(null,level);info.textContent='Practice cleared! Sign in before playing to earn rewards.';return;}
   const t=await currentToken();
   if(!t)throw Error('Reconnect or sign in again to save.');
   if(uid(t)!==run.owner)throw Error('Sign back into the original account.');
   const r=await claimWithToken(t,level,copy);if(!info.isConnected)return;
   if(!r.eligible){rememberPractice(run.owner,level);info.textContent='Practice cleared · student accounts earn rewards.';return;}
   info.textContent=r.already?'Already rewarded · level complete':('+'+r.points+' points · '+r.stars+' ★');
   if(r.jelly>0)info.textContent+=' · +'+r.jelly+'% Jelly Energy!';else if(!r.all_complete)info.textContent+=' · '+r.cleared.length+'/3 levels cleared';
   onResult(r);
  }catch(e){if(!info.isConnected)return;info.textContent='Rewards pending · '+e.message;retry.hidden=false}
 }
 retry.onclick=save;void save();
}
