/* Existing synthesis functions, extracted verbatim. State remains owned by level. */
(function(global){'use strict';function create(state){
function unlockAudio(){if(!state.soundOn)return;try{if(!state.audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;state.audio=new AC();state.master=state.audio.createGain();state.master.gain.value=.30;const limiter=state.audio.createDynamicsCompressor();limiter.threshold.value=-5;limiter.knee.value=1;limiter.ratio.value=16;limiter.attack.value=.003;limiter.release.value=.12;state.master.connect(limiter);limiter.connect(state.audio.destination);state.noiseBuffer=state.audio.createBuffer(1,Math.floor(state.audio.sampleRate*.5),state.audio.sampleRate);const data=state.noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}if(state.audio.state==='suspended')state.audio.resume().catch(()=>{})}catch(e){state.audio=null;state.master=null}}
function tone(type,start,end,dur,vol=.10,delay=0){if(!state.soundOn||!state.audio||!state.master||state.audio.state!=='running')return;try{const t=state.audio.currentTime+delay,o=state.audio.createOscillator(),a=state.audio.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,start),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(state.master);o.start(t);o.stop(t+dur+.01)}catch(e){}}
function hiss(freq,dur,vol=.10,delay=0){if(!state.soundOn||!state.audio||!state.master||!state.noiseBuffer||state.audio.state!=='running')return;try{const t=state.audio.currentTime+delay,s=state.audio.createBufferSource(),f=state.audio.createBiquadFilter(),a=state.audio.createGain();s.buffer=state.noiseBuffer;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,freq*.35),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(a);a.connect(state.master);s.start(t);s.stop(t+dur+.01)}catch(e){}}
function sfx(k){
 if(!state.soundOn)return;
 switch(k){
 case 'select':tone('square',420,680,.065,.055);break;
 case 'correct':tone('square',523,523,.085,.075);tone('triangle',784,1047,.13,.10,.075);break;
 case 'wrong':tone('square',180,105,.16,.08);tone('triangle',110,75,.12,.075,.09);break;
 case 'foot':hiss(680,.048,.055);tone('triangle',110,65,.045,.035);break;
 case 'jump':tone('square',190,610,.17,.065);break;
 case 'slide':hiss(2300,.24,.12);tone('triangle',150,65,.23,.05);break;
 case 'rail':hiss(4400,.22,.08);tone('square',330,220,.19,.035);break;
 case 'land':hiss(800,.095,.085);tone('triangle',145,55,.09,.09);break;
 case 'hit':hiss(1800,.12,.18);tone('square',160,58,.14,.12);break;
 case 'trip':tone('square',320,95,.18,.07);hiss(1100,.10,.12,.11);tone('triangle',165,58,.13,.11,.10);break;
 case 'grab':hiss(2600,.07,.07);tone('triangle',740,330,.14,.09);break;
 case 'end':tone('triangle',392,392,.18,.08);tone('triangle',523,523,.19,.08,.16);tone('triangle',659,659,.19,.08,.32);tone('triangle',784,784,.42,.085,.48);break;
 }
}
return {unlockAudio,tone,hiss,sfx};}global.ExamTrapAudio=Object.freeze({create});})(window);