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
// History is authoritative for V4 dialogue voice/text identity and recovery.
const historyKey=process.env.ELEVENLABS_HISTORY_KEY;
if(!historyKey)throw Error('Missing existing History read secret');
const headers={'xi-api-key':historyKey};
async function historyGet(path=''){
 const r=await fetch('https://api.elevenlabs.io/v1/history'+path,{headers,signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ElevenLabs history HTTP '+r.status);
 return r;
}
function identity(row){
 if(!['eleven_v4','elevenlabs-v4'].includes(row.model_id))return null;
 const d=Array.isArray(row.dialogue)?row.dialogue:[];
 const turn=d.length===1?d[0]:d.length===0?row:null;
 if(turn?.voice_id!==plan.voiceId)return null;
 return String(turn.text??'').replace(/^\s*\[[^\]]+\]\s*/,'').trim();
}
let history=new Map();
async function refreshHistory(){
 const result=await (await historyGet('?page_size=1000')).json();
 if(!Array.isArray(result.history))throw Error('Unexpected history listing');
 for(const item of result.history){const text=identity(item);if(text&&!history.has(text))history.set(text,item.history_item_id);}
}
async function original(item){
 const id=history.get(item.text);
 if(!id)return null;
 const metadata=await (await historyGet('/'+encodeURIComponent(id))).json();
 if(metadata.history_item_id!==id||identity(metadata)!==item.text)throw Error('V4 history verification failed');
 const buffer=Buffer.from(await (await historyGet('/'+encodeURIComponent(id)+'/audio')).arrayBuffer());
 if(!valid(buffer))throw Error('Invalid history MP3');
 return buffer;
}
async function store(key,buffer,existing){
 if(existing?.equals(buffer))return false;
 const up=await post('upload_audio',{word:key,fileDataBase64:buffer.toString('base64'),verify:true});
 if(!up.success||up.path!==key+'.mp3')throw Error('R2 upload response mismatch '+key);
 for(const delay of [0,500,1500,3000]){
   if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
   const saved=await getStored((await lookup([key]))[key]);
   if(saved?.equals(buffer))return true;
 }
 throw Error('R2 byte verification failed '+key);
}
await refreshHistory();
const testOnly=process.argv.includes('--test-only');
const selected=testOnly?entries.slice(0,1):entries;
let stored=0,skipped=0,generated=0,historyReused=0;
for(let i=0;i<selected.length;i+=16){
 const batch=selected.slice(i,i+16);
 const existing=await lookup(batch.map(x=>keyFor(x.text)));
 for(const item of batch){
  const key=keyFor(item.text);
  const saved=await getStored(existing[key]);
  let buffer=await original(item);
  if(!buffer){
    // The first test was already generated. Never regenerate it blindly.
    if(item===entries[0]||saved)throw Error('Existing audio lacks verifiable V4 history '+key);
    const response=await post('eleven_labs_proxy',{text:item.prompt,voice_id:plan.voiceId,model_id:plan.model,voice_settings:{stability:0.5,similarity_boost:0.75,style:0,use_speaker_boost:false}});
    const generatedBuffer=Buffer.from(response.audio||'','base64');
    if(!valid(generatedBuffer))throw Error('Invalid generated MP3 '+key);
    generated++;
    // Refresh the history and verify the generated voice and sentence before storing.
    for(const delay of [0,1000,2500]){
      if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
      await refreshHistory();
      buffer=await original(item);
      if(buffer)break;
    }
    if(!buffer)throw Error('New recording missing verified V4 history '+key);
  }else historyReused++;
  if(await store(key,buffer,saved))stored++;else skipped++;
  console.log('Verified '+key+' ('+(stored+skipped)+'/'+selected.length+')');
 }
}
console.log(JSON.stringify({total:selected.length,stored,alreadyPresent:skipped,generated,historyReused,testOnly}));
if(stored+skipped!==selected.length)process.exitCode=1;
