// Free Talking homework/classwork pilot only. No browser-supplied grade is accepted.
const PROJECT='https://fiieuiktlsivwfgyivai.supabase.co';
const GRADER='https://students.willenaenglish.com/api/free-talking-grade';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const fail=(status,error)=>json(status,{success:false,ready:false,error});
const read=async r=>({status:r.status,ok:r.ok,value:await r.json().catch(()=>null)});
const get=(url,headers,ms)=>fetch(url,{headers,signal:AbortSignal.timeout(ms),redirect:'error'}).then(read);
const post=(url,headers,body,ms)=>fetch(url,{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(ms),redirect:'error'}).then(read);
const rpc=(name,headers,body)=>post(PROJECT+'/rest/v1/rpc/'+name,headers,body,9000);
function serverKey(){
 let modern='';try{modern=JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')||'{}').default||'';}catch{}
 return modern.startsWith('sb_secret_')?modern:Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')||'';
}
function publicKey(){
 let modern='';try{modern=JSON.parse(Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')||'{}').default||'';}catch{}
 return modern||Deno.env.get('SUPABASE_ANON_KEY')||'';
}
Deno.serve(async req=>{
 if(req.method!=='POST')return fail(405,'Method not allowed');
 const bearer=req.headers.get('Authorization')||'';
 if(!/^Bearer [-\w]+\.[-\w]+\.[-\w]+$/i.test(bearer)||bearer.length>8192)return fail(401,'Student sign-in required');
 try{
  const key=publicKey();
  if(!key)return fail(503,'Pilot student authentication unavailable');
  const u={apikey:key,Authorization:bearer};
  const auth=await get(PROJECT+'/auth/v1/user',u,8000);
  const id=String(auth.value?.id||'');
  if(!auth.ok||!UUID.test(id))return fail(401,'Student sign-in required');
  const badge=await rpc('homework_pilot_v1',u,{p_action:'badge',p_payload:{}});
  if(!badge.ok||badge.value?.allowed!==true||badge.value?.kind!=='student')return fail(403,'Pilot students only');
  const raw=await req.text();
  if(raw.length>12000)return fail(413,'Request too large');
  let body;try{body=JSON.parse(raw)}catch{return fail(400,'Invalid request')}
  const service=serverKey();
  if(!service)return json(503,{ready:false,reason:'binding_missing'});
  const admin={apikey:service,...(service.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+service})};
  if(body?.kind==='ready'){
   const status=await rpc('homework_pilot_talking_grade_ready_v1',admin,{});
   return status.ok&&status.value===true?json(200,{ready:true}):
    json(503,{ready:false,reason:[401,403].includes(status.status)?'credential_rejected':'database_unavailable'});
  }
  const {session_id,question_id}=body||{};
  const action=body?.action==='rehearse'?'rehearse':'grade';
  const answer=typeof body?.answer==='string'?body.answer.trim():'';
  if(!UUID.test(session_id||'')||!UUID.test(question_id||'')||answer.length<3||answer.length>800||!/[a-z]/i.test(answer)||
   (action==='rehearse'&&!UUID.test(body.original_attempt_id||'')))return fail(400,'Invalid speaking answer');
  const active=await rpc('homework_pilot_talking_grade_state_v1',u,{p_session:session_id});
  if(!active.ok||active.value!==true)return fail(409,'This classwork or homework has closed');
  const outcome=await post(GRADER,{Authorization:bearer,'X-Willena-Pilot-Evaluate':'1'},
   {session_id,question_id,answer,action,...(action==='rehearse'?{original_attempt_id:body.original_attempt_id}:{})},42000);
  if(!outcome.ok)return json(outcome.status,outcome.value?.success===false?outcome.value:{success:false,error:'Could not grade speaking answer'});
  const value=outcome.value;
  if(value?.success!==true)return fail(503,'Could not grade speaking answer');
  if(value.reused===true&&value.attempt?.session_id===session_id&&value.attempt?.student_id===id&&value.attempt?.question_id===question_id)
   return json(200,{success:true,reused:true,attempt:value.attempt});
  if(action==='rehearse'&&value.passed===false)return json(200,{success:true,passed:false,message:value.message});
  const row=value.pilot_evaluation;
  if(!row||row.session_id!==session_id||row.student_id!==id||row.question_id!==question_id||row.answer_text!==answer||
   row.grade_source!==(action==='rehearse'?'rehearsal':'ai')||!Number.isInteger(row.score_total_v2)||row.score_total_v2<0||row.score_total_v2>10)
   return fail(503,'Could not verify speaking grade');
  const saved=await rpc('homework_pilot_talking_save_grade_v1',admin,{p_student:id,p_attempt:row});
  if(!saved.ok||!saved.value?.[0])return fail(503,'말하기 결과를 저장하지 못했어요. 다시 시도해 주세요.');
  return json(200,{success:true,attempt:saved.value[0],...(action==='rehearse'?{passed:true}:{quota:value.quota})});
 }catch{return fail(503,'Pilot speaking grader unavailable');}
});