// Import already generated Bunny Fox audio. No TTS calls, no regeneration.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const manifest=JSON.parse(await readFile(new URL('./bunny-fox-buzz4-history.json',import.meta.url),'utf8'));
const entries=manifest.items;
const keyFor=t=>'bunny_v4_'+createHash('sha256').update(t.trim(),'utf8').digest('hex').slice(0,32)+'.mp3';
if(entries.length!==64||new Set(entries.map(x=>keyFor(x.text))).size!==64||new Set(entries.map(x=>x.historyId)).size!==64||
 entries.some(x=>!x.text||x.prompt.replace(/^\[[^\]]+\]\s*/,'')!==x.text||!/^[A-Za-z0-9_-]+$/.test(x.historyId)))throw Error('Invalid Buzz 4 manifest');
if(process.argv.includes('--dry-run')){console.log('Manifest valid: '+entries.length+' unique R2 keys');process.exit(0)}
const eleven=process.env.ELEVENLABS_API_KEY||process.env.ELEVEN_LABS_API_KEY;
if(!eleven)throw Error('Missing ElevenLabs API key with history read access');
// Use the established Willena audio service; no direct R2 credentials needed.
const base='https://api.willenaenglish.com/.netlify/functions/';
async function post(endpoint,body){
 const r=await fetch(base+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error(endpoint+' HTTP '+r.status);
 return await r.json();
}
const lookup=async Key=>{const name=Key.replace(/\.mp3$/,'');const r=await post('get_audio_urls',{words:[name]});return r.results?.[name]??null;};
const auth={'xi-api-key':eleven};
async function get(path){
 const r=await fetch('https://api.elevenlabs.io/v1/history/'+path,{headers:auth,signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ElevenLabs history HTTP '+r.status);
 return r;
}
let stored=0,skipped=0,failed=0;
for(const item of entries){
 const Key=keyFor(item.text);
 try{
  const existing=await lookup(Key);if(existing?.exists&&existing.url){skipped++;continue;}
  const id=encodeURIComponent(item.historyId);
  const metadata=await (await get(id)).json();
  // The manifest binds each history ID to its verified V4 generation in ElevenLabs.
  // History may omit the model or return a different internal alias; verify voice and spoken text.
  const clean=t=>String(t??'').replace(/^\s*\[[^\]]+\]\s*/,'').trim();
  const voiceOK=metadata.voice_id===manifest.voiceId;
  const textOK=clean(metadata.text)===item.text;
  if(!voiceOK||!textOK){
    const fields=Object.keys(metadata).sort().join(',');
    throw Error('History identity mismatch: voice='+voiceOK+' text='+textOK+' idMatches='+(metadata.history_item_id===item.historyId)+' textLength='+String(metadata.text??'').length+' voicePresent='+Boolean(metadata.voice_id)+' model='+String(metadata.model_id??'missing')+' fields='+fields);
  }
  if(!['eleven_v4','elevenlabs-v4'].includes(metadata.model_id))console.log('History model alias: '+String(metadata.model_id??'missing'));
  const buffer=Buffer.from(await (await get(id+'/audio')).arrayBuffer());
  if(buffer.length<1000||buffer.length>650000||!(buffer.subarray(0,3).toString()==='ID3'||(buffer[0]===255&&(buffer[1]&224)===224)))throw Error('Invalid MP3');
  const up=await post('upload_audio',{word:Key.replace(/\.mp3$/,''),fileDataBase64:buffer.toString('base64'),verify:true});
  if(!up.success||up.path!==Key||up.verified!==true||Number(up.size)!==buffer.length)throw Error('R2 upload verification failed');
  const check=await lookup(Key);if(!check?.exists||!check.url)throw Error('R2 lookup verification failed');
  stored++;console.log('Verified '+Key);
 }catch(e){failed++;console.error('Import failed '+Key+': '+String(e.message||e).slice(0,500));if(String(e.message).startsWith('History identity mismatch'))break;}
}
console.log(JSON.stringify({total:entries.length,stored,alreadyPresent:skipped,failed}));
if(failed||stored+skipped!==entries.length)process.exitCode=1;
