// Two authored visual worlds sharing Frozen Portal's tested navigation graph.
// Nothing here changes jumping, selection, carry-back, save or progression.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
const {platforms,links,height,locations}=frozenWorld;
const W=2300, TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,t)=>a+(b-a)*t;
const paletteMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const el=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const glow=(g,x,y,r,c,p=.4)=>{const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.13,c+'70');grad.addColorStop(1,c+'00');g.save();g.globalAlpha=p;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const TOMB={id:'tombs',top:'#12152f',mid:'#363451',bottom:'#6c557a',topEnd:'#272143',midEnd:'#63577f',bottomEnd:'#ae7b86',far:['#282944','#393450','#53465e'],stone:'#584c69',dark:'#342c4b',light:'#aa8f9a',rim:'#c8adaf',gold:'#ffd98e',gems:['#ffd98e','#a6f1df','#eec1ef','#ffb4be'],growth:['The silent tombs','First flame','Lanterns awake','Golden threads','Runes shine','Hall of sparks','Fairy song','Rose lights','Living carvings','Moonflowers','Dancing lights','Star chambers','Golden vault','Tombs illuminated!']};
const ALIEN={id:'alien',top:'#221c39',mid:'#533753',bottom:'#a05a51',topEnd:'#36284d',midEnd:'#a95565',bottomEnd:'#ffad79',far:['#48314e','#6d4057','#97574e'],stone:'#8d536a',dark:'#533047',light:'#cd8d80',rim:'#f2b09c',gold:'#d4ffbc',gems:['#e4ffac','#75f1d5','#ffcd84','#eab7ff'],growth:['The silent sporelands','A pulse','Pods flicker','Tendrils wake','First spores','Amber glow','Living bridges','Strange blossoms','Spore dance','Lantern creatures','Coral rings','The sky blooms','The colony sings','Sporelands awake!']};
const shelf=(p)=>{let a=[];for(let i=0;i<=12;i++){const x=mix(p.a,p.b,i/12);a.push([x,height(p,x)])}return a};
const surfaces=platforms.map(shelf);
function head(g,x,y,w,h,c){path(g,'M'+(x-w)+' '+y+'L'+(x-w)+' '+(y-h*.64)+'Q'+x+' '+(y-h*1.36)+' '+(x+w)+' '+(y-h*.64)+'L'+(x+w)+' '+y+'Z',c)}
function far(g,p,l,t,r,b,layer,stage){
 const k=stage/13,alien=p.id==='alien';
 if(layer===0){const x=alien?1760:1110,y=alien?92:110;glow(g,x,y,210,alien?'#ffb286':'#dccfff',.28);el(g,x,y,alien?78:62,alien?78:62,alien?'#ffbc9e':'#d6c8e7');if(alien){g.save();g.translate(x,y);g.rotate(-.22);g.strokeStyle='#ffc6ae8a';g.lineWidth=6;g.beginPath();g.ellipse(0,0,146,21,0,0,TAU);g.stroke();g.restore()}else{el(g,x-25,y-16,53,53,'#383451')}
  for(let i=0;i<55;i++){const xx=rand(i*7+1)*3300-300,yy=rand(i*9+9)*600-100;if(xx<l||xx>r||yy<t||yy>b)continue;el(g,xx,yy,1+rand(i)*1.6,1+rand(i)*1.6,p.gems[i%4]+'90')}return}
 // Far scenery uses its own coherent repeating silhouettes; foreground geometry remains exact.
 for(let i=-1;i<9;i++){
  const x=i*390+rand(i*13+layer)*110, base=1120,h=390+rand(i*19+layer)*550,top=base-h,ww=100+rand(i*16+layer)*125;
  if(x+ww<l-80||x-ww>r+80)continue;
  if(alien){
   const c=p.far[layer],tip=x+Math.sin(i*7)*55;
   path(g,'M'+(x-ww)+' '+base+'Q'+(x-ww*.18)+' '+(top+160)+' '+(tip-18)+' '+(top-20)+'Q'+(tip+62)+' '+(top+65)+' '+(x+ww*.26)+' '+(top+160)+'Q'+(x+ww*.42)+' '+(base-90)+' '+(x+ww)+' '+base+'Z',c);
   path(g,'M'+(tip-85)+' '+(top+60)+'Q'+(tip-90)+' '+(top-35)+' '+tip+' '+(top-52)+'Q'+(tip+100)+' '+(top-18)+' '+(tip+82)+' '+(top+65)+'Q'+tip+' '+(top+108)+' '+(tip-85)+' '+(top+60)+'Z',p.far[Math.min(2,layer+1)]);
  }else{
   const c=p.far[layer],h2=h*.72;
   path(g,'M'+(x-ww)+' '+base+'V'+(top+200)+'H'+(x-ww*.68)+'V'+(top+100)+'H'+(x-ww*.4)+'V'+(top+20)+'L'+x+' '+top+'L'+(x+ww*.45)+' '+(top+35)+'V'+(top+145)+'H'+(x+ww*.8)+'V'+(top+210)+'H'+(x+ww)+'V'+base+'Z',c);
   head(g,x,base-100,ww*.47,h2*.72,p.top+'a0');line(g,'M'+(x-ww*.51)+' '+(base-100)+'V'+(base-100-h2*.51)+'Q'+x+' '+(base-100-h2)+' '+(x+ww*.51)+' '+(base-100-h2*.51)+'V'+(base-100),p.light+'24',5)
  }
 }
}
function tombPier(g,p,top,x,w,id,stage){
 const y=1008,half=w/2;
 path(g,'M'+(x-half-15)+' '+y+'V'+(top+30)+'L'+(x-half)+' '+(top+11)+'H'+(x+half)+'L'+(x+half+12)+' '+(top+30)+'V'+y+'Z',p.dark);
 path(g,'M'+(x-half)+' '+y+'V'+(top+22)+'H'+(x+half*.38)+'V'+y+'Z',p.stone);
 path(g,'M'+(x+half*.38)+' '+(top+22)+'L'+(x+half+11)+' '+(top+31)+'V'+y+'H'+(x+half*.38)+'Z','#443752');
 line(g,'M'+(x-half+7)+' '+(top+32)+'V'+y,p.light+'75',3);
 for(let yy=top+70;yy<y;yy+=84){line(g,'M'+(x-half)+' '+yy+'H'+(x+half*.35),p.dark+'bd',2);if(yy+33<y)line(g,'M'+(x-3)+' '+(yy+1)+'v34',p.dark+'85',1.5)}
 if(top<850){const gy=top+88;head(g,x-4,gy+48,11,60,p.dark);head(g,x-4,gy+43,7,47,stage>id%9?p.gems[id%4]+'a0':'#756a85')}
}
function alienPier(g,p,top,x,w,id,stage){
 const y=1040,b=w*.62,bend=(id%2?1:-1)*(20+rand(id+9)*52);
 const d='M'+(x-b*1.5)+' '+y+'Q'+(x-b*.5+bend)+' '+(y-110)+' '+(x-b*.62+bend)+' '+(top+120)+'Q'+(x-b)+' '+(top+40)+' '+(x-w*.7)+' '+top+'L'+(x+w*.7)+' '+top+'Q'+(x+b*1.1)+' '+(top+80)+' '+(x+b*.5+bend)+' '+(top+145)+'Q'+(x+b*1.1+bend)+' '+(y-65)+' '+(x+b*1.8)+' '+y+'Z';
 const grad=g.createLinearGradient(x-b,0,x+b,0);grad.addColorStop(0,p.dark);grad.addColorStop(.4,p.stone);grad.addColorStop(.75,'#9e6275');grad.addColorStop(1,p.dark);path(g,d,grad);
 line(g,'M'+(x-b*.45)+' '+(y-8)+'Q'+(x+bend-b*.5)+' '+(top+170)+' '+(x-b*.4)+' '+(top+36),p.light+'85',3.5);
 if(stage>0)for(let i=0;i<Math.min(4,1+Math.floor(stage/3));i++){const py=top+50+i*110;if(py>980)break;const xx=x+bend*.45+Math.sin(i*2+id)*b*.6;el(g,xx,py,5,16,p.gems[(id+i)%4]+'aa')}
}
function surfaceArt(g,p,id,stage){
 const a=surfaces[id],s=platforms[id],alien=p.id==='alien',len=s.b-s.a,deep=clamp(len*.13,25,74);
 const start='M'+a.map(q=>q.join(' ')).join('L');
 const bottom=a.slice().reverse().map(([x,y],i)=>[x,y+deep*(.58+.34*Math.sin(i/12*Math.PI))]);
 const outline=start+'L'+bottom.map(q=>q.join(' ')).join('L')+'Z';
 path(g,outline,p.dark);
 path(g,start+'L'+a.slice().reverse().map(([x,y])=>[x,y+deep*.43].join(' ')).join('L')+'Z',p.stone);
 line(g,start,p.rim,3.8);
 // Edge facets match the exact surface; never create nonwalkable false platforms.
 if(!alien){for(let j=s.a+35;j<s.b-20;j+=54){const yy=height(s,j);line(g,'M'+j+' '+(yy+2)+'l-4 '+(deep*.40),p.dark+'aa',2);line(g,'M'+(j+2)+' '+(yy+3)+'l-4 '+(deep*.32),p.light+'65',1)}
  const cx=(s.a+s.b)/2,yy=height(s,cx);path(g,'M'+(cx-16)+' '+(yy+12)+'h32l-8 '+(deep*.5)+'h-16Z',p.light+'a0');
 }else{
  line(g,start.replace(/^M/,'M'),p.light+'70',1);
  for(let j=0;j<Math.max(2,Math.floor(len/45));j++){const x=s.a+18+j*42;if(x>s.b-10)break;const yy=height(s,x)+deep*.42;line(g,'M'+x+' '+yy+'q8 10 4 '+(deep*.42),p.light+'75',2.5)}
 }
 // These jeweled edge inlays grow in number as each word is restored.
 for(let j=0;j<Math.floor(stage/3);j++){const x=s.a+len*(j+1)/5,y=height(s,x)+13;el(g,x,y,4,4,p.gems[(id+j)%4]);glow(g,x,y,23,p.gems[(id+j)%4],.4)}
}
function botanical(g,p,x,y,id,stage,t=0){
 const alien=p.id==='alien',s=.55+rand(id*7)*.9,height=(alien?65:45)*s,dir=id%2?1:-1;
 g.save();g.translate(x,y);g.scale(dir,1);
 if(alien){
  line(g,'M0 0Q-9 '+(-height*.52)+' 9 '+(-height),p.dark,8*s);line(g,'M0 0Q-9 '+(-height*.52)+' 9 '+(-height),p.light,2.8*s);
  const c=p.gems[id%4],yy=-height;
  path(g,'M9 '+yy+'q-'+(18*s)+' '+(-7*s)+' -'+(13*s)+' '+(-22*s)+'q'+(16*s)+' '+(-24*s)+' '+(32*s)+' -'+(9*s)+'q'+(8*s)+' '+(19*s)+' -'+(19*s)+' '+(31*s)+'Z',p.stone);
  path(g,'M9 '+yy+'q-'+(8*s)+' '+(-9*s)+' -'+(5*s)+' '+(-18*s)+'q'+(11*s)+' '+(-14*s)+' '+(18*s)+' -'+(5*s)+'q4 '+(13*s)+' -'+(13*s)+' '+(23*s)+'Z',stage?c+'b0':p.dark);
  if(stage)glow(g,9,yy-12*s,28*s,c,.43);
 }else{
  line(g,'M0 0Q-6 '+(-height*.4)+' 8 '+(-height),p.light+'a0',2.5*s);
  for(let j=0;j<3;j++){const yy=-height*.22*(j+1);path(g,'M2 '+yy+'q'+(-21*s)+' '+(-17*s)+' '+(-24*s)+' -'+(7*s)+'q6 '+(13*s)+' '+(24*s)+' '+(7*s)+'Z',stage>=5?'#748c98':'#544d6b')}
  if(stage){const c=p.gems[id%4];el(g,8,-height,5*s,6*s,c);glow(g,8,-height,30*s,c,.55)}
 }
 g.restore()
}
const supports=platforms.slice(1).map((s,i)=>({id:i+1,x:s.a+(s.b-s.a)*(.3+rand(i*4)*.4),w:clamp((s.b-s.a)*.21,23,96)}));
function createScenery(p){
 return ()=>Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer<3){far(g,p,l,t,r,b,layer,stage);return}
  const alien=p.id==='alien',k=stage/13;
  // Terrain and foundations are continuous beneath all platforms.
  const grd=g.createLinearGradient(0,985,0,1120);grd.addColorStop(0,p.stone);grd.addColorStop(.28,p.dark);grd.addColorStop(1,p.top);g.fillStyle=grd;g.fillRect(l,1000,r-l,300);line(g,'M'+l+' 1000H'+r,p.rim,4);
  for(let i=Math.floor(l/105)-1;i<=Math.ceil(r/105);i++){
    const x=i*105+20;if(x<0||x>W)continue;
    if(!alien){line(g,'M'+x+' 1004l-23 36 12 38',p.light+'45',2);line(g,'M'+(x-44)+' 1042h88',p.dark+'a0',2)}
    else{line(g,'M'+x+' 1003q-15 22 6 42t-8 49',p.light+'48',2);el(g,x+10,1022,8,3,p.dark)}
  }
  // Three monumental stone vaults are built into the same foundation plane.
  if(!alien)for(const [x,ww,h] of [[540,145,480],[1100,190,680],[1880,150,545]]){
   if(x+ww+30<l||x-ww-30>r)continue;
   head(g,x,1000,ww,h,'#51435e');head(g,x,997,ww-11,h-19,'#2d2947');
   const top=1000-h*.64;line(g,'M'+(x-ww+5)+' 998V'+top+'Q'+x+' '+(1000-h*1.35)+' '+(x+ww-5)+' '+top+'V998','#b299a05e',5);
   for(const side of [-1,1]){const xx=x+side*(ww-27);g.fillStyle='#675573';g.fillRect(xx-8,top+18,16,978-top);line(g,'M'+xx+' '+(top+24)+'V990','#b89eac60',2);}
   const glowY=1000-h*.70;el(g,x,glowY,7,11,'#ffe4aa');glow(g,x,glowY,75,'#ffda91',.25+stage*.035);
  }
  // Two distinctive foundation systems: sandstone vault shafts vs living stalks.
  const order=supports.slice().sort((a,b)=>platforms[a.id].y-platforms[b.id].y);
  for(const q of order){if(q.x+q.w*2<l||q.x-q.w*2>r)continue;const top=height(platforms[q.id],q.x);if(alien)alienPier(g,p,top,q.x,q.w,q.id,stage);else tombPier(g,p,top,q.x,q.w,q.id,stage)}
  // Stone slabs overlap columns; alien shelves are formed directly from their stems.
  for(let id=1;id<platforms.length;id++){const s=platforms[id];if(s.b<l-10||s.a>r+10)continue;surfaceArt(g,p,id,stage)}
  // Authored permanent lantern and growth sites. Portal approach kept clear.
  for(let i=0;i<20;i++){const x=65+i*116+rand(i*5)*25;if(Math.abs(x-300)<120||x<l-55||x>r+55)continue;botanical(g,p,x,999,i,stage)}
  for(let id=1;id<platforms.length;id++){const s=platforms[id],x=s.a+22;if(s.b-s.a<90||x<l-40||x>r+40)continue;botanical(g,p,x,height(s,x),id+23,stage)}
  // Deliberate built-in lantern hooks and chains, with no false walkable ledges.
  if(!alien)for(let id=1;id<platforms.length;id++){
   const s=platforms[id],x=s.b-36,y=height(s,x)+26;if(x<l-60||x>r+60||s.b-s.a<150)continue;
   const c=p.gems[id%4],lit=id%5===0||stage>=1+(id%7);line(g,'M'+x+' '+y+'v31',p.light+'aa',1.5);
   path(g,'M'+(x-8)+' '+(y+33)+'h16l-2 17h-12Z',p.dark);path(g,'M'+(x-5)+' '+(y+35)+'h10l-2 12h-6Z',lit?c:'#756477');
   if(lit)glow(g,x,y+41,38,c,.55);
  }
 },{coverNear:()=>false,actorForeground:()=>{}});
}
function living(p){
 let hits=[],actions=new Map(),clock=0;
 return {
 drawLife(g,stage,t,cx,cy,w,h){clock=t;hits=[];const visible=(x,y)=>x>=cx-60&&x<=cx+w+60&&y>=cy-60&&y<=cy+h+60;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,tt=reduced?0:t;
  for(let i=0;i<12+stage*5;i++){
   const x=(rand(i*17+1)*W+tt*(.009+rand(i)*.026))%W,y=90+(rand(i*13+4)*950+Math.sin(tt/1800+i)*22)%950;if(!visible(x,y))continue;
   const c=p.gems[i%4],a=.27+.45*(1+Math.sin(tt/550+i))*0.5;glow(g,x,y,9+stage*.6,c,a*.6);el(g,x,y,1.2+rand(i)*2,1.2+rand(i)*2,c+'b0');
  }
  for(let i=0;i<Math.min(7,Math.floor(stage/2)+1);i++){
   const pos=[510,830,1170,1480,1820,2040,2200][i],y=985-Math.abs(Math.sin(tt/1300+i))*32,x=pos+Math.sin(tt/2200+i)*28;if(!visible(x,y))continue;
   const age=tt-(actions.get(i)??-10000),hop=age>=0&&age<950?Math.sin(age/950*Math.PI)*44:0,yy=y-hop,c=p.gems[i%4];g.save();g.translate(x,yy);
   if(p.id==='alien'){
    // Small jelly-like alien: buoyant pulsating membrane and independent legs.
    const pulse=1+.11*Math.sin(tt/220+i);g.scale(pulse,1/pulse);glow(g,0,-14,42,c,.25);
    for(let j=-1;j<=1;j++)line(g,'M'+(j*6)+' -9q'+(j*12+Math.sin(tt/120+j)*5)+' 10 '+(j*3)+' 18',c+'b0',2.7);
    path(g,'M-15 -9Q-19 -29 0 -36Q18 -28 15 -9Q0 1-15 -9Z',p.dark);path(g,'M-13 -11Q-15 -28 0 -33Q15 -26 13 -11Q0 -4-13 -11Z',c+'c0');el(g,-5,-21,2.6,3.4,p.dark);el(g,5,-21,2.6,3.4,p.dark);
   }else{
    // Delicate fairy lights have a body and independently beating wings.
    glow(g,0,-12,37,c,.40);const flap=Math.max(.18,Math.abs(Math.sin(tt/105+i)));
    for(const side of [-1,1]){g.save();g.scale(side*flap,1);path(g,'M1 -11Q4 -30 17 -29Q25 -17 7 -8Q19 -1 10 6Q2 7 1 -11Z',c+'aa');g.restore()}
    el(g,0,-10,4.5,9,c);el(g,0,-21,4.5,4.5,'#ffedc8');
   }
   g.restore();hits.push({i,x,y:yy-16});
  }
 },
 interactLife(x,y){const a=hits.find(h=>Math.hypot(h.x-x,h.y-y)<28);if(!a)return false;actions.set(a.i,clock);return true},
 resetLife(){hits=[];actions.clear()}
 };
}
function portal(p){
 return (g,t,stage,ready,word)=>{
 g.save();g.translate(300,1000);
 const c=p.gems[stage%4],alien=p.id==='alien';
 glow(g,0,-80,145,c,ready?.78:.38+stage*.025);
 if(alien){
  path(g,'M-79 3Q-67 -37 -59 -98Q-64 -153 -21 -174Q0 -191 22 -174Q62 -151 59 -98Q64 -34 79 3Z',p.dark);
  path(g,'M-69 0Q-54 -46 -48 -105Q-47 -155 0 -172Q47 -155 48 -105Q54 -46 69 0Z',p.stone);
  for(const side of [-1,1])line(g,'M'+side*57+' -6Q'+side*33+' -46 '+side*43+' -96Q'+side*55+' -140 0 -169',p.light,5)
 }else{
  head(g,0,0,68,173,p.dark);head(g,0,-5,59,168,p.stone);
  for(const side of [-1,1]){path(g,'M'+side*53+' -6L'+side*71+' -6 '+side*63+' -112 '+side*49+' -130Z',p.light);line(g,'M'+side*53+' -15V-106',p.dark,3);el(g,side*56,-124,7,11,p.gems[side<0?0:1])}
  path(g,'M-13 -148L0 -170 13 -148 0 -132Z',p.gold)
 }
 const grd=g.createLinearGradient(0,-145,0,-10);grd.addColorStop(0,c+(ready?'ee':'70'));grd.addColorStop(.55,p.dark);grd.addColorStop(1,p.top);head(g,0,-9,37,137,grd);
 g.strokeStyle=c;g.lineWidth=ready?3:1.4;g.beginPath();g.ellipse(0,-76,29,53,0,0,TAU);g.stroke();
 for(let i=0;i<15;i++){const a=t/1000+i*2.399;el(g,Math.cos(a)*26,-77+Math.sin(a*1.2)*44,ready?2.3:1.3,ready?2.3:1.3,p.gems[i%4]+'bb')}
 if(ready){g.fillStyle='#ffffff';g.font='600 23px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-65)}
 g.restore()
 };
}
function missionGrowth(p){return stage=>'<g class="mission-growth">'+Array.from({length:stage},(_,i)=>{const a=Math.PI*(.08+i/Math.max(1,stage-1)*.84),x=180+Math.cos(a)*142,y=175+Math.sin(a)*91,c=p.gems[i%4];return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'"><circle cx="'+x+'" cy="'+y+'" r="12" fill="'+c+'" opacity=".14"/><path transform="translate('+x+' '+y+')" d="M0 -8L5 -1 0 8 -5 -1Z" fill="'+c+'"/></g>'}).join('')+'</g>'}
function createWorld(p){return {platforms,links,height,locations,growth:p.growth,skyTop:p.top,skyMiddle:p.mid,sky:Array.from({length:14},(_,i)=>paletteMix(p.bottom,p.bottomEnd,i/13)),skyTopStages:Array.from({length:14},(_,i)=>paletteMix(p.top,p.topEnd,i/13)),skyMiddleStages:Array.from({length:14},(_,i)=>paletteMix(p.mid,p.midEnd,i/13)),createScenery:createScenery(p),...living(p),missionGrowth:missionGrowth(p),drawPortal:portal(p)}}
export const tombWorld=createWorld(TOMB);
export const alienWorld=createWorld(ALIEN);
// Eight/ten separate landing addresses even for five-letter words. Repeated
// letters are displayed only after the previous copy is collected (see engine).
export const TOMB_WORDS=['cake','kite','hope','cube','rain','boat'];
export const ALIEN_WORDS=['ship','ring','jump','train','duck','fish'];
const sites=[[0,160],[1,410],[12,300],[7,295],[2,835],[6,790],[14,1010],[5,1190],[8,1250],[3,1290],[4,1640],[9,1760],[11,1660],[10,2000],[16,2200],[0,2050]];
export function huntWordOrbs(word,index,height,platforms){
 const decoys=['a','e','i','o','u','b','d','p','t','r','m','g','n','s','h','c','k','f','l','w'].filter(c=>!word.includes(c));
 const offset=(index*5)%sites.length;
 // Spread targets and distractors, while guaranteeing valid and unique locations.
 return [...word,...decoys.slice(index%6,index%6+4)].map((letter,i)=>{const [id,x]=sites[(offset+i*3)%sites.length];return {letter,id,x,y:height(platforms[id],x)-44,slot:i}})
}
export function huntWords(query,defaultWords){
 const requested=(query||'').toLowerCase().split(/[ ,]+/).filter(Boolean);
 return requested.length&&requested.length<=8&&requested.every(w=>[...TOMB_WORDS,...ALIEN_WORDS].includes(w))?requested:defaultWords.slice()
}
export const TOMB_INTRO=[{en:'The ancient tombs have gone dark.',ko:'고대 무덤의 불빛이 사라졌어요.',from:[300,850],to:[840,470],ms:3200},{en:'Find the letters. Bring the words back to the gate.',ko:'글자를 찾아 단어를 문으로 가져오세요.',from:[1290,440],to:[300,880],ms:3800}];
export const TOMB_END=[{en:'The fairy lights are dancing again!',ko:'요정의 불빛이 다시 춤춰요!',from:[1780,420],to:[650,730],ms:4200}];
export const ALIEN_INTRO=[{en:'On a strange world, the giant spores are asleep.',ko:'신기한 행성의 거대한 포자들이 잠들었어요.',from:[1460,340],to:[1940,650],ms:3300},{en:'Find the letters. Bring the words back to the gate.',ko:'글자를 찾아 단어를 문으로 가져오세요.',from:[970,650],to:[300,880],ms:3800}];
export const ALIEN_END=[{en:'The strange world is alive again!',ko:'신기한 행성이 다시 살아났어요!',from:[310,850],to:[1320,420],ms:4200}];
