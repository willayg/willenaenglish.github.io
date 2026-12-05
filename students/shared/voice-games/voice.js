// Browser-only speech recognition and pluggable prerecorded dialogue.
export function createVoice({onText,interpret,onDiagnostic=()=>null,onInterim=null,onState,manifest={},audioBase='',recognitionLanguage='en-US',speechLanguage='en-GB',speakerPitches={narrator:.88},speechRate=.90}) {
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 let enabled=false,rec=null,starting=false,active=false,speaking=false,busy=false,retry=0,timer=0,watch=0,serial=0,player=null,finishSpeech=null,detecting=false,error='';
 function state(){onState({enabled,active,starting,speaking,busy,detecting,error,supported:!!SR});}
 function pause(){clearTimeout(timer);clearTimeout(watch);const r=rec;rec=null;active=false;starting=false;detecting=false;if(r)try{r.abort();}catch{}onInterim?.('');state();}
 function resume(ms=350){clearTimeout(timer);if(enabled&&!rec&&!busy&&!speaking&&!document.hidden)timer=setTimeout(start,ms);}
 function stop(){enabled=false;pause();}
 function start(){if(!SR||!enabled||rec||busy||speaking||document.hidden)return;let r;try{r=new SR();}catch{stop();return;}rec=r;starting=true;state();r.lang=recognitionLanguage;r.continuous=true;r.interimResults=typeof onInterim==='function';r.maxAlternatives=5;
 r.onstart=()=>{if(rec!==r)return;clearTimeout(watch);active=true;starting=false;detecting=false;error='';state();};
 r.onspeechstart=()=>{if(rec===r){detecting=true;state();}};r.onspeechend=()=>{if(rec===r){detecting=false;state();}};
 const processed=new Set();
 r.onresult=e=>{
  if(rec!==r)return;let chosen=null,hasFinal=false,interim=[];
  for(let i=e.resultIndex;i<e.results.length;i++){
   const z=e.results[i];if(z.isFinal===false){interim.push(String(z[0]?.transcript||''));continue;}if(processed.has(i))continue;processed.add(i);hasFinal=true;
   const alternatives=Array.from(z).map(a=>({text:String(a.transcript||''),confidence:Number.isFinite(a.confidence)?a.confidence:null}));
   const decision=chosen?{method:'ignored',reason:'same speech batch after command'}:interpret(alternatives);
   const id=onDiagnostic('recognition',{alternatives,chosen:decision.text||null,method:decision.method,correction:decision.from?{from:decision.from,to:decision.to}:null,reason:decision.reason||null,action:decision.decision?.rule?.id||decision.decision?.cmd||null});
   if(!chosen&&decision.decision)chosen={...decision,id,raw:alternatives[0]?.text||''};
  }
  if(hasFinal){detecting=false;state();}if(!chosen&&interim.length){detecting=true;state();onInterim?.(interim.join(' ').trim());}else if(hasFinal)onInterim?.('');
  retry=0;
  // Unrecognized/background speech is silent. Do not abort or restart an otherwise healthy microphone.
  if(!chosen)return;
  pause();Promise.resolve(onText(chosen.text,chosen)).catch(e=>onDiagnostic('execution-error',{message:String(e?.message||e)})).finally(()=>resume());
 };
 r.onnomatch=()=>{if(rec===r)onDiagnostic('no-match');};
 r.onerror=e=>{if(rec!==r)return;onDiagnostic('recognition-error',{error:e.error});if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error)){error='Check microphone permission in your browser.';stop();return;}if(!['no-speech','aborted'].includes(e.error)&&++retry>=4){error='Voice connection lost. Tap to reconnect.';stop();}};
 r.onend=()=>{if(rec!==r)return;clearTimeout(watch);rec=null;active=starting=detecting=false;onInterim?.('');state();resume(retry?900:350);};
 try{r.start();watch=setTimeout(()=>{if(rec!==r||!starting)return;pause();if(++retry>=4){error='Could not connect. Tap to retry.';stop();}else resume(900);},7000);}catch{pause();if(++retry>=4){error='Could not connect. Tap to retry.';stop();}else resume(900);}
 }
 function cancel(){serial++;if(player){player.pause();player=null;}try{synth?.cancel();}catch{}const f=finishSpeech;finishSpeech=null;if(f)f();speaking=false;state();}
 function say(text,speaker='narrator'){cancel();const id=serial;speaking=true;pause();state();return new Promise(resolve=>{let timeout,ended=false,fallback=false;const done=()=>{if(ended)return;ended=true;clearTimeout(timeout);if(id===serial){speaking=false;finishSpeech=null;if(player){player.pause();player=null;}state();resume();}resolve();};finishSpeech=done;timeout=setTimeout(()=>{try{synth?.cancel();}catch{}done();},Math.max(7000,text.length*130+2000));const filename=manifest[speaker+'|'+text];if(filename){player=new Audio(audioBase+filename);player.onended=done;player.onerror=tts;player.play().catch(tts);}else tts();function tts(){if(id!==serial||ended||fallback)return;fallback=true;if(player){player.pause();player=null;}if(!synth){done();return;}try{const u=new SpeechSynthesisUtterance(text);u.lang=speechLanguage;u.rate=speechRate;u.pitch=speakerPitches[speaker]||1;const v=synth.getVoices().find(v=>v.lang===speechLanguage);if(v)u.voice=v;u.onend=done;u.onerror=done;synth.speak(u);}catch{done();}}});}
 function listen(){
 if(!SR)return;
 if(enabled){if(!busy&&!speaking&&!rec){clearTimeout(timer);start();}state();return;}
 enabled=true;error='';retry=0;if(!busy&&!speaking)start();else resume();state();
}
function toggle(){if(enabled)stop();else listen();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();cancel();}});window.addEventListener('pagehide',()=>{stop();cancel();});
 return {say,toggle,listen,stop,cancel,pause,setBusy(v){busy=v;if(v)pause();else resume();state();},state};
}
