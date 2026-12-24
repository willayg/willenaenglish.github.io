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
async function rpc(token,body){
 const owner=uid(token);if(!owner)throw Error('Sign in first');
 const post=t=>fetch(endpoint,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(16000),headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let r=await post(token);if(r.status===401){const fresh=await staffAccessToken(true);if(uid(fresh)!==owner)throw Error('Account changed. Sign in again.');r=await post(fresh)}
 const data=await r.json().catch(()=>({}));if(!r.ok||data.success!==true)throw Error(data.message||'Could not confirm Christmas rewards');
 const active=uid(window.WillenaAPI?.getLocalAccessToken?.()||token);if(active!==owner)throw Error('Account changed. Sign in again.');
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
 const t=await currentToken();if(!t||!uid(t))return {eligible:false,guest:true,cleared:[]};
 const id=uid(t);
 // Recover a completed level whose network request was interrupted.
 for(const [level,answers] of Object.entries(pending(id))){if(allowed.has(level)&&Array.isArray(answers)){try{await claimWithToken(t,level,answers)}catch{}}}
 return rpc(t,{p_action:'status'});
}
export function renderChristmasReceipt(target,level,answers,onResult=()=>{}){
 const copy=answers.slice();target.hidden=false;target.replaceChildren();const info=document.createElement('div');info.setAttribute('role','status');info.style.cssText='color:inherit;font-weight:700;font-size:clamp(14px,3vw,20px);padding:6px 0;text-align:center';target.append(info);
 const retry=document.createElement('button');retry.type='button';retry.textContent='Retry saving';retry.hidden=true;target.append(retry);
 let expected=null;
 async function save(){
  if(!info.isConnected)return;retry.hidden=true;info.textContent='Saving Christmas rewards…';
  try{
   const t=await currentToken();if(!t||!uid(t)){info.textContent='Practice cleared! Sign in before playing to earn rewards.';return;}
   if(expected&&uid(t)!==expected)throw Error('Sign back into the original account.');
   expected=uid(t);const r=await claimWithToken(t,level,copy);if(!info.isConnected)return;
   if(!r.eligible){info.textContent='Practice cleared · student accounts earn rewards.';return;}
   info.textContent=r.already?'Already rewarded · level complete':('+'+r.points+' points · '+r.stars+' ★');
   if(r.jelly>0)info.textContent+=' · +'+r.jelly+'% Jelly Energy!';else if(!r.all_complete)info.textContent+=' · '+r.cleared.length+'/3 levels cleared';
   onResult(r);
  }catch(e){if(!info.isConnected)return;info.textContent='Rewards pending · '+e.message;retry.hidden=false}
 }
 retry.onclick=save;void save();
}
