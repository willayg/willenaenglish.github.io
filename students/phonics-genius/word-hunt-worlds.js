// Two authored visual worlds sharing Frozen Portal's tested navigation graph.
// Nothing here changes jumping, selection, carry-back, save or progression.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
import {buildWordHuntScenery} from './word-hunt-scenery.js?v=2';
const {platforms,links,height,locations}=frozenWorld;
const W=2300, TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,t)=>a+(b-a)*t;
const paletteMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const el=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const glow=(g,x,y,r,c,p=.4)=>{const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.13,c+'70');grad.addColorStop(1,c+'00');g.save();g.globalAlpha=p;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const TOMB={id:'tombs',top:'#12152f',mid:'#363451',bottom:'#6c557a',topEnd:'#272143',midEnd:'#63577f',bottomEnd:'#ae7b86',far:['#282944','#393450','#53465e'],stone:'#63516f',dark:'#342a48',light:'#bb9ca9',rim:'#d6bdb5',gold:'#ffd98e',gems:['#ffd98e','#a6f1df','#eec1ef','#ffb4be'],growth:['The silent tombs','First flame','Lanterns awake','Golden threads','Runes shine','Hall of sparks','Fairy song','Rose lights','Living carvings','Moonflowers','Dancing lights','Star chambers','Golden vault','Tombs illuminated!']};
const ALIEN={id:'alien',top:'#221c39',mid:'#533753',bottom:'#a05a51',topEnd:'#36284d',midEnd:'#a95565',bottomEnd:'#ffad79',far:['#48314e','#6d4057','#97574e'],stone:'#925365',dark:'#4e2d48',light:'#db9a85',rim:'#f2b09c',gold:'#d4ffbc',gems:['#e4ffac','#75f1d5','#ffcd84','#eab7ff'],growth:['The silent sporelands','A pulse','Pods flicker','Tendrils wake','First spores','Amber glow','Living bridges','Strange blossoms','Spore dance','Lantern creatures','Coral rings','The sky blooms','The colony sings','Sporelands awake!']};
function living(p){
 let hits=[],actions=new Map(),clock=0;
 return {
 drawLife(g,stage,t,cx,cy,w,h){clock=t;hits=[];const visible=(x,y)=>x>=cx-60&&x<=cx+w+60&&y>=cy-60&&y<=cy+h+60;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,tt=reduced?0:t;
  for(let i=0;i<20+stage*5;i++){
   const x=(rand(i*17+1)*W+tt*(.009+rand(i)*.026))%W,y=90+(rand(i*13+4)*950+Math.sin(tt/1800+i)*22)%950;if(!visible(x,y))continue;
   const c=p.gems[i%4],a=.25+.56*(1+Math.sin(tt/650+i))*0.5;glow(g,x,y,10+stage*.8,c,a*.65);el(g,x,y,1.2+rand(i)*2,1.2+rand(i)*2,c+'b0');if(stage>6&&i%5===0){g.save();g.translate(x,y);g.rotate(tt/1500+i);path(g,'M0 -4L1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z',c);g.restore()}
  }
  for(let i=0;i<Math.min(7,Math.floor(stage/2)+2);i++){
   const pos=[510,830,1170,1480,1820,2040,2200][i],alt=[0,0,175,0,280,65,0][i],y=985-alt-Math.abs(Math.sin(tt/1300+i))*45,x=pos+Math.sin(tt/2200+i)*37;if(!visible(x,y))continue;
   const age=tt-(actions.get(i)??-10000),hop=age>=0&&age<950?Math.sin(age/950*Math.PI)*44:0,yy=y-hop,c=p.gems[i%4];g.save();g.translate(x,yy);
   if(p.id==='alien'){
    // Small jelly-like alien: buoyant pulsating membrane and independent legs.
    const pulse=1+.11*Math.sin(tt/220+i);g.scale(pulse,1/pulse);glow(g,0,-14,42,c,.25);
    for(let j=-1;j<=1;j++)line(g,'M'+(j*6)+' -9q'+(j*12+Math.sin(tt/120+j)*5)+' 10 '+(j*3)+' 18',c+'b0',2.7);
    if(i%3===0){path(g,'M-15 -9Q-19 -29 0 -36Q18 -28 15 -9Q0 1-15 -9Z',p.dark);path(g,'M-13 -11Q-15 -28 0 -33Q15 -26 13 -11Q0 -4-13 -11Z',c+'c0');el(g,-5,-21,3,3.9,p.dark);el(g,5,-21,3,3.9,p.dark);el(g,-4,-23,1.1,1.3,'#fff6dc');el(g,6,-23,1.1,1.3,'#fff6dc');line(g,'M-3 -13q3 3 6 0',p.dark,1.1);path(g,'M-10 -25Q0 -34 10 -25Q0 -27 -10 -25Z','#fff7d67a');}
    else if(i%3===1){for(const side of [-1,1]){g.save();g.scale(side*(.65+.35*Math.abs(Math.sin(tt/160))),1);path(g,'M0 -15Q14 -37 27 -24Q22 -8 0 -9Z',c+'80');g.restore()}el(g,0,-17,8,14,c+'cc');el(g,0,-25,3.8,5,p.dark);el(g,1,-27,1.4,1.4,'#fff4d0')}
    else{path(g,'M-11 -8Q-17 -23 -4 -28L-9 -37 0 -32 9 -37 4 -28Q17 -23 11 -8Z',c+'c0');el(g,-4,-19,2.3,2.3,p.dark);el(g,4,-19,2.3,2.3,p.dark);el(g,0,-13,2,1,p.dark)}
 
   }else{
    // Delicate fairy lights have a body and independently beating wings.
    glow(g,0,-12,37,c,.40);const flap=Math.max(.18,Math.abs(Math.sin(tt/105+i)));
    for(const side of [-1,1]){g.save();g.scale(side*flap,1);path(g,'M1 -11Q4 -30 17 -29Q25 -17 7 -8Q19 -1 10 6Q2 7 1 -11Z',c+'aa');line(g,'M2 -10Q8 -17 16 -25M3 -7Q8 -4 10 1','#fff0d880',.7);g.restore()}
    el(g,0,-10,4.5,9,c);el(g,0,-21,4.5,4.5,'#ffedc8');line(g,'M-3 -25q-3 -5 -8 -4M3 -25q3 -5 8 -4',c+'b0',1);el(g,0,-3,2.8,4,c);
   }
   g.restore();hits.push({i,x,y:yy-16});
  }
 },
 interactLife(x,y){const a=hits.find(h=>Math.hypot(h.x-x,h.y-y)<28);if(!a)return false;actions.set(a.i,clock);return true},
 resetLife(){hits=[];actions.clear()}
 };
}
function portal(p){
 const alien=p.id==='alien';
 const aperture='M-35 -8L-34 -101Q-25 -139 0 -151Q25 -139 34 -101L35 -8Z';
 return (g,t,stage,ready,word)=>{
  g.save();g.translate(300,1000);
  const c=p.gems[stage%4],pulse=.78+.22*Math.sin(t/530),light=ready?.95:.36+stage*.035;
  glow(g,0,-80,151,c,light*pulse);
  if(alien){
   // The arch is a living seed chamber with a rooted lower membrane and
   // luminous rib fibres, rather than a stone doorway with a colour swap.
   path(g,'M-85 0Q-65 -24 -60 -88Q-69 -126 -38 -155Q0 -190 39 -155Q68 -126 60 -88Q65 -24 85 0Z',p.dark);
   const sh=g.createLinearGradient(-70,-100,70,-100);sh.addColorStop(0,'#533047');sh.addColorStop(.3,'#bc7e89');sh.addColorStop(.6,'#9b5f70');sh.addColorStop(1,'#65425c');
   path(g,'M-75 -3Q-55 -38 -50 -88Q-57 -124 -31 -149Q0 -176 31 -149Q57 -124 50 -88Q55 -38 75 -3Z',sh);
   for(const side of [-1,1]){
    line(g,'M'+side*68+' -2Q'+side*42+' -43 '+side*48+' -85Q'+side*57+' -124 0 -172',p.light,4);
    path(g,'M'+side*53+' -89Q'+side*75+' -108 '+side*69+' -128Q'+side*46+' -121 '+side*42+' -110Z',p.stone);
    for(let j=0;j<4;j++){const y=-29-j*28,x=side*(52-j*2);el(g,x,y,4,7,p.dark);if(stage>=j||ready){el(g,x,y,2.6,4.2,c);if(ready||stage>5)glow(g,x,y,23,c,.43)}}
   }
   path(g,'M-73 0Q-63 -9 -53 -12Q-24 -5 0 -7Q24 -5 53 -12Q63 -9 73 0Z',p.light+'90');
  }else{
   // Ashlar voussoirs, recess, side columns and a gold keystone are all
   // integrated into a single monumental entrance.
   path(g,'M-80 2L-80 -14H-63V-103Q-49 -155 0 -181Q49 -155 63 -103V-14H80V2Z',p.dark);
   const sh=g.createLinearGradient(-60,-100,65,-100);sh.addColorStop(0,'#88768d');sh.addColorStop(.55,'#b09aaa');sh.addColorStop(1,'#5b506b');
   path(g,'M-72 -4H-56V-102Q-43 -149 0 -174Q43 -149 56 -102V-4H72Z',sh);
   path(g,'M-45 -6L-44 -102Q-32 -144 0 -163Q32 -144 44 -102L45 -6Z',p.dark);
   for(const side of [-1,1]){
    path(g,'M'+side*61+' -8L'+side*70+' -8 '+side*67+' -108 '+side*56+' -112Z',p.light);
    line(g,'M'+side*59+' -14V-104',p.dark,2.2);
    for(let j=0;j<4;j++)line(g,'M'+side*57+' '+(-19-j*22)+'h'+side*10,p.dark+'95',1.4);
    for(let j=0;j<4;j++){const y=-107-j*14,xx=side*(55-j*j*2.6);line(g,'M'+xx+' '+y+'l'+side*9+' -6',p.dark+'b0',1.7)}
    el(g,side*62,-116,6,10,p.gems[side<0?0:1]);
    glow(g,side*62,-116,31,p.gems[side<0?0:1],.48);
   }
   path(g,'M-11 -151L0 -173 11 -151 0 -139Z',p.gold);path(g,'M0 -171L0 -141 9 -151Z','#c7996a');
   path(g,'M-80 0H80L72 -7H-72Z','#baa4b3');line(g,'M-63 -7H63','#efd6c1',1.5);
  }
  const grd=g.createLinearGradient(0,-151,0,-7);grd.addColorStop(0,c+(ready?'dd':'63'));grd.addColorStop(.42,p.dark);grd.addColorStop(1,p.top);path(g,aperture,grd);
  // Animated aurora ripples stay within the gate's own opening.
  g.save();g.clip(new Path2D(aperture));
  for(let i=0;i<4;i++){
   const y=-100+(t*.027+i*43)%130,k=.12+.13*Math.sin(t/800+i)+(ready?.28:0);
   g.globalAlpha=Math.max(0,k);line(g,'M-44 '+y+'Q-13 '+(y-22)+' 0 '+(y-2)+'T44 '+(y-5),c,4+i%2)
  }
  g.globalAlpha=1;
  for(let i=0;i<20;i++){const a=t/1000+i*2.399;el(g,Math.cos(a)*27,-78+Math.sin(a*1.2)*52,ready?2.2:1.25,ready?2.2:1.25,p.gems[i%4]+'bb')}
  g.restore();
  line(g,aperture,c+(ready?'ff':'9a'),ready?2.5:1.1);
  if(ready){glow(g,0,-73,48,c,.52);g.fillStyle='#fff';g.shadowColor=c;g.shadowBlur=8;g.font='600 23px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-65);g.shadowBlur=0}
  g.restore()
 };
}
function missionGrowth(p){return stage=>'<g class="mission-growth">'+Array.from({length:stage},(_,i)=>{const a=Math.PI*(.08+i/Math.max(1,stage-1)*.84),x=180+Math.cos(a)*142,y=175+Math.sin(a)*91,c=p.gems[i%4];return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'"><circle cx="'+x+'" cy="'+y+'" r="12" fill="'+c+'" opacity=".14"/><path transform="translate('+x+' '+y+')" d="M0 -8L5 -1 0 8 -5 -1Z" fill="'+c+'"/></g>'}).join('')+'</g>'}
function createWorld(p){return {platforms,links,height,locations,growth:p.growth,skyTop:p.top,skyMiddle:p.mid,sky:Array.from({length:14},(_,i)=>paletteMix(p.bottom,p.bottomEnd,i/13)),skyTopStages:Array.from({length:14},(_,i)=>paletteMix(p.top,p.topEnd,i/13)),skyMiddleStages:Array.from({length:14},(_,i)=>paletteMix(p.mid,p.midEnd,i/13)),createScenery:buildWordHuntScenery(p,platforms,height),...living(p),missionGrowth:missionGrowth(p),drawPortal:portal(p)}}
export const tombWorld=createWorld(TOMB);
export const alienWorld=createWorld(ALIEN);
// A fixed, non-overlapping layout for each requested word. All learning and
// random course selection live in the shared engine/course module.
const sites=[[0,160],[1,410],[12,300],[7,295],[2,835],[6,790],[14,1010],[5,1190],[8,1250],[3,1290],[4,1640],[9,1760],[11,1660],[10,2000],[16,2200],[0,2050]];
export function huntWordOrbs(word,index,height,platforms){
 const decoys=['a','e','i','o','u','b','d','p','t','r','m','g','n','s','h','c','k','f','l','w'].filter(c=>!word.includes(c));
 const offset=(index*5)%sites.length;
 // Spread targets and distractors, while guaranteeing valid and unique locations.
 return [...word,...decoys.slice(index%6,index%6+4)].map((letter,i)=>{const [id,x]=sites[(offset+i*3)%sites.length];return {letter,id,x,y:height(platforms[id],x)-44,slot:i}})
}
// Turtle King narration, generated and verified in production R2.
export const TOMB_INTRO=[
  {
    "en": "Long ago, these ancient tombs were filled with fairy light.",
    "ko": "오래전, 이 고대 무덤은 요정의 불빛으로 가득했어요.",
    "from": [
      250,
      850
    ],
    "to": [
      830,
      470
    ],
    "ms": 4500,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_6d670264248c0b82560384127750b14337d65c09.mp3"
  },
  {
    "en": "The lights have faded. Find the letters, and bring each word back to the gate.",
    "ko": "불빛이 사라졌어요. 글자를 찾아 단어를 문으로 가져오세요.",
    "from": [
      1290,
      440
    ],
    "to": [
      300,
      880
    ],
    "ms": 6000,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_c7b0c53196fe5585f43d518a3192c14bf1a28854.mp3"
  }
];
export const TOMB_END=[
  {
    "en": "Look! The fairy lights are dancing again. You have brought their magic home.",
    "ko": "보세요! 요정의 불빛이 다시 춤춰요. 여러분이 마법을 되찾아 주었어요.",
    "from": [
      1780,
      420
    ],
    "to": [
      650,
      730
    ],
    "ms": 5700,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_6cded165814e6d9fcf581349ddd460b0017d1416.mp3"
  }
];
export const ALIEN_INTRO=[
  {
    "en": "Far away, a strange world sleeps. Even its giant spores have stopped glowing.",
    "ko": "아주 먼 곳에 신기한 세상이 잠들어 있어요. 거대한 포자마저 빛을 잃었어요.",
    "from": [
      1460,
      340
    ],
    "to": [
      1940,
      650
    ],
    "ms": 6000,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_d4c134dd1bd2488f9a46e9a58545907b3c126463.mp3"
  },
  {
    "en": "Find the letters, build the words, and bring them to the living gate.",
    "ko": "글자를 찾아 단어를 만들고 살아 있는 문으로 가져오세요.",
    "from": [
      970,
      650
    ],
    "to": [
      300,
      880
    ],
    "ms": 5300,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_4320a08df4e87de0247cd9b9589fda22e57dedf7.mp3"
  }
];
export const ALIEN_END=[
  {
    "en": "The sporelands are awake. Look how the whole world glows!",
    "ko": "포자의 세계가 깨어났어요. 온 세상이 빛나는 모습을 보세요!",
    "from": [
      310,
      850
    ],
    "to": [
      1320,
      420
    ],
    "ms": 5000,
    "audio": "https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_6c7b4b58e91d95bd8dba9094de06bbf67166f062.mp3"
  }
];
