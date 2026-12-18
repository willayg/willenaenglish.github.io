import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
const approvedVoice='rK6lunvGnqir5NqfDdoZ'; // Existing Bunny Fox V4 voice in the active-book recording workflow.
const approvedModel='eleven_v4';
const entries=JSON.parse(await readFile(new URL('./word-pronunciation-backfill.json',import.meta.url),'utf8'));
const mode=process.env.WORD_PRONUNCIATION_MODE||'pilot';
const release=mode==='full'?JSON.parse(await readFile(new URL('./word-pronunciation-release-20261219.json',import.meta.url),'utf8')):null;
if(release&&(release.approval!=='2026-12-19-current-books'||release.model!==approvedModel||release.maxNewCharacters!==8750||JSON.stringify(release.excludedKeys)!=='["start_ving"]'))throw Error('Unexpected paid release scope');
const asKey=text=>text.trim().toLowerCase().replace(/\s+/g,'_').replace(/[^a-z0-9_\-]/g,'')+'.mp3';
const identity=text=>String(text??'').replace(/^\s*\[[^\]]+\]\s*/,'').trim().toLowerCase();
const valid=a=>a.length>=1000&&a.length<=650000&&(a.subarray(0,3).toString()==='ID3'||(a[0]===255&&(a[1]&224)===224));
const pilot=new Set(['do art','eat fruit','exercise','go to bed early','play outside','play volleyball','wash your hands','enormous']);
if(!Array.isArray(entries)||!entries.length||entries.length>1800||
 !entries.every(x=>typeof x.text==='string'&&x.text===x.text.trim()&&x.text.length<=160&&x.key+'.mp3'===asKey(x.text)&&/^[a-z0-9_-]+$/.test(x.key))||
 new Set(entries.map(x=>x.key)).size!==entries.length||![...pilot].every(w=>entries.some(x=>x.text===w))||
 !['pilot','reuse-only','full'].includes(mode))throw Error('Unapproved pronunciation manifest or mode');
if(process.argv.includes('--dry-run')){console.log('Validated '+entries.length+' missing keys, with '+pilot.size+' approved pilot terms');process.exit(0)}
const {S3Client,HeadObjectCommand,GetObjectCommand,PutObjectCommand}=await import('@aws-sdk/client-s3');
const hkey=process.env.ELEVENLABS_HISTORY_KEY;
const bucket=process.env.R2_BUCKET_NAME;
const {R2_ENDPOINT,R2_ACCESS_KEY_ID,R2_SECRET_ACCESS_KEY}=process.env;
const direct=Boolean(bucket&&R2_ENDPOINT&&R2_ACCESS_KEY_ID&&R2_SECRET_ACCESS_KEY);
if(!hkey)throw Error('Missing existing ElevenLabs history credential');
let s3;
if(direct){
 const endpoint=new URL(R2_ENDPOINT);
 if(endpoint.protocol!=='https:'||!endpoint.hostname.endsWith('.r2.cloudflarestorage.com')||endpoint.username||endpoint.password)throw Error('Invalid R2 endpoint');
 s3=new S3Client({region:'auto',endpoint:R2_ENDPOINT,forcePathStyle:true,credentials:{accessKeyId:R2_ACCESS_KEY_ID,secretAccessKey:R2_SECRET_ACCESS_KEY}});
}
const getCode=e=>e?.$metadata?.httpStatusCode;
const publicRead=Key=>fetch('https://get-audio-urls.willena.workers.dev/word-audio?'+new URLSearchParams({word:Key.replace(/\.mp3$/,''),v:Date.now().toString()}),{cache:'no-store',signal:AbortSignal.timeout(20000)});
async function exists(Key){
 if(!direct){
  const r=await publicRead(Key);
  if(r.status===404&&(await r.text()).trim()==='Audio not found')return false;
  if(r.ok&&r.headers.get('content-type')?.includes('audio/mpeg')){await r.body?.cancel();return true}
  throw Error('Unexpected public audio lookup; refusing write for '+Key+' ('+r.status+')');
 }
 try{await s3.send(new HeadObjectCommand({Bucket:bucket,Key}));return true}
 catch(e){if(getCode(e)===404)return false;throw Error('R2 HEAD failed for '+Key+' ('+(getCode(e)||e.name)+')')}
}
async function stored(Key){
 if(direct)return Buffer.from(await (await s3.send(new GetObjectCommand({Bucket:bucket,Key}))).Body.transformToByteArray());
 const r=await publicRead(Key);
 if(!r.ok||!r.headers.get('content-type')?.includes('audio/mpeg'))throw Error('Cannot verify public audio for '+Key);
 return Buffer.from(await r.arrayBuffer());
}
async function upload(Key,b){
 if(direct){
  try{await s3.send(new PutObjectCommand({Bucket:bucket,Key,Body:b,ContentType:'audio/mpeg',CacheControl:'public,max-age=3600,must-revalidate',IfNoneMatch:'*'}));return true}
  catch(e){if(getCode(e)===412)return false;throw Error('Conditional R2 upload failed ('+(getCode(e)||e.name)+')')}
 }
 // Existing Willena uploader is not atomic. Restrict this fallback to approved
 // release items and recheck the exact public R2 key immediately before each PUT.
 if(mode!=='pilot'&&mode!=='full')throw Error('Unapproved upload mode');
 if(await exists(Key))return false;
 const r=await fetch('https://api.willenaenglish.com/.netlify/functions/upload_audio',{method:'POST',
  headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(35000),
  body:JSON.stringify({word:Key.replace(/\.mp3$/,''),fileDataBase64:b.toString('base64'),verify:true})});
 const res=await r.json().catch(()=>null);
 if(!r.ok||res?.success!==true||res?.path!==Key)throw Error('Willena audio upload not verified for '+Key+' ('+r.status+')');
 return true;
}
async function historyGet(path){
 const r=await fetch('https://api.elevenlabs.io/v1/history'+path,{headers:{'xi-api-key':hkey},signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('ElevenLabs history HTTP '+r.status);
 return r;
}
function knownVoice(row){
 if(!['eleven_v4','elevenlabs-v4'].includes(row?.model_id))return '';
 const d=row.dialogue;
 const turns=Array.isArray(d)?d:[d?.inputs,d?.segments,d?.turns,d?.lines,d?.dialogue].find(Array.isArray)||[];
 if(turns.length>1)return '';
 const turn=turns[0]||row;
 return turn?.voice_id===approvedVoice?identity(turn.text):'';
}
let history=new Map(),cursor='';
const keysWanted=new Set(entries.map(x=>identity(x.text)));
for(let page=0;page<8;page++){
 const data=await (await historyGet('?'+new URLSearchParams({page_size:'1000',...(cursor?{start_after_history_item_id:cursor}:{})}))).json();
 if(!Array.isArray(data.history))throw Error('Malformed history index');
 for(const row of data.history){
  const w=knownVoice(row);
  if(keysWanted.has(w)&&!history.has(w)&&/^[A-Za-z0-9_-]+$/.test(row.history_item_id||''))history.set(w,row.history_item_id);
 }
 const next=data.last_history_item_id||data.history.at(-1)?.history_item_id;
 if(!data.has_more||!next||next===cursor)break;
 cursor=next;
}
async function recover(item){
 const legacy=item.key+'_itself.mp3';
 if(await exists(legacy)){const b=await stored(legacy);if(valid(b))return {b,source:'legacy'};throw Error('Existing isolated pronunciation failed validation: '+legacy)}
 const id=history.get(identity(item.text));
 if(!id)return null;
 const base='/'+encodeURIComponent(id);
 const meta=await (await historyGet(base)).json();
 if(meta.history_item_id!==id||knownVoice(meta)!==identity(item.text))throw Error('Existing history recording did not match the requested pronunciation');
 const b=Buffer.from(await (await historyGet(base+'/audio')).arrayBuffer());
 if(!valid(b))throw Error('Matched history recording failed MP3 validation');
 return {b,source:'history'};
}
async function generate(item){
 const r=await fetch('https://api.willenaenglish.com/.netlify/functions/eleven_labs_proxy',{
  method:'POST',headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(60000),
  body:JSON.stringify({text:item.text,voice_id:approvedVoice,model_id:approvedModel,voice_settings:{stability:0.5,similarity_boost:0.75,style:0,use_speaker_boost:false}})
 });
 if(!r.ok)throw Error('Willena ElevenLabs proxy HTTP '+r.status+' (no automatic retry)');
 const value=await r.json();
 const b=Buffer.from(value.audio||'','base64');
 if(!valid(b))throw Error('ElevenLabs returned invalid audio (no automatic retry)');
 return {b,source:'generated'};
}
const summary={canonicalAlreadyPresent:0,legacy:0,history:0,generated:0,remaining:0,newCharacters:0,generationInputCharactersAttempted:0};
const selected=mode==='pilot'?entries.filter(x=>pilot.has(x.text)):mode==='full'?entries.filter(x=>!release.excludedKeys.includes(x.key)):entries.filter(x=>history.has(identity(x.text)));
if(mode==='reuse-only'&&!direct){console.log(JSON.stringify({mode,exactVoiceMatchesInHistory:history.size,stored:0}));process.exit(0)}
function verifyAudio(bytes,key){
 const r=spawnSync('ffmpeg',['-hide_banner','-i','pipe:0','-af','volumedetect','-f','null','-'],{input:bytes,encoding:'utf8',timeout:12000,maxBuffer:128000});
 const peak=Number(r.stderr?.match(/max_volume:\s*(-?[\d.]+) dB/)?.[1]);
 if(r.status!==0||!Number.isFinite(peak)||peak< -28)throw Error('MP3 is unreadable or too quiet: '+key);
}
let index=0,hardStop='',consecutiveGenerationFailures=0;
const failed=[];
if(mode==='full'&&spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status!==0)throw Error('FFmpeg unavailable; no paid calls made');
async function work(){
 while(index<selected.length&&!hardStop){
  const item=selected[index++],Key=item.key+'.mp3';
  let didGenerate=false;
  try{
   if(await exists(Key)){summary.canonicalAlreadyPresent++;continue}
   let clip=await recover(item);
   if(!clip&&(mode==='pilot'||mode==='full')){
    if(hardStop){summary.remaining++;continue}
    if(release&&summary.generationInputCharactersAttempted+item.text.length>release.maxNewCharacters){
     hardStop='Preapproved credit cap reached';summary.remaining++;continue;
    }
    summary.generationInputCharactersAttempted+=item.text.length;
    didGenerate=true;
    try{clip=await generate(item);consecutiveGenerationFailures=0;}
    catch(e){const message=String(e?.message||e);if(/HTTP (401|402|403|429)\b/.test(message)||++consecutiveGenerationFailures>=4)hardStop=message;throw e;}
   }
   if(!clip){summary.remaining++;continue}
   if(mode==='full')verifyAudio(clip.b,Key);
   if(!(await upload(Key,clip.b))){summary.canonicalAlreadyPresent++;continue}
   const bytes=await stored(Key);
   if(!bytes.equals(clip.b))throw Error('Saved pronunciation did not match the source bytes: '+Key);
   if(clip.source==='generated')summary.newCharacters+=item.text.length;
   summary[clip.source]++;
   console.log('Verified '+Key+' ('+clip.source+')');
  }catch(e){
   const error=String(e?.message||e).slice(0,250);
   failed.push({key:Key,error,didGenerate});
   console.error('Failed '+Key+': '+error);
   if(/Unexpected public audio lookup|R2 HEAD failed|upload not verified|Conditional R2 upload failed/.test(error)&&failed.length>=5)hardStop=error;
  }
 }
}
await Promise.all(Array.from({length:mode==='full'?6:1},work));
summary.remaining+=selected.length-index;
const report={mode,selected:selected.length,excludedNotation:release?.excludedKeys||[],exactVoiceMatchesInHistory:history.size,...summary,hardStop:hardStop||null,failed};
console.log('BUNNY_WORD_AUDIO_SUMMARY '+JSON.stringify(report));
if(process.env.GITHUB_STEP_SUMMARY)await writeFile(process.env.GITHUB_STEP_SUMMARY,'# Textbook pronunciation backfill\n\n'+JSON.stringify(report,null,2)+'\n',{flag:'a'}); 
if(failed.length||summary.remaining)process.exitCode=1;
