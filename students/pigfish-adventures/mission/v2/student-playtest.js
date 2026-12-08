import {studentIdentity,staffAccessToken} from '/students/sentence-genius/content.js';
const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/pigfish_student_playtest_v1',key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
let account=null;
function sub(token){try{return JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
async function rpc(args){
 let token=await staffAccessToken();
 if(account?.id&&sub(token)!==account.id)token=await staffAccessToken(true);
 if(!account?.id||sub(token)!==account.id)throw Error('Student account changed. Sign in again.');
 const send=t=>fetch(endpoint,{method:'POST',cache:'no-store',headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(args)});
 let r=await send(token);if(r.status===401){token=await staffAccessToken(true);if(sub(token)!==account.id)throw Error('Account changed');r=await send(token);}
 if(!r.ok){const error=Error(r.status===403?'Participation not authorized':'Unable to save playtest data');error.status=r.status;throw error}return r.json();
}
// Dashboard eligibility check; does not accept the notice or begin recording.
export async function studentPlaytestStatus(){
 account=await studentIdentity();
 if(!account?.id)return {allowed:false};
 return rpc({p_action:'status'});
}
export async function initializeStudentPlaytest(){
 const gate=document.getElementById('studentConsent'),status=document.getElementById('studentConsentStatus'),accept=document.getElementById('studentConsentAccept');
 gate.hidden=true;document.getElementById('openingMenu').inert=true;
 try{
  account=await studentIdentity();
  if(!account.id)throw Error('Sign in first');
  const result=await rpc({p_action:'status'});
  if(!result.allowed){gate.hidden=false;status.textContent='아직 참여할 수 없습니다. 학원에 문의해 주세요.';return null}
  if(!result.accepted){
   gate.hidden=false;status.textContent='참여 안내를 확인해 주세요.';accept.hidden=false;
   await new Promise(resolve=>{accept.onclick=async()=>{accept.disabled=true;try{await rpc({p_action:'accept'});resolve()}catch(e){status.textContent='연결이 원활하지 않습니다. 다시 시도해 주세요.';accept.disabled=false}}});
  }
  gate.hidden=true;document.getElementById('openingMenu').inert=false;
  return {id:account.id,earned:result.earned||[]};
 }catch(e){gate.hidden=false;status.textContent='학생 계정으로 로그인한 뒤 다시 열어 주세요.';return null}
}
export async function withdraw(){return rpc({p_action:'withdraw'})}
const expiry=24*60*60*1000;
const fresh=e=>e&&Number.isFinite(Date.parse(e.time))&&Date.parse(e.time)>Date.now()-expiry;
// Keep transcript text only in memory or the temporary upload queue; retain a sequence marker, not a local transcript.
export function transcriptStorage(store,gameId){
 const transcriptKey='pigfish-playtest-transcript-v1';let mem=null;
 return {getItem(k){if(k!==transcriptKey)return store.getItem(k);if(mem!==null)return mem;return store.getItem(k)},
 setItem(k,v){if(k!==transcriptKey)return store.setItem(k,v);mem=v;const last=JSON.parse(v).at(-1);store.setItem(k,JSON.stringify(last?[{id:last.id,time:last.time,type:'sequence-marker'}]:[]))},
 removeItem(k){if(k===transcriptKey)mem=null;store.removeItem(k)}};
}
export function createStudentTransport({storage,gameId,sessionId,onStatus=()=>{},onReward=()=>{}}){
 const key=gameId+'-cloud-outbox-v1';let queue=[],active=false,sending=false,timer=null,failures=0,blocked=false;
 try{queue=JSON.parse(storage.getItem(key)||'[]').filter(v=>v.sessionId===sessionId&&fresh(v.entry))}catch{}
 const persist=()=>{try{storage.setItem(key,JSON.stringify(queue))}catch{}};
 const status=message=>onStatus({active,pending:queue.length,message});
 function schedule(delay=350){if(timer!==null||sending||!queue.length||blocked)return;timer=setTimeout(()=>{timer=null;void flush()},delay)}
 async function flush(){
  if(sending||blocked||!queue.length)return false;
  queue=queue.filter(v=>fresh(v.entry));persist();if(!queue.length)return true;
  sending=true;const batch=queue.slice(0,12);
  try{
   const result=await rpc({p_action:'ingest',p_run:sessionId,p_entries:batch.map(v=>v.entry)});
   const delivered=new Set(batch.map(v=>v.entry.id));queue=queue.filter(v=>!delivered.has(v.entry.id));persist();failures=0;
   for(const reward of result.rewards||[])onReward(reward);
   status(queue.length?'Uploading…':'Synced to private test database');return true;
  }catch(e){failures++;if(e.status===403){blocked=true;active=false;status('Participation no longer authorized');}else status('Offline or upload unavailable. Will retry.');return false}
  finally{sending=false;if(queue.length&&!blocked)schedule(Math.min(30000,350*Math.pow(2,Math.min(failures,6))))}
 }
 function start(){active=true;status('Cloud test recording');schedule();return true}
 function add(entry){if(!active||!fresh(entry))return;queue=queue.filter(v=>fresh(v.entry));queue.push({sessionId,version:'student-v1',entry});persist();schedule()}
 function stop(){active=false;status('Recording stopped; finishing uploads');schedule()}
 function clear(){queue=[];persist()}
 persist();
 return {start,add,stop,clear,flush,get active(){return active},get pending(){return queue.length}};
}
