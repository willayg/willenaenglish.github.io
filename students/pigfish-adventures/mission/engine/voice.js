// Browser-only speech recognition and pluggable prerecorded dialogue.
export function createVoice({onText,valid,onState,manifest={},audioBase=''}) {
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 let enabled=false,rec=null,starting=false,active=false,speaking=false,busy=false,retry=0,timer=0,watch=0,serial=0,player=null,finishSpeech=null;
 function state(){onState({enabled,active,starting,speaking,busy,supported:!!SR});}
 function pause(){clearTimeout(timer);clearTimeout(watch);const r=rec;rec=null;active=false;starting=false;if(r)try{r.abort();}catch{}state();}
 function resume(ms=350){clearTimeout(timer);if(enabled&&!rec&&!busy&&!speaking&&!document.hidden)timer=setTimeout(start,ms);}
 function stop(){enabled=false;pause();}
 function start(){if(!SR||!enabled||rec||busy||speaking||document.hidden)return;let r;try{r=new SR();}catch{stop();return;}rec=r;starting=true;state();r.lang='en-US';r.continuous=true;r.interimResults=false;r.maxAlternatives=5;
 r.onstart=()=>{if(rec!==r)return;clearTimeout(watch);active=true;starting=false;state();};
 r.onresult=e=>{if(rec!==r)return;const z=Array.from(e.results).slice(e.resultIndex).find(x=>x.isFinal!==false);if(!z)return;const arr=Array.from(z),top=arr[0]?.transcript||'';const blocked=/\b(dont|do not|not|never|cannot|cant|wont)\b/.test(top.toLowerCase().replace(/['’]/g,''));const picked=blocked?top:arr.find(a=>valid(a.transcript))?.transcript||top;retry=0;pause();Promise.resolve(onText(picked)).catch(()=>{}).finally(()=>resume());};
 r.onerror=e=>{if(rec!==r)return;if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error)){stop();return;}if(!['no-speech','aborted'].includes(e.error)&&++retry>=4)stop();};
 r.onend=()=>{if(rec!==r)return;clearTimeout(watch);rec=null;active=starting=false;state();resume(retry?900:350);};
 try{r.start();watch=setTimeout(()=>{if(rec!==r||!starting)return;pause();if(++retry>=4)stop();else resume(900);},7000);}catch{pause();if(++retry>=4)stop();else resume(900);}
 }
 function cancel(){serial++;if(player){player.pause();player=null;}try{synth?.cancel();}catch{}const f=finishSpeech;finishSpeech=null;if(f)f();speaking=false;state();}
 function say(text,speaker='narrator'){cancel();const id=serial;speaking=true;pause();state();return new Promise(resolve=>{let timeout,ended=false,fallback=false;const done=()=>{if(ended)return;ended=true;clearTimeout(timeout);if(id===serial){speaking=false;finishSpeech=null;if(player){player.pause();player=null;}state();resume();}resolve();};finishSpeech=done;timeout=setTimeout(()=>{try{synth?.cancel();}catch{}done();},Math.max(7000,text.length*130+2000));const filename=manifest[speaker+'|'+text];if(filename){player=new Audio(audioBase+filename);player.onended=done;player.onerror=tts;player.play().catch(tts);}else tts();function tts(){if(id!==serial||ended||fallback)return;fallback=true;if(player){player.pause();player=null;}if(!synth){done();return;}try{const u=new SpeechSynthesisUtterance(text);u.lang='en-GB';u.rate=.90;u.pitch=({narrator:.88,messenger:1.22,pirate:.7,octopus:.68,king:.82})[speaker]||1;const v=synth.getVoices().find(v=>v.lang==='en-GB');if(v)u.voice=v;u.onend=done;u.onerror=done;synth.speak(u);}catch{done();}}});}
 function toggle(){if(enabled){stop();return;}if(!SR)return;enabled=true;retry=0;cancel();start();state();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();cancel();}});window.addEventListener('pagehide',()=>{stop();cancel();});
 return {say,toggle,stop,cancel,pause,setBusy(v){busy=v;if(v)pause();else resume();state();},state};
}
