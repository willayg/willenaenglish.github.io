// Cloudflare-only Pigfish voice synthesis. The existing R2 Worker authorizes
// its own private bridge calls; the provider key stays in Pages.
import {NARRATOR_LINES,NARRATOR_VOICE,NARRATOR_MODEL,NARRATOR_SETTINGS} from '../../cloudflare-workers/get-audio-urls/src/pigfish-narrator-lines.js';
const lines=new Set(NARRATOR_LINES);
const worker='https://get-audio-urls.willena.workers.dev/pigfish-narrator';
const reply=(status,code)=>new Response(JSON.stringify({code}),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
export async function onRequestPost({request,env}){
 try{
  const authorization=request.headers.get('Authorization')||'';
  if(!/^Bearer [a-f0-9]{64}$/.test(authorization))return reply(401,'BRIDGE_AUTH_REQUIRED');
  const verified=await fetch(worker,{method:'POST',headers:{Authorization:authorization,'Content-Type':'application/json'},body:JSON.stringify({action:'bridge_verify'}),signal:AbortSignal.timeout(10000)});
  if(!verified.ok||(await verified.json().catch(()=>null))?.verified!==true)return reply(401,'BRIDGE_AUTH_REQUIRED');
  if(Number(request.headers.get('content-length')||0)>4096)return reply(413,'PAYLOAD_TOO_LARGE');
  const raw=await request.text();
  if(raw.length>4096)return reply(413,'PAYLOAD_TOO_LARGE');
  const body=JSON.parse(raw);
  if(!lines.has(body?.line))return reply(400,'UNKNOWN_LINE');
  const clip=await fetch(worker+'?line='+encodeURIComponent(body.line),{method:'HEAD',signal:AbortSignal.timeout(15000)});
  if(clip.ok)return new Response(JSON.stringify({success:true,stored:true,existing:true}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
  if(clip.status!==404)return reply(503,'R2_LOOKUP_FAILED');
  const key=env.ELEVEN_LABS_API_KEY||env.ELEVENLABS_API_KEY;
  if(!key)return reply(503,'ELEVENLABS_NOT_CONFIGURED');
  const audio=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(NARRATOR_VOICE)+'?output_format=mp3_44100_128',{
   method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json',Accept:'audio/mpeg'},
   body:JSON.stringify({text:body.line,model_id:NARRATOR_MODEL,voice_settings:NARRATOR_SETTINGS}),signal:AbortSignal.timeout(30000)
  });
  if(!audio.ok)return reply(502,'ELEVENLABS_HTTP_'+audio.status);
  const bytes=await audio.arrayBuffer();
  if(bytes.byteLength<500||bytes.byteLength>1250000)return reply(502,'INVALID_AUDIO');
  const data=new Uint8Array(bytes);let binary='';
  for(let i=0;i<data.length;i+=8192)binary+=String.fromCharCode(...data.subarray(i,i+8192));
  const saved=await fetch(worker,{method:'POST',headers:{Authorization:authorization,'Content-Type':'application/json'},body:JSON.stringify({action:'bridge_put',line:body.line,audio:btoa(binary)}),signal:AbortSignal.timeout(15000)});
  const result=await saved.json().catch(()=>null);
  if(!saved.ok||!result?.stored)return reply(503,'R2_WRITE_'+String(result?.code||saved.status));
  return new Response(JSON.stringify(result),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 }catch(e){return reply(503,'SYNTHESIS_UNAVAILABLE');}
}

export function onRequestGet(){return new Response(JSON.stringify({service:'pigfish-narrator-synthesis',version:2}),{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});}
