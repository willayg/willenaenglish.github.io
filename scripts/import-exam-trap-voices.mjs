// Generate approved game dialogue via ElevenLabs direct TTS, not Flows.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('students/exam-trap-adventure/lab/voices');
const manifest=JSON.parse(await readFile('scripts/exam-trap-approved-voices.json','utf8'));
const key=process.env.ELEVENLABS_HISTORY_KEY;
if(!key)throw Error('Missing configured ElevenLabs API key');
const safeId=/^[A-Za-z0-9_-]{8,100}$/;
const valid=b=>b.length>=500&&b.length<=2000000&&(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224));
const names=new Set();
for(const item of manifest.clips){
 if(!/^[a-z0-9-]+\.mp3$/.test(item.file)||names.has(item.file)||!safeId.test(item.voice_id)||typeof item.prompt!=='string'||item.model_id!=='eleven_v4')throw Error('Invalid manifest entry');
 names.add(item.file);
}
await mkdir(root,{recursive:true});
// Approved percussion replacement, preserving the original score.
{const file='school12-action-percussion.mp3',path=resolve(root,file);if(!valid(await readFile(path).catch(()=>Buffer.alloc(0)))){const response=await fetch("https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/JTFSYD8wVaQWTzSmpvQ9/hhoa0HitwO72frz75IpN/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-music-v2_Percussion-firs_2026-12-13T13%3A24%3A39.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-music-v2_Percussion-firs_2026-12-13T13%253A24%253A39.mp3&Expires=1797177600&KeyName=assets-cdn-key-1&Signature=HajxpofJuyaGLb9UQCNNCyg1f_w=",{signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error(file+' HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(!valid(bytes))throw Error('Invalid percussion MP3');await writeFile(path,bytes);console.log('Transferred '+file+' '+bytes.length+' bytes');}}

// Original 60-second quiet piano loop for Chapter 1 review and everyday scenes.
{const file='chapter1-quiet-piano.mp3',path=resolve(root,file);if(!valid(await readFile(path).catch(()=>Buffer.alloc(0)))){const response=await fetch("https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/O2ix8JB9uR3pUGB0OEcM/M1MUIGmPfgQdCDiP2OiG/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-music-v2_A%2060-second%20ins_2026-12-14T02%3A26%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-music-v2_A%252060-second%2520ins_2026-12-14T02%253A26%253A27.mp3&Expires=1797224400&KeyName=assets-cdn-key-1&Signature=jx-Qlt1q5kOvW4piIKbaixAjqJ0=",{signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error(file+' HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(!valid(bytes))throw Error('Invalid piano MP3');await writeFile(path,bytes);console.log('Transferred '+file+' '+bytes.length+' bytes');}}

// Falling Leaves: user listening preview only; not wired into mission music.
{const file='chapter1-falling-leaves.mp3',path=resolve(root,file);if(!valid(await readFile(path).catch(()=>Buffer.alloc(0)))){const response=await fetch("https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/KfkMlLwDo6BCUfv3qrVV/35oSUXVUgMMRuYH9GsYj/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-music-v2_60-second%20origi_2026-12-14T02%3A37%3A35.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-music-v2_60-second%2520origi_2026-12-14T02%253A37%253A35.mp3&Expires=1797224400&KeyName=assets-cdn-key-1&Signature=241xrjwV5YJTI0mgQuwu_eEeTk0=",{signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error(file+' HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(!valid(bytes))throw Error('Invalid Falling Leaves MP3');await writeFile(path,bytes);console.log('Transferred '+file+' '+bytes.length+' bytes');}}

// Import the three finished connector takes, before any restricted API calls.
for(const {file,url} of [{"file":"school12-action-score.mp3","url":"https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/VrVgWcyNZ6OKHk9mNtnp/da4gKhpdunrCg7pr5EhI/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-music-v2_Fast%20cinematic%20_2026-12-13T13%3A19%3A11.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-music-v2_Fast%2520cinematic%2520_2026-12-13T13%253A19%253A11.mp3&Expires=1797177600&KeyName=assets-cdn-key-1&Signature=FCEFbGuDxmyf9i4o5v8UYeygZc4="},{"file":"school12-distant-gunfire-v2.mp3","url":"https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/aec7YmdAjmvZEiIeZEsl/lObMUNcmCfyimWUraHi6/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Distant%20gunfire_2026-12-13T13%3A18%3A25.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Distant%2520gunfire_2026-12-13T13%253A18%253A25.mp3&Expires=1797177600&KeyName=assets-cdn-key-1&Signature=7bxbvhEe9Uvu62v95LSfz5fZbYs="},{"file":"school12-distant-siren.mp3","url":"https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/Gg1T6hULBaIteiCourOR/tJ9X5oLpCWoKTOeMs06R/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_One%20distant%20eme_2026-12-13T13%3A18%3A25.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_One%2520distant%2520eme_2026-12-13T13%253A18%253A25.mp3&Expires=1797177600&KeyName=assets-cdn-key-1&Signature=j0SC-NZjoAo6_cBYA-b-R5psCVU="}]){
 const path=resolve(root,file);if(valid(await readFile(path).catch(()=>Buffer.alloc(0))))continue;
 const response=await fetch(url,{signal:AbortSignal.timeout(60000)});if(!response.ok)throw Error(file+' download HTTP '+response.status);const bytes=Buffer.from(await response.arrayBuffer());if(!valid(bytes))throw Error(file+' invalid MP3');await writeFile(path,bytes);console.log('Transferred '+file+' '+bytes.length+' bytes');
}

async function install(item){
 const path=resolve(root,item.file);
 const existing=await readFile(path).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(existing&&valid(existing)){console.log(item.file+' already present; no paid request');return;}
 const r=await fetch('https://api.elevenlabs.io/v1/text-to-speech/'+encodeURIComponent(item.voice_id)+'?output_format=mp3_44100_128',{
 method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'},
 body:JSON.stringify({text:item.prompt,model_id:item.model_id}),
 redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!r.ok){
 const data=await r.json().catch(()=>null);
 const code=String(data?.detail?.status||data?.detail?.code||'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,70);
 throw Error(item.file+' direct TTS HTTP '+r.status+' ('+code+')');
 }
 const bytes=Buffer.from(await r.arrayBuffer());
 if(!valid(bytes))throw Error('Invalid MP3 '+item.file);
 await writeFile(path,bytes);
 console.log(item.file+' verified MP3 '+bytes.length+' bytes sha256='+createHash('sha256').update(bytes).digest('hex'));
}

 // Prioritize the escape soundtrack and individual effects independently of old import failures.
 for(const item of [
 {file:'school12-distant-gunfire-v2.mp3',text:'Distant outdoor rifle crack bursts several streets away, spacious long urban echoes, clear sharp reports, no doors or clatter, no continuous noise',duration_seconds:6},
 {file:'school12-distant-siren.mp3',text:'A distant emergency vehicle siren briefly rising and fading away across a city, muffled through a building, no other sounds',duration_seconds:5}
 ]){
 const path=resolve(root,item.file);if(valid(await readFile(path).catch(()=>Buffer.alloc(0))))continue;
 try{const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json'},body:JSON.stringify({text:item.text,duration_seconds:item.duration_seconds,model_id:'eleven_text_to_sound_v3',loop:false}),signal:AbortSignal.timeout(90000)});if(!r.ok)throw Error('HTTP '+r.status);const b=Buffer.from(await r.arrayBuffer());if(!valid(b))throw Error('Invalid MP3');await writeFile(path,b)}catch(e){console.log(item.file+': '+e.message)}
 }
 const musicPath=resolve(root,'school12-action-score.mp3');
 if(!valid(await readFile(musicPath).catch(()=>Buffer.alloc(0))))try{
 const r=await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'},body:JSON.stringify({prompt:'Instrumental cinematic arcade chase score, 145 BPM, bold heroic brass, energetic bass, driving drums and rapid strings, playful over-the-top 1990s action film, catchy hook, no horror, no vocals, no sound effects, loop-friendly ending.',music_length_ms:32000,force_instrumental:true}),signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error('Music HTTP '+r.status);const b=Buffer.from(await r.arrayBuffer());if(!valid(b))throw Error('Invalid MP3');await writeFile(musicPath,b)
 }catch(e){console.log('Action score: '+e.message)}

const failures=[];let next=0,halt=false;
await Promise.all(Array.from({length:1},async()=>{while(!halt&&next<manifest.clips.length){const item=manifest.clips[next++];try{await install(item)}catch(e){failures.push(item.file+': '+e.message);console.error(failures.at(-1));if(/HTTP (401|402|403|429)/.test(e.message))halt=true}}}));
if(failures.length){console.error('Import incomplete: '+failures.length+' failed; successful files preserved');process.exitCode=1;}

 // Looping sound beds, generated once through the direct Sound Effects API.
 const ambience=[
  {file:'ambience-cbd-street.mp3',text:'Seamless background ambience from a busy modern South Korean city sidewalk in the morning. Steady distant road traffic, occasional closer passing cars with tire hiss, gentle urban air, indistinct pedestrians far away. Natural everyday sound, no distinct speech, no music, no sirens, no loud horns.'},
  {file:'ambience-bus-cabin.mp3',text:'Seamless quiet interior ambience of a moving Korean city bus. Muffled low diesel engine and tire rumble, subtle chassis vibration and occasional soft suspension rattle, distant road wash filtered through closed windows. Calm everyday commute. No clear voices, no announcements, no music, no abrupt stops.'}
 ];
 const soundItems=[...ambience.map(x=>({...x,loop:true,duration_seconds:12})),...(manifest.effects||[]).map(x=>({...x,loop:false}))];
 for(const item of failures.length?[]:soundItems){
  if(!/^[a-z0-9-]+\.mp3$/.test(item.file)||typeof item.text!=='string'||!Number.isFinite(item.duration_seconds)||item.duration_seconds<.5||item.duration_seconds>22)throw Error('Invalid sound effect entry');
  const path=resolve(root,item.file),existing=await readFile(path).catch(e=>{if(e.code==='ENOENT')return null;throw e});
  if(existing&&valid(existing)){console.log(item.file+' already present; no paid request');continue;}
  try{
   const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'},body:JSON.stringify({text:item.text,model_id:'eleven_text_to_sound_v3',loop:item.loop,duration_seconds:item.duration_seconds,prompt_influence:.5}),redirect:'error',signal:AbortSignal.timeout(90000)});
   if(!r.ok){const data=await r.json().catch(()=>null);const code=String(data?.detail?.status||data?.detail?.code||'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,70);console.log('Optional sound '+item.file+' HTTP '+r.status+' ('+code+'); using local fallback');if(r.status===401||r.status===403||r.status===402)break;continue}
   const bytes=Buffer.from(await r.arrayBuffer());if(!valid(bytes))throw Error('Invalid MP3');
   await writeFile(path,bytes);console.log(item.file+' verified MP3 '+bytes.length+' bytes sha256='+createHash('sha256').update(bytes).digest('hex'));
  }catch(e){console.log('Optional sound unavailable: '+e.message)}
 }
