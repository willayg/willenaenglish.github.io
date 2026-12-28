// The Frozen Forest. A third environment for the shared sound-realm engine in
// sleeping-forest.js, following the same modular contract as river-world.js:
// platforms, links, fixed letter locations, height, growth names, sky,
// createScenery (512px chunk cache), drawLife/interactLife/resetLife and
// missionGrowth. Stage is the shared 0..13 growth stage; a wrong answer
// lowers it, so the thaw visibly reverses, and a correct answer restores it.
//
// Navigation geometry intentionally matches the Sleeping Forest branch graph
// (proven one-tap routes), re-staged as snow-laden limbs growing from five
// great pines above a frozen valley lake. Letter locations cover all 26
// letters so the sequence stays configurable (see frozen-awakening.html).
import {bankWetness,drawBankPools} from './bank-water.js?v=powder1';
import {PORTAL_X} from './word-portal.js?v=grounded1';
const W=2300,TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rand=i=>{const h=Math.sin(i*127.1+311.7)*43758.5453123;return h-Math.floor(h)};
const path=d=>new Path2D(d);
const fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)};
const stroke=(g,p,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const ellipse=(g,x,y,rx,ry,c,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fillStyle=c;g.fill()};
const overlaps=(a,l,t,r,b)=>a[2]>=l&&a[0]<=r&&a[3]>=t&&a[1]<=b;
const mix=(a,b,t)=>a+(b-a)*t;
const hexMix=(c1,c2,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=p(c1),b=p(c2);return `rgb(${a.map((v,i)=>Math.round(mix(v,b[i],t))).join(',')})`};

const platforms=[{a:0,b:2300,y:1000,k:'earth'},{a:180,b:650,y:865,k:'root'},{a:690,b:1010,y:730,k:'stone'},
 {a:1050,b:1460,y:850,k:'root'},{a:1470,b:1790,y:700,k:'stone'},{a:900,b:1450,y:570,k:'branch'},
 {a:640,b:940,y:450,k:'branch'},{a:35,b:560,y:315,k:'branch'},{a:1060,b:1410,y:310,k:'stone'},
 {a:1480,b:1960,y:440,k:'branch'},{a:1850,b:2150,y:580,k:'stone'},{a:1390,b:1840,y:170,k:'branch'},
 {a:255,b:345,y:730,k:'branch'},{a:480,b:640,y:585,k:'branch'},{a:760,b:1200,y:185,k:'branch'},
 {a:1900,b:2010,y:300,k:'branch'},{a:2140,b:2260,y:820,k:'root'},{a:90,b:175,y:510,k:'branch'},
 {a:650,b:735,y:300,k:'branch'}];
const links=[[0,1,220,350],[0,3,1010,1180],[0,4,1800,1580],[1,2,570,740],[2,3,960,1160],[2,5,960,1100],
 [3,4,1400,1520],[4,5,1510,1320],[5,6,1100,890],[6,7,690,490],[6,8,890,1110],[5,8,1120,1350],
 [8,9,1360,1560],[9,10,1780,1900],[4,10,1740,1900],[8,11,1360,1480],[9,11,1760,1500],[0,12,130,300],
 [12,1,300,480],[12,13,300,520],[13,6,600,820],[7,14,490,900],[14,8,1050,1270],[14,11,1100,1500],
 [11,15,1720,1950],[15,10,1950,2110],[10,16,2050,2200],[16,0,2180,1850],[12,17,300,135],[17,7,135,350],
 [7,18,490,690],[18,14,690,900],[18,6,690,890]];
// Two permanent addresses per letter, all 26 letters: the forest set plus the
// river set re-homed onto this branch graph, so any sequence can be configured.
const locations={
 s:[[1,335],[9,1825]],a:[[12,300],[4,1550]],t:[[2,780],[11,1735]],p:[[17,132],[10,1990]],
 m:[[3,1140],[7,175]],i:[[13,560],[8,1315]],n:[[6,715],[16,2200]],d:[[2,920],[5,1340]],
 g:[[7,420],[4,1700]],o:[[1,520],[15,1955]],c:[[5,1020],[14,1095]],k:[[6,860],[9,1570]],
 e:[[8,1145],[11,1500]],u:[[1,300],[10,1995]],r:[[1,430],[5,1225]],h:[[2,715],[11,1650]],
 b:[[17,150],[4,1590]],f:[[3,1110],[7,215]],l:[[13,560],[8,1340]],j:[[6,725],[16,2200]],
 v:[[2,855],[5,1320]],w:[[7,390],[4,1750]],x:[[1,475],[15,1975]],y:[[6,885],[14,860]],
 z:[[9,1620],[14,1030]],q:[[8,1190],[11,1810]]};
function height(p,x){if(p.k==='earth'||p.k==='stone')return p.y;const u=clamp((x-p.a)/(p.b-p.a),0,1),dir=platforms.indexOf(p)%2?1:-1;return p.y+Math.min(1,(p.b-p.a)/220)*(dir*34*(u-.5)-22*Math.sin(Math.PI*u)+7*Math.sin(2*Math.PI*u))}
const growth=['The Frozen Forest','First drip','Icicles soften','Snowpack settles','Meltwater gathers','Streams awaken','Ice thins','Waterfalls return','Buds swell','Grass emerges','Flowers open','Wildlife returns','Spring light','Spring awakened!'];
const sky=['#91b5d1','#9bbbd5','#a6c5da','#b6cddd','#bed7dd','#c7e0db','#d0e4d3','#d7e8cb','#e5e9c9','#e9dfc2','#efdfc8','#f1d6d2','#f7cbcf','#ffe4c9'];
const skyTopStages=Array.from({length:14},(_,i)=>hexMix('#363e68','#81789f',i/13));
const skyMiddleStages=Array.from({length:14},(_,i)=>hexMix('#6787ad','#c2b3ba',i/13));

// ---- Far layers: deep snowy valleys. Peaks keep their snow at every stage;
// only the valley floors green, so the mountain identity survives the thaw.
// Composed alpine silhouettes: broad shoulders, offset summits, a single
// consistently lit facet and snow joined to the mountain, not floating above.
const alpineMasses=[
 [
  [-420,470,190,830,1100,0], [520,1130,116,1780,1100,1], [1500,2150,220,2920,1100,2]
 ],[
  [-360,170,344,820,1110,1], [560,970,284,1800,1110,2], [1560,1970,350,2860,1110,0]
 ],[
  [-300,270,490,760,1110,2], [520,960,430,1720,1110,0], [1480,1910,490,2820,1110,1]
 ]
];
const alpinePalette=[
 ['#a6bcd7','#91a9c7','#c5d9e8','#e8eff6'],
 ['#7899b6','#607fa2','#b8d0e0','#dbeaf3'],
 ['#547b95','#416980','#9fbdcc','#c7dee8']
];
function alpineMountain(g,layer,o,stage){
 const [left,peak,top,right,bottom,kind]=o,thaw=stage/13;
 const [stone,shade,snow,shine]=alpinePalette[layer];
 const lx=peak-left,rx=right-peak;
 const p1=peak-lx*(kind===0?.42:.28),y1=top+lx*.34;
 const p2=peak+rx*(kind===2?.38:.25),y2=top+rx*.37;
 const footL=left+lx*.11,footR=right-rx*.1;
 const ridge=path(`M${left} ${bottom}V${bottom-130}L${footL} ${top+lx*.8} ${p1} ${y1} ${peak-lx*.105} ${top+lx*.09} ${peak} ${top} ${peak+rx*.105} ${top+rx*.15} ${p2} ${y2} ${footR} ${top+rx*.72} ${right} ${bottom-125}V${bottom}Z`);
 fill(g,ridge,hexMix(stone,'#809d9b',thaw*.30));
 g.save();g.clip(ridge);
 const fold=peak+rx*(kind===1?.14:.09),mid=peak+rx*.04;
 fill(g,path(`M${peak} ${top}L${fold} ${top+rx*.38} ${mid} ${top+rx*.63} ${peak+rx*.30} ${bottom}H${right}V${top}Z`),hexMix(shade,'#658e84',thaw*.28));
 // Snow is continuous with the ridge; two facets carry the same light logic.
 const depth=(layer===2?.27:.36)*(1-thaw*.20),sy=top+Math.min(lx,rx)*depth;
 fill(g,path(`M${left} ${top}H${peak}L${fold} ${top+rx*.38} ${peak-rx*.02} ${sy+18} ${peak-lx*.14} ${sy-24} ${p1} ${sy+15} ${left} ${sy+45}Z`),shine);
 fill(g,path(`M${peak} ${top}H${right}V${sy+rx*.15}L${p2} ${sy+rx*.05} ${fold} ${sy+25} ${peak+rx*.08} ${sy-12} ${fold} ${top+rx*.38}Z`),snow);
 const wash=g.createLinearGradient(0,top+100,0,bottom);
 wash.addColorStop(0,'#c9e2f000');wash.addColorStop(1,layer===0?'#d3e2e74f':layer===1?'#b6d7df2e':'#adc8cd20');
 g.fillStyle=wash;g.fillRect(left,top,right-left,bottom-top);g.restore()
}
function drawFar(g,layer,l,t,r,b,stage){
 const thaw=stage/13;
 if(layer===0){const mist=g.createLinearGradient(0,170,0,1050);mist.addColorStop(0,'#b2abd900');mist.addColorStop(.65,'#d1dbe533');mist.addColorStop(1,'#e9e3de66');g.fillStyle=mist;g.fillRect(l,t,r-l,b-t)}
 // A quiet distant sun, warming from winter milk-blue to spring apricot.
 if(layer===0&&overlaps([680,61,1030,411],l,t,r,b)){
  const halo=g.createRadialGradient(855,236,20,855,236,146);halo.addColorStop(0,stage>=8?'#f9e1b44e':'#bcd9ec42');halo.addColorStop(1,'#e8f5ff00');g.fillStyle=halo;g.fillRect(695,76,320,320);
  ellipse(g,855,236,57,57,hexMix('#d8e5f3','#f8dbac',thaw));
 }
 for(const o of alpineMasses[layer])if(overlaps([o[0],o[2],o[3],o[4]],l,t,r,b))alpineMountain(g,layer,o,stage);
 // Low contrast little ridges of trees, grouped in groves rather than an
 // evenly spaced sawtooth. No foreground-looking obstacles on far layers.
 for(let i=0;i<38;i++){
  const x=-190+i*74+rand(i*3+layer)*45,y=775+layer*73+Math.sin(i*.63+layer)*46+rand(i+layer*9)*30;
  if(x<l-72||x>r+72||y<t-130||y>b+30)continue;
  if(rand(i*9+layer)<.16)continue;
  pine(g,x,y,.29+layer*.13+rand(i*7)*.18,i*13+layer,stage,true);
 }
}
// Thin, tapered ice hangs from the actual lower contour. Once too short
// to read as ice, it melts away rather than leaving decorative triangles.
function iceSpike(g,x,y,len,halfWidth){
 if(len<8)return;
 const w=Math.min(halfWidth,len*.15),a=w*.6;
 fill(g,path(`M${x-w} ${y-1.5}Q${x-w*.85} ${y+len*.35} ${x-.5} ${y+len*.77}L${x+.3} ${y+len}Q${x+w*.7} ${y+len*.25} ${x+w} ${y-1.5}Z`),'#bde7f4dd');
 stroke(g,path(`M${x-a} ${y+1}Q${x-a*.65} ${y+len*.4} ${x} ${y+len*.8}`),'#f5fcffba',Math.max(.6,w*.45))
}
function quadPoint(ax,ay,bx,by,cx,cy,t){
 const v=1-t;return [v*v*ax+2*v*t*bx+t*t*cx,v*v*ay+2*v*t*by+t*t*cy]
}
// An irregular snow pine: curved trunk, drooping boughs of uneven length,
// snow resting on top of each bough. No two seeds share a silhouette.
function pine(g,x,y,s,seed,stage,silhouette=false){
 const thaw=stage/13,lean=(rand(seed+1)-.5)*21;
 const main=hexMix(silhouette?'#4c7186':'#385a68',silhouette?'#628f79':'#4b8063',thaw*.85);
 const shadow=hexMix(silhouette?'#42677c':'#2a485a','#355d51',thaw*.8);
 const sunny=hexMix(silhouette?'#6d8a9c':'#658893','#83ad86',thaw*.76);
 g.save();g.translate(x,y);g.scale(s*(seed%2?-1:1),s);
 fill(g,path(`M-8 0Q-5 -53 ${lean-4} -161L${lean+3} -169Q${lean+7} -64 8 0Z`),silhouette?shadow:'#544e5a');
 // Three to four uneven, asymmetrical sweeping skirts, like carved alpine
 // trees. Each has a clear lit side and a shaded fold rather than a grid of
 // identical triangular needles.
 const tiers=3+Math.floor(rand(seed+5)*2);
 for(let j=0;j<tiers;j++){
  const f=j/(tiers-1),by=-25-f*109,tip=by-57+f*12,center=lean*(.32+f*.68);
  const wl=(88-f*55)*(.82+rand(seed*7+j)*.28),wr=(86-f*52)*(.82+rand(seed*7+j+7)*.30);
  const yl=by-6+rand(seed*11+j)*18,yr=by-5+rand(seed*11+j+5)*20;
  const bough=path(`M${center} ${tip}Q${center-wl*.28} ${tip+23} ${center-wl} ${yl}Q${center-wl*.57} ${by+15} ${center-9} ${by+3}Q${center+wr*.47} ${by+14} ${center+wr} ${yr}Q${center+wr*.43} ${tip+28} ${center} ${tip}Z`);
  fill(g,bough,main);
  fill(g,path(`M${center} ${tip}Q${center+wr*.43} ${tip+28} ${center+wr} ${yr}Q${center+wr*.47} ${by+14} ${center-9} ${by+3}Q${center+7} ${by-14} ${center} ${tip}Z`),shadow);
  if(!silhouette){stroke(g,path(`M${center-wl*.62} ${by-1}Q${center-9} ${by-7} ${center} ${tip+12}`),sunny,1.2);if(stage>=8){const v=(stage-7)/6;g.save();g.globalAlpha=v*.67;fill(g,path(`M${center-wl*.85} ${yl}Q${center-wl*.71} ${yl-13} ${center-wl*.53} ${yl-8}Q${center-wl*.36} ${yl-17} ${center-wl*.23} ${by-6}Q${center-wl*.45} ${by+3} ${center-wl*.85} ${yl}Z`),sunny);g.restore()}}
  const snowAlpha=(silhouette?.64:.98)*(1-thaw*.8);
  if(snowAlpha>.045){
   g.save();g.globalAlpha=snowAlpha;
   fill(g,path(`M${center} ${tip}Q${center-wl*.28} ${tip+23} ${center-wl} ${yl}Q${center-wl*.67} ${yl+1} ${center-wl*.47} ${by-9}Q${center-wl*.3} ${by-3} ${center-7} ${tip+29}Q${center+wr*.31} ${by-8} ${center+wr*.55} ${by-5}Q${center+wr*.7} ${by+1} ${center+wr} ${yr}Q${center+wr*.43} ${tip+28} ${center} ${tip}Z`),silhouette?'#cbdce8':'#e6f3f7');
   g.restore()
  }
  if(!silhouette&&j<2&&stage<9){
   for(const u of [.28,.66]){const [ix,iy]=quadPoint(center-wl,yl,center-wl*.57,by+15,center-9,by+3,u);iceSpike(g,ix,iy,(1-stage/10)*(17+rand(seed*17+j+u)*12),1.7)}
  }
 }
 g.restore()
}
// Five great pines carry the branch platforms; every limb is drawn from a
// trunk so nothing floats.
const greatPines=[{x:150,s:2.15},{x:640,s:2.5},{x:1150,s:2.3},{x:1660,s:2.55},{x:2110,s:2.2}];
const trunkFor=p=>greatPines.reduce((best,tree)=>Math.abs(tree.x-(p.a+p.b)/2)<Math.abs(best.x-(p.a+p.b)/2)?tree:best,greatPines[0]);
function drawGreatPine(g,tree,stage){
 const thaw=stage/13,x=tree.x,lean=(rand(tree.x)-.5)*68;
 // Curved buttresses are buried at the walking plane; roots and trunk share
 // the same faces. The trunk narrows asymmetrically to its crown.
 const dark=hexMix('#384b60','#455d58',thaw*.65),mid=hexMix('#657789','#71877b',thaw*.58),lit=hexMix('#95a2ac','#9caf94',thaw*.43);
 for(const side of [-1,1])fill(g,path(`M${x+side*16} 949Q${x+side*26} 991 ${x+side*75} 1018Q${x+side*49} 1029 ${x+side*18} 1022Z`),side<0?mid:dark);
 const trunk=path(`M${x-39} 1026Q${x-28} 1002 ${x-27} 970C${x-31+lean*.25} 758 ${x-11+lean*.63} 489 ${x-12+lean} 210Q${x+lean} 148 ${x+13+lean} 210C${x+23+lean*.6} 480 ${x+24+lean*.25} 745 ${x+28} 970Q${x+26} 1004 ${x+40} 1026Q${x+4} 1018 ${x-39} 1026Z`);
 fill(g,trunk,mid);
 g.save();g.clip(trunk);
 fill(g,path(`M${x+lean} 160Q${x+lean*.8+11} 420 ${x+6} 705Q${x+19} 880 ${x+12} 1028H${x+80}V160Z`),dark);
 fill(g,path(`M${x-35} 1029Q${x-21} 939 ${x-20} 798Q${x-16+lean*.5} 524 ${x-8+lean} 183L${x-3+lean} 190Q${x-8+lean*.6} 550 ${x-12} 807Q${x-6} 958 ${x-26} 1028Z`),lit);
 for(let i=0;i<4;i++){const ox=x-18+i*10+(rand(tree.x+i)-.5)*4;stroke(g,path(`M${ox} 1020Q${ox-4+lean*.4} 730 ${ox+lean*.8} 399`),'#3047594b',1.45)}
 const ky=430+rand(x+13)*320,kx=x-8+lean*.5;
 stroke(g,path(`M${kx} ${ky-14}Q${kx-12} ${ky} ${kx} ${ky+15}Q${kx+11} ${ky} ${kx} ${ky-14}Z`),'#354d6080',1.8);
 if(stage<13)fill(g,path(`M${x-38} 1027Q${x-27} 978 ${x-23} 891Q${x-17} 926 ${x-21} 973L${x-30} 1027Z`),`rgba(226,244,252,${.66*(1-thaw)})`);
 g.restore();
 fill(g,path(`M${x-46} 1027Q${x-21} 1015 ${x-6} 1023Q${x+17} 1016 ${x+46} 1027Q${x} 1036 ${x-46} 1027Z`),hexMix('#dcecf5','#8cae85',thaw));
 pine(g,x+lean,323,tree.s*.95,tree.x,stage);
 // A handful of side shoots, connected at the approximate trunk centre.
 // Sparse and non-walkable: no green paddles repeating down the whole trunk.
 for(let j=0;j<4;j++){
  const by=430+j*132+rand(tree.x+j)*18,side=(j+Math.round(tree.x/100))%2?1:-1;
  const bx=x+lean*(1-by/1050),reach=52+rand(tree.x+j*11)*41;
  const p=path(`M${bx} ${by}Q${bx+side*reach*.51} ${by-24} ${bx+side*reach} ${by+3}Q${bx+side*reach*.52} ${by+17} ${bx} ${by+13}Z`);
  fill(g,p,hexMix('#456977','#627f67',thaw));
  fill(g,path(`M${bx} ${by}Q${bx+side*reach*.51} ${by-24} ${bx+side*reach} ${by+3}Q${bx+side*reach*.47} ${by-5} ${bx} ${by+3}Z`),`rgba(237,248,251,${.87*(1-thaw*.83)})`)
 }
}
function drawLimb(g,p,id,stage){
 const thaw=stage/13,tree=trunkFor(p),w=p.b-p.a;
 const pts=[];for(let j=0;j<=18;j++){const x=p.a+w*j/18;pts.push([x,height(p,x)])}
 const top=pts.map(([x,y],j)=>`${j?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
 const leftY=height(p,p.a),rightY=height(p,p.b),mid=(p.a+p.b)/2;
 const lean=(rand(tree.x)-.5)*68,rootX=tree.x+lean*clamp(1-(p.y-180)/870,0,1);
 const near=clamp(rootX,p.a+15,p.b-15),thick=clamp(w*.17,27,73);
 const rootY=height(p,near)+thick+10+(p.k==='root'?18:0);
 const lowerRight=[p.b-w*.26,rightY+thick*.46],lowerLeft=[p.a+w*.25,leftY+thick*.50];
 const limb=path(`${top}L${p.b} ${rightY+6}Q${lowerRight[0]} ${lowerRight[1]} ${rootX+10} ${rootY}Q${rootX} ${rootY+12} ${rootX-10} ${rootY}Q${lowerLeft[0]} ${lowerLeft[1]} ${p.a} ${leftY+7}Z`);
 const core=hexMix('#526e81','#698777',thaw*.65),shade=hexMix('#344c62','#426557',thaw*.50),bark=hexMix('#8da4b0','#a0baa0',thaw*.40);
 // A single integrated shape, splitting into the trunk rather than sitting
 // on top of a thin, separate triangular prop. The upper surface stays
 // exactly on the collision curve, and the tip tapers to a broken twig.
 // Broad rounded fork emerges from the central trunk. It shares the
 // bark colour and ends inside the limb, giving it structural continuity.
 const armSide=mid>=rootX?1:-1,armX=clamp(rootX+armSide*w*.25,p.a+8,p.b-8),armY=height(p,armX)+10;
 const collarY=Math.min(1008,rootY+Math.min(112,47+w*.15)),collarX=tree.x+lean*clamp(1-(collarY-180)/870,0,1);
 const fork=path(`M${collarX-21} ${collarY}C${collarX-6} ${rootY+37} ${(rootX+armX)/2} ${armY+25} ${armX} ${armY}L${armX+armSide*15} ${armY+7}C${(rootX+armX)/2+armSide*11} ${rootY+19} ${collarX+12} ${rootY+53} ${collarX+24} ${collarY}Q${collarX} ${collarY-7} ${collarX-21} ${collarY}Z`);
 fill(g,fork,shade);
 stroke(g,path(`M${collarX-9} ${collarY-7}Q${rootX+armSide*18} ${rootY+14} ${armX} ${armY+7}`),bark,1.4);
 const grad=g.createLinearGradient(0,p.y-13,0,rootY+24);
 grad.addColorStop(0,core);grad.addColorStop(1,shade);fill(g,limb,grad);
 g.save();g.clip(limb);
 fill(g,path(`${top}L${p.b} ${rightY+6}Q${lowerRight[0]} ${p.y+20} ${rootX} ${rootY-13}Q${lowerLeft[0]} ${p.y+20} ${p.a} ${leftY+7}Z`),core);
 stroke(g,path(`M${p.a+6} ${leftY+9}Q${near} ${p.y+20} ${p.b-8} ${rightY+10}`),bark,1.5);
 for(let i=0;i<2;i++){const xx=p.a+w*(.18+rand(id*13+i)*.5);stroke(g,path(`M${xx} ${height(p,xx)+13+i*6}Q${(xx+rootX)/2} ${p.y+22+i*6} ${rootX} ${rootY-5}`),'#293f5354',1.5)}
 g.restore();
 const snowA=.97*(1-thaw*.86);
 if(snowA>.03){
  g.save();g.globalAlpha=snowA;
  const snow=path(`${top}L${p.b-2} ${rightY+4}Q${mid+w*.18} ${p.y+14} ${mid} ${height(p,mid)+6}Q${mid-w*.18} ${p.y+12} ${p.a+3} ${leftY+4}Z`);
  fill(g,snow,'#e6f2f6');g.restore()
 }
 if(stage<9){
  for(let j=0;j<3;j++){
   const u=.23+j*.23,[ix,iy]=j%2?quadPoint(rootX-10,rootY,lowerLeft[0],lowerLeft[1],p.a,leftY+7,u):quadPoint(p.b,rightY+6,lowerRight[0],lowerRight[1],rootX+10,rootY,u);
   if(ix<p.a+9||ix>p.b-9)continue;
   iceSpike(g,ix,iy,(1-stage/10)*(18+rand(id*17+j)*19),2.6)
  }
 }
 // A few real sprigs emerge from the edge only during thaw, rooted in
 // the bark. The snow cap remains readable as the walking surface.
 if(stage>=5)for(let j=0;j<(w>240?3:1);j++){
  const x=p.a+w*(.18+j*.30+rand(id*7+j)*.06),y=height(p,x);
  const sprig=path(`M${x} ${y+13}Q${x-11} ${y+1} ${x-28} ${y+9}Q${x-10} ${y+17} ${x} ${y+13}Q${x+15} ${y+1} ${x+27} ${y+9}Q${x+14} ${y+18} ${x} ${y+13}Z`);
  fill(g,sprig,hexMix('#587e78','#689e79',thaw));
  if(stage>=9&&j%2===0){const c=['#eeb0c7','#e9cc93','#c6bee8'][(id+j)%3];wildflower(g,x+8,y,4.1,c,j+id);if(stage>=11){wildflower(g,x+17,y+2,3.2,c,j+id+3);wildflower(g,x-5,y+1,3.4,['#e5cf98','#eeb0c7','#dbc5ec'][(id+j)%3],j+id+1)}}
 }
}
// Four individually shaped rock spurs descend into the valley floor.
// They sit behind the trunks and every walkable shelf. No dangling skirts.
const rockSpurs=[
 {b:[676,730,1034,1023],outline:'M714 732L987 732 970 779 937 807 953 841 940 884 978 930 1005 952 1034 1019Q850 1030 676 1017L701 973 727 922 715 887 746 840 733 794Z',ridge:'M841 741L858 813 833 865 854 925 835 1019',face:'M841 741L987 732 970 779 937 807 953 841 940 884 978 930 1005 952 1034 1019L835 1019 854 925 833 865 858 813Z'},
 {b:[1050,310,1460,1025],outline:'M1094 312L1390 312 1358 363 1339 411 1368 466 1350 519 1383 586 1362 633 1396 704 1374 783 1410 855 1397 905 1460 1022L1050 1022 1093 929 1076 870 1111 811 1100 757 1138 698 1118 632 1142 572 1134 505 1154 445 1120 389Z',ridge:'M1244 319L1228 399 1260 465 1238 553 1267 634 1244 727 1280 807 1258 902 1282 1022',face:'M1244 319L1390 312 1358 363 1339 411 1368 466 1350 519 1383 586 1362 633 1396 704 1374 783 1410 855 1397 905 1460 1022L1282 1022 1258 902 1280 807 1244 727 1267 634 1238 553 1260 465 1228 399Z'},
 {b:[1455,700,1808,1022],outline:'M1492 704L1770 704 1743 761 1753 797 1725 843 1751 893 1740 928 1808 1020L1455 1020 1481 963 1511 920 1498 872 1524 826 1511 780Z',ridge:'M1631 711L1606 779 1641 835 1612 911 1636 1020',face:'M1631 711L1770 704 1743 761 1753 797 1725 843 1751 893 1740 928 1808 1020L1636 1020 1612 911 1641 835 1606 779Z'},
 {b:[1830,580,2203,1022],outline:'M1874 582L2131 582 2114 628 2094 685 2125 731 2107 782 2151 840 2133 895 2181 958 2203 1019L1830 1019 1866 959 1854 893 1901 838 1884 778 1910 722 1890 669Z',ridge:'M1996 590L2018 655 1989 720 2011 798 1984 870 2022 947 2010 1019',face:'M1996 590L2131 582 2114 628 2094 685 2125 731 2107 782 2151 840 2133 895 2181 958 2203 1019L2010 1019 2022 947 1984 870 2011 798 1989 720 2018 655Z'}
].map(o=>({...o,shape:path(o.outline),facet:path(o.face),seam:path(o.ridge)}));
function drawRockSpurs(g,l,t,r,b,stage){
 const thaw=stage/13;
 for(let i=0;i<rockSpurs.length;i++){
  const o=rockSpurs[i];if(!overlaps(o.b,l,t,r,b))continue;
  const [left,top,right,bottom]=o.b,w=right-left;
  const light=hexMix('#8fa9bc','#96ae9d',thaw*.6),dark=hexMix('#56768e','#5c8177',thaw*.67);
  fill(g,o.shape,light);g.save();g.clip(o.shape);
  fill(g,o.facet,dark);
  // Recessed, vertical carved stone details: ancient mountain sanctuary
  // rather than repeated scratch marks. They cannot be mistaken for ledges.
  const ax=left+w*.28,ay=top+Math.min(92,(bottom-top)*.23),aw=Math.min(42,w*.15),ah=Math.min(105,(bottom-top)*.28);
  const arch=path(`M${ax-aw/2} ${ay+ah}V${ay+aw/2}Q${ax-aw/2} ${ay} ${ax} ${ay}Q${ax+aw/2} ${ay} ${ax+aw/2} ${ay+aw/2}V${ay+ah}Z`);
  fill(g,arch,hexMix('#667f94','#779388',thaw*.5));
  const inner=path(`M${ax-aw*.29} ${ay+ah-5}V${ay+aw*.55}Q${ax-aw*.29} ${ay+8} ${ax} ${ay+8}Q${ax+aw*.29} ${ay+8} ${ax+aw*.29} ${ay+aw*.55}V${ay+ah-5}Z`);
  fill(g,inner,hexMix('#4d6d85','#597a70',thaw*.5));
  stroke(g,o.seam,'#d1e5ea39',2.2);
  for(let n=0;n<2;n++){const xx=left+w*(.12+n*.27),yy=top+57+n*41;stroke(g,path(`M${xx} ${yy}L${xx-9} ${bottom-60}`),'#d3e2ea28',1.6)}
  const wash=g.createLinearGradient(0,top,0,bottom);wash.addColorStop(0,'#e3eff414');wash.addColorStop(1,'#263e582b');g.fillStyle=wash;g.fillRect(left,top,w,bottom-top);
  g.restore()
 }
}
function drawLedge(g,p,id,stage){
 const thaw=stage/13,w=p.b-p.a,mid=(p.a+p.b)/2;
 // Broad engineered-looking stone cap, two clear planes, a simple carved
 // bevel. Vary the taper so every shelf looks like a deliberate part of
 // its parent rock tower. The playable top stays exactly y=p.y.
 const bottom=p.y+41+id%3*6,notch=p.a+w*(.40+(id%3)*.07);
 const shelf=path(`M${p.a} ${p.y}H${p.b}L${p.b-18} ${p.y+17} ${p.b-w*.16} ${bottom-8} ${notch} ${bottom} ${p.a+w*.13} ${bottom-7} ${p.a+9} ${p.y+17}Z`);
 fill(g,shelf,hexMix('#8ca8b9','#95ad95',thaw*.62));
 fill(g,path(`M${p.a+9} ${p.y+17}L${p.b-18} ${p.y+17} ${p.b-w*.16} ${bottom-8} ${notch} ${bottom} ${p.a+w*.13} ${bottom-7}Z`),hexMix('#57768c','#658777',thaw*.62));
 fill(g,path(`M${notch} ${p.y+17}H${p.b-18}L${p.b-w*.16} ${bottom-8} ${notch} ${bottom}Z`),hexMix('#496982','#56796b',thaw*.48));
 stroke(g,path(`M${p.a+9} ${p.y+17}H${p.b-18}`),'#d4e6ed67',1.6);
 const snowA=.98*(1-thaw*.86);
 if(snowA>.03){g.save();g.globalAlpha=snowA;
  fill(g,path(`M${p.a-2} ${p.y+1}Q${p.a+w*.25} ${p.y-2} ${mid} ${p.y}T${p.b+3} ${p.y+1}L${p.b-5} ${p.y+7}Q${mid} ${p.y+10} ${p.a+8} ${p.y+6}Z`),'#e6f3f7');g.restore()}
 if(stage<9){const edges=[[p.a+9,p.y+17],[p.a+w*.13,bottom-7],[notch,bottom],[p.b-w*.16,bottom-8],[p.b-18,p.y+17]];
  for(let j=0;j<3;j++){const [ax,ay]=edges[j+1],[bx,by]=edges[j+2],u=.28+rand(id*17+j)*.48;iceSpike(g,mix(ax,bx,u),mix(ay,by,u),(1-stage/10)*(18+rand(id*19+j)*15),2.3)}
 }
}
// Alpine flowers have rooted curved stems, individual leaves and small
// painted blossoms (primrose, crocus, and a pale mountain daisy).
function wildflower(g,x,y,s,c,seed){
 const v=seed%3,stem=12+v*3+rand(seed*17)*5,lean=(rand(seed*11)-.5)*7;
 g.save();g.translate(x,y);
 stroke(g,path(`M0 0Q${lean*.6+1} -${stem*.55} ${lean} -${stem}`),'#659070',1.15);
 for(const [side,dy] of [[-1,5],[1,9]]){
  fill(g,path(`M${lean*.25} -${dy}Q${side*7} -${dy+6} ${side*9} -${dy+5}Q${side*6} -${dy+1} ${lean*.25} -${dy}Z`),side===1?'#8aaf86':'#6e9978')
 }
 g.translate(lean,-stem);
 if(v===1){ // Crocus: slender petals cupped above the calyx.
  fill(g,path(`M0 ${s*.64}Q${-s*1.2} 0 ${-s*.86} ${-s*1.2}Q${-s*.12} ${-s*.95} 0 ${-s*.36}Q${s*.12} ${-s*.95} ${s*.86} ${-s*1.2}Q${s*1.2} 0 0 ${s*.64}Z`),c);
  fill(g,path(`M0 ${s*.58}Q${-s*.57} ${-s*.3} 0 ${-s*1.23}Q${s*.57} ${-s*.3} 0 ${s*.58}Z`),'#f0e1f0');ellipse(g,0,s*.1,s*.2,s*.37,'#f1cf8a');
 }else{
  const n=v===0?5:7;
  for(let j=0;j<n;j++){g.save();g.rotate(j*TAU/n+seed*.17);
   ellipse(g,0,-s*.58,v===0?s*.52:s*.3,s*.74,c);
   ellipse(g,0,-s*.81,s*.19,s*.27,'#fff5f096');g.restore()}
  ellipse(g,0,0,s*.36,s*.34,'#d9ae68');ellipse(g,-s*.08,-s*.08,s*.2,s*.16,'#f5e5aa')
 }
 g.restore();
}
function tuft(g,x,y,seed,stage){
 const thaw=stage/13,s=.7+rand(seed*7)*.9;
 g.save();g.translate(x,y);g.scale(s,s);
 const colors=['#779d85','#9cba88','#649979'];
 for(let i=0;i<4;i++){const dx=(i-1.5)*6,L=8+rand(seed*9+i)*12;
  fill(g,path(`M0 0Q${dx*.45} -${L*.64} ${dx} -${L}Q${dx+2.5} -${L*.35} 1 0Z`),hexMix('#8fae9d',colors[(seed+i)%3],thaw));}
 if(stage>=9&&seed%4===0)wildflower(g,3,0,4,['#f6c4dc','#f0dbb7','#d4c5ed','#ddadb9'][seed%4],seed);
 g.restore();
}
// Two frozen waterfalls in cliff notches. Static scenery shows the ice
// columns and, as stage rises, the open channel; drawLife animates the flow.
const falls=[{x:452,top:300},{x:1812,top:270}];
function drawFallsStatic(g,stage){
 const thaw=stage/13;
 for(const f of falls){
  // The source is visibly cut into a high stone notch, with two broad
  // planes following the overall sculpture of the valley.
  for(const side of [-1,1]){
   const cliff=path(`M${f.x+side*17} ${f.top-67}L${f.x+side*62} ${f.top-36} ${f.x+side*45} ${f.top+142} ${f.x+side*59} ${f.top+310} ${f.x+side*39} ${f.top+486} ${f.x+side*63} 1010H${f.x+side*15}Q${f.x+side*28} 650 ${f.x+side*17} ${f.top-67}Z`);
   fill(g,cliff,hexMix(side<0?'#7f9caf':'#506f88',side<0?'#93ab94':'#547b70',thaw*.62));
   fill(g,path(`M${f.x+side*17} ${f.top-67}L${f.x+side*36} ${f.top-14} ${f.x+side*28} ${f.top+207} ${f.x+side*17} ${f.top+476} ${f.x+side*15} 1010Q${f.x+side*28} 650 ${f.x+side*17} ${f.top-67}Z`),hexMix('#506f85','#627d71',thaw*.54));
  }
  const recess=path(`M${f.x-26} ${f.top+29}V${f.top-5}Q${f.x-21} ${f.top-38} ${f.x} ${f.top-40}Q${f.x+24} ${f.top-39} ${f.x+26} ${f.top-3}V${f.top+29}Z`);
  fill(g,recess,hexMix('#39596f','#446a62',thaw*.7));
  stroke(g,path(`M${f.x-27} ${f.top+4}Q${f.x-27} ${f.top-41} ${f.x} ${f.top-43}Q${f.x+28} ${f.top-42} ${f.x+29} ${f.top+6}`),'#c1d6df92',3);
  // At first, angular ice sits against the stone. By late thaw, the
  // bright ribbon opens into transparent blue meltwater with side seams.
  const iceW=mix(23,5,thaw);
  const ice=path(`M${f.x-iceW} ${f.top+8}Q${f.x} ${f.top-5} ${f.x+iceW} ${f.top+8}L${f.x+iceW*.68} 1000 ${f.x-iceW*.81} 1000Z`);
  const iceGrad=g.createLinearGradient(f.x-iceW,0,f.x+iceW,0);
  iceGrad.addColorStop(0,'#9ac8dfb0');iceGrad.addColorStop(.48,'#dbf2f8db');iceGrad.addColorStop(1,'#8cbed4c0');fill(g,ice,iceGrad);
  if(stage<10)for(let i=0;i<3;i++){const px=f.x-iceW+(i+.8)*iceW*.55;
   stroke(g,path(`M${px} ${f.top+18}L${px+2} ${f.top+250} ${px-2} ${f.top+420} ${px+2} 997`),`rgba(250,255,255,${.36*(1-thaw*.7)})`,1.3)}
  if(stage>=4){
   const w=mix(4,16,(stage-4)/9),chan=path(`M${f.x-w*.8} ${f.top+7}Q${f.x} ${f.top-3} ${f.x+w*.8} ${f.top+7}Q${f.x+w+3} 615 ${f.x+w*.65} 1000L${f.x-w*.65} 1000Q${f.x-w} 615 ${f.x-w*.8} ${f.top+7}Z`);
   const cg=g.createLinearGradient(f.x-w,0,f.x+w,0);cg.addColorStop(0,'#6da5c1aa');cg.addColorStop(.52,'#b1dce5d9');cg.addColorStop(1,'#4e97b5bd');fill(g,chan,cg)
  }
  ellipse(g,f.x,1002,66,10,`rgba(235,249,255,${.82*(1-thaw*.65)})`);
 }
}
const midPines=Array.from({length:15},(_,i)=>({x:60+i*158+rand(i*29)*70,s:1.05+rand(i*31)*.75,seed:i*17+3})).filter(p=>!greatPines.some(tree=>Math.abs(tree.x-p.x)<120));
// Exact silhouettes are repainted only over Bunny Fox's small actor canvas.
function foregroundPines(x,y,on,to){if((on!==0&&to!==0)||y<936||y>1020)return [];return [...greatPines.filter(p=>Math.abs(p.x-x)<75).map(p=>({p,great:true})),...midPines.filter(p=>Math.abs(p.x-PORTAL_X)>190&&Math.abs(p.x-x)<115*p.s+30).map(p=>({p,great:false}))]}
function drawValley(g,stage,l,r){
 const thaw=stage/13;
 // Snowfield valley floor giving way to spring meadow at the edges.
 const grad=g.createLinearGradient(0,940,0,1125);
 grad.addColorStop(0,hexMix('#eef6fa','#a8cc96',thaw*.75));
 grad.addColorStop(.45,hexMix('#ddebf4','#8fbc82',thaw*.8));
 grad.addColorStop(1,hexMix('#c3d9e8','#6da06e',thaw*.85));
 g.fillStyle=grad;g.fillRect(l,958,r-l,167);
 for(let i=0;i<12;i++){const x=i*220-100;if(x+250<l||x>r)continue;fill(g,path(`M${x} 1000Q${x+54} 965 ${x+106} 982T${x+228} 1000L${x+228} 1020L${x} 1020Z`),hexMix('#a9c5d8','#91be96',thaw));}
 // The frozen lake: a broad ice sheet that cracks, darkens and opens.
 const lake=path('M-100 1000Q420 972 900 992Q1420 1012 1900 990Q2180 978 2400 996L2400 1125L-100 1125Z');
 const lg=g.createLinearGradient(0,975,0,1125);
 lg.addColorStop(0,hexMix('#e6f4fb','#7fc4dc',thaw));
 lg.addColorStop(.5,hexMix('#cfe9f6','#4d9ec4',thaw));
 lg.addColorStop(1,hexMix('#aecfe6','#2f7ba6',thaw));
 fill(g,lake,lg);
 g.save();g.clip(lake);
 // Pressure cracks, brightest while the ice is still holding.
 const crackA=clamp(1-Math.abs(thaw-.38)*2.4,.12,1);
 for(let i=0;i<26;i++){
  const x=rand(i*3+7)*W,y=1006+rand(i*5+2)*86,dx=26+rand(i+9)*70,dy=(rand(i+21)-.5)*22;
  stroke(g,path(`M${x} ${y}l${dx*.4} ${dy*.6} ${dx*.6} ${-dy*.4}m${-dx*.55} ${dy*.1}l${dx*.22} ${dy+9}`),
    `rgba(255,255,255,${.65*crackA})`,1.6);
 }
 // Melt pools spreading from the waterfalls and the sunny shore.
 if(stage>=2)for(let i=0;i<9;i++){
  const x=[452,1812,240,760,1180,1520,2050,560,1320][i],y=1008+rand(i*7)*52;
  const rx=(16+stage*7)*(0.7+rand(i*3)*.6);
  ellipse(g,x,y,rx,rx*.24,`rgba(70,160,200,${.25+thaw*.55})`);
  ellipse(g,x-rx*.3,y-2,rx*.42,rx*.09,'rgba(255,255,255,.5)');
 }
 // Snow drifts along the shore, shrinking back.
 for(let i=0;i<22;i++){
  const x=i*108+rand(i*11)*44,y=994+rand(i*13)*14,rx=(54+rand(i*7)*46)*(1-thaw*.72);
  if(rx<7)continue;
  ellipse(g,x,y,rx,10+rand(i)*7,`rgba(252,254,255,${.96*(1-thaw*.55)})`);
 }
 g.restore();
}
// Paint the actual walking bank over the far rock bases. The shallow, wavy
// crest tracks y=1000 (the collision floor) closely; below it the snow melts
// into the lake colour without an artificial horizontal edge.
function drawWalkingBank(g,stage,l,t,r,b){
 if(b<984||t>1050)return;
 const thaw=stage/13,start=Math.floor((l-36)/36)*36,end=Math.ceil((r+36)/36)*36;
 const edge=x=>997+3.6*Math.sin(x*.025)+2.4*Math.sin(x*.057+1.4);
 const p=new Path2D();p.moveTo(start,edge(start));
 for(let x=start+36;x<=end;x+=36)p.lineTo(x,edge(x));
 p.lineTo(end,1044);p.lineTo(start,1044);p.closePath();
 const grad=g.createLinearGradient(0,992,0,1045);
 grad.addColorStop(0,hexMix('#e9f5fa','#a8cb9b',thaw*.86));
 grad.addColorStop(.38,hexMix('#e3f0f6','#9fc49b',thaw*.80));
 grad.addColorStop(.65,`rgba(192,225,238,${.86*(1-thaw*.65)})`);
 grad.addColorStop(1,'rgba(157,206,225,0)');
 fill(g,p,grad);
 // Snow clusters on the shoulder, reducing naturally as spring approaches.
 for(let n=Math.floor(l/100)-1;n<=Math.ceil(r/100)+1;n++){
  const x=n*100+rand(n+81)*37,rx=(24+rand(n+19)*27)*(1-thaw*.72);
  if(rx<5)continue;ellipse(g,x,edge(x)+4,rx,5+rand(n+32)*5,hexMix('#f1f8fc','#b0d1aa',thaw*.86));
 }
 drawBankPools(g,'frozen',stage,l,r);
 // Spring growth along the shore and on the ledges.
 if(stage>=5)for(let i=0;i<70;i++){
  const x=rand(i*17+4)*W,y=992+rand(i*19)*16;
  if(x<l-30||x>r+30)continue;
  const threshold=5+Math.floor(rand(i*23)*8);
  if(stage>=threshold)tuft(g,x,y,i*3+1,stage);
 }
}
function createScenery(){
 return Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer<3){drawFar(g,layer,l,t,r,b,stage);return}
  drawValley(g,stage,l,r);
  drawRockSpurs(g,l,t,r,b,stage);
  drawFallsStatic(g,stage);
  drawWalkingBank(g,stage,l,t,r,b);
  for(const tree of greatPines)if(tree.x>l-320&&tree.x<r+320)drawGreatPine(g,tree,stage);
  // Mid-ground pines between the great trees, varied and snow-laden.
  for(const p of midPines){if(p.x<l-190||p.x>r+190)continue;pine(g,p.x,1002,p.s,p.seed,stage)}
  platforms.forEach((p,id)=>{
   if(id===0||p.b<l-230||p.a>r+230)return;
   if(p.k==='branch'||p.k==='root')drawLimb(g,p,id,stage);else drawLedge(g,p,id,stage);
  });
  // Foreground snowbank silhouettes framing the valley floor.
  const thaw=stage/13;
  for(const [x,rx] of [[-60,300],[560,240],[1240,280],[1900,260],[2380,320]]){
   if(x+rx<l||x-rx>r)continue;
   ellipse(g,x,1128,rx,64*(1-thaw*.45),hexMix('#dfeef7','#7fae7c',thaw*.8));
  }
 },{coverNear:(x,y,on,to)=>foregroundPines(x,y,on,to).length>0,actorForeground:(g,stage,x,y,on,to)=>{for(const {p,great} of foregroundPines(x,y,on,to)){if(great)drawGreatPine(g,p,stage);else pine(g,p.x,1002,p.s,p.seed,stage)}}});
}
// ---- Animated life: snowfall easing off, drips, waterfall flow, wildlife.
const animalHits=[],animalActions=new Map();let clock=0;
function resetLife(){animalHits.length=0;animalActions.clear()}
function interactLife(x,y,stage){const hit=animalHits.find(q=>Math.hypot(q.x-x,q.y-y)<30);if(!hit)return false;animalActions.set(hit.id,clock);return true}
// The little red squirrel has a genuine fluffy tail, expressive face and
// articulated paws. It remains the same small tappable woodland creature.
function squirrel(g,x,y,t,dir,squat=0){
 const hop=Math.max(0,squat),bob=Math.sin(t/170)*.8,step=Math.sin(t/105)*2.2;
 g.save();g.translate(x,y);g.scale(dir,1);
 g.save();g.translate(0,bob);g.scale(1+hop*.07,1-hop*.09);
 const cocoa='#704b3d',rust='#bd7244',light='#e5a46c',cream='#ffe5c4';
 // Bushy tail sways independently of the body.
 g.save();g.translate(-8,-8);g.rotate(.08*Math.sin(t/260)+hop*.10);
 const tail=path('M2 3C-5 6-17 0-20-12C-27-26-22-38-11-39C-4-40 1-34-2-27Q-4-22-10-22C-3-20 4-12 2 3Z');
 fill(g,tail,cocoa);g.save();g.translate(-.5,-.7);g.scale(.92,.96);
 fill(g,path('M2 3C-5 6-17 0-20-12C-27-26-22-38-11-39C-4-40 1-34-2-27Q-4-22-10-22C-3-20 4-12 2 3Z'),rust);g.restore();
 fill(g,path('M-18 -33Q-13 -39 -8 -35Q-2 -31 -7 -27Q-11 -26 -12 -22Q-19 -25 -18 -33Z'),light);
 stroke(g,path('M-17 -8Q-22 -16 -18 -22M-11 -12Q-14 -20 -9 -22'),'#eab282a0',1.2);g.restore();
 // Back leg, torso, belly, forearm and feet.
 ellipse(g,-7,-4,5,3,cocoa,-.15);ellipse(g,1,-5,4.8,2.4,cocoa,.1);
 fill(g,path('M-10 -5Q-14 -15 -5 -19Q4 -22 11 -13Q14 -5 8 -2Q1 2-10 -5Z'),cocoa);
 fill(g,path('M-9 -6Q-12 -14 -4 -18Q4 -20 10 -12Q12 -5 7 -3Q1 0-9 -6Z'),rust);
 ellipse(g,5,-7,5.7,5.1,cream,-.2);
 ellipse(g,-7+step,-1.6,5,2.8,light,-.06);ellipse(g,5-step,-1.6,4.3,2.4,rust,.1);
 stroke(g,path('M8 -10Q12 -7 10 -4'),cocoa,2.1);
 // Rounded cheek and small upright ears, with soft dark outline.
 fill(g,path('M4 -21Q0 -29 5 -32Q9 -33 10 -25Q13 -27 17 -33Q22 -30 18 -21Z'),cocoa);
 fill(g,path('M5 -23Q2 -29 5 -30Q8 -30 8 -23M14 -23Q16 -30 18 -30L16 -22Z'),light);
 fill(g,path('M3 -20Q4 -26 12 -25Q20 -24 21 -18Q22 -14 25 -12Q23 -8 17 -8Q11 -7 7 -10Q2 -14 3 -20Z'),cocoa);
 fill(g,path('M4 -20Q5 -25 12 -24Q19 -23 20 -17Q21 -14 24 -12Q22 -9 16 -9Q10 -8 7 -11Q3 -14 4 -20Z'),light);
 ellipse(g,19,-12,5.5,3.8,cream,-.12);
 ellipse(g,24,-13,1.5,1.15,'#543b36');const blink=(t%4300)>4170;
 ellipse(g,15,-18,blink?2.2:2.35,blink?.4:2.65,'#392f30');
 if(!blink)ellipse(g,15.7,-19,.7,.7,'#fff7e6');
 stroke(g,path('M20 -10q2 1 3 -1'),'#90604b',.7);
 g.restore();g.restore();
}
function owl(g,x,y,t,blink){
 g.save();g.translate(x,y);
 ellipse(g,0,-13,11,14,'#8a7a68');ellipse(g,0,-9,7.5,9,'#e6dbc8');
 fill(g,path('M-10 -24L-6 -31 -2 -25Z'),'#776652');fill(g,path('M10 -24L6 -31 2 -25Z'),'#776652');
 for(const side of [-1,1]){ellipse(g,side*4.6,-18,3.6,3.6,'#f7f2e4');
  if(!blink)ellipse(g,side*4.6,-18,1.7,1.7,'#33302a');}
 fill(g,path('M-2 -13L2 -13 0 -9Z'),'#d9a441');
 g.restore();
}
function bird(g,x,y,t,i){
 g.save();g.translate(x,y);g.rotate(Math.sin(t/420+i)*.1);
 fill(g,path('M-13 1Q-6 -5 3 -3L10 0 3 4Q-7 7-13 1Z'),'#dfe9ee');
 fill(g,path('M3 -3L11 -7 10 0Z'),'#c96f5a');
 g.save();g.rotate(Math.sin(t/100+i)*.75);fill(g,path('M0 0Q-8 -16 -18 -8Q-14 5 0 0Z'),'#a9c4d2');g.restore();
 ellipse(g,5,-2,1.2,1.2,'#33424e');g.restore();
}
function butterfly(g,x,y,t,seed){
 g.save();g.translate(x,y);
 const flap=.3+.7*Math.abs(Math.sin(t/130+seed));
 for(const side of [-1,1]){g.save();g.scale(side*flap,1);
  ellipse(g,7,-4,8,5,['#f2b8d0','#b8d8f2','#f6dc9b'][seed%3],-.5);
  ellipse(g,6,3,6,4,['#e79ec0','#9cc4e8','#eec97e'][seed%3],.4);g.restore();}
 ellipse(g,0,0,1.6,6,'#5a4a52');g.restore();
}
function drawLife(g,stage,t,cx,cy,w,h){
 clock=t;animalHits.length=0;
 const visible=(x,y,m=55)=>x>=cx-m&&x<=cx+w+m&&y>=cy-m&&y<=cy+h+m;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,tt=reduced?0:t;
 const thaw=stage/13;
 // Snowfall, thinning as spring arrives.
 const flakes=Math.round(90*(1-thaw*.88));
 g.fillStyle='rgba(255,255,255,.88)';
 for(let i=0;i<flakes;i++){
  const x=(rand(i*3+1)*W+tt*.018*(0.5+rand(i)) )%W;
  const y=(rand(i*7+2)*1150+tt*.045*(0.6+rand(i*11)))%1150-40;
  if(!visible(x,y,20))continue;
  g.beginPath();g.arc(x+Math.sin(tt/900+i)*9,y,1.1+rand(i*13)*2.1,0,TAU);g.fill();
 }
 // Melt drips from branch icicles once the thaw begins.
 if(stage>=1&&stage<13){
  g.fillStyle='rgba(140,210,245,.9)';
  for(let i=0;i<26;i++){
   const p=platforms[1+Math.floor(rand(i*7+stage)*18)];
   const x=p.a+rand(i*13+4)*(p.b-p.a),y0=height(p,x)+18;
   const fall=((tt*.14*(0.7+rand(i)))+i*97)%260;
   if(!visible(x,y0+fall,20))continue;
   g.globalAlpha=clamp(1-fall/260,0,1)*.9;
   g.beginPath();g.ellipse(x,y0+fall,2.2,4.6,0,0,TAU);g.fill();
  }
  g.globalAlpha=1;
 }
 // Waterfall flow over the static ice channel.
 if(stage>=4)for(const f of falls){
  if(!visible(f.x,640,420))continue;
  const width=mix(4,15,(stage-4)/9);
  g.save();g.globalAlpha=.62;
  // Animated highlights should remain behind the walkable shelves.
  // Only the exposed portions of this narrow vertical channel are drawn.
  const spans=platforms.filter(p=>p.k!=='earth'&&f.x>=p.a-8&&f.x<=p.b+8).map(p=>[height(p,clamp(f.x,p.a,p.b))-2,height(p,clamp(f.x,p.a,p.b))+Math.min(95,(p.b-p.a)*.17+28)]).sort((a,b)=>a[0]-b[0]);
  const clear=new Path2D();let start=f.top+5;for(const [a,b] of spans){if(a>start)clear.rect(f.x-width-9,start,(width+9)*2,a-start);start=Math.max(start,b)}if(start<1004)clear.rect(f.x-width-9,start,(width+9)*2,1004-start);g.clip(clear);
  stroke(g,path(`M${f.x} ${f.top+6}Q${f.x+7} 560 ${f.x-3} 1000`),'rgba(190,235,250,.68)',width);
  stroke(g,path(`M${f.x} ${f.top+6}Q${f.x+7} 560 ${f.x-3} 1000`),'rgba(255,255,255,.67)',width*.27);
  for(let j=0;j<7;j++){
   const yy=f.top+((tt*.32+j*131)%(1000-f.top));
   ellipse(g,f.x+Math.sin(yy*.02)*5,yy,2,5.5,'rgba(255,255,255,.85)');
  }
  // Mist where the fall meets the lake.
  for(let j=0;j<5;j++){
   const mx=f.x+Math.sin(tt/700+j*2.1)*34,my=992-Math.abs(Math.sin(tt/520+j))*16;
   ellipse(g,mx,my,20+stage,7,'rgba(240,250,255,.35)');
  }
  g.restore();
 }
 // Lake sparkle and, late on, fish rising in the open water.
 if(stage>=3){
  for(let i=0;i<30;i++){
   const x=(i*79+tt*.02)%W,y=1012+rand(i*7)*74;
   if(!visible(x,y,20))continue;
   g.globalAlpha=.18+.3*Math.abs(Math.sin(tt/480+i));
   stroke(g,path(`M${x} ${y}q11 -2 23 0`),'#eafcff',1.6);
  }
  g.globalAlpha=1;
 }
 if(stage>=10)for(let i=0;i<3;i++){
  const cycle=(tt/2600+i*.37)%1;if(cycle>.32)continue;
  const x=[620,1280,1960][i]+Math.sin(i*9)*60,y=1022-Math.sin(cycle/.32*Math.PI)*30;
  if(!visible(x,y))continue;
  g.save();g.translate(x,y);g.rotate(Math.cos(cycle/.32*Math.PI)*-.7);
  fill(g,path('M-13 0Q-4 -7 8 -3L15 0 8 4Q-4 7-13 0Z'),'#7fb6c9');
  fill(g,path('M-13 0L-20 -6 -19 5Z'),'#5d97ad');ellipse(g,8,-1,1.4,1.4,'#274b5c');g.restore();
  stroke(g,path(`M${x-22} 1024q22 8 44 0`),'rgba(255,255,255,.65)',1.8);
 }
 // Wildlife returns in step with the thaw; squirrel and owl are tappable.
 if(stage>=5){
  const d=clock-(animalActions.get(0)??-1e6);if(d>900)animalActions.delete(0);
  const hop=d>=0&&d<900?Math.sin(d/900*Math.PI):0;
  const sx=760+Math.sin(tt/2100)*150+hop*46,sy=height(platforms[6],clamp(sx,660,920));
  if(visible(sx,sy)){squirrel(g,sx,sy-hop*16,tt,Math.cos(tt/2100)>0?1:-1,hop);animalHits.push({id:0,x:sx,y:sy-14});}
 }
 if(stage>=3){
  const ox=1690,oy=height(platforms[9],ox);
  if(visible(ox,oy)){owl(g,ox,oy,tt,Math.sin(tt/1700)>0.96);animalHits.push({id:1,x:ox,y:oy-14});}
 }
 if(stage>=7)for(let i=0;i<(stage>=11?5:3);i++){
  const x=340+i*430+Math.sin(tt/2600+i)*140,y=230+Math.cos(tt/1800+i)*70+70*(i%2);
  if(visible(x,y))bird(g,x,y,tt,i);
 }
 if(stage>=10)for(let i=0;i<7;i++){
  const x=220+i*310+Math.sin(tt/900+i*2)*46,y=880+Math.cos(tt/700+i)*54;
  if(visible(x,y))butterfly(g,x,y,tt,i);
 }
 // Drifting petals and melt sparkles in the spring light.
 if(stage>=11)for(let i=0;i<16;i++){
  const x=rand(i*7+21)*W+Math.sin(tt/1400+i)*16,y=170+(tt*.02+rand(i+47)*800)%800;
  if(visible(x,y)){g.save();g.translate(x,y);g.rotate(tt/1500+i);
   ellipse(g,0,0,3.2,5,['#f6c4dc','#f1bba9','#e3dbb3'][i%3]+'b0');g.restore();}
 }
}
// A little alpine garland blossoms along the outside of the mission orb.
// Keep it away from the word and instructions, and vary the flowers.
function missionSprig(x,y,scale,variant,col,mirror){
 const stem=28+variant*4;
 let blossom='';
 if(variant===1)blossom='<path d="M0 7Q-10 1-8-10Q-2-9 0-2Q2-9 8-10Q10 1 0 7Z" fill="'+col+'"/><path d="M0 6Q-5-2 0-11Q5-2 0 6Z" fill="#f2e1ef"/>';
 else{const n=variant===0?5:7;for(let j=0;j<n;j++)blossom+='<ellipse cx="0" cy="-5.7" rx="'+(variant===0?4.4:2.9)+'" ry="6.8" transform="rotate('+(j*360/n)+')" fill="'+col+'"/>';blossom+='<circle r="3.3" fill="#e4c47d"/><circle cx="-.7" cy="-1" r="1.6" fill="#fff0b4"/>'}
 return '<g transform="translate('+x+' '+y+') scale('+(mirror?-scale:scale)+' '+scale+')"><path d="M0 0Q4 -15 1 -'+stem+'" fill="none" stroke="#9abe91" stroke-width="2.2" stroke-linecap="round"/><path d="M1 -9Q-13 -20-15 -16Q-12 -9 1 -9ZM2 -17Q13 -27 15 -20Q11 -14 2 -17Z" fill="#84ad8b"/><g transform="translate(1 -'+stem+')">'+blossom+'</g></g>'
}
function missionGrowth(stage){
 const groups=[];
 for(let j=1;j<=Math.min(stage,13);j++){
  let art='';
  if(j===1)art='<path d="M180 206q-9 20 0 30q9 -10 0 -30Z" fill="#bfe9fa"/><path d="M158 248q22 9 44 0" fill="none" stroke="#a8dff2" stroke-width="2.5" stroke-linecap="round"/>';
  else if(j<5){const width=26+j*12,yy=250-j*2;art='<path d="M'+(180-width)+' '+yy+'q'+width+' 13 '+(width*2)+' 0" fill="none" stroke="#8fd0ea" stroke-width="'+(2.2+j*.35)+'" stroke-linecap="round"/>';}
  else if(j<8){const x=107-(j-5)*13;
   art=[x,360-x].map((xx,i)=>'<g transform="translate('+xx+' 236) scale('+(i?-1:1)+' 1)"><path d="M0 0Q-3 -19 4 -34" stroke="#91b791" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M1 -12Q-14 -27-17 -20Q-12 -12 1 -12ZM2 -19Q12 -32 16 -25Q11 -18 2 -19Z" fill="#a0c396"/><path d="M4 -34Q-2 -40 4 -44Q10 -40 4 -34Z" fill="#c4e3ae"/></g>').join('');}
  else{const i=j-8,xs=[77,105,63,94,49,116],ys=[227,241,211,218,193,205],cs=['#efc0d5','#e9d7ae','#d8c2ed','#f0d5dc','#f2dcb8','#cfbee6'];
   art=missionSprig(xs[i],ys[i],.86+(i%2)*.13,i%3,cs[i],false)+missionSprig(360-xs[i]+(i%2?4:-2),ys[i]-5,.78+(i%3)*.11,(i+1)%3,cs[(i+2)%6],true);
  }
  groups.push('<g class="'+(j===stage?'forest-growth-fresh':'')+'">'+art+'</g>');
 }
 return '<g class="mission-growth" aria-hidden="true">'+groups.join('')+'</g>';
}
export const frozenWorld={platforms,links,locations,height,growth,sky,skyTop:'#363e68',skyMiddle:'#6787ad',skyTopStages,skyMiddleStages,
 createScenery,drawLife,interactLife,resetLife,missionGrowth,bankWetness:(x,y,stage)=>bankWetness('frozen',x,y,stage),snowDepth:(on,x,y,stage)=>clamp((11-stage)/11,0,1)};


export {pine as chamberPine};
