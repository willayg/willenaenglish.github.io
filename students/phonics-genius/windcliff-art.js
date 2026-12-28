// Windcliff Peaks: low-cost hand-authored vector silhouettes, parallax and
// one active particle ribbon. No raster assets or per-frame Canvas filters.
import {COURSE,BASES,CHAPTERS,countParts,spots,berth,SUMMIT_X,inArena,ARENA_START} from './windcliff-data.js?v=5';
const TAU=2*Math.PI,noise=n=>{const v=Math.sin(n*119.3+4.27)*43758.5453;return v-Math.floor(v)},clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const palette=[
 ['#243953','#517f90','#d2b38d','#54778d','#36576d','#577c81','#a9d4bc','#80e1d3'],
 ['#243b58','#608c99','#c7d0af','#627e9d','#435f78','#537e84','#aadab6','#82d8ed'],
 ['#28284b','#545e80','#b49bb4','#6b698e','#424661','#656e86','#b9c7d3','#c3a9ee'],
 ['#39486f','#88adc5','#f1cfb2','#9aaec8','#607d92','#91a7aa','#e5d9c5','#f0c895'],
 ['#4b426a','#ba9bba','#ffe3af','#bea1b5','#72687e','#929793','#efd1b4','#f9b9b8']
];
const path=(g,d,fill)=>{g.fillStyle=fill;g.fill(new Path2D(d))},stroke=(g,d,col,w=1.5)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,1,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
function mountain(g,x,z,w,h,c,depth,seed){const y=z-h,p=x+w*(.38+.18*noise(seed));path(g,`M${x-w*.15} ${z}Q${x+w*.05} ${z-h*.33} ${x+w*.17} ${z-h*.51}L${p-w*.09} ${y+h*.15} ${p} ${y} ${p+w*.12} ${y+h*.12} ${p+w*.28} ${y+h*.51} ${x+w*1.13} ${z}Z`,c);path(g,`M${p} ${y}L${p+w*.12} ${y+h*.12} ${p+w*.28} ${y+h*.51} ${x+w*1.13} ${z}H${p+w*.17}L${p+w*.04} ${y+h*.51}Z`,depth)}
function cloud(g,x,y,w,c,a=.5){g.save();g.globalAlpha=a;path(g,`M${x} ${y}Q${x+w*.07} ${y-21} ${x+w*.23} ${y-14}Q${x+w*.27} ${y-47} ${x+w*.46} ${y-38}Q${x+w*.57} ${y-57} ${x+w*.72} ${y-21}Q${x+w*.93} ${y-26} ${x+w} ${y}Q${x+w*.58} ${y+16} ${x} ${y}Z`,c);g.restore()}
function bird(g,x,y,t,s,seed){g.save();g.translate(x,y);g.scale(s,s);const wing=Math.sin(t/170+seed)*12;path(g,`M0 1Q-9 -3 -26 ${-8-wing}Q-15 ${-13-wing*.6} -4 -4L0 -2Q9 ${-2-wing} 26 ${-9-wing}Q13 -1 5 3L0 8 -5 3Z`,'#344c65cf');g.restore()}
function grass(g,x,y,seed,c){g.save();g.translate(x,y);stroke(g,'M0 4Q-1 -15 -10 -25M2 2Q7 -18 17 -23M-4 3Q-15 -6 -23 -8',c,2.2);for(let k=0;k<3;k++){const ex=(k-1)*9,ey=-8-k*3;path(g,`M${ex} ${ey}q-8 -10 -17 -8q4 11 17 8q9 -7 17 -6q-4 9 -17 6Z`,c)}g.restore()}
function shelf(g,x,y,w,p,seed,island=false){
 const h=45+noise(seed+4)*62,a=x-w*.5,b=x+w*.5,foot=x+(noise(seed+8)-.5)*w*.6;
 const top=`M${a} ${y-2}L${a+w*.11} ${y-9} ${a+w*.26} ${y-5} ${a+w*.46} ${y-13} ${a+w*.71} ${y-4} ${b-w*.08} ${y-8} ${b} ${y}L${b-w*.11} ${y+11} ${a+w*.14} ${y+14}Z`;
 // Face tapers into the mountain below. Only the cloud-current section floats.
 const end=island?y+h+35:790;
 path(g,`M${a} ${y-2}L${b} ${y} ${b-w*.14} ${y+h*.49} ${foot+w*.24} ${y+h} ${foot+w*.11} ${end} ${foot-w*.28} ${end} ${a+w*.12} ${y+h*.7}Z`,p[4]);
 path(g,`M${a+w*.11} ${y+11}L${a+w*.31} ${y+21} ${foot+w*.06} ${end} ${foot-w*.28} ${end} ${a+w*.12} ${y+h*.7}Z`,p[5]);
 path(g,top,p[6]);
 const strata=2+(seed%3);for(let n=0;n<strata;n++){const yy=y+h+20+n*32; if(yy<end-14){stroke(g,`M${foot-w*.19} ${yy}q${w*.11} -8 ${w*.23} -3t${w*.13} 7`,'#bacad22a',2.2)}}
 stroke(g,`M${a+w*.12} ${y+11}L${a+w*.36} ${y+16} ${b-w*.2} ${y+10}`,p[7]+'96',2.5);
 stroke(g,`M${a+w*.22} ${y+h*.46}Q${x} ${y+h*.31} ${b-w*.24} ${y+h*.51}M${foot-w*.2} ${y+h*.84}l${w*.28} 6`,'#dee5ce35',2);
 if(!island&&w>100){grass(g,a+w*.22,y-7,seed,p[7]+'b8');grass(g,b-w*.17,y-5,seed+6,p[7]+'a7')}
}
export function choicePose(r,part,i,t,round,roundTime=0){
 const p=spots(round,part)[i],elapsed=Math.max(0,t-roundTime);
 if(r.chapter===3){const travel=Math.sin(elapsed/1900+i*2.1);return {x:BASES[round]+650+travel*170,y:325+i*125+5*Math.sin(t/650+i)}}
 if(r.chapter===0)return {x:p.x,y:p.y+6*Math.sin(elapsed/750+i)};
 return p
}
const blendSky=(a,b,u)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-u)+parseInt(b.slice(i,i+2),16)*u).toString(16).padStart(2,'0')).join('');
export function paintCliffs(g,{camera,time,chapter,metric,activeRound,activePart,choices,actor,wind,gateLit,gateOpen,roundTime=0,gateCharge=0,carried=null,kite=null,charge=0,arenaMetric=metric,dawnMix=null}){
 const basePalette=palette[Math.min(4,chapter)],p=dawnMix===null?basePalette:palette[2].map((c,i)=>blendSky(c,palette[3][i],clamp(dawnMix,0,1))),t=time;const sky=g.createLinearGradient(0,0,0,700);sky.addColorStop(0,p[0]);sky.addColorStop(.55,p[1]);sky.addColorStop(1,p[2]);g.fillStyle=sky;g.fillRect(0,0,1000,700);
 g.save();g.translate(806-camera*.006%160,100);g.scale(metric.x,metric.y);const warm=dawnMix===null?(chapter>=3?1:0):dawnMix;glow(g,0,0,170+55*warm,blendSky('#fff0c9','#ffe4bb',warm)+(warm>.01?'68':'44'));ellipse(g,0,0,42,42,blendSky('#fbefd0','#fff3d3',warm)+'87');g.restore();
 for(let layer=0;layer<3;layer++){const ratio=[.09,.21,.40][layer],shift=camera*ratio;const width=layer===0?320:layer===1?410:460;const first=Math.floor(shift/width)-2,last=Math.ceil((shift+1000)/width)+2;g.globalAlpha=[.30,.51,.69][layer];
  for(let i=first;i<=last;i++){const xx=i*width-shift,hh=[245,390,525][layer]*(.58+noise(i+layer*7)*.46);mountain(g,xx,730+layer*18,width*1.15,hh,p[3],p[4],i+layer*11);if(layer===2&&i%3===0)stroke(g,`M${xx+98} ${720-hh*.62}q50 -30 95 7t91 -8`,'#cbdfd52d',2.5)}
  g.globalAlpha=1;
 }
 // Cloud banks below the ledges make their height and depth legible.
 for(let i=-1;i<5;i++){const off=((camera*.27+t*.014)%270);cloud(g,i*270-off,680-18*noise(i+5),370,p[2],.42)}
 for(let j=0;j<5;j++){const i=Math.floor(camera*.33/260)+j,xx=i*260-camera*.33+28*Math.sin(t/4700+i);bird(g,xx+Math.sin(t/2600+i)*50,190+noise(i+14)*110+Math.sin(t/1800+i)*25,t,.62+noise(i)*.25,i)}
 g.save();g.translate(-camera,0);
 const w=Math.max(126,160*metric.x);
 for(let i=0;i<COURSE.length;i++){
  const r=COURSE[i],base=BASES[i];if(base<camera-1750||base>camera+1200)continue;if(inArena(i)&&i!==ARENA_START)continue;const pp=palette[r.chapter],bank=berth(i);
  if(inArena(i)){
   shelf(g,bank.x,bank.y,Math.max(156,180*arenaMetric.x),pp,83,false);
   for(let k=0;k<9;k++){const p=spots(i,0)[k];shelf(g,p.x,p.y,Math.max(108,145*arenaMetric.x),pp,i*37+k*7,true)}
   continue
  }
  shelf(g,bank.x,bank.y,Math.max(230,230*metric.x),pp,i*13,false);
  for(let k=0;k<countParts(r);k++)for(let j=0;j<3;j++){
    const center=choicePose(r,k,j,t,i,roundTime);if(center.x<camera-200||center.x>camera+1200)continue;
    if(r.chapter===3){if(i!==activeRound||wind?.type!=='raft')drawMagicCarpet(g,center.x,center.y,metric,t,j)}else if(r.chapter===1||r.chapter===2)shelf(g,center.x,center.y,w,pp,i*37+k*9+j,false)
  }
  if(r.chapter===2){const x=base+1050;if(x>camera-200&&x<camera+1200){path(g,`M${x-62} 790Q${x-45} 526 ${x-14} 424L${x+6} 390 ${x+40} 559 ${x+58} 790Z`,pp[4]);stroke(g,`M${x-14} 437L${x-2} 419 ${x+12} 509`,pp[6]+'65',3)}}
 }
 if(chapter===2&&activeRound<COURSE.length){const x=BASES[activeRound]+180,y=berth(activeRound).y;
 g.save();g.translate(x,y);g.scale(arenaMetric.x,arenaMetric.y);drawChime(g,0,0,p[7],t,carried,charge);g.restore()}
 if(chapter===4&&activeRound<COURSE.length){const x=BASES[activeRound]+658; shelf(g,x,510,360,p,activeRound*41,false);drawWindPorthole(g,x,510,gateCharge>.05?3:0,gateCharge,t,metric)}
 for(const c of choices){const center=choicePose(COURSE[activeRound],activePart,c.i,t,activeRound,roundTime);if(center.x<camera-200||center.x>camera+1200)continue;
 if(chapter===0)drawKite(g,center.x,center.y,c.value,metric,p[7],c.state,t-c.start,t);
 else if(chapter===3)drawCarpetOrb(g,center.x,center.y,c.value,metric,c.state,t-c.start,t-c.born,t,c.i);else drawCrystal(g,center.x,center.y,c.value,chapter===2?arenaMetric:metric,p[7],c.state,t-c.start,t-c.born)
 }
 if(SUMMIT_X>camera-400&&SUMMIT_X<camera+1400){const summit=berth(COURSE.length);shelf(g,summit.x,summit.y,410,palette[4],911,false);drawWindPorthole(g,summit.x+140,summit.y,gateLit,gateOpen?1:0,t,metric)}
 if(kite){drawCarryingKite(g,kite,metric,p[7],t)}
 if(wind){const age=(t-wind.start)/wind.duration;if(age>=0&&age<1){if(wind.type==='raft'){drawMagicCarpet(g,actor.x,actor.y,metric,t,wind.variant||0,true);g.save();g.globalAlpha=.60*Math.sin(Math.PI*age);for(let i=0;i<4;i++)stroke(g,`M${actor.x-70-i*23} ${actor.y+19+i*12}q-50 -8 -110 2t-64 -6`,'#effde9',3);g.restore()}else if(wind.type==='kite'){g.save();g.globalAlpha=.35*Math.sin(Math.PI*age);for(let i=0;i<4;i++)stroke(g,`M${actor.x-18-i*8} ${actor.y-25+i*12}q-48 -18 -103 -2t-70 -8`,'#eaffdc',2.5);g.restore()}else paintWind(g,actor.x,actor.y,wind,t,age)}}
 g.restore();
 // Wind crosses the camera at different apparent depths, not a flat overlay.
 g.save();for(let i=0;i<12;i++){const f=(t*.026+i*137-camera*.07)%1250,xx=f<0?f+1250:f,yy=110+noise(i+2)*480;g.globalAlpha=.10+.11*noise(i+4);stroke(g,`M${xx-170} ${yy}q60 -16 100 -4t60 -10`,'#ecfff6',1.8)}g.restore()
}
function drawCrystal(g,x,y,value,m,col,state,age,birthAge=age){const v=clamp(birthAge/560,0,1);if(v<=0)return;g.save();g.translate(x,y);g.scale(m.x,m.y);const growth=1-Math.pow(1-v,3);g.scale(growth,growth);g.globalAlpha=.45+.55*growth;
 const light=state==='wrong'?'#fa85a6':state==='correct'?'#fff2b1':col;
 glow(g,0,-30,89,light+'60');if(state==='wrong')g.translate(Math.sin(age/21)*5*(1-clamp(age/900,0,1)),0);
 const face=g.createLinearGradient(-65,-78,66,3);face.addColorStop(0,'#e6f5df');face.addColorStop(.35,light);face.addColorStop(1,'#52778b');
 path(g,'M-68 1L-74 -28 -50 -61 -12 -82 38 -72 70 -43 76 -11 58 6 -45 10Z','#4e667a');
 path(g,'M-68 1L-74 -28 -50 -61 -12 -82 38 -72 70 -43 76 -11 48 0 -47 5Z',face);
 path(g,'M-74 -28L-50 -61 -12 -82 -35 -51 -47 5 -68 1Z','#eef9e046');
 path(g,'M38 -72L70 -43 76 -11 48 0 40 -35Z','#527c9f88');
 stroke(g,'M-59 -32L-44 -57 -12 -77 35 -67 65 -43','#edfdf2b0',2.2);
 if(v<1){g.save();g.globalAlpha=(1-v)*.75;for(let i=0;i<6;i++){const q=i*TAU/6,rad=28+v*49;ellipse(g,Math.cos(q)*rad,-14-Math.sin(q)*rad*.55,1.6,1.6,'#eaffec')}g.restore()}
 const size=value.length>3?30:value.length>1?36:46;g.font='600 '+size+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f0f8db9c';g.fillText(value,1,-34+2);g.fillStyle='#203b51';g.fillText(value,0,-34);
 if(state==='correct'){g.strokeStyle='#fff4bd';g.lineWidth=3;g.beginPath();g.ellipse(0,-30,83+5*Math.sin(age/90),60+3*Math.sin(age/90),0,0,TAU);g.stroke()}
 if(state==='wrong'){for(let i=0;i<5;i++){const a=age/85+i*TAU/5;stroke(g,`M${Math.cos(a)*62} ${Math.sin(a)*43-31}l8 -7 -3 12 12 -4`,'#ffabc4',2)}}g.restore()}
function paintWind(g,x,y,wind,t,u){
 const alpha=Math.sin(Math.PI*u);g.save();g.globalAlpha=.45+.5*alpha;glow(g,x,y-45,160,'#bafafa50');
 // A ribbon spirals under and around the fox as the two crystals release.
 for(let i=0;i<6;i++){const q=u*8+i*.82,rx=46+24*Math.sin(q);const yy=y+90-i*22;
   g.strokeStyle=i%2?'#ecffd9':'#a8f0ef';g.lineWidth=3.5+i*.3;g.beginPath();g.ellipse(x+Math.sin(q)*18,yy,rx,12+i*.9,Math.sin(q)*.16,q,q+Math.PI*1.4);g.stroke()
 }
 for(let j=0;j<32;j++){const a=t/280+j*2.4,rr=30+noise(j+3)*100;ellipse(g,x+Math.cos(a)*rr,y-40+Math.sin(a)*rr*.56+(j%6)*9,1.5+noise(j),1.5+noise(j),'#f4ffdb')}
 g.restore();
}
function drawWindPorthole(g,x,y,lit,open,t,m){
 g.save();g.translate(x,y);g.scale(m.x,m.y);const u=clamp(Number(open)||0,0,1),cy=-109;
 // A circular stone vent carved into a low peak, not a passageway.
 path(g,'M-115 4L-107 -70 -115 -118 -88 -185 -35 -219 28 -219 83 -192 115 -133 105 -62 117 4 63 5 25 -5 -38 3Z','#746c85');
 path(g,'M-115 4L-107 -70 -115 -118 -88 -185 -35 -219 0 -207 -70 -166 -90 -113 -78 -36 -68 4Z','#a99aa8');
 path(g,'M90 -173L115 -133 105 -62 117 4 59 4 82 -40 91 -112Z','#554c6f');
 glow(g,0,cy,128+u*45,u?'#d8ffff8a':'#cfb0c849');
 ellipse(g,0,cy,96,96,'#4b4969');ellipse(g,0,cy,89,89,'#cbb8bb');ellipse(g,0,cy,74,74,'#615978');
 for(let i=0;i<12;i++){const q=i*TAU/12,xx=Math.cos(q)*85,yy=cy+Math.sin(q)*85;stroke(g,`M${xx} ${yy}l${Math.cos(q)*10} ${Math.sin(q)*10}`,'#66617f',2.3)}
 const inside=g.createRadialGradient(0,cy,2,0,cy,75);inside.addColorStop(0,u?'#fffde1':'#33435b');inside.addColorStop(.5,u?'#bdf3df':'#30384f');inside.addColorStop(1,u?'#547b9e':'#202a45');g.fillStyle=inside;g.beginPath();g.arc(0,cy,72,0,TAU);g.fill();
 g.save();g.beginPath();g.arc(0,cy,72,0,TAU);g.clip();
 // Linked stone iris leaves slide and turn away from the centre to expose the wind.
 for(let i=0;i<5;i++){const q=i*TAU/5;g.save();g.translate(Math.cos(q)*u*90,cy+Math.sin(q)*u*90);g.rotate(q+u*.48);path(g,'M0 0Q24 -14 72 -3L83 28 59 74Q26 65 0 0Z',i%2?'#9d8da2':'#b5a2ad');stroke(g,'M0 0Q24 -14 72 -3M0 0Q26 65 59 74','#e3c5bb',2);g.restore()}
 if(u>.04){g.globalAlpha=u;for(let i=0;i<5;i++){const q=t/230+i*TAU/5;g.strokeStyle=i%2?'#fff8c1':'#c2f4fa';g.lineWidth=3.5;g.beginPath();g.ellipse(Math.cos(q)*12,cy+Math.sin(q)*10,20+i*10,15+i*9,q,q,q+4.7);g.stroke()}}g.restore();
 g.strokeStyle='#e2cecb';g.lineWidth=3;g.beginPath();g.arc(0,cy,74,0,TAU);g.stroke();
 for(let i=0;i<3;i++){const q=(-.80+i*.8)-Math.PI/2,xx=Math.cos(q)*90,yy=cy+Math.sin(q)*90,c=i<lit?'#fff0b2':'#787490';if(i<lit)glow(g,xx,yy,25,c+'a0');path(g,`M${xx} ${yy-8}l6 8 -6 9 -6 -9Z`,c)}
 if(u>.04){g.save();g.globalAlpha=.9*u;for(let i=0;i<8;i++){const progress=(t/1200+i*.13)%1,xx=35+progress*210,yy=cy+Math.sin(i*1.8+progress*TAU)*46*(.33+progress);g.globalAlpha=u*(1-progress)*.86;stroke(g,`M${xx-55} ${yy}q28 -24 48 -5t45 -10`,i%2?'#fbffd4':'#c7faff',3.2);ellipse(g,xx+26,yy-5,2.4,2.4,'#fff9d9')}g.restore()}
 g.restore()
}
export const CLUES={
 frog:'<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="75" rx="38" ry="31" fill="#8ccc91"/><ellipse cx="60" cy="61" rx="40" ry="28" fill="#b7e59b"/><circle cx="37" cy="38" r="17" fill="#8ccc91"/><circle cx="83" cy="38" r="17" fill="#8ccc91"/><circle cx="37" cy="38" r="11" fill="#f8f8df"/><circle cx="83" cy="38" r="11" fill="#f8f8df"/><circle cx="40" cy="40" r="5" fill="#354656"/><circle cx="80" cy="40" r="5" fill="#354656"/><path d="M40 74Q60 88 80 74" fill="none" stroke="#406b5c" stroke-width="4" stroke-linecap="round"/><ellipse cx="26" cy="91" rx="24" ry="11" fill="#79b58a"/><ellipse cx="94" cy="91" rx="24" ry="11" fill="#79b58a"/></svg>',
 tent:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M8 98L56 17 111 98Z" fill="#e7c583" stroke="#866c70" stroke-width="3" stroke-linejoin="round"/><path d="M56 17L111 98 67 98Z" fill="#c99276"/><path d="M33 98L57 54 80 98Z" fill="#3d5367"/><path d="M56 17L57 54M12 98H110" stroke="#fff2c2" stroke-width="4" stroke-linecap="round"/></svg>',
 flag:'<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M25 108V15" stroke="#e6d5ab" stroke-width="7" stroke-linecap="round"/><circle cx="25" cy="14" r="7" fill="#e9c77e"/><path d="M29 24Q51 10 71 27T112 29V72Q92 79 71 69T29 67Z" fill="#ee9ea5" stroke="#8b5d7c" stroke-width="3"/><path d="M29 24Q51 10 71 27T112 29" fill="none" stroke="#fbd0c4" stroke-width="4"/></svg>'
};

function drawKite(g,x,y,value,m,col,state,age,t,angle=0,hideTail=false){
 g.save();g.translate(x,y);g.scale(m.x,m.y);g.rotate(angle);
 const c=state==='wrong'?'#f895ab':state==='correct'?'#fff4b1':col;
 const a=Math.sin(t/530+x*.02)*9;glow(g,0,-40,90,c+'66');
 if(!hideTail)stroke(g,`M0 -4Q${a} 22 ${-a} 40T${a} 70`,'#d5eddb9c',2.5);
 path(g,'M0 -103L58 -47 0 10 -58 -47Z','#556a7b');
 path(g,'M0 -103L58 -47 0 8Z',c);path(g,'M0 -103L-58 -47 0 8Z','#d5ebc9');stroke(g,'M0 -103V8M-56 -47H56','#f8fff2aa',2);
 g.font='700 37px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#294353';g.fillText(value,0,-47);
 if(state==='correct'){for(let i=0;i<4;i++){const u=(age/220+i*.22)%1;g.globalAlpha=1-u;stroke(g,`M${-33-u*35} ${-13-u*95}q33 -28 66 0`,'#fff6c4',4)}}
 if(state==='wrong')stroke(g,'M-48 -72l12 10 -8 8 14 13M34 -85l-12 13 9 8 -12 12','#ff638e',3);
 g.restore()
}
function drawCarryingKite(g,k,m,col,t){
 g.save();g.globalAlpha=k.alpha??1;
 if(k.attached&&k.grip){
  const tipX=k.x-8*Math.sin(k.angle)*m.x,tipY=k.y+8*Math.cos(k.angle)*m.y,grip=k.grip;
  stroke(g,`M${tipX} ${tipY}Q${mixPoint(tipX,grip.x,.42)+9*m.x} ${mixPoint(tipY,grip.y,.47)} ${grip.x} ${grip.y}`,'#e9fbc8',2.4);
  glow(g,grip.x,grip.y,15*m.x,'#fff1bc80');
 }
 drawKite(g,k.x,k.y,k.value,m,col,'correct',t-k.start,t,k.angle,k.attached);g.restore()
}
const mixPoint=(a,b,u)=>a+(b-a)*u;
function drawChime(g,x,y,c,t,carried,charge=0){
 g.save();g.translate(x,y);const sway=(3+charge*1.4)*Math.sin(t/420);
 if(charge>0){glow(g,0,-90,105+charge*15,'#cbd4ff55');for(let i=0;i<Math.min(charge,6);i++){const phase=t/800+i*.91,rx=36+charge*8+i*6;g.globalAlpha=.22+.06*charge;g.strokeStyle=i%2?'#f8f5c7':'#bfc5ff';g.lineWidth=2.8;g.beginPath();g.ellipse(Math.sin(phase)*11,-15-i*20,rx,13+i*2,Math.sin(phase)*.10,phase,phase+Math.PI*1.45);g.stroke()}g.globalAlpha=1}
 path(g,'M-88 1L-81 -104 -62 -159 62 -159 81 -104 88 1 66 1 60 -99 49 -139 -49 -139 -60 -99 -66 1Z','#716784');
 stroke(g,'M-78 -4L-70 -102 -56 -151H55L69 -102 77 -4','#b9b3c9',3);
 for(let i=0;i<3;i++){const xx=-35+i*35,yy=-105+i%2*14;stroke(g,`M${xx} -140l${sway} ${yy+140}`,'#e2d9c8',2);glow(g,xx+sway,yy,24,c+'66');path(g,`M${xx+sway} ${yy-13}l9 12 -9 24 -9 -24Z`,carried?'#ffe4ba':c)}
 for(let i=0;i<8;i++){const a=Math.PI+i*Math.PI/7,xx=Math.cos(a)*76,yy=-92+Math.sin(a)*58,lit=i<charge;const cc=lit?'#fff3b0':'#7c719a';if(lit)glow(g,xx,yy,20,cc+'9a');path(g,`M${xx} ${yy-7}l5 7 -5 8 -5 -8Z`,cc);stroke(g,`M${xx} ${yy-7}l5 7 -5 8`,'#e8e6dba8',1.4)}
 g.restore()
}

const carpetColors=[['#88c6ca','#385e82','#c9e9df'],['#c29aca','#64577e','#f4d2dc'],['#d9ad7e','#896c80','#f7e0a9']];
function drawMagicCarpet(g,x,y,m,t,i,charged=false){
 const [base,shadow,light]=carpetColors[i%3],wave=Math.sin(t/270+i*1.8)*4;
 g.save();g.translate(x,y);g.scale(m.x,m.y);
 glow(g,0,8,95,(charged?'#fff1b1':'#c9f4f1')+'40');
 // Silhouette and gold trim follow the cloth's curling edges.
 path(g,`M-89 ${-10-wave}Q-63 -26 -34 -15Q0 -9 39 -14Q67 -19 91 ${-11+wave}L74 ${15+wave}Q38 25 0 17Q-39 12 -75 ${22-wave}Z`,shadow);
 const fill=g.createLinearGradient(-70,-18,62,22);fill.addColorStop(0,light);fill.addColorStop(.22,base);fill.addColorStop(.64,shadow);fill.addColorStop(1,base);
 path(g,`M-89 ${-13-wave}Q-61 -29 -34 -18Q0 -12 39 -17Q67 -22 91 ${-14+wave}L74 ${11+wave}Q40 23 0 13Q-39 8 -75 ${18-wave}Z`,fill);
 stroke(g,`M-82 ${-12-wave}Q-61 -23 -33 -14T40 -14Q66 -18 83 ${-12+wave}L69 ${8+wave}Q38 17 0 10T-70 ${14-wave}Z`,'#f4d6a2',2.5);
 for(let k=-2;k<=2;k++){const xx=k*25,yy=wave*k*.2;path(g,`M${xx} ${yy-10}l10 6 -10 7 -10 -7Z`,'#f5dfaa6d');stroke(g,`M${xx-6} ${yy-4}l6 -4 6 4 -6 4Z`,light,1)}
 for(let k=0;k<5;k++){const yy=-10+k*5;stroke(g,`M-86 ${yy-wave}q-10 ${3+Math.sin(t/150+k)*3} -13 12M85 ${yy+wave}q10 ${3+Math.cos(t/160+k)*3} 13 12`,'#eed4a2',1.4)}
 if(charged){g.globalAlpha=.65;stroke(g,'M-55 14Q0 27 55 14','#fff4c3',3)}
 g.restore()
}
function drawCarpetOrb(g,x,y,word,m,state,age,birth,t,i){
 const v=clamp(birth/560,0,1),col=state==='wrong'?'#ff94ac':state==='correct'?'#fff5b2':'#b9efed';if(v<=0)return;
 const fade=state==='correct'?1-clamp((age-500)/400,0,1):1;if(fade<=0)return;
 g.save();g.translate(x,y);g.scale(m.x,m.y);const grow=1-Math.pow(1-v,3);g.translate(0,-53*grow+3*Math.sin(t/430+i));g.scale(grow,grow);g.globalAlpha=fade*(.45+.55*grow);
 glow(g,0,0,82,col+'76');const q=g.createRadialGradient(-18,-22,4,0,0,55);q.addColorStop(0,'#efffff');q.addColorStop(.36,col+'dc');q.addColorStop(1,'#3b728e88');ellipse(g,0,0,53,53,q);
 g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.ellipse(0,0,53,53,0,0,TAU);g.stroke();
 stroke(g,'M-34 -27Q-13 -48 16 -36','#ffffffb6',3.2);ellipse(g,26,28,7,3,'#e8ffff9a');
 g.fillStyle='#24475c';g.font='700 '+(word.length<5?32:27)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(word,0,1);
 if(state==='wrong')stroke(g,'M-47 -21l15 -3 -8 16 13 -4M40 -27l-11 12 14 5 -12 10','#ff8aae',2.6);
 g.restore()
}

export {mountain as chamberMountain,cloud as chamberCloud};
