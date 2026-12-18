// Reusable V4 history importer. No generation, deletion, or overwrite.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const filename=process.env.AUDIO_MANIFEST||'bunny-fox-buzz4-history.json';
if(!/^[a-zA-Z0-9_-]+\.json$/.test(filename))throw Error('Invalid manifest filename');
const manifest=JSON.parse(await readFile(new URL('./'+filename,import.meta.url),'utf8'));
const all=manifest.items;
const models=['eleven_v4','elevenlabs-v4'];
const smoke=process.env.AUDIO_SMOKE_TEST==='1';
const prefix=smoke?'audio_import_smoke_v4_':(manifest.keyPrefix||(filename==='bunny-fox-buzz4-history.json'?'bunny_v4_':''));
if(!/^[a-z0-9_]{2,70}_$/.test(prefix)||!manifest.voiceId||!models.includes(manifest.model)||!Array.isArray(all)||!all.length)throw Error('Invalid V4 manifest or missing character-specific keyPrefix');
const keyFor=t=>prefix+createHash('sha256').update(t.trim(),'utf8').digest('hex').slice(0,32)+'.mp3';
if(all.some(x=>typeof x.text!=='string'||!x.text.trim()||typeof x.prompt!=='string'||x.prompt.replace(/^\[[^\]]+\]\s*/,'')!==x.text||typeof x.historyId!=='string'||!/^[A-Za-z0-9_-]+$/.test(x.historyId))||new Set(all.map(x=>keyFor(x.text))).size!==all.length||new Set(all.map(x=>x.historyId)).size!==all.length)throw Error('Invalid audio manifest');
const limit=Number(process.env.AUDIO_LIMIT||1);
if(!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid limit');
const entries=all.slice(0,smoke?1:limit);
if(process.argv.includes('--dry-run')){console.log('Manifest valid: '+entries.length+' selected of '+all.length);process.exit(0)}
const eleven=process.env.ELEVENLABS_API_KEY||process.env.ELEVEN_LABS_API_KEY;
if(!eleven)throw Error('Missing ElevenLabs API key with history read access');
// Use direct conditional R2 writes. The legacy upload route permits overwrites.
const {S3Client,HeadObjectCommand,PutObjectCommand,GetObjectCommand}=await import('@aws-sdk/client-s3');
const {R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY,R2_ENDPOINT}=process.env;
const bucket=process.env.R2_BUCKET_NAME||process.env.R2_BUCKET||process.env.R2_BUCKETNAME;
if(!R2_ACCESS_KEY_ID||!R2_SECRET_ACCESS_KEY||!R2_ENDPOINT||!bucket)throw Error('Missing R2 credentials or bucket; refusing unguarded upload');
const endpoint=new URL(R2_ENDPOINT);
if(endpoint.protocol!=='https:'||!endpoint.hostname.endsWith('.r2.cloudflarestorage.com')||endpoint.username||endpoint.password)throw Error('Invalid R2 endpoint');
const s3=new S3Client({region:'auto',endpoint:R2_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:R2_ACCESS_KEY_ID,secretAccessKey:R2_SECRET_ACCESS_KEY}});
const lookup=async Key=>{
 try{await s3.send(new HeadObjectCommand({Bucket:bucket,Key}));return true;}
 catch(e){if(e?.$metadata?.httpStatusCode===404)return false;throw Error('R2 HEAD failed; refusing write');}
};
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
  if(await lookup(Key)){skipped++;console.log('Skipped existing '+Key);continue;}
  const id=encodeURIComponent(item.historyId);
  const metadata=await (await get(id)).json();
  // V4 dialogue history may leave the legacy top-level text and voice_id null.
  // Keep the exact history ID, model, voice and sentence checks.
  const clean=t=>String(t??'').replace(/^\s*\[[^\]]+\]\s*/,'').trim();
  const dialogue=metadata.dialogue;
  const turns=Array.isArray(dialogue)?dialogue:Array.isArray(dialogue?.inputs)?dialogue.inputs:Array.isArray(dialogue?.segments)?dialogue.segments:Array.isArray(dialogue?.turns)?dialogue.turns:Array.isArray(dialogue?.lines)?dialogue.lines:Array.isArray(dialogue?.dialogue)?dialogue.dialogue:[];
  const topOK=metadata.voice_id===manifest.voiceId&&clean(metadata.text)===item.text;
  const dialogueOK=turns.length===1&&turns[0].voice_id===manifest.voiceId&&clean(turns[0].text)===item.text;
  const idOK=metadata.history_item_id===item.historyId;
  const modelOK=['eleven_v4','elevenlabs-v4'].includes(metadata.model_id);
  if(!idOK||!modelOK||!(topOK||dialogueOK)){
    const shape=dialogue&&typeof dialogue==='object'?Object.keys(dialogue).slice(0,12).join(','):typeof dialogue;
    const turnFields=turns[0]&&typeof turns[0]==='object'?Object.keys(turns[0]).join(','):'none';
    throw Error('History identity mismatch: id='+idOK+' model='+modelOK+' top='+topOK+' dialogue='+dialogueOK+' turns='+turns.length+' dialogueFields='+shape+' turnFields='+turnFields);
  }
  const buffer=Buffer.from(await (await get(id+'/audio')).arrayBuffer());
  if(buffer.length<1000||buffer.length>650000||!(buffer.subarray(0,3).toString()==='ID3'||(buffer[0]===255&&(buffer[1]&224)===224)))throw Error('Invalid MP3');
  // The If-None-Match precondition is evaluated atomically by R2.
  try{
    await s3.send(new PutObjectCommand({Bucket:bucket,Key,Body:buffer,ContentType:'audio/mpeg',CacheControl:'public, max-age=31536000, immutable',IfNoneMatch:'*'}));
  }catch(e){
    if(e?.$metadata?.httpStatusCode===412){skipped++;console.log('Skipped concurrent existing '+Key);continue;}
    throw Error('Conditional R2 PUT failed: '+(e?.$metadata?.httpStatusCode||e.name));
  }
  const object=await s3.send(new GetObjectCommand({Bucket:bucket,Key}));
  const bytes=Buffer.from(await object.Body.transformToByteArray());
  if(!bytes.equals(buffer))throw Error('R2 byte-for-byte verification failed');
  stored++;console.log('Verified '+Key);
 }catch(e){failed++;console.error('Import failed '+Key+': '+String(e.message||e).slice(0,500));if(String(e.message).startsWith('History identity mismatch'))break;}
}
console.log(JSON.stringify({total:entries.length,stored,alreadyPresent:skipped,failed}));
if(failed||stored+skipped!==entries.length)process.exitCode=1;
