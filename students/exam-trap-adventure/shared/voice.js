/* Shared prerecorded dialogue player. No browser TTS, no runtime generation.
   Observe visible lines every frame; play only while current, once per run. */
(function(global){
'use strict';
const root=new URL('../',document.currentScript.src);
const normalize=t=>String(t||'').normalize('NFC').trim().replace(/\s+/g,' ');
const key=(speaker,line)=>speaker+'|'+normalize(line);
const danji={
'grandmaA|요즘 애들은 참 빠르네!':'grandmaA-expressive',
'grandmaB|아이고, 조심해라!':'grandmaB-expressive',
'kid0|언니가 예뻐!':'kid0-expressive',
'kid1|언니! 같이 놀아요!':'kid1-expressive',
'cyclist|지나갈게요!':'cyclist-urgent'};
const subway=['attendant','businessman','grandma','cleaner','clerk','commuter','cleaner_warning'];
const manifests={sunrise:{},villa:{},'market-arcade':{},danji:Object.fromEntries(Object.entries(danji).map(([k,v])=>[k,'danji/voices/'+v+'.mp3'])),subway:Object.fromEntries(subway.map(k=>[k,'subway/voices/'+(k==='cleaner_warning'?'cleaner_warning_panicked':k+'_v4')+'.mp3']))};
function create({level,getContext,getOutput,enabled=()=>true,manifest=manifests[level]||{}}){
 const buffers=new Map(),loads=new Map(),retry=new Map(),spoken=new Set(),pending=new Map(),missing=new Map();
 let active=null,epoch=0,lastEnd=-Infinity;
 function load(id){const ctx=getContext();if(!ctx||!manifest[id]||buffers.has(id)||loads.has(id)||Date.now()<(retry.get(id)||0))return;
 const job=fetch(new URL(manifest[id],root)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers.set(id,b);retry.delete(id)}).catch(e=>{retry.set(id,Date.now()+10000);console.warn('ExamTrap voice asset:',id,e.message)}).finally(()=>loads.delete(id));loads.set(id,job);}
 function preload(){for(const id of Object.keys(manifest))load(id)}
 function observe(speaker,line,priority=0){const id=line===undefined?speaker:key(speaker,line);if(!manifest[id]){if(missing.size<500)missing.set(id,{speaker,line:normalize(line),level});return false}if(!enabled()||spoken.has(id)||active?.id===id)return false;
 pending.set(id,{id,seen:performance.now(),priority});load(id);return true;}
 function tick(now=performance.now()){for(const [id,p] of pending)if(now-p.seen>350)pending.delete(id);const ctx=getContext(),out=getOutput();if(!enabled()||document.hidden){stop();return}if(active||!ctx||!out||ctx.state!=='running'||now-lastEnd<250)return;
 const p=[...pending.values()].filter(p=>buffers.has(p.id)&&!spoken.has(p.id)).sort((a,b)=>b.priority-a.priority)[0];if(!p)return;
 let source;try{source=ctx.createBufferSource();source.buffer=buffers.get(p.id);const gain=ctx.createGain();gain.gain.value=1.9;source.connect(gain);gain.connect(out);const run=epoch;active={id:p.id,source};source.onended=()=>{if(run!==epoch||active?.source!==source)return;active=null;lastEnd=performance.now();};source.start();spoken.add(p.id);pending.delete(p.id)}catch(e){active=null;console.warn('ExamTrap voice playback:',p.id,e.message)}}
 function stop(reset=false){epoch++;if(active){const v=active;active=null;try{v.source.stop()}catch(_){}}pending.clear();lastEnd=-Infinity;if(reset)spoken.clear();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});global.addEventListener('pagehide',()=>stop());
 return {preload,observe,tick,stop,reset:()=>stop(true),active:()=>!!active,report:()=>({level,recorded:Object.keys(manifest),played:[...spoken],missing:[...missing.values()],failed:[...retry.keys()]})};
}
global.ExamTrapVoice={create,manifests,key};
})(window);
