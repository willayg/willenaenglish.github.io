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
  const existing=await lookup(Key);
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
  // Production upload service may not return the optional HEAD-verification fields.
  // Verify against the original bytes by downloading through the R2 signed lookup URL.
  async function matches(entry){
    if(!entry?.exists||!entry.url||!String(entry.url).startsWith('https://'))return false;
    const r=await fetch(entry.url,{signal:AbortSignal.timeout(30000)});
    if(!r.ok)return false;
    const actual=Buffer.from(await r.arrayBuffer());
    return actual.equals(buffer);
  }
  if(await matches(existing)){skipped++;console.log('Verified existing '+Key);continue;}
  const up=await post('upload_audio',{word:Key.replace(/\.mp3$/,''),fileDataBase64:buffer.toString('base64'),verify:true});
  if(!up.success||up.path!==Key)throw Error('R2 upload response mismatch: success='+String(up.success)+' pathMatches='+(up.path===Key));
  const check=await lookup(Key);
  if(!await matches(check))throw Error('R2 byte-for-byte verification failed');
  stored++;console.log('Verified '+Key);
 }catch(e){failed++;console.error('Import failed '+Key+': '+String(e.message||e).slice(0,500));if(String(e.message).startsWith('History identity mismatch'))break;}
}
console.log(JSON.stringify({total:entries.length,stored,alreadyPresent:skipped,failed}));
if(failed||stored+skipped!==entries.length)process.exitCode=1;
