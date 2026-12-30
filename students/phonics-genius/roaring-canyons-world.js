// Roaring Canyons. The same well-tested navigation graph as the early
// platform hunts, re-authored as eroded sandstone. The ground is a continuous
// walkable path; ledges are optional places to roam rather than puzzle steps.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
import {ALIEN_INTRO,huntWordOrbs} from './word-hunt-worlds.js?v=4';
import {paintFloatingMesa,paintLiftDock,paintLiftStone,paintSkyLife} from './roaring-canyons-lift-art.js?v=lift1';
const {height,locations}=frozenWorld;
const HIGH=19,BASE=14,DOCK=1040;
const platforms=Object.freeze([...frozenWorld.platforms,Object.freeze({a:1120,b:1640,y:-500,k:'stone'})]);
export const lifts=Object.freeze([Object.freeze({id:0,a:BASE,b:HIGH,ax:DOCK,bx:1140,kind:'stone',unlockWords:2})]);
const links=Object.freeze([...frozenWorld.links,[BASE,HIGH,DOCK,1140]]);
// Keep ordinary orb positions unchanged. Two later missions ask for their
// actual phonics cluster atop the unattainable floating mesa.
export function roaringWordOrbs(wordOrUnits,index,h=height,P=platforms){
 const units=Array.isArray(wordOrUnits)?wordOrUnits.slice():[...wordOrUnits];
 const proxy=units.map(u=>u[0]).join('');
 const orbs=huntWordOrbs(proxy,index,h,P);
 if(index===2||index===7){const i=units.findIndex(u=>u.length>1);if(i>=0&&orbs[i]){const x=1535;orbs[i]={...orbs[i],letter:units[i],id:HIGH,x,y:h(P[HIGH],x)-44}}}
 return orbs
}
const W=2300,TAU=Math.PI*2;
const clamp=(a,l,h)=>Math.max(l,Math.min(h,a)),mix=(a,b,t)=>a+(b-a)*t;
const rand=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453123;return x-Math.floor(x)};
const color=(a,b,t)=>'#'+[1,3,5].map(n=>Math.round(mix(parseInt(a.slice(n,n+2),16),parseInt(b.slice(n,n+2),16),clamp(t,0,1))).toString(16).padStart(2,'0')).join('');
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const poly=pts=>'M'+pts.map(p=>p.map(x=>x.toFixed(1)).join(' ')).join('L')+'Z';
const oval=(g,x,y,a,b,c,angle=0)=>{g.beginPath();g.ellipse(x,y,a,b,angle,0,TAU);g.fillStyle=c;g.fill()};
function grad(g,x1,y1,x2,y2,pairs){const v=g.createLinearGradient(x1,y1,x2,y2);for(const [n,c] of pairs)v.addColorStop(n,c);return v}
function glow(g,x,y,r,c,alpha=.5){g.save();g.globalAlpha=alpha;const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(.24,c+'64');v.addColorStop(1,c+'00');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
const palette={
 sky:'#423f62',warmSky:'#725076',mid:'#926779',midWarm:'#cb8988',low:'#d49989',lowWarm:'#f5cf9e',
 dark:'#593d53',shade:'#7b4654',stone:'#b66e62',ochre:'#d9a279',sand:'#ecc19a',light:'#ffe5b5',
 jade:'#6aa9a0',water:'#80c4c4',green:'#6e9e85',flower:'#fff0b2'
};
const growth=['The quiet canyon','The first echo','Stone warms','Wind whispers','Light in the fissures','Hidden spring','Canyon chimes','Water returns','Desert grasses','Flowers wake','Cliff gliders','Echoes dance','The canyon sings','The springs awaken!'];
const sky=Array.from({length:14},(_,i)=>color(palette.low,palette.lowWarm,i/13));
const skyTopStages=Array.from({length:14},(_,i)=>color(palette.sky,palette.warmSky,i/13));
const skyMiddleStages=Array.from({length:14},(_,i)=>color(palette.mid,palette.midWarm,i/13));

// Tall layered formations sculpted by water and wind. Every face is clipped
// to a whole silhouette, so no seams can appear between raster chunks.
const farMasses=[
 [[-240,172,110,510], [290,542,260,570], [850,1260,135,340],[1460,1750,210,520],[1960,2160,180,380]],
 [[-170,90,280,390],[330,690,435,450],[960,1190,320,350],[1510,1720,390,380],[1900,2190,310,430]],
 [[-340,-60,500,460],[140,430,590,290],[670,990,500,400],[1240,1450,580,300],[1640,1970,495,460],[2240,2420,600,360]]
];
function mesaShape(x,y,w,foot,seed){
 const capL=x-w*.5,capR=x+w*.5,bottom=foot;
 return 'M'+(capL-w*.25)+' '+bottom+
 'L'+(capL+w*.09)+' '+(y+155)+'Q'+(capL-w*.04)+' '+(y+105)+' '+(capL+w*.07)+' '+(y+62)+
 'L'+(capL+w*.025)+' '+(y+30)+'Q'+(capL+w*.14)+' '+(y+4)+' '+(capL+w*.27)+' '+(y+14)+
 'L'+(x-w*.13)+' '+(y+3)+' '+(x+w*.08)+' '+(y+11+seed%6)+' '+(capR-w*.09)+' '+(y+2)+
 'Q'+capR+' '+(y+9)+' '+(capR-w*.03)+' '+(y+44)+'L'+(capR+w*.02)+' '+(y+91)+
 'Q'+(capR-w*.13)+' '+(y+130)+' '+(capR-w*.07)+' '+(y+191)+
 'L'+(capR+w*.24)+' '+bottom+'Z'
}
function distant(g,layer,l,t,r,b,stage){
 const p=stage/13;
 if(layer===0){
  // Thin high-altitude wind bands become visible only on the lift ascent.
  for(let k=0;k<5;k++){const yy=-260+k*76,xx=70+rand(k+41)*1800;if(xx+290<l||xx-290>r||yy<t-60||yy>b+60)continue;fill(g,'M'+(xx-270)+' '+yy+'Q'+(xx-115)+' '+(yy-24)+' '+(xx+20)+' '+(yy-7)+'T'+(xx+290)+' '+(yy+3)+'Q'+(xx+95)+' '+(yy+16)+' '+(xx-50)+' '+(yy+9)+'Z','#f6d8ca1e')}
  if(r>=650&&l<=1150){glow(g,886,197,228,'#ffe4bb',.30);oval(g,886,197,65,65,color('#dfbac1','#ffe4b3',p));}
  // Fine horizontal clouds, stretched by the wind instead of lumpy skies.
  for(let k=0;k<5;k++){const yy=200+k*100,xx=180+rand(k+7)*1600;
   if(xx+250<l||xx-250>r)continue;
   fill(g,'M'+(xx-215)+' '+yy+'Q'+(xx-105)+' '+(yy-35)+' '+(xx+8)+' '+(yy-10)+'T'+(xx+240)+' '+(yy-3)+'Q'+(xx+90)+' '+(yy+12)+' '+(xx-48)+' '+(yy+8)+'Z','#faddd324')
  }
 }
 const hues=[['#9b7c8f','#705e7a'],['#a07a83','#785b75'],['#966172','#865564']][layer];
 for(let i=0;i<farMasses[layer].length;i++){
  const [,x,y,w]=farMasses[layer][i];if(x+w*.8<l||x-w*.8>r||y>b)continue;
  const d=mesaShape(x,y,w,1130,i+layer);
  fill(g,d,color(hues[0],layer===2?'#b77e78':'#c5a099',p*.55));
  g.save();g.clip(new Path2D(d));
  fill(g,poly([[x+w*.12,y],[x+w*.31,y+106],[x+w*.16,y+500],[x+w*.53,1130],[x+w,1130],[x+w,y]]),color(hues[1],'#a17b79',p*.38));
  for(let j=0;j<6;j++){const yy=y+48+j*65+rand(i*13+j)*31;stroke(g,'M'+(x-w)+' '+yy+'Q'+(x-w*.3)+' '+(yy+21)+' '+x+' '+(yy-3)+'T'+(x+w)+' '+(yy+4),'#f1c8bb20',3+layer)}
  g.restore();
 }
 // A winding silhouette of the far canyon floor, not a floating band.
 if(layer>0){
  const base=933+layer*33,pts=[];for(let j=-2;j<=24;j++)pts.push([j*126,base+Math.sin(j*.72+layer)*20+rand(j+layer)*12]);
  fill(g,poly([...pts,[3024,1200],[-252,1200]]),color(hues[1], '#a16c6b',p*.4));
 }
}
function strata(g,d,x,y,w,h,seed,stage){
 const p=stage/13,c0=color('#cf9170','#e4b786',p*.65),c1=color('#71505f','#925c60',p*.35);
 fill(g,d,grad(g,x-w/2,y,x+w*.65,y+h*.6,[[0,c0],[.28,'#cf8e6e'],[.55,'#b07564'],[.81,'#9f625e'],[1,c1]]));
 g.save();g.clip(new Path2D(d));
 // Individual long continuous curves follow the rock contours, with narrow
 // darker seams and pale stone laminations on the same lit faces.
 for(let j=0;j<10;j++){
  const yy=y+27+j*(h/11)+rand(seed*37+j)*27;
  const d0='M'+(x-w)+' '+yy+'Q'+(x-w*.4)+' '+(yy+19-j%3*8)+' '+(x+w*.03)+' '+(yy-7)+'T'+(x+w)+' '+(yy+13);
  stroke(g,d0,j%3===0?'#78475458':'#88526131',2.2+j%3*2.7);
  stroke(g,d0,'#ffe0b436',1.3);
 }
 // Lateral erosion shadow stays inside the stone, not on top of the grass.
 fill(g,poly([[x+w*.07,y],[x+w*.23,y+h*.27],[x+w*.1,y+h*.57],[x+w*.36,y+h],[x+w,y+h],[x+w,y]]),'#512e4540');
 g.restore();
}
// Three major buttresses and secondary winding spires support the actual
// shelves. Near and far sides share the same earthy warm graphite palette.
const buttresses=[
 [120,510,0,83,1100],[280,315,0,240,1120],[825,450,0,174,1120],
 [1015,185,0,228,1120],[1320,312,0,155,1120],[1627,170,0,250,1120],
 [1985,300,0,165,1120],[2225,805,0,82,1120]
];
function buttress(g,x,y,w,foot,seed,stage){
 const d=mesaShape(x,y,w,foot,seed);strata(g,d,x,y,w,foot-y,seed,stage);
 g.save();g.clip(new Path2D(d));
 // Bright western rim and deep split fissures give the carved rock depth.
 const left=x-w*.44,h=foot-y;
 fill(g,poly([[left,y],[left+w*.18,y+h*.22],[left+w*.08,y+h*.48],[left-w*.12,foot],[left-w*.32,foot],[left-w*.04,y]]),'#ffe0ad48');
 for(let j=0;j<3;j++){const xx=x+(rand(seed*23+j)*.55-.28)*w,yy=y+(j+1)*h*.2,dy=40+rand(seed+j)*70;stroke(g,'M'+xx+' '+yy+'l'+(-7+j*5)+' '+(dy*.3)+' '+(9-j)+' '+(dy*.37)+' -2 '+(dy*.33),'#68455570',2+rand(seed*5+j)*2)}
 g.restore();
 // Tapered soft highlights around a notch, with an actual recess.
 if(seed%2===0){
  const dx=x-w*.12,yy=y+Math.min(250,(foot-y)*.43);
  const c='M'+(dx-31)+' '+(yy+81)+'Q'+(dx-35)+' '+(yy+14)+' '+(dx-8)+' '+yy+'Q'+(dx+23)+' '+(yy-15)+' '+(dx+34)+' '+(yy+22)+'L'+(dx+29)+' '+(yy+86)+'Z';
  fill(g,c,'#6a4557');stroke(g,c,'#f0bf974a',1.7);
  if(stage>=4&&seed%4===0){for(let j=0;j<3;j++)oval(g,dx-12+j*15,yy+62-j%2*14,2.2,5,'#f2d392'+(stage>=10?'ff':'8a'))}
 }
}
function shelfShape(p,id){
 const a=p.a,b=p.b,len=b-a,samples=13,top=[];
 for(let j=0;j<=samples;j++){const x=a+j/samples*len;top.push([x,height(p,x)])}
 const underside=[],thick=clamp(len*.15,25,83);
 for(let j=samples;j>=0;j--){const u=j/samples,x=mix(a,b,u)+Math.sin(u*Math.PI)*(id%2===0?-14:12);
  underside.push([x,height(p,mix(a,b,u))+thick*(.37+.63*Math.sin(Math.PI*u))*(.77+.28*rand(id*31+j))+5])}
 return {top,underside,d:poly([...top,...underside]),thick,a,b}
}
function succulent(g,x,y,h,seed,p){
 const base=color('#ad9271','#4f997e',p),rim=color('#dfbd9e','#c8efbb',p);
 for(let j=0;j<6;j++){const a=-Math.PI*.9+j*Math.PI*.76/5,len=h*(.68+rand(seed*7+j)*.36),tx=x+Math.cos(a)*len,ty=y+Math.sin(a)*len;
  const dx=tx-x,dy=ty-y,curve='M'+x+' '+y+'Q'+(x+dx*.15-dy*.21)+' '+(y+dy*.6+dx*.18)+' '+tx+' '+ty+'Q'+(x+dx*.84+dy*.25)+' '+(y+dy*.26-dx*.25)+' '+x+' '+y+'Z';
  fill(g,curve,j%2?base:color(base,rim,.32));stroke(g,'M'+x+' '+y+'L'+tx+' '+ty,rim+'80',.65)}
 if(p>.67&&seed%3===0){const yy=y-h*1.03;stroke(g,'M'+x+' '+y+'Q'+(x-6)+' '+(y-h*.5)+' '+(x+2)+' '+yy,base,1.4);for(let j=0;j<5;j++){const a=j*TAU/5;oval(g,x+2+Math.cos(a)*4,yy+Math.sin(a)*4,4,2.6,'#f8c0a6',a)}oval(g,x+2,yy,2.2,2.2,'#fff0b2')}
}
function grasses(g,x,y,h,p,seed){
 for(let j=0;j<5;j++){const side=j-2,len=h*(.55+rand(seed+j)*.5);
  stroke(g,'M'+x+' '+y+'Q'+(x+side*3)+' '+(y-len*.62)+' '+(x+side*8)+' '+(y-len),color('#c0a47c','#92be96',p),1.3)}
}
function ground(g,l,t,r,b,stage){
 if(b<994)return;
 const p=stage/13;
 fill(g,'M0 1000H2300V1160H0Z',grad(g,0,1000,0,1160,[[0,'#ba8068'],[.18,'#9a6059'],[1,'#5c3d52']]));
 for(let j=0;j<5;j++){const pts=[];for(let i=0;i<=32;i++){const x=i*75,y=1012+j*27+Math.sin(i*.84+j)*5+rand(i*9+j)*6;pts.push([x,y])}
  stroke(g,'M'+pts.map(p=>p.join(' ')).join('L'),'#e6b68e5c',j===0?4:2)}
 // Pale dry bank, then cool water in hollow depressions. The top remains
 // a real continuous ground (children can run in both directions).
 for(let i=0;i<3;i++){
  const x=[720,1340,1895][i],rad=[118,175,112][i],amt=clamp((stage-(i*2+1))/7,0,1);
  if(x+rad<l||x-rad>r)continue;
  oval(g,x,1003,rad+18,13, '#7e5359');
  oval(g,x,1004,rad+9,9,color('#d3a384','#6ca9a1',amt));
  if(amt>.08){oval(g,x,1003,rad*amt,9,'#75b5b3');oval(g,x,1001,rad*.82*amt,5.4,'#b2e4d6');stroke(g,'M'+(x-rad*amt*.7)+' 1001Q'+x+' 996 '+(x+rad*amt*.7)+' 1001','#d4faffc8',1.5);if(amt>.75){for(let k=0;k<5;k++){const dx=rad*(.6+k*.115);for(let sign of [-1,1]){const xx=x+dx*sign;grasses(g,xx,1000,8+rand(i*19+k)*19,1,i*19+k);if(k%2===0)succulent(g,xx,1001-k%2*4,14+rand(k+i)*19,k+3*i,1)}}}}
 }
 for(let i=0;i<42;i++){
  const x=rand(i*7+3)*W;if(x<l-35||x>r+35||Math.abs(x-300)<125)continue;
  if([720,1340,1895].some((v,j)=>Math.abs(v-x)<[110,151,105][j]))continue;
  if(i%3===0){succulent(g,x,999,11+rand(i+8)*27,i,p);}
  else if(p>.12)grasses(g,x,998,8+rand(i*13)*16,p,i);
  if(i%6===0){const rx=6+rand(i*3)*12,ry=3+rand(i+9)*7;fill(g,poly([[x-rx,1000],[x-rx*.55,1000-ry*.8],[x+rx*.25,1000-ry],[x+rx,1000-ry*.35],[x+rx*.7,1000]]),'#ab746b');stroke(g,'M'+(x-rx*.55)+' '+(1000-ry*.8)+'L'+(x+rx*.25)+' '+(1000-ry),'#ecc19a',1.6)}
 }
}
const shelfShapes=platforms.map(shelfShape);
function drawStatic(g,layer,l,t,r,bot,stage){
 if(layer<3){distant(g,layer,l,t,r,bot,stage);return}
 if(r>=1060&&l<=1690&&bot>=-685&&t<=-225)paintFloatingMesa(g,platforms[HIGH],stage);
 for(let k=0;k<buttresses.length;k++){
  const [x,y,,w,foot]=buttresses[k];if(x+w*.9<l||x-w*.9>r||y>bot||foot<t)continue;
  buttress(g,x,y,w,foot,k,stage);
 }
 // Each cap wraps around the *real* traversable curve, a pale sunlit upper
 // edge and contrasting lower contour. All ledges remain distinguishable.
 for(let id=1;id<platforms.length;id++){
  if(id===HIGH)continue;
  const p=platforms[id],shape=shelfShapes[id],{a,b,d,top,thick}=shape;
  if(b+30<l||a-30>r||p.y-38>bot||p.y+thick+40<t)continue;
  strata(g,d,(a+b)/2,Math.min(...top.map(q=>q[1])),b-a,thick+25,id+21,stage);
  const atop='M'+top.map(q=>q.map(n=>n.toFixed(1)).join(' ')).join('L');
  stroke(g,atop,'#d9a47d',5);
  stroke(g,atop,'#ffe0ae',1.5);
  for(let j=0;j<Math.min(5,Math.ceil((b-a)/100));j++){
   const xx=a+24+rand(id*19+j)*(b-a-48),yy=height(p,xx)-2;
   if(xx<l-30||xx>r+30||yy<t-10||yy>bot+70)continue;
   if(stage>j+2&&id%2===0)succulent(g,xx,yy,7+rand(id*13+j)*12,id*5+j,stage/13);
   else if(id%3&&stage>=6)grasses(g,xx,yy,6+rand(id+j)*10,stage/13,id+j)
  }
 }
 ground(g,l,t,r,bot,stage);
}
function createScenery(){
 const draw=(g,layer,l,t,r,b,stage)=>drawStatic(g,layer,l,t,r,b,stage);
 draw.coverNear=()=>false;draw.actorForeground=()=>{};return draw
}

// Living details: groups of low drift particles, wind-scoured wind chimes,
// and responsive canyon lizards. These are all calculated in world space.
let hits=[],taps=new Map(),clock=0;
function lizard(g,x,y,face,t,i,excited){
 const leg=Math.sin(t/120+i)*5,tail=Math.sin(t/205+i)*8;
 g.save();g.translate(x,y);g.scale(face,1);
 const c=i%2?'#79a593':'#d69b78';
 stroke(g,'M-12 -7Q-23 -4 -29 '+(-9+tail*.6)+'T-49 '+(-12-tail*.2), '#624f62',5);
 stroke(g,'M-12 -8Q-23 -4 -29 '+(-9+tail*.6)+'T-49 '+(-12-tail*.2),c,2.7);
 for(const s of [-1,1]){
  stroke(g,'M'+s*6+' -6l'+(-s*5+leg)+' 6l'+(-s*5)+' 0','#695169',2.8)
 }
 oval(g,-1,-8,16,7.5,c);oval(g,14,-11,7.5,6,c);
 oval(g,16,-13,2.3,2.3,'#433f57');oval(g,16.7,-13.8,.8,.8,'#fff3d3');
 for(let j=0;j<4;j++)oval(g,-12+j*5,-13,2.9,1.7,'#f4d6a1a0');
 if(excited)glow(g,3,-13,25,'#ffda96',.26);
 g.restore()
}
function drawLife(g,stage,t,cx,cy,w,h){
 clock=t;hits=[];const tt=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:t;
 if(cy<50)paintSkyLife(g,stage,tt,cx,cy,w,h);
 const visible=(x,y,margin=40)=>x>=cx-margin&&x<=cx+w+margin&&y>=cy-margin&&y<=cy+h+margin;
 // Dust follows coherent wind drift, brightening into little golden spores.
 for(let i=0;i<26+stage*2;i++){
  const x=((rand(i*13+4)*2550+tt*(.018+rand(i)*.025))%2550)-125,y=205+rand(i*11+9)*790+Math.sin(tt/1600+i)*20;
  if(!visible(x,y,20))continue;
  oval(g,x,y,1.1+rand(i)*1.3,.7+rand(i+2)*.9,stage>=6?'#ffe6bd90':'#edbea36a');
 }
 if(stage>=4){for(let i=0;i<3;i++){
  const x=[720,1340,1895][i],rad=[118,175,112][i],amt=clamp((stage-(i*2+1))/7,0,1);if(!visible(x,1003,rad+40)||amt<.08)continue;
  for(let j=0;j<4;j++){const u=(tt/2600+j*.25)%1;
   g.save();g.globalAlpha=.36*(1-u);g.strokeStyle='#e1fff2';g.lineWidth=1.3;g.beginPath();g.ellipse(x+(j%2?20:-16)*amt,1003,8+rad*amt*.58*u,1.4+4*u,0,0,TAU);g.stroke();g.restore()
  }
 }}
 // Bioluminescent wind fossils embedded in crevices. Tapping a fossil
 // makes its rings resonate, rather than navigating onto an imaginary floor.
 const fossils=[[825,812],[1015,508],[1640,639],[1985,507],[280,780]];
 for(let i=0;i<fossils.length;i++){
  const [x,y]=fossils[i],u=clamp((stage-1-i*.7)/8,0,1),age=t-(taps.get('f'+i)??-1e8);
  if(!visible(x,y,60))continue;
  const col=color('#ad8374','#f9e1ae',u);
  if(u>0)glow(g,x,y,24+u*24,'#f8ce96',.12+u*.4);
  for(let j=4;j>=0;j--){g.save();g.globalAlpha=.72;g.strokeStyle=col;g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,8+j*4,5+j*2,.49,Math.PI*.12,Math.PI*1.83);g.stroke();g.restore()}
  if(age>=0&&age<950){const k=age/950;g.save();g.globalAlpha=1-k;g.strokeStyle='#fff0ba';g.lineWidth=2;g.beginPath();g.ellipse(x,y,13+k*44,9+k*22,.48,0,TAU);g.stroke();g.restore()}
  hits.push({id:'f'+i,x,y});
 }
 for(let i=0;i<(stage>=8?5:3);i++){
  const id=[0,2,4,10,7][i],px=[570,867,1650,2020,435][i],range=[62,70,63,67,35][i],x=px+Math.sin(tt/1800+i*2)*range;
  const age=t-(taps.get('l'+i)??-1e8),hop=age>=0&&age<720?Math.sin(age/720*Math.PI)*18:0,y=height(platforms[id],x)-hop;
  if(!visible(x,y))continue;lizard(g,x,y,Math.cos(tt/1800+i*2)>=0?1:-1,tt,i,hop>0);hits.push({id:'l'+i,x,y:y-13})
 }
 // Cliff gliders cross the distant gaps only after the springs revive.
 if(stage>=9)for(let i=0;i<5;i++){
  const x=260+i*405+Math.sin(tt/2800+i)*115,y=310+Math.cos(tt/1700+i)*62+(i%2)*170;
  if(!visible(x,y))continue;
  const flap=7+Math.sin(tt/170+i)*8;g.save();g.translate(x,y);
  fill(g,'M0 1Q-13 '+(-flap-8)+' -22 -4Q-18 -1 -12 5L0 3Q13 3 22 -4Q13 '+(-flap-8)+' 0 1Z','#e4c2b3b8');oval(g,0,1,4,2.2,'#8b6074');g.restore()
 }
}
function interactLife(x,y){const h=hits.find(q=>Math.hypot(q.x-x,q.y-y)<26);if(!h)return false;taps.set(h.id,clock);return true}
function resetLife(){hits=[];taps.clear();clock=0}

// Resonant rock portal. Curved layered slabs are cut into a literal arch,
// not a generic UI card. Every placed word turns more resonant channels on.
function drawPortal(g,t,stage,ready,word){
 g.save();g.translate(300,1000);
 const warm='#f7d397',cool='#9ce4d4',p=stage/13,light=ready?cool:warm,pulse=.75+.25*Math.sin(t/650);
 glow(g,0,-96,165,light,(ready?.76:.18+p*.43)*pulse);
 const outer='M-88 0L-78 -23 -68 -104Q-64 -141 -35 -166Q-22 -175 0 -195Q25 -179 40 -161Q68 -144 73 -105L80 -23 90 0Z';
 const inner='M-38 0V-100Q-34 -128 0 -158Q34 -128 38 -100V0Z';
 // Three layers of sun-polished sandstone with dark joins and worn relief.
 fill(g,outer,'#623f54');
 fill(g,'M-81 -3L-70 -29 -60 -102Q-56 -143 0 -184Q52 -146 65 -105L72 -25 80 -3Z',grad(g,-70,-160,80,-3,[[0,'#efba87'],[.45,'#c1846f'],[1,'#8f555a']]));
 fill(g,'M-56 0V-100Q-52 -139 0 -174Q52 -138 56 -100V0Z','#95605f');
 fill(g,inner,grad(g,0,-158,0,0,[[0,ready?'#a9ebd6':'#856b82'],[.54,'#524965'],[1,'#383c56']]));
 for(const s of [-1,1]){
  stroke(g,'M'+s*66+' -2Q'+s*52+' -48 '+s*58+' -94Q'+s*46+' -145 0 -182','#744656',2);
  for(let j=0;j<4;j++){const y=-30-j*22,xx=s*(56-j*.5);stroke(g,'M'+(xx-s*5)+' '+y+'l'+s*16+' -4','#794c58',2)}
  for(let j=0;j<5;j++){const y=-25-j*24,x=s*(56-(j===4?7:0)),on=j*2+(s===1?1:0)<stage;
   const d='M'+x+' '+(y-8)+'l5 7 -5 8 -5 -8Z';fill(g,d,on||ready?light:'#79505a');if(on||ready)glow(g,x,y,20,light,.35)
  }
 }
 g.save();g.clip(new Path2D(inner));
 for(let j=0;j<5;j++){const y=-142+((t*.036+j*30)%151),k=.10+Math.sin(t/700+j)*.05+(ready?.32:0);g.globalAlpha=k;stroke(g,'M-43 '+y+'Q-20 '+(y-16)+' 0 '+(y-3)+'T43 '+y,light,4)}
 g.restore();stroke(g,inner,color('#d39e88',light,.45+p*.5),ready?2.4:1.1);
 fill(g,'M-93 0H93L77 -9H-77Z','#dca17c');stroke(g,'M-76 -9H76','#f6d4a7',1.9);
 if(ready){glow(g,0,-74,60,cool,.35);g.fillStyle='#f2ffef';g.shadowColor=cool;g.shadowBlur=9;g.font='600 '+(word.length>6?19:23)+'px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-65)}
 g.restore()
}
function missionGrowth(stage){
 return '<g class="mission-growth">'+Array.from({length:stage},(_,i)=>{
  const a=Math.PI*(.11+i/Math.max(1,stage-1)*.78),x=180+Math.cos(a)*139,y=174+Math.sin(a)*93,c=i%3?'#ffd6ac':'#9fe6d3';
  return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'"><circle cx="'+x+'" cy="'+y+'" r="12" fill="'+c+'" opacity=".12"/><path transform="translate('+x+' '+y+') rotate('+(i*37)+')" d="M0 -7Q7 -4 5 2Q2 7 -5 7Q-8 -3 0 -7Z" fill="'+c+'"/></g>'
 }).join('')+'</g>'
}
function drawLifts(g,stage,t,cx,cy,w,h,state){
 const f=lifts[0],lowY=height(platforms[BASE],f.ax),highY=height(platforms[HIGH],f.bx);
 const visible=(x,y,m=150)=>x>=cx-m&&x<=cx+w+m&&y>=cy-m&&y<=cy+h+m;
 const unlocked=!!state?.unlocked,active=state?.active===true&&state.id===f.id;
 if(visible(f.ax,lowY))paintLiftDock(g,f.ax,lowY,t,unlocked,false);
 if(visible(f.bx,highY))paintLiftDock(g,f.bx,highY,t,unlocked,true);
 if(active){if(visible(state.x,state.y,190))paintLiftStone(g,state.x,state.y,t,true,state.direction,state.progress,stage)}
 else if(unlocked){if(visible(f.ax,lowY))paintLiftStone(g,f.ax,lowY,t,false,1,0,stage);if(visible(f.bx,highY))paintLiftStone(g,f.bx,highY,t,false,-1,0,stage)}
}
export const roaringWorld={width:2300,worldHeight:1100,minY:-970,platforms,links,height,locations,growth,sky,skyTop:palette.sky,skyMiddle:palette.mid,skyTopStages,skyMiddleStages,createScenery,drawLife,interactLife,resetLife,missionGrowth,drawPortal,wordOrbs:roaringWordOrbs,lifts,drawLifts,
 bankWetness(x,y,stage){return stage>5&&[720,1340,1895].some((p,i)=>Math.abs(x-p)<[90,140,90][i])?.36:0}
};
// Use the existing generic Turtle King instruction and its exact text, not a
// differently-labelled recording. A fresh line can replace this in one place.
export const ROARING_INTRO=[{...ALIEN_INTRO[1],from:[1580,440],to:[300,880]}];
export const ROARING_END=[{en:'Look! The lost springs have awakened. The whole canyon is singing again!',ko:'보세요! 잃어버린 샘물이 다시 흐르고 온 협곡이 노래해요!',from:[1840,930],to:[640,420],ms:4600,audio:null}];
