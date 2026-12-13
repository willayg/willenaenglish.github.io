// One-time import of the completed connector-generated audio. No API key or generation charges.
// The expiring URLs are read-only for these specific game assets, intended for public deployment.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const items=[
  {
    "file": "school12-ambience-invasion.mp3",
    "id": "iQgdFO74DeKGMaPwueVL",
    "duration": 30,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/ei1ccjuYYNtD6o1Noxsr/iQgdFO74DeKGMaPwueVL/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Long%20quiet%20eeri_2026-12-13T11%3A42%3A29.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Long%2520quiet%2520eeri_2026-12-13T11%253A42%253A29.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=W4a-mIjOQaCxMPEnfVABVzB7qdY="
  },
  {
    "file": "school12-ambience-roof.mp3",
    "id": "Nuy6ORBvebRXeRpbJjJ2",
    "duration": 20,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/ZgmhY08XzElVBUgr9dzz/Nuy6ORBvebRXeRpbJjJ2/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Steady%20idling%20h_2026-12-13T11%3A42%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Steady%2520idling%2520h_2026-12-13T11%253A42%253A27.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=lnuvNTDGonB_i0Ioley4h2A5xzA="
  },
  {
    "file": "school12-ambience-flight.mp3",
    "id": "7q7VeHB7zC6lv8vetPBV",
    "duration": 20,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/PbNW9iIXgjWCnNFVDviq/7q7VeHB7zC6lv8vetPBV/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Continuous%20exte_2026-12-13T11%3A42%3A27.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Continuous%2520exte_2026-12-13T11%253A42%253A27.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=wGbonkj0Ugot6C5uyUhkk0dDDMs="
  },
  {
    "file": "school12-glass-break.mp3",
    "id": "PJFbUUBHXmeE4Cz0kuIN",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/594tLEE5AXR8AT4SoS1T/PJFbUUBHXmeE4Cz0kuIN/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Sharp%20crash%20of%20_2026-12-13T11%3A41%3A21.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Sharp%2520crash%2520of%2520_2026-12-13T11%253A41%253A21.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=iMejxkU7jGKl9vB88Mth1O_p5Do="
  },
  {
    "file": "school12-alien-growl.mp3",
    "id": "1EQCtatFGgIwdx1dEp5y",
    "duration": 3,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/sWKBK438MyoEWiQsfjWY/1EQCtatFGgIwdx1dEp5y/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20low%20distu_2026-12-13T11%3A41%3A25.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520low%2520distu_2026-12-13T11%253A41%253A25.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=WH4GQJ7HOtJjZd32nsAcRw0jrMc="
  },
  {
    "file": "school12-alien-lunge.mp3",
    "id": "ImOAce43vlR2GGMu5vuS",
    "duration": 2,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/Fi7Xamz1JDgHUzN1hLUP/ImOAce43vlR2GGMu5vuS/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20sudden%20sn_2026-12-13T11%3A41%3A26.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520sudden%2520sn_2026-12-13T11%253A41%253A26.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=DE24mMBAe7gq63dySj8klxb6kCk="
  },
  {
    "file": "school12-alien-gallop.mp3",
    "id": "crvtWeO5BeyLkzPKDEDc",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/9IBaVmI5bJQCjMVkEzEf/crvtWeO5BeyLkzPKDEDc/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Quick%20sequence%20_2026-12-13T11%3A41%3A28.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Quick%2520sequence%2520_2026-12-13T11%253A41%253A28.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=AI6E_5-6niJK7GAAyc5lK1UVMnM="
  },
  {
    "file": "school12-alien-hit.mp3",
    "id": "dW2CovJZv8ViTISo5PTR",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/iHhd7J1TWzfht3USDCsa/dW2CovJZv8ViTISo5PTR/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20martial%20a_2026-12-13T11%3A41%3A31.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520martial%2520a_2026-12-13T11%253A41%253A31.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=XhlnEvVDWjmTNZ8K4sRDMHYlldw="
  },
  {
    "file": "school12-alien-fall.mp3",
    "id": "7DOwHx9vexS7lcZhCeBp",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/t8OGk0ofOQD2ChBSuzh4/7DOwHx9vexS7lcZhCeBp/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%20descendin_2026-12-13T11%3A41%3A33.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Short%2520descendin_2026-12-13T11%253A41%253A33.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=cFxl3RD_kFLu4gVMTv0KtfW7MDs="
  },
  {
    "file": "school12-glass-rattle.mp3",
    "id": "FM6pI2oXE5pMawmkVRjv",
    "duration": 1,
    "url": "https://elevenlabsusercontent.com/database/workspace/6d38b05ee76b4936bbb778804d211d4d/content_generation/j4daZD0sDEA8OcuwM1TQ/FM6pI2oXE5pMawmkVRjv/content.mp3?response-content-disposition=attachment%3B%20filename%3D%22ElevenLabs_audio_elevenlabs-sound-effects-v2_Brief%20metal-fra_2026-12-13T11%3A41%3A36.mp3%22%3B%20filename%2A%3DUTF-8%27%27ElevenLabs_audio_elevenlabs-sound-effects-v2_Brief%2520metal-fra_2026-12-13T11%253A41%253A36.mp3&Expires=1797170400&KeyName=assets-cdn-key-1&Signature=wnqk0JTQ-6OSHVM8s_6SdmGf7Mo="
  }
];
const root=resolve('students/exam-trap-adventure/lab/voices');
await mkdir(root,{recursive:true});
const valid=b=>b&&b.length>500&&b.length<3000000&&(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224));
let failed=0;
await Promise.all(items.map(async item=>{
 const path=resolve(root,item.file);
 try{
 const existing=await readFile(path).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(valid(existing)){console.log(item.file+' already installed');return}
 const r=await fetch(item.url,{signal:AbortSignal.timeout(60000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 const b=Buffer.from(await r.arrayBuffer());if(!valid(b))throw Error('Invalid MP3');
 await writeFile(path,b);
 console.log(item.file+' verified '+b.length+' bytes sha256='+createHash('sha256').update(b).digest('hex'));
 }catch(e){failed++;console.error(item.file+': '+e.message)}
}));
if(failed)process.exitCode=1;
