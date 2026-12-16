const ROOT='https://fiieuiktlsivwfgyivai.supabase.co';
const KEY='sb_publishable_e-K50PquV9gHdfmefG6tmg_o-vVSl0e';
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

const table='/rest/v1/sprite_studio_revisions';
const meta='id,character_id,variant,animation,status,frame_width,frame_height,columns,frame_count,sequence,fps,loop,anchor_x,anchor_y,game_links,notes,created_at';
const full=meta+',sheet';
const slug=/^[a-z0-9][a-z0-9_-]{0,63}$/;
const link=/^[a-z0-9][a-z0-9_-]*(?::[A-Za-z0-9_-]+){1,4}$/;
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const select=async(query,token)=>{const res=await call(table+'?'+query,token);if(!res.ok)throw Error('Library read failed');return res.json()};
export async function onRequestGet({request}){
 try{
 const p=new URL(request.url).searchParams;
 if(p.has('capability'))return json(200,{canPublish:!!await admin(request)});
 if(p.has('bindings')){
  const links=[...new Set(p.get('bindings').split(','))];
  if(links.length>16||links.some(k=>!link.test(k)||k.length>180))return json(400,{error:'Invalid game bindings'});
  const results=await Promise.all(links.map(async k=>({binding:k,row:(await select('select='+full+'&status=eq.published&game_links=cs.'+encodeURIComponent('{'+k+'}')+'&order=id.desc&limit=1',null))[0]||null})));
  return json(200,{bindings:results});
 }
 const token=p.get('admin')==='1'?await admin(request):null;
 if(p.get('admin')==='1'&&!token)return json(403,{error:'Approved admin login required'});
 if(p.has('id')){
  const id=p.get('id');if(!/^[1-9][0-9]{0,15}$/.test(id))return json(400,{error:'Invalid revision'});
  const row=(await select('select='+full+'&id=eq.'+id+(!token?'&status=eq.published':'')+'&limit=1',token))[0];
  return row?json(200,{row}):json(404,{error:'Revision not found'});
 }
 const key=['character_id','variant','animation'].map(k=>{const v=p.get(k);if(v&&!slug.test(v))throw Error('Invalid filter');return v?'&'+k+'=eq.'+encodeURIComponent(v):''}).join('');
 const before=p.get('before');if(before&&!/^[1-9][0-9]{0,15}$/.test(before))return json(400,{error:'Invalid cursor'});
 const rows=await select('select='+meta+(!token?'&status=eq.published':'')+key+(before?'&id=lt.'+before:'')+'&order=id.desc&limit=200',token);
 return json(200,{rows,next:rows.length===200?rows.at(-1).id:null});
 }catch{return json(503,{error:'Sprite Studio read unavailable'})}
}
export async function onRequestPost({request}){
 try{
 const url=new URL(request.url);
 if(request.headers.get('Origin')!==url.origin)return json(403,{error:'Invalid origin'});
 if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return json(415,{error:'JSON required'});
 const token=await admin(request);if(!token)return json(403,{error:'Approved admin login required'});
 const raw=await request.text();if(raw.length>2020000)return json(413,{error:'Atlas too large; reduce image resolution'});
 let b;try{b=JSON.parse(raw)}catch{return json(400,{error:'Invalid JSON'})}
 if(!b||!['character_id','variant','animation'].every(k=>typeof b[k]==='string'&&slug.test(b[k]))||!['draft','published'].includes(b.status)||!integer(b.frame_width,8,512)||!integer(b.frame_height,8,512)||!integer(b.columns,1,16)||!integer(b.frame_count,1,64)||!Array.isArray(b.sequence)||!integer(b.sequence.length,1,64)||b.sequence.some(i=>!integer(i,0,b.frame_count-1))||typeof b.fps!=='number'||!Number.isFinite(b.fps)||b.fps<1||b.fps>60||typeof b.loop!=='boolean'||!integer(b.anchor_x,0,b.frame_width)||!integer(b.anchor_y,0,b.frame_height)||typeof b.sheet!=='string'||b.sheet.length>2000000||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.sheet)||!Array.isArray(b.game_links)||b.game_links.length>24||b.game_links.some(k=>typeof k!=='string'||k.length>180||!link.test(k))||typeof b.notes!=='string'||b.notes.length>2000)return json(400,{error:'Invalid animation data'});
 // Verify PNG signature, IHDR, and declared atlas geometry before storing.
 const h=atob(b.sheet.slice(22,62)),n=i=>((h.charCodeAt(i)<<24)|(h.charCodeAt(i+1)<<16)|(h.charCodeAt(i+2)<<8)|h.charCodeAt(i+3))>>>0;
 if(h.slice(0,8)!=='\x89PNG\r\n\x1a\n'||h.slice(12,16)!=='IHDR'||n(16)!==b.columns*b.frame_width||n(20)!==Math.ceil(b.frame_count/b.columns)*b.frame_height)return json(400,{error:'Atlas dimensions do not match metadata'});
 const record=Object.fromEntries(['character_id','variant','animation','status','sheet','frame_width','frame_height','columns','frame_count','sequence','fps','loop','anchor_x','anchor_y','game_links','notes'].map(k=>[k,b[k]]));
 record.game_links=[...new Set(record.game_links)];
 const res=await call(table+'?select='+meta,token,{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=representation'},body:JSON.stringify(record)});
 if(!res.ok)return json(res.status===401||res.status===403?403:503,{error:'Revision not saved'});
 return json(201,{row:(await res.json())[0]});
 }catch{return json(503,{error:'Saving unavailable; no success confirmed'})}
}
