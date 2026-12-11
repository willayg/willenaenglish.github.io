/* Shared prerecorded dialogue player. No browser TTS, no runtime generation.
   Observe visible lines every frame; play only while current, once per run. */
(function(global){
'use strict';
const root=new URL('../',document.currentScript.src);
const preferenceKey='examtrap-voices';
let voiceEnabled=false;try{voiceEnabled=localStorage.getItem(preferenceKey)==='on'}catch(_){}
function voicesEnabled(){return voiceEnabled}
function setVoicesEnabled(value){voiceEnabled=!!value;try{localStorage.setItem(preferenceKey,voiceEnabled?'on':'off')}catch(_){}global.dispatchEvent(new CustomEvent('examtrap-voices-change',{detail:voiceEnabled}));}
const normalize=t=>String(t||'').normalize('NFC').trim().replace(/\s+/g,' ');
const key=(speaker,line)=>speaker+'|'+normalize(line);
const danji={
'grandmaA|요즘 애들은 참 빠르네!':'grandmaA-expressive',
'grandmaB|아이고, 조심해라!':'grandmaB-expressive',
'kid0|언니가 예뻐!':'kid0-expressive',
'kid1|언니! 같이 놀아요!':'kid1-expressive',
'cyclist|지나갈게요!':'cyclist-urgent'};
const subway=['attendant','businessman','grandma','cleaner','clerk','commuter','cleaner_warning'];
const manifests={sunrise:{"yerin|안녕하세요!":"voices/yerin-hello-v2.mp3","mom|우리 딸 최고야! 예린아, 파이팅!":"voices/mom-01.mp3","mom|김밥 먹어야지! 많이 먹고 가!":"voices/mom-02.mp3","mom|공부 좀 더 많이 했으면 좋았을 텐데…":"voices/mom-03.mp3","mom|아일랜드 식탁 위에 김밥 올려놨어!":"voices/mom-04.mp3","mom|오늘 기말고사인데… 준비물은 다 챙겼니?":"voices/mom-05.mp3","mom|천천히 꼭꼭 씹어! 체하면 어떡해!":"voices/mom-06.mp3","mom|괜찮아, 긴장하지 마! 넌 할 수 있어!":"voices/mom-07.mp3","mom|문제 끝까지 읽고! 답 다시 확인하고!":"voices/mom-08.mp3","mom|아휴, 벌써 이 시간이네. 늦지 않게 뛰어!":"voices/mom-late.mp3","mom|시험 잘 보고 와! 사랑해, 우리 딸!":"voices/mom-10.mp3","maintenance|왕이 넘어지면? 킹콩!":"voices/maintenance-kingkong.mp3","maintenance|소가 웃으면? 우하하!":"voices/maintenance-02.mp3","maintenance|오리가 얼면? 언덕!":"voices/maintenance-03.mp3","maintenance|자동차가 놀라면? 카놀라유!":"voices/maintenance-04.mp3","maintenance|세상에서 가장 뜨거운 바다는? 열바다!":"voices/maintenance-05.mp3","maintenance|사과가 웃으면? 풋사과!":"voices/maintenance-06.mp3"},villa:{"jihoon-grandma|아이고, 우리 강아지! 잘 잤어?":"voices/grandma-01.mp3","jihoon-grandma|국 더 줄까? 많이 먹어야지!":"voices/grandma-02.mp3","jihoon-grandma|아이고, 잘한다! 우리 지훈이 최고야!":"voices/grandma-03.mp3","jihoon-grandma|시험은 그냥 보고 와. 우리 지훈이는 원래 최고야!":"voices/grandma-04.mp3","jihoon-neighbour|나 때는 학교까지 한 시간씩 걸어갔어!":"voices/neighbour-01.mp3","jihoon-neighbour|나 때는 학교까지 산을 두 개나 넘어갔어!":"voices/neighbour-02.mp3","jihoon-neighbour|요즘 애들은 참 편하게 살아.":"voices/neighbour-03.mp3","jihoon-neighbour|그럴 힘 있으면 공부나 해라.":"voices/neighbour-04.mp3","jihoon-neighbour|나 때는 연필 한 자루로 일 년을 버텼어!":"voices/neighbour-05.mp3","jihoon-neighbour|계단은 걸어 내려가라고 있는 거야!":"voices/neighbour-06.mp3","jihoon-neighbour|저러다가 무릎 나가지.":"voices/neighbour-07.mp3","jihoon-neighbour|에휴, 나중에 내 나이 돼 봐라.":"voices/neighbour-08.mp3","jihoon-neighbour|시험 보는 게 뭐가 그렇게 대단해?":"voices/neighbour-09.mp3","jihoon-neighbour|가방은 등에 메는 거지, 날리는 게 아니야!":"voices/neighbour-10.mp3","jihoon-neighbour|아침부터 별짓을 다 하네.":"voices/neighbour-11.mp3","jihoon-neighbour|나 때는 저런 거 할 시간도 없었어.":"voices/neighbour-12.mp3","jihoon-neighbour|쯧쯧… 그래도 인사는 잘하네.":"voices/neighbour-13.mp3","jihoon-neighbour|녀석… 그래도 시험 잘 봐라.":"voices/neighbour-14.mp3","jihoon-neighbour|요즘 애들은 다리가 있는데 왜 뛰어다녀?":"voices/neighbour-15.mp3","jihoon-neighbour|나 때는 시험 못 보면 집에 들어가지도 못했어.":"voices/neighbour-16.mp3","jihoon-neighbour|에휴… 세상 참 좋아졌어.":"voices/neighbour-17.mp3"},'market-arcade':{'fruit-seller|귤 한 봉지에 오천 원!':'voices/fruit-bag.mp3','side-dish-seller|학생, 반찬 좀 먹어 봐!':'voices/side-dish.mp3'},danji:Object.fromEntries(Object.entries(danji).map(([k,v])=>[k,'danji/voices/'+v+'.mp3'])),subway:Object.fromEntries(subway.map(k=>[k,'subway/voices/'+(k==='cleaner_warning'?'cleaner_warning_panicked':k+'_v4')+'.mp3']))};

// Gated RMS levels prevent quiet clips from disappearing without amplifying silence.
function levelGain(buffer,target,max=4){
 let sum=0,count=0,peak=0;
 for(let c=0;c<buffer.numberOfChannels;c++){
  const data=buffer.getChannelData(c),block=Math.max(1,Math.round(buffer.sampleRate*.05));
  for(let start=0;start<data.length;start+=block){
   let energy=0,n=0;for(let i=start;i<Math.min(start+block,data.length);i+=4){const v=data[i];energy+=v*v;n++;peak=Math.max(peak,Math.abs(v))}
   if(n&&energy/n>0.0001){sum+=energy;count+=n}
  }
 }
 return Math.min(max,target/Math.max(.015,Math.sqrt(sum/Math.max(1,count))),.95/Math.max(.001,peak));
}
function compressor(ctx,out,threshold=-18,ratio=3){
 const node=ctx.createDynamicsCompressor();node.threshold.value=threshold;node.knee.value=15;node.ratio.value=ratio;node.attack.value=.012;node.release.value=.18;node.connect(out);return node;
}
function createAmbience({getContext,getOutput,enabled,desired,isSpeaking}){
 const cache=new Map(),loading=new Map(),retry=new Map();let current=null,context=null;
 function load(name){const ctx=getContext();if(!ctx||!name||cache.has(name)||loading.has(name)||Date.now()<(retry.get(name)||0))return;
 const p=fetch(new URL('ambience/'+name+'.mp3',root)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(buffer=>{cache.set(name,{buffer,gain:levelGain(buffer,.17)});retry.delete(name)}).catch(e=>{retry.set(name,Date.now()+15000);console.warn('ExamTrap ambience:',name,e.message)}).finally(()=>loading.delete(name));loading.set(name,p);
 }
 function stop(immediate=false){if(!current)return;const old=current;current=null;try{const t=old.ctx.currentTime;old.gain.gain.cancelScheduledValues(t);if(immediate)old.gain.gain.setValueAtTime(0,t);else old.gain.gain.setTargetAtTime(.0001,t,.14);old.source.stop(t+(immediate?.01:.7))}catch(_){}}
 function tick(){const ctx=getContext(),out=getOutput(),name=enabled()&&!document.hidden?desired():null;
 if(!name||!ctx||!out||ctx.state!=='running'){stop(true);return}
 if(context!==ctx){stop(true);context=ctx;}
 load(name);const item=cache.get(name);if(!item)return;
 const target=item.gain*(isSpeaking()?.24:.65);
 if(current?.name!==name){try{const source=ctx.createBufferSource(),gain=ctx.createGain(),comp=compressor(ctx,out,-24,2.5);source.buffer=item.buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(comp);source.onended=()=>{source.disconnect();gain.disconnect();comp.disconnect()};stop();current={name,source,gain,ctx,target};gain.gain.setTargetAtTime(target,ctx.currentTime,.16);source.start()}catch(e){console.warn('ExamTrap ambience playback',e.message)}}
 else if(Math.abs(current.target-target)>.001){current.target=target;current.gain.gain.setTargetAtTime(target,ctx.currentTime,isSpeaking()?.07:.25)}
 }
 return {tick,stop,preload:names=>names.forEach(load)};
}
function create({level,getContext,getOutput,enabled=()=>true,getAmbience=()=>null,manifest=manifests[level]||{}}){
 const buffers=new Map(),loads=new Map(),retry=new Map(),spoken=new Set(),pending=new Map(),missing=new Map();
 let active=null,epoch=0,lastEnd=-Infinity,voiceBus=null,busContext=null,busOutput=null;
 const ambient=createAmbience({getContext,getOutput,enabled,desired:getAmbience,isSpeaking:()=>!!active});
 // Only request recordings currently installed; keep the remaining manifest keys for the full pack.
 const installedNeighbour=new Set([1,...Array.from({length:14},(_,i)=>i+3)].map(n=>'voices/neighbour-'+String(n).padStart(2,'0')+'.mp3'));
 function load(id){if(id.startsWith('jihoon-neighbour|')&&!installedNeighbour.has(manifest[id]))return;const ctx=getContext();if(!ctx||!manifest[id]||buffers.has(id)||loads.has(id)||Date.now()<(retry.get(id)||0))return;
 const job=fetch(new URL(manifest[id],root)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{buffers.set(id,b);retry.delete(id)}).catch(e=>{retry.set(id,Date.now()+10000);console.warn('ExamTrap voice asset:',id,e.message)}).finally(()=>loads.delete(id));loads.set(id,job);}
 function preload(){if(!voiceEnabled)return;for(const id of Object.keys(manifest))load(id)}
 function observe(speaker,line,priority=0){const id=line===undefined?speaker:key(speaker,line);if(!manifest[id]){if(missing.size<500)missing.set(id,{speaker,line:normalize(line),level});return false}if(!voiceEnabled||!enabled()||spoken.has(id)||active?.id===id)return false;
 pending.set(id,{id,seen:performance.now(),priority});load(id);return true;}
 function tick(now=performance.now()){ambient.tick();for(const [id,p] of pending)if(now-p.seen>350)pending.delete(id);const ctx=getContext(),out=getOutput();if(!enabled()||document.hidden){stop();return}if(!voiceEnabled){stopVoice();return}if(!ctx||!out||ctx.state!=='running')return;
 const p=[...pending.values()].filter(p=>buffers.has(p.id)&&!spoken.has(p.id)).sort((a,b)=>b.priority-a.priority)[0];if(!p)return;
 if(active){if(p.priority<3||p.priority<=active.priority)return;const old=active;active=null;epoch++;try{old.source.stop()}catch(_){}lastEnd=-Infinity;}
 if(p.priority<3&&now-lastEnd<250)return;
 let source;try{source=ctx.createBufferSource();source.buffer=buffers.get(p.id);const gain=ctx.createGain();gain.gain.value=levelGain(source.buffer,.34,5)*1.35;if(!voiceBus||busContext!==ctx||busOutput!==out){voiceBus=compressor(ctx,out,-18,3);busContext=ctx;busOutput=out}source.connect(gain);gain.connect(voiceBus);const run=epoch;active={id:p.id,source,priority:p.priority};source.onended=()=>{source.disconnect();gain.disconnect();if(run!==epoch||active?.source!==source)return;active=null;lastEnd=performance.now();};source.start();spoken.add(p.id);pending.delete(p.id)}catch(e){active=null;console.warn('ExamTrap voice playback:',p.id,e.message)}}
 function stopVoice(reset=false){epoch++;if(active){const v=active;active=null;try{v.source.stop()}catch(_){}}pending.clear();lastEnd=-Infinity;if(reset)spoken.clear();}
 function stop(reset=false){ambient.stop(true);stopVoice(reset);}
 global.addEventListener('examtrap-voices-change',()=>{if(voiceEnabled){preload()}else{stopVoice();ambient.tick()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});global.addEventListener('pagehide',()=>stop());
 // Explicit opt-in replay for interactive characters; ordinary automatic dialogue stays once per run.
 function allowReplay(speaker,line){const id=key(speaker,line);if(active?.id===id)return false;spoken.delete(id);pending.delete(id);return true;}
 return {preload,observe,tick,stop,allowReplay,preloadAmbience:ambient.preload,reset:()=>stop(true),active:()=>!!active,report:()=>({level,recorded:Object.keys(manifest),played:[...spoken],missing:[...missing.values()],failed:[...retry.keys()]})};
}
global.ExamTrapVoice={create,manifests,key,levelGain,compressor,voicesEnabled,setVoicesEnabled};
})(window);
