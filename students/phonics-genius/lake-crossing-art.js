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
// Each carved piece is half of a weathered circular raft. The two straight
// radial cuts always match; the exterior curves have different chipped edges.
const discShapes=[
 'M32 -25 C10 -27 -8 -25 -22 -19Q-30 -15 -31 -9L-35 -5 -32 2Q-34 10 -25 15L-21 19 -14 20Q6 27 32 25Z',
 'M32 -25C8 -26 -10 -23 -23 -18L-28 -12 -27 -9 -34 -4Q-35 8 -26 16L-18 19 -16 22Q8 27 32 25Z',
 'M32 -25Q6 -28 -12 -22L-22 -18Q-31 -12 -34 -3L-30 0 -35 6Q-29 16 -21 17L-12 23Q7 26 32 25Z',
 'M32 -25C8 -27 -10 -24 -23 -18L-26 -12 -32 -9 -30 -5Q-37 3 -27 13L-25 17 -18 18Q5 27 32 25Z'
].map(d=>new Path2D(d));
const grain=[
 'M-34 -9Q-20 -15 -6 -11T17 -13T33 -10M-34 8Q-21 12 -7 6T13 8T33 7',
 'M-34 -10Q-18 -5 -6 -13T18 -12T33 -12M-34 12Q-20 3 -5 8T15 8T33 9',
 'M-34 -7Q-18 -14 -1 -12T17 -13T33 -9M-35 9Q-20 3 -7 8T11 10T33 8',
 'M-34 -8Q-20 -12 -3 -16T15 -12T33 -8M-34 8Q-19 11 -3 7T16 9T33 6'
];
// Apply illumination to the material, retaining the grain and etched text.
export function litColor(hex,light=[1,1,1]){
 const h=hex.slice(1);return '#'+[0,2,4].map((i,j)=>Math.round(clamp(parseInt(h.slice(i,i+2),16)*light[j],0,255)).toString(16).padStart(2,'0')).join('')+h.slice(6);
}
export function drawWood(g,label,seed=0,half=0,perspective=.48,light=[1,1,1]){
 // Project the horizontal surface into the lake plane, not a vertical sign.
 const pitch=Math.max(.38,Math.min(.60,perspective));
 g.save();const i=Math.abs(seed)%discShapes.length,top=discShapes[i],hand=half%2?-1:1;g.scale(hand,pitch);
 const colors=[[litColor('#b8a07d',light),litColor('#826d58',light)],[litColor('#ab9272',light),litColor('#756854',light)],[litColor('#c3a680',light),litColor('#8b7258',light)],[litColor('#ad9478',light),litColor('#786451',light)]],c=colors[i];
 const side=g.createLinearGradient(0,8,0,33);side.addColorStop(0,litColor('#6b5448',light));side.addColorStop(.66,litColor('#514c43',light));side.addColorStop(1,litColor('#315b5a',light));
 const face=g.createLinearGradient(-12,-26,9,25);face.addColorStop(0,c[0]);face.addColorStop(.44,c[0]);face.addColorStop(1,c[1]);
 // The wet end-grain is the same silhouette, offset beneath the face.
 g.save();g.translate(0,10);g.fillStyle=side;g.fill(top);g.restore();
 g.fillStyle=face;g.fill(top);g.save();g.clip(top);
 line(g,grain[i],litColor('#64534495',light),.75);
 line(g,'M-30 -16Q-4 -22 19 -19L32 -20M-27 17Q-4 22 18 19L32 20',litColor('#e7cba075',light),.8);
 line(g,'M-25 -15l7 2 5 -3M-31 8l9 -4 7 1M21 23l-3 -6 4 -3M30 -24l-4 6 -3 2',litColor('#654a3d',light),.85);
 const kx=-21,ky=i<2?-5:6;g.save();g.translate(kx,ky);g.strokeStyle=litColor('#5d4d447f',light);g.lineWidth=.7;g.rotate(i%2?.25:-.18);
 for(let j=1;j<=4;j++){g.beginPath();g.ellipse(0,0,j*1.35,j*.6,0,0,TAU);g.stroke()}g.restore();
 for(let j=0;j<13;j++){const xx=(Math.sin((j+1)*17.1+seed*4.2)*.5+.5)*66-33,yy=(Math.cos((j+2)*13.9+seed)*.5+.5)*45-24;if(Math.abs(xx)>17||Math.abs(yy)>12)ellipse(g,xx,yy,.4+(j%3)*.25,.55,j%3?litColor('#604c3e5e',light):litColor('#d4b88c80',light))}
 // A softer damp edge, an obvious straight cut, and actual growth rings.
 g.fillStyle=litColor('#4b665a35',light);g.beginPath();g.ellipse(-30,4,7,24,.2,0,TAU);g.fill();line(g,'M30 -25V25',litColor('#6f554b',light),1.1);
 g.restore();g.strokeStyle=litColor('#d7bd9780',light);g.lineWidth=.75;g.stroke(top);
 g.scale(hand,.78/pitch);g.font='600 '+(label.length>3?16:label.length>2?21:23)+'px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=litColor('#e4c99d',light);g.fillText(label,.4,-1);g.fillStyle=litColor('#40382c',light);g.fillText(label,0,-2);
 g.restore()
}
export function woodWake(g,x,y,scale,t,strength=1,light=[1,1,1]){
 g.save();g.lineWidth=Math.max(.7,scale*.8);g.globalAlpha=.20*strength;g.strokeStyle=litColor('#d2eceb',light);
 for(let i=0;i<2;i++){const a=1+((t/900+i*.5)%1)*.25;g.beginPath();g.ellipse(x,y+9*scale,36*scale*a,(4+3*i)*scale,0,0,TAU);g.stroke()}g.restore()
}
export function drawLakeWaves(g,w,h,t,lightAt=()=>[1,1,1]){
 g.save();g.lineCap='round';
 for(let i=0;i<35;i++){const x=((i*139+t*.008)%w),y=h*(.42+(i%9)*.063),len=(8+(i%5)*8)*Math.min(1.3,w/600+.4);g.strokeStyle=litColor(i%4===0?'#b5f2e83c':'#86ceca20',lightAt(x,y));g.lineWidth=i%4===0?1.5:.8;g.beginPath();g.moveTo(x-len,y);g.quadraticCurveTo(x,y-1.8,x+len,y);g.stroke()}
 // A few motes above the lake.
 for(let i=0;i<14;i++){const x=(i*159+w*.15)%w+Math.sin(t/2500+i)*9,y=h*(.2+(i%5)*.05)+Math.cos(t/1700+i)*4;ellipse(g,x,y,.7+(i%3)*.3,.7+(i%3)*.3,litColor(i%3?'#7ddbd966':'#b9fbdf9b',lightAt(x,y)))}
 g.restore()
}
export function splashRing(g,x,y,scale,u,light=[1,1,1]){g.save();g.globalAlpha=(1-u)*.7;g.strokeStyle=litColor('#e1fff8',light);g.lineWidth=1.3*scale;for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y+4*scale,(13+u*40+i*8)*scale,(2+u*9+i*2)*scale,0,0,TAU);g.stroke()}g.restore()}

// Wide rough split planks for the fast current; the inscription is recessed
// in one continuous surface, not written across two decorative log disks.
export function drawRapidsPlank(g,value,seed=0,light=[1,1,1],rotation=0,sideLights=[light,light]){
 g.save();g.rotate(rotation);
 // An aged irregular split timber in oblique projection: the far edge
 // is shorter and the near edge wide. Side and waterline are distinct.
 const n=seed%4,edge='M-73 -8L-58 -23 -39 -25 -27 -22 -4 -25 19 -22 47 -24 63 -17 78 -2 83 8 69 15 43 17 23 14 0 19 -21 16 -50 18 -76 9Z';
 const wet=g.createLinearGradient(0,-9,0,30);wet.addColorStop(0,litColor('#9e7f5c',light));wet.addColorStop(.38,litColor('#715345',light));wet.addColorStop(1,litColor('#344c4c',light));
 g.save();g.translate(-1,9);path(g,edge,wet);g.restore();
 const top=g.createLinearGradient(-12,-23,14,19);top.addColorStop(0,litColor('#b9a181',light));top.addColorStop(.35,litColor('#d8ba91',light));top.addColorStop(.66,litColor('#b99a72',light));top.addColorStop(1,litColor('#987654',light));path(g,edge,top);
 // The two ends receive different crystal light. A restrained specular
 // streak follows the grain and responds continuously to the local cast.
 g.save();g.clip(new Path2D(edge));g.globalCompositeOperation='screen';const cast=g.createLinearGradient(-80,-20,80,18);cast.addColorStop(0,litColor('#8bcaca',sideLights[0])+'85');cast.addColorStop(.5,litColor('#b2c0ae',light)+'18');cast.addColorStop(1,litColor('#b4b9ef',sideLights[1])+'78');g.globalAlpha*=.58;g.fillStyle=cast;g.fillRect(-85,-28,170,58);g.restore();
 // Broken grain, a narrow wet edge and reflected cave colour. The
 // brighter lit edge follows the actual emissive crystal light field.
 line(g,'M-59 -17Q-36 -23 -14 -19T31 -18L56 -16',litColor('#e6d5b682',light),1.35);
 line(g,'M-74 9Q-46 19 -21 15L0 19 23 14 43 17 69 15 81 8',litColor('#b2d5cb8f',light),1.5);
 line(g,'M-65 -7Q-37 -12 -23 -7M-51 11l12 -5 14 2M47 -13q-15 8 7 11m11 4l7 -2M-19 16l10 -4M35 13q9 -6 20 -3',litColor('#644b3d90',light),1.2);
 for(let j=0;j<3;j++){const x=-55+((j*49+n*7)%116);line(g,'M'+x+' -17q9 1 16 0',litColor('#895c3d70',light),.8)}
 g.save();g.translate(0,-1);g.transform(1,0,-.10,.91,0,0);g.font='600 '+(value.length>4?36:42)+'px Poppins,sans-serif';g.textBaseline='middle';g.textAlign='center';g.lineJoin='round';
 // Engraving has a highlighted lower bevel and a dark cut, not a label
 // floating over the world. Keep the main reading surface uncluttered.
 g.fillStyle=litColor('#ffebcc',light.map(v=>Math.max(.82,v)));g.fillText(value,1,1.8,136);g.fillStyle='#231b19';g.fillText(value,0,0,136);g.restore();
 g.restore()
}

// A departed board splits along irregular grain lines. The letter carving
// is clipped into the moving pieces rather than left floating above them.
const FRACTURES=[
 {d:'M-91 -40H-35L-29 -19 -43 -2 -28 15 -34 42H-91Z',cx:-60,dx:-24,dy:32,rot:-.54},
 {d:'M-35 -40H8L1 -21 13 -7 1 10 5 42H-34L-28 15 -43 -2 -29 -19Z',cx:-14,dx:-9,dy:47,rot:.38},
 {d:'M8 -40H48L40 -19 50 -1 34 19 44 42H5L1 10 13 -7 1 -21Z',cx:26,dx:13,dy:39,rot:-.35},
 {d:'M48 -40H94V42H44L34 19 50 -1 40 -19Z',cx:65,dx:28,dy:28,rot:.67}
];
export function drawBrokenRapidsPlank(g,value,seed,light,rotation,u,sideLights=[light,light]){
 const open=Math.min(1,u*3),fall=u*u,fade=Math.max(0,1-Math.pow(u,2.4));
 g.save();g.rotate(rotation);
 for(const p of FRACTURES){
  g.save();g.globalAlpha*=fade;g.translate(p.dx*open,p.dy*fall-Math.sin(Math.PI*u)*7);g.translate(p.cx,0);g.rotate(p.rot*open);g.translate(-p.cx,0);g.clip(new Path2D(p.d));
  drawRapidsPlank(g,value,seed,light,0,sideLights);g.restore();
 }
 // Splinter tips flick off the fracture and disappear under the surface.
 for(let i=0;i<7;i++){const x=(i-3)*12+(i%2?1:-1)*u*36,y=4+u*u*(22+i%3*12)-Math.sin(Math.PI*u)*12;g.save();g.globalAlpha*=fade*.8;g.translate(x,y);g.rotate((i%3-1)*u*2);path(g,'M-5 -2L6 -1 0 3Z',litColor('#bd9d74',light));g.restore()}
 g.restore();
}
