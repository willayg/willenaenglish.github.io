import {isPlaybackEcho} from './playback-echo.js?v=1';
// Browser-only speech recognition and pluggable prerecorded dialogue.
export function createVoice({onText,interpret,onDiagnostic=()=>null,onInterim=null,onState,manifest={},audioBase='',recognitionLanguage='en-US',speechLanguage='en-GB',speakerPitches={narrator:.88},speechRate=.90,bargeIn=null,utteranceDelay=0,protectRecordedAudio=false}) {
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition,synth=window.speechSynthesis;
 let enabled=false,rec=null,starting=false,active=false,speaking=false,busy=false,retry=0,timer=0,watch=0,serial=0,player=null,finishSpeech=null,detecting=false,error='',narration='',echoUntil=0,recordedPlaying=false;
 let fragments=[],phraseTimer=0,phraseInterim='',lastActivity=0;
 function clearPhrase(){clearTimeout(phraseTimer);phraseTimer=0;fragments=[];phraseInterim='';lastActivity=0;}
 // Some recognizers label successive cumulative hypotheses as final, even at new result indices.
 // Merge those as revisions, while preserving genuine separate chunks and alternatives.
 const words=t=>String(t||'').trim().split(/\s+/).filter(Boolean);
 const wordKey=t=>t.toLowerCase().replace(/[’]/g,"'").replace(/[^a-z0-9']/g,'');
 function mergeText(a,b){
  if(!a)return b||'';if(!b)return a;
  const x=words(a),y=words(b),X=x.map(wordKey),Y=y.map(wordKey);
  const prefix=(p,q)=>p.length<=q.length&&p.every((w,i)=>w===q[i]);
  if(prefix(X,Y))return b;
  if(prefix(Y,X))return a;
  // A recognizer may resend the last few words before extending the utterance.
  for(let n=Math.min(x.length,y.length);n>0;n--)if(X.slice(-n).every((w,i)=>w===Y[i]))return [...x,...y.slice(n)].join(' ');
  return a+' '+b;
 }
 function joinParts(parts,altIndex=-1,alt=0){return parts.reduce((t,p,i)=>mergeText(t,(i===altIndex?p[alt]:p[0])?.text),'').trim();}
 function phraseText(){return joinParts(fragments);}
 function finishPhrase(){
  clearTimeout(phraseTimer);phraseTimer=0;
  if(!enabled||!canListen()||document.hidden){clearPhrase();return;}
  if(!fragments.length){detecting=false;onInterim?.('');state();return;}
  // Preserve the top alternative for each segment; allow a few complete alternate readings.
  const parts=fragments,primary=phraseText(),during=speaking,alternatives=[{text:primary,confidence:null}];
  for(let i=0;i<parts.length&&alternatives.length<5;i++)for(let j=1;j<parts[i].length&&alternatives.length<5;j++){
   const text=joinParts(parts,i,j);
   if(!alternatives.some(a=>a.text===text))alternatives.push({text,confidence:null});
  }
  clearPhrase();detecting=false;
  const decision=during?(bargeIn?.canInterrupt?.()?bargeIn.interpret(alternatives):{method:'ignored',reason:'narration locked'}):interpret(alternatives);
  const id=onDiagnostic('recognition',{alternatives,chosen:decision.text||null,method:decision.method,correction:decision.from?{from:decision.from,to:decision.to}:null,reason:decision.reason||null,action:decision.decision?.rule?.id||decision.decision?.cmd||null,segments:parts.length,buffered:true});
  onInterim?.('');state();retry=0;
  if(!decision.decision)return;
  const chosen={...decision,id,raw:primary,interrupted:during};
  if(during){if(!bargeIn?.onInterrupt?.(chosen))return;pause();interrupt();return;}
  pause();Promise.resolve(onText(chosen.text,chosen)).catch(e=>onDiagnostic('execution-error',{message:String(e?.message||e)})).finally(()=>resume());
 }
 function schedulePhrase(delay=utteranceDelay){
  clearTimeout(phraseTimer);phraseTimer=0;if(!fragments.length)return;
  phraseTimer=setTimeout(finishPhrase,delay);
 }
 function bufferedResult(e,processed){
  let interim=[],received=false,finalSeen=false;
  for(let i=e.resultIndex;i<e.results.length;i++){
   const z=e.results[i];if(z.isFinal===false){interim.push(String(z[0]?.transcript||''));continue;}
   if(processed.has(i))continue;processed.add(i);finalSeen=true;
   const alternatives=Array.from(z).map(a=>({text:String(a.transcript||'').trim(),confidence:Number.isFinite(a.confidence)?a.confidence:null})).filter(a=>a.text);
   if(!alternatives.length)continue;
   const during=speaking,echoWindow=during||Date.now()<echoUntil;
   const filtered=echoWindow&&bargeIn?alternatives.filter(a=>{const courtesy=/^(?:thanks(?: a lot)?|thank you(?: very much)?|thankyou|yes|no|okay|ok)[.!?\s]*$/i.test(a.text);return (!during&&courtesy)||!isPlaybackEcho(a.text,narration);}):alternatives;
   if(!filtered.length){onDiagnostic('recognition-fragment',{alternatives,reason:'playback echo'});continue;}
   if(during&&!bargeIn?.canInterrupt?.())continue;
   const current=phraseText(),next=filtered[0].text;
   const merged=mergeText(current,next);
   if(current&&wordKey(merged)===wordKey(next)){
    fragments=[filtered];
   }else if(!current||wordKey(merged)!==wordKey(current)){
    fragments.push(filtered);
   }
   received=true;
   onDiagnostic('recognition-fragment',{alternatives:filtered});
  }
  const nextInterim=interim.join(' ').trim(),changed=nextInterim!==phraseInterim;
  phraseInterim=nextInterim;
  if(received||(changed&&nextInterim)){lastActivity=Date.now();schedulePhrase(nextInterim?Math.max(utteranceDelay,1800):utteranceDelay);}
  else if(finalSeen&&fragments.length&&!phraseTimer)schedulePhrase();
  detecting=!!(fragments.length||nextInterim);state();
  if(!speaking)onInterim?.(mergeText(phraseText(),nextInterim));
  retry=0;
 }
 function state(){onState({enabled,active,starting,speaking,busy,detecting,error,supported:!!SR});}
 function pause(){clearPhrase();clearTimeout(timer);clearTimeout(watch);const r=rec;rec=null;active=false;starting=false;detecting=false;if(r)try{r.abort();}catch{}onInterim?.('');state();}
 function canListen(){return !busy&&!speaking||speaking&&!(protectRecordedAudio&&recordedPlaying)&&!!bargeIn?.canInterrupt?.();}
 function resume(ms=350){clearTimeout(timer);if(enabled&&!rec&&canListen()&&!document.hidden)timer=setTimeout(start,ms);}
 function stop(){enabled=false;pause();}
 function start(){if(!SR||!enabled||rec||!canListen()||document.hidden)return;let r;try{r=new SR();}catch{stop();return;}rec=r;starting=true;state();r.lang=recognitionLanguage;r.continuous=true;r.interimResults=typeof onInterim==='function';r.maxAlternatives=5;
 r.onstart=()=>{if(rec!==r)return;clearTimeout(watch);active=true;starting=false;detecting=!!(utteranceDelay&&fragments.length);error='';if(protectRecordedAudio)onDiagnostic('mic-connected');state();};
 r.onspeechstart=()=>{if(rec===r){detecting=true;if(utteranceDelay&&fragments.length)schedulePhrase(Math.max(utteranceDelay,1800));state();}};r.onspeechend=()=>{if(rec===r){detecting=!!(utteranceDelay&&fragments.length);if(utteranceDelay&&fragments.length)schedulePhrase(utteranceDelay);state();}};
 const processed=new Set();
 r.onresult=e=>{
  if(rec!==r)return;if(utteranceDelay>0){bufferedResult(e,processed);return;}let chosen=null,hasFinal=false,interim=[];
  for(let i=e.resultIndex;i<e.results.length;i++){
   const z=e.results[i];if(z.isFinal===false){interim.push(String(z[0]?.transcript||''));continue;}if(processed.has(i))continue;processed.add(i);hasFinal=true;
   const alternatives=Array.from(z).map(a=>({text:String(a.transcript||''),confidence:Number.isFinite(a.confidence)?a.confidence:null}));
   const during=speaking,echoWindow=during||Date.now()<echoUntil;const filtered=echoWindow&&bargeIn?alternatives.filter(a=>{const courtesy=/^(?:thanks(?: a lot)?|thank you(?: very much)?|thankyou|yes|no|okay|ok)[.!?\s]*$/i.test(a.text.trim());return (!during&&courtesy)||!isPlaybackEcho(a.text,narration);}):alternatives;
   const decision=chosen?{method:'ignored',reason:'same speech batch after command'}:!filtered.length?{method:'ignored',reason:'playback echo'}:during?(bargeIn?.canInterrupt?.()?bargeIn.interpret(filtered):{method:'ignored',reason:'narration locked'}):interpret(filtered);
   const id=onDiagnostic('recognition',{alternatives,chosen:decision.text||null,method:decision.method,correction:decision.from?{from:decision.from,to:decision.to}:null,reason:decision.reason||null,action:decision.decision?.rule?.id||decision.decision?.cmd||null});
   if(!chosen&&decision.decision)chosen={...decision,id,raw:alternatives[0]?.text||'',interrupted:during};
  }
  if(hasFinal){detecting=false;state();}if(!chosen&&interim.length){detecting=true;state();if(!speaking)onInterim?.(interim.join(' ').trim());}else if(hasFinal)onInterim?.('');
  retry=0;
  // Unrecognized/background speech is silent. Do not abort or restart an otherwise healthy microphone.
  if(!chosen)return;
  if(chosen.interrupted){if(!bargeIn?.onInterrupt?.(chosen))return;pause();interrupt();return;}
  pause();Promise.resolve(onText(chosen.text,chosen)).catch(e=>onDiagnostic('execution-error',{message:String(e?.message||e)})).finally(()=>resume());
 };
 r.onnomatch=()=>{if(rec===r)onDiagnostic('no-match');};
 r.onerror=e=>{if(rec!==r)return;onDiagnostic('recognition-error',{error:e.error});if(['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(e.error)){error='Check microphone permission in your browser.';stop();return;}if(!['no-speech','aborted'].includes(e.error)&&++retry>=4){error='Voice connection lost. Tap to reconnect.';stop();}};
 r.onend=()=>{if(rec!==r)return;clearTimeout(watch);if(protectRecordedAudio)onDiagnostic('mic-disconnected',{retry});rec=null;active=starting=false;detecting=!!(utteranceDelay&&fragments.length);if(!detecting)onInterim?.('');else if(!phraseTimer)schedulePhrase();state();resume(retry?900:protectRecordedAudio?100:350);};
 try{r.start();watch=setTimeout(()=>{if(rec!==r||!starting)return;pause();if(++retry>=4){error='Could not connect. Tap to retry.';stop();}else resume(900);},7000);}catch{pause();if(++retry>=4){error='Could not connect. Tap to retry.';stop();}else resume(900);}
 }
 function cancel(){if(speaking)echoUntil=Date.now()+1000;serial++;recordedPlaying=false;if(player){player.pause();player=null;}try{synth?.cancel();}catch{}const f=finishSpeech;finishSpeech=null;if(f)f();speaking=false;state();}
 function interrupt(){if(!speaking)return false;cancel();resume();return true;}
 function say(text,speaker='narrator'){
  cancel();const id=serial,filename=manifest[speaker+'|'+text];narration=text;speaking=true;recordedPlaying=!!filename;pause();state();if(bargeIn)resume(120);
  return new Promise(resolve=>{
   let timeout,ended=false,fallback=false,started=false,stalled=false,clip=null;
   const current=()=>id===serial&&!ended;
   const diagnostic=(type,data={})=>{if(protectRecordedAudio)onDiagnostic(type,{speaker,...data})};
   const done=reason=>{
    if(ended)return;ended=true;clearTimeout(timeout);
    if(id===serial){
     diagnostic('audio-finished',{reason,recorded:!!clip,playedSeconds:clip?.currentTime??null,duration:clip&&Number.isFinite(clip.duration)?clip.duration:null});
     speaking=false;recordedPlaying=false;echoUntil=Date.now()+1000;finishSpeech=null;
     if(player){player.pause();player=null;}state();resume();
    }
    resolve();
   };
   finishSpeech=()=>done('cancelled');
   // For a prerecorded clip, the browser's ended event is authoritative. A
   // generous watchdog is renewed by actual playback progress, not text length.
   const guard=(ms,callback)=>{clearTimeout(timeout);timeout=setTimeout(()=>{if(current())callback()},ms)};
   const audioGuard=()=>guard(20000,()=>{diagnostic('audio-timeout',{playedSeconds:clip?.currentTime??0,started});tts()});
   const ttsGuard=()=>guard(Math.max(12000,text.length*230+5000),()=>{try{synth?.cancel();}catch{}done('tts-timeout')});
   if(filename){
    try{
     clip=new Audio(audioBase+filename);player=clip;
     clip.onended=()=>{if(current()&&!fallback)done('ended')};clip.onerror=()=>{if(current()){diagnostic('audio-error',{code:clip.error?.code??null});tts()}};
     if(protectRecordedAudio){
      clip.onplaying=()=>{if(!current()||fallback)return;if(!started)diagnostic('audio-playing',{duration:Number.isFinite(clip.duration)?clip.duration:null});else if(stalled)diagnostic('audio-resumed');started=true;stalled=false;audioGuard()};
      clip.ontimeupdate=()=>{if(current()&&!fallback)audioGuard()};
      clip.onwaiting=()=>{if(current()&&!fallback&&!stalled){stalled=true;diagnostic('audio-buffering',{playedSeconds:clip.currentTime??0})}};
      audioGuard();
     }else guard(Math.max(7000,text.length*130+2000),()=>done('legacy-timeout'));
     Promise.resolve(clip.play()).catch(()=>{if(current()){diagnostic('audio-play-rejected');tts()}});
    }catch{tts()}
   }else tts();
   function tts(){
    if(!current()||fallback)return;fallback=true;
    if(player){player.pause();player=null;}
    // Maintain exclusive playback through a recorded-line fallback as well.
    if(!synth){done('no-tts');return;}
    diagnostic('audio-tts-fallback',{missingRecording:!filename});
    if(protectRecordedAudio)ttsGuard();else guard(Math.max(7000,text.length*130+2000),()=>{try{synth?.cancel();}catch{}done('legacy-timeout')});
    try{
     const u=new SpeechSynthesisUtterance(text);u.lang=speechLanguage;u.rate=speechRate;u.pitch=speakerPitches[speaker]||1;
     const v=synth.getVoices().find(v=>v.lang===speechLanguage);if(v)u.voice=v;
     u.onend=()=>done('tts-ended');u.onerror=()=>done('tts-error');synth.speak(u);
    }catch{done('tts-error')}
   }
  });
 }
 function listen(){
 if(!SR)return;
 if(enabled){if(canListen()&&!rec){clearTimeout(timer);start();}state();return;}
 enabled=true;error='';retry=0;if(canListen())start();else resume();state();
}
function toggle(){if(enabled)stop();else listen();}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();cancel();}});window.addEventListener('pagehide',()=>{stop();cancel();});
 return {say,toggle,listen,stop,cancel,pause,interrupt,setBusy(v){busy=v;if(v)pause();else resume();state();},state};
}
