import {ensureTeacherSession} from '/Teachers/auth-refresh.js?v=20261021-sessionfix1';
import {staffAccessToken} from '/Teachers/shared/staff-permissions.js?v=4';
// Reuse the existing verified session, including token refresh. Do not clear login on network errors.
let recovery=null;
export function recoverOperationsSession(){
 if(recovery)return recovery;
 recovery=(async()=>{
   const u=await ensureTeacherSession();
   if(!u?.success){const e=new Error(u?.temporary?'연결이 일시적으로 끊겼습니다. 다시 시도하세요.':'교직원 로그인이 만료되었습니다. 다시 로그인하세요.');e.sessionExpired=!u?.temporary;throw e}
   // whoami may succeed with a cookie even if the local bearer is expired.
   // Prefer a valid current bearer; refresh only when missing or expired.
   await staffAccessToken().catch(()=>{});
   return u;
 })().finally(()=>{recovery=null});
 return recovery;
}
export async function operationsFetch(path,body){
 const send=async()=>{
  const headers={};try{const token=window.WillenaAPI?.getLocalAccessToken?.()||localStorage.getItem('sb_access_token');if(token&&token.includes('.'))headers.Authorization='Bearer '+token}catch{}
  if(body!==undefined)headers['Content-Type']='application/json';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{const response=await fetch(path,{method:body===undefined?'GET':'POST',credentials:'include',cache:'no-store',headers,body:body===undefined?undefined:JSON.stringify(body),signal:controller.signal});const data=await response.json().catch(()=>({}));return {response,data}}finally{clearTimeout(timer)}
 };
 let {response,data}=await send();
 // Only replay after explicit 401. A failed network request may already have committed a write.
 if(response.status===401){
  const rejected=window.WillenaAPI?.getLocalAccessToken?.();
  await recoverOperationsSession();
  const latest=window.WillenaAPI?.getLocalAccessToken?.();
  if(!latest||latest===rejected)await staffAccessToken(true);
  ({response,data}=await send())
 }
 if(!response.ok){const e=new Error(data.error||(response.status===401?'교직원 세션을 복구하지 못했습니다. 다시 시도하세요.':'요청을 처리하지 못했습니다.'));e.status=response.status;throw e}
 return data;
}
