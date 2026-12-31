// Authenticated, durable, account-scoped outbox shared by future games.
import {phonicsAccount,phonicsRpc} from './phonics-account.js?v=starsgate1';
import {createRewardDrainer,setRewardOutboxNotice,findOutboxes,readOutbox as read,writeOutbox as write,removeOutbox as remove} from './phonics-outbox.js?v=1';
const controllers=new Map();
function lostOutbox(owner,realm){
 const id=owner+':'+realm,legacy='willena:phonics-reward-outbox:v1:'+id,prefix='willena:phonics-reward-outbox:v2:'+id+':';
 if(controllers.has(id))return controllers.get(id);
 const key=run=>prefix+run,subscribers=new Set();let priority=null;
 const migrate=()=>{const old=read(legacy);if(!old||typeof old.run!=='string'||!Array.isArray(old.events))return;
  if(!old.events.length){remove(legacy);return}
  const k=key(old.run),existing=read(k);if(existing){const seen=new Set(existing.events.map(e=>e.seq));existing.events=[...existing.events,...old.events.filter(e=>!seen.has(e.seq))].sort((a,b)=>a.seq-b.seq);if(write(k,existing))remove(legacy)}
  else if(write(k,{...old,created:Number(old.created)||Date.now(),closed:true}))remove(legacy)
 };
 const list=()=>{if(phonicsAccount()?.id!==owner)return [];migrate();const all=findOutboxes(prefix);return all.sort((a,b)=>(b.s.run===priority)-(a.s.run===priority))};
 const drainer=createRewardDrainer({list,
  send:(s,batch)=>phonicsRpc({p_action:'sync',p_realm:realm,p_run:s.run,p_events:batch}),
  onReceipt:(data,s)=>{for(const cb of subscribers)cb.receipt?.(data,s)},
  onPending:(e,s)=>{for(const cb of subscribers)cb.pending?.(e,s)},
  onState:({blocked,pending})=>setRewardOutboxNotice('lost:'+id,blocked?'Rewards need retry · 다시 저장':pending?'Rewards pending · 다시 저장':null,()=>void drainer.retry())
 });
 window.addEventListener('online',()=>void drainer.flush());
 const controller={...drainer,subscribe(cb){subscribers.add(cb);return()=>subscribers.delete(cb)},setPriority(run){priority=run},
  record(run){migrate();return read(key(run))},
  append(run,event){migrate();const k=key(run),s=read(k,{run,events:[],created:Date.now(),closed:true});s.events.push(event);if(!write(k,s)){setRewardOutboxNotice('lost:'+id,'Cannot save rewards · 다시 저장',()=>void drainer.retry());return false}void drainer.flush();return true},
  reconcile(run,nextSeq){const k=key(run),s=read(k);if(!s)return;if(Number.isSafeInteger(nextSeq)){s.events=s.events.filter(e=>e.seq>=nextSeq);if(s.events.length)write(k,s);else remove(k)}},
  get pending(){return list().reduce((n,x)=>n+x.s.events.length,0)},
  block(run,message){const k=key(run),s=read(k);if(s?.events.length){s.blocked={message,at:Date.now(),code:'restart'};write(k,s);drainer.refresh()}}
 };
 controllers.set(id,controller);return controller
}
// Called from account boot without awaiting it. The game session attaches to
// the same controller, rather than running a second legacy queue consumer.
export function recoverLostRewards(realm,owner){if(phonicsAccount()?.id!==owner)return Promise.resolve(null);return lostOutbox(owner,realm).flush()}
export function createPhonicsRewardSession(realm,{onReceipt=()=>{},onPending=()=>{}}={}){
 const owner=phonicsAccount()?.id,eligible=phonicsAccount()?.reward_eligible===true;
 const outbox=eligible?lostOutbox(owner,realm):null;
 let run=null,nextSeq=0;
 const unsubscribe=outbox?.subscribe({receipt:(data)=>{if(run?.run_id===data.run_id){run=data;nextSeq=Math.max(nextSeq,data.next_seq);onReceipt(data)}},pending:(e)=>onPending(e)});
 async function flush(){if(outbox)await outbox.flush();return run}
 async function retry(){if(outbox)await outbox.retry();return run}
 async function start(restart=false){
  if(!eligible)return null;
  let current=await phonicsRpc({p_action:'start',p_realm:realm});
  outbox.setPriority(current.run_id);outbox.reconcile(current.run_id,current.next_seq);
  if(restart){
   const old=current.run_id;
   current=await phonicsRpc({p_action:'start',p_realm:realm,p_run:old,p_restart:true});
   // An explicitly restarted server run cannot accept new events. Retain its
   // unsent data for inspection instead of letting it poison the new run.
   if(current.run_id!==old)outbox.block(old,'Run restarted before all saved attempts were confirmed.');
  }else if(outbox.record(current.run_id)?.events?.length&&current.status==='active'){
   // Only the same active Lost Isles run must reconcile before new answers;
   // never await unrelated stage queues or loop a non-advancing receipt.
   let timer;await Promise.race([outbox.flush(),new Promise(resolve=>{timer=setTimeout(resolve,20500)})]).finally(()=>clearTimeout(timer));
   current=await phonicsRpc({p_action:'start',p_realm:realm});
   outbox.reconcile(current.run_id,current.next_seq);
   if(outbox.record(current.run_id)?.events?.length&&current.status==='active'){
    const e=Error('Saved attempts still need retry. Retry rewards, or restart this adventure.');e.rewardPending=true;onPending(e);throw e;
   }
  }
  run=current;nextSeq=current.next_seq;outbox.setPriority(run.run_id);onReceipt(run);void outbox.flush();return run
 }
 function answer(row,part,value){
  if(!eligible||!run||run.status!=='active')return;
  const item={seq:nextSeq,row,part,value};if(!outbox.append(run.run_id,item)){onPending(Error('Cannot save rewards.'));return}nextSeq++;return item
 }
 return {eligible,start,answer,flush,retry,get receipt(){return run},get pending(){return outbox?.pending||0},close(){unsubscribe?.()}}
}
