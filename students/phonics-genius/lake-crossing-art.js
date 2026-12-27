// The underground lake is independent of the word-selection engine.
// Cached scenery and carved vector wood; no images or new media necessary.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
function line(g,d,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))}
function ellipse(g,x,y,rx,ry,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function glow(g,x,y,r,c,edge='#42dbda00'){const h=g.createRadialGradient(x,y,1,x,y,r);h.addColorStop(0,c);h.addColorStop(1,edge);g.fillStyle=h;g.fillRect(x-r,y-r,2*r,2*r)}
function crystals(g,x,y,s,seed=0){
 g.save();g.translate(x,y);g.scale(s,s);glow(g,0,-10,42,'#58dcdb38');
 const a=seed%2?1:-1;g.scale(a,1);
 path(g,'M-24 1L-29 -17 -21 -29 -12 -17 -6 0Z','#376b86');
 path(g,'M-21 -29L-18 -11 -12 -17Z','#85e0df');
 path(g,'M-10 2L-9 -34 2 -48 14 -31 15 1Z','#428ca1');
 path(g,'M2 -48L5 -12 15 1 14 -31Z','#58c4c8');
 path(g,'M-9 -34L2 -48 5 -12 -1 0Z','#79d6d2');
 path(g,'M15 0L19 -22 27 -33 35 -24 30 2Z','#376c8d');
 path(g,'M27 -33L27 -8 30 2 35 -24Z','#72c1d2');
 line(g,'M-7 -32L2 -42M17 -20L26 -29','#b6f4e5a0',1);
 g.restore()
}
export function paintLake(g,w,h){
 g.save();g.scale(w/1000,h/700);
 const sky=g.createLinearGradient(0,0,0,700);sky.addColorStop(0,'#10192c');sky.addColorStop(.4,'#24495a');sky.addColorStop(1,'#123940');g.fillStyle=sky;g.fillRect(0,0,1000,700);
 // Recessed cave mouth, three overlapping geological silhouettes.
 glow(g,535,235,305,'#6ab7b540');
 path(g,'M0 0H1000V282L934 254 889 226 848 247 817 303 788 229 746 145 700 126 666 171 631 262 598 247 570 293 526 231 497 188 463 207 431 290 385 226 341 172 302 188 264 281 224 232 189 268 142 221 95 266 0 286Z','#203b4e');
 path(g,'M0 265L54 239 100 252 141 222 198 281 238 267 283 291 329 262 381 281 434 254 475 274 536 251 596 281 651 250 703 279 760 234 823 261 882 224 932 271 1000 247V335H0Z','#31566a');
 path(g,'M0 0H1000V128L955 93 918 105 890 191 868 163 840 82 792 66 745 110 720 153 699 112 664 65 602 84 570 58 539 112 527 172 504 122 469 58 414 49 378 88 351 134 330 100 284 64 247 80 208 153 190 110 157 77 117 110 82 183 49 151 0 169Z','#121e32');
 path(g,'M0 0H1000V60L955 40 904 61 867 25 796 36 753 19 700 43 636 16 584 29 516 11 454 38 394 15 320 35 253 17 177 42 100 22 0 47Z','#19283c');
 line(g,'M0 119Q44 107 86 132L117 77M209 116L246 68 282 51M339 83L372 59 403 49M583 57L631 47 681 54M801 57L849 75 868 132','#49607455',3);
 // Stalactites with asymmetric facets, attached to the overhead rock.
 for(const [x,y,len,r] of [[70,70,88,20],[192,58,56,10],[342,47,81,22],[526,46,109,28],[729,51,63,17],[897,62,99,23]]){
  path(g,'M'+(x-r)+' '+y+'L'+x+' '+(y+len)+'L'+(x+r)+' '+(y+5)+'Z','#1c2d43');path(g,'M'+x+' '+y+'L'+x+' '+(y+len)+'L'+(x+r)+' '+(y+5)+'Z','#2b4154')
 }
 // Glimmering seam of distant quartz at the shoreline.
 for(const [x,y,s] of [[150,278,.6],[287,288,.52],[425,265,.44],[622,275,.48],[789,258,.65],[913,274,.56]])crystals(g,x,y,s,Math.floor(x/10));
 const water=g.createLinearGradient(0,245,0,700);water.addColorStop(0,'#397f86');water.addColorStop(.18,'#296b76');water.addColorStop(.59,'#1b5968');water.addColorStop(1,'#102b43');
 path(g,'M0 284Q120 268 240 280T480 274T720 272T1000 278V700H0Z',water);
 // Mirrored, softened light pools in the water, not floating decoration.
 g.save();g.translate(0,555);g.scale(1,-.95);g.globalAlpha=.22;
 for(const [x,y,s] of [[150,278,.6],[287,288,.52],[425,265,.44],[622,275,.48],[789,258,.65],[913,274,.56]])crystals(g,x,y,s,Math.floor(x/10));g.restore();
 glow(g,480,360,220,'#52d5d13b');glow(g,825,312,115,'#65d9cf2b');
 for(let j=0;j<30;j++){const x=(j*139+27)%1000,y=311+(j*71)%365;line(g,'M'+(x-15)+' '+y+'q15 -2 31 0',j%4===0?'#9fdbd72c':'#8bc6c517',j%4===0?2:1)}
 g.restore()
}
export function drawLakeBank(g,w,h,left){
 g.save();g.translate(left?0:w,0);g.scale((left?1:-1)*w/1000,h/700);
 const wall=g.createLinearGradient(0,420,130,700);wall.addColorStop(0,'#334859');wall.addColorStop(.54,'#23364b');wall.addColorStop(1,'#14283e');
 // The bank is a continuous jutting bedrock shelf, with its base submerged.
 path(g,'M0 414L24 421 49 448 78 451 103 463 136 464 158 486 139 517 117 551 104 573 90 635 52 700H0Z',wall);
 path(g,'M0 423L24 432 46 454 77 458 100 466 134 468 158 486 135 499 99 493 69 498 30 485 0 487Z','#536c74');
 path(g,'M0 487L30 485 69 498 99 493 135 499 125 519 91 509 57 518 22 502 0 511Z','#35525e');
 line(g,'M9 450L27 459 58 467 89 477 128 477M10 542L35 531 60 549 85 539M12 608L41 587 66 589','#76959b45',2.5);
 // Crystals emerge from the shelf rather than looking like props stuck on.
 crystals(g,17,457,.60,left?1:2);crystals(g,45,470,.42,left?3:4);
 g.restore()
}
const shape=new Path2D('M-33 -11Q-31 -15 -24 -16L24 -16Q32 -15 34 -9L29 7 23 12 -25 12 -34 6Z');
const top=new Path2D('M-33 -11Q-31 -15 -24 -16L24 -16Q32 -15 34 -9L29 5 23 10 -25 10 -34 4Z');
const side=new Path2D('M-34 4L-25 10 23 10 29 5 34 -9 34 1 29 15 23 19 -25 19 -34 13Z');
export function drawWood(g,label,seed=0){
 g.save();
 const colors=[['#c69d72','#8e684d'],['#d1b08a','#9d795b'],['#b78d64','#815e48'],['#d2a276','#976c50']],c=colors[Math.abs(seed)%colors.length];
 const face=g.createLinearGradient(-5,-16,7,13);face.addColorStop(0,c[0]);face.addColorStop(1,c[1]);
 g.fillStyle='#4b3940';g.fill(side);g.fillStyle=face;g.fill(top);
 g.save();g.clip(top);
 line(g,'M-33 -10Q-20 -7 -9 -11T10 -9T31 -11M-34 5Q-17 2 -5 7T14 5T32 3','#654a3f80',.8);
 line(g,'M-32 -12Q-16 -10 -3 -13T17 -11T32 -13M-30 7L-11 8 2 7 17 8 28 6','#f5d4a377',.7);
 const kx=seed%2?23:-24;g.save();g.translate(kx,-4);g.strokeStyle='#6f55497d';g.lineWidth=.6;for(let i=1;i<=3;i++){g.beginPath();g.ellipse(0,0,i*1.5,i*.65,-.15,0,TAU);g.stroke()}g.restore();
 g.restore();
 line(g,'M-32 -10L-24 -15 24 -15 33 -9M-34 4L-25 10 23 10 29 5','#f0d2ab9b',.9);
 line(g,'M-25 14L23 14M-28 17L17 17','#a27f5e88',1);
 g.font='600 '+(label.length>3?15:label.length>2?20:22)+'px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='#f0d2ad';g.fillText(label,.4,-1);g.fillStyle='#45362f';g.fillText(label,0,-2);
 g.restore()
}
export function woodWake(g,x,y,scale,t,strength=1){
 g.save();g.lineWidth=Math.max(.7,scale*.8);g.strokeStyle='rgba(158,242,228,'+(.20*strength)+')';
 for(let i=0;i<2;i++){const a=1+((t/900+i*.5)%1)*.25;g.beginPath();g.ellipse(x,y+12*scale,36*scale*a,(4+3*i)*scale,0,0,TAU);g.stroke()}g.restore()
}
export function drawLakeWaves(g,w,h,t){
 g.save();g.lineCap='round';
 for(let i=0;i<35;i++){const x=((i*139+t*.008)%w),y=h*(.42+(i%9)*.063),len=(8+(i%5)*8)*Math.min(1.3,w/600+.4);g.strokeStyle=i%4===0?'#b5f2e83c':'#86ceca20';g.lineWidth=i%4===0?1.5:.8;g.beginPath();g.moveTo(x-len,y);g.quadraticCurveTo(x,y-1.8,x+len,y);g.stroke()}
 // A few motes above the lake.
 for(let i=0;i<14;i++){const x=(i*159+w*.15)%w+Math.sin(t/2500+i)*9,y=h*(.2+(i%5)*.05)+Math.cos(t/1700+i)*4;ellipse(g,x,y,.7+(i%3)*.3,.7+(i%3)*.3,i%3?'#7ddbd966':'#b9fbdf9b')}
 g.restore()
}
export function splashRing(g,x,y,scale,u){g.save();g.globalAlpha=(1-u)*.7;g.strokeStyle='#ccfff0';g.lineWidth=1.3*scale;for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+4*scale,(13+u*40+i*8)*scale,(2+u*9+i*2)*scale,0,0,TAU);g.stroke()}g.restore()}
