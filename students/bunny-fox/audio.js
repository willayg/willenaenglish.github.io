// Bunny Fox: original adaptive score and small synthesized game effects.
// Opening music is a local MP3; gameplay and effects are synthesized.
import {playForestBar,forestBar,FOREST_BAR_SECONDS} from './forest-score.js?v=1';
import {playRiverBar,riverBar} from './river-score.js?v=1';
import {playFrozenBar,frozenBar} from './frozen-score.js?v=1';
import {playWindBar,windBar,playWindEffect,WIND_BAR_SECONDS} from './windcliff-score.js?v=1';
import {playHuntBar,huntBar,playHuntEffect,HUNT_BAR_SECONDS} from './word-hunt-score.js?v=2';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hz=n=>440*Math.pow(2,(n-69)/12);
const beat=60/108;
const chords=[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,55,64],[50,57,60,65],[43,50,53,62],[48,55,60,64],[43,50,57,62]];
// Original 8-bar tune; each cell is an eighth-note offset, MIDI pitch, duration in beats.
const melody=[
 [[0,76,.65],[2,79,.7],[3,81,.45],[5,79,.85],[7,76,.4]],
 [[1,74,.45],[2,76,.85],[4,72,.7],[6,69,.8]],
 [[0,72,.7],[2,76,.7],[4,77,1.1],[7,76,.4]],
 [[0,74,.75],[2,71,.8],[5,74,.45],[6,79,.85]],
 [[0,77,.75],[3,76,.45],[4,74,1.1],[7,72,.35]],
 [[1,71,.65],[3,74,.55],[5,77,.7],[7,74,.35]],
 [[0,76,.7],[2,79,.7],[4,84,1.15],[7,79,.4]],
 [[0,81,.65],[2,79,.65],[4,74,.8],[6,72,.85]]
];
// Nine original scores. Keep the original intact and rotate complete tunes,
// not just transpositions of the same tune.
const scores=[
 {name:'First Light',bpm:108,chords,melody,style:'original'},
 {name:'Quiet Orbit',bpm:90,style:'drift',chords:[[50,57,60,64],[46,53,57,62],[48,55,59,64],[45,52,55,60],[43,50,57,62],[48,55,58,64],[46,53,57,64],[45,52,55,62]],melody:[
 [[0,74,1.1],[3,77,.65],[5,76,1.25]],[[1,72,.7],[3,69,1.25],[7,74,.4]],
 [[0,76,1.5],[4,79,.65],[6,81,.7]],[[0,79,.9],[3,76,.6],[5,72,1.1]],
 [[1,74,.8],[4,69,1.4],[7,71,.35]],[[0,72,.9],[2,76,.65],[5,79,1.15]],
 [[0,81,1.25],[4,77,.7],[6,76,.8]],[[0,74,1.25],[4,72,.9],[7,69,.45]]]},
 {name:'Little Explorers',bpm:118,style:'bounce',chords:[[53,60,64,69],[55,62,65,71],[52,59,62,67],[57,64,67,72],[50,57,60,65],[55,62,65,69],[53,60,64,67],[55,62,65,71]],melody:[
 [[0,81,.45],[1,79,.35],[3,76,.65],[5,77,.4],[6,84,.6]],[[0,83,.7],[2,79,.4],[3,81,.45],[5,74,.85]],
 [[1,76,.65],[3,79,.55],[4,83,.65],[7,79,.35]],[[0,84,.7],[2,81,.6],[5,79,.45],[6,76,.55]],
 [[0,77,.7],[2,74,.6],[4,72,.45],[5,74,.45],[7,77,.35]],[[0,79,.6],[3,81,.45],[4,83,.55],[6,86,.7]],
 [[0,84,1],[3,81,.45],[5,79,.55],[7,76,.35]],[[0,77,.45],[2,79,.45],[3,74,.5],[6,71,.65]]]},
 {name:'Distant Gardens',bpm:99,style:'garden',chords:[[48,55,59,62],[52,55,59,64],[45,52,55,59],[41,48,52,55],[43,50,55,57],[40,47,53,57],[41,48,52,60],[43,50,53,59]],melody:[
 [[0,79,.8],[3,74,.65],[5,76,1.05]],[[0,71,.65],[2,76,.9],[6,79,.75]],
 [[1,83,1.1],[4,81,.65],[6,76,.85]],[[0,77,1.2],[3,76,.6],[6,72,.8]],
 [[0,74,.85],[2,79,.7],[5,81,1.1]],[[1,77,.8],[4,71,1.15],[7,74,.3]],
 [[0,72,1.4],[4,76,.65],[6,77,.75]],[[0,74,.9],[3,71,.55],[5,67,1.2]]]},
{"name":"Cloud Bridges","bpm":104,"style":"garden","chords":[[53,60,64,69],[55,62,64,71],[52,59,62,67],[57,64,67,72],[50,57,60,65],[55,62,65,71],[48,55,59,64],[48,55,57,64]],"melody":[[[0,76,0.65],[2,81,0.8],[5,79,0.6],[7,76,0.35]],[[0,74,0.8],[3,79,0.55],[5,83,1]],[[1,81,0.65],[3,79,0.55],[5,76,1]],[[0,72,0.8],[2,76,0.55],[4,84,1.3]],[[0,81,0.8],[3,77,0.6],[5,74,1]],[[1,79,0.55],[3,77,0.55],[5,71,0.9]],[[0,72,0.7],[2,76,0.8],[5,79,1]],[[0,81,0.9],[3,79,0.7],[6,76,0.7]]]},
{"name":"Moonlit Water","bpm":84,"style":"drift","chords":[[55,62,66,69],[52,59,62,67],[48,55,59,64],[50,57,60,66],[47,54,57,62],[52,59,62,67],[48,55,59,64],[50,57,60,64]],"melody":[[[0,78,1.3],[4,81,0.75],[6,79,0.8]],[[1,76,1],[4,71,1.4]],[[0,72,0.8],[3,76,0.9],[6,79,0.75]],[[0,81,1.2],[4,78,1.35]],[[1,74,0.9],[4,78,0.7],[6,81,0.8]],[[0,83,1.5],[5,79,1]],[[0,76,0.85],[3,72,0.75],[5,71,1.1]],[[0,74,1.2],[4,76,0.8],[7,74,0.35]]]},
{"name":"Pocket Comet","bpm":114,"style":"bounce","chords":[[48,55,57,64],[52,59,62,67],[53,60,64,69],[55,62,65,71],[45,52,55,60],[50,57,60,65],[53,60,62,69],[55,62,65,71]],"melody":[[[0,72,0.5],[2,76,0.45],[3,81,0.45],[5,79,0.7]],[[0,83,0.65],[2,79,0.4],[4,76,0.65],[7,74,0.35]],[[0,77,0.45],[1,81,0.45],[3,84,0.65],[6,81,0.8]],[[0,79,0.6],[3,74,0.55],[5,71,0.7]],[[1,72,0.45],[2,76,0.65],[4,79,0.55],[6,84,0.7]],[[0,81,0.6],[2,77,0.55],[4,74,0.75],[7,76,0.35]],[[0,77,0.75],[3,81,0.5],[5,86,0.6]],[[0,83,0.7],[2,79,0.6],[4,74,0.65],[6,71,0.7]]]},
{"name":"Glass Forest","bpm":96,"style":"garden","chords":[[50,57,61,66],[47,54,57,62],[43,50,54,59],[45,52,55,61],[54,57,61,64],[47,54,57,62],[43,50,54,59],[45,52,57,59]],"melody":[[[0,78,0.85],[2,81,0.65],[5,85,1]],[[0,83,0.8],[3,78,0.6],[6,74,0.75]],[[0,71,0.95],[3,74,0.6],[5,78,1]],[[1,76,0.65],[3,73,0.9],[6,81,0.7]],[[0,85,1.2],[4,81,0.75],[6,78,0.6]],[[0,74,0.75],[2,78,0.7],[5,83,1]],[[1,86,0.85],[4,83,0.75],[6,78,0.75]],[[0,76,0.8],[3,74,0.65],[5,73,1.1]]]},
{"name":"Homeward Stars","bpm":92,"style":"drift","chords":[[48,55,59,64],[43,50,57,62],[45,52,55,60],[40,47,55,62],[41,48,52,57],[43,50,53,59],[48,55,57,64],[43,50,57,60]],"melody":[[[0,76,1.1],[3,79,0.65],[6,84,0.8]],[[0,81,1.2],[4,79,0.75],[7,74,0.35]],[[0,72,0.85],[3,76,0.8],[6,79,0.75]],[[1,83,1.25],[5,79,1]],[[0,81,0.9],[3,77,0.65],[5,76,1.1]],[[0,74,1.1],[4,71,0.75],[6,77,0.8]],[[0,76,0.8],[2,79,0.65],[5,84,1.15]],[[0,81,1.2],[4,79,0.65],[6,72,0.8]]]}
];
const planetThemes=["01-emerald-valley.mp3","02-pale-ruins.mp3","03-spore-garden.mp3","04-ember-forge.mp3","05-bone-desert.mp3","06-storm-isles.mp3","07-ring-sea.mp3","08-blue-hollow.mp3","09-ghost-garden.mp3","10-silver-expanse.mp3","11-red-rift.mp3","12-crystal-belt.mp3","13-void-garden.mp3","14-ochre-dunes.mp3","15-rainwood.mp3","16-azure-shoals.mp3","17-high-crown.mp3","18-golden-steppe.mp3","19-stillwater.mp3","20-black-caldera.mp3"];
export function createBunnyAudio({muteKey='willena:bunny-fox:muted',fxGain=.55}={}){
 let ctx=null,master=null,music=null,fx=null,noiseBuffer=null,timer=null,next=0,bar=0,altitude=0,worldLevel=1,running=false,muted=false,duckUntil=0,speechActive=false,voices=new Set(),scoreIndex=0,scoreSelected=false,titleRequested=false,titleTrack=null;
 let forestMode=false,forestTheme='forest',forestStage=0,forestChord=forestBar(0,0).chord;
 let spellingMode=false,lateSpellingMix=false,spellMountain=false,spellFire=false,spellWater=false,spellBone=false,spellClock=false,spellIce=false,spellRift=false,spellSpore=false,spellDesert=false,spellKingdom=false,spellFracture=false,spellChord=[48,55,59,64],spellNote=0;let levelMusic=null,levelLoad=null,levelRequested=null,cachedLevel=null,failedLevel=null;
 try{muted=localStorage.getItem(muteKey)==='1'}catch{}
 function gain(value){const g=ctx.createGain();g.gain.value=value;return g}
 function ensure(){if(ctx)return true;const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return false;
 try{ctx=new AC();master=gain(muted?0:.72);music=gain(.25);fx=gain(clamp(Number.isFinite(fxGain)?fxGain:.55,0,3));const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;music.connect(master);fx.connect(master);master.connect(limiter);limiter.connect(ctx.destination);noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.8),ctx.sampleRate);const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return true}catch(e){ctx=null;return false}}
 function unlock(){if(!ensure())return Promise.resolve(false);try{if(ctx.state==='running')return Promise.resolve(true);return ctx.resume().then(()=>ctx.state==='running',()=>false)}catch{return Promise.resolve(false)}}
 function track(source){voices.add(source);source.onended=()=>voices.delete(source)}
 function tone(bus,t,n,d,vol,type='sine',end=null,attack=.009,release=.11,vibrato=0){
  if(!ctx||!bus||muted||vol<=0)return;
  const o=ctx.createOscillator(),g=gain(.0001);o.type=type;o.frequency.setValueAtTime(hz(n),t);if(end!==null)o.frequency.exponentialRampToValueAtTime(hz(end),t+d*.88);
  if(vibrato&&o.detune){
   o.detune.setValueAtTime(0,t);
   const steps=Math.ceil((d+release)*48);
   for(let i=1;i<=steps;i++){const at=i/48;o.detune.linearRampToValueAtTime(vibrato*Math.min(1,at/.13)*Math.sin(at*2*Math.PI*5.4),t+at);}
  }
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+Math.min(attack,d*.4));g.gain.exponentialRampToValueAtTime(.0001,t+d+release);
  o.connect(g);g.connect(bus);track(o);o.start(t);o.stop(t+d+release+.025);
 }
 function noise(t,d,vol,freq=1800,kind='bandpass',endFreq=freq,bus=fx,attack=.012){
  if(!ctx||muted||!noiseBuffer)return;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gain(.0001);s.buffer=noiseBuffer;s.loop=d>.7;f.type=kind;f.Q.value=kind==='bandpass'?.7:0;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(50,endFreq),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+Math.min(attack,d*.4));g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(bus);track(s);s.start(t);s.stop(t+d+.02);
 }
 function mallet(t,n,d,v){tone(music,t,n,d,v,'sine',null,.006,.16);tone(music,t,n+12,d*.34,v*.19,'sine',null,.004,.07);tone(music,t,n+19,d*.13,v*.06,'sine',null,.003,.03)}
 let celestaBus=null;
 let mountainBus=null;
 let metalBuses=null;
 function metal(t,n,d,v,lead=false){
 if(!metalBuses){metalBuses=[music,fx].map(bus=>{const input=gain(1),drive=ctx.createWaveShaper(),filter=ctx.createBiquadFilter(),out=gain(.38);const curve=new Float32Array(2048);for(let i=0;i<curve.length;i++){const x=i/(curve.length-1)*2-1;curve[i]=Math.tanh(x*22);}drive.curve=curve;drive.oversample='2x';filter.type='lowpass';filter.frequency.value=lead?3200:2200;input.connect(drive);drive.connect(filter);filter.connect(out);out.connect(bus);return input;});}
 const bus=metalBuses[lead?1:0];tone(bus,t,n,d,v,'sawtooth',null,.003,.045);tone(bus,t,n+7,d,v*.65,'sawtooth',null,.003,.04);tone(bus,t,n+12.06,d,v*.28,'triangle',null,.003,.04);
 }
 function celesta(t,n,v){if(spellRift){tone(fx,t,n-12,.65,v*.20,'sine',n-11.8,.10,.55);tone(fx,t,n+.09,.5,v*.09,'triangle',null,.12,.5);tone(fx,t+.45,n,.32,v*.06,'sine',null,.08,.65);tone(fx,t+.95,n-12,.35,v*.035,'sine',null,.1,.65);return;}if(spellIce){tone(fx,t,n,.36,v*.23,'sine',null,.012,.45);tone(fx,t,n+12,.18,v*.10,'sine',null,.008,.32);tone(fx,t,n+19,.09,v*.045,'sine',null,.005,.25);tone(fx,t+.48,n,.18,v*.055,'sine',null,.015,.4);return;}if(spellClock){
   const lead=v*.82, octave=lead*10**(-7/20);
   tone(fx,t,n,.19,lead,'triangle',null,.004,.16);
   tone(fx,t,n+12,.145,octave,'sine',null,.004,.16);
   tone(fx,t,n+19,.055,v*.048,'sine',null,.002,.09);
   return;
  }if(spellBone){
   // The old lead was n-12. Keep the interval sequence, one octave higher.
   const d=v<=.10?.22:.39;
   tone(fx,t,n-.65,d,v*.91,'sine',n+.18,.056,.23,40);
   tone(fx,t+.042,n+1,d*.62,v*.23,'sine',n+1.07,.076,.17,26);
   tone(fx,t+.09,n+3,d*.66,v*.36,'sine',n+2.94,.082,.23,31);
   tone(fx,t+.024,n+12,d*.54,v*.15,'sine',n+11.84,.070,.20,34);
   return;
  }if(spellWater){tone(fx,t,n,.38,v*.38,'sine',n+.1,.035,.35);tone(fx,t,n+12,.24,v*.09,'sine',null,.025,.25);tone(fx,t+.32,n,.24,v*.12,'sine',null,.035,.3);return;}
 if(spellFire){const pitch=n-12; tone(fx,t,pitch,.32,v*.23,'sine',pitch+.18,.045,.24);tone(fx,t,pitch+.12,.30,v*.12,'triangle',pitch-.12,.065,.23);tone(fx,t,pitch+12,.20,v*.045,'sine',null,.08,.20);tone(fx,t+.31,pitch,.20,v*.045,'sine',null,.045,.24);return;}
  if(spellMountain){
   if(!mountainBus){mountainBus=gain(1);mountainBus.connect(fx);
    for(const [seconds,amount,pan] of [[.34,.27,-.65],[.71,.15,.65],[1.12,.075,-.35]]){const delay=ctx.createDelay(2),wet=gain(amount);delay.delayTime.value=seconds;mountainBus.connect(delay);delay.connect(wet);if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;wet.connect(p);p.connect(fx)}else wet.connect(fx);}
    const room=ctx.createConvolver(),wet=gain(.13),len=Math.ceil(ctx.sampleRate*2.8),impulse=ctx.createBuffer(2,len,ctx.sampleRate);for(let ch=0;ch<2;ch++){const a=impulse.getChannelData(ch);for(let i=Math.floor(ctx.sampleRate*.045);i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,4);}room.buffer=impulse;mountainBus.connect(room);room.connect(wet);wet.connect(fx);
   }
   tone(mountainBus,t,n,.23,v,'sine',null,.003,.19);tone(mountainBus,t,n+12,.13,v*.32,'sine',null,.002,.13);tone(mountainBus,t,n+19,.075,v*.14,'sine',null,.002,.08);return;
  }
  if(!celestaBus){celestaBus=gain(1);celestaBus.connect(fx);const reverb=ctx.createConvolver(),wet=gain(.38),len=Math.ceil(ctx.sampleRate*2.4),impulse=ctx.createBuffer(2,len,ctx.sampleRate);for(let ch=0;ch<2;ch++){const a=impulse.getChannelData(ch);for(let i=0;i<len;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.5);}reverb.buffer=impulse;celestaBus.connect(reverb);reverb.connect(wet);wet.connect(fx);}
  tone(celestaBus,t,n,.46,v,'sine',null,.008,.38);
  tone(celestaBus,t,n+12,.22,v*.19,'sine',null,.004,.22);
  tone(celestaBus,t,n+19.1,.12,v*.085,'sine',null,.003,.15);
  tone(celestaBus,t,n+27.8,.055,v*.045,'sine',null,.002,.09);
 }
 function spellOrbTone(t,n,v){if(spellDesert){tone(fx,t,n,.23,v,'triangle',null,.004,.14);tone(fx,t,n+12,.075,v*.24,'sine',null,.002,.06);tone(fx,t,n+19,.035,v*.12,'triangle',null,.002,.035);tone(fx,t,n-.22,.12,v*.22,'triangle',n,.003,.08);}else if(spellKingdom){tone(fx,t,n,.32,v,'sine',null,.025,.24);tone(fx,t,n-12,.19,v*.32,'sine',null,.012,.12);}else{for(let e=0;e<5;e++){const at=t+e*.78,a=v*Math.pow(.43,e);tone(fx,at,n,.40,a,'sine',null,.025,.25);tone(fx,at,n+.12,.32,a*.35,'triangle',null,.02,.18);tone(fx,at,n+12,.19,a*.12,'sawtooth',null,.02,.10);}}}
function plucked(t,n,v,lute=false){tone(music,t,n,.23,v,'triangle',null,.004,.18);tone(music,t,n+12,.10,v*.24,'sine',null,.003,.08);tone(music,t,n+19,.045,v*.12,'triangle',null,.002,.04);if(!lute)tone(music,t,n-.16,.16,v*.18,'triangle',n,.004,.10);}
function scheduleBar(t,b){
 if(forestMode){const api={tone,mallet,music,air:(at,d,v,f,kind,end,attack)=>noise(at,d,v,f,kind,end,music,attack)};forestChord=HUNT_BAR_SECONDS[forestTheme]?playHuntBar(forestTheme,t,b,forestStage,api):(forestTheme==='windcliff'?playWindBar:forestTheme==='river'?playRiverBar:forestTheme==='frozen'?playFrozenBar:playForestBar)(t,b,forestStage,api);return;}
if(spellingMode&&spellFracture){/* B Locrian */const c=[[47,50,53,57],[48,52,55,59],[50,53,57,60],[47,50,53,57]][b%4];spellChord=c;for(const n of c){tone(music,t,n,3.8,.035,'sine',null,.9,.8);tone(music,t,n+.17,3.7,.012,'triangle',null,1,.9);}tone(music,t,35,3.9,.095,'sine',null,.5,.7);for(let i=0;i<3;i++){const n=c[[2,0,3][i]],at=t+[.2,1.45,2.8][i];for(let e=0;e<5;e++){const v=.038*Math.pow(.48,e),when=at+e*.78;tone(music,when,n,.48,v,'sine',null,.08,.28);tone(music,when,n+.09,.38,v*.28,'triangle',null,.09,.22);tone(music,when,n+12,.22,v*.075,'sawtooth',null,.08,.14);}}return;}
if(spellingMode&&spellDesert){/* D Phrygian dominant / Hijaz */const c=[[50,54,57,60],[51,55,58,62],[48,51,55,57],[50,54,57,60]][b%4];spellChord=c;const phrase=[[62,63,66,67,66,63],[62,69,67,66,63,62],[60,62,63,66,67,66],[69,67,66,63,62,62]][b%4];tone(music,t,38,3.4,.10,'sine',null,.12,.4);for(const n of c)tone(music,t,n,3.2,.021,'triangle',null,.2,.4);for(let i=0;i<6;i++)plucked(t+[0,.35,.75,1.35,2.05,2.75][i],phrase[i],.043);for(const at of [0,1.2,2.4]){tone(music,t+at,37,.10,.065,'sine',29,.003,.06);tone(music,t+at+.6,85,.025,.016,'triangle',null,.002,.025);}return;}
if(spellingMode&&spellKingdom){/* D Dorian: rounded pure-tone melody */const c=[[50,53,57,59],[55,59,62,65],[48,52,55,57],[50,53,57,60]][b%4];spellChord=c;for(const n of c)tone(music,t,n,3.2,.023,'sine',null,.65,.65);tone(music,t,38,3.3,.055,'sine',null,.4,.5);const phrase=[[50,57,53,59],[50,55,59,57],[48,55,52,57],[50,53,57,50]][b%4];for(let i=0;i<4;i++){const at=t+[0,.85,1.75,2.65][i],n=phrase[i];tone(music,at,n,.46,.065,'sine',null,.045,.23);tone(music,at,n-12,.25,.022,'sine',null,.025,.15);}for(const at of [.45,2.25])tone(music,t+at,38,.18,.045,'sine',null,.018,.12);return;}
if(spellingMode&&spellSpore){/* E Phrygian */const c=[[52,55,59,64],[53,57,60,65],[55,59,62,65],[52,55,59,65]][b%4];spellChord=c;for(const n of c)tone(music,t,n,2.9,.033,'sine',null,.25,.5);tone(music,t,40,3,.095,'sine',null,.2,.4);const phrase=[[64,65,67,64],[65,69,67,65],[67,71,69,65],[64,67,65,64]][b%4];for(let i=0;i<4;i++){mallet(t+i*.75,phrase[i],.19,.029);tone(music,t+i*.75+.32,phrase[i]-12,.10,.019,'triangle',null,.006,.08);}return;}
if(spellingMode&&spellRift){const c=[[45,52,58,64],[44,51,57,63],[41,48,54,60],[46,53,59,65]][b%4];spellChord=c;for(const n of c){tone(music,t,n,4.3,.028,'sine',null,.85,1.1);tone(music,t,n+.13,4.1,.014,'triangle',null,1,1.2);tone(music,t,n+12,3.8,.009,'sine',null,1.1,1.2);}tone(music,t,c[0]-12,4.4,.12,'sine',null,.7,1);tone(music,t+2,c[3]+12,.65,.022,'sine',null,.3,.8);return;}if(spellingMode&&spellIce){const c=[[50,57,62,64],[47,54,57,64],[43,50,57,62],[45,52,59,62]][b%4];spellChord=c;for(const n of c){tone(music,t,n,3.2,.029,'sine',null,.55,.65);tone(music,t,n+12,2.8,.009,'triangle',null,.65,.6);}tone(music,t,c[0]-12,3.1,.11,'sine',null,.4,.6);for(let i=0;i<3;i++)mallet(t+i*1.1,c[[1,3,2][i]]+24,.23,.024);return;}if(spellingMode&&spellClock){
 const c=[[48,55,60,62],[46,53,58,62],[43,50,55,57],[45,52,57,60]][b%4];spellChord=c;
 for(let i=0;i<8;i++){
  const at=t+i*.28,n=c[[0,2,1,3,0,1,3,2][i]]+12;
  mallet(at,n,.13,i%2===0?.086:.068);
  tone(music,at,84+(i%2)*5,.025,.020,'triangle',null,.002,.030);
  if(i%2===0){
   tone(music,at,c[0]-12,.32,.095,'sine',null,.025,.12);
   tone(music,at,c[0],.23,.067,'triangle',null,.012,.12);
  }
 }
 for(const n of c)tone(music,t,n,2,.023,'triangle',null,.1,.2);
 return;
}if(spellingMode&&spellBone){
 const c=[[45,48,52,57],[41,45,48,53],[38,41,45,50],[40,44,47,56]][b%4];spellChord=c;
 // Keep the dark harmony, but give it a lead and a pulse that survive phone speakers.
 const hook=[[69,72,76,72,68,69],[65,69,72,68,65,68],[62,65,69,65,64,62],[68,71,76,74,71,68]][b%4];
 for(const n of c){tone(music,t,n,2.45,.047,'triangle',null,.20,.35);tone(music,t,n+12,2.35,.028,'sine',null,.22,.38);}
 [0,.70,1.40,2.10].forEach((beat,i)=>{tone(music,t+beat,c[i===3?1:0],.29,i%2?.095:.14,'triangle',null,.018,.18);tone(music,t+beat,c[0]-12,.31,.065,'sine',null,.027,.11)});
 [.12,.46,.91,1.37,1.78,2.22].forEach((beat,i)=>{
  const n=hook[i];mallet(t+beat,n,i===2?.35:.24,i===2?.16:.12);
  tone(music,t+beat,n,.20,.064,'triangle',null,.008,.18);
 });
 return;
}if(spellingMode&&spellWater){const c=[[48,52,56,58],[50,54,58,60],[52,56,60,62],[46,50,54,56]][b%4];spellChord=c;for(let i=0;i<4;i++){tone(music,t+i*.72,c[i]+12,.45,.035,'sine',null,.08,.35);}tone(music,t,c[0]-12,2.65,.12,'sine',null,.35,.45);for(const n of c)tone(music,t,n,2.6,.023,'sine',null,.4,.5);return;}if(spellingMode&&spellFire){const c=[[45,52,55,61],[45,52,58,61],[45,53,55,61],[45,52,55,61]][b%4];spellChord=c;const beat=.46;const bass=[[33,34],[33,37],[33,41],[34,33]][b%4];for(let i=0;i<2;i++){const at=t+i*beat*2,n=bass[i];tone(music,at,n,.76,.15,'sine',null,.09,.17);tone(music,at,n+12,.76,.085,'triangle',null,.12,.19);tone(music,at,n+19,.69,.022,'sine',null,.14,.16);}for(const n of c.slice(1))tone(music,t,n,1.55,.025,'sine',null,.25,.28);return;}if(spellingMode){const c=(spellMountain?[[50,57,61,66],[52,59,62,68],[54,61,64,69],[57,64,68,71]]:[[48,55,59,64],[45,52,55,60],[41,48,52,57],[43,50,55,62]])[b%4];spellChord=c;const beat=spellMountain?.49:.65;for(let i=0;i<8;i++){const n=c[[0,2,1,3,0,1,2,3][i]]+12;mallet(t+i*beat/2,n,spellMountain?.11:.18,.045);if(spellMountain&&i%2===0)tone(music,t+i*beat/2,n+12,.09,.012,'sine',null,.003,.12);}for(const n of c)tone(music,t,n,spellMountain?1.8:2.4,.024,'sine',null,.18,.35);return;}const score=scores[scoreIndex],beat=60/score.bpm,k=b%8,shift=[0,0,2,-2,3,-3,5,-5,7][worldLevel%9],c=score.chords[k].map(n=>n+shift),space=clamp(altitude/5,0,1),ground=1-space;
  if(score.style!=='original'){
   const drift=score.style==='drift',bounce=score.style==='bounce';
   const pulse=drift?[[0,0],[3,2],[5,1],[7,3]]:bounce?[[0,0],[1,2],[3,1],[4,3],[6,2],[7,1]]:[[0,0],[2,1],[3,3],[5,2],[6,1]];
   for(const [i,j] of pulse){if(space>.75&&i%2)continue;mallet(t+i*beat/2,c[j]+(i===7?12:0),beat*(drift?.65:.32),.031*(1-.37*space))}
   for(const [i,pitch,d] of score.melody[k]){if(space>.78&&d<.5)continue;const n=pitch+shift,at=t+i*beat/2;
    mallet(at,n,d*beat,(drift?.057:.070)*(1-.27*space));
    if(drift||space>.36)tone(music,at+.085,n+12,d*beat,.009+.009*space,'sine',null,.06,.42);
   }
   tone(music,t,c[0]-12,beat*(drift?2.8:1.35),.047*ground+.015,'sine',null,.035,.22);
   if(!drift)tone(music,t+beat*2,c[bounce?1:0]-12,beat*1.15,.034*ground,'sine',null,.022,.15);
   for(const n of c.slice(1))tone(music,t,n+12,beat*3.65,.010+.027*space,'sine',null,.3,.55);
   return;
  }
  for(let i=0;i<8;i++){const n=c[[0,2,1,3,0,1,2,3][i]]+(i%4===3?12:0);mallet(t+i*beat/2,n,beat*(.25+.55*space),.035*(.55+ground*.45));}
  for(const [i,pitch,d] of score.melody[k]){const n=pitch+shift;if(space>.66&&i%2!==0&&d<.6)continue;mallet(t+i*beat/2,n,d*beat,.075*(1-.28*space));if(space>.3)tone(music,t+i*beat/2+.065,n+12,d*beat,.013*space,'sine',null,.045,.35);}
  tone(music,t,c[0]-12,beat*(1.3+space),.055*ground+.018,'sine',null,.025,.15);
  tone(music,t+beat*2,c[0]-12,beat*1.3,.04*ground,'triangle',null,.018,.12);
  for(const n of c.slice(1))tone(music,t,n+12,beat*3.75,.012+.03*space,'sine',null,.3,.65);
 }
 function tick(){
  if(!ctx||!running||muted||levelRequested||ctx.state!=='running')return;
  if(document.hidden){next=0;return}
  const now=ctx.currentTime;if(!next||next<now-.08)next=now+.08;
  while(next<now+.22){
   scheduleBar(next,bar++);
   next+=forestMode?(HUNT_BAR_SECONDS[forestTheme]||(forestTheme==='windcliff'?WIND_BAR_SECONDS:FOREST_BAR_SECONDS)):spellFracture?4.2:(spellDesert||spellKingdom)?3.6:spellSpore?3.2:spellRift?4.8:spellIce?3.6:spellClock?2.24:spellBone?2.8:spellWater?2.88:spellFire?1.84:spellMountain?1.96:60/scores[scoreIndex].bpm*4;
  }
 }
 function resumeTitle(){
  if(!titleRequested||muted||document.hidden||!titleTrack||!titleTrack.paused)return;
  void titleTrack.play().catch(()=>{});
 }
 function startTitle(){
  if(muted||running)return;
  if(!titleTrack){titleTrack=new Audio(new URL("./audio/worlds-beyond-opening.mp3",import.meta.url));titleTrack.loop=true;titleTrack.volume=.40;}
  titleRequested=true;resumeTitle();
 }
 function stopTitle(){titleRequested=false;if(titleTrack){titleTrack.pause();titleTrack.currentTime=0;}}
 function stopLevel(){
  if(levelLoad){levelLoad.abort();levelLoad=null;}
  levelRequested=null;
  if(levelMusic){try{levelMusic.stop();}catch{}levelMusic.disconnect();levelMusic=null;}
 }
 function startLevel(){if(spellingMode||forestMode)return;
  const index=worldLevel-1;
  const file=planetThemes[index<planetThemes.length?index:2+(index*5)%(planetThemes.length-2)];
  if(!file||file===failedLevel||levelRequested||muted||!running||document.hidden)return;
  levelRequested=file;
  const controller=new AbortController();levelLoad=controller;
  const getBuffer=async()=>{
   if(cachedLevel?.file===file)return cachedLevel.buffer;
   const response=await fetch(new URL("./audio/planets/"+file,import.meta.url),{signal:controller.signal});
   if(!response.ok)throw Error("Planet music unavailable");
   return ctx.decodeAudioData(await response.arrayBuffer());
  };
  void getBuffer().then(buffer=>{
   if(levelLoad!==controller||!running)return;
   cachedLevel={file,buffer};
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;
   const levelGain=gain(.74);source.connect(levelGain);levelGain.connect(music);
   source.onended=()=>levelGain.disconnect();source.start();levelMusic=source;levelLoad=null;
  }).catch(()=>{
   if(levelLoad!==controller)return;
   levelLoad=null;levelRequested=null;failedLevel=file;next=0;tick();
  });
 }
 function start(){if(!ensure())return;running=true;if(timer===null)timer=setInterval(tick,100);if(!muted){startLevel();tick()}}
 function fadeMusic(v){if(!ctx)return;const t=ctx.currentTime;music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(v,t,.08)}
 function stop(){speechActive=false;running=false;stopTitle();stopLevel();next=0;bar=0;if(timer!==null){clearInterval(timer);timer=null}fadeMusic(.0001);for(const v of voices){try{v.stop(ctx.currentTime+.12)}catch{}}}
 function setAltitude(z){altitude=clamp(Number(z)||0,0,5)}
 function duck(){if(!ctx||!running||speechActive)return;let t=ctx.currentTime;duckUntil=Math.max(duckUntil,t+.7);music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(.10,t,.035);music.gain.setTargetAtTime(spellBone?.88:spellClock?.68:lateSpellingMix?.66:.25,duckUntil,.22)}
 function play(name,detail=0){
  if(!ctx||muted||ctx.state!=='running')return;const t=ctx.currentTime+.008;
  if(forestMode&&playHuntEffect(forestTheme,name,t,forestStage,forestChord,{tone,noise,fx,celesta}))return;
  if(name.startsWith('wind-')&&playWindEffect(name,t,detail,{tone,noise,fx,chord:forestChord}))return;
  const s=(dt,n,d,v,type='sine',end=null)=>tone(fx,t+dt,n,d,v,type,end,.006,.07);
  switch(name){
   case 'forest-orb':{
    // A clear harmonic bell and two increasingly quiet echoes mirror the ripples.
    const c=forestChord,n=c[2]+24;
    celesta(t,n,.17);celesta(t+.14,n+12,.10);celesta(t+.32,n+7,.065);
    tone(fx,t+.025,n-12,.45,.026,'sine',null,.035,.22);
    if(forestStage>=6)celesta(t+.46,c[4]+24,.045);
    break;
   }
   case 'forest-wither':{
    // A simultaneous minor second beats against a quieter tritone;
    // both slide down together as the reverse energy wave contracts.
    tone(fx,t,64,.39,.082,'sine',59,.024,.17,8);
    tone(fx,t,65,.39,.061,'triangle',60,.024,.17,11);
    tone(fx,t+.055,70,.36,.032,'sine',54,.035,.16);
    noise(t,.39,.027,2400,'bandpass',360);
    break;
   }
   case 'forest-burst':{
    // Blooming leaves and flowers, an original harmonic celebration.
    [67,74,79,83,86].forEach((n,i)=>celesta(t+i*.095,n,.16-i*.014));
    tone(fx,t+.08,55,.65,.033,'sine',null,.025,.25);noise(t,.23,.023,2900,'bandpass',1200);
    break;
   }
   case 'forest-complete':{
    [67,71,74,81,79].forEach((n,i)=>celesta(t+i*.16,n,.15-i*.013));
    break;
   }
   case 'spell-note':{if(spellDesert||spellKingdom||spellFracture){const n=spellChord[[0,1,2,3,2,1,3,2][spellNote++%8]]+12;spellOrbTone(t,n,.16);break;}} 
   case 'spell-note-default':{const n=spellFire?[69,70,69,73,76,77,79,73][spellNote++%8]:spellChord[[0,1,2,3,2,1,3,2][spellNote++%8]]+24;celesta(t,n,.13);break;}
   case 'spell-word':{const c=spellChord;if(spellDesert||spellKingdom||spellFracture){[c[1]+12,c[2]+12,c[3]+12,c[0]+24].forEach((n,i)=>spellOrbTone(t+i*.11,n,.10));spellNote=0;break;}(spellFire?[76,77,79,81]:[c[1]+24,c[2]+24,c[3]+24,c[0]+36]).forEach((n,i)=>celesta(t+i*.085,n,.10));spellNote=0;break;}
   case 'page-turn':
    // Soft dry paper: a lifting edge, a short flutter, then a settling page.
    noise(t,.23,.095,1100,'bandpass',2300,fx,.040);
    noise(t+.055,.15,.050,3900,'bandpass',2100,fx,.025);
    noise(t+.16,.12,.072,1500,'bandpass',550,fx,.015);
    break;
   case 'tap':s(0,84+Math.min(7,detail),.025,.065);break;
   case 'run':noise(t,.055,.045,1200);break;
   case 'hop':s(0,69,.11,.11,'sine',81);break;
   case 'jump':s(0,65,.18,.11,'sine',84);noise(t,.12,.035,1400,'bandpass',3600);break;
   case 'high-jump':s(0,62,.23,.11,'sine',88);noise(t,.16,.04,1000,'bandpass',4300);break;
   case 'spin':noise(t,.18,.09,1300,'bandpass',5200);s(.025,81,.12,.05,'sine',91);break;
   case 'land':noise(t,.07,.06,500,'lowpass');s(0,47,.065,.07,'sine',39);break;
   case 'collect':s(0,76+Math.min(7,detail),.10,.10);s(.045,88+Math.min(7,detail),.065,.045);break;
   case 'break':noise(t,.19,.12,900,'bandpass',250);s(0,53,.10,.10,'triangle',38);break;
   case 'fall':noise(t,.40,.065,1800,'bandpass',500);s(0,78,.32,.065,'sine',45);break;
   case 'splash':noise(t,.39,.14,2100,'lowpass',500);s(0,43,.14,.10,'sine',34);for(let i=0;i<4;i++)s(.07+i*.055,70-i*3,.035,.038);break;
   case 'ground':noise(t,.11,.09,450,'lowpass');s(0,40,.12,.12,'sine',31);break;
   case 'return':s(0,67,.10,.075,'sine',79);s(.10,84,.10,.065);break;
   case 'sentence':duck();[72,76,79,84].forEach((n,i)=>s(i*.085,n,.18,.10));break;
   case 'ascent':for(let i=0;i<6;i++)s(i*.095,[67,72,76,79,84,88][i],.18,.055);break;
   case 'moon':duck();[72,76,79,83,84,88].forEach((n,i)=>s(i*.12,n,.42,.10));break;
  }
 }
 function setMuted(value){muted=!!value;try{localStorage.setItem(muteKey,muted?'1':'0')}catch{}if(ctx){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(muted?0:.72,t,.025)}if(!muted){unlock();startLevel();next=0;tick()}return muted}
 function onVisibility(){if(document.hidden)titleTrack?.pause();else resumeTitle();if(!ctx)return;if(document.hidden){try{void ctx.suspend().catch(()=>{})}catch{}next=0}else if(running&&!muted){unlock();startLevel();next=0;tick()}}
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',onVisibility);
 function setSpeechActive(value){speechActive=!!value;if(running)fadeMusic(speechActive?.045:forestMode?1.08:spellingMode?(spellBone?.88:spellClock?.68:lateSpellingMix?.66:.40):.25)}
 return {unlock,
 startForest(stage=0,theme='forest'){forestMode=true;forestTheme=['river','frozen','windcliff','tombs','alien','isles'].includes(theme)?theme:'forest';spellingMode=false;forestStage=clamp(Number(stage)||0,0,13);forestChord=HUNT_BAR_SECONDS[forestTheme]?huntBar(forestTheme,forestStage,0).chord:(forestTheme==='windcliff'?windBar:forestTheme==='river'?riverBar:forestTheme==='frozen'?frozenBar:forestBar)(forestStage,0).chord;unlock();if(fx)fx.gain.setTargetAtTime(.75,ctx.currentTime,.08);fadeMusic(speechActive?.045:1.08);start()},
 setForestGrowth(stage){const before=forestStage;forestStage=clamp(Number(stage)||0,0,13);if(HUNT_BAR_SECONDS[forestTheme]&&before!==forestStage&&(forestStage===13||forestStage===0)){bar=0;forestChord=huntBar(forestTheme,forestStage,0).chord}},
 startSpelling(level=2){forestMode=false;spellingMode=true;lateSpellingMix=Number(level)>=8&&Number(level)<=12;spellMountain=Number(level)===1;spellFire=Number(level)===3;spellWater=Number(level)===4;spellBone=Number(level)===5;spellClock=Number(level)===6;spellIce=Number(level)===7;spellRift=Number(level)===8;spellSpore=Number(level)===9;spellDesert=Number(level)===10;spellKingdom=Number(level)===11;spellFracture=Number(level)===12;unlock();if(fx)fx.gain.setTargetAtTime(spellBone?.92:lateSpellingMix?.72:.40,ctx.currentTime,.08);fadeMusic(spellBone?.88:spellClock?.68:lateSpellingMix?.66:.40);start()},start(){forestMode=false;stopTitle();fadeMusic(speechActive?.045:.25);start()},stop,startTitle,stopTitle,get titlePlaying(){return titleRequested&&Boolean(titleTrack&&!titleTrack.paused)},play,setAltitude,setWorld(level){worldLevel=Math.max(1,Number(level)||1);failedLevel=null;
 // First run of level one keeps the familiar song; subsequent runs rotate
 // through the library in a non-repeating order, including on replays.
 // Retain a shuffled bag across navigation within the browser session.
 let bag=[],last=scoreSelected?scoreIndex:-1;
 try{const stored=JSON.parse(sessionStorage.getItem('willena:bunny-fox:score-bag-v2')||'null');if(stored?.count===scores.length){bag=Array.isArray(stored.bag)?stored.bag.filter(n=>Number.isInteger(n)&&n>=0&&n<scores.length):[];if(!scoreSelected&&Number.isInteger(stored.last))last=stored.last}}catch{}
 if(!scoreSelected&&last<0){scoreIndex=(worldLevel-1)%scores.length;bag=Array.from({length:scores.length},(_,i)=>i).filter(i=>i!==scoreIndex)}
 else{
  bag=[...new Set(bag)].filter(i=>i!==last);
  if(!bag.length)bag=Array.from({length:scores.length},(_,i)=>i).filter(i=>i!==last);
  const pick=Math.floor(Math.random()*bag.length);scoreIndex=bag.splice(pick,1)[0];
 }
 scoreSelected=true;try{sessionStorage.setItem('willena:bunny-fox:score-bag-v2',JSON.stringify({count:scores.length,last:scoreIndex,bag}))}catch{}
 bar=0;
 },setMuted,setSpeechActive,get muted(){return muted}};
}

export function bindBunnyMute(button,audio,onChange=()=>{}){function refresh(){button.setAttribute('aria-pressed',String(audio.muted));button.setAttribute('aria-label',audio.muted?'Unmute sound':'Mute sound');button.title=audio.muted?'Unmute sound':'Mute sound';button.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/>'+(audio.muted?'<path d="m16 9 5 6m0-6-5 6"/>':'<path d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>')+'</svg>'}button.onclick=()=>{audio.setMuted(!audio.muted);onChange(audio.muted);refresh()};refresh();return refresh}

