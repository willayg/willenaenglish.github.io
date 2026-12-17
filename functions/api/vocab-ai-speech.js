// Word Genius optional speech assessment, hosted on the student Cloudflare Pages site.
// Student mic recordings are never stored. Generated Shimmer MP3 listening
// audio is stored in R2 via the existing Study V2 audio pipeline.
const BASE='https://api.openai.com/v1/audio/';
const limits=new Map();
const json=(status,body)=>new Response(JSON.stringify(body),{
  status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
    'X-Content-Type-Options':'nosniff'}
});
const error=(status,message)=>json(status,{success:false,error:message});
const allow=(id,kind)=>{
  const key=id+':'+kind,now=Date.now();
  const stamps=(limits.get(key)||[]).filter(t=>now-t<3600000);
  const max=(kind==='listen'||kind==='bunny-listen')?90:kind==='diagnostic'?600:24;
  if(stamps.length>=max){limits.set(key,stamps);return false}
  stamps.push(now);limits.set(key,stamps);
  if(limits.size>500)for(const [k,v] of limits)if(!v.length||now-v[v.length-1]>3600000)limits.delete(k);
  return true;
};
// Validate the token itself against Supabase Auth. This does not depend on
// forwarding a browser cookie through the external API gateway.
const SUPABASE_URL='https://fiieuiktlsivwfgyivai.supabase.co';
const PUBLISHABLE_KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
function authTokens(request){
  const header=request.headers.get('Authorization')||'';
  const cookie=request.headers.get('Cookie')||'';
  const values=[];
  const m=/(?:^|;\s*)sb_access=([^;]+)/.exec(cookie);
  if(m){try{values.push(decodeURIComponent(m[1]))}catch(_){}}
  if(/^Bearer\s+/i.test(header))values.push(header.replace(/^Bearer\s+/i,'').trim());
  return [...new Set(values.filter(value=>value&&value.length>40))];
}
async function requireStudent(request){
  const tokens=authTokens(request);
  if(!tokens.length)return {userId:null,reason:'missing_session'};
  for(const token of tokens){
    const headers={apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+token};
    const check=await fetch(SUPABASE_URL+'/auth/v1/user',{
      headers,redirect:'manual',signal:AbortSignal.timeout(10000),cache:'no-store'
    });
    if(check.status===401||check.status===403)continue; // Try a newer bearer/cookie token.
    if(!check.ok)throw new Error('Supabase Auth validation failed: '+check.status);
    const user=await check.json().catch(()=>null);
    if(!user?.id)continue;
    // Lookup is scoped to the identity verified by Supabase, never a client-supplied ID.
    const roleRequest=await fetch(SUPABASE_URL+'/rest/v1/profiles?select=id,role,approved&id=eq.'+encodeURIComponent(user.id)+'&limit=1',{
      headers,redirect:'manual',signal:AbortSignal.timeout(10000),cache:'no-store'
    });
    if(!roleRequest.ok)throw new Error('Profile validation failed: '+roleRequest.status);
    const rows=await roleRequest.json().catch(()=>[]);
    const profile=Array.isArray(rows)?rows[0]:null;
    // Teachers and admins can use Word Genius in approved preview sessions.
    const allowed=['student','teacher','admin'].includes(String(profile?.role||'').toLowerCase());
    if(profile?.id!==user.id||!allowed||profile.approved!==true)
      return {userId:null,reason:'approved_account_required'};
    return {userId:String(user.id),token,role:String(profile.role).toLowerCase(),reason:null};
  }
  return {userId:null,reason:'session_invalid'};
}
// Reuse the same R2 lookup/upload endpoints Study V2 uses.
// A versioned, hashed key keeps Shimmer audio distinct from the legacy
// word.mp3 files (often ElevenLabs) and from other voice/model versions.
const R2_AUDIO_API='https://api.willenaenglish.com/.netlify/functions/';
const TTS_VOICE='shimmer';
const TTS_MODEL='gpt-4o-mini-tts';
const TTS_SPEED=1;
const TTS_VERSION='wg_shimmer_v2';
async function listeningCacheKey(input){
  const source=[TTS_VERSION,TTS_MODEL,TTS_VOICE,String(TTS_SPEED),input.trim()].join('|');
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
  const hash=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
  return TTS_VERSION+'_'+hash.slice(0,32);
}
async function lookupListeningMp3(key){
  try{
    const r=await fetch(R2_AUDIO_API+'get_audio_urls',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({words:[key]}),
      signal:AbortSignal.timeout(2500),cache:'no-store'
    });
    if(!r.ok){console.warn('[vocab-ai-speech] R2 lookup HTTP',r.status);return null}
    const data=await r.json().catch(()=>null);
    const row=data?.results?.[key];
    const url=String(row?.url||'');
    // The lookup endpoint returns an eight-hour presigned R2 URL.
    return row?.exists&&url.startsWith('https://')?url:null;
  }catch(e){console.warn('[vocab-ai-speech] R2 lookup unavailable',e?.name||'error');return null}
}
async function saveListeningMp3(key,audioBase64){
  try{
    const r=await fetch(R2_AUDIO_API+'upload_audio',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({word:key,fileDataBase64:audioBase64}),
      signal:AbortSignal.timeout(12000),cache:'no-store'
    });
    if(!r.ok){console.warn('[vocab-ai-speech] R2 MP3 upload HTTP',r.status);return false}
    const data=await r.json().catch(()=>null);
    return data?.success===true&&data?.path===key+'.mp3';
  }catch(e){console.warn('[vocab-ai-speech] R2 MP3 upload unavailable',e?.name||'error');return false}
}
function fromBase64(value){
  const binary=atob(value);
  const out=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)out[i]=binary.charCodeAt(i);
  return out;
}
function toBase64(buffer){
  const bytes=new Uint8Array(buffer);
  let binary='';
  for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return btoa(binary);
}
export async function onRequestPost({request,env,context}){
  const contentLength=Number(request.headers.get('Content-Length')||0);
  if(contentLength>1600000)return error(413,'Audio too large');
  let body;
  try{body=await request.json()}catch(_){return error(400,'Invalid JSON')}
  const action=body?.action;
  if(!['listen','bunny-listen','transcribe','diagnostic'].includes(action))return error(400,'Invalid action');
  let identity;
  try{identity=await requireStudent(request)}
  catch(e){
    console.warn('[vocab-ai-speech] auth validation unavailable',e?.message||e?.name||'error');
    return json(503,{success:false,error:'AI sign-in verification unavailable',error_code:'auth_service'});
  }
  if(!identity?.userId){
    if(identity?.reason==='approved_account_required')return json(403,{success:false,error:'Approved student or staff account required',error_code:'account_role'});
    return json(401,{success:false,error:'AI session could not be verified',error_code:identity?.reason||'session_invalid'});
  }
  const userId=identity.userId;
  if(!allow(userId,action))return error(429,'AI service limit reached');
  if(action==='diagnostic'){
    if(identity.role!=='student')return json(200,{success:true,ignored:true});
    const e=body.event||{};
    const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)?v:null;
    const types=['recognition','listening_required','listening_played','ai_check','startup_error','mic_ready'];
    const engines=['browser','openai','none'];
    const target=String(e.target||'').trim().slice(0,160);
    const outcome=String(e.outcome||'').trim().slice(0,80);
    if(!uuid(e.event_id)||!uuid(e.question_id)||!target||!outcome||!types.includes(e.event_type)||!engines.includes(e.engine))return error(400,'Invalid diagnostic');
    const int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max?v:null;
    const row={event_id:e.event_id,student_id:userId,question_id:e.question_id,
      lexical_entry_id:uuid(e.lexical_entry_id),book_id:uuid(e.book_id),unit_id:uuid(e.unit_id),assignment_id:uuid(e.assignment_id),
      target,attempt_no:int(e.attempt_no,0,1000)??0,event_type:e.event_type,engine:e.engine,
      duration_ms:int(e.duration_ms,0,180000),grade_points:int(e.grade_points,0,4),
      match_reason:String(e.match_reason||'').slice(0,80)||null,outcome};
    try{
      const saved=await fetch(SUPABASE_URL+'/rest/v1/word_genius_speech_diagnostics',{
        method:'POST',headers:{apikey:PUBLISHABLE_KEY,Authorization:'Bearer '+identity.token,'Content-Type':'application/json',Prefer:'return=minimal'},
        body:JSON.stringify(row),signal:AbortSignal.timeout(8000)
      });
      if(!saved.ok&&saved.status!==409)return error(502,'Diagnostic storage unavailable');
      return json(200,{success:true});
    }catch{return error(503,'Diagnostic connection failed')}
  }
  // Bunny Fox uses separately stored V4 recordings. Never generate on a cache miss.
  if(action==='bunny-listen'){
    const input=String(body.text||'').trim();
    if(!input||input.length>200||!/[a-z]/i.test(input))return error(400,'Invalid pronunciation text');
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(input));
    const key='bunny_v4_'+Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('').slice(0,32);
    const url=await lookupListeningMp3(key);
    if(!url)return error(404,'Bunny Fox recording unavailable');
    return json(200,{success:true,audio_url:url,content_type:'audio/mpeg',voice:'cutie-bunny',source:'r2',stored:true});
  }
  const apiKey=env.OPENAI_API_KEY||env.OPENAI_API||env.OPENAI_KEY;
  if(!apiKey)return error(503,'AI audio service not configured in student Pages');
  try{
    if(action==='listen'){
      const input=String(body.text||'').trim();
      if(!input||input.length>100||!/[a-z]/i.test(input))return error(400,'Invalid pronunciation text');
      const cacheKey=await listeningCacheKey(input);
      const previous=await lookupListeningMp3(cacheKey);
      if(previous)return json(200,{success:true,audio_url:previous,content_type:'audio/mpeg',
        ai_generated:true,voice:TTS_VOICE,source:'r2',stored:true});
      const response=await fetch(BASE+'speech',{
        method:'POST',
        headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
        body:JSON.stringify({
          model:TTS_MODEL,voice:TTS_VOICE,input,speed:TTS_SPEED,
          instructions:'Say only the English word or phrase in a clear, natural adult female American voice with neutral US pronunciation, normal speaking speed and no additional words.',
          response_format:'mp3'
        }),signal:AbortSignal.timeout(20000)
      });
      if(!response.ok){console.warn('[vocab-ai-speech] TTS upstream',response.status);return error(502,'AI listening unavailable ('+response.status+')')}
      const bytes=await response.arrayBuffer();
      if(!bytes.byteLength||bytes.byteLength>650000)return error(502,'Invalid AI listening audio');
      const audio=toBase64(bytes);
      // Deliver the sound to the student immediately. Cloudflare Pages keeps
      // the upload alive after this response through context.waitUntil().
      // A failed R2 upload must never delay or prevent playback.
      const backgroundSave=()=>saveListeningMp3(cacheKey,audio).catch(e=>{
        console.warn('[vocab-ai-speech] background R2 upload failed',e?.name||'error');
      });
      if(context?.waitUntil)context.waitUntil(backgroundSave());
      else void backgroundSave();
      return json(200,{success:true,audio,content_type:'audio/mpeg',ai_generated:true,
        voice:TTS_VOICE,source:'openai',stored:false,saving:true});
    }
    const encoded=String(body.audio_base64||'');
    const mime=String(body.mime_type||'').toLowerCase();
    const ext=mime.startsWith('audio/webm')?'webm':mime.startsWith('audio/ogg')?'ogg':mime.startsWith('audio/mp4')?'mp4':null;
    if(!ext||!encoded||encoded.length>1450000||!/^[a-zA-Z0-9+/=]+$/.test(encoded))return error(400,'Invalid recording format');
    const bytes=fromBase64(encoded);
    if(bytes.length<400||bytes.length>1050000)return error(400,'Invalid recording length');
    const type=ext==='webm'?'audio/webm':ext==='ogg'?'audio/ogg':'audio/mp4';
    const form=new FormData();
    form.append('file',new Blob([bytes],{type}),'speech-review.'+ext);
    form.append('model','gpt-transcribe');
    form.append('languages[]','en');
    form.append('response_format','json');
    // Context is only provided by the assisted retry path. Never substitute
    // the expected text for the returned transcript.
    const hints=Array.isArray(body.keywords)?body.keywords:[];
    const keywords=[...new Set(hints.filter(v=>typeof v==='string')
      .map(v=>v.trim()).filter(v=>v.length>0&&v.length<=100&&/^[a-zA-Z0-9 .,'’!?-]+$/.test(v)))].slice(0,16);
    if(body.assisted===true&&keywords.length){
      keywords.forEach(v=>form.append('keywords[]',v));
      form.append('prompt','English vocabulary practice by a child. Transcribe only audible speech verbatim. Vocabulary hints are possibilities, not answers. Preserve unrelated words; do not guess the expected answer or fill silence.');
    }
    const response=await fetch(BASE+'transcriptions',{
      method:'POST',headers:{Authorization:'Bearer '+apiKey},body:form,
      signal:AbortSignal.timeout(25000)
    });
    if(!response.ok){
      const failure=await response.json().catch(()=>null);
      const code=String(failure?.error?.code||failure?.error?.type||'upstream').slice(0,50);
      console.warn('[vocab-ai-speech] transcription upstream',response.status,code);
      return error(502,'AI transcription unavailable ('+response.status+')');
    }
    const result=await response.json().catch(()=>null);
    if(typeof result?.text!=='string')return error(502,'Invalid AI transcription result');
    return json(200,{success:true,transcript:result.text.trim().slice(0,250)});
  }catch(e){
    console.warn('[vocab-ai-speech] upstream unavailable',e?.name||'error');
    return error(503,'AI service connection failed');
  }
}
// Minimal health check helps distinguish a missing Pages deployment (404)
// from a deployed route with missing AI credentials (configured:false).
export async function onRequestGet({env}){
  return json(200,{success:true,service:'vocab-ai-speech',configured:!!(env.OPENAI_API_KEY||env.OPENAI_API||env.OPENAI_KEY)});
}
export async function onRequestOptions(){return new Response(null,{status:204,headers:{'Allow':'POST,OPTIONS','Cache-Control':'no-store'}})}
