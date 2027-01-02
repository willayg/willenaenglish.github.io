// Shared durable reward delivery for both stage and Lost Isles queues.
const BACKOFF=[5000,15000,45000];
const MAX_FAILURES=BACKOFF.length+1;
const RETRYABLE_LOCK_CODES=new Set(['P0001']);
export const readOutbox=(k,d=null)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
export const writeOutbox=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export function removeOutbox(k){try{localStorage.removeItem(k);return true}catch{return false}}
export function findOutboxes(prefix){const keys=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix))keys.push(k)}}catch{}return keys.map(k=>({k,s:readOutbox(k)})).filter(x=>Array.isArray(x.s?.events)&&x.s.events.length).sort((a,b)=>(a.s.created||0)-(b.s.created||0)||a.k.localeCompare(b.k))}
// Older cached callers import this. Delivery state stays in the local
// outbox and in diagnostic events, never in a child-facing retry control.
export function setRewardOutboxNotice(){}
const SLOW_RETRY=5*60*1000;
function recoverable(s){
 const code=s.blocked?.code;
 return code==='delivery'||code==='P0001'||code===408||code===429||(Number(code)>=500&&Number(code)<600);
}
function failure(s,e){
 const n=(Number(s.delivery_failures)||0)+1;
 const detail={message:String(e?.message||e||'Reward delivery failed.').slice(0,240),code:e?.code||e?.status||'delivery',at:Date.now()};
 s.delivery_failures=n;
 if(s.realm==='short-e'&&s.stage===5)s.repairRetryV2=true;
 // Invalid requests are isolated immediately. A locked prerequisite can become
 // valid after another queued stage succeeds, so give P0001 bounded retries.
 if(n>=MAX_FAILURES||([400,403,422].includes(e?.status)&&!RETRYABLE_LOCK_CODES.has(e?.code))){
  s.blocked=detail;delete s.retry_at;
  if(recoverable(s))s.retry_at=Date.now()+SLOW_RETRY;
 }else s.retry_at=Date.now()+BACKOFF[n-1];
}
function clearFailure(s){delete s.blocked;delete s.delivery_failures;delete s.retry_at}
function deadline(p){let timer;return Promise.race([Promise.resolve(p),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Reward delivery timed out.')),20000)})]).finally(()=>clearTimeout(timer))}
// One pass tries all ready runs fairly. Failure metadata lives with the events
// so reloads do not reset the budget. Success resets only that run's budget.
export function createRewardDrainer({list,send,onReceipt=()=>{},onPending=()=>{},onState=()=>{},read=readOutbox,write=writeOutbox,remove=removeOutbox}){
 let task=null,timer=null;const storageFailures=new Set();
 // A release can fix a rejected batch. Reopen the old Short E queue
 // once, without touching its unacknowledged events or other accounts.
 function wake(reconnected=false){
  if(reconnected)storageFailures.clear();
  for(const {k,s} of list()){
   const repair=s.realm==='short-e'&&s.stage===5&&!s.repairRetryV2&&(s.blocked||s.retry_at);
   if(repair){s.repairRetryV2=true;clearFailure(s)}
   else if(s.blocked&&recoverable(s)){
    s.retry_at ||= (s.blocked.at||Date.now())+SLOW_RETRY;
    if(s.retry_at>Date.now()&&!reconnected)continue;
    delete s.blocked;delete s.retry_at;
   }else if(reconnected&&!s.blocked&&s.retry_at){delete s.retry_at}
   else continue;
   if(save(k,s))storageFailures.delete(k);
  }
 }
 const ready=()=>list().filter(({k,s})=>!storageFailures.has(k)&&!s.blocked&&!(Number(s.retry_at)>Date.now()));
 function refresh(){clearTimeout(timer);const all=list(),blocked=all.some(({k,s})=>s.blocked||storageFailures.has(k)),pending=all.length>0;
  const now=Date.now();
  const future=all.filter(({k,s})=>!storageFailures.has(k)&&(!s.blocked||recoverable(s)))
   .map(({s})=>Number(s.retry_at)||(s.blocked?.at?s.blocked.at+SLOW_RETRY:0)).filter(t=>t>0);
  if(!task&&ready().length)timer=setTimeout(()=>{void flush()},0);
  else if(future.length)timer=setTimeout(()=>{void flush()},Math.max(10,Math.min(...future)-now));
  onState({blocked,pending});
 }
 function save(k,s){if(!write(k,s)){storageFailures.add(k);return false}return true}
 function flush(event){
  if(task)return task;clearTimeout(timer);wake(event?.type==='online');
  task=(async()=>{let last=null;for(;;){const item=ready()[0];if(!item)break;const {k,s}=item,batch=s.events.slice(0,100);let result;
   try{
    result=await deadline(send(s,batch));
    if(!Number.isSafeInteger(result?.next_seq)||result.next_seq<=batch[0].seq)throw Error('Reward receipt did not advance.');
   }catch(e){
    const current=read(k,s);failure(current,e);save(k,current);
    try{onPending(e,current)}catch{};continue;
   }
   const current=read(k,s);current.events=current.events.filter(e=>e.seq>=result.next_seq);clearFailure(current);
   if(current.closed&&!current.events.length){if(!remove(k))storageFailures.add(k)}
   else save(k,current);
   last=result;try{onReceipt(result,current)}catch(e){console.warn('Reward receipt UI update failed',e)}
  }return last})().finally(()=>{task=null;refresh()});
  return task;
 }
 function retry(){for(const {k,s} of list()){clearFailure(s);if(save(k,s))storageFailures.delete(k)}return flush()}
 return {flush,retry,refresh,get pending(){return list().some(x=>x.s.events.length)},get blocked(){return list().some(({k,s})=>s.blocked||storageFailures.has(k))}};
}
