import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
import {bunnyFoxPilotAccess} from './access.js?v=2-release';
const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/bunny_fox_finish_v1',key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const queues=new Map(),inflight=new Map();
const storageKey=uid=>'willena:bunny-fox:reward-outbox-v1:'+uid;
function read(uid){if(queues.has(uid))return queues.get(uid);let q=[];try{q=JSON.parse(localStorage.getItem(storageKey(uid))||'[]');if(!Array.isArray(q))q=[]}catch{}queues.set(uid,q);return q}
function persist(uid,q){queues.set(uid,q);try{localStorage.setItem(storageKey(uid),JSON.stringify(q))}catch{}}
function sub(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
async function send(uid,body){
 const access=await bunnyFoxPilotAccess();if(!access.allowed||access.id!==uid)throw Error('Account changed. Sign in again.');
 let token=await staffAccessToken();if(sub(token)!==uid)token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');
 const post=t=>fetch(endpoint,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let response=await post(token);if(response.status===401){token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');response=await post(token)}
 const result=await response.json().catch(()=>({}));if(!response.ok||result?.success!==true)throw Error(result?.message||'Could not confirm rewards.');
 return result
}
export async function saveBunnyReward(uid,body){
 if(!uid||!body?.p_run)throw Error('Missing run');
 const q=read(uid);if(!q.some(x=>x.p_run===body.p_run))persist(uid,[...q,body]);
 const id=uid+':'+body.p_run;if(inflight.has(id))return inflight.get(id);
 const promise=send(uid,body).then(result=>{persist(uid,read(uid).filter(x=>x.p_run!==body.p_run));window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.new_stars}}));try{localStorage.setItem('stars:refresh',String(Date.now()))}catch{}return result}).finally(()=>inflight.delete(id));
 inflight.set(id,promise);return promise
}
export async function retryBunnyRewards(uid){if(!uid)return;for(const body of [...read(uid)]){try{await saveBunnyReward(uid,body)}catch(e){console.warn('[Bunny Fox] pending reward',e);break}}}

 // Use the dashboard's authenticated ledger summary. Never estimate a student's balance.
export async function loadBunnyJellyBalance(uid){
 let token=await staffAccessToken();if(sub(token)!==uid)token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');
 const url=endpoint.replace('bunny_fox_finish_v1','jelly_energy_summary_v3');
 const post=t=>fetch(url,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({})});
 let response=await post(token);if(response.status===401){token=await staffAccessToken(true);if(sub(token)!==uid)throw Error('Account changed.');response=await post(token)}
 if(!response.ok)throw Error('Jelly Energy unavailable');
 const data=await response.json(),row=data.students?.find(x=>String(x.student_id)===String(uid));
 if(!row||row.energy_total==null||!Number.isFinite(Number(row.energy_total)))throw Error('Jelly Energy unavailable');
 return Number(row.energy_total);
}
