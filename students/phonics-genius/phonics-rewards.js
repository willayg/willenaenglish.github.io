// Authenticated, durable, account-scoped outbox shared by future games.
import {phonicsAccount,phonicsRpc} from './phonics-account.js?v=progress1';
const read=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k))??fallback}catch{return fallback}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
export function createPhonicsRewardSession(realm,{onReceipt=()=>{},onPending=()=>{}}={}){
 const owner=phonicsAccount()?.id,eligible=phonicsAccount()?.reward_eligible===true;
 const storage='willena:phonics-reward-outbox:v1:'+owner+':'+realm;
 let run=null,nextSeq=0,pending=[],inflight=null,retryTimer=null,closed=false;
 function persist(){if(run&&eligible)write(storage,{run:run.run_id,events:pending})}
 function loadPending(){const a=read(storage,null);return a&&typeof a.run==='string'&&Array.isArray(a.events)?a:null}
 function scheduleRetry(){clearTimeout(retryTimer);if(!closed)retryTimer=setTimeout(()=>{void flush().catch(()=>{})},5000)}
 async function flush(){
  if(!eligible||!run||!pending.length)return run;if(inflight)return inflight;
  const batch=pending.slice(0,100),id=run.run_id;
  inflight=(async()=>{
   try{
    const data=await phonicsRpc({p_action:'sync',p_realm:realm,p_run:id,p_events:batch});
    if(run?.run_id!==id)throw Error('Active run changed.');
    pending=pending.filter(e=>e.seq>=data.next_seq);run=data;persist();onReceipt(data);
    return data;
   }catch(e){onPending(e);scheduleRetry();throw e}
   finally{inflight=null}
  })();
  const data=await inflight;
  if(pending.length)return flush();
  return data
 }
 async function restoreOutbox(){
  const q=loadPending();if(!q?.events?.length)return;
  // Apply the old run first, then resume from the actual authoritative
  // server state. No identity or reward totals ever come from the device.
  let events=q.events.slice();while(events.length){
   const data=await phonicsRpc({p_action:'sync',p_realm:realm,p_run:q.run,p_events:events.slice(0,100)});
   events=events.filter(e=>e.seq>=data.next_seq);write(storage,{run:q.run,events});onReceipt(data)
  }
 }
 async function start(restart=false){
  if(!eligible)return null;
  if(inflight)await inflight;if(pending.length)await flush();
  await restoreOutbox();
  let current=await phonicsRpc({p_action:'start',p_realm:realm});
  if(restart)current=await phonicsRpc({p_action:'start',p_realm:realm,p_run:current.run_id,p_restart:true});
  run=current;pending=[];nextSeq=current.next_seq;persist();onReceipt(current);return run
 }
 function answer(row,part,value){
  if(!eligible||!run||run.status!=='active')return;
  const item={seq:nextSeq++,row,part,value};pending.push(item);persist();void flush().catch(()=>{});return item
 }
 window.addEventListener('online',()=>{void flush().catch(()=>{})});
 return {eligible,start,answer,flush,get receipt(){return run},get pending(){return pending.length},close(){closed=true;clearTimeout(retryTimer)}}
}
