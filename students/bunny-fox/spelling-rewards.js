import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
const base='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/', key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
function identity(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
async function rpc(uid,name,body){
 let token=await staffAccessToken();if(identity(token)!==uid)token=await staffAccessToken(true);
 if(identity(token)!==uid)throw Error('Account changed. Sign in again.');
 const post=t=>fetch(base+name,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(18000),headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let r=await post(token);
 if(r.status===401){token=await staffAccessToken(true);if(identity(token)!==uid)throw Error('Account changed. Sign in again.');r=await post(token);}
 const data=await r.json().catch(()=>({}));if(!r.ok||data?.success===false)throw Error(data?.message||'Could not save spelling progress.');return data;
}
export async function startSpellingRun(session){const r=await rpc(session.id,'spelling_start_v1',{p_book:session.book.id,p_unit:session.unit.id});if(!r.run_id||!Array.isArray(r.questions)||!r.questions.length)throw Error('No verified spelling vocabulary.');return {runId:r.run_id,bank:r.questions.map(q=>Object.assign([q.ko,q.en],{lexicalId:q.id}))};}
export async function saveSpellingRun(session){return rpc(session.id,'spelling_finish_v1',{p_run:session.runId,p_events:session.events});}
export async function loadSpellingProgress(uid,book){return rpc(uid,'spelling_progress_v1',{p_book:book});}

export async function loadCombinedProgress(uid,book){return rpc(uid,'combined_tunnel_progress_v1',{p_book:book});}
