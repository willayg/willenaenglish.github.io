// Subway sound controller; original arcade cues adapted from villa.
window.createSubwaySFX=function(){
let audio=null,master=null,noiseBuffer=null,soundOn=true,train=null;
try{soundOn=localStorage.getItem('examtrap-sfx')!=='off'}catch(e){}
function unlockAudio(){if(!soundOn)return;try{if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();master=audio.createGain();master.gain.value=.30;master.connect(audio.destination);noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*2),audio.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}if(audio.state==='suspended')audio.resume().catch(()=>{})}catch(e){audio=null;master=null}}
function tone(type,start,end,dur,vol=.10,delay=0){if(!soundOn||!audio||!master||audio.state!=='running')return;try{const t=audio.currentTime+delay,o=audio.createOscillator(),a=audio.createGain();o.type=type;o.frequency.setValueAtTime(Math.max(20,start),t);o.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(a);a.connect(master);o.start(t);o.stop(t+dur+.01)}catch(e){}}
function hiss(freq,dur,vol=.10,delay=0){if(!soundOn||!audio||!master||!noiseBuffer||audio.state!=='running')return;try{const t=audio.currentTime+delay,s=audio.createBufferSource(),f=audio.createBiquadFilter(),a=audio.createGain();s.buffer=noiseBuffer;f.type='lowpass';f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(80,freq*.35),t+dur);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(vol,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(a);a.connect(master);s.start(t);s.stop(t+dur+.01)}catch(e){}}

function sfx(k){
 if(!soundOn)return;
 switch(k){
 case 'tap':tone('sine',880,1320,.09,.11);tone('triangle',1320,1320,.10,.08,.09);break;
 case 'scan':tone('square',1050,1450,.065,.045);break;
 case 'bite':hiss(1750,.10,.10);hiss(950,.08,.07,.14);break;
 case 'sip':hiss(3300,.18,.075);tone('sine',270,410,.10,.045,.06);break;
 case 'door':hiss(1550,.43,.075);tone('triangle',130,70,.34,.045);break;
 case 'chime':tone('sine',659,659,.17,.11);tone('sine',784,784,.22,.095,.19);break;
 case 'brake':hiss(3900,.48,.11);tone('triangle',190,42,.48,.08);break;
 case 'depart':tone('triangle',72,220,.45,.08);hiss(850,.48,.08);break;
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

function stopTrain(){
 if(!train)return;const v=train;train=null;try{const t=audio.currentTime;v.gain.gain.setTargetAtTime(.0001,t,.07);v.osc.stop(t+.3);v.noise.stop(t+.3)}catch(e){}
}
function trainLevel(level){
 if(!soundOn||!audio||audio.state!=='running'||!noiseBuffer||level<=0){stopTrain();return}
 try{
  if(!train){const osc=audio.createOscillator(),noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain(),ng=audio.createGain();osc.type='triangle';osc.frequency.value=78;noise.buffer=noiseBuffer;noise.loop=true;filter.type='lowpass';filter.frequency.value=600;ng.gain.value=.35;g.gain.value=.0001;osc.connect(g);noise.connect(filter);filter.connect(ng);ng.connect(g);g.connect(master);osc.start();noise.start();train={osc,noise,gain:g,filter}}
  const t=audio.currentTime;train.osc.frequency.setTargetAtTime(55+level*65,t,.13);train.filter.frequency.setTargetAtTime(280+level*900,t,.15);train.gain.gain.setTargetAtTime(level*.17,t,.13)
 }catch(e){}
}
// MP3 dialogue is independent of the animation loop. Each clip can start only once per playthrough.
const voiceKeys=['attendant','businessman','grandma','cleaner','clerk','commuter','cleaner_warning'];
const voiceBuffers=new Map(),voiceLoads=new Map(),spoken=new Set();
let voiceActive=null,priorityVoice=null,voiceRun=0;
function loadVoice(key){
 if(!audio||!voiceKeys.includes(key)||voiceLoads.has(key))return;
 const task=fetch(new URL('./voices/'+(key==='cleaner_warning'?'cleaner_warning_panicked':key+'_v4')+'.mp3',location.href)).then(r=>{if(!r.ok)throw Error('MP3 '+r.status);return r.arrayBuffer()}).then(bytes=>audio.decodeAudioData(bytes)).then(buf=>{voiceBuffers.set(key,buf);if(priorityVoice===key)say(key)}).catch(()=>{});
 voiceLoads.set(key,task);
}
// Separate continuous background beds; spoken MP3s remain strictly one-shot.
const ambientKeys=['concourse','platform','carriage'],ambientBuffers=new Map(),ambientLoads=new Map();
let ambience=null,desiredAmbience=null;
const ambientVolume=key=>key==='carriage'?.32:.26;
function loadAmbience(key){
 if(!audio||!ambientKeys.includes(key)||ambientLoads.has(key))return;
 const task=fetch(new URL('./ambience/'+key+'.mp3',location.href)).then(r=>{if(!r.ok)throw Error('Ambience '+r.status);return r.arrayBuffer()}).then(bytes=>audio.decodeAudioData(bytes)).then(buf=>{ambientBuffers.set(key,buf);if(desiredAmbience===key)setAmbience(key)}).catch(()=>{ambientLoads.delete(key)});
 ambientLoads.set(key,task)
}
function fadeOutAmbience(){
 if(!ambience)return;const old=ambience;ambience=null;
 try{const t=audio.currentTime;old.gain.gain.setTargetAtTime(.0001,t,.18);old.source.stop(t+.8)}catch(e){}
}
function stopAmbience(){desiredAmbience=null;fadeOutAmbience()}
function duckAmbience(){
 if(ambience&&audio)try{ambience.gain.gain.setTargetAtTime(ambientVolume(ambience.key)*(voiceActive ? .35:1),audio.currentTime,.12)}catch(e){}
}
function setAmbience(key){
 if(!soundOn||!ambientKeys.includes(key)){stopAmbience();return}
 desiredAmbience=key;
 if(!audio||audio.state!=='running')return;
 if(ambience?.key===key)return;
 if(!ambientBuffers.has(key)){loadAmbience(key);return}
 try{
  const source=audio.createBufferSource(),gain=audio.createGain(),now=audio.currentTime;
  source.buffer=ambientBuffers.get(key);source.loop=true;gain.gain.value=.0001;
  source.connect(gain);gain.connect(master);fadeOutAmbience();ambience={key,source,gain};
  gain.gain.setTargetAtTime(ambientVolume(key)*(voiceActive ? .35:1),now,.22);source.start()
 }catch(e){ambience=null}
}
function unlockAndLoad(){unlockAudio();if(audio){for(const key of voiceKeys)loadVoice(key);for(const key of ambientKeys)loadAmbience(key)}}
function stopVoice(reset=false){
 voiceRun++;priorityVoice=null;
 if(voiceActive){const v=voiceActive;voiceActive=null;try{v.source.stop()}catch(e){}}
 if(reset)spoken.clear();duckAmbience()
}
function say(key){
 if(!soundOn||!audio||audio.state!=='running'||!voiceKeys.includes(key)||spoken.has(key))return false;
 if(!voiceBuffers.has(key)||voiceActive){if(key==='cleaner')priorityVoice=key;return false}
 try{
  const source=audio.createBufferSource(),gain=audio.createGain(),run=voiceRun;
  source.buffer=voiceBuffers.get(key);source.loop=false;gain.gain.value=1.9;source.connect(gain);gain.connect(master);
  voiceActive={source,key};duckAmbience();spoken.add(key);if(priorityVoice===key)priorityVoice=null;
  source.onended=()=>{if(voiceRun!==run||voiceActive?.source!==source)return;voiceActive=null;duckAmbience();const next=priorityVoice;priorityVoice=null;if(next)say(next)};
  source.start();return true
 }catch(e){voiceActive=null;spoken.delete(key);return false}
}
function toggle(){
 soundOn=!soundOn;if(!soundOn){stopTrain();stopVoice();stopAmbience();if(master)master.gain.value=0}else{unlockAndLoad();if(master)master.gain.value=.30;sfx('select')}
 try{localStorage.setItem('examtrap-sfx',soundOn?'on':'off')}catch(e){}return soundOn
}
function cues(kind,character){
 const stair=['stairs','down2','down3','up1','up2'].includes(kind);
 if(stair)return character==='boy'?[[.07,'foot'],[.18,'foot'],[.28,'jump'],[kind==='down2'||kind==='up1'?.58:.64,'land'],[.78,'foot'],[.91,'foot']]:[[.12,'jump'],[.26,'rail'],[.50,'rail'],[.78,'jump'],[.98,'land']];
 switch(kind){
 case 'tapIn':case 'tapOut':return [[.13,'foot'],[.28,'foot'],[.55,'tap'],[.66,'door'],[.87,'foot']];
 case 'cu':return [[.15,'foot'],[.46,'scan'],[.57,'tap'],[.88,'foot']];
 case 'drink':return [[.22,character==='boy'?'bite':'sip'],[.76,'foot'],[.9,'foot']];
 case 'arrival':case 'returnArrival':return [[.2,'chime'],[.65,'brake'],[.88,'door']];
 case 'board':return [[.14,'foot'],[.3,'foot'],[.43,'foot'],[.88,'foot']];
 case 'travel':return [[.04,'door'],[.12,'depart'],[.87,'brake'],[.95,'chime']];
 case 'alight':return [[.10,'chime'],[.17,'door'],[.43,'foot'],[.82,'foot'],[.94,'foot']];
 case 'miss':return [[.11,'chime'],[.15,'door'],[.20,'depart'],[.32,'foot'],[.45,'foot'],[.57,'trip']];
 case 'help':return [[.15,'grab'],[.32,'foot'],[.54,'foot'],[.78,'foot']];
 case 'transfer':return [[.12,'foot'],[.28,'foot'],[.69,'foot'],[.84,'foot']];
 default:return [[.12,'foot'],[.30,'foot'],[.48,'foot'],[.66,'foot'],[.84,'foot']]
 }
}
function update(m,phase,kind,character){
 if(!m||m.wrong){stopTrain();return}
 const previous=m.audioPhase??-1;m.audioPhase=phase;
 for(const [at,k] of cues(kind,character))if(at>previous&&at<=phase&&phase-at<.25)sfx(k);
 let level=0;if(kind==='travel')level=Math.sin(Math.PI*phase)*.85+.12;
 else if(kind==='arrival'||kind==='returnArrival')level=phase>.18&&phase<.86?Math.max(.05,1-(phase-.18)/.68)*.65:0;
 else if(kind==='miss')level=phase>.14&&phase<.83?Math.sin(Math.PI*(phase-.14)/.69)*.6:0;
 trainLevel(phase>=1?0:level)
}
return {unlock:unlockAndLoad,play:sfx,update,stop:stopTrain,toggle,enabled:()=>soundOn,say,stopVoice,resetVoice:()=>stopVoice(true),setAmbience,stopAmbience}
};
