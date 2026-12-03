// Free Talking alpha: authenticated, bounded 60-second audio transcription.
// Student JWT + active session and question ownership are checked before any paid AI call.
const BASE='https://fiieuiktlsivwfgyivai.supabase.co';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const PILOT='5ff64b5e-85dc-4f3b-8438-1ae75084a0f4';
const CONTENT_ID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
let pilotWindow=0,pilotCount=0;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply=(status,body)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
async function db(path,token){
 const r=await fetch(BASE+'/rest/v1/'+path,{headers:{apikey:KEY,Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(11000)});
 return {ok:r.ok,value:await r.json().catch(()=>null)};
}
async function student(request){
 const token=String(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'').trim();
 if(token.length<40)return null;
 const r=await fetch(BASE+'/auth/v1/user',{headers:{apikey:KEY,Authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(9000)});
 const user=r.ok?await r.json().catch(()=>null):null;
 if(!UUID.test(String(user?.id||'')))return null;
 const p=await db('profiles?select=role,approved&id=eq.'+user.id+'&limit=1',token);
 return p.ok&&p.value?.[0]?.role==='student'&&p.value[0].approved===true?{id:user.id,token}:null;
}
export async function onRequestPost({request,env}){
 try{
  const auth=await student(request);
  if(!auth)return reply(401,{success:false,error:'학생 로그인을 확인해 주세요.'});
  const type=String(request.headers.get('Content-Type')||'');
  if(!type.startsWith('multipart/form-data'))return reply(415,{success:false,error:'Audio upload required'});
  // The form has exactly one audio Blob plus the session and question IDs.
  const data=await request.formData();
  const sessionId=String(data.get('session_id')||'');
  const questionId=String(data.get('question_id')||'');
  const purpose=String(data.get('purpose')||'answer');
  const file=data.get('audio');
  const pilot=purpose==='text-master'||purpose==='text-master-ko'||purpose==='text-master-en';
  if(pilot&&auth.id!==PILOT)return reply(403,{success:false,error:'Pilot access only'});
  const normalizeLanguage=value=>{const lang=String(value||'').trim().toLowerCase().replace(/_/g,'-');if(lang==='ko'||lang==='ko-kr')return 'ko';if(lang==='en'||lang==='en-us'||lang==='en-gb')return 'en';return ''};
  const purposeLanguage=purpose==='text-master-ko'?'ko':purpose==='text-master-en'?'en':'';
  const formLanguage=normalizeLanguage(data.get('language'));
  const queryLanguage=normalizeLanguage(new URL(request.url).searchParams.get('language'));
  const language=pilot?(purposeLanguage||formLanguage||queryLanguage):'en';
  if(pilot&&!language)return reply(400,{success:false,error:'음성 언어 설정을 찾을 수 없어요. 앱을 새로고침해 주세요.',error_code:'LANGUAGE_REQUIRED'});
  if(pilot&&[purposeLanguage,formLanguage,queryLanguage].some(v=>v&&v!==language))return reply(400,{success:false,error:'음성 언어 설정이 일치하지 않아요. 앱을 새로고침해 주세요.',error_code:'LANGUAGE_MISMATCH'});
  if(!UUID.test(sessionId)||!(pilot?CONTENT_ID:UUID).test(questionId)||!file||typeof file.arrayBuffer!=='function')
   return reply(400,{success:false,error:'Missing recording information'});
  if(file.size<600)return reply(422,{success:false,error_code:'QUIET_AUDIO',error:'목소리가 잘 안 들려요. 조금 더 크게 말해 볼까요?'});
  if(file.size>5_000_000)return reply(413,{success:false,error:'녹음 파일 크기가 너무 커요.'});
  const mime=String(file.type||'').toLowerCase().split(';')[0];
  const extensions={'audio/webm':'webm','audio/mp4':'mp4','audio/ogg':'ogg','audio/mpeg':'mp3','audio/wav':'wav'};
  const extension=extensions[mime];
  if(!extension)return reply(415,{success:false,error:'지원하지 않는 녹음 형식이에요.'});
  if(pilot){
   const now=Date.now();if(now-pilotWindow>=3600000){pilotWindow=now;pilotCount=0}if(pilotCount>=240)return reply(429,{success:false,error:'Pilot recording limit reached'});pilotCount++;
   const content='https://gxwfsqxyuufqtitspfqg.supabase.co',key=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
   const check=await fetch(content+'/rest/v1/test_prep_sentence_items_v2?select=canonical_id&unit_id=eq.'+encodeURIComponent(sessionId)+'&canonical_id=eq.'+encodeURIComponent(questionId)+'&limit=1',{headers:{apikey:key,Authorization:'Bearer '+key},cache:'no-store',signal:AbortSignal.timeout(9000)});
   if(!check.ok||!(await check.json())?.length)return reply(400,{success:false,error:'Unknown textbook sentence'});
  }else{
  const session=await db('free_talking_sessions?select=id,student_id,mode,status&student_id=eq.'+auth.id+'&id=eq.'+sessionId+'&limit=1',auth.token);
  if(!session.ok)return reply(503,{success:false,error:'Could not verify recording session'});
  if(session.value?.[0]?.status!=='in_progress'||(session.value[0].mode!=='speaking'&&purpose!=='rehearse'))
   return reply(409,{success:false,error:'Start a speaking round first'});
  if(purpose==='rehearse'){
   const prior=await db('free_talking_attempts?select=id,rubric_v2&session_id=eq.'+sessionId+
    '&student_id=eq.'+auth.id+'&question_id=eq.'+questionId+'&limit=20',auth.token);
   if(!prior.ok||!prior.value?.some(a=>a.rubric_v2?.passed===false))
    return reply(409,{success:false,error:'Correction rehearsal not available'});
  }
  // Questions reside in Content DB, not score DB. Verify this question against
  // the session's assignment by using its actual Content DB record below.
  const active=await db('free_talking_sessions?select=book_id,unit_id,unit_number&student_id=eq.'+auth.id+'&id=eq.'+sessionId+'&limit=1',auth.token);
  if(!active.ok||!active.value?.[0])return reply(409,{success:false,error:'Unknown speaking unit'});
  const CONTENT='https://gxwfsqxyuufqtitspfqg.supabase.co';
  const CONTENT_KEY=['sb_publishable_','G-FYhHfDL4OGdL892gY1Zg_','epdbEeqO'].join('');
  const qr=await fetch(CONTENT+'/rest/v1/free_talking_questions?select=id,book_id,unit_id&is_published=eq.true&id=eq.'+questionId+'&limit=1',{
   headers:{apikey:CONTENT_KEY,Authorization:'Bearer '+CONTENT_KEY},cache:'no-store',signal:AbortSignal.timeout(9000)});
  const q=qr.ok?(await qr.json())?.[0]:null;
  if(!q||q.book_id!==active.value[0].book_id||q.unit_id!==active.value[0].unit_id)
   return reply(400,{success:false,error:'Question does not belong to this round'});
  }
  const key=env.OPENAI_API_KEY||env.OPENAI_API||env.OPENAI_KEY;
  if(!key)return reply(503,{success:false,error:'AI transcription unavailable'});
  const upstream=new FormData();
  upstream.append('file',file,'answer.'+extension);
  upstream.append('model',pilot&&language==='en'?'gpt-4o-transcribe':'gpt-4o-mini-transcribe');
  upstream.append('language',language);
  // Only language=en: long context prompts can be echoed as transcripts
  // for quiet audio, exposing instructions to a student's answer UI.
  upstream.append('response_format','json');
  const result=await fetch('https://api.openai.com/v1/audio/transcriptions',{
   method:'POST',headers:{Authorization:'Bearer '+key},body:upstream,signal:AbortSignal.timeout(55000)});
  if(!result.ok){
   console.error('[Free Talking transcribe] OpenAI HTTP',result.status);
   return reply(502,{success:false,error:'음성 인식에 실패했어요. 녹음을 다시 해 주세요.'});
  }
  const payload=await result.json().catch(()=>null);
  const transcript=String(payload?.text||'').trim().slice(0,800);
  if(!transcript)return reply(422,{success:false,error_code:'QUIET_AUDIO',error:'목소리가 잘 안 들려요. 조금 더 크게 말해 볼까요?'});
  // Reject known prompt echoes and model instructions (do not display or grade).
  // Even if a transcription provider accidentally emits its own context,
  // a child's response must not be replaced with instructional prose.
  const leakedContext=/english\s+language\s+speaking\s+practice\s+by\s+korean\s+children|transcribe\s+the\s+english\s+actually\s+spoken|preserve\s+incomplete\s+sentences|do\s+not\s+translate\s+korean\s+speech|do\s+not\s+invent\s+an\s+answer/i;
  if(leakedContext.test(transcript)){
   console.warn('[Free Talking transcribe] rejected model prompt echo');
   return reply(422,{success:false,error_code:'QUIET_AUDIO',error:'목소리가 잘 안 들려요. 조금 더 크게 말해 볼까요?'});
  }

  // Guard against mistaken language detection: don't silently translate Korean
  // or grade an unintended Korean-script transcript as an English answer.
  const hangul=(transcript.match(/[\uAC00-\uD7A3]/g)||[]).length;
  const letters=(transcript.match(/[a-z]/gi)||[]).length;
  const han=(transcript.match(/\p{Script=Han}/gu)||[]).length;
  if(language==='ko'&&hangul===0)return reply(422,{success:false,error_code:'WRONG_LANGUAGE',error:'한국어로 다시 말해 주세요.'});
  if(language==='en'&&han>=2&&han>=letters/3){
   return reply(422,{success:false,error_code:'WRONG_LANGUAGE',error:'영어로 잘 인식되지 않았어요. 영어로 다시 말해 주세요.'});
  }
  if(language==='en'&&hangul>0&&hangul>=letters/3){
   return reply(422,{success:false,error:'영어 답변으로 인식되지 않았어요. 영어로 다시 녹음해 주세요.'});
  }
  return reply(200,{success:true,transcript});
 }catch(e){
  console.error('[Free Talking transcribe]',String(e));
  return reply(503,{success:false,error:'음성을 확인하지 못했어요. 다시 시도해 주세요.'});
 }
}
