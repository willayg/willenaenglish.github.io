import {staffAccessToken,staffPermissionRpc} from './staff-permissions.js?v=5';

const BASE='https://fiieuiktlsivwfgyivai.supabase.co/rest/v1/';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
export const LESSON_COLS='id,class_id,lesson_date,book_title,source_book_title,teacher_label,classwork,homework,notes,sb_start,sb_end,wb_start,wb_end,homework_flags,status,updated_at,online_homework_package_ids,source_key';
export const bookKey=s=>String(s||'').trim().toLowerCase().replace(/^oxford\s+/,'').replace(/^skills world\s+/,'').replace(/\breading with writing\b/g,'reading and writing').replace(/\bgrammer\b/g,'grammar').replace(/\s+/g,' ');
export const koreaToday=()=>new Date(Date.now()+9*3600000).toISOString().slice(0,10);

export async function lessonRequest(params,method='GET',body){
 const send=t=>fetch(BASE+'willena_lesson_log_v1?'+new URLSearchParams(params),{
  method,headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json',Prefer:'return=representation'},
  body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'
 });
 let token=await staffAccessToken(),r=await send(token);
 if(r.status===401){const current=window.WillenaAPI?.getLocalAccessToken?.();r=await send(await staffAccessToken(!current||current===token))}
 const data=await r.json().catch(()=>null);
 if(!r.ok)throw Error(data?.code==='23505'?'A lesson already exists. Refresh and try again.':data?.message||'Lesson request failed ('+r.status+')');
 return data;
}
export const teachingContext=date=>staffPermissionRpc('willena_teaching_context_v2',{p_date:date});
export async function lessonRows(from,to=from){
 const rows=[];
 for(let offset=0;;offset+=500){
  const page=await lessonRequest({select:LESSON_COLS,and:'(lesson_date.gte.'+from+',lesson_date.lte.'+to+')',order:'lesson_date.asc,id.asc',limit:'500',offset:String(offset)});
  if(!Array.isArray(page))throw Error('Invalid lesson response');
  rows.push(...page);if(page.length<500)return rows;
 }
}
export async function saveLessonRecord({id,updated_at,class_id,lesson_date,book_title,fields}){
 const rows=id
  ?await lessonRequest({id:'eq.'+id,updated_at:'eq.'+updated_at,select:LESSON_COLS},'PATCH',fields)
  :await lessonRequest({select:LESSON_COLS},'POST',{...fields,class_id,lesson_date,book_title});
 if(!Array.isArray(rows)||rows.length!==1)throw Error('Lesson may have changed. Refresh before saving.');
 notifyLessonChange();
 return rows[0];
}
export function notifyLessonChange(){
 // Only a change notification is stored. Lesson content stays in the database.
 try{localStorage.setItem('willena:lesson-record-change',String(Date.now())+':'+Math.random())}catch{}
}
export function onLessonChange(callback){
 const listener=e=>{if(e.key==='willena:lesson-record-change')callback()};
 window.addEventListener('storage',listener);
 return ()=>window.removeEventListener('storage',listener);
}
