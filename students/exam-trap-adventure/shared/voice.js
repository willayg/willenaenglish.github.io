/* Shared prerecorded dialogue player. No browser TTS, no runtime generation.
   Observe visible lines every frame; play only while current, once per run. */
(function(global){
'use strict';
const root=new URL('../',document.currentScript.src);
const preferenceKey='examtrap-voices';
// Dialogue is part of the story: enabled unless the player explicitly muted it.
let voiceEnabled=true;try{voiceEnabled=localStorage.getItem(preferenceKey)!=='off'}catch(_){}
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
const manifests={sunrise:{"yerin|안녕하세요!":"voices/yerin-hello-v2.mp3","mom|우리 딸 최고야! 예린아, 파이팅!":"voices/mom-01.mp3","mom|김밥 먹어야지! 많이 먹고 가!":"voices/mom-02.mp3","mom|공부 좀 더 많이 했으면 좋았을 텐데…":"voices/mom-03.mp3","mom|아일랜드 식탁 위에 김밥 올려놨어!":"voices/mom-04.mp3","mom|식탁 위에 김밥 올려놨어!":"voices/mom-04-siktak.mp3","mom|오늘 기말고사인데… 준비물은 다 챙겼니?":"voices/mom-05.mp3","mom|천천히 꼭꼭 씹어! 체하면 어떡해!":"voices/mom-06.mp3","mom|괜찮아, 긴장하지 마! 넌 할 수 있어!":"voices/mom-07.mp3","mom|문제 끝까지 읽고! 답 다시 확인하고!":"voices/mom-08.mp3","mom|아휴, 벌써 이 시간이네. 늦지 않게 뛰어!":"voices/mom-late.mp3","mom|시험 잘 보고 와! 사랑해, 우리 딸!":"voices/mom-10.mp3","maintenance|왕이 넘어지면? 킹콩!":"voices/maintenance-kingkong.mp3","maintenance|소가 웃으면? 우하하!":"voices/maintenance-02.mp3","maintenance|오리가 얼면? 언덕!":"voices/maintenance-03.mp3","maintenance|자동차가 놀라면? 카놀라유!":"voices/maintenance-04.mp3","maintenance|세상에서 가장 뜨거운 바다는? 열바다!":"voices/maintenance-05.mp3","maintenance|사과가 웃으면? 풋사과!":"voices/maintenance-06.mp3"},villa:{"jihoon-grandma|아이고, 우리 강아지! 잘 잤어?":"voices/grandma-01.mp3","jihoon-grandma|국 더 줄까? 많이 먹어야지!":"voices/grandma-02.mp3","jihoon-grandma|아이고, 잘한다! 우리 지훈이 최고야!":"voices/grandma-03.mp3","jihoon-grandma|시험은 그냥 보고 와. 우리 지훈이는 원래 최고야!":"voices/grandma-04.mp3","jihoon-neighbour|나 때는 학교까지 한 시간씩 걸어갔어!":"voices/neighbour-01.mp3","jihoon-neighbour|나 때는 학교까지 산을 두 개나 넘어갔어!":"voices/neighbour-02.mp3","jihoon-neighbour|요즘 애들은 참 편하게 살아.":"voices/neighbour-03.mp3","jihoon-neighbour|그럴 힘 있으면 공부나 해라.":"voices/neighbour-04.mp3","jihoon-neighbour|나 때는 연필 한 자루로 일 년을 버텼어!":"voices/neighbour-05.mp3","jihoon-neighbour|계단은 걸어 내려가라고 있는 거야!":"voices/neighbour-06.mp3","jihoon-neighbour|저러다가 무릎 나가지.":"voices/neighbour-07.mp3","jihoon-neighbour|에휴, 나중에 내 나이 돼 봐라.":"voices/neighbour-08.mp3","jihoon-neighbour|시험 보는 게 뭐가 그렇게 대단해?":"voices/neighbour-09.mp3","jihoon-neighbour|가방은 등에 메는 거지, 날리는 게 아니야!":"voices/neighbour-10.mp3","jihoon-neighbour|아침부터 별짓을 다 하네.":"voices/neighbour-11.mp3","jihoon-neighbour|나 때는 저런 거 할 시간도 없었어.":"voices/neighbour-12.mp3","jihoon-neighbour|쯧쯧… 그래도 인사는 잘하네.":"voices/neighbour-13.mp3","jihoon-neighbour|녀석… 그래도 시험 잘 봐라.":"voices/neighbour-14.mp3","jihoon-neighbour|요즘 애들은 다리가 있는데 왜 뛰어다녀?":"voices/neighbour-15.mp3","jihoon-neighbour|나 때는 시험 못 보면 집에 들어가지도 못했어.":"voices/neighbour-16.mp3","jihoon-neighbour|에휴… 세상 참 좋아졌어.":"voices/neighbour-17.mp3"},'market-arcade':{'fruit-seller|귤 한 봉지에 오천 원!':'voices/fruit-bag.mp3','side-dish-seller|학생, 반찬 좀 먹어 봐!':'voices/side-dish.mp3'},danji:Object.fromEntries(Object.entries(danji).map(([k,v])=>[k,'danji/voices/'+v+'.mp3'])),subway:Object.fromEntries(subway.map(k=>[k,'subway/voices/'+(k==='cleaner_warning'?'cleaner_warning_panicked':k+'_v4')+'.mp3']))};

// Level data only. Paths are always relative to the game root.
manifests['bus-chase']={
 'jihoon-missed-bus':'lab/voices/jihoon-missed-bus.mp3',
 'jihoon-greet-jimin':'lab/voices/jihoon-greet-jimin.mp3',
 'jimin-study':'lab/voices/jimin-study.mp3',
 'jihoon-reply':'lab/voices/jihoon-reply.mp3',
 'mother-panic':'lab/voices/mother-panic.mp3',
 'mother-thanks':'lab/voices/mother-thanks-v2.mp3',
 'jihoon-no-problem':'lab/voices/jihoon-no-problem.mp3'
};
manifests['runaway-bus']={
 'yerin-bus-hello':'voices/yerin-hello-v2.mp3',
 ...Object.fromEntries(['runaway-announcement','runaway-late','runaway-exam','runaway-exam-answer','runaway-arrival','runaway-goodluck','runaway-time'].map(id=>[id,'lab/voices/'+id+'.mp3']))
};
manifests['killer-exam']={"intro-0":"lab/voices/school11-intro-0-v2.mp3","intro-1":"lab/voices/school11-intro-1-v2.mp3","intro-2":"lab/voices/school11-intro-2-v2.mp3","intro-3":"lab/voices/school11-intro-3-v2.mp3","question-4-student":"lab/voices/school11-question-4-student.mp3","question-4-0":"lab/voices/school11-question-4-0-v2.mp3","question-6-0":"lab/voices/school11-question-6-0-v2.mp3","question-7-0":"lab/voices/school11-question-7-0-v2.mp3","question-10-0":"lab/voices/school11-question-10-0-v3.mp3","question-11-0":"lab/voices/school11-question-11-0-v2.mp3","question-12-0":"lab/voices/school11-question-12-0-v2.mp3","question-13-jimin":"lab/voices/school11-question-13-jimin.mp3","question-13-jihoon":"lab/voices/school11-question-13-jihoon.mp3","question-13-0":"lab/voices/school11-question-13-0-v2.mp3","question-14-0":"lab/voices/school11-question-14-0-v2.mp3","question-15-0":"lab/voices/school11-question-15-0-v2.mp3","ending-teacher-0":"lab/voices/school11-ending-teacher-0-v2.mp3","ending-teacher-1":"lab/voices/school11-ending-teacher-1-v2.mp3"};
manifests['school-escape']={"school12a-leave-01":"lab/voices/school12-voice-leave-01-v3.mp3","school12a-leave-02":"lab/voices/school12-voice-leave-02-v2.mp3","school12a-door":"lab/voices/school12-voice-door-v3.mp3","school12a-warning":"lab/voices/school12-voice-warning-v2.mp3","school12a-retreat":"lab/voices/school12-voice-retreat-v2.mp3","school12a-hello":"lab/voices/school12-voice-hello-v2.mp3","school12a-reply":"lab/voices/school12-voice-reply-v2.mp3","school12a-stairs":"lab/voices/school12-voice-stairs-v3.mp3","school12a-roof":"lab/voices/school12-voice-roof-v2.mp3","school12a-teacher-check":"lab/voices/school12-voice-teacher-check.mp3","school12a-girls-check":["lab/voices/school12-voice-girls-check-yerin-v2.mp3","lab/voices/school12-voice-girls-check-subin-v2.mp3"],"school12a-helicopter":"lab/voices/school12-voice-helicopter-v3.mp3","school12a-board":"lab/voices/school12-voice-board-v3.mp3","school12a-ending-01":"lab/voices/school12-voice-ending-01-v3.mp3","school12a-ending-05":"lab/voices/school12-voice-ending-05.mp3","school12a-ending-02":"lab/voices/school12-voice-ending-02-v2.mp3","school12a-ending-03":"lab/voices/school12-voice-ending-03-v2.mp3","school12a-ending-04":"lab/voices/school12-voice-ending-04-v2.mp3","school12a-teacher-stop":"lab/voices/school12-voice-teacher-stop.mp3","school12a-teacher-check-v2":"lab/voices/school12-voice-teacher-check-v2.mp3","school12a-teacher-dismiss":"lab/voices/school12-voice-teacher-dismiss.mp3","school12a-teacher-huh-yerin":"lab/voices/school12-voice-teacher-huh-yerin.mp3","school12a-teacher-huh-subin":"lab/voices/school12-voice-teacher-huh-subin.mp3","school12a-teacher-yes-yerin":"lab/voices/school12-voice-teacher-yes-yerin.mp3","school12a-teacher-yes-subin":"lab/voices/school12-voice-teacher-yes-subin.mp3","school12a-teacher-bye-yerin":"lab/voices/school12-voice-teacher-bye-yerin.mp3","school12a-teacher-bye-subin":"lab/voices/school12-voice-teacher-bye-subin.mp3"};
manifests['school-escape-boys']={"school12b-0-01":"lab/voices/school12b-0-01.mp3","school12b-0-02":"lab/voices/school12b-0-02.mp3","school12b-1-01":"lab/voices/school12b-1-01.mp3","school12b-2-01":"lab/voices/school12b-2-01.mp3","school12b-3-01":"lab/voices/school12b-3-01.mp3","school12b-4-01":"lab/voices/school12b-4-01.mp3","school12b-5-01":"lab/voices/school12b-5-01.mp3","school12b-6-01":"lab/voices/school12b-6-01.mp3","school12b-7-01":"lab/voices/school12b-7-01.mp3","school12b-8-01":"lab/voices/school12b-8-01.mp3","school12b-9-01":"lab/voices/school12b-9-01.mp3","school12b-10-01":"lab/voices/school12b-10-01.mp3","school12b-11-01":"lab/voices/school12b-11-01.mp3","school12b-reunion-01":"lab/voices/school12b-reunion-01.mp3","school12b-reunion-02":"lab/voices/school12b-reunion-02.mp3","school12b-reunion-03":"lab/voices/school12b-reunion-03.mp3","school12b-reunion-04":"lab/voices/school12b-reunion-04-test.mp3","school12b-reunion-05":"lab/voices/school12b-reunion-05.mp3","school12b-reunion-06":"lab/voices/school12b-reunion-06.mp3","school12b-reunion-07":"lab/voices/school12b-reunion-07.mp3","school12b-reunion-08":"lab/voices/school12b-reunion-08.mp3","school12b-reunion-09":"lab/voices/school12b-reunion-09.mp3","school12b-reunion-10":"lab/voices/school12b-reunion-10.mp3","school12b-reunion-11":"lab/voices/school12b-reunion-11.mp3","school12b-reunion-12":"lab/voices/school12b-reunion-12.mp3","school12b-ending-01":"lab/voices/school12b-ending-01.mp3","school12b-ending-02":"lab/voices/school12b-ending-02.mp3","school12a-hello":"lab/voices/school12-voice-hello-v2.mp3","school12a-reply":"lab/voices/school12-voice-reply-v2.mp3","school12b-music-01":"lab/voices/school12b-music-01.mp3","school12b-music-02":"lab/voices/school12b-music-02-annoyed.mp3","school12b-music-03":"lab/voices/school12b-music-03-apology.mp3","school12b-office-01":"lab/voices/school12b-office-01.mp3","school12b-office-02":"lab/voices/school12b-office-02.mp3","school12b-office-03":"lab/voices/school12b-office-03.mp3"};
const effectAssets={'killer-exam':{"exam-birds":{"path":"lab/voices/school11-sfx-birds.mp3","target":0.09},"exam-thunder":{"path":"lab/voices/school11-sfx-thunder.mp3","target":0.16},"exam-ufo":{"path":"lab/voices/school11-sfx-ufo.mp3","target":0.11},"exam-rotor":{"path":"lab/voices/school11-sfx-rotor.mp3","target":0.12},"exam-impact":{"path":"lab/voices/school11-sfx-impact.mp3","target":0.15},"exam-roar":{"path":"lab/voices/school11-sfx-roar.mp3","target":0.13},"exam-siren":{"path":"lab/voices/school11-sfx-siren.mp3","target":0.1},"exam-electric":{"path":"lab/voices/school11-sfx-electric.mp3","target":0.08},"exam-bell":{"path":"lab/voices/school11-sfx-bell.mp3","target":0.12},"exam-groan":{"path":"lab/voices/school11-sfx-groan.mp3","target":0.1},"exam-morning-birds":{"path":"lab/voices/school11-sfx-morning-birds.mp3","target":0.07},"exam-distant-siren":{"path":"lab/voices/school11-sfx-siren.mp3","target":0.045}}};
effectAssets['school-escape']={"escape-glass-rattle":{"path":"lab/voices/school12-glass-rattle.mp3","target":0.095},"escape-glass-break":{"path":"lab/voices/school12-glass-break.mp3","target":0.19},"escape-alien-growl":{"path":"lab/voices/school12-alien-growl.mp3","target":0.1},"escape-alien-lunge":{"path":"lab/voices/school12-alien-lunge.mp3","target":0.12},"escape-alien-gallop":{"path":"lab/voices/school12-alien-gallop.mp3","target":0.09},"escape-alien-hit":{"path":"lab/voices/school12-alien-hit.mp3","target":0.14},"escape-alien-fall":{"path":"lab/voices/school12-alien-fall.mp3","target":0.1},"escape-distant-gunfire":{"path":"lab/voices/school12-distant-gunfire-v2.mp3","target":0.12},"escape-distant-soldiers":{"path":"lab/voices/school12-soldier-shouts.mp3","target":0.075},"escape-distant-siren":{"path":"lab/voices/school12-distant-siren.mp3","target":0.075},"school12-action-score":{"path":"lab/voices/school12-action-percussion.mp3","target":0.18},"escape-distant-soldier-evacuate":{"path":"lab/voices/school12-soldier-evacuate.mp3","target":0.052},"escape-distant-soldier-anyone":{"path":"lab/voices/school12-soldier-anyone.mp3","target":0.062},"escape-distant-soldier-clear":{"path":"lab/voices/school12-soldier-clear.mp3","target":0.071},"escape-distant-soldier-safe":{"path":"lab/voices/school12-soldier-safe.mp3","target":0.059},"escape-distant-soldier-medic":{"path":"lab/voices/school12-soldier-medic.mp3","target":0.052},"escape-distant-soldier-wait":{"path":"lab/voices/school12-soldier-wait.mp3","target":0.062},"escape-distant-soldier-radio":{"path":"lab/voices/school12-soldier-radio.mp3","target":0.071},"escape-distant-soldier-students":{"path":"lab/voices/school12-soldier-students.mp3","target":0.059},"escape-distant-soldier-surprise":{"path":"lab/voices/school12-soldier-surprise.mp3","target":0.052},"escape-distant-soldier-rescue":{"path":"lab/voices/school12-soldier-rescue.mp3","target":0.062},"escape-distant-soldier-chopper":{"path":"lab/voices/school12-soldier-chopper.mp3","target":0.071},"escape-distant-soldier-count":{"path":"lab/voices/school12-soldier-count.mp3","target":0.059}};
const ambienceProfiles={
 'school':{file:'ambience/school.mp3',target:.075,volume:.45},
 // Sparse, uneasy exterior sound through school walls. No school crowd
 // recording, no sustained siren, and no short repeating alarm cue.
 'school-invasion':{layers:[],environment:{threat:1,air:.11},loopSeconds:48,target:.075,volume:.82},
 'school-rescue-roof':{layers:[],environment:{threat:.65,rotor:.65,air:.28},loopSeconds:48,target:.105,volume:.72},
 'school-rescue-flight':{recording:'lab/voices/school12-ambience-flight.mp3',layers:[],environment:{rotor:1,air:.65},loopSeconds:24,target:.10,volume:.62},
 'review-street':{layers:[{file:'ambience/market.mp3',gain:.42,filter:.27},{file:'ambience/parking.mp3',gain:.10,filter:.18}],target:.075,volume:.40},
 'review-yard':{layers:[{file:'ambience/market.mp3',gain:.22,filter:.12}],target:.045,volume:.30},
 'subway-concourse':{file:'subway/ambience/concourse.mp3'},
 'subway-platform':{file:'subway/ambience/platform.mp3'},
 'subway-carriage':{file:'subway/ambience/carriage.mp3',volume:.72},
 'cbd-street':{layers:[{file:'ambience/market.mp3',gain:.38,filter:.32},{file:'ambience/parking.mp3',gain:.66,filter:.32}],motor:{hz:54,variation:11,noise:.28,highNoise:.18,tone:.018},target:.15},
 'cbd-fast':{layers:[{file:'ambience/parking.mp3',gain:.7,filter:.20}],motor:{hz:58,variation:8,noise:.60,highNoise:.22,tone:.032,harmonic:.012},target:.16},
 'bus-cabin':{layers:[{file:'ambience/parking.mp3',gain:.62,filter:.045}],motor:{hz:43,variation:2,noise:.45,highNoise:.012,tone:.045,harmonic:.012},target:.12}
};
async function decodeFile(ctx,path){const r=await fetch(new URL(path,root));if(!r.ok)throw Error('HTTP '+r.status);return ctx.decodeAudioData(await r.arrayBuffer())}
// Reusable layered ambience profile renderer. Used for any recorded bed plus
// filtered mechanical rumble; it contains no checkpoint/scene knowledge.
async function mixProfile(ctx,profile){
 const layers=await Promise.allSettled(profile.layers.map(async l=>({config:l,buffer:await decodeFile(ctx,l.file)})));
 const inputs=layers.filter(x=>x.status==='fulfilled').map(x=>{const {config,buffer}=x.value;return {config,buffer,channels:Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i)),normal:levelGain(buffer,.12,3),low:0}});
 const rate=ctx.sampleRate,length=Math.round(rate*(profile.loopSeconds||12)),out=ctx.createBuffer(1,length,rate),data=out.getChannelData(0),m=profile.motor||{},e=profile.environment||{};
 let seed=91289,low=0,high=0,phase=0,rumble=0,air=0,band=0,distantLow=0,distantMid=0;
 const distantShots=[2.7,3.02,5.4,11.8,12.04,12.48,19.2,19.48,23.1,31.4,34.6,34.82,35.15,43.3,43.61],distantAlarms=[[7.4,2.4,365],[26.5,2.8,295],[40.1,1.7,325]],distantGroans=[];
 for(let i=0;i<length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=seed/4294967296*2-1,t=i/rate;
  low+=.009*(noise-low);high+=.16*(noise-high);phase+=2*Math.PI*((m.hz||45)+(m.variation||0)*Math.cos(2*Math.PI*t/6))/rate;
  let value=low*(m.noise||0)+high*(m.highNoise||0)*(.3+.4*Math.pow(.5+.5*Math.cos(2*Math.PI*t/6),5))+Math.sin(phase)*(m.tone||0)+Math.sin(phase*2)*(m.harmonic||0);
  for(const l of inputs){const pos=Math.floor(t*l.buffer.sampleRate)%l.buffer.length;let x=0;for(const c of l.channels)x+=c[pos];l.low+=(l.config.filter||1)*(x/l.channels.length*l.normal-l.low);value+=l.low*l.config.gain}
  // A distant, muffled incident outside: scattered clusters with long gaps,
  // wall-filtered reports, faint echoes and rare short alarm calls.
  if(e.threat){
   distantLow+=.018*(noise-distantLow);distantMid+=.065*(noise-distantMid);
   const drift=.65+.20*Math.sin(2*Math.PI*t/24)+.10*Math.cos(2*Math.PI*t/8);
   value+=e.threat*(.035*distantLow*drift+.002*Math.sin(2*Math.PI*39*t)*drift);
   const gt=t;
   for(const hit of (e.recordedGunfire?[]:distantShots)){
    const d=gt-hit;
    if(d<0||d>2.8)continue;
    const atk=Math.min(1,d/.009),env=atk*Math.exp(-d*15);
    const echo=d>.22?.34*Math.exp(-(d-.22)*5):0;
    const tail=d>.47?.20*Math.exp(-(d-.47)*1.8):0;
    value+=e.threat*((.27*distantMid+.12*distantLow)*(env+echo+tail)+.012*Math.sin(2*Math.PI*(81*d-18*d*d))*env);
   }
   for(const [begin,len,pitch] of distantAlarms){
    const d=gt-begin;if(d<0||d>len)continue;
    const fade=Math.min(1,d/.24,(len-d)/.36),pulse=.35+.65*Math.pow(.5+.5*Math.sin(2*Math.PI*1.4*d),3);
    value+=e.threat*.032*fade*pulse*(Math.sin(2*Math.PI*pitch*d+2.4*Math.sin(d*3))+.22*Math.sin(4*Math.PI*pitch*d));
   }
   // A very faint distant, unidentifiable creature / wind resonance.
   for(const begin of distantGroans){
    const d=t-begin;if(d<0||d>2.8)continue;
    const env=Math.pow(Math.sin(Math.PI*d/2.8),2);
    value+=e.threat*env*(.010*Math.sin(2*Math.PI*(64*d-5*d*d)+1.6*Math.sin(d*9))+.045*distantLow);
   }
  }
  // Engine rumble and air pressure pulses. The rotor rhythm is continuous,
  // with a low blade beat and filtered broadband wash, not a motor beep.
  if(e.rotor||e.air){
   rumble+=.0019*(noise-rumble);air+=.027*(noise-air);band+=.18*(noise-band);
   const chop=Math.pow(.5+.5*Math.cos(2*Math.PI*6*t),3);
   const gust=.72+.18*Math.sin(2*Math.PI*t/6)+.10*Math.sin(2*Math.PI*t/8+.6);
   value+=(e.rotor||0)*(.32*rumble+.041*Math.sin(2*Math.PI*48*t)*(.62+.38*chop)+.020*Math.sin(2*Math.PI*72*t)*chop+.16*air*chop+.085*(band-air)*chop);
   value+=(e.air||0)*gust*(.31*air+.065*(band-air));
  }
  data[i]=value;
 }
 const edge=Math.floor(rate*.12);
 if(profile.environment){
  // Blend the recorded/noise boundary without a silence dip each loop.
  const first=data[0],last=data[length-1];
  for(let i=0;i<edge;i++){const u=1-i/edge,w=u*u*(3-2*u);data[i]+=(last-first)*.5*w;data[length-1-i]+=(first-last)*.5*w;}
 }else for(let i=0;i<edge;i++){const w=i/edge;data[i]*=w;data[length-1-i]*=w}
 return out;
}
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
 const cache=new Map(),loading=new Map(),retry=new Map(),retiring=new Set();let current=null,context=null;
 function load(name){const ctx=getContext();if(!ctx||!name||cache.has(name)||Date.now()<(retry.get(name)||0))return;if(loading.has(name))return loading.get(name);
 const profile=ambienceProfiles[name]||{file:'ambience/'+name+'.mp3'};
 const p=(profile.recording?decodeFile(ctx,profile.recording).catch(()=>mixProfile(ctx,profile)):profile.layers?mixProfile(ctx,profile):decodeFile(ctx,profile.file)).then(async buffer=>{if(!profile.environment?.threat)return buffer;const gun=await decodeFile(ctx,'lab/voices/school12-distant-gunfire-v2.mp3').catch(()=>null);const battle=await mixProfile(ctx,{...profile,environment:{...profile.environment,recordedGunfire:!!gun}});const soldier=await decodeFile(ctx,'lab/voices/school12-soldier-shouts.mp3').catch(()=>null);const mixed=ctx.createBuffer(1,battle.length,battle.sampleRate),dest=mixed.getChannelData(0),extra=battle.getChannelData(0),base=buffer.getChannelData(0);const call=soldier?.getChannelData(0),strength=profile.environment.threat;const gunData=gun?.getChannelData(0),gunGain=gun?levelGain(gun,.11,3):0;let gunLow=0,filtered=0;for(let i=0;i<dest.length;i++){const t=i/mixed.sampleRate;let v=extra[i]*.85;if(gunData){let sample=0;for(const start of [1.5,17,32]){const d=t-start;if(d>=0&&d<gun.duration)sample+=(gunData[Math.floor(d*gun.sampleRate)]||0)*Math.min(1,d/.025,(gun.duration-d)/.3); }gunLow+=.16*(sample-gunLow);v+=gunLow*gunGain*1.25*strength;}if(call){for(const start of [5.5,19.8,36.5]){const d=t-start;if(d>=0&&d<soldier.duration){const p=Math.floor(d*soldier.sampleRate);filtered+=.065*((call[p]||0)-filtered);v+=filtered*.32*strength*Math.min(1,d/.12,(soldier.duration-d)/.2)}}}dest[i]=Math.max(-1,Math.min(1,v))}return mixed}).then(buffer=>{cache.set(name,{buffer,gain:levelGain(buffer,profile.target||.17),volume:profile.volume??.65});retry.delete(name)}).catch(e=>{retry.set(name,Date.now()+15000);console.warn('ExamTrap ambience:',name,e.message)}).finally(()=>loading.delete(name));loading.set(name,p);return p;
 }
 function retire(old,immediate){retiring.add(old);try{const t=old.ctx.currentTime;old.gain.gain.cancelScheduledValues(t);if(immediate)old.gain.gain.setValueAtTime(0,t);else old.gain.gain.setTargetAtTime(.0001,t,.14);old.source.stop(t+(immediate?.01:.7))}catch(_){}}
 function stop(immediate=false){if(current){const old=current;current=null;retire(old,immediate)}if(immediate)for(const old of retiring)retire(old,true)}
 function tick(){const ctx=getContext(),out=getOutput(),name=enabled()&&!document.hidden?desired():null;
 if(!name||!ctx||!out||ctx.state!=='running'){stop(true);return}
 if(context!==ctx){stop(true);context=ctx;}
 load(name);const item=cache.get(name);if(!item)return;
 const target=item.gain*(isSpeaking()?.24:item.volume);
 if(current?.name!==name){try{const source=ctx.createBufferSource(),gain=ctx.createGain(),comp=compressor(ctx,out,-24,2.5);source.buffer=item.buffer;source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(comp);source.onended=()=>{for(const a of retiring)if(a.source===source)retiring.delete(a);source.disconnect();gain.disconnect();comp.disconnect()};stop();current={name,source,gain,ctx,target};gain.gain.setTargetAtTime(target,ctx.currentTime,.16);source.start()}catch(e){console.warn('ExamTrap ambience playback',e.message)}}
 else if(Math.abs(current.target-target)>.001){current.target=target;current.gain.gain.setTargetAtTime(target,ctx.currentTime,isSpeaking()?.07:.25)}
 }
 return {tick,stop,preload:names=>Promise.all(names.map(load))};
}
function create({level,getContext,getOutput,enabled=()=>true,getAmbience=()=>null,manifest=manifests[level]||{},getVoiceEnabled=()=>voiceEnabled}){
 const buffers=new Map(),loads=new Map(),retry=new Map(),spoken=new Set(),pending=new Map(),missing=new Map();
 let active=null,epoch=0,lastEnd=-Infinity,voiceBus=null,busContext=null,busOutput=null;
 const ambient=createAmbience({getContext,getOutput,enabled,desired:getAmbience,isSpeaking:()=>!!active});
 // Only request recordings currently installed; keep the remaining manifest keys for the full pack.
 const installedNeighbour=new Set([1,...Array.from({length:14},(_,i)=>i+3)].map(n=>'voices/neighbour-'+String(n).padStart(2,'0')+'.mp3'));
 function load(id){if(id.startsWith('jihoon-neighbour|')&&!installedNeighbour.has(manifest[id]))return;const ctx=getContext();if(!ctx||!manifest[id]||buffers.has(id)||Date.now()<(retry.get(id)||0))return;if(loads.has(id))return loads.get(id);
 const paths=Array.isArray(manifest[id])?manifest[id]:[manifest[id]];
 const job=Promise.all(paths.map(path=>decodeFile(ctx,path))).then(parts=>{
  if(parts.length===1)return parts[0];
  // Mix simultaneous dialogue offline in the same shared voice buffer.
  const rate=ctx.sampleRate,shift=Math.round(rate*.07),length=Math.max(...parts.map((b,i)=>b.length+i*shift)),out=ctx.createBuffer(1,length,rate),d=out.getChannelData(0);
  parts.forEach((b,i)=>{const gain=levelGain(b,.18,3)*.68,channels=Array.from({length:b.numberOfChannels},(_,k)=>b.getChannelData(k));for(let n=0;n<b.length;n++){let v=0;for(const a of channels)v+=a[n];d[n+i*shift]+=v/channels.length*gain;}});
  return out;
 }).then(b=>{buffers.set(id,b);retry.delete(id)}).catch(e=>{retry.set(id,Date.now()+10000);console.warn('ExamTrap voice asset:',id,e.message)}).finally(()=>loads.delete(id));loads.set(id,job);return job;}
 function preload(){if(!getVoiceEnabled())return Promise.resolve();return Promise.all(Object.keys(manifest).map(load))}
 function observe(speaker,line,priority=0,offset=0){const id=line===undefined?speaker:key(speaker,line);if(!manifest[id]){if(missing.size<500)missing.set(id,{speaker,line:normalize(line),level});return false}if(!getVoiceEnabled()||!enabled()||spoken.has(id)||active?.id===id)return false;
 pending.set(id,{id,seen:performance.now(),priority,offset});load(id);return true;}
 function tick(now=performance.now()){ambient.tick();for(const [id,p] of pending)if(now-p.seen>350)pending.delete(id);const ctx=getContext(),out=getOutput();if(!enabled()||document.hidden){stop();return}if(!getVoiceEnabled()){stopVoice();return}if(!ctx||!out||ctx.state!=='running')return;
 const p=[...pending.values()].filter(p=>buffers.has(p.id)&&!spoken.has(p.id)).sort((a,b)=>b.priority-a.priority)[0];if(!p)return;
 if(active){if(p.priority<3||p.priority<=active.priority)return;const old=active;active=null;epoch++;try{old.source.stop()}catch(_){}lastEnd=-Infinity;}
 if(p.priority<3&&now-lastEnd<250)return;
 let source;try{const buffer=buffers.get(p.id),offset=Math.max(0,p.offset||0);if(offset>=buffer.duration){spoken.add(p.id);pending.delete(p.id);return}source=ctx.createBufferSource();source.buffer=buffer;const gain=ctx.createGain();gain.gain.value=levelGain(source.buffer,.34,5)*1.35;if(!voiceBus||busContext!==ctx||busOutput!==out){voiceBus=compressor(ctx,out,-18,3);busContext=ctx;busOutput=out}source.connect(gain);gain.connect(voiceBus);const run=epoch;active={id:p.id,source,priority:p.priority};source.onended=()=>{source.disconnect();gain.disconnect();if(run!==epoch||active?.source!==source)return;active=null;lastEnd=performance.now();};source.start(0,offset);spoken.add(p.id);pending.delete(p.id)}catch(e){active=null;console.warn('ExamTrap voice playback:',p.id,e.message)}}
 function stopVoice(reset=false){epoch++;if(active){const v=active;active=null;try{v.source.stop()}catch(_){}}pending.clear();lastEnd=-Infinity;if(reset)spoken.clear();}
 function stop(reset=false){ambient.stop(true);stopVoice(reset);}
 global.addEventListener('examtrap-voices-change',()=>{if(getVoiceEnabled()){preload()}else{stopVoice();ambient.tick()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});global.addEventListener('pagehide',()=>stop());
 // Explicit opt-in replay for interactive characters; ordinary automatic dialogue stays once per run.
 function allowReplay(speaker,line){const id=key(speaker,line);if(active?.id===id)return false;spoken.delete(id);pending.delete(id);return true;}
 function cueState(id){return active?.id===id?'playing':spoken.has(id)?'ended':!manifest[id]||retry.has(id)?'unavailable':loads.has(id)?'loading':buffers.has(id)?'ready':'idle'}
 function replayCue(id){if(active?.id===id)stopVoice();spoken.delete(id);pending.delete(id)}
 function sync(id,offset=0){if(active&&active.id!==id)stopVoice();for(const k of pending.keys())if(k!==id)pending.delete(k);if(id)observe(id,undefined,3,offset);tick()}
 return {preload,observe,tick,stop,stopVoice,stopAmbience:()=>ambient.stop(true),sync,allowReplay,cueState,replayCue,preloadAmbience:ambient.preload,reset:()=>stop(true),active:()=>!!active,report:()=>({level,recorded:Object.keys(manifest),played:[...spoken],missing:[...missing.values()],failed:[...retry.keys()]})};
}
// Shared designer / cutscene timeline adapter. Callers supply only cue IDs,
// current environment, and elapsed clip offset; no local audio graphs.
// Shared school invasion: intermittent recorded distant sounds, no looping bed.
function createSchoolBattleCues(){let next=0,serial=0,last=null,bag=[],effects=[];
 const soldiers=["escape-distant-soldiers","escape-distant-soldier-evacuate","escape-distant-soldier-anyone","escape-distant-soldier-clear","escape-distant-soldier-safe","escape-distant-soldier-medic","escape-distant-soldier-wait","escape-distant-soldier-radio","escape-distant-soldier-students","escape-distant-soldier-surprise","escape-distant-soldier-rescue","escape-distant-soldier-chopper","escape-distant-soldier-count"],other=['escape-distant-gunfire','escape-distant-gunfire','escape-distant-siren'];
 const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 function pickSoldier(){if(!bag.length){bag=shuffle(soldiers);if(bag[0]===last)[bag[0],bag[1]]=[bag[1],bag[0]]}return bag.shift()}
 return (now,active,speaking=false)=>{
  if(!active){next=0;return []}
  if(!next)next=now+1600+Math.random()*2500;
  if(now<next)return [];
  if(speaking){next=now+700+Math.random()*600;return []}
  if(!effects.length)effects=shuffle(['soldier','soldier',...other]);
  let name=effects.shift();if(name==='soldier')name=pickSoldier();
  if(name===last){name=pickSoldier()}
  last=name;next=now+6500+Math.random()*6500;
  return [{id:'distant-battle-'+(++serial),name,gain:.78+Math.random()*.35}];
 };
}
function createTimeline({level,effectLevel=level,ambience=[],getEnabled=()=>true,getVoiceEnabled=voicesEnabled,manifest=manifests[level]||{},preloadVoices=true,defaultMusic=null,introMusic=null,defaultMusicGain=.7}){
 const state={soundOn:true,audio:null,master:null,noiseBuffer:null};const effects=global.ExamTrapAudio.create(state);
 let enabled=false,environment=null;const fired=new Set();
 const player=create({level,getContext:()=>state.audio,getOutput:()=>state.master,enabled:()=>enabled&&getEnabled(),getVoiceEnabled,manifest,getAmbience:()=>environment});
 async function prepare(){
  state.soundOn=!!getEnabled();if(!state.soundOn)return player.report();
  await effects.unlockAudio();if(!state.audio||state.audio.state!=='running')throw Error('Audio blocked; press Play again');
  await Promise.all([preloadVoices?player.preload():Promise.resolve(),player.preloadAmbience(ambience),effects.preloadRecordings?.(effectAssets[effectLevel]||{},root),defaultMusic?effects.preloadMusic(defaultMusic):Promise.resolve(),introMusic?effects.preloadMusic(introMusic):Promise.resolve()]);return player.report()
 }
 function feedback(name){
  state.soundOn=!!getEnabled();if(!state.soundOn)return Promise.resolve(false);
  const wasBlocked=state.audio?.state!=='running',pending=effects.feedback(name);
  if(wasBlocked)pending.then(played=>{if(played&&getEnabled())return prepare()}).catch(()=>{});
  return pending;
 }
 function stop(reset=false){enabled=false;environment=null;player.stop(reset);effects.stopRecorded?.();effects.stopMotor();effects.score?.(null,0);if(reset)fired.clear()}
 function tick({playing,ambience:bed=null,voice=null,offset=0,effect=null,motor=0,music=defaultMusic,beat=0,musicGain=defaultMusic?defaultMusicGain:1}){
  enabled=!!playing&&getEnabled();state.soundOn=!!getEnabled();environment=enabled?bed:null;
  if(!enabled){player.stop();effects.stopRecorded?.();effects.stopMotor();effects.score?.(null,0);return}
  player.sync(voice,offset);
  effects.motorLevel(motor);effects.score?.(music,beat,musicGain*((voice&&getVoiceEnabled()||player.active())?.25:1));
  for(const cue of Array.isArray(effect)?effect:effect?[effect]:[]){const id=typeof cue==='string'?cue:cue.id,name=typeof cue==='string'?cue:cue.name;if(id&&!fired.has(id)){fired.add(id);effects.sfx(name,typeof cue==='string'?1:cue.gain??1)}}
 }
 return {prepare,feedback,stop,tick,resetVoice:()=>player.stopVoice(true),report:player.report,active:player.active,cueState:player.cueState,replayCue:player.replayCue}
}
global.ExamTrapVoice={create,createTimeline,createSchoolBattleCues,manifests,ambienceProfiles,key,levelGain,compressor,voicesEnabled,setVoicesEnabled};
})(window);
