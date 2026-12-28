// The Forgotten River. All navigable surfaces are authored sandstone shelves.
// Static vector geometry is drawn via the shared 512px chunk cache.
import {bankWetness,drawBankPools} from './bank-water.js?v=1';
const W=2300, GROUND=1000, TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rand=i=>{const h=Math.sin(i*127.1+311.7)*43758.5453123;return h-Math.floor(h)};
const palette=['#b97a53','#d1986b','#e4b481','#9d624c','#c48661'];
const greens=['#789d74','#97b389','#b5c08a','#5c967c'];
const colors=['#e6a9ba','#eac39b','#efce80','#de8e94','#d8e1aa'];
const path=d=>new Path2D(d);
const fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)};
const stroke=(g,p,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const ellipse=(g,x,y,rx,ry,c,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fillStyle=c;g.fill()};
const overlaps=(a,l,t,r,b)=>a[2]>=l&&a[0]<=r&&a[3]>=t&&a[1]<=b;
const rock=(a,b,y,owner,slope=0)=>({a,b,y,k:'shelf',owner,slope});
const platforms=[{a:0,b:2300,y:1000,k:'earth',owner:-1},
 rock(115,545,860,0,-8),rock(570,930,710,1,5),rock(1010,1410,850,2,-10),rock(1470,1825,675,3,5),
 rock(1010,1390,530,2,-8),rock(640,965,445,1,9),rock(100,460,325,0,-9),rock(1120,1460,300,2,8),
 rock(1510,1960,430,3,-12),rock(1850,2220,595,4,7),rock(1540,1900,155,3,10),
 rock(380,480,730,0,-8),rock(470,650,570,1,7),rock(745,1100,195,1,4),rock(1940,2070,295,4,3),
 rock(2130,2270,815,4,-6),rock(100,230,530,0,7),rock(490,625,330,1,-5)];
const links=[[0,1,150,285],[0,3,1020,1130],[0,4,1800,1590],[1,2,500,625],[2,3,895,1110],[2,5,850,1070],[3,4,1370,1530],[4,5,1500,1340],[5,6,1060,900],[6,7,670,420],[6,8,910,1160],[5,8,1260,1400],[8,9,1410,1560],[9,10,1880,2000],[4,10,1770,1920],[8,11,1400,1580],[9,11,1830,1680],[0,12,250,420],[12,1,430,280],[12,13,430,570],[13,6,610,795],[7,14,400,790],[14,8,1050,1270],[11,15,1755,2000],[15,10,2000,2140],[10,16,2040,2200],[16,0,2190,1960],[12,17,420,175],[17,7,175,330],[7,18,410,560],[18,14,560,810],[18,6,560,810]];
const locations={u:[[1,300],[10,1995]],r:[[12,430],[5,1225]],h:[[2,680],[11,1650]],b:[[17,162],[4,1590]],f:[[3,1110],[7,215]],l:[[13,560],[8,1340]],j:[[6,725],[16,2200]],v:[[2,855],[5,1320]],w:[[7,390],[4,1750]],x:[[1,475],[15,2000]],y:[[6,885],[14,860]],z:[[9,1620],[14,1030]],q:[[8,1190],[11,1810]]};
function height(p,x){if(p.k==='earth')return p.y;const u=clamp((x-p.a)/(p.b-p.a),0,1),i=platforms.indexOf(p);return p.y+(p.slope||0)*(u-.5)+3*Math.sin(u*TAU+i*.8)+1.5*Math.sin(u*TAU*2.4+i)}
const growth=['The Forgotten River','First drops','Puddles gather','Water seeps','A stream returns','The river moves','Reeds rise','Cascades flow','Life returns','Lotus blossoms','Green banks','Wildflowers bloom','Golden river','The river is alive!'];
const sky=['#d8b28a','#dab48c','#dcb88f','#dfbd95','#dfc09b','#dec7a0','#d9cba2','#d8cfa4','#d6d2aa','#d9d4ae','#e0d5b1','#e7d0ad','#ebc9a3','#efc49e'];
const far=[
 [{b:[-350,245,790,1110],d:'M-350 1000L-350 629Q-142 513 28 554L84 522 104 347 155 325 322 318 347 343 371 500 419 541 546 544 589 490 690 486 790 563V1100H-350Z',c:'#b58e86'},
 {b:[435,220,1740,1110],d:'M435 1100V650L527 610 588 523 612 314 660 299 662 250 712 222 943 226 976 248 978 373 1040 399 1085 511 1195 543 1320 490 1415 492 1550 587 1740 605V1100Z',c:'#b89487'},
 {b:[1420,130,2910,1110],d:'M1420 1100V654L1550 602 1591 443 1626 430 1635 222 1686 211 1712 165 1810 151 1990 153 2024 194 2028 305 2090 324 2114 489 2216 523 2322 491 2404 565 2600 576 2910 650V1100Z',c:'#ad887e'}],
 [{b:[-300,225,750,1110],d:'M-300 1100V614L-127 509-85 394-43 381-37 300 41 279 115 281 139 304 161 455 204 468 269 410 281 367 344 352 422 356 442 389 459 540 520 578 750 654V1100Z',c:'#a97b69'},
 {b:[420,175,1675,1110],d:'M420 1100V750Q485 663 532 615L565 436 599 411 621 259 661 243 755 240 783 262 802 360 899 344 929 349 950 425 1008 446 1063 375 1104 373 1118 256 1160 229 1302 229 1336 263 1348 488 1441 520 1480 650 1675 685V1100Z',c:'#a1715d'},
 {b:[1500,205,2800,1110],d:'M1500 1100V683L1590 630 1646 504 1695 490 1710 292 1770 277 1787 238 1925 230 1967 251 1979 391 2033 396 2069 490 2140 523 2230 513 2320 605 2540 594 2800 731V1100Z',c:'#ac7960'}],
 [{b:[-210,350,632,1110],d:'M-210 1100V615L-86 578-12 544 34 422 92 389 163 391 177 445 219 468 237 589 309 622 371 593 399 541 445 516 515 531 548 623 632 696V1100Z',c:'#956b53'},
 {b:[525,295,1550,1110],d:'M525 1100V746L584 670 651 644 672 526Q677 486 716 469L741 345 783 329 879 329 902 365 917 504 959 527 1031 562 1110 510 1140 403 1191 380 1270 381 1297 421 1310 556 1363 586 1412 681 1550 740V1100Z',c:'#93634d'},
 {b:[1450,260,2800,1110],d:'M1450 1100V725L1560 680 1604 588 1660 548 1692 365 1730 343 1790 337 1815 362 1838 499 1904 522 1947 451 1986 418 2049 417 2081 448 2110 615 2161 650 2230 627 2284 589 2390 615 2600 715 2800 777V1100Z',c:'#94644f'}]
].map(layer=>layer.map(o=>({...o,p:path(o.d)})));
// The five central mesas have individually shaped eroded outlines and exposed
// strata. Every true shelf grows from one of these contiguous rock masses.
const mesas=[
 {b:[-5,268,635,1010],co:['#80513f','#af7954','#c18c60'],cx:315,d:'M-5 1000L32 927 68 888 84 802 119 743 105 689 129 618 117 555 146 519 132 472 158 416 146 366 175 319 206 300 292 286 345 299 377 275 410 284 437 317 427 380 460 425 449 488 475 539 465 600 495 657 479 733 513 800 507 867 550 922 635 1000Z'},
 {b:[490,147,1050,1010],co:['#81513e','#b17a55','#d19661'],cx:805,d:'M490 1000L548 920 577 868 562 804 601 729 588 675 624 607 611 550 651 482 634 410 657 349 650 276 686 238 715 221 742 176 786 164 869 169 897 151 934 172 953 215 938 274 965 325 947 383 971 449 951 527 985 599 970 666 999 729 981 827 1012 915 1050 1000Z'},
 {b:[936,248,1520,1010],co:['#875241','#b77d59','#d5a06c'],cx:1215,d:'M936 1000L1004 924 1029 864 1017 804 1043 730 1028 663 1070 600 1055 549 1082 499 1074 422 1106 375 1095 329 1138 299 1170 274 1236 267 1271 249 1322 272 1346 314 1333 365 1361 426 1348 483 1370 552 1357 630 1391 690 1378 755 1412 830 1397 885 1436 934 1520 1000Z'},
 {b:[1390,111,2010,1010],co:['#8c5143','#b87a53','#d6a06b'],cx:1695,d:'M1390 1000L1464 928 1490 866 1478 811 1518 737 1504 679 1535 615 1518 555 1550 490 1537 436 1568 371 1551 310 1580 249 1568 207 1602 179 1630 135 1691 126 1735 112 1784 129 1809 165 1794 220 1827 279 1814 345 1848 405 1831 471 1866 541 1848 605 1882 670 1867 750 1906 821 1893 876 1943 949 2010 1000Z'},
 {b:[1830,250,2350,1010],co:['#845344','#aa7757','#cf9869'],cx:2080,d:'M1830 1000L1898 931 1906 870 1941 813 1925 755 1951 694 1935 625 1963 566 1949 506 1981 442 1969 386 1988 341 2016 313 2046 280 2081 264 2118 257 2150 284 2176 322 2160 388 2193 438 2176 492 2208 563 2192 620 2220 699 2205 757 2250 823 2234 888 2270 946 2350 1000Z'}
].map(o=>({...o,p:path(o.d)}));
function drawMesa(g,m,index){
 const [l,t,r,b]=m.b,grad=g.createLinearGradient(l,0,r,0);grad.addColorStop(0,m.co[0]);grad.addColorStop(.43,m.co[1]);grad.addColorStop(.73,m.co[2]);grad.addColorStop(1,m.co[0]);
 fill(g,m.p,grad);g.save();g.clip(m.p);
 // Bands follow geological layers rather than an arbitrary polygon grid.
 for(let j=0;j<19;j++){
  const yy=t+29+j*47+rand(index*31+j)*26,amp=6+rand(j+index*91)*13;
  const d=path(`M${l-30} ${yy}C${l+(r-l)*.28} ${yy-amp} ${l+(r-l)*.62} ${yy+amp} ${r+30} ${yy-5}`);
  stroke(g,d,j%3===0?'#66433458':'#f0be8836',j%4===0?5.5:1.8);
  if(j%3===0)stroke(g,path(`M${l-30} ${yy+7}Q${(l+r)/2} ${yy-4} ${r+30} ${yy+7}`),'#d8a77928',2.5)
 }
 for(let j=0;j<7;j++){
  const x=l+(r-l)*(.12+rand(index*83+j)*.76),y=t+rand(index*51+j+29)*(b-t)*.65,len=45+rand(j*11+index)*140;
  stroke(g,path(`M${x} ${y}l-7 19 10 17 -5 19 13 24 -4 ${len*.25}`),'#774b3d55',1.3+rand(j)*1.0)
 }
 g.restore()
}
const shelves=platforms.slice(1).map((p,i)=>{
 const id=i+1,w=p.b-p.a,owner=mesas[p.owner],t=Math.min(p.y-22,height(p,p.a)-5),bottom=Math.max(height(p,p.a),height(p,p.b))+Math.min(111,44+w*.16);
 const points=[];for(let j=0;j<=Math.max(8,Math.ceil(w/18));j++){const x=p.a+w*j/Math.max(8,Math.ceil(w/18));points.push([x,height(p,x)])}
 const top=points.map(([x,y],j)=>`${j?'L':'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
 const c=clamp(owner.cx,p.a+w*.18,p.b-w*.18);
 // Asymmetric erosion: a shelf has a broad, fractured underside, not a
 // symmetrical floating triangle. Its deepest shoulder merges into the mesa.
 const shoulder=clamp(c+(rand(id*19)-.5)*w*.26,p.a+w*.27,p.b-w*.27);
 const left=p.a+w*(.16+rand(id*7)*.14),right=p.b-w*(.11+rand(id*11)*.11);
 const cap=path(top+` L${p.b-4} ${height(p,p.b)+10} L${right} ${p.y+22} L${right-12} ${p.y+39+rand(id)*10} L${shoulder+w*.13} ${bottom-12} Q${shoulder} ${bottom+7} ${shoulder-w*.17} ${bottom-5} L${left+9} ${p.y+42} L${left} ${p.y+26} L${p.a+7} ${height(p,p.a)+14}Z`);
 return {p,id,top:path(top),cap,c,b:[p.a-3,t,p.b+3,bottom+10],bottom}
});
function drawShelf(g,o,stage){
 const {p,id,bottom}=o,grad=g.createLinearGradient(0,p.y-14,0,bottom);grad.addColorStop(0,'#e1b180');grad.addColorStop(.18,'#b98359');grad.addColorStop(.45,'#a76d4d');grad.addColorStop(1,'#80503e');
 fill(g,o.cap,grad);g.save();g.clip(o.cap);
 for(let i=1;i<5;i++){const yy=p.y+8+i*10,dy=rand(id*33+i)*8;stroke(g,path(`M${p.a-5} ${yy}Q${o.c} ${yy+dy+6} ${p.b+6} ${yy-4}`),i%2?'#784a3b65':'#dfaf7952',i===3?2.5:1.4)}
 for(let i=0;i<3;i++){const xx=p.a+(p.b-p.a)*(.15+rand(id*13+i)*.7);stroke(g,path(`M${xx} ${p.y+7}l4 10-5 7 6 13`),'#70473766',1)}
 g.restore();stroke(g,o.top,'#f0cf9a',2.2);stroke(g,o.top,'#b87e52',.6);
 if(stage>=4)drawShelfGrowth(g,o,stage)
}
// Living edges follow the authored sandstone surfaces, never add collision geometry.
function drawShelfGrowth(g,o,stage){
 const {p,id}=o,w=p.b-p.a,life=clamp((stage-3)/10,0,1),n=Math.ceil(w/77);
 g.save();g.clip(o.cap);
 for(let i=0;i<n;i++){
  if(rand(id*97+i*11)>life*.64)continue;
  const x=p.a+(i+.5)*w/n,span=Math.min(w/n*(.27+life*.16),x-p.a,p.b-x),y=height(p,x),d=3+life*(4+rand(i+id*21)*6);
  const a=x-span,b=x+span,ya=height(p,a),yb=height(p,b);
  fill(g,path(`M${a} ${ya-2}Q${x} ${y-5} ${b} ${yb-2}Q${x+span*.5} ${y+d*.7} ${x} ${y+d}Q${x-span*.53} ${y+d*.6} ${a} ${ya+1}Z`),life>.55?'#748b52':'#8a945b');
 }
 g.restore();
 // Small trailing vines grow out of real shelf edges. No floating decorations,
 // and no growth through the river's water surface.
 if(stage<8||id%3===1||w<200)return;
 const count=1;
 for(let i=0;i<count;i++){
  const x=p.a+w*(.21+i*.55+rand(id*37+i)*.13),y=height(p,x)+2,len=Math.min(22+life*(25+rand(id*24+i)*29),895-y);
  if(len<16)continue;
  const sway=(rand(id*9+i)>.5?1:-1)*(8+rand(id*11+i)*11);
  const vx=u=>x+Math.sin(u*Math.PI*1.55)*sway;
  stroke(g,path(`M${x} ${y}Q${x+sway} ${y+len*.35} ${vx(.6)} ${y+len*.6}T${vx(1)} ${y+len}`),'#537744',2);
  for(let j=1;j<=Math.floor(len/9);j++){
   const u=j*9/len,xx=vx(u),yy=y+j*9,dir=j%2?1:-1,L=6+life*5+rand(id*j+i)*4;
   fill(g,path(`M${xx} ${yy}q${dir*L*.5} -${L*.7} ${dir*L} -${L*.35}q${-dir*L*.2} ${L*.8} ${-dir*L} ${L*.35}Z`),['#457a4c','#7ca560','#9ab96b'][(j+id)%3]);
   if(stage>=11&&j%5===2)flower(g,xx+dir*L,yy-L*.35,3.1,colors[(id+j)%5])
  }
 }
}
function makeBed(){
 const p=new Path2D();p.moveTo(-100,916);for(let x=-100;x<=2400;x+=22)p.lineTo(x,906+Math.sin(x*.007)*17+Math.sin(x*.015+1)*8);p.lineTo(2400,1000);p.lineTo(-100,1000);p.closePath();return p
}
const bed=makeBed(),waterPaths=new Map();
// The channel is painted behind the sandstone shelves. Animated reflections
// must use the same visible water region rather than covering the rocks.
const channelOccluders=shelves.filter(o=>o.b[3]>=900).map(o=>{
 const mask=new Path2D();mask.rect(-200,-200,W+400,1500);mask.addPath(o.cap);return mask
});
function clipVisibleChannel(g,stage){
 g.clip(bed);g.clip(waterPath(stage));
 for(const mask of channelOccluders)g.clip(mask,'evenodd');
}
function waterTop(x,stage){return 997-(75+Math.sin(x*.007)*15+Math.sin(x*.013+2)*8)*clamp((stage-3)/10,.13,1)}
function waterPath(stage){
 if(waterPaths.has(stage))return waterPaths.get(stage);const p=new Path2D();
 if(stage<4){if(stage>0){const n=stage+1;for(let i=0;i<n;i++){const x=[2120,1360,740,270][i],rx=18+stage*15+i*4;p.moveTo(x+rx,987-i%2*9);p.ellipse(x,987-i%2*9,rx,stage*3.3+4,0,0,TAU)}}}
 else{p.moveTo(-100,waterTop(-100,stage));for(let x=-100;x<=2400;x+=22)p.lineTo(x,waterTop(x,stage));p.lineTo(2400,1000);p.lineTo(-100,1000);p.closePath()}
 waterPaths.set(stage,p);return p
}
const cracks=[];for(let i=0;i<86;i++){const x=rand(i+53)*W,y=925+rand(i*3+7)*77,dx=10+rand(i+7)*24,dy=5+rand(i+333)*15;cracks.push(path(`M${x} ${y}l${dx*.38} ${-dy*.75} ${dx*.62} ${dy*.22}m${-dx*.38} ${-dy*.22}l${dx*.27} ${dy*.85}`))}
function drawChannel(g,stage,l,r){
 const sand=g.createLinearGradient(0,900,0,1000);sand.addColorStop(0,'#ab7955');sand.addColorStop(.33,'#d2a779');sand.addColorStop(1,'#b78658');fill(g,bed,sand);
 g.save();g.clip(bed);if(stage<6)for(const crack of cracks)stroke(g,crack,'#885b3d5a',1.2);
 if(stage>0){const w=waterPath(stage),col=g.createLinearGradient(0,900,0,1000);col.addColorStop(0,'#7fc8bc');col.addColorStop(.28,'#69b5ac');col.addColorStop(.68,'#4b999d');col.addColorStop(1,'#337b87');fill(g,w,col);stroke(g,w,'#d3e9c280',1.5)}
 g.restore();
}
function drawGround(g,l,r,stage){
 const grad=g.createLinearGradient(0,1000,0,1100);grad.addColorStop(0,'#d6ac76');grad.addColorStop(.12,'#b48155');grad.addColorStop(.48,'#a5704e');grad.addColorStop(1,'#80523e');g.fillStyle=grad;g.fillRect(l,1000,r-l,125);
 stroke(g,path(`M${l} 1000H${r}`),stage>=6?'#c8c397':'#e9c38c',3);
 for(let i=Math.floor(l/76)-1;i<=Math.ceil(r/76)+1;i++){const x=i*76+rand(i+42)*26,yy=1012+rand(i+7)*36;stroke(g,path(`M${x} ${yy}l19 8 12-3 11 10 M${x+19} ${yy+8}l-7 11`),'#754b3950',1.4);ellipse(g,x+26,1007+rand(i+15)*8,4+rand(i)*6,2.2,'#987151')}
 if(stage>=3){
  const life=(stage-2)/11;
  for(let i=Math.floor(l/47)-2;i<=Math.ceil(r/47)+2;i++){
   if(rand(i*23+18)>life*.38)continue;
   const x=i*47,d=4+life*(6+rand(i*41)*9),w=10+life*11;
   fill(g,path(`M${x-w} 1000Q${x-9} ${1000+d*.6} ${x} ${1000+d}Q${x+12} ${1000+d*.72} ${x+w} 1000Z`),life>.6?'#80905b':'#a19b67');
   stroke(g,path(`M${x-w*.8} 1002Q${x} ${1000+d*.6} ${x+w*.75} 1002`),'#a4bc7777',1.8);
  }
 }
}
function flower(g,x,y,s,c){g.save();g.translate(x,y);for(let j=0;j<5;j++){g.save();g.rotate(j*TAU/5);fill(g,path(`M0 0Q-${s} -${s*.65} -${s*.42} -${s*1.22}Q0 -${s*1.7} ${s*.6} -${s*1.1}Q${s*1.05} -${s*.6} 0 0Z`),c);g.restore()}ellipse(g,0,0,s*.33,s*.33,'#f2d791');g.restore()}
// Distinctive silhouettes from the dry scrubland: thorn trees keep their
// bare crooked limbs until the water reaches them, then develop a light canopy.
const thornTrees=[[76,1.05],[685,.78],[1460,.92],[2260,.85]];
function thornTree(g,x,y,scale,seed,stage){
 g.save();g.translate(x,y);g.scale(scale,scale);if(seed%2)g.scale(-1,1);
 const wood=path('M-7 0Q-3 -14 -6 -34L-1 -57 -9 -84 -4 -88 5 -62 12 -75 24 -88 28 -83 16 -67 7 -49 10 -36 26 -48 35 -61 38 -57 32 -42 15 -24 8 -11 10 0Z');
 fill(g,wood,'#986944');stroke(g,path('M-2 -7Q2 -23 -2 -42L3 -58M8 -30L26 -48M2 -61L-4 -80'),'#d2a275',1.6);
 for(const [xx,yy,dx] of [[-5,-75,-20],[12,-65,22],[30,-51,17]])stroke(g,path(`M${xx} ${yy}q${dx*.55} -10 ${dx} -14l${dx*.3} -8`),'#9b704b',2.6);
 if(stage>=5){
  const life=clamp((stage-4)/9,0,1),clusters=[[-22,-87],[-8,-96],[16,-82],[31,-70],[44,-72],[-32,-78],[7,-89],[26,-86],[43,-62]];
  for(let i=0;i<clusters.length;i++){
   if(i>2&&rand(seed*33+i)>.18+life*.85)continue;
   const [xx,yy]=clusters[i],rx=8+life*(12+rand(seed+i*31)*8),ry=4+life*(6+rand(i*21+seed)*5);
   ellipse(g,xx,yy,rx,ry,['#4b7652','#648e57','#83a665','#a5bb75'][(i+seed)%4],-.17+(i%3)*.14);
   if(stage>=9){ellipse(g,xx-rx*.2,yy-ry*.45,rx*.48,ry*.35,'#b6ce8770',-.18);if(i%3===0)flower(g,xx+4,yy-ry*.7,3.2+life*1.8,colors[(i+seed)%5])}
  }
 }
 g.restore()
}
// Desert species use distinct sculpted silhouettes instead of the same tuft.
function agave(g,seed,stage){
 const life=stage/13,leaves=5+(stage>=8?2:0);
 for(let j=0;j<leaves;j++){
  const dx=(j-(leaves-1)/2)*(4+life*3),L=18+rand(seed*23+j)*11+life*10,base=3+life*1.5;
  fill(g,path(`M0 0Q${dx*.22-base} -${L*.42} ${dx} -${L}Q${dx*.6+base} -${L*.36} 0 0Z`),['#698b72','#90ab82','#517b6e','#adba90'][(j+seed)%4]);
  stroke(g,path(`M0 -1Q${dx*.34} -${L*.43} ${dx*.87} -${L*.89}`),'#d1d8a657',.7)
 }
}
function pricklyPear(g,seed,stage){
 const green=stage>=5?'#729a6d':'#9a9e71',pads=[[-1,-9,8,13,-.08],[-9,-21,7,11,-.6],[9,-22,7,11,.52],[-12,-34,5.6,9,-.37],[13,-34,5.4,8,.25]];
 for(let i=0;i<pads.length;i++){
  if(i>=3&&stage<5+i)continue;
  const [x,y,rx,ry,a]=pads[i];ellipse(g,x,y,rx,ry,green,a);ellipse(g,x-rx*.25,y-ry*.28,rx*.28,ry*.52,'#adbd8b83',a);
  for(let j=0;j<3;j++)ellipse(g,x+(rand(seed*51+i*5+j)-.5)*rx,y+(rand(seed*17+i+j*9)-.5)*ry,0.75,.7,'#536e56');
  if(stage>=9&&i>=3)flower(g,x,y-ry*.9,4.0,i%2?'#e7ad79':'#dd91a1')
 }
}
function barrel(g,seed,stage){
 const rx=9+stage*.27,ry=8+stage*.3;
 ellipse(g,0,-ry*.8,rx,ry,stage>=5?'#7f9b61':'#a1a06d');
 for(let i=-2;i<=2;i++){const xx=i*rx*.29;stroke(g,path(`M${xx*.5} ${-ry*1.75}Q${xx*1.5} ${-ry} ${xx*.5} -2`),'#d0c58c85',1)}
 for(let i=0;i<5;i++){const a=i*2.4;ellipse(g,Math.cos(a)*rx*.75,-ry+Math.sin(a)*ry*.55,.9,.9,'#e3d19c')}
 if(stage>=10)flower(g,0,-ry*1.8,3.8,'#efd17b')
}
function columnCactus(g,seed,stage){
 const h=22+stage*1.55,w=5+stage*.12;
 const arms=path(`M-${w} 0V-${h*.45}H-${w+5}Q-${w+11} -${h*.45} -${w+11} -${h*.62}V-${h*.77}Q-${w+11} -${h*.85} -${w+7} -${h*.85}Q-${w+4} -${h*.85} -${w+4} -${h*.76}V-${h*.63}H-${w}V-${h-w}Q-${w} -${h} 0 -${h}Q${w} -${h} ${w} -${h-w}V-${h*.37}H${w+6}V-${h*.54}Q${w+6} -${h*.67} ${w+10} -${h*.67}Q${w+14} -${h*.67} ${w+14} -${h*.54}V-${h*.31}Q${w+14} -${h*.24} ${w+7} -${h*.24}H${w}V0Z`);
 fill(g,arms,stage>=5?'#648c70':'#939b72');
 stroke(g,path(`M-1 -2Q-2 -${h*.4} -1 -${h-3}M${w+9} -${h*.32}V-${h*.53}`),'#a7bc91a0',1.1);
 if(stage>=12)flower(g,0,-h,3.8,'#eed2b6')
}
function scrub(g,seed,stage){
 const life=stage/13;
 for(let j=0;j<5;j++){
  const dx=(j-2)*7,dy=10+rand(seed*29+j)*13+life*5;
  stroke(g,path(`M0 0Q${dx*.25} -${dy*.55} ${dx} -${dy}`),'#987e54',1.35);
  for(let k=1;k<=3;k++){
   const xx=dx*k/3,yy=-dy*k/3;
   ellipse(g,xx-2,yy-1,3.5,1.8,['#829b70','#a5b182','#6f9170'][(seed+j+k)%3],-.5);
   if(stage>=10&&j===1&&k===3)flower(g,xx,yy-2,2.5,'#e2b989')
  }
 }
}
function drySpecies(g,x,y,seed,stage,scale){
 g.save();g.translate(x,y);g.scale(scale,scale);ellipse(g,0,1,11,2.2,'#6c624049');
 [agave,pricklyPear,barrel,columnCactus,scrub][seed%5](g,seed,stage);
 g.restore()
}
// A handful of fixed desert plants persist as the water returns. Later
// growth adds occasional colonies on dry sandstone and along the near bank,
// never a continuous green line through the river.
const sparse=[145,410,850,1030,1470,1840,2140];
const desertAnchors=platforms.flatMap((p,i)=>{
 if(i===0)return [];
 const n=Math.max(1,Math.floor((p.b-p.a)/140));
 return Array.from({length:n},(_,j)=>{
  const x=p.a+(j+.31+rand(i*293+j)*.38)*(p.b-p.a)/n;
  return {x,y:height(p,x),seed:i*173+j,threshold:3+Math.floor(rand(i*71+j*13)*9)}
 })
});
const nearBank=[{x:275,seed:4},{x:585,seed:0},{x:975,seed:2},{x:1340,seed:1},{x:1680,seed:4},{x:2050,seed:0}];
// The near bank is physically in front of the walking plane. The same
// shapes and transforms are used to mask Bunny Fox, not to repaint scenery.
function bankPlants(stage){
 const roots=sparse.map((x,i)=>({x,y:1030,seed:i+5,scale:.64+rand(i)*.48}));
 return roots.concat(nearBank.filter(p=>stage>=5+p.seed).map(p=>({...p,y:1034,scale:.72})))
}
function drawPlants(g,stage,l,t,r,b){
 for(const p of bankPlants(stage)){
  if(p.x<l-45||p.x>r+45||b<p.y-55||t>p.y+5)continue;
  drySpecies(g,p.x,p.y,p.seed,stage,p.scale)
 }
 if(t<1000&&b>895)for(let i=0;i<thornTrees.length;i++){
  const [x,scale]=thornTrees[i];if(x>=l-70&&x<=r+70)thornTree(g,x,1000,scale,i,stage)
 }
 for(const q of desertAnchors){
  if(stage<q.threshold||q.x<l-45||q.x>r+45||q.y<t-15||q.y>b+55)continue;
  drySpecies(g,q.x,q.y,q.seed,stage,.48+rand(q.seed*31)*.29)
 }
}
// Reeds grow in occasional clusters on the far edge; sparse floating lilies
// leave the central turquoise channel unobstructed. Render before shelves.
function drawWaterPlants(g,stage,l,t,r,b){
 if(stage<6||b<875||t>1000)return;
 const reedPatches=[110,410,720,1130,1530,1890,2200];
 for(let i=0;i<reedPatches.length;i++){
  const x=reedPatches[i],y=waterTop(x,stage)+2;
  if(x<l-25||x>r+25||stage<6+i%4)continue;
  g.save();g.translate(x,y);
  for(let j=0;j<3;j++){
   const dx=j*6-6,L=13+rand(i*7+j)*16;
   stroke(g,path(`M0 0Q${dx*.45} -${L*.5} ${dx} -${L}`),'#769869',1.5);
   if(stage>=10&&j===1)ellipse(g,dx,-L,2.1,4.1,'#bf9f68')
  }
  g.restore()
 }
 if(stage>=9)for(const [i,x] of [245,840,1370,2020,2275].entries()){
  const y=waterTop(x,stage)+9;
  if(x<l-20||x>r+20||stage<9+i%3)continue;
  g.save();clipVisibleChannel(g,stage);ellipse(g,x,y,9,3.2,'#91ad80',-.12);
  if(i%2===0)flower(g,x,y-3,3.8,colors[i%5]);g.restore()
 }
}
function drawFar(g,layer,l,t,r,b){
 for(const o of far[layer])if(overlaps(o.b,l,t,r,b)){fill(g,o.p,o.c);if(layer===2){g.save();g.clip(o.p);for(let i=0;i<10;i++){const yy=o.b[1]+i*92;stroke(g,path(`M${o.b[0]} ${yy}Q${(o.b[0]+o.b[2])/2} ${yy-14} ${o.b[2]} ${yy+9}`),'#e7b78b22',3)}g.restore()}}
}
// Dry spring mouths are visible from the first stage. Each is a chipped
// recess carved into the existing sandstone, with a small sill below it.
const springs=[{x:1284,y:561,min:4,lean:1,s:1.03},{x:1843,y:648,min:9,lean:-1,s:1.12}];
function drawSpringMouth(g,p,stage){
 const wet=stage>=p.min-1;
 g.save();g.translate(p.x,p.y);g.scale(p.lean*p.s,p.s);
 if(wet)fill(g,path('M-8 5Q-15 20 -10 39L-5 57Q0 63 4 51L10 21 8 5Z'),'#795b4761');
 // Weathered sandstone rim: an uneven, beveled shape rather than a pipe.
 const rim=path('M-23 8L-21 -5 -13 -17 -4 -22 7 -20 19 -12 23 -2 22 9 13 15 -9 15Z');
 const stone=g.createLinearGradient(-18,-20,17,14);stone.addColorStop(0,'#d7a679');stone.addColorStop(.45,'#bc835b');stone.addColorStop(1,'#815141');fill(g,rim,stone);
 const inner=path('M-15 7L-14 -5 -8 -13 -1 -16 10 -12 15 -5 16 5 11 10 -10 10Z');
 const pocket=g.createRadialGradient(2,-5,1,1,0,20);pocket.addColorStop(0,'#392e32');pocket.addColorStop(.72,wet?'#4a5350':'#58392f');pocket.addColorStop(1,'#7f5644');fill(g,inner,pocket);
 stroke(g,path('M-22 7L-21 -4 -13 -16 -4 -21 7 -19 19 -11 22 -2'),'#e7b78b9c',1.8);
 stroke(g,path('M-13 8Q-6 10 0 9L13 8'),'#d09b73',2.7);
 stroke(g,path('M-11 -19l-3 -8 -8 -7M18 -9l10 -3 5 -6M22 9l7 5'),'#80513f88',1.3);
 if(wet){stroke(g,path('M-9 8Q0 6 9 8'),'#86b5ab',1.7);ellipse(g,1,9,4,1.4,'#bde1ce')}
 g.restore()
}
function drawSpringFlow(g,p,stage,time){
 const life=clamp((stage-p.min+1)/(14-p.min),0,1);
 const x=p.x,top=p.y+7,end=Math.min(988,Math.max(waterTop(x,stage)+12,stage>=10?953:970)),h=end-top;
 if(h<=0)return;
 const w=1.4+life*9,sway=p.lean*(4+life*5),xx=u=>x+Math.sin(u*Math.PI*1.3)*sway+p.lean*u*3;
 // Two tapered translucent ribbons merge with a foamy impact, not a round
 // ended line. Highlights follow the ribbon and terminate in the water.
 const body=path(`M${x-w*.65} ${top}C${x+sway-w} ${top+h*.25} ${xx(.7)-w*.8} ${top+h*.7} ${xx(1)-w*1.4} ${end}Q${xx(1)} ${end+3} ${xx(1)+w*1.3} ${end}C${xx(.7)+w*.6} ${top+h*.7} ${x+sway+w*.55} ${top+h*.25} ${x+w*.65} ${top}Z`);
 const wash=g.createLinearGradient(0,top,0,end+4);wash.addColorStop(0,'#d0ecdbd6');wash.addColorStop(.1,'#a8dfd0ae');wash.addColorStop(.74,'#92d2c59f');wash.addColorStop(1,'#c2eadd24');fill(g,body,wash);
 g.save();g.clip(body);
 for(let j=0;j<3;j++){
  const off=(j-1)*w*.55;
  stroke(g,path(`M${x+off*.5} ${top}Q${x+sway+off} ${top+h*.3} ${xx(.6)+off} ${top+h*.6}T${xx(1)+off} ${end}`),j===1?'#dcf4e3a1':'#77bcbf6c',j===1?Math.max(.8,w*.24):Math.max(.5,w*.16))
 }
 for(let i=0;i<7;i++){const u=((time*.00019*(1+i%2*.4)+i/7)%1),yy=top+u*h,z=xx(u)+(rand(i*23+p.x)-.5)*w;
  ellipse(g,z,yy,.7+life*.45,2+life*5,'#ebfae8a0')
 }
 g.restore();
 // Restrict water impact ripples to the actual visible channel.
 g.save();clipVisibleChannel(g,stage);
 for(let j=0;j<3;j++){
  const u=(time*.00065+j/3)%1,rx=3+w*(.6+u*2.2);g.globalAlpha=(1-u)*(.30+life*.35);
  g.strokeStyle='#d7f5e5';g.lineWidth=1;g.beginPath();g.ellipse(xx(1),end,rx,rx*.22,0,0,TAU);g.stroke()
 }
 g.restore();
}
function createScenery(){
 return Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer<3){drawFar(g,layer,l,t,r,b);return}
  for(let i=0;i<mesas.length;i++)if(overlaps(mesas[i].b,l,t,r,b))drawMesa(g,mesas[i],i);
  if(b>900&&t<1002)drawChannel(g,stage,l,r);
  if(b>=998)drawGround(g,l,r,stage);
  if(b>=972&&t<=1028)drawBankPools(g,'river',stage,l,r);
  drawWaterPlants(g,stage,l,t,r,b);
  for(const o of shelves)if(overlaps(o.b,l,t,r,b))drawShelf(g,o,stage);
  for(const spring of springs)if(spring.x>=l-45&&spring.x<=r+45&&spring.y>=t-70&&spring.y<=b+40)drawSpringMouth(g,spring,stage);
  drawPlants(g,stage,l,t,r,b);
 },{coverNear:(x,y,on,to)=>(on===0||to===0)&&y>=920&&y<=1020&&(thornTrees.some(([xx,s])=>Math.abs(xx-x)<80*s+30)||sparse.some(xx=>Math.abs(xx-x)<45)||nearBank.some(p=>Math.abs(p.x-x)<45)),
 actorForeground:(g,stage,x,y,on,to)=>{
  if((on!==0&&to!==0)||y<920||y>1020)return;
  for(let i=0;i<thornTrees.length;i++){const [xx,s]=thornTrees[i];if(Math.abs(xx-x)<80*s+30)thornTree(g,xx,1000,s,i,stage)}
  for(const p of bankPlants(stage))if(Math.abs(p.x-x)<45)drySpecies(g,p.x,p.y,p.seed,stage,p.scale)
 }})
}
const animalHits=[],animalActions=new Map();let clock=0;
function resetLife(){animalHits.length=0;animalActions.clear()}
function interactLife(x,y,stage){const hit=animalHits.find(q=>Math.hypot(q.x-x,q.y-y)<27);if(!hit)return false;animalActions.set(hit.id,clock);return true}
function frog(g,x,y,t,delta){
 g.save();g.translate(x,y-(delta>0?Math.sin(Math.min(1,delta/600)*Math.PI)*18:0));ellipse(g,0,0,11,6,'#779f72');ellipse(g,-5,-4,5,4,'#a5bd80');ellipse(g,5,-4,5,4,'#a5bd80');ellipse(g,-5,-5,1.3,1.3,'#405b4e');ellipse(g,5,-5,1.3,1.3,'#405b4e');ellipse(g,-9,3,5,2,'#93b47b');ellipse(g,9,3,5,2,'#93b47b');g.restore()
}
function lizard(g,x,y,t,dir){
 g.save();g.translate(x,y);g.scale(dir,1);ellipse(g,0,0,9,3.8,'#bd945b');ellipse(g,10,-1,4.5,3,'#bb965f');ellipse(g,11,-2,1,1,'#50483c');stroke(g,path('M-7 0Q-16 -4 -22 2Q-26 5 -31 0'),'#ae8657',2.5);for(let i=0;i<3;i++){const v=Math.sin(t/90+i)*3;stroke(g,path(`M${i*6-6} 0l${v-3} 4 ${v} 2`),'#a47c53',1.6)}g.restore()
}
function bird(g,x,y,t,i){g.save();g.translate(x,y);g.rotate(Math.sin(t/420+i)*.1);fill(g,path('M-13 1Q-6 -5 3 -3L10 0 3 4Q-7 7-13 1Z'),'#e4c2a0');fill(g,path('M3 -3L11 -7 10 0Z'),'#bb9167');g.save();g.rotate(Math.sin(t/100+i)*.75);fill(g,path('M0 0Q-8 -16 -18 -8Q-14 5 0 0Z'),'#c49a7b');g.restore();g.restore()}
function dragonfly(g,x,y,t,i){g.save();g.translate(x,y);g.rotate(Math.sin(t/320+i)*.45);ellipse(g,0,0,1.4,8,'#527e81');const w=.28+.72*Math.abs(Math.sin(t/55+i));for(const side of [-1,1]){g.save();g.scale(side*w,1);ellipse(g,9,-4,10,2.6,'#c6e7db9a',-.23);ellipse(g,8,3,9,2.5,'#c6e7db8c',.19);g.restore()}g.restore()}
// Animated river otter, painted in small rounded vector shapes.  Direction
// follows swimming velocity, body undulates and limbs stroke in opposition.
function otter(g,x,y,t,dir=1,hop=0){
 const phase=t/230,swim=Math.sin(phase),kick=Math.sin(phase*1.8),bob=Math.sin(phase*.8)*1.8;
 const dark='#805c49',cocoa='#a57855',warm='#c29a71',cream='#edcfab',ink='#503e37';
 g.save();g.translate(x,y);
 // Water wake stays at the waterline, including when she jumps a little.
 g.save();g.scale(dir,1);
 if(hop<.7){
  g.globalAlpha=.55*(1-hop);g.strokeStyle='#d7f4df';g.lineWidth=1.15;
  for(let i=0;i<3;i++){const q=(t*.014+i*9)%26;g.beginPath();g.ellipse(-12-q,4+q*.13,5+q*.37,1.8+q*.115,0,.15,Math.PI*1.87);g.stroke()}
  g.globalAlpha=1;
 }
 g.translate(0,bob-hop*15);g.rotate(Math.sin(phase*.6)*.055-hop*.13);
 // Tapered swimming tail with a moving bend, rather than a stiff stick.
 fill(g,path(`M-15 -4C-22 -4 -25 ${-2+swim*4} -32 ${-4+swim*5}Q-38 ${-8+swim*6} -42 ${-3+swim*7}Q-36 ${3+swim*6} -29 ${4+swim*4}L-15 3Z`),dark);
 // Far hind foot and forepaw paddle underneath.
 for(const [xx,yy,angle] of [[-10,3,kick*.46-.4],[9,1,-kick*.52+.3]]){
  g.save();g.translate(xx,yy);g.rotate(angle);
  fill(g,path('M-2 -2Q-7 -1 -8 5Q-5 8 0 5L4 1Q1 -3 -2 -2Z'),'#8a624e');g.restore()
 }
 // Plush long body with a rounded chest and a lighter belly crescent.
 const body=path(`M-21 -3Q-15 -11 -5 -10Q6 -10 11 -5Q15 0 8 5Q-2 9 -13 6Q-21 4 -21 -3Z`);
 const grad=g.createLinearGradient(0,-12,0,9);grad.addColorStop(0,warm);grad.addColorStop(.56,cocoa);grad.addColorStop(1,'#875f49');fill(g,body,grad);
 fill(g,path('M-15 3Q-8 0 2 1Q9 0 10 4Q0 8 -10 6Z'),'#dcc09a');
 // Near forepaw, motion alternates with the far legs.
 g.save();g.translate(7,1);g.rotate(kick*.58);fill(g,path('M-2 -3Q3 -4 4 1L2 6Q-2 8 -5 5L-4 1Z'),dark);g.restore();
 // The head lags slightly behind the stroke and lifts on an interactive hop.
 g.save();g.translate(12,-7-hop*3);g.rotate(Math.sin(phase+.7)*.075);
 ellipse(g,-3,-6,3.3,3.9,dark);ellipse(g,-3,-6,1.8,2.1,'#d3a58b');
 fill(g,path('M-8 -4Q-5 -11 2 -10Q9 -9 11 -2Q14 2 8 6Q2 10 -5 6Q-10 3 -8 -4Z'),warm);
 ellipse(g,4,4,6.2,4.5,cream,.08);ellipse(g,9,1,2.1,1.65,ink,-.13);
 const blink=(t%5100)>4940;ellipse(g,3,-3,blink?1.7:1.65,blink?.3:1.9,ink);
 if(!blink)ellipse(g,3.5,-3.7,.48,.57,'#fff5de');
 stroke(g,path('M9 2Q7 4 5 3.6'),ink,.8);
 for(const [dx,dy] of [[5,-2],[6,0],[5,2]])stroke(g,path(`M10 3l${dx} ${dy}`),'#72594b',.68);
 g.restore();g.restore();g.restore();
}

function drawLife(g,stage,t,cx,cy,w,h){
 clock=t;animalHits.length=0;const visible=(x,y,m=45)=>x>=cx-m&&x<=cx+w+m&&y>=cy-m&&y<=cy+h+m;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,tt=reduced?0:t;
 if(stage<5){for(let i=0;i<16;i++){const x=(rand(i+5)*W+tt*.015)%W,y=350+rand(i+9)*580+Math.sin(tt/900+i)*11;if(visible(x,y))ellipse(g,x,y,1.1+rand(i)*1.7,1.4,'#e5c79d40')}}
 if(stage>0){g.save();clipVisibleChannel(g,stage);for(let i=0;i<38;i++){const x=(i*61+tt*.022)%W,y=937+rand(i+33)*56; if(!visible(x,y))continue;g.globalAlpha=.23+.10*Math.sin(tt/500+i);stroke(g,path(`M${x} ${y}q12 -2 25 0t22 0`),'#d6f4e2',1.5)}g.restore()}
 for(const spring of springs)if(stage>=spring.min&&visible(spring.x,(spring.y+957)/2,400))drawSpringFlow(g,spring,stage,tt);
 if(stage>=2){const d=clock-(animalActions.get(0)??-1e6);if(d>800)animalActions.delete(0);const hop=d>=0&&d<800?Math.sin(d/800*Math.PI):0,lx=292+Math.sin(tt/1800)*78+hop*30,ly=997-hop*12;if(visible(lx,ly)){lizard(g,lx,ly,tt,Math.cos(tt/1800)>0?1:-1);animalHits.push({id:0,x:lx,y:ly-4})}}
 if(stage>=6){for(let i=0;i<(stage>=10?5:3);i++){const x=360+i*370+Math.sin(tt/2700+i)*125,y=250+Math.cos(tt/1900+i)*75+80*(i%2);if(visible(x,y))bird(g,x,y,tt,i)}}
 if(stage>=7){for(let i=0;i<3;i++){const x=[455,1190,2040][i]+Math.sin(tt/2400+i)*15,y=997;let d=clock-(animalActions.get(i+1)??-1e6);if(d>650)animalActions.delete(i+1);if(visible(x,y)){frog(g,x,y,tt,d<600?d:0);animalHits.push({id:i+1,x,y:y-5})}}}
 if(stage>=9){for(let i=0;i<(stage>=13?12:7);i++){const x=190+i*177+Math.sin(tt/650+i)*33,y=913+Math.cos(tt/530+i)*32;if(visible(x,y))dragonfly(g,x,y,tt,i)}}
 if(stage>=11){const d=clock-(animalActions.get(5)??-1e6);if(d>800)animalActions.delete(5);const hop=d>=0&&d<800?Math.sin(d/800*Math.PI):0,x=1800+Math.sin(tt/2400)*180,y=waterTop(x,stage)+13;if(visible(x,y)){if(hop){g.save();g.globalAlpha=hop*.7;stroke(g,path(`M${x-23-hop*10} ${y+2}q${23+hop*10} 10 ${46+hop*20} 0`),'#c7ebe0',2);g.restore()}otter(g,x,y,tt,Math.cos(tt/2400)>=0?1:-1,hop);animalHits.push({id:5,x,y:y-5-hop*15})}}
 if(stage>=9)for(let i=0;i<18;i++){const x=rand(i*7+21)*W+Math.sin(tt/1400+i)*15,y=150+(tt*.022+rand(i+47)*850)%843;if(visible(x,y)){g.save();g.translate(x,y);g.rotate(tt/1500+i);ellipse(g,0,0,3.3,5,colors[i%5]+'a0');g.restore()}}
}
function missionGrowth(stage){
 const groups=[];for(let j=1;j<=Math.min(stage,13);j++){let art='';
 if(j===1)art='<path d="M180 220q-13 18 0 22q13 -4 0 -22Z" fill="#9fe3d5"/><path d="M163 246q17 8 34 0" fill="none" stroke="#a8e8dd" stroke-width="2"/>';
 else if(j<6){const width=25+j*11,yy=244-j*2;art='<path d="M'+(180-width)+' '+yy+'q'+width+' 13 '+(width*2)+' 0" fill="none" stroke="#7acbc4" stroke-width="'+(2+j*.3)+'" stroke-linecap="round"/>'}
 else if(j<9){const x=101-(j-6)*7;art=[x,360-x].map((xx,i)=>'<g transform="translate('+xx+' 230) scale('+(i?-1:1)+' 1)"><path d="M0 0Q-5 -24 1 -44M0 0Q-11 -19 -18 -27M0 0Q9 -17 14 -30" stroke="#a9c78e" stroke-width="2.7" stroke-linecap="round" fill="none"/><path d="M1 -44q-9 -8 1 -14q8 6 -1 14Z" fill="#d0aa71"/></g>').join('')}
 else{const x=84+(j-9)*11,y=195-(j-9)*9,col=colors[(j-9)%5];art=[x,360-x].map(xx=>'<g transform="translate('+xx+' '+y+')"><path d="M0 17q-5 -9 0 -17q5 8 0 17" fill="#88b88c"/><path d="M0 0C-14 -6 -9 -18 0 -13C9 -18 14 -6 0 0Z" fill="'+col+'"/><circle r="2.5" fill="#f6d690"/></g>').join('')}
 groups.push('<g class="'+(j===stage?'forest-growth-fresh':'')+'">'+art+'</g>')}
 return '<g class="mission-growth" aria-hidden="true">'+groups.join('')+'</g>'
}
export const riverWorld={platforms,links,locations,height,growth,sky,skyTop:'#755a67',skyMiddle:'#bb8c72',createScenery,drawLife,interactLife,resetLife,missionGrowth,bankWetness:(x,y,stage)=>bankWetness('river',x,y,stage)};

// Share the real desert species with the regional entrance scene.
export {drySpecies as riverPlant,flower as riverFlower};
