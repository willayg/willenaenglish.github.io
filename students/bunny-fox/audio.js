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
export function createBunnyAudio(){
 let ctx=null,master=null,music=null,fx=null,noiseBuffer=null,timer=null,next=0,bar=0,altitude=0,worldLevel=1,running=false,muted=false,duckUntil=0,speechActive=false,voices=new Set();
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
 function scheduleBar(t,b){const k=b%8,shift=[0,0,2,-2,3,-3,5,-5,7][worldLevel%9],c=chords[k].map(n=>n+shift),space=clamp(altitude/5,0,1),ground=1-space;
  for(let i=0;i<8;i++){const n=c[[0,2,1,3,0,1,2,3][i]]+(i%4===3?12:0);mallet(t+i*beat/2,n,beat*(.25+.55*space),.035*(.55+ground*.45));}
  for(const [i,pitch,d] of melody[k]){const n=pitch+shift;if(space>.66&&i%2!==0&&d<.6)continue;mallet(t+i*beat/2,n,d*beat,.075*(1-.28*space));if(space>.3)tone(music,t+i*beat/2+.065,n+12,d*beat,.013*space,'sine',null,.045,.35);}
  tone(music,t,c[0]-12,beat*(1.3+space),.055*ground+.018,'sine',null,.025,.15);
  tone(music,t+beat*2,c[0]-12,beat*1.3,.04*ground,'triangle',null,.018,.12);
  for(const n of c.slice(1))tone(music,t,n+12,beat*3.75,.012+.03*space,'sine',null,.3,.65);
 }
 function tick(){if(!ctx||!running||muted||ctx.state!=='running')return;if(document.hidden){next=0;return}const now=ctx.currentTime;if(!next||next<now-.08)next=now+.08;while(next<now+.22){scheduleBar(next,bar++);next+=beat*4}}
 function start(){if(!ensure())return;running=true;if(timer===null)timer=setInterval(tick,100);if(!muted)tick()}
 function fadeMusic(v){if(!ctx)return;const t=ctx.currentTime;music.gain.cancelScheduledValues(t);music.gain.setTargetAtTime(v,t,.08)}
 function stop(){speechActive=false;running=false;next=0;bar=0;if(timer!==null){clearInterval(timer);timer=null}fadeMusic(.0001);for(const v of voices){try{v.stop(ctx.currentTime+.12)}catch{}}}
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
 return {unlock,start(){fadeMusic(speechActive?.045:.25);start()},stop,play,setAltitude,setWorld(level){worldLevel=Math.max(1,Number(level)||1)},setMuted,setSpeechActive,get muted(){return muted}};
}
