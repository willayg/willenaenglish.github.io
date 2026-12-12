// Published review animations. Read-only public data; verified approved admin writes only.
const ROOT='https://fiieuiktlsivwfgyivai.supabase.co';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const scope={j5:{reviewJihoon:{max:16,animations:['idle','walk']},reviewJimin:{max:40,animations:['idle','walk']}},y5:{reviewYerin:{max:33,animations:['idle','walk','talk','explain']},reviewSubin:{max:18,animations:['idle','walk','talk','worry','listen']}}};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const requestHeaders=token=>({apikey:KEY,...(token?{Authorization:'Bearer '+token}:{})});
const call=(path,token,options={})=>fetch(ROOT+path,{...options,headers:{...requestHeaders(token),...(options.headers||{})},signal:AbortSignal.timeout(8000)});
function cookie(request){try{const match=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)sb_access=([^;]+)/);return match?decodeURIComponent(match[1]):null}catch{return null}}
async function admin(request){
 const token=cookie(request);if(!token)return null;
 const userRes=await call('/auth/v1/user',token);if(!userRes.ok)return null;
 const user=await userRes.json();if(!user.id)return null;
 const profileRes=await call('/rest/v1/profiles?select=role,approved&id=eq.'+encodeURIComponent(user.id)+'&limit=1',token);
 const profile=profileRes.ok?(await profileRes.json())[0]:null;
 return profile?.approved===true&&String(profile.role).toLowerCase()==='admin'?token:null;
}
const table='/rest/v1/exam_trap_animation_revisions';
const fields='mission,asset,animation,sequence,fps,revision,created_at';
function selectPath(body){return table+'?select='+fields+'&mission=eq.'+encodeURIComponent(body.mission)+'&asset=eq.'+encodeURIComponent(body.asset)+'&animation=eq.'+encodeURIComponent(body.animation)+'&order=revision.desc&limit=2'}
export async function onRequestGet({request}){
 const url=new URL(request.url),mission=url.searchParams.get('mission');
 try{
  if(url.searchParams.get('capability')==='1')return json(200,{canPublish:!!await admin(request)});
  if(!Object.hasOwn(scope,mission))return json(400,{error:'Unknown mission'});
  const response=await call('/rest/v1/exam_trap_animation_current?select='+fields+'&mission=eq.'+mission,null);
  if(!response.ok)return json(503,{error:'Published animations unavailable'});
  return json(200,{rows:await response.json()});
 }catch{return json(503,{error:'Animation service unavailable'})}
}
export async function onRequestPost({request}){
 const url=new URL(request.url);
 if(request.headers.get('Origin')!==url.origin)return json(403,{error:'Invalid origin'});
 if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json(415,{error:'JSON required'});
 try{
  const token=await admin(request);if(!token)return json(403,{error:'Approved admin login required'});
  const raw=await request.text();if(raw.length>4096)return json(413,{error:'Payload too large'});
  let b;try{b=JSON.parse(raw)}catch{return json(400,{error:'Invalid JSON'})}
  const spec=b&&Object.hasOwn(scope,b.mission)&&Object.hasOwn(scope[b.mission],b.asset)?scope[b.mission][b.asset]:null;
  if(!spec||!spec.animations.includes(b.animation)||!['publish','rollback'].includes(b.action))return json(400,{error:'Animation is not publishable'});
  let sequence=b.sequence,fps=b.fps;
  const historyRes=await call(selectPath(b),token);
  if(!historyRes.ok)return json(503,{error:'History unavailable'});
  const history=await historyRes.json();
  if(b.action==='rollback'){
   if(!history.length)return json(409,{error:'No previous revision'});
   sequence=history[1]?.sequence??null;fps=history[1]?.fps??null;
  }else if(!Array.isArray(sequence)||sequence.length<1||sequence.length>64||sequence.some(i=>!Number.isInteger(i)||i<0||i>spec.max)||typeof fps!=='number'||!Number.isFinite(fps)||fps<1||fps>30)return json(400,{error:'Invalid frame order or FPS'});
  if(sequence!==null&&(sequence.some(i=>i<0||i>spec.max)))return json(409,{error:'Previous revision is incompatible with this atlas'});
  const record={mission:b.mission,asset:b.asset,animation:b.animation,sequence,fps};
  const saved=await call(table,token,{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(record)});
  if(!saved.ok)return json(saved.status===401||saved.status===403?403:503,{error:'Animation was not saved'});
  return json(200,{row:(await saved.json())[0]});
 }catch{return json(503,{error:'Publishing unavailable; no success was confirmed'})}
}
