/**
 * Pigfish narrator MP3 builder. Dry run by default; --apply spends ElevenLabs credits.
 * Run from the repository root with Node 20+; install repo dependencies for --apply.
 * Keep credentials in the environment / local .env, never in the client or manifest.
 */
import {createHash} from 'node:crypto';
import {readFile,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
const voiceId='fDnWqYNe2jfdZtQoHsEb';
const model='eleven_multilingual_v2';
const settings={stability:0.4,similarity_boost:0.8,style:0.35,use_speaker_boost:true};
const format='mp3_44100_128';
const prefix='pigfish/voices/narrator/v1/';
const root=new URL('../',import.meta.url);
const missionPath=new URL('students/pigfish-adventures/mission/missions/01.js',root);
const manifestPath=new URL('students/pigfish-adventures/mission/assets/audio/manifest.js',root);
const indexPath=new URL('students/pigfish-adventures/mission/assets/audio/narrator-index.json',root);
const importText=async path=>import('data:text/javascript;base64,'+Buffer.from(await readFile(path,'utf8')).toString('base64'));
const {mission}=await importText(missionPath);
const lines=new Set();
const add=text=>{if(typeof text==='string'&&text.trim())lines.add(text);};
const addRecord=r=>{if(r&&(!r.speaker||r.speaker==='narrator')){add(r.line);for(const line of r.lines||[])add(line);}};
for(const stage of mission.stages){
  add(stage.intro);
  for(const name of ['rules','conversation','recovery','guidance','questions']){
    for(const r of stage[name]||[]){addRecord(r);for(const answer of r.answers||[])addRecord(answer);}
  }
  for(const hint of stage.hints||[])add(hint[1]);
}
add(mission.finale?.closing);
// Additional authored narration from app.js, excluding character dialogue.
for(const text of [
  "The shark is distracted. Take the map and swim past him!",
  "The door is already open.",
  "The shark is still watching us.",
  "We need the map first.",
  "Pick up the key from the floor first.",
  "We slipped past the shark! Follow the map.",
  "You are welcome.",
  "They are all open.",
  "A tactical retreat.",
  "Oh, Pigfish. We needed that.",
  "There is no key inside him.",
  "Well. I won't be touching that.",
  "Eat WHAT?! Absolutely not!",
  "Some things are not food.",
  "Oh. Very nice.",
  "Wonderful.",
  "Let us try that again. We have a crown to return.",
  "You completed the mission!"
])add(text);
const args=process.argv.slice(2),apply=args.includes('--apply');
const extra=args.find(a=>a.startsWith('--extra='));
if(extra){
  const data=JSON.parse(await readFile(resolve(extra.slice(8)),'utf8'));
  if(!Array.isArray(data)||data.some(x=>typeof x!=='string'||!x.trim()||x.length>2000))throw Error('Extra input must be a curated JSON array of authored narrator strings, not student transcripts.');
  for(const text of data)add(text);
}
const limitArg=args.find(a=>a.startsWith('--limit='));
const limit=limitArg?Number(limitArg.slice(8)):Infinity;
if(limit!==Infinity&&(!Number.isInteger(limit)||limit<1))throw Error('Invalid --limit');
const tasks=[...lines].map(text=>{
  const hash=createHash('sha256').update(JSON.stringify({voiceId,model,settings,format,text})).digest('hex');
  return {text,speaker:'narrator',voiceId,model,settings,format,key:prefix+hash+'.mp3'};
});
console.log(JSON.stringify({voiceId,model,totalLines:tasks.length,totalCharacters:tasks.reduce((n,x)=>n+x.text.length,0),mode:apply?'apply':'dry-run',tasks},null,2));
if(!apply)process.exit(0);
await import('dotenv/config');
const apiKey=process.env.ELEVENLABS_API_KEY||process.env.ELEVEN_LABS_API_KEY;
const {R2_ENDPOINT,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY}=process.env;
const publicBase=process.env.PIGFISH_AUDIO_PUBLIC_BASE||process.env.R2_PUBLIC_BASE;
const bucket=process.env.R2_BUCKET_NAME||'tts-audio';
if(!apiKey||!R2_ENDPOINT||!R2_ACCESS_KEY_ID||!R2_SECRET_ACCESS_KEY||!publicBase)throw Error('Missing ElevenLabs/R2 credentials or public audio base. Nothing generated.');
const base=new URL(publicBase.endsWith('/')?publicBase:publicBase+'/');
if(base.protocol!=='https:'||base.search||base.hash)throw Error('Audio base must be an HTTPS URL prefix.');
const {S3Client,HeadObjectCommand,PutObjectCommand}=await import('@aws-sdk/client-s3');
const r2=new S3Client({region:'auto',endpoint:R2_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:R2_ACCESS_KEY_ID,secretAccessKey:R2_SECRET_ACCESS_KEY}});
const {manifest:previous}=await importText(manifestPath);
const manifest={...previous};
let index={};
try{index=JSON.parse(await readFile(indexPath,'utf8'));}catch(e){if(e.code!=='ENOENT')throw e;}
const atomic=async(path,body)=>{const tmp=new URL(path.href+'.tmp');await writeFile(tmp,body);await rename(tmp,path);};
let generated=0,existing=0,verified=0;
for(const task of tasks){
  let exists=false;
  try{const head=await r2.send(new HeadObjectCommand({Bucket:bucket,Key:task.key}));exists=Number(head.ContentLength)>100;}
  catch(e){if(e?.$metadata?.httpStatusCode!==404&&!['NotFound','NoSuchKey'].includes(e.name))throw e;}
  if(!exists){
    if(generated>=limit)continue;
    const result=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+voiceId+'?output_format='+format,{
      method:'POST',headers:{'xi-api-key':apiKey,'Content-Type':'application/json',Accept:'audio/mpeg'},
      body:JSON.stringify({text:task.text,model_id:model,voice_settings:settings}),
      signal:AbortSignal.timeout(90000)
    });
    if(!result.ok)throw Error('ElevenLabs HTTP '+result.status+' for '+task.key);
    const audio=new Uint8Array(await result.arrayBuffer());
    if(!result.headers.get('content-type')?.includes('audio/')||audio.length<100)throw Error('Invalid audio response for '+task.key);
    await r2.send(new PutObjectCommand({Bucket:bucket,Key:task.key,Body:audio,ContentType:'audio/mpeg',CacheControl:'public,max-age=31536000,immutable'}));
    generated++;
  }else existing++;
  const url=new URL(task.key,base).href;
  const check=await fetch(url,{headers:{Range:'bytes=0-1023'},signal:AbortSignal.timeout(15000)});
  const readable=check.ok&&check.headers.get('content-type')?.includes('audio/');
  await check.body?.cancel();
  if(!readable)throw Error('R2 object exists but the playback URL failed verification: '+url);
  manifest['narrator|'+task.text]=url;
  index[task.key]={...task,url};
  await atomic(indexPath,JSON.stringify(index,null,2)+'\n');
  await atomic(manifestPath,'// Generated by scripts/prepare-pigfish-narrator-r2.mjs. Verified audio URLs only.\nexport const manifest='+JSON.stringify(manifest,null,2)+';\n');
  verified++;
  console.log('Verified '+verified+'/'+tasks.length+': '+task.key);
}
console.log(JSON.stringify({generated,existing,verified,total:tasks.length}));
