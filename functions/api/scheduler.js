// Same-origin staff API, using the existing Supabase JWT and staff RLS.
const BASE='https://fiieuiktlsivwfgyivai.supabase.co',KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff'}});
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
const dateOk=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&!isNaN(Date.parse(s))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const monthOk=s=>dateOk(s)&&s.endsWith('-01');
const str=(s,max)=>{if(typeof s!=='string'||s.length>max)fail('Invalid text field');return s.trim()};
const integer=(n,max=2147483647)=>{if(!Number.isSafeInteger(n)||n<0||n>max)fail('Invalid numeric field');return n};
async function auth(req){
 const tokens=[],cookie=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)sb_access=([^;]+)/);if(cookie)try{tokens.push(decodeURIComponent(cookie[1]))}catch{}
 const bearer=(req.headers.get('Authorization')||'').match(/^Bearer\s+(\S+)$/i);if(bearer&&!tokens.includes(bearer[1]))tokens.push(bearer[1]);
 for(const token of tokens){const headers={apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'};
 const u=await fetch(BASE+'/auth/v1/user',{headers,cache:'no-store'});if(!u.ok)continue;const user=await u.json();if(!uuid.test(user.id||''))continue;
 const check=await fetch(BASE+'/rest/v1/rpc/willena_is_approved_staff',{method:'POST',headers,body:'{}',cache:'no-store'});if(!check.ok)fail('Staff permission check unavailable',503);if(await check.json()!==true)fail('Approved staff only',403);return {headers,id:user.id}}
 fail('Teacher login required',401);
}
async function db(a,path,method='GET',body,merge=false){const r=await fetch(BASE+'/rest/v1/'+path,{method,headers:{...a.headers,Prefer:merge?'resolution=merge-duplicates,return=representation':'return=representation'},body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});const data=await r.json().catch(()=>null);if(!r.ok){console.error('library',r.status,data?.code||'');fail(r.status===401||r.status===403?'Staff access denied':data?.code==='23505'?(data.message?.startsWith('A selected absence')?data.message:'A selected absence is already registered.'):data?.code==='P0001'?data.message:'Could not save or load makeup records ('+r.status+').',r.status===401||r.status===403?r.status:data?.code==='23505'?409:data?.code==='P0001'?400:502)}return data}
const path=(t,p)=>t+'?'+new URLSearchParams(p);
async function all(a,t,p){let out=[];for(let offset=0;offset<30000;offset+=500){const rows=await db(a,path(t,{...p,limit:'500',offset:String(offset)}));if(!Array.isArray(rows))fail('Invalid database response',502);out.push(...rows);if(rows.length<500)return out}fail('Too many records',400)}
const roster=a=>all(a,'profiles',{select:'id,name,korean_name,username,class,approved',role:'eq.student',approved:'eq.true',or:'(is_ghost.is.null,is_ghost.eq.false)',order:'class.asc,name.asc,id.asc'});


const sessions='willena_makeup_sessions_v1',settings='willena_scheduler_settings_v1',absences='class_makeups_v1';
const sessionCols='id,session_date,start_time,duration_minutes,teacher,teacher_id,recurring_id,makeup_type,status,content,updated_at';
const absenceCols='id,student_id,student_name,korean_name,class_name,missed_date,status,makeup_type,absence_reason,notes,missed_teacher_id,session_id,makeup_date,makeup_time';
export async function onRequest({request}){try{
 const u=new URL(request.url),action=u.searchParams.get('action')||'';
 if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed'},405);
 if(request.method==='POST'&&request.headers.get('Origin')!==u.origin)return json({error:'Origin rejected'},403);
 const a=await auth(request);
 const level=await db(a,'rpc/willena_staff_level_v1','POST',{p_feature:'scheduler'});if(typeof level!=='number'||level<(request.method==='GET'?1:2))fail('Permission denied: scheduler',403);
 if(request.method==='GET'&&action==='list'){
  const [students,library,records,bookings,config,lines,lineClasses,schedulerStaff,staffProfiles,participants,overrides,groups,rules,arrangements]=await Promise.all([roster(a),all(a,'library_session_schedule_v1',{select:'class_name,start_time,duration_minutes,weekdays',order:'start_time.asc,class_name.asc'}),all(a,absences,{select:absenceCols,order:'missed_date.desc,id.asc'}),all(a,sessions,{select:sessionCols,order:'session_date.asc,start_time.asc,id.asc'}),db(a,settings+'?id=eq.1&select=*'),all(a,'willena_teaching_lines_v1',{select:'id,label,position,anchor_teacher_id',order:'position.asc'}),all(a,'willena_teaching_line_classes_v1',{select:'class_name,line_id,teaching_minutes,ai_minutes',order:'class_name.asc'}),all(a,'willena_scheduler_staff_v1',{select:'profile_id,position',order:'position.asc'}),all(a,'profiles',{select:'id,name,role,approved',role:'in.(teacher,admin)',order:'name.asc,id.asc'}),all(a,'willena_scheduler_participants_v1',{select:'session_id,student_id',order:'session_id.asc,student_id.asc'}),all(a,'willena_day_overrides_v1',{select:'day_date,kind,title,pause_rotation,suspend_all',order:'day_date.asc'}),all(a,'willena_event_groups_v1',{select:'id,day_date,title,start_time,duration_minutes,class_names,staff_ids',order:'day_date.asc,start_time.asc,id.asc'}),all(a,'willena_recurring_makeups_v1',{select:'*',order:'start_date.asc,id.asc'}),all(a,'willena_student_arrangements_v1',{select:'*',order:'start_date.asc,id.asc'})]);
  return json({students,library,records,bookings,config:config[0],lines,lineClasses,schedulerStaff,staffProfiles,participants,overrides,groups,rules,arrangements});
 }
 if(request.method==='GET'&&action==='one-off-classes'){
  const from=u.searchParams.get('from'),to=u.searchParams.get('to');
  if(!dateOk(from)||!dateOk(to)||to<from||Date.parse(to)-Date.parse(from)>62*86400000)fail('Invalid schedule date range');
  return json({oneOffClasses:await db(a,'rpc/willena_one_off_classes_between_v1','POST',{p_from:from,p_to:to})});
 }
 if(request.method==='GET'&&action==='brief-notice'){
 const today=new Date(Date.now()+9*3600000).toISOString().slice(0,10),end=new Date(Date.now()+9*3600000+7*86400000).toISOString().slice(0,10);
 return json({briefings:await all(a,'willena_daily_briefings_v1',{select:'brief_date,revision,published_at',and:'(brief_date.gte.'+today+',brief_date.lte.'+end+')',order:'brief_date.asc'})});
 }
 if(request.method==='GET'&&action==='brief'){const d=u.searchParams.get('date');if(!dateOk(d))fail('Invalid date');return json(await db(a,'rpc/willena_ops_brief_v1','POST',{p_date:d,p_publish:false}));}
 if(request.method!=='POST')fail('Unknown action',404);
 const raw=await request.text();if(raw.length>30000)fail('Request too large',413);let b;try{b=JSON.parse(raw)}catch{fail('Invalid JSON')};if(!b||typeof b!=='object')fail('Invalid request');
 if(action==='event'){if(!dateOk(b.from)||!dateOk(b.to))fail('Invalid date');await db(a,'rpc/willena_ops_save_day_v1','POST',{p_from:b.from,p_to:b.to,p_kind:b.kind,p_title:str(b.title??'',120),p_pause:b.pause,p_all:b.all,p_group:b.group??null});return json({success:true});}
 if(action==='recurring'){return json(await db(a,'rpc/willena_ops_recurring_v1','POST',{p_student:b.student_id,p_teacher:b.teacher_id,p_from:b.from,p_to:b.to,p_days:b.days,p_time:b.time,p_duration:b.duration}));}
 if(action==='stop-recurring'||action==='stop-arrangement'){if(!uuid.test(b.id||''))fail('Invalid ID');await db(a,'rpc/'+(action==='stop-recurring'?'willena_ops_stop_recurring_v1':'willena_ops_stop_arrangement_v1'),'POST',{p_id:b.id});return json({success:true});}
 if(action==='arrangement'){const id=await db(a,'rpc/willena_ops_arrangement_v1','POST',{p_student:b.student_id,p_kind:b.kind,p_from:b.from,p_to:b.to,p_days:b.days,p_notes:str(b.notes??'',500)});return json({id});}
 if(action==='reconcile'){return json({created:await db(a,'rpc/willena_ops_reconcile_absences_v1','POST',{})});}
 if(action==='publish'){if(!dateOk(b.date))fail('Invalid date');return json(await db(a,'rpc/willena_ops_brief_v1','POST',{p_date:b.date,p_publish:true}));}
 if(action==='book'){
  if(!dateOk(b.date)||typeof b.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)||!Number.isInteger(b.duration)||b.duration<5||b.duration>180||!uuid.test(b.teacher_id||'')||!['regular','key_points','self_study','word_test','naesin_help','other'].includes(b.type)||!['tentative','confirmed'].includes(b.status)||!Array.isArray(b.absences)||b.absences.length>150||b.absences.some(x=>!uuid.test(x))||!Array.isArray(b.students)||b.students.length>150||b.students.some(x=>!uuid.test(x)))fail('Invalid booking');
  const id=await db(a,'rpc/willena_scheduler_book_v2','POST',{p_date:b.date,p_time:b.time,p_duration:b.duration,p_teacher:b.teacher_id,p_type:b.type,p_status:b.status,p_content:str(b.content??'',1000),p_absences:b.absences,p_students:b.students});return json({id});
 }
 if(action==='status'){
  if(!uuid.test(b.id||'')||!['confirmed','completed','cancelled'].includes(b.status))fail('Invalid status');
  await db(a,'rpc/willena_scheduler_status_v1','POST',{p_id:b.id,p_status:b.status});return json({success:true});
 }
 if(action==='settings'){
  if(![-1,1].includes(b.rotation_direction)||typeof b.rotation_confirmed!=='boolean'||typeof b.skip_closed!=='boolean'||!Array.isArray(b.closed_dates)||b.closed_dates.length>366||b.closed_dates.some(x=>!dateOk(x)))fail('Invalid rotation settings');
  const rows=await db(a,settings+'?id=eq.1','PATCH',{rotation_direction:b.rotation_direction,rotation_confirmed:b.rotation_confirmed,skip_closed:b.skip_closed,closed_dates:[...new Set(b.closed_dates)],updated_at:new Date().toISOString()});return json({config:rows[0]});
 }
 fail('Unknown action',404);
}catch(e){return json({error:e.status?e.message:'Scheduler service unavailable'},e.status||500)}}
