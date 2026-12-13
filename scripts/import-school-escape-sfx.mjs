// Dedicated Level 12A SFX pack. Uses the existing ElevenLabs secret, never logs it.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createHash} from 'node:crypto';
const items=[
  [
    "school12-ambience-invasion.mp3",
    30,
    true,
    "Quiet unsettling ambience heard from inside an empty school corridor during a distant fictional alien invasion. Almost silence with low airy room tone, a few isolated faraway muffled gunshot pops and short distant echoes separated by many seconds of quiet, one brief faint alarm far outside that fades away, one distant unidentifiable creature resonance. Nothing close, no repeated siren, no continuous alarm, no crowds, no footsteps, no voices, no music. Seamless loop."
  ],
  [
    "school12-ambience-roof.mp3",
    20,
    true,
    "Outdoor school rooftop next to a military utility helicopter idling. Soft steady rhythmic rotor wash and breeze, far-off intermittent muffled incident sounds, no continuous siren, no speech, no music. Natural cinematic soundscape, seamless loop."
  ],
  [
    "school12-ambience-flight.mp3",
    20,
    true,
    "Natural close airborne utility helicopter exterior: steady deep blade thumps and turbulent wind rush, heard from beside its open cabin, sustained flight, no takeoff or landing changes, no gunfire, no voices, no music, seamless loop."
  ],
  [
    "school12-glass-rattle.mp3",
    0.8,
    false,
    "Brief close sound of a glazed school entrance door shaking violently in its metal frame, rattling panes and handle, no glass break yet. Dry isolated Foley, no other sounds."
  ],
  [
    "school12-glass-break.mp3",
    1.3,
    false,
    "Immediate sharp crash of a large school glass door shattering, followed by cascading small shards tinkling onto tile, crisp cinematic Foley, no voices, no music, no gunfire."
  ],
  [
    "school12-alien-growl.mp3",
    1.5,
    false,
    "Low unsettling fictional insectoid reptilian alien creature growls behind a glass door, gravelly guttural resonance with clicking mandibles, restrained, no human voice, no music."
  ],
  [
    "school12-alien-lunge.mp3",
    0.7,
    false,
    "Short sudden aggressive fictional alien creature hiss and snarling shriek as it lunges, organic raspy insectoid sound, isolated, no speech or music."
  ],
  [
    "school12-alien-gallop.mp3",
    0.65,
    false,
    "Four rapid heavy clawed footfalls of a fictional alien creature scuttling on tiled floor, irregular gallop with claws clicking, no roar, isolated Foley."
  ],
  [
    "school12-alien-hit.mp3",
    0.55,
    false,
    "Punchy stylized martial arts impact followed by a short startled fictional alien grunt, arcade action Foley with a solid thump, no gore, no music."
  ],
  [
    "school12-alien-fall.mp3",
    0.85,
    false,
    "A defeated fictional alien creature gives a short descending raspy groan and slumps onto tiled floor with a dull thud, non-graphic, no music."
  ]
];
const key=process.env.ELEVENLABS_HISTORY_KEY;
if(!key)throw Error('Missing configured ElevenLabs API key');
const root=resolve('students/exam-trap-adventure/lab/voices');
await mkdir(root,{recursive:true});
const valid=b=>b&&b.length>500&&b.length<3000000&&(b.subarray(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224));
let failed=0;
for(const [file,duration_seconds,loop,text] of items){
 const path=resolve(root,file),existing=await readFile(path).catch(e=>{if(e.code==='ENOENT')return null;throw e});
 if(valid(existing)){console.log(file+' already present; skipped');continue}
 try{
  const r=await fetch('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128',{method:'POST',headers:{'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'},body:JSON.stringify({text,duration_seconds,loop,model_id:'eleven_text_to_sound_v3',prompt_influence:.55}),redirect:'error',signal:AbortSignal.timeout(90000)});
  if(!r.ok){const j=await r.json().catch(()=>null);const code=String(j?.detail?.status||j?.detail?.code||'unknown').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,70);console.error(file+' HTTP '+r.status+' '+code);failed++;if([401,402,403,429].includes(r.status))break;continue}
  const bytes=Buffer.from(await r.arrayBuffer());if(!valid(bytes))throw Error('Invalid MP3');
  await writeFile(path,bytes);console.log(file+' verified MP3 '+bytes.length+' bytes sha256='+createHash('sha256').update(bytes).digest('hex'));
 }catch(e){failed++;console.error(file+': '+e.message)}
}
if(failed)process.exitCode=1;
