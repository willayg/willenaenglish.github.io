/* Existing synthesis functions, extracted verbatim. State remains owned by level. */
(function(global){'use strict';
const preferenceKey='examtrap-sfx';
const musicRoot=global.document?.currentScript?.src?new URL('../',global.document.currentScript.src):null;
const quietMusic='chapter1-quiet-piano';
const reviewMusic='review-falling-leaves-v5';
const gameplayIds=["gameplay-legacy-1","gameplay-legacy-2","gameplay-legacy-3","gameplay-01-sunlit-steps","gameplay-02-turnstile","gameplay-03-roofline","gameplay-04-crosswalk","gameplay-05-bright-corner"];
const musicAssets=Object.freeze({
 ...Object.fromEntries(gameplayIds.map((name,i)=>[name,{path:'lab/voices/gameplay-music/'+["legacy-1","legacy-2","legacy-3","01-sunlit-steps","02-turnstile","03-roofline","04-crosswalk","05-bright-corner"][i]+'.mp3',target:.19}])),
 [reviewMusic]:{path:'lab/voices/falling-leaves-v5.mp3',target:.07}
});
const musicShuffleKey='exam-trap-gameplay-shuffle-v1';
let levelMusic=null;
function gameplayMusic(){
 if(levelMusic)return levelMusic;
 let saved={};try{saved=JSON.parse(global.sessionStorage?.getItem(musicShuffleKey)||'{}')||{}}catch(_){}
 const valid=Array.isArray(saved.remaining)?saved.remaining.filter(id=>gameplayIds.includes(id)&&id!==saved.last):[];
 let bag=[...new Set(valid)];
 if(!bag.length){
  bag=gameplayIds.slice();
  for(let i=bag.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[bag[i],bag[k]]=[bag[k],bag[i]]}
  if(bag.length>1&&bag[0]===saved.last)[bag[0],bag[1]]=[bag[1],bag[0]];
 }
 levelMusic=bag.shift();
 try{global.sessionStorage?.setItem(musicShuffleKey,JSON.stringify({last:levelMusic,remaining:bag}))}catch(_){}
 return levelMusic;
}
const resolveMusic=name=>name===quietMusic?gameplayMusic():name;
function soundEnabled(){try{return localStorage.getItem(preferenceKey)!=='off'}catch(_){return true}}
function setSoundEnabled(on){try{localStorage.setItem(preferenceKey,on?'on':'off')}catch(_){}return !!on}
function create(state){
let motor=null,scoreId=null,lastBeat=-1,recordedScore=null,musicLifecycle=false,wantedMusic=null;
const musicRetry=new Map(),fadingScores=new Set();
const scoreFadeIn=.64,scoreFadeOut=.42;
const recorded=new Map(),recordingLoads=new Map(),playingRecordings=new Set();
async function preloadRecordings(assets={},root){const ctx=state.audio;if(!ctx)return;await Promise.all(Object.entries(assets).map(([id,asset])=>{if(recorded.has(id))return;if(recordingLoads.has(id))return recordingLoads.get(id);const job=fetch(new URL(asset.path,root)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(buffer=>{recorded.set(id,{buffer,target:asset.target||.1})}).catch(e=>{if(musicAssets[id]){musicRetry.set(id,Date.now()+5000);console.warn('Exam Trap music load failed:',id,e.message)}}).finally(()=>recordingLoads.delete(id));recordingLoads.set(id,job);return job}))}
function playRecorded(id,variation=1){const item=recorded.get(id),ctx=state.audio;if(!item||!ctx||ctx.state!=='running'||!state.master)return false;try{const source=ctx.createBufferSource(),gain=ctx.createGain(),nodes=[];source.buffer=item.buffer;gain.gain.value=(global.ExamTrapVoice?.levelGain(item.buffer,item.target,3)||.5)*Math.max(.5,Math.min(1.3,variation));const distant=id.startsWith('escape-distant-');if(distant){const high=ctx.createBiquadFilter(),low=ctx.createBiquadFilter();high.type='highpass';high.frequency.value=110;low.type='lowpass';low.frequency.value=id==='escape-distant-gunfire'?1400:900;low.Q.value=.55;source.connect(high);high.connect(low);low.connect(gain);nodes.push(high,low);for(const [seconds,volume] of (id==='escape-distant-gunfire'?[[.23,.32],[.48,.22],[.79,.14],[1.14,.09],[1.58,.05],[2.1,.025]]:[[.16,.18],[.39,.09],[.75,.04]])){const delay=ctx.createDelay(3),echo=ctx.createGain(),filter=ctx.createBiquadFilter();delay.delayTime.value=seconds;echo.gain.value=volume;filter.type='lowpass';filter.frequency.value=700;low.connect(delay);delay.connect(filter);filter.connect(echo);echo.connect(gain);nodes.push(delay,echo,filter)}}else source.connect(gain);gain.connect(state.master);playingRecordings.add(source);source.onended=()=>{setTimeout(()=>{playingRecordings.delete(source);source.disconnect();gain.disconnect();nodes.forEach(n=>n.disconnect())},distant?2300:0)};source.start();return true}catch(_){return false}}
function stopRecorded(){for(const source of playingRecordings)try{source.stop()}catch(_){}playingRecordings.clear()}
function unlockAudio(){if(!state.soundOn)return;try{if(!state.audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;state.audio=new AC();state.master=state.audio.createGain();state.master.gain.value=.30;const limiter=state.audio.createDynamicsCompressor();limiter.threshold.value=-5;limiter.knee.value=1;limiter.ratio.value=16;limiter.attack.value=.003;limiter.release.value=.12;state.master.connect(limiter);limiter.connect(state.audio.destination);state.noiseBuffer=state.audio.createBuffer(1,Math.floor(state.audio.sampleRate*.5),state.audio.sampleRate);const data=state.noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}if(state.audio.state==='suspended'||state.audio.state==='interrupted')return state.audio.resume().catch(()=>{})}catch(e){state.audio=null;state.master=null}}
function tone(type,start,end,dur,vol=.10,delay=0){if(!state.soundOn||!state.audio||!state.master||state.audio.state!=='running')return;try{const t=state.audio.currentTime+delay,o=state.audio.createOscillator(),a=state.audio.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,start),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(state.master);o.start(t);o.stop(t+dur+.01)}catch(e){}}
function hiss(freq,dur,vol=.10,delay=0){if(!state.soundOn||!state.audio||!state.master||!state.noiseBuffer||state.audio.state!=='running')return;try{const t=state.audio.currentTime+delay,s=state.audio.createBufferSource(),f=state.audio.createBiquadFilter(),a=state.audio.createGain();s.buffer=state.noiseBuffer;s.loop=dur>state.noiseBuffer.duration;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,freq*.35),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(a);a.connect(state.master);s.start(t);s.stop(t+dur+.01)}catch(e){}}
// Short textured samples for the escape: filtered noise, irregular glass
// fragments, organic modulation. No cartoon oscillator chirps.
const escapeSamples=new Map();
function escapeSample(id){
 const ctx=state.audio;
 if(!ctx||ctx.state!=='running'||!state.master)return false;
 const lengths={'escape-glass-rattle':.65,'escape-glass-break':1.25,'escape-alien-growl':1.35,'escape-alien-lunge':.72,'escape-alien-gallop':.54,'escape-alien-hit':.52,'escape-alien-fall':.76};
 if(!lengths[id])return false;
 try{
  let buffer=escapeSamples.get(id);
  if(!buffer){
   const rate=ctx.sampleRate,n=Math.round(rate*lengths[id]);buffer=ctx.createBuffer(1,n,rate);
   const data=buffer.getChannelData(0);
   let seed=982451653,low=0,mid=0,phase=0;
   const glassPieces=Array.from({length:29},(_,k)=>({t:.018+k*.021+Math.sin(k*7.13)*.009,hz:1100+((k*887)%4200),decay:22+(k%7)*8,amp:.018+(k%5)*.008}));
   for(let i=0;i<n;i++){
    const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;low+=.026*(noise-low);mid+=.27*(noise-mid);
    const crisp=noise-mid,body=mid-low;let s=0;
    if(id==='escape-glass-break'){
     s=(.56*crisp+.30*body+.15*low)*Math.exp(-t*22)*Math.min(1,t/.001);
     for(const f of glassPieces){const d=t-f.t;if(d>=0&&d<.3)s+=f.amp*(Math.sin(2*Math.PI*f.hz*d)*.56+crisp*.44)*Math.exp(-d*f.decay)*Math.min(1,d/.0015);}
     s+=.055*crisp*Math.exp(-t*4.9);
    }else if(id==='escape-glass-rattle'){
     for(const d0 of [.025,.14,.29,.42]){const d=t-d0;if(d>=0&&d<.18)s+=(.16*body+.10*crisp+.06*Math.sin(2*Math.PI*680*d))*Math.exp(-d*35)*Math.min(1,d/.003);}
    }else if(id==='escape-alien-gallop'){
     for(const d0 of [0,.12,.25,.40]){const d=t-d0;if(d>=0&&d<.14)s+=(.27*low+.11*body+.045*Math.sin(2*Math.PI*95*d))*Math.exp(-d*34)*Math.min(1,d/.003);}
    }else{
     const dur=lengths[id],u=t/dur,env=Math.min(1,t/.035,(dur-t)/.12);
     const pitch=id==='escape-alien-lunge'?98-38*u:id==='escape-alien-hit'?108-73*u:id==='escape-alien-fall'?71-40*u:53+15*Math.sin(u*Math.PI);
     phase+=2*Math.PI*(pitch+5*Math.sin(2*Math.PI*12*t)+noise*4)/rate;
     const rasp=Math.tanh(2.6*(Math.sin(phase)+.32*Math.sin(phase*2.17)+.20*body));
     const pulse=.52+.48*Math.pow(.5+.5*Math.sin(2*Math.PI*(8+3*u)*t),2);
     s=env*pulse*(.10*rasp+.24*low+.17*body)*(id==='escape-alien-hit'?.65:1);
     if(id==='escape-alien-hit'||id==='escape-alien-fall')s+=Math.min(1,t/.002)*Math.exp(-t*22)*(.25*body+.29*low+.09*Math.sin(2*Math.PI*65*t));
    }
    data[i]=Math.max(-.95,Math.min(.95,s*Math.min(1,(lengths[id]-t)/.035)));
   }
   escapeSamples.set(id,buffer);
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;
  gain.gain.value=id==='escape-glass-break'?1.05:id==='escape-alien-growl'?.60:id==='escape-alien-gallop'?.68:.80;
  source.connect(gain);gain.connect(state.master);playingRecordings.add(source);
  source.onended=()=>{playingRecordings.delete(source);source.disconnect();gain.disconnect()};source.start();return true;
 }catch(_){return false}
}
function sfx(k,variation=1){
 if(!state.soundOn)return;if(playRecorded(k,variation)||escapeSample(k))return;
 if(k.startsWith('escape-distant-soldier-')){playRecorded('escape-distant-soldiers',variation);return}
 if(k==='escape-distant-siren'){tone('sine',390,620,.9,.045);tone('sine',620,390,1.1,.035,.9);return}
 if(k==='escape-distant-gunfire'){const ctx=state.audio;if(!ctx||ctx.state!=='running'||!state.master)return;const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*3.4),rate),data=b.getChannelData(0);let seed=123456789;const crack=new Float32Array(Math.ceil(rate*.17));let low=0;for(let i=0;i<crack.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const t=i/rate,n=seed/2147483648-1;low+=.19*(n-low);crack[i]=(low*.9+n*.24)*Math.exp(-t*37)+Math.sin(2*Math.PI*115*t)*Math.exp(-t*24)*.23;}for(const start of [0,.26,.62])for(const [delay,gain] of [[0,1],[.21,.38],[.43,.26],[.72,.17],[1.05,.11],[1.43,.07],[1.95,.035]]){const at=Math.round((start+delay)*rate);for(let i=0;i<crack.length&&at+i<data.length;i++)data[at+i]+=crack[i]*gain;}const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=b;filter.type='lowpass';filter.frequency.value=1800;gain.gain.value=1.8;source.connect(filter);filter.connect(gain);gain.connect(state.master);playingRecordings.add(source);source.onended=()=>{playingRecordings.delete(source);source.disconnect();filter.disconnect();gain.disconnect()};source.start();return}
 switch(k){
 case 'tap':tone('sine',880,1320,.09,.11);tone('triangle',1320,1320,.10,.08,.09);break;
 case 'scan':tone('square',1050,1450,.065,.045);break;
 case 'bite':hiss(1750,.10,.10);hiss(950,.08,.07,.14);break;
 case 'sip':hiss(3300,.18,.075);tone('sine',270,410,.10,.045,.06);break;
 case 'door':hiss(1550,.43,.075);tone('triangle',130,70,.34,.045);break;
 case 'chime':tone('sine',659,659,.17,.11);tone('sine',784,784,.22,.095,.19);break;
 case 'brake':hiss(3900,.48,.11);tone('triangle',190,42,.48,.08);break;
 case 'depart':tone('triangle',72,220,.45,.08);hiss(850,.48,.08);break;
 case 'seat':hiss(700,.12,.05);break;
 case 'exam-groan':hiss(650,.35,.045);tone('triangle',210,130,.4,.025);break;
 case 'exam-morning-birds':tone('sine',2100,2700,.12,.012);tone('sine',2450,1800,.1,.012,.3);break;
 case 'exam-jet':hiss(1600,2.3,.22);hiss(3300,1.3,.15,.3);tone('sawtooth',270,64,2.4,.072);break;
 case 'exam-bomb-drop':tone('sine',1650,390,.85,.075);hiss(2000,.8,.07);break;
 case 'exam-heavy-blast':hiss(1700,.26,.24);hiss(430,2.2,.32);tone('triangle',92,25,1.8,.30);tone('sine',58,25,2.0,.20);hiss(3700,.7,.12,.12);break;
 case 'exam-combat':for(let i=0;i<3;i++){hiss(1800,.065,.09,i*.16);tone('triangle',90,45,.1,.06,i*.16)}break;
 case 'exam-tank':hiss(390,1.8,.14);tone('triangle',55,42,1.8,.12);break;
 case 'exam-phone':tone('triangle',1250,800,.045,.04);break;
 case 'exam-power-cut':tone('triangle',95,25,.4,.12);hiss(1800,.18,.12);break;
 case 'exam-dark':hiss(280,.9,.038);tone('sine',65,42,.8,.023);break;
 case 'exam-thunder':hiss(450,1.8,.12);tone('triangle',74,29,1.4,.095);hiss(950,.45,.07,.16);break;
 case 'exam-birds':for(let i=0;i<4;i++)tone('sine',1650+i*110,2350-i*140,.10,.022,i*.14);break;
 case 'exam-ufo':tone('sine',120,56,1.5,.065);tone('triangle',245,126,1.1,.025,.18);hiss(530,.85,.045);break;
 case 'exam-rotor':for(let i=0;i<12;i++){hiss(380,.09,.036,i*.13);tone('triangle',68,48,.075,.027,i*.13)}break;
 case 'exam-ominous':tone('triangle',48,36,1.8,.055);hiss(280,1.4,.045);break;
 case 'exam-roar':tone('sawtooth',88,36,1.65,.045);tone('triangle',46,28,1.7,.075);hiss(350,1.3,.095);break;
 case 'exam-electric':hiss(3100,.12,.046);tone('square',112,68,.12,.028);hiss(2300,.18,.035,.35);break;
 case 'exam-poweroff':tone('triangle',150,35,.35,.055);hiss(1200,.13,.045);break;
 case 'exam-clock':tone('triangle',720,500,.025,.018);break;
 case 'exam-bell':for(let i=0;i<3;i++){tone('sine',880,880,.44,.065,i*.45);tone('sine',1320,1320,.31,.024,i*.45)}break;
 case 'school-piano-practice':for(const [i,hz] of [261.63,329.63,392,523.25].entries()){tone('sine',hz,hz,.31,.055,i*.17);tone('triangle',hz*2,hz*2,.14,.019,i*.17)}break;
 case 'exam-pencil':hiss(1900,.12,.023);break;
 case 'exam-siren':tone('sine',520,820,1,.10);tone('sine',820,520,1,.10,1);break;
 case 'exam-distant-siren':tone('sine',400,620,1.15,.026);tone('sine',620,400,1.15,.026,1.15);break;
 case 'exam-impact':sfx('heavy-land');hiss(380,1.1,.12);tone('triangle',85,32,.8,.10);break;
 case 'page':hiss(2400,.16,.035);break;
 case 'cloth':hiss(900,.12,.055);break;
 case 'stop-bell':tone('sine',784,784,.13,.1);tone('sine',1047,1047,.18,.08,.13);break;
 case 'wind-gust':hiss(2500,.33,.09);break;
 case 'cable':hiss(1100,.38,.085);tone('triangle',230,160,.26,.06);break;
 case 'rattle':hiss(2600,.22,.10);tone('triangle',110,60,.14,.05);break;
 case 'heavy-land':hiss(900,.32,.20);tone('triangle',125,34,.35,.16);hiss(2600,.15,.06,.20);break;
 case 'throw':hiss(2100,.22,.11);tone('triangle',390,170,.14,.035);break;
 case 'splash':hiss(3100,.46,.19);hiss(950,.72,.13,.13);tone('triangle',115,45,.35,.085);break;
 case 'card-confirm':tone('sine',1040,1040,.065,.16);tone('sine',1560,1560,.085,.15,.065);break;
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
// Input feedback unlocks the existing context directly from the answer gesture.
function feedback(name){
 if(!state.soundOn||!['select','correct','wrong'].includes(name))return Promise.resolve(false);
 const play=()=>{if(!state.soundOn||state.audio?.state!=='running'||!state.master||global.document?.hidden)return false;sfx(name);return true};
 const pending=unlockAudio();
 if(state.audio?.state==='running')return Promise.resolve(play());
 return Promise.resolve(pending).then(play,()=>false);
}
function stopMotor(){if(!motor)return;const v=motor;motor=null;try{const t=v.ctx.currentTime;v.gain.gain.setTargetAtTime(.0001,t,.07);v.osc.stop(t+.3);v.noise.stop(t+.3)}catch(_){}}
function motorLevel(level){
 const a=state.audio;if(!state.soundOn||!a||a.state!=='running'||!state.noiseBuffer||level<=0){stopMotor();return}
 try{
  if(motor&&motor.ctx!==a)stopMotor();
  if(!motor){const osc=a.createOscillator(),noise=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain(),ng=a.createGain();osc.type='triangle';osc.frequency.value=78;noise.buffer=state.noiseBuffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=600;ng.gain.value=.35;g.gain.value=.0001;osc.connect(g);noise.connect(filter);filter.connect(ng);ng.connect(g);g.connect(state.master);osc.start();noise.start();noise.onended=()=>{try{osc.disconnect();noise.disconnect();filter.disconnect();ng.disconnect();g.disconnect()}catch(_){}};motor={ctx:a,osc,noise,gain:g,filter}}
  const t=a.currentTime;motor.osc.frequency.setTargetAtTime(55+level*65,t,.13);motor.filter.frequency.setTargetAtTime(280+level*900,t,.15);motor.gain.gain.setTargetAtTime(level*.17,t,.13)
 }catch(_){}
}
// One current loop; the previous loop may overlap briefly to fade out.
function disconnectScore(cue){fadingScores.delete(cue);try{cue.source.disconnect();cue.gain.disconnect()}catch(_){}}
function holdScoreGain(gain,at){
 if(typeof gain.cancelAndHoldAtTime==='function'){try{gain.cancelAndHoldAtTime(at);return}catch(_){}}
 const value=gain.value;gain.cancelScheduledValues(at);gain.setValueAtTime(value,at);
}
function retireScore(cue,immediate=false){
 const ctx=cue.ctx;
 if(immediate||ctx.state!=='running'){try{cue.source.stop()}catch(_){}disconnectScore(cue);return}
 const now=ctx.currentTime,volume=cue.gain.gain;
 fadingScores.add(cue);
 try{holdScoreGain(volume,now);volume.linearRampToValueAtTime(0,now+scoreFadeOut);cue.source.stop(now+scoreFadeOut+.015)}
 catch(_){try{cue.source.stop()}catch(_){}disconnectScore(cue)}
}
function stopScore(immediate=false){
 if(recordedScore){const old=recordedScore;recordedScore=null;retireScore(old,immediate)}
 if(immediate)for(const old of fadingScores)retireScore(old,true);
 scoreId=null;lastBeat=-1;
}
function preloadMusic(name=quietMusic){
 if(!musicRoot)return Promise.resolve();
 if(!musicLifecycle){musicLifecycle=true;
 const recover=()=>{if(!wantedMusic||!state.soundOn||global.document?.hidden)return;unlockAudio();preloadMusic(wantedMusic)};
 global.document?.addEventListener('pointerdown',recover,true);global.document?.addEventListener('keydown',recover,true);
 global.document?.addEventListener('visibilitychange',()=>{if(global.document.hidden)stopScore(true)});global.addEventListener?.('pagehide',()=>{stopScore(true);global.document?.removeEventListener('pointerdown',recover,true);global.document?.removeEventListener('keydown',recover,true)})}
 name=resolveMusic(name);
 const asset=musicAssets[name];return asset&&Date.now()>=(musicRetry.get(name)||0)?preloadRecordings({[name]:asset},musicRoot):Promise.resolve();
}
function score(name,seconds,volume=1){
 if(!name||!state.soundOn||global.document?.hidden){wantedMusic=null;stopScore(!state.soundOn||global.document?.hidden===true);return}
 name=resolveMusic(name);
 wantedMusic=musicAssets[name]?name:null;
 if(name==='school12-action-score'||musicAssets[name]){
  const ctx=state.audio,item=recorded.get(name);
  if(musicAssets[name]){if(!musicLifecycle||(!item&&!recordingLoads.has(name)))preloadMusic(name)}
  if(!ctx||ctx.state!=='running'||!state.master)return;
  if(!item){if(name==='school12-action-score')score('action-bridge',seconds,volume*.85);return}
  if(recordedScore&&(recordedScore.name!==name||recordedScore.ctx!==ctx))stopScore();
  const now=ctx.currentTime,vol=Math.min(1,Math.max(0,volume));
  if(!recordedScore){
   const source=ctx.createBufferSource(),gain=ctx.createGain(),normal=global.ExamTrapVoice?.levelGain(item.buffer,item.target,3)||.4;
   const cue={ctx,name,source,gain,normal,lastGain:normal*vol,fadeUntil:now+scoreFadeIn};
   source.buffer=item.buffer;source.loop=true;source.connect(gain);gain.connect(state.master);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(cue.lastGain,cue.fadeUntil);
   source.onended=()=>{if(recordedScore===cue)recordedScore=null;disconnectScore(cue)};
   source.start();recordedScore=cue;
  }else{
   const cue=recordedScore,desired=cue.normal*vol;
   if(cue.lastGain!==desired){
    cue.lastGain=desired;holdScoreGain(cue.gain.gain,now);
    if(now<cue.fadeUntil)cue.gain.gain.linearRampToValueAtTime(desired,cue.fadeUntil);
    else cue.gain.gain.setTargetAtTime(desired,now,.15);
   }
  }
  return;
 }
 if(recordedScore)stopScore();
 if(!name||!state.soundOn){scoreId=null;lastBeat=-1;return}
 const songs={'action-bridge':{bpm:132,notes:[55,55,58,55,62,60,58,53,55,55,58,62,60,58,53,55]},'exam-proud':{bpm:98,notes:[60,64,67,72,67,64,62,65,69,74,69,65,67,64,62,55]},'exam-tension':{bpm:112,notes:[43,43,46,43,42,42,48,46,43,43,46,43,41,41,42,46]},'exam-blackout':{bpm:76,notes:[36,36,36,39,36,36,34,34,36,36,39,37,36,36,34,31]}};
 const song=songs[name];if(!song)return;const beat=Math.floor(seconds*song.bpm/60*2);if(scoreId!==name){scoreId=name;lastBeat=beat-1}if(beat===lastBeat)return;lastBeat=beat;if(volume<=.001)return;const n=song.notes[((beat%song.notes.length)+song.notes.length)%song.notes.length],hz=440*2**((n-69)/12),m=Math.min(1,Math.max(0,volume));if(name==='exam-proud'){tone('triangle',hz,hz,.19,.065*m);if(beat%4===0)tone('sine',hz/2,hz/2,.24,.045*m);return}if(name==='exam-blackout'){if(beat%4===0)tone('sine',hz,hz*.998,.95,.065*m);if(beat%2===0)tone('triangle',hz*4,hz*4,.08,.025*m);return}tone('triangle',hz/2,hz/2,.13,.042*m);if(beat%2===0)tone('triangle',hz*2,hz*2,.10,.024*m);if(beat%4===0){tone('sine',80,42,.10,.06*m);hiss(1200,.045,.025*m)}else if(beat%4===2)hiss(2900,.045,.024*m)
}
return {unlockAudio,tone,hiss,sfx,feedback,motorLevel,stopMotor,score,preloadMusic,stopScore,preloadRecordings,stopRecorded};}global.ExamTrapAudio=Object.freeze({create,soundEnabled,setSoundEnabled});})(window);