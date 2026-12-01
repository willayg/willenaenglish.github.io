// Private teaching-resource files; requires a dedicated PRIVATE R2 binding.
// No use of public audio bucket or public download links.
const SCORE='https://fiieuiktlsivwfgyivai.supabase.co', KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// New opaque secret keys are API keys, not JWT bearer tokens.
function serviceHeaders(key){
 return {apikey:key,...(key.startsWith('sb_secret_')?{}:{Authorization:'Bearer '+key}),'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=minimal'};
}
function configuredKeys(env){
 return [...new Set([env.TEACHER_RESOURCES_SUPABASE_SECRET_KEY,env.SUPABASE_SECRET_KEY,env.SUPABASE_SERVICE_ROLE_KEY,env.SUPABASE_SERVICE_KEY].map(v=>String(v||'').trim()).filter(Boolean))];
}
function privilegedKey(key){
 if(key.startsWith('sb_secret_'))return true;
 try{const part=key.split('.')[1];if(!part)return false;const b=part.replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(atob(b+'='.repeat((4-b.length%4)%4))).role==='service_role'}catch{return false}
}
async function verifiedService(env){
 for(const key of configuredKeys(env).filter(privilegedKey)){
  try{
   // No rows are returned; confirm the credential is accepted by this exact project.
   const res=await fetch(SCORE+'/rest/v1/teacher_resource_assets_v1?select=resource_id&limit=0',{headers:serviceHeaders(key),cache:'no-store'});
   if(res.ok)return key;
  }catch{}
 }
 return null;
}
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
async function staff(request){let token=(request.headers.get('Authorization')||'').replace(/^Bearer\s+/i,'').trim();if(!token){const m=(request.headers.get('Cookie')||'').match(/(?:^|;\s*)sb_access=([^;]+)/);if(m)try{token=decodeURIComponent(m[1])}catch{}}if(!token)return null;const headers={apikey:KEY,Authorization:'Bearer '+token};const u=await fetch(SCORE+'/auth/v1/user',{headers,cache:'no-store'});if(!u.ok)return null;const user=await u.json();if(!uuid.test(user.id||''))return null;const p=await fetch(SCORE+'/rest/v1/profiles?select=id,role,approved&id=eq.'+user.id+'&limit=1',{headers,cache:'no-store'});if(!p.ok)return null;const profile=(await p.json())[0];return profile?.approved===true&&['teacher','admin'].includes(String(profile.role).toLowerCase())?{id:user.id,headers,role:String(profile.role).toLowerCase()}:null}
async function getRow(id,auth){const r=await fetch(SCORE+'/rest/v1/teacher_resources_v1?select=id,name,type,source,created_by&id=eq.'+id+'&limit=1',{headers:auth.headers,cache:'no-store'});if(!r.ok)throw Error('Catalogue verification failed');return (await r.json())[0]}
export async function onRequest({request,env}){
 try{
 const origin=request.headers.get('Origin');if(origin&&origin!==new URL(request.url).origin)return reply(403,{error:'Origin rejected'});
 const auth=await staff(request);if(!auth)return reply(403,{error:'Approved teacher login required'});
 const check=await fetch(SCORE+'/rest/v1/rpc/willena_staff_level_v1',{method:'POST',headers:{...auth.headers,'Content-Type':'application/json'},body:JSON.stringify({p_feature:'teacher_resources'}),cache:'no-store'});if(!check.ok)return reply(503,{error:'Permission check unavailable'});const level=await check.json();if(typeof level!=='number'||level<(request.method==='GET'?1:2))return reply(403,{error:'Resource permission denied'});
 const url=new URL(request.url),action=url.searchParams.get('action'),bucket=env.TEACHER_RESOURCES_PRIVATE;
 const keyConfigured=configuredKeys(env).some(privilegedKey);
 if(action==='upload-check'&&request.method==='GET'){
  if(level<2)return reply(403,{error:'Resource upload permission denied'});
  if(!bucket)return reply(503,{error:'Private R2 storage is not configured.'});
  if(!await verifiedService(env))return reply(503,{error:'Storage database credentials rejected. Ask an administrator to configure a valid Supabase server key in Cloudflare.'});
  return reply(200,{success:true});
 }
 if(action==='config'&&request.method==='GET'){const result={r2Ready:!!bucket&&keyConfigured,driveClientId:env.TEACHER_RESOURCES_GOOGLE_CLIENT_ID||''};if(auth.role==='admin'){result.diagnostics={bucketBound:!!bucket,serviceKeyConfigured:keyConfigured,branch:env.CF_PAGES_BRANCH||null,commit:env.CF_PAGES_COMMIT_SHA?String(env.CF_PAGES_COMMIT_SHA).slice(0,10):null,diagnosticVersion:'20261201-upload-secret-redeploy2'};}return reply(200,result);}
 if(!bucket)return reply(503,{error:'Private teacher resource R2 binding is not configured'});
 const id=url.searchParams.get('id')||'',kind=url.searchParams.get('kind')||'';if(!uuid.test(id)||!['pdf','audio'].includes(kind))return reply(400,{error:'Invalid resource or file type'});
 const row=await getRow(id,auth);if(!row)return reply(404,{error:'Resource not found'});
 const ext=kind==='pdf'?'pdf':'mp3',mime=kind==='pdf'?'application/pdf':'audio/mpeg';
 const prefix='teacher-resources/v1/'+id+'/'+kind+'/';
 if(request.method==='GET'){
 const meta=await fetch(SCORE+'/rest/v1/teacher_resource_assets_v1?select=object_key&resource_id=eq.'+id+'&kind=eq.'+kind+'&limit=1',{headers:auth.headers,cache:'no-store'});if(!meta.ok)return reply(502,{error:'Asset catalogue unavailable'});const objKey=(await meta.json())[0]?.object_key;if(!objKey||!objKey.startsWith(prefix))return reply(404,{error:'No optimised copy yet'});const o=await bucket.get(objKey);if(!o)return reply(404,{error:'File unavailable'});return new Response(o.body,{headers:{'Content-Type':mime,'Content-Length':String(o.size),'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'inline; filename="resource.'+ext+'"'}});
 }
 if(request.method!=='PUT')return reply(405,{error:'Unsupported method'});
 if(auth.role!=='admin'&&row.created_by!==auth.id)return reply(403,{error:'Only the resource owner or an administrator may upload files here'});
 if(request.headers.get('X-Resource-Rights')!=='confirmed')return reply(400,{error:'Confirm permission to store the file'});
 if(kind==='audio'&&row.type!=='Listening')return reply(400,{error:'Not a listening resource'});
 const service=await verifiedService(env);if(!service)return reply(503,{error:'Storage database credentials rejected. Ask an administrator to configure a valid Supabase server key in Cloudflare.'});
 const max=20*1024*1024,declared=Number(request.headers.get('Content-Length')||0);if(declared>max)return reply(413,{error:'20 MB file limit'});
 if(!request.body)return reply(400,{error:'File missing'});
 const reader=request.body.getReader(),chunks=[];let len=0;while(true){const {value,done}=await reader.read();if(done)break;len+=value.byteLength;if(len>max){await reader.cancel();return reply(413,{error:'20 MB file limit'})}chunks.push(value)}
 const bytes=new Uint8Array(len);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.length}
 const valid=kind==='pdf'?new TextDecoder().decode(bytes.slice(0,5))==='%PDF-':(bytes[0]===73&&bytes[1]===68&&bytes[2]===51)||(bytes[0]===255&&(bytes[1]&224)===224);if(!valid||len<20)return reply(400,{error:'Invalid '+ext.toUpperCase()+' file'});
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');const key=prefix+hash+'.'+ext;
 // Content-addressed keys prevent an accidental overwrite of a previous version.
 await bucket.put(key,bytes,{httpMetadata:{contentType:mime,cacheControl:'private, no-store'}});
 const saved=await fetch(SCORE+'/rest/v1/teacher_resource_assets_v1?on_conflict=resource_id,kind',{method:'POST',headers:serviceHeaders(service),body:JSON.stringify({resource_id:id,kind,object_key:key,bytes:len,created_by:auth.id})});
 if(!saved.ok){console.error('teacher-resource-assets catalogue write status',saved.status);return reply(502,{error:saved.status===401?'File stored, but server database credentials were rejected (401). Retry after configuration is fixed.':'File stored but catalogue write failed; retry to repair'});}
 return reply(200,{success:true,resource_id:id,kind,bytes:len});
 }catch(e){console.error('teacher-resource-assets',String(e?.message||e).slice(0,160));return reply(502,{error:'Resource service unavailable'})}
}
