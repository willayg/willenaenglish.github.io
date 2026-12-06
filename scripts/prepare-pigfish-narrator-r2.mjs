/**
 * Staff-only narrator prewarm via the same R2-bound Worker as Free Talking Genius.
 * Dry run by default. No R2 access keys required. Run serially.
 */
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../cloudflare-workers/get-audio-urls/src/pigfish-narrator-lines.js',import.meta.url),'utf8');
const {NARRATOR_LINES:lines,NARRATOR_MODEL:model,NARRATOR_VOICE:voice}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const args=process.argv.slice(2);
const apply=args.includes('--apply');
const limitArg=args.find(a=>a.startsWith('--limit='));
const limit=limitArg?Number(limitArg.slice(8)):Infinity;
if(limit!==Infinity&&(!Number.isInteger(limit)||limit<1))throw Error('Invalid --limit');
const endpoint='https://get-audio-urls.willena.workers.dev/pigfish-narrator';
const clipUrl=line=>endpoint+'?line='+encodeURIComponent(line);
console.log(JSON.stringify({voice,model,total:lines.length,characters:lines.reduce((s,l)=>s+l.length,0),mode:apply?'apply':'dry-run'},null,2));
if(!apply){for(const line of lines)console.log(line);process.exit(0);}
const token=process.env.PIGFISH_BRIDGE_TOKEN||process.env.PIGFISH_STAFF_ACCESS_TOKEN;
if(!token||token.length<40)throw Error('Use an existing authenticated teacher/admin session access token via PIGFISH_STAFF_ACCESS_TOKEN. No R2 keys needed.');
// Confirm the correct deployed route before spending any credits.
const unknown=await fetch(clipUrl('__unknown_pigfish_line__'),{signal:AbortSignal.timeout(15000)});
const check=await unknown.json().catch(()=>null);
if(unknown.status!==404||check?.code!=='UNKNOWN_LINE')throw Error('Pigfish narrator Worker route not deployed.');
let ready=false;
for(let attempt=0;attempt<10;attempt++){
  const preflight=await fetch('https://get-audio-urls.willena.workers.dev/free-talking-store',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'status'}),signal:AbortSignal.timeout(15000)});
  const readiness=await preflight.json().catch(()=>null);
  if(preflight.ok&&readiness?.storage_ready&&readiness?.bridge_configured){ready=true;break;}
  console.log(JSON.stringify({preflight:preflight.status,code:readiness?.code,bridge:readiness?.bridge_configured,storage:readiness?.storage_ready}));
  await new Promise(r=>setTimeout(r,3000));
}
if(!ready)throw Error('Worker R2 or private bridge configuration not ready; no generation attempted.');
let generated=0,existing=0;
for(const line of lines){
  const head=await fetch(clipUrl(line),{method:'HEAD',signal:AbortSignal.timeout(15000)});
  if(head.ok&&head.headers.get('content-type')?.includes('audio/mpeg')){existing++;continue;}
  if(head.status!==404)throw Error('R2 lookup failed: HTTP '+head.status);
  if(generated>=limit)continue;
  const response=await fetch('https://students.willenaenglish.com/api/free-talking-audio',{
    method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
    body:JSON.stringify({action:'pigfish_narrator',line}),signal:AbortSignal.timeout(80000)
  });
  const raw=await response.text();
  let result;try{result=JSON.parse(raw)}catch{}
  if(!result)console.log(JSON.stringify({http:response.status,type:response.headers.get('content-type'),cfRay:response.headers.get('cf-ray'),response:raw.slice(0,180).replace(/[^ -~]/g,' ')}));
  if(!response.ok||result?.stored!==true)throw Error('Generation stopped: '+(result?.detail||result?.code||response.status));
  const verified=await fetch(clipUrl(line),{method:'HEAD',signal:AbortSignal.timeout(15000)});
  if(!verified.ok||!verified.headers.get('content-type')?.includes('audio/mpeg'))throw Error('R2 readback verification failed');
  if(result.existing)existing++;else generated++;
  console.log(JSON.stringify({line,key:result.key,existing:result.existing}));
}
console.log(JSON.stringify({generated,existing,total:lines.length}));
