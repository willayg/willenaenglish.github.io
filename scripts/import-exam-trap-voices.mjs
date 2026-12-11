// Import approved ElevenLabs Flow recordings without another synthesis request.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('students/exam-trap-adventure/lab/voices');
const manifest=JSON.parse(await readFile('scripts/exam-trap-approved-voices.json','utf8'));
const key=process.env.ELEVENLABS_HISTORY_KEY;
if(!key)throw Error('Configure the ELEVENLABS_HISTORY_KEY GitHub Actions secret with History Read permission.');
const api='https://api.elevenlabs.io/v1/history';
const headers={'xi-api-key':key};
async function request(url,accept){
 const r=await fetch(url,{headers:{...headers,Accept:accept},redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ElevenLabs History HTTP '+r.status+'; verify key permissions and workspace.');
 return r;
}
const safeId=/^[A-Za-z0-9_-]{8,100}$/;
async function flowAudio(id){
 if(!safeId.test(id))throw Error('Invalid approved generation ID');
 const r=await fetch('https://api.elevenlabs.io/v1/flows/text-to-speech/'+encodeURIComponent(id),{headers:{...headers,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ElevenLabs Flows GET HTTP '+r.status+'; check Flows API permission and workspace');
 const data=await r.json();
 if(data.id!==id||data.status!=='completed')throw Error('Exact approved generation not completed or ID mismatch');
 const urls=new Set();
 function scan(v){if(typeof v==='string'&&v.startsWith('https://')){const u=new URL(v);if(u.hostname==='elevenlabsusercontent.com'&&u.pathname.endsWith('.mp3'))urls.add(v);}else if(v&&typeof v==='object')for(const x of Object.values(v))scan(x);}
 scan(data);
 if(urls.size!==1)throw Error('Unexpected Flows MP3 output schema: '+Object.keys(data).join(','));
 const media=await fetch([...urls][0],{redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!media.ok)throw Error('Flows MP3 download HTTP '+media.status);
 return Buffer.from(await media.arrayBuffer());
}
const names=new Set(), files=[];
for(const item of manifest.clips){
 if(!/^[a-z0-9-]+\.mp3$/.test(item.file)||names.has(item.file)||!safeId.test(item.voice_id)||!Number.isInteger(item.created_unix)||typeof item.prompt!=='string'||item.model_id!=='eleven_v4')throw Error('Invalid manifest entry');
 names.add(item.file);
 let bytes;
 if(item.generation_id){
  try{bytes=await flowAudio(item.generation_id);console.log(item.file+' retrieved by exact generation ID');}
  catch(e){console.log(item.file+' direct Flows lookup: '+String(e.message));}
 }
 if(!bytes){
 let id=item.history_item_id;
 if(id){
  if(!safeId.test(id))throw Error('Invalid history ID');
  const row=await (await request(api+'/'+encodeURIComponent(id),'application/json')).json();
  if(row.voice_id!==item.voice_id||row.model_id!==item.model_id||row.text!==item.prompt)throw Error('History ID does not match approved prompt, model and voice for '+item.file);
 }else{
  const params=new URLSearchParams({date_after_unix:String(item.created_unix-120),date_before_unix:String(item.created_unix+121),page_size:'100'});
  const rows=[];let cursor;const seen=new Set();
  do{
   if(cursor)params.set('start_after_history_item_id',cursor);
   const data=await (await request(api+'?'+params,'application/json')).json();
   if(!Array.isArray(data.history))throw Error('Unexpected history response');
   const normalized=t=>String(t||'').normalize('NFC').trim();
   const candidates=data.history.filter(r=>r.voice_id===item.voice_id&&Math.abs(r.date_unix-item.created_unix)<=120);
   console.log(item.file+' history window: '+data.history.length+' records, '+candidates.length+' for approved voice, '+candidates.filter(r=>normalized(r.text)===normalized(item.prompt)).length+' exact prompt matches');
   for(const r of candidates.filter(r=>normalized(r.text)===normalized(item.prompt)))console.log('Approved prompt candidate model='+r.model_id+' source='+r.source);
   rows.push(...candidates.filter(r=>r.model_id===item.model_id&&normalized(r.text)===normalized(item.prompt)));
   cursor=data.has_more?data.last_history_item_id:null;
   if(data.has_more&&(!cursor||seen.has(cursor)||seen.size>=10))throw Error('Could not completely inspect history');
   if(cursor)seen.add(cursor);
  }while(cursor);
  if(rows.length!==1)throw Error('Expected exactly one matching approved take for '+item.file+'; found '+rows.length+'. Set the exact history_item_id if needed.');
  id=rows[0].history_item_id;
  if(!safeId.test(id))throw Error('Invalid history ID returned');
 }
 const r=await request(api+'/'+encodeURIComponent(id)+'/audio','audio/mpeg');
 bytes=Buffer.from(await r.arrayBuffer());
 }
 const mp3=bytes.subarray(0,3).toString()==='ID3'||(bytes[0]===255&&(bytes[1]&224)===224);
 if(!mp3||bytes.length<500||bytes.length>2000000)throw Error('Invalid MP3 for '+item.file);
 files.push({path:resolve(root,item.file),bytes,name:item.file});
}
for(const file of files){
 await mkdir(dirname(file.path),{recursive:true});
 await writeFile(file.path,file.bytes);
 console.log(file.name+' verified MP3 '+file.bytes.length+' bytes sha256='+createHash('sha256').update(file.bytes).digest('hex'));
}
