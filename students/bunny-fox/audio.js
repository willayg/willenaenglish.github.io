// Bunny Fox: original adaptive score and small synthesized game effects.
// No downloads, no autoplay before a gesture, no external audio dependency.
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
// The title score is deliberately separate from the rotating in-level music.
const titleTempo=92;
const titleHarmony=[
 [50,57,62,66,69],[47,54,59,62,66],[43,50,57,59,66],[45,52,57,62,64],
 [50,57,62,66,69],[54,57,61,66,69],[55,62,67,71,74],[45,52,57,61,67],
 [47,54,59,62,66],[43,50,57,59,66],[45,52,57,61,67],[50,57,62,66,69]
];
const titleMelody=[
 [[0,74,1.05],[1.5,78,.6],[2.5,81,1.45]],[[.25,83,.9],[1.5,81,.55],[2.5,78,1.35]],
 [[0,78,.75],[1,76,.65],[2.25,74,1.6]],[[.25,73,.7],[1.5,76,.6],[2.5,81,1.2]],
 [[0,86,1.15],[1.5,85,.7],[2.5,81,1.3]],[[0,85,.9],[1.5,81,.55],[2.5,78,1.45]],
 [[0,83,.95],[1.25,86,.8],[2.5,90,1.2]],[[0,88,.8],[1.25,85,.72],[2.5,81,1.2]],
 [[0,86,1.13],[1.5,81,.6],[2.5,78,1.25]],[[0,79,.86],[1.4,78,.7],[2.6,74,1.25]],
 [[0,73,.6],[1,76,.7],[2.4,81,1.32]],[[0,86,1.7],[2.55,78,.85]]
];
export function createBunnyAudio(){
 let ctx=null,master=null,music=null,fx=null,noiseBuffer=null,timer=null,next=0,bar=0,altitude=0,worldLevel=1,running=false,muted=false,duckUntil=0,speechActive=false,voices=new Set(),scoreIndex=0,scoreSelected=false,titleMode=false;
 try{muted=localStorage.getItem('willena:bunny-fox:muted')==='1'}catch{}
 function gain(value){const g=ctx.createGain();g.gain.value=value;return g}
 function ensure(){if(ctx)return true;const AC=globalThis.AudioContext||globalThis.webkitAudioContext;if(!AC)return false;
 try{ctx=new AC();master=gain(muted?0:.72);music=gain(.25);fx=gain(.55);const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=4;music.connect(master);fx.connect(master);master.connect(limiter);limiter.connect(ctx.destination);noiseBuffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.8),ctx.sampleRate);const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return true}catch(e){ctx=null;return false}}
 function unlock(){if(!ensure())return;try{if(ctx.state==='suspended')void ctx.resume().catch(()=>{});}catch{}}
 function track(source){voices.add(source);source.onended=()=>voices.delete(source)}
 function tone(bus,t,n,d,vol,type='sine',end=null,attack=.009,release=.11){
  if(!ctx||!bus||muted||vol<=0)return;
  const o=ctx.createOscillator(),g=gain(.0001);o.type=type;o.frequency.setValueAtTime(hz(n),t);if(end!==null)o.frequency.exponentialRampToValueAtTime(hz(end),t+d*.88);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+Math.min(attack,d*.4));g.gain.exponentialRampToValueAtTime(.0001,t+d+release);
  o.connect(g);g.connect(bus);track(o);o.start(t);o.stop(t+d+release+.025);
 }
 function noise(t,d,vol,freq=1800,kind='bandpass',endFreq=freq){
  if(!ctx||muted||!noiseBuffer)return;const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=gain(.0001);s.buffer=noiseBuffer;s.loop=d>.7;f.type=kind;f.Q.value=kind==='bandpass'?.7:0;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(50,endFreq),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,vol),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f);f.connect(g);g.connect(fx);track(s);s.start(t);s.stop(t+d+.02);
 }
 function mallet(t,n,d,v){tone(music,t,n,d,v,'sine',null,.006,.16);tone(music,t,n+12,d*.34,v*.19,'sine',null,.004,.07);tone(music,t,n+19,d*.13,v*.06,'sine',null,.003,.03)}
 function scheduleBar(t,b){const score=scores[scoreIndex],beat=60/score.bpm,k=b%8,shift=[0,0,2,-2,3,-3,5,-5,7][worldLevel%9],c=score.chords[k].map(n=>n+shift),space=clamp(altitude/5,0,1),ground=1-space;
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
 function scheduleTitle(t,b){
  const beat=60/titleTempo,k=b%titleHarmony.length,c=titleHarmony[k],lift=k>=4&&k<=8;
  tone(music,t,c[0]-12,beat*3.15,.058,'sine',null,.082,.36);
  for(const n of c.slice(1,4)){tone(music,t+.055,n,beat*3.42,lift?.020:.014,'sine',null,.23,.50);tone(music,t+.16,n+12,beat*2.9,.006,'sine',null,.24,.49);}
  for(const [j,i] of [[0,0],[.5,1],[1.5,2],[2.25,3],[3,4],[3.5,2]]){
   if(!lift&&(j===.5||j===3.5))continue;
   mallet(t+j*beat,c[i]+12,beat*.39,lift?.038:.025);
  }
  for(const [j,n,d] of titleMelody[k]){
   const at=t+j*beat;mallet(at,n,d*beat,lift?.083:.073);
   tone(music,at+.11,n+12,d*beat*.53,.010,'sine',null,.045,.29);
   tone(music,at+beat*.68,n,d*beat*.52,.016,'sine',null,.023,.29);
  }
  if(lift){tone(music,t+.035,c[0]-12,.14,.052,'sine',c[0]-20,.008,.12);tone(music,t+beat*2.5,c[0]-12,.12,.036,'sine',c[0]-19,.008,.10);}
 }
 function tick(){
  if(!ctx||!running||muted||ctx.state!=='running')return;
  if(document.hidden){next=0;return}
  const now=ctx.currentTime;if(!next||next<now-.08)next=now+.08;
  while(next<now+.22){
   if(titleMode)scheduleTitle(next,bar++);else scheduleBar(next,bar++);
   next+=60/(titleMode?titleTempo:scores[scoreIndex].bpm)*4;
  }
 }
 function startTitle(gesture=false){
  if(gesture)unlock();
  if(muted||!ctx||titleMode)return;
  if(running)stop();
  titleMode=true;next=0;bar=0;fadeMusic(.29);start();
 }
 function stopTitle(){if(titleMode)stop()}
 function start(){if(!ensure())return;running=true;if(timer===null)timer=setInterval(tick,100);if(!muted)tick()}
 function fadeMusic(v){if(!ctx)return;const t=ctx.currentTime;music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(v,t,.08)}
 function stop(){speechActive=false;running=false;titleMode=false;next=0;bar=0;if(timer!==null){clearInterval(timer);timer=null}fadeMusic(.0001);for(const v of voices){try{v.stop(ctx.currentTime+.12)}catch{}}}
 function setAltitude(z){altitude=clamp(Number(z)||0,0,5)}
 function duck(){if(!ctx||!running||speechActive)return;let t=ctx.currentTime;duckUntil=Math.max(duckUntil,t+.7);music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(.10,t,.035);music.gain.setTargetAtTime(.25,duckUntil,.22)}
 function play(name,detail=0){
  if(!ctx||muted||ctx.state!=='running')return;const t=ctx.currentTime+.008;
  const s=(dt,n,d,v,type='sine',end=null)=>tone(fx,t+dt,n,d,v,type,end,.006,.07);
  switch(name){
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
 function setMuted(value){muted=!!value;try{localStorage.setItem('willena:bunny-fox:muted',muted?'1':'0')}catch{}if(ctx){const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(muted?0:.72,t,.025)}if(!muted){unlock();next=0;tick()}return muted}
 function onVisibility(){if(!ctx)return;if(document.hidden){try{void ctx.suspend().catch(()=>{})}catch{}next=0}else if(running&&!muted){unlock();next=0;tick()}}
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',onVisibility);
 function setSpeechActive(value){speechActive=!!value;if(running)fadeMusic(speechActive?.045:.25)}
 return {unlock,start(){stopTitle();fadeMusic(speechActive?.045:.25);start()},stop,startTitle,stopTitle,get titlePlaying(){return titleMode&&running},play,setAltitude,setWorld(level){worldLevel=Math.max(1,Number(level)||1);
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
