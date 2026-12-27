// Magic E Companion — E is a creature that follows Bunny Fox.
// Stand near a word-object and tap E: E hops behind the word and it
// transforms (cap->cape, cub->cube, pin->pine, kit->kite). Tap again
// to take E back. One E, one transformation at a time: choosing WHICH
// object gets E is the puzzle. Vertical climb through a pink/purple
// crystal-flower alien world.
const canvas=document.querySelector('#game'),g=canvas.getContext('2d');
const hud=document.querySelector('#hud');
let W,H,DPR;
function resize(){DPR=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;
 canvas.width=W*DPR;canvas.height=H*DPR;canvas.style.width=W+'px';canvas.style.height=H+'px';
 g.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',resize);resize();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const viewScale=()=>Math.min(1.15,W/980);
const rnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};

// World: y grows downward; summit at y=0, base camp y=2400.
const PLATFORMS=[
 {a:-420,b:420,y:2400},          // 0 base camp
 {a:560,b:820,y:2080},           // 1 glide ledge
 {a:240,b:980,y:1840},           // 2 cub door plateau
 {a:-700,b:-80,y:1560},          // 3 pin cliff base
 {a:-640,b:-160,y:1180},         // 4 pine top
 {a:120,b:760,y:940},            // 5 kit plateau
 {a:820,b:1080,y:620},           // 6 kite ledge
 {a:300,b:980,y:360},            // 7 summit approach
 {a:520,b:900,y:140},            // 8 portal shelf
];
const LINKS=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]];
const OBJECTS=[
 {id:'cap',short:'cap',long:'cape',x:-180,plat:0,longOn:false},
 {id:'cub',short:'cub',long:'cube',x:640,plat:2,longOn:false,pushed:0},
 {id:'pin',short:'pin',long:'pine',x:-400,plat:3,longOn:false},
 {id:'kit',short:'kit',long:'kite',x:430,plat:5,longOn:false},
];
const AUDIO='https://get-audio-urls.willena.workers.dev/audio/';
let audioEl=null;
function say(word){try{audioEl=audioEl||new Audio();audioEl.src=AUDIO+(word==='cape'?'game_voice_worlds_beyond_41554ffac628e56ebba5a6b8af48394586b279e9.mp3':word+'.mp3');audioEl.play().catch(()=>{})}catch(e){}}
let actx=null;
function chime(up=true){try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();
 const t0=actx.currentTime,o=actx.createOscillator(),gn=actx.createGain();
 o.type='triangle';o.frequency.setValueAtTime(up?660:880,t0);
 o.frequency.exponentialRampToValueAtTime(up?1320:520,t0+.28);
 gn.gain.setValueAtTime(.22,t0);gn.gain.exponentialRampToValueAtTime(.001,t0+.32);
 o.connect(gn).connect(actx.destination);o.start(t0);o.stop(t0+.35)}catch(e){}}

const fox={x:0,y:2400,plat:0,tx:0,face:1,walking:false};
const ePal={x:-70,y:2400,attached:null,hop:0};
let camY=2400,playing=false,won=false,msg='',msgUntil=0;
let jump=null,particles=[];
function note(text,hold=3200){msg=text;msgUntil=performance.now()+hold;
 hud.innerHTML=text}
function platY(i){return PLATFORMS[i].y}
function eTarget(){
 const o=OBJECTS.find(o=>o.longOn);
 return o?{x:o.x+58,y:platY(o.plat)}:{x:fox.x-fox.face*64,y:fox.y};
}
function nearestObject(){
 return OBJECTS.filter(o=>o.plat===fox.plat&&Math.abs(o.x-fox.x)<190)
  .sort((a,b)=>Math.abs(a.x-fox.x)-Math.abs(b.x-fox.x))[0];
}
function transform(){
 const current=OBJECTS.find(o=>o.longOn);
 const near=nearestObject();
 if(current&&(!near||near===current)){
  current.longOn=false;ePal.attached=null;chime(false);say(current.short);
  note(`<b>${current.long}</b> → ${current.short}. E is free again!`);
  burst(ePal.x,ePal.y-30,'#ffb8ec');return;
 }
 if(!near){note('Stand near a word, then tap <b>E</b>!');return}
 if(current){note(`E is busy being <b>${current.long}</b>. Tap E there first!`);return}
 near.longOn=true;ePal.attached=near.id;chime(true);say(near.long);
 burst(near.x,platY(near.plat)-60,'#ffd75e');
 note(near.id==='cap'?'<b>cap → CAPE!</b> Tap Bunny Fox, then touch where she should fly!'
  :near.id==='cub'?'<b>cub → CUBE!</b> Tap the cube to push it aside.'
  :near.id==='pin'?'<b>pin → PINE!</b> Tap the top ledge to climb.'
  :'<b>kit → KITE!</b> Tap the high ledge — hold to ride the wind!');
}
function burst(x,y,color){
 for(let i=0;i<30;i++){const a=Math.random()*6.28,v=1+Math.random()*3.6;
  particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,r:2+Math.random()*4,life:1,color})}
}
function canJump(from,to){
 if(!LINKS.some(([a,b])=>a===from&&b===to||a===to&&b===from))return false;
 const cap=OBJECTS[0],cub=OBJECTS[1],pin=OBJECTS[2],kit=OBJECTS[3];
 if(from===0&&to===1&&!cap.longOn){note('The chasm is too wide… you need a <b>cape</b>!');return false}
 if(from===2&&to===3&&!(cub.longOn&&cub.pushed>0)){note('A sleepy <b>cub</b> blocks the path…');return false}
 if(from===3&&to===4&&!pin.longOn){note('Too steep. If only that <b>pin</b> were taller…');return false}
 if(from===5&&to===6&&!kit.longOn){note('The wind is strong up here. A <b>kite</b> could ride it…');return false}
 return true;
}
function startJump(to,tx){
 const from=fox.plat;
 jump={from,to,ax:fox.x,ay:fox.y,bx:clamp(tx,PLATFORMS[to].a+30,PLATFORMS[to].b-30),
  by:platY(to),u:0,d:Math.max(.8,Math.hypot(tx-fox.x,platY(to)-fox.y)/520)};
 fox.face=jump.bx>=fox.x?1:-1;
}
canvas.addEventListener('pointerdown',ev=>{
 if(!playing||won)return;
 const S=viewScale(),wx=(ev.clientX-W/2)/S,wy=camY+(ev.clientY-H*0.62)/S;
 // tap Bunny Fox = leap/soar (priority over E, they stand close)
 if(!jump&&OBJECTS.some(o=>o.longOn)&&Math.hypot(wx-fox.x,wy-(fox.y-40))<120){
  const linked=LINKS.filter(([a,b])=>a===fox.plat||b===fox.plat)
   .map(([a,b])=>a===fox.plat?b:a)
   .sort((a,b)=>PLATFORMS[a].y-PLATFORMS[b].y);
  for(const i of linked){if(canJump(fox.plat,i)){startJump(i,(PLATFORMS[i].a+PLATFORMS[i].b)/2);return}}
  return;
 }
 // tap E?
 if(Math.hypot(wx-ePal.x,wy-(ePal.y-26))<62){transform();return}
 // tap cube to push
 const cub=OBJECTS[1];
 if(cub.longOn&&fox.plat===2&&Math.abs(wx-cub.x)<80&&Math.abs(wy-(platY(2)-40))<90){
  if(cub.pushed===0){cub.pushed=1;cub.x+=190;chime(true);burst(cub.x,platY(2)-50,'#b388ff');
   note('Cube pushed! The path is clear — but E is still on it…')}
  return;
 }
 // tap above/below toward a linked platform = jump there (forgiving)
 if(!jump){
  const linked=LINKS.filter(([a,b])=>a===fox.plat||b===fox.plat)
   .map(([a,b])=>a===fox.plat?b:a);
  for(const i of linked){
   const p=PLATFORMS[i];
   const cx=(p.a+p.b)/2;
   if(Math.sign(wx-fox.x)===Math.sign(cx-fox.x)&&Math.abs(wy-p.y)<340&&Math.abs(wx-cx)<520){
    if(canJump(fox.plat,i)){startJump(i,cx);return}
   }
  }
 }
 // tap a platform?
 for(let i=0;i<PLATFORMS.length;i++){
  const p=PLATFORMS[i];
  if(wx>p.a-60&&wx<p.b+60&&Math.abs(wy-p.y)<150){
   if(i===fox.plat){fox.tx=clamp(wx,p.a+26,p.b-26)}
   else if(!jump&&canJump(fox.plat,i))startJump(i,wx);
   return;
  }
 }
 fox.tx=clamp(wx,PLATFORMS[fox.plat].a+26,PLATFORMS[fox.plat].b-26);
});
let holding=false,touchX=null,touchY=null;
addEventListener('pointerdown',ev=>{holding=true;touchX=ev.clientX;touchY=ev.clientY});
addEventListener('pointermove',ev=>{if(holding){touchX=ev.clientX;touchY=ev.clientY}});
addEventListener('pointerup',()=>{holding=false;touchX=touchY=null});
addEventListener('pointercancel',()=>holding=false);

// ---------- art ----------
function crystalFlower(x,y,s,t,seed){
 const sway=Math.sin(t/1600+seed*7)*4*s;
 g.save();g.translate(x,y);g.scale(s,s);
 g.strokeStyle='#8a4a9e';g.lineWidth=5;g.lineCap='round';
 g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(sway*.4,-46,sway,-84);g.stroke();
 g.translate(sway,-92);
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3+t/9000+seed;
  g.save();g.rotate(a);
  const grad=g.createLinearGradient(0,0,0,-44);
  grad.addColorStop(0,'#ff7ad9');grad.addColorStop(1,'#ffd7f4');
  g.fillStyle=grad;g.globalAlpha=.92;
  g.beginPath();g.moveTo(0,0);g.lineTo(11,-20);g.lineTo(0,-46);g.lineTo(-11,-20);g.closePath();g.fill();
  g.strokeStyle='rgba(255,233,251,.8)';g.lineWidth=1.2;g.stroke();g.restore();
 }
 const core=g.createRadialGradient(0,0,1,0,0,17);
 core.addColorStop(0,'#fff6d8');core.addColorStop(.55,'#ffd75e');core.addColorStop(1,'rgba(255,215,94,0)');
 g.fillStyle=core;g.beginPath();g.arc(0,0,17,0,6.283);g.fill();
 g.restore();
}
function drawBackground(t){
 const grad=g.createLinearGradient(0,0,0,H);
 grad.addColorStop(0,'#3b174a');grad.addColorStop(.55,'#5c2060');grad.addColorStop(1,'#2a1233');
 g.fillStyle=grad;g.fillRect(0,0,W,H);
 // ringed planet + moons (parallax)
 const px=W*.78,py=H*.2-(camY-1400)*.03;
 g.save();g.globalAlpha=.9;
 const pg=g.createRadialGradient(px-30,py-30,10,px,py,95);
 pg.addColorStop(0,'#ffb8ec');pg.addColorStop(.7,'#c65ba8');pg.addColorStop(1,'#7a2a7a');
 g.fillStyle=pg;g.beginPath();g.arc(px,py,82,0,6.283);g.fill();
 g.strokeStyle='rgba(255,183,236,.65)';g.lineWidth=7;
 g.beginPath();g.ellipse(px,py,138,30,-.32,0,6.283);g.stroke();
 g.strokeStyle='rgba(179,136,255,.5)';g.lineWidth=4;
 g.beginPath();g.ellipse(px,py,162,38,-.32,0,6.283);g.stroke();
 g.fillStyle='#e6ccff';g.beginPath();g.arc(W*.14,H*.14-(camY-1400)*.02,24,0,6.283);g.fill();
 g.fillStyle='#ffb8ec';g.beginPath();g.arc(W*.24,H*.3-(camY-1400)*.025,13,0,6.283);g.fill();
 g.restore();
 // stars / spores
 for(let i=0;i<70;i++){
  const sx=rnd(i*3)*W,sy=(rnd(i*7)*H*1.4-(camY*.25)%H+H)%H;
  g.save();g.globalAlpha=.3+.6*Math.abs(Math.sin(t/900+i));
  g.fillStyle=i%3?'#ffd7f4':'#b388ff';g.beginPath();g.arc(sx,sy,1.4+rnd(i)*1.8,0,6.283);g.fill();g.restore();
 }
 // distant crystal flower silhouettes
 for(let i=0;i<9;i++){
  const fx=(rnd(i*13)*1600-800),fy=2600-i*290;
  const sy=fy-camY+H*.62;
  if(sy<-260||sy>H+120)continue;
  g.save();g.globalAlpha=.34;g.translate(W/2+fx*.72,sy);g.scale(1.7,1.7);
  crystalFlower(0,0,1.15,t,i*2.3);g.restore();
 }
}
function drawPlatform(p,t){
 const y=p.y-camY+H*.62,x0=W/2+p.a,x1=W/2+p.b;
 if(y<-160||y>H+240)return;
 const grad=g.createLinearGradient(0,y,0,y+190);
 grad.addColorStop(0,'#8a4a9e');grad.addColorStop(.25,'#5c2a72');grad.addColorStop(1,'#34163f');
 g.fillStyle=grad;g.beginPath();
 g.moveTo(x0,y);g.lineTo(x1,y);
 g.lineTo(x1-26,y+54);g.lineTo((x0+x1)/2+40,y+150);g.lineTo((x0+x1)/2-30,y+196);
 g.lineTo(x0+30,y+58);g.closePath();g.fill();
 g.strokeStyle='#ff9de2';g.lineWidth=3;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
 // crystal flowers + glowing grass tufts on top
 const n=Math.floor((p.b-p.a)/130);
 for(let i=0;i<=n;i++){
  const fx=x0+36+i*126+rnd(p.y+i)*34;
  if(i%2===0)crystalFlower(fx,y,.55+rnd(i+p.y)*.5,t,i+p.y*.01);
  else{g.strokeStyle='rgba(255,157,226,.75)';g.lineWidth=2.4;g.lineCap='round';
   for(let k=-2;k<=2;k++){g.beginPath();g.moveTo(fx,y);
    g.quadraticCurveTo(fx+k*6,y-16,fx+k*10+Math.sin(t/700+i+k)*3,y-28-Math.abs(k)*-3);g.stroke()}}
 }
}
function wordLabel(text,x,y,longOn){
 g.save();g.translate(W/2+x,y-camY+H*.62);
 g.font='800 25px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';
 const w=g.measureText(text).width+30;
 g.fillStyle=longOn?'rgba(255,215,94,.92)':'rgba(59,23,74,.85)';
 g.strokeStyle=longOn?'#fff3c4':'#ff9de2';g.lineWidth=2;
 g.beginPath();g.roundRect(-w/2,-19,w,38,19);g.fill();g.stroke();
 g.fillStyle=longOn?'#3b174a':'#ffe9fb';g.fillText(text,0,1);
 g.restore();
}
function drawObject(o,t){
 const y=platY(o.plat),x=o.x,sy=y-camY+H*.62,sx=W/2+x;
 if(sy<-220||sy>H+160)return;
 const bob=o.longOn?Math.sin(t/420)*3:0;
 g.save();g.translate(sx,sy+bob);
 if(o.id==='cap'&&!o.longOn){
  g.fillStyle='#ff7ad9';g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-30,-30,0,-33);
  g.quadraticCurveTo(28,-31,31,-6);g.lineTo(46,3);g.quadraticCurveTo(20,11,-34,7);g.closePath();g.fill();
  g.fillStyle='#ffd7f4';g.beginPath();g.ellipse(-8,-24,13,7,-.4,0,6.283);g.fill();
 }else if(o.id==='cub'&&!o.longOn){
  g.fillStyle='#d7a17e';g.beginPath();g.ellipse(0,-24,36,27,0,0,6.283);g.fill();
  g.beginPath();g.arc(-26,-46,11,0,6.283);g.arc(26,-46,11,0,6.283);g.fill();
  g.fillStyle='#fbe3b3';g.beginPath();g.ellipse(0,-16,17,13,0,0,6.283);g.fill();
  g.strokeStyle='#655665';g.lineWidth=3;g.lineCap='round';
  g.beginPath();g.moveTo(-19,-30);g.lineTo(-9,-30);g.moveTo(9,-30);g.lineTo(19,-30);g.stroke();
  g.fillStyle='#655665';g.beginPath();g.ellipse(0,-22,5,4,0,0,6.283);g.fill();
  g.fillStyle='rgba(255,233,251,.85)';g.font='800 17px Poppins';g.textAlign='center';
  g.fillText('z z',34,-58+Math.sin(t/600)*4);
 }else if(o.id==='cub'&&o.longOn){
  const grad=g.createLinearGradient(-36,-72,36,0);
  grad.addColorStop(0,'#b388ff');grad.addColorStop(1,'#7a4ae0');
  g.fillStyle=grad;g.fillRect(-36,-72,72,72);
  g.fillStyle='rgba(255,255,255,.28)';g.beginPath();
  g.moveTo(-36,-72);g.lineTo(-18,-92);g.lineTo(54,-92);g.lineTo(36,-72);g.closePath();g.fill();
  g.fillStyle='rgba(0,0,0,.18)';g.beginPath();
  g.moveTo(36,-72);g.lineTo(54,-92);g.lineTo(54,-20);g.lineTo(36,0);g.closePath();g.fill();
  g.strokeStyle='#e6ccff';g.lineWidth=2.4;g.strokeRect(-36,-72,72,72);
 }else if(o.id==='pin'&&!o.longOn){
  g.strokeStyle='#e6ccff';g.lineWidth=5;g.lineCap='round';
  g.beginPath();g.moveTo(0,0);g.lineTo(0,-58);g.stroke();
  const grad=g.createRadialGradient(-6,-72,2,0,-66,17);
  grad.addColorStop(0,'#ffd7f4');grad.addColorStop(1,'#ff7ad9');
  g.fillStyle=grad;g.beginPath();g.arc(0,-66,16,0,6.283);g.fill();
 }else if(o.id==='pin'&&o.longOn){
  g.fillStyle='#6b4460';g.fillRect(-9,-330,18,330);
  for(let i=0;i<5;i++){
   const yy=-70-i*58,w=118-i*17;
   const grad=g.createLinearGradient(0,yy-70,0,yy+16);
   grad.addColorStop(0,'#c65ba8');grad.addColorStop(1,'#7a2a7a');
   g.fillStyle=grad;g.beginPath();
   g.moveTo(0,yy-78);g.lineTo(w,yy+14);g.quadraticCurveTo(0,yy-6,-w,yy+14);g.closePath();g.fill();
   g.fillStyle='rgba(255,215,244,.9)';
   for(let k=0;k<4;k++){g.beginPath();g.arc(-w*.55+k*w*.36,yy-12+((k*37)%18),3.2,0,6.283);g.fill()}
  }
 }else if(o.id==='kit'&&!o.longOn){
  g.fillStyle='#a86a4a';g.fillRect(-34,-52,68,52);
  g.fillStyle='#c98a5e';g.fillRect(-34,-52,68,13);
  g.strokeStyle='#8a5638';g.lineWidth=3;g.strokeRect(-34,-52,68,52);
  g.beginPath();g.moveTo(0,-52);g.lineTo(0,0);g.stroke();
  g.fillStyle='#ffd75e';g.fillRect(-8,-32,16,13);
 }else if(o.id==='kit'&&o.longOn){
  const sway=Math.sin(t/500)*7;
  g.save();g.translate(sway,-128);g.rotate(Math.sin(t/650)*.14);
  g.fillStyle='#78cfc9';g.beginPath();g.moveTo(0,-46);g.lineTo(40,0);g.lineTo(0,54);g.lineTo(-40,0);g.closePath();g.fill();
  g.fillStyle='#b4ead6';g.beginPath();g.moveTo(0,-46);g.lineTo(40,0);g.lineTo(0,14);g.closePath();g.fill();
  g.strokeStyle='#fce3b0';g.lineWidth=2.2;g.beginPath();
  g.moveTo(0,-46);g.lineTo(0,54);g.moveTo(-40,0);g.lineTo(40,0);g.stroke();
  g.restore();
  g.strokeStyle='rgba(255,240,190,.85)';g.lineWidth=2;
  g.beginPath();g.moveTo(sway,-74);g.quadraticCurveTo(18,-38,4,-4);g.stroke();
 }
 g.restore();
 wordLabel(o.longOn?o.long:o.short,x,y-(o.id==='pin'&&o.longOn?392:o.id==='kit'&&o.longOn?212:104),o.longOn);
}
const foxImg=new Image();foxImg.src='bunny-fox.png';
function drawFox(t){
 const sx=W/2+fox.x,sy=fox.y-camY+H*.62;
 const size=76,bob=fox.walking?Math.abs(Math.sin(t/110))*5:Math.sin(t/600)*2;
 // cape worn from neck when cap transformed
 if(OBJECTS[0].longOn){
  g.save();g.translate(sx,sy-bob);g.scale(fox.face,1);
  const flap=Math.sin(t/90)*5+(jump?10:0);
  g.fillStyle='#ff7ad9';g.beginPath();
  g.moveTo(12,-52);g.quadraticCurveTo(-4,-60,-20,-50);
  g.quadraticCurveTo(-52,-34,-84,-14+flap);
  g.quadraticCurveTo(-58,-2,-34,-8);g.quadraticCurveTo(-12,-14,4,-24);
  g.quadraticCurveTo(12,-36,12,-52);g.closePath();g.fill();
  g.fillStyle='#ffd7f4';g.beginPath();
  g.moveTo(12,-52);g.quadraticCurveTo(0,-58,-14,-52);g.quadraticCurveTo(-4,-44,6,-44);
  g.quadraticCurveTo(12,-47,12,-52);g.closePath();g.fill();
  g.fillStyle='#ffd75e';g.beginPath();g.arc(10,-47,4.4,0,6.283);g.fill();
  g.strokeStyle='#c98f1b';g.lineWidth=1.4;g.stroke();
  g.restore();
 }
 if(foxImg.complete&&foxImg.naturalWidth){
  g.save();g.translate(sx,sy-bob);g.scale(fox.face,1);
  g.drawImage(foxImg,-size/2,-size,size,size*.97);g.restore();
 }else{
  g.fillStyle='#f59a4e';g.beginPath();g.ellipse(sx,sy-30,26,22,0,0,6.283);g.fill();
 }
}
function drawE(t){
 const sx=W/2+ePal.x,sy=ePal.y-camY+H*.62;
 const hop=Math.abs(Math.sin(t/240))*8;
 g.save();g.translate(sx,sy-hop);
 const halo=g.createRadialGradient(0,-34,2,0,-34,58);
 halo.addColorStop(0,'rgba(255,215,94,.55)');halo.addColorStop(1,'rgba(255,215,94,0)');
 g.fillStyle=halo;g.beginPath();g.arc(0,-34,58,0,6.283);g.fill();
 // body: a plump lowercase e, drawn as a thick rounded stroke
 const grad=g.createLinearGradient(0,-78,0,0);
 grad.addColorStop(0,'#a8f0c0');grad.addColorStop(.6,'#5fd68f');grad.addColorStop(1,'#35a868');
 g.strokeStyle=grad;g.lineCap='round';g.lineJoin='round';
 g.lineWidth=25;
 g.beginPath();
 g.moveTo(20,-46);
 g.lineTo(-17,-46);
 g.arc(0,-40,16,Math.PI,Math.PI*2.02);
 g.arc(1,-34,21,Math.PI*1.02,Math.PI*0.62,true);
 g.stroke();
 // belly highlight
 g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=6;
 g.beginPath();g.arc(-3,-38,19,Math.PI*1.15,Math.PI*1.55);g.stroke();
 // eye in the loop of the e
 const look=clamp((fox.x-ePal.x)/160,-1,1)*3;
 g.fillStyle='#fff';g.beginPath();g.arc(1,-52,10.5,0,6.283);g.fill();
 g.fillStyle='#241a2e';g.beginPath();g.arc(1+look,-51,5.4,0,6.283);g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(-1+look,-53.5,1.9,0,6.283);g.fill();
 // smile under the crossbar
 g.strokeStyle='#1e6b44';g.lineWidth=2.6;
 g.beginPath();g.arc(4,-30,6.5,.3,Math.PI-.7);g.stroke();
 // blush
 g.fillStyle='rgba(255,157,226,.7)';
 g.beginPath();g.arc(17,-34,4.6,0,6.283);g.fill();
 // little arms
 const wave=Math.sin(t/300)*4;
 g.strokeStyle='#35a868';g.lineWidth=6;
 g.beginPath();g.moveTo(-19,-34);g.quadraticCurveTo(-30,-28,-32,-18+wave);g.stroke();
 g.beginPath();g.moveTo(20,-28);g.quadraticCurveTo(31,-34,33,-44-wave);g.stroke();
 // feet
 g.fillStyle='#2c8f5a';
 g.beginPath();g.ellipse(-11,-2,8.5,4.6,0,0,6.283);g.ellipse(12,-2,8.5,4.6,0,0,6.283);g.fill();
 // crystal sprout on top
 g.save();g.translate(-4,-76);g.rotate(Math.sin(t/500)*.28);
 g.fillStyle='#ff9de2';g.beginPath();
 g.moveTo(0,-12);g.lineTo(7.5,0);g.lineTo(0,12);g.lineTo(-7.5,0);g.closePath();g.fill();
 g.fillStyle='rgba(255,255,255,.75)';g.beginPath();
 g.moveTo(0,-12);g.lineTo(3.5,0);g.lineTo(0,5);g.lineTo(-3.5,0);g.closePath();g.fill();
 g.restore();
 g.restore();
}
function drawPortal(t){
 const x=710,y=140,sx=W/2+x,sy=y-camY+H*.62;
 if(sy<-260||sy>H+160)return;
 g.save();g.translate(sx,sy-92);
 const halo=g.createRadialGradient(0,0,6,0,0,120);
 halo.addColorStop(0,'rgba(255,215,94,.5)');halo.addColorStop(1,'rgba(255,215,94,0)');
 g.fillStyle=halo;g.beginPath();g.arc(0,0,120,0,6.283);g.fill();
 for(let i=0;i<3;i++){
  g.strokeStyle=['#ffd75e','#ff9de2','#b388ff'][i];g.lineWidth=5-i;
  g.beginPath();g.ellipse(0,0,52-i*9,82-i*11,Math.sin(t/900+i)*.12,0,6.283);g.stroke();
 }
 g.fillStyle='rgba(255,246,216,.9)';g.beginPath();g.ellipse(0,0,30,58,0,0,6.283);g.fill();
 g.restore();
 wordLabel('hope',x,y-212,true);
}
let last=0;
function step(t){
 requestAnimationFrame(step);
 const dt=Math.min(.04,(t-last||16)/1000);last=t;
 if(playing&&!won){
  if(jump){
   const glide=jump.from===0&&jump.to===1,kite=jump.from===5&&jump.to===6;
   let landed=false;
   if(glide||kite){
    // Controlled flight: hold to rise, release to sink, steer to the ledge.
    jump.vy=jump.vy??-260;jump.vx=jump.vx??(jump.bx>jump.ax?190:-190);
    // She flies toward your finger: touch left/right/up/down to steer.
    const S=viewScale();
    const txw=touchX===null?jump.bx:(touchX-W/2)/S;
    const tyw=touchY===null?PLATFORMS[jump.to].y:camY+(touchY-H*0.62)/S;
    jump.vy+=(holding?clamp((tyw-fox.y)*3.2,-680,420):340)*dt;
    jump.vy=clamp(jump.vy,-360,320);
    const steer=clamp((txw-fox.x)*2.4,-320,320);
    jump.vx+=(steer-jump.vx)*Math.min(1,dt*2.2);
    fox.x+=jump.vx*dt;fox.y+=jump.vy*dt;
    fox.face=jump.vx>=0?1:-1;
    const tp=PLATFORMS[jump.to];
    if(fox.x>tp.a-30&&fox.x<tp.b+30&&fox.y>=tp.y-26&&fox.y<tp.y+70&&jump.vy>-60)landed=true;
    if(fox.y>jump.ay+420){ // fell too low: gentle reset to launch platform
     fox.plat=jump.from;fox.x=jump.ax;fox.y=jump.ay;fox.tx=fox.x;jump=null;
     note('Down you go! Tap <b>Bunny Fox</b> and hold to soar higher.');landed=false;
    }
   }else{
    jump.u=Math.min(1,jump.u+dt/jump.d*1.15);
    const u=jump.u;
    fox.x=jump.ax+(jump.bx-jump.ax)*u;
    fox.y=jump.ay+(jump.by-jump.ay)*u-Math.sin(u*Math.PI)*130;
    landed=u>=1;
   }
   if(landed){fox.plat=jump.to;fox.tx=fox.x;fox.y=platY(jump.to);jump=null;chime(true);
    if(fox.plat===8){won=true;note('You reached <b>hope</b>! The crystal planet wakes up! ✿',9000);
     for(let i=0;i<5;i++)burst(710+(i-2)*70,90-i*24,['#ffd75e','#ff9de2','#b388ff'][i%3]);}
    else if(fox.plat===1)note('You glided! Now find the sleepy <b>cub</b>.');
    else if(fox.plat===4)note('Up the pine! Next: the <b>kit</b> plateau.');
    else if(fox.plat===6)note('The kite carried you! Almost to the top…');
   }
  }else{
   const dx=fox.tx-fox.x;
   fox.walking=Math.abs(dx)>4;
   if(fox.walking){fox.face=Math.sign(dx);fox.x+=fox.face*Math.min(Math.abs(dx),dt*230)}
   fox.y=platY(fox.plat);
  }
  const target=eTarget();
  ePal.x+=(target.x-ePal.x)*Math.min(1,dt*3.2);
  ePal.y+=(target.y-ePal.y)*Math.min(1,dt*3.2);
  camY+=(fox.y-camY)*Math.min(1,dt*2.6);
  if(msg&&performance.now()>msgUntil&&!won){
   const near=nearestObject();
   hud.innerHTML=near?`Tap <b>E</b> to change <b>${near.longOn?near.long:near.short}</b>!`
    :'Tap to walk · tap <b>E</b> near a word to transform it';
   msg='';
  }
 }
 drawBackground(t);
 const S=viewScale();
 g.save();g.translate(W/2,H*.62);g.scale(S,S);g.translate(-W/2,-H*.62);
 for(const p of PLATFORMS)drawPlatform(p,t);
 drawPortal(t);
 for(const o of OBJECTS)drawObject(o,t);
 drawE(t);drawFox(t);
 particles=particles.filter(p=>p.life>0);
 for(const p of particles){
  p.life-=dt*1.4;p.x+=p.vx;p.y+=p.vy;p.vy+=.05;
  g.save();g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.color;
  g.beginPath();g.arc(W/2+p.x,p.y-camY+H*.62,p.r*p.life+0.6,0,6.283);g.fill();g.restore();
 }
 g.restore();
}
requestAnimationFrame(step);
document.querySelector('#go').onclick=()=>{
 document.querySelector('#cover').style.display='none';playing=true;
 note('E follows you! Stand by the <b>cap</b> and tap <b>E</b>.',5200);say('cap');
};
