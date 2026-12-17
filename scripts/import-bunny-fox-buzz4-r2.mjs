// Import already generated Bunny Fox audio. No TTS calls, no regeneration.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {S3Client,HeadObjectCommand,PutObjectCommand} from '@aws-sdk/client-s3';
const manifest=JSON.parse(await readFile(new URL('./bunny-fox-buzz4-history.json',import.meta.url),'utf8'));
const entries=manifest.items;
const keyFor=t=>'bunny_v4_'+createHash('sha256').update(t.trim(),'utf8').digest('hex').slice(0,32)+'.mp3';
if(entries.length!==64||new Set(entries.map(x=>keyFor(x.text))).size!==64||new Set(entries.map(x=>x.historyId)).size!==64||
 entries.some(x=>!x.text||x.prompt.replace(/^\[[^\]]+\]\s*/,'')!==x.text||!/^[A-Za-z0-9_-]+$/.test(x.historyId)))throw Error('Invalid Buzz 4 manifest');
if(process.argv.includes('--dry-run')){console.log('Manifest valid: '+entries.length+' unique R2 keys');process.exit(0)}
const eleven=process.env.ELEVENLABS_API_KEY||process.env.ELEVEN_LABS_API_KEY;
if(!eleven)throw Error('Missing ElevenLabs API key with history read access');
for(const name of ['R2_ENDPOINT','R2_ACCESS_KEY_ID','R2_SECRET_ACCESS_KEY'])if(!process.env[name])throw Error('Missing '+name);
const bucket=process.env.R2_BUCKET_NAME||'tts-audio';
const s3=new S3Client({region:'auto',endpoint:process.env.R2_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:process.env.R2_ACCESS_KEY_ID,secretAccessKey:process.env.R2_SECRET_ACCESS_KEY}});
const head=async Key=>{try{return await s3.send(new HeadObjectCommand({Bucket:bucket,Key}))}catch(e){if(e.$metadata?.httpStatusCode===404||e.name==='NotFound'||e.name==='NoSuchKey')return null;throw e}};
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
  const existing=await head(Key);if(existing?.ContentLength>1000){skipped++;continue;}
  const id=encodeURIComponent(item.historyId);
  const metadata=await (await get(id)).json();
  if(metadata.voice_id!==manifest.voiceId||metadata.text!==item.prompt||!['eleven_v4','elevenlabs-v4'].includes(metadata.model_id))throw Error('History identity mismatch');
  const buffer=Buffer.from(await (await get(id+'/audio')).arrayBuffer());
  if(buffer.length<1000||buffer.length>650000||!(buffer.subarray(0,3).toString()==='ID3'||(buffer[0]===255&&(buffer[1]&224)===224)))throw Error('Invalid MP3');
  await s3.send(new PutObjectCommand({Bucket:bucket,Key,Body:buffer,ContentType:'audio/mpeg',CacheControl:'public, max-age=31536000, immutable'}));
  const check=await head(Key);if(check?.ContentLength!==buffer.length)throw Error('R2 verification failed');
  stored++;console.log('Verified '+Key);
 }catch(e){failed++;console.error('Import failed '+Key+': '+String(e.message||e).slice(0,180))}
}
console.log(JSON.stringify({total:entries.length,stored,alreadyPresent:skipped,failed}));
if(failed||stored+skipped!==entries.length)process.exitCode=1;
