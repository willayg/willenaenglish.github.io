// Generate only missing active-book Bunny Fox recordings through the existing Willena TTS service.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const plan=JSON.parse(await readFile(new URL('./bunny-fox-active-books-plan.json',import.meta.url),'utf8'));
const previous=JSON.parse(await readFile(new URL('./bunny-fox-buzz4-history.json',import.meta.url),'utf8'));
const keyFor=t=>'bunny_v4_'+createHash('sha256').update(t.trim(),'utf8').digest('hex').slice(0,32);
const entries=plan.items;
if(plan.voiceId!=='rK6lunvGnqir5NqfDdoZ'||plan.model!=='eleven_v4'||entries.length!==576||new Set(entries.map(x=>keyFor(x.text))).size!==576||entries.some(x=>!x.text||x.prompt.replace(/^\[[^\]]+\]\s*/,'')!==x.text||previous.items.some(p=>keyFor(p.text)===keyFor(x.text))))throw Error('Invalid recording plan');
const base='https://api.willenaenglish.com/.netlify/functions/';
async function post(endpoint,body){
 const r=await fetch(base+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(60000)});
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw Error(endpoint+' HTTP '+r.status+' '+String(data.details||data.error||'').slice(0,350));
 return data;
}
const lookup=async keys=>(await post('get_audio_urls',{words:keys})).results||{};
const valid=buffer=>buffer.length>=1000&&buffer.length<=650000&&(buffer.subarray(0,3).toString()==='ID3'||(buffer[0]===255&&(buffer[1]&224)===224));
async function getStored(entry){
 if(!entry?.exists||!entry.url||!entry.url.startsWith('https://'))return null;
 const r=await fetch(entry.url,{signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('Existing R2 object inaccessible: '+r.status);
 const buffer=Buffer.from(await r.arrayBuffer());
 if(!valid(buffer))throw Error('Existing R2 object invalid; stop rather than overwrite');
 return buffer;
}
const checkOnly=process.argv.includes('--check-only');
const testOnly=process.argv.includes('--test-only');
const selected=testOnly?entries.slice(0,1):entries;
let stored=0,skipped=0,missing=0;
for(let i=0;i<selected.length;i+=24){
 const batch=selected.slice(i,i+24);
 const existing=await lookup(batch.map(x=>keyFor(x.text)));
 for(const item of batch){
  const key=keyFor(item.text);
  if(await getStored(existing[key])){skipped++;continue;}
  if(checkOnly){missing++;continue;}
  // The existing service passes the specified model and voice directly to ElevenLabs.
  // No model fallback. Stop on any error; do not retry a paid generation blindly.
  const response=await post('eleven_labs_proxy',{text:item.prompt,voice_id:plan.voiceId,model_id:plan.model,voice_settings:{stability:0.5,similarity_boost:0.75,style:0,use_speaker_boost:false}});
  const buffer=Buffer.from(response.audio||'','base64');
  if(!valid(buffer))throw Error('Invalid generated MP3 '+key);
  const up=await post('upload_audio',{word:key,fileDataBase64:buffer.toString('base64'),verify:true});
  if(!up.success||up.path!==key+'.mp3')throw Error('R2 upload response mismatch '+key);
  let saved=null;
  for(const delay of [0,500,1500,3000]){
    if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
    saved=await getStored((await lookup([key]))[key]);
    if(saved?.equals(buffer))break;
  }
  if(!saved||!saved.equals(buffer))throw Error('R2 byte verification failed '+key+' generatedBytes='+buffer.length+' storedBytes='+(saved?.length??0));
  stored++;
  console.log('Verified '+key+' ('+ (stored+skipped)+'/'+selected.length+')');
 }
}
console.log(JSON.stringify({total:selected.length,stored,alreadyPresent:skipped,missing,checkOnly,testOnly}));
if(!checkOnly&&stored+skipped!==selected.length)process.exitCode=1;
