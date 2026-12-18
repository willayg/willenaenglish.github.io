import {saveTunnelClear} from './tunnel-study.js?v=20261219-quiz-rewards';

import {staffAccessToken} from '../sentence-genius/content.js?v=sg-no-approval-v4.1';
const base='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/rpc/', key='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const storageKey=uid=>'willena:tunnels:reward-outbox-v1:'+uid;
const inflight=new Map(), cache=new Map();
function identity(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).sub}catch{return null}}
function read(uid){
 try{const q=JSON.parse(localStorage.getItem(storageKey(uid))||'[]');if(Array.isArray(q)&&localStorage.getItem(storageKey(uid))!==null)return q;}catch{}
 return cache.get(uid)||[];
}
function store(uid,q){cache.set(uid,q);try{localStorage.setItem(storageKey(uid),JSON.stringify(q));}catch{}}
async function rpc(uid,name,body){
 let token=await staffAccessToken();if(identity(token)!==uid)token=await staffAccessToken(true);
 if(identity(token)!==uid)throw Error('Account changed. Sign in again.');
 const post=t=>fetch(base+name,{method:'POST',cache:'no-store',signal:AbortSignal.timeout(18000),headers:{apikey:key,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body)});
 let r=await post(token);
 if(r.status===401){token=await staffAccessToken(true);if(identity(token)!==uid)throw Error('Account changed. Sign in again.');r=await post(token);}
 const data=await r.json().catch(()=>({}));if(!r.ok||!data?.success)throw Error(data?.message||'Could not save Tunnel progress.');return data;
}
export async function startTunnelQuiz(session){
 const r=await rpc(session.id,'tunnel_quiz_start_v1',{p_book:session.book.id,p_unit:session.unit.id});
 if(!r.run_id||!Array.isArray(r.questions)||r.questions.length<3)throw Error('No verified vocabulary for this unit.');
 const bank=r.questions.map(q=>Object.assign([q.ko,q.en,...q.others.map(x=>x.en)],{lexicalId:q.id,choiceByText:new Map([[q.en,q.id],...q.others.map(x=>[x.en,x.id])])}));
 return {id:r.run_id,bank};
}
export function saveTunnelQuiz(uid,body){
 const id=uid+':'+body.p_run;if(inflight.has(id))return inflight.get(id);
 const q=read(uid);if(!q.some(x=>x.p_run===body.p_run))store(uid,[...q,body]);
 const {map, ...payload}=body;
 const save=rpc(uid,'tunnel_quiz_finish_v1',payload).then(result=>{
  if(result.escaped&&map?.book&&map?.unit&&map?.level)saveTunnelClear({id:uid,book:{id:map.book},unit:{id:map.unit},level:map.level},result.falls);
  store(uid,read(uid).filter(x=>x.p_run!==body.p_run));
  if(result.new_stars>0){window.dispatchEvent(new CustomEvent('stars:refresh',{detail:{earned:result.new_stars}}));try{localStorage.setItem('stars:refresh',String(Date.now()));}catch{}}
  return result;
 }).finally(()=>inflight.delete(id));
 inflight.set(id,save);return save;
}
export async function syncTunnelOutbox(uid){for(const body of read(uid)){try{await saveTunnelQuiz(uid,body);}catch{break;}}}
