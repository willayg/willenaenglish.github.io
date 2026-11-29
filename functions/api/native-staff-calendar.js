import {queueCalendarEventPush} from './staff-push/[[path]].js';
// Native Willena Staff Calendar — Supabase RLS is the authority.
// Authenticate with the same sb_access cookie used by the Teachers Dashboard.
// No Google OAuth, service-role secret, or extra API gateway dependency.
const SUPABASE='https://fiieuiktlsivwfgyivai.supabase.co';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const ORIGIN='https://teachers.willenaenglish.com';
const TABLE='willena_staff_events';
const respond=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
function dateOk(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===s}
function getTokens(req){
 const candidates=[],match=(req.headers.get('Cookie')||'').match(/(?:^|;\s*)sb_access=([^;]+)/);
 if(match)try{candidates.push(decodeURIComponent(match[1]))}catch{}
 const bearer=(req.headers.get('Authorization')||'').match(/^Bearer\s+(\S+)$/i);
 if(bearer&&!candidates.includes(bearer[1]))candidates.push(bearer[1]);
 return candidates;
}
async function staffToken(req){
 const candidates=getTokens(req);
 for(const token of candidates){
  const res=await fetch(SUPABASE+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token},cache:'no-store'});
  if(!res.ok)continue;
  const person=await res.json().catch(()=>({}));if(!person.id)continue;
  const check=await fetch(SUPABASE+'/rest/v1/rpc/willena_is_approved_staff',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:'{}',cache:'no-store'});
  if(!check.ok)throw new Error('Staff permissions check unavailable ('+check.status+')');
  const permitted=await check.json().catch(()=>false);
  if(permitted!==true)return {error:'Approved Willena teacher or admin access required',status:403};
  return {token,id:person.id};
 }
 return {error:'Dashboard session could not be verified. Refresh the Dashboard login.',status:401};
}
async function db(token,path,method='GET',body){
 const response=await fetch(SUPABASE+'/rest/v1/'+path,{method,headers:{apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation'},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 const result=await response.json().catch(()=>null);
 if(!response.ok){
  if(response.status===401||response.status===403)throw Object.assign(new Error('Your teacher session cannot access the calendar'),{status:response.status});
  console.error('staff-calendar database',response.status,result?.code||'');
  throw Object.assign(new Error('Calendar database request failed ('+response.status+')'),{status:502});
 }
 return result;
}
function clean(body){
 const title=String(body.title||'').trim(),date=String(body.date||''),time=String(body.time||''),category=String(body.category||'events'),repeat=String(body.repeat||'none'),notes=String(body.notes||'').trim(),reminder=Number(body.reminder_minutes??5);
 if(!title||title.length>120||!dateOk(date)||(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))||!['events','staff','academic','deadline'].includes(category)||!['none','weekly','monthly'].includes(repeat)||notes.length>1200||![0,5,10,15,30].includes(reminder))throw Object.assign(new Error('Invalid event details'),{status:400});
 const ids=body.notify_recipient_ids;
 if(!Array.isArray(ids)||ids.length>100||ids.some(id=>typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)))throw Object.assign(new Error('Invalid notification recipients'),{status:400});
 return {title,event_date:date,event_time:time||null,category,repeat_rule:repeat,notes,reminder_minutes:reminder,notify_recipient_ids:[...new Set(ids)],updated_at:new Date().toISOString()};
}
async function pushAfterSave(body,env,waitUntil,staff,event){
 if(body.notify_staff!==true)return {};
 try{
  const result=await queueCalendarEventPush(env,staff.token,event);
  return {notification_queued:result.accepted>0,notification_devices:result.devices,notification_accepted:result.accepted,notification_errors:result.errors};
 }catch(e){
  console.error('Willena Calendar event push was not queued',e.message);
  return {notification_queued:false};
 }
}
export async function onRequest({request,env,waitUntil}){
 try{
  const url=new URL(request.url);
  if(url.hostname!=='teachers.willenaenglish.com')return respond({error:'Host not permitted'},403);
  if(!['GET','POST','PATCH','DELETE'].includes(request.method))return respond({error:'Method not allowed'},405);
  if(request.method!=='GET'&&request.headers.get('Origin')!==ORIGIN)return respond({error:'Invalid request origin'},403);
  const staff=await staffToken(request);if(staff.error)return respond(staff,staff.status);
  const level=await db(staff.token,'rpc/willena_staff_level_v1','POST',{p_feature:'staff_calendar'});if(typeof level!=='number'||level<(request.method==='GET'?1:2))return respond({error:'Calendar permission denied'},403);
  if(request.method==='GET'&&url.searchParams.get('staff')==='1'){
   const staffRows=await db(staff.token,'rpc/willena_calendar_staff_recipients','POST',{});
   return respond({success:true,self_id:staff.id,staff:(staffRows||[]).map(x=>({id:x.id,name:x.display_name}))});
  }
  if(request.method==='GET'){
   const from=url.searchParams.get('from')||'',to=url.searchParams.get('to')||'';
   if(!dateOk(from)||!dateOk(to)||from>to)return respond({error:'Invalid date range'},400);
   const params=new URLSearchParams({select:'id,title,event_date,event_time,category,repeat_rule,notes,reminder_minutes,notify_recipient_ids,created_by,updated_at',event_date:'lte.'+to,order:'event_date.asc',limit:'2000'});
   const rows=await db(staff.token,TABLE+'?'+params);
   const events=rows.filter(e=>e.repeat_rule!=='none'||e.event_date>=from);
   try{const p=new URLSearchParams({select:'id,session_date,start_time,duration_minutes,teacher,makeup_type,status',session_date:'gte.'+from,and:'(session_date.lte.'+to+',status.neq.cancelled)',order:'session_date.asc,start_time.asc',limit:'2000'});const bookings=await db(staff.token,'willena_makeup_sessions_v1?'+p);for(const b of bookings)events.push({id:'scheduler:'+b.id,title:({regular:'보강',key_points:'키포인트',self_study:'자습 대체',word_test:'단어 시험',naesin_help:'내신 도움',other:'기타 일정',standing_makeup:'정기 보강'}[b.makeup_type]||'일정')+' · '+b.teacher+' ('+b.duration_minutes+'분)',event_date:b.session_date,event_time:b.start_time,category:'makeup',repeat_rule:'none',source:'scheduler'});}catch(e){console.error('scheduler calendar feed',e.message)}
   try{const p=new URLSearchParams({select:'day_date,kind,title,pause_rotation',and:'(day_date.gte.'+from+',day_date.lte.'+to+')',order:'day_date.asc',limit:'2000'}),g=new URLSearchParams({select:'id,day_date,title,start_time,duration_minutes,class_names',and:'(day_date.gte.'+from+',day_date.lte.'+to+')',order:'day_date.asc,start_time.asc',limit:'2000'});const [days,groups]=await Promise.all([db(staff.token,'willena_day_overrides_v1?'+p),db(staff.token,'willena_event_groups_v1?'+g)]);for(const d of days)if(d.kind!=='event'||!groups.some(g=>g.day_date===d.day_date))events.push({id:'scheduler:day:'+d.day_date,title:d.title,event_date:d.day_date,event_time:null,category:'academic',repeat_rule:'none',source:'scheduler'});for(const g of groups)events.push({id:'scheduler:event:'+g.id,title:g.title+' · '+g.class_names.join(' / '),event_date:g.day_date,event_time:g.start_time,category:'events',repeat_rule:'none',source:'scheduler'});}catch(e){console.error('special day calendar feed',e.message)}
   return respond({success:true,events});
  }
  const body=await request.json().catch(()=>({}));
  if(request.method==='POST'){
   const rows=await db(staff.token,TABLE,'POST',{...clean(body),created_by:staff.id});
   const push=await pushAfterSave(body,env,waitUntil,staff,rows[0]);
   return respond({success:true,event:rows[0],...push},201);
  }
  const id=String(body.id||'');
  if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id))return respond({error:'Invalid event ID'},400);
  if(request.method==='DELETE'){
   const rows=await db(staff.token,TABLE+'?id=eq.'+encodeURIComponent(id),'DELETE');
   return respond({success:true,deleted:rows.length>0});
  }
  const rows=await db(staff.token,TABLE+'?id=eq.'+encodeURIComponent(id),'PATCH',clean(body));
  if(!rows.length)return respond({error:'Event not found; refresh the calendar'},404);
  const push=await pushAfterSave(body,env,waitUntil,staff,rows[0]);
  return respond({success:true,event:rows[0],...push});
 }catch(err){console.error('native calendar',err.message);return respond({error:err.message||'Calendar service unavailable'},err.status||502)}
}
