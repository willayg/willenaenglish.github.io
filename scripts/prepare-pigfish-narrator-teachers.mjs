import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
import {NARRATOR_LINES as approvedLines,NARRATOR_VOICE as voice,NARRATOR_MODEL as model,NARRATOR_SETTINGS as settings} from '../cloudflare-workers/get-audio-urls/src/pigfish-narrator-lines.js';
// V2 uses “her” in the cave. Keep text and playback keys matched exactly.
const lines=approvedLines.map(line=>line==='A big octopus is asleep. We need to get past him.'?'A big octopus is asleep. We need to get past her.':line);
const gateway='https://api.willenaenglish.com/.netlify/functions/';
const base='https://get-audio-urls.willena.workers.dev/audio/';
const keyFor=text=>'pigfish_narrator_v1_'+createHash('sha256').update(JSON.stringify([voice,model,settings.stability,text])).digest('hex').slice(0,32);
const headers={'Origin':'https://teachers.willenaenglish.com','Content-Type':'application/json'};
const post=(route,body)=>fetch(gateway+route,{method:'POST',headers,body:JSON.stringify(body),signal:AbortSignal.timeout(35000)});
const audioOk=(r,b)=>r.ok&&/audio\/mpeg/i.test(r.headers.get('content-type')||'')&&b.length>=500&&(b.subarray(0,3).toString()==='ID3'||(b[0]===0xff&&(b[1]&0xe0)===0xe0));
const downloads=async key=>{const r=await fetch(base+key+'.mp3',{signal:AbortSignal.timeout(30000)});const b=Buffer.from(await r.arrayBuffer());if(r.status===404)return null;if(!audioOk(r,b))throw Error('R2 GET '+r.status);return b};
const entries=lines.map(text=>({text,key:keyFor(text)}));
await writeFile('pigfish-r2-manifest.json',JSON.stringify(Object.fromEntries(entries.map(({text,key})=>[text,base+key+'.mp3'])),null,2));
const fail=[];let next=0,verified=0;
async function make({text,key},i) {
 let cached=null;
 for(let n=0;n<4;n++){
  try{
   let read=await downloads(key);
   if(read){if(cached&&!cached.equals(read))throw Error('R2 mismatch');console.log(i+1, 'verified',key,read.length);return;}
   if(!cached){
    if(!cached){
     const response=await post('eleven_labs_proxy',{text,voice_id:voice,model_id:model,voice_settings:settings});
     if(!response.ok)throw Error('ElevenLabs gateway '+response.status);
     const j=await response.json(); if(typeof j.audio!=='string')throw Error('missing audio');
     cached=Buffer.from(j.audio,'base64');
     if(cached.length<500||!(cached.subarray(0,3).toString()==='ID3'||(cached[0]===0xff&&(cached[1]&0xe0)===0xe0))) {cached=null;throw Error('invalid MP3')}
    }
   }
   const up=await post('upload_audio',{word:key,fileDataBase64:cached.toString('base64')});
   if(!up.ok)throw Error('upload gateway '+up.status);
   const result=await up.json();if(!result.success||result.path!==key+'.mp3')throw Error('unexpected upload receipt');
   read=await downloads(key);
   if(!read||!cached.equals(read))throw Error('R2 readback mismatch');
   console.log(i+1,'uploaded and verified',key,read.length);return;
  }catch(e){console.error(i+1,n+1,e.message);if(n===3)throw e;await new Promise(r=>setTimeout(r,2000*(2**n)));}
 }
}
const only=process.argv[2]==='pilot';
const selected=only?entries.slice(0,1):entries;
await Promise.all(Array.from({length:only?1:3},async()=>{while(next<selected.length){const i=next++;try{await make(selected[i],i);verified++}catch(e){fail.push({index:i+1,error:e.message})}}}));
console.log(JSON.stringify({verified,total:selected.length,fail}));
if(fail.length)process.exitCode=1;
