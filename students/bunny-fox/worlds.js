// Original procedural alien fantasy biomes. Geometry is decorative; word
// platform physics, grading, and collision coordinates remain unchanged.
import {worldAt} from './campaign.js?v=11-terrestrial';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
function mix(a,b,t){const n=s=>s.startsWith('#')?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):s.match(/\d+(?:\.\d+)?/g).map(Number);const x=n(a),y=n(b);return 'rgb('+x.map((v,i)=>Math.round(lerp(v,y[i],t))).join(',')+')'}
function ellipse(g,x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fill()}
function poly(g,pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function line(g,pts,c,width){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.stroke()}
// Saturn-like annular bands: the far half disappears behind the globe,
// and only the near half crosses its face. Separate bands leave a fine gap.
function planetRings(g,w,x,y,r,alpha,front){
 g.save();g.translate(x,y);g.rotate(-.28);
 if(!front){g.beginPath();g.rect(-r*2,-r*2,r*4,r*4);g.arc(0,0,r,0,Math.PI*2);g.clip('evenodd')}
 const a=front?0:Math.PI,b=a+Math.PI,flatten=.37;
 function band(inner,outer,color,opacity){
  g.globalAlpha=alpha*opacity;g.fillStyle=color;g.beginPath();
  g.ellipse(0,0,r*outer,r*outer*flatten,0,a,b);
  g.ellipse(0,0,r*inner,r*inner*flatten,0,b,a,true);
  g.closePath();g.fill();
 }
 band(1.16,1.40,mix(w.color,w.light,.34),front?.71:.45);
 band(1.40,1.46,mix(w.dark,w.color,.52),front?.64:.38);
 band(1.49,1.69,mix(w.light,w.color,.25),front?.78:.48);
 band(1.69,1.72,mix(w.light,w.color,.52),front?.48:.29);
 g.restore();
}
function orb(g,w,x,y,r,alpha){const ringed=w.motif==='rings';if(ringed)planetRings(g,w,x,y,r,alpha,false);g.save();g.globalAlpha=alpha;const grad=g.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);grad.addColorStop(0,w.light);grad.addColorStop(.55,w.color);grad.addColorStop(1,w.dark);ellipse(g,x,y,r,r,grad);g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let k=0;k<8;k++){const xx=x+Math.sin(k*2.41)*r*.76,yy=y+Math.cos(k*1.71)*r*.76;if(w.motif==='ruins'){ellipse(g,xx,yy,r*(.04+k%3*.06),r*(.04+k%3*.06),w.stone)}else if(w.motif==='ice'){poly(g,[[xx-r*.18,yy+r*.12],[xx,yy-r*.24],[xx+r*.13,yy+r*.12]],w.light)}else{g.globalAlpha=alpha*.24;ellipse(g,xx,yy,r*.45,r*.10,w.light,k*.23)}}g.restore();if(ringed)planetRings(g,w,x,y,r,alpha,true)}
// Hand-composed, flat-colour landscapes. Each biome has its own silhouette,
// three depth planes and distinctive vegetation/geology. Static art is cached
// per world so the wildlife and platform physics remain inexpensive on phones.
const scenes=new Map();
const smooth=t=>t*t*(3-2*t);
const refinedWorld=w=>w.name!=='Emerald Valley';
function shape(g,d,c,stroke=null,width=1){const p=new Path2D(d);g.fillStyle=c;g.fill(p);if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineJoin='round';g.stroke(p)}}
function stroke(g,d,c,width=2){g.strokeStyle=c;g.lineWidth=width;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))}
function at(g,x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function seed(i){return ((Math.sin(i*127.1+31.7)*43758.5453)%1+1)%1}
function hue(w,c,t){return mix(w.sky,c,t)}
function terrain(g,w,y,pts,c){shape(g,'M-30 '+y+' '+pts+' L830 670 L-30 670 Z',c)}
function ridge(g,y,a,b,c,seedOffset){let pts=[[-20,640],[-20,y]];for(let x=-20;x<840;x+=28){const u=x/800;pts.push([x,y+Math.sin(u*8+seedOffset)*a+Math.sin(u*21+seedOffset)*b+Math.sin(u*39)*b*.25])}pts.push([840,640]);poly(g,pts,c)}
function tinyGrass(g,x,y,s,c){at(g,x,y,s,()=>{stroke(g,'M0 0Q-2 -14 -10 -20M0 0Q1 -21 8 -29M1 0Q7 -12 16 -15',c,2.2)})}
function tree(g,w,x,y,s,flip=1){g.save();g.translate(x,y);g.scale(s*flip,s);
 shape(g,'M-18 0Q-10 -34 -8 -86L-39 -120 -27 -123 -2 -107 3 -165 14 -166 11 -108 36 -140 45 -134 15 -86 19 -21 30 0 9 -7 -2 0 -11 -8Z',w.stone);
 shape(g,'M-63 -104Q-91 -127 -62 -151Q-77 -182 -40 -189Q-29 -219 7 -204Q32 -225 54 -194Q88 -197 89 -164Q113 -134 78 -116Q67 -89 34 -102Q13 -77 -13 -96Q-42 -81 -63 -104Z',w.dark);
 shape(g,'M-64 -147Q-69 -177 -38 -181Q-21 -208 8 -191Q34 -210 52 -185Q76 -188 82 -162Q96 -141 71 -129Q53 -111 31 -127Q8 -105 -10 -127Q-42 -109 -64 -147Z',w.color);
 shape(g,'M-45 -167Q-22 -191 -2 -178Q21 -195 42 -178L64 -163Q20 -153 -6 -163Q-28 -153 -45 -167Z',mix(w.color,w.light,.55));
 if(w.motif==='jungle'){
  shape(g,'M-62 -151L-40 -189 -17 -196 -24 -164 -4 -143 -10 -127 -42 -109Z',mix(w.color,w.light,.23));
  shape(g,'M7 -204L54 -194 82 -162 71 -129 34 -102 31 -127 48 -154 24 -178Z',mix(w.color,w.dark,.28));
  shape(g,'M-8 -86L3 -107 11 -108 15 -86 19 -21 9 -7 4 -55Z',mix(w.stone,w.light,.20));
 }
 g.restore()}
function fungus(g,w,x,y,s,flip=1){g.save();g.translate(x,y);g.scale(s*flip,s);
 shape(g,'M-24 0Q-2 -42 -12 -101Q-16 -136 5 -162L24 -157Q10 -125 28 -93Q45 -42 35 0L10 -8 -4 0Z',mix(w.stone,w.light,.3));
 stroke(g,'M9 -145Q-5 -86 20 -40L20 -8',w.dark,3);
 shape(g,'M-98 -141Q-79 -169 -55 -181Q-40 -222 11 -225Q58 -222 77 -179L112 -147Q79 -126 26 -127Q-39 -119 -98 -141Z',w.dark);
 shape(g,'M-102 -146Q-80 -171 -57 -184Q-38 -228 12 -229Q61 -224 77 -180L112 -148Q65 -153 25 -145Q-24 -137 -102 -146Z',w.color);
 shape(g,'M-78 -163Q-40 -213 6 -215Q46 -213 61 -188Q6 -200 -32 -177Z',mix(w.color,w.light,.5));
 stroke(g,'M-76 -141Q-48 -127 -29 -128M-37 -142Q-14 -125 -1 -127M15 -141L26 -127M49 -145L61 -131M79 -149L90 -139',mix(w.dark,w.light,.32),3);
 if(w.motif==='fungi'){
  // Keep the familiar curved mushroom silhouette, but give its cap a few broad light-catching planes.
  shape(g,'M-102 -146L-57 -184 -35 -208 12 -229 22 -208 -20 -185 -46 -156Z',mix(w.color,w.light,.29));
  shape(g,'M12 -229L50 -216 77 -180 112 -148 56 -155 41 -184 22 -208Z',mix(w.color,w.dark,.20));
  shape(g,'M-102 -146Q-40 -134 25 -145T112 -148Q71 -130 26 -131Q-40 -121 -102 -146Z',mix(w.dark,w.stone,.36));
  shape(g,'M5 -127L15 -109 29 -56 35 0 19 -6 13 -57 1 -106Z',mix(w.stone,w.dark,.25));
  for(const [xx,yy,r] of [[-41,-170,4],[-8,-199,5],[39,-190,4],[66,-165,3]])ellipse(g,xx,yy,r,r*.58,mix(w.color,w.light,.7),-.2);
 }else for(let i=0;i<7;i++){let xx=-58+i*19,yy=-163-Math.sin(i*.59)*30;ellipse(g,xx,yy,4+i%3*2,3+i%2*2,w.light,-.2)}
 g.restore()}
function arch(g,w,x,y,s,broken=false){at(g,x,y,s,()=>{
 const c=mix(w.dark,w.stone,.55),lit=mix(w.stone,w.light,.55);
 shape(g,broken?'M-73 0L-77 -104 -67 -163 -34 -192 -20 -172 -42 -141 -43 0Z':'M-81 0L-84 -118Q-80 -203 0 -214Q81 -203 84 -118L81 0 43 0 45 -116Q43 -167 0 -178Q-43 -167 -45 -116L-43 0Z',c);
 shape(g,broken?'M-73 0L-77 -104 -67 -163 -53 -175 -57 -104 -53 0Z':'M-81 0L-84 -118Q-80 -203 0 -214L0 -200Q-67 -192 -67 -116L-66 0Z',lit);
 if(w.motif==='ruins'){
  const bevel=mix(w.stone,w.light,.43),shade=mix(w.dark,w.stone,.26);
  if(broken){shape(g,'M-67 -163L-34 -192 -20 -172 -42 -141 -53 -151Z',bevel);shape(g,'M-53 -151L-42 -141 -43 0 -53 0Z',shade)}
  else{shape(g,'M0 -214Q81 -203 84 -118L81 0 65 0 67 -118Q66 -180 0 -200Z',shade);
   shape(g,'M0 -178Q43 -167 45 -116L43 0 52 0 54 -116Q54 -170 0 -188Z',bevel);
   stroke(g,'M-66 -116Q-66 -185 0 -200',mix(w.light,w.stone,.35),1.6)}
  for(const yy of [-38,-91,-138]){stroke(g,'M-66 '+yy+'L-45 '+(yy-3),shade,1.4);if(!broken)stroke(g,'M53 '+yy+'L66 '+(yy-3),shade,1.4)}
 }else for(let i=0;i<5;i++){stroke(g,'M-80 '+(-23-i*28)+'L-45 '+(-27-i*28),w.dark,2);if(!broken)stroke(g,'M45 '+(-23-i*28)+'L80 '+(-27-i*28),w.dark,2)}
 if(!broken){shape(g,'M-10 -205L0 -213 10 -205 0 -195Z',w.light);stroke(g,'M0 -194L0 -183',w.light,2)}
 })}
function crystal(g,w,x,y,s,lean=0){g.save();g.translate(x,y);g.scale(s,s);g.rotate(lean);
 shape(g,'M-22 0L-29 -83 2 -145 32 -87 19 0Z',w.dark);
 shape(g,'M-29 -83L2 -145 1 -71 -22 0Z',w.color);
 shape(g,'M2 -145L32 -87 1 -71Z',w.light);
 shape(g,'M1 -71L32 -87 19 0 0 -8Z',mix(w.color,w.dark,.4));
 if(['forge','ice','jellies','rings'].includes(w.motif)){
  shape(g,'M2 -145L32 -87 17 -89 1 -71Z',mix(w.light,w.color,.40));
  shape(g,'M1 -71L17 -89 19 0 0 -8Z',mix(w.color,w.dark,.63));
  stroke(g,'M2 -138L1 -71 -1 -24',mix(w.light,w.color,.38),1.1)
 }else stroke(g,'M2 -138L1 -71 -1 -24',mix(w.light,w.color,.18),1.7);g.restore()}
function rib(g,w,x,y,s,tilt){g.save();g.translate(x,y);g.scale(s,s);g.rotate(tilt);
 shape(g,'M-12 0Q-22 -70 -4 -114Q14 -152 70 -160Q41 -139 23 -101Q8 -55 12 0Z',mix(w.stone,w.light,.76));
 shape(g,'M-12 0Q-22 -70 -4 -114Q14 -152 70 -160Q28 -133 9 -83Q-3 -42 0 0Z',mix(w.stone,w.dark,.34));
 shape(g,'M-4 -114Q14 -152 70 -160L42 -139 20 -109 9 -83Z',mix(w.stone,w.light,.89));
 shape(g,'M-12 0Q-22 -70 -4 -114L9 -83Q-3 -42 0 0Z',mix(w.stone,w.dark,.46));
 stroke(g,'M6 -18L1 -55 14 -69M18 -103L32 -124',mix(w.stone,w.dark,.42),1.4);
 g.restore()}
function island(g,w,x,y,s,k){at(g,x,y,s,()=>{
 shape(g,'M-118 -22Q-76 -63 -17 -48Q41 -75 113 -30L79 11 39 25 19 78 -17 44 -51 30 -76 5Z',w.dark);
 shape(g,'M-118 -22Q-76 -63 -17 -48Q41 -75 113 -30Q62 -8 23 -18Q-45 2 -118 -22Z',mix(w.color,w.light,.34));
 shape(g,'M-77 -4L-45 13 -19 6 4 39 19 78 -17 44 -51 30Z',mix(w.color,w.dark,.55));
 shape(g,'M-118 -22Q-76 -63 -17 -48Q41 -75 113 -30L35 -33 -17 -27 -69 -31Z',mix(w.color,w.light,.48));
 shape(g,'M23 -18L79 11 39 25 19 78 4 39Z',mix(w.dark,w.stone,.32));
 shape(g,'M-77 -4L-45 13 -19 6 4 39 -17 44 -51 30Z',mix(w.stone,w.light,.20));
 stroke(g,'M53 -15L39 25 19 69M-44 3L-20 34',mix(w.color,w.light,.22),1.7);
 if(k%2===0){stroke(g,'M-22 -28Q-28 -48 -18 -70',w.dark,5);ellipse(g,-20,-73,22,10,w.color,-.15)}
 if(k%3!==1){stroke(g,'M60 -17Q61 13 47 38T44 107',mix(w.light,w.color,.25),5);stroke(g,'M60 -17Q61 13 47 38T44 107',w.light,1.5)}
 })}
// New terrestrial scenes use the same cached flat-colour geometry as the original worlds.
// Aerial perspective is painted once into each cached surface, not recalculated per frame.
function surfaceMist(g,w,y=375,height=151,opacity=.14){
 const mist=g.createLinearGradient(0,y,0,y+height);mist.addColorStop(0,'rgba(255,255,255,0)');mist.addColorStop(.55,mix(w.haze,w.light,.20));mist.addColorStop(1,'rgba(255,255,255,0)');
 g.save();g.globalAlpha=opacity;g.fillStyle=mist;g.fillRect(0,y,800,height);g.restore();
}
function terrestrialScene(g,w){
 const m=w.motif;
 if(!['dunes','jungle','ocean','alpine','savanna','marsh','volcano'].includes(m))return false;
 const far=mix(w.sky,w.haze,.64),mid=mix(w.dark,w.color,.45);
 if(m==='dunes'){
  ridge(g,426,39,9,mix(w.color,w.haze,.64),1);
  ridge(g,493,51,7,w.color,3);
  surfaceMist(g,w,350,150,.17);
  shape(g,'M-30 505Q111 438 250 489T520 491L520 507Q397 489 250 508T-30 526Z',mix(w.color,w.light,.24));
  shape(g,'M480 492Q640 450 830 503L830 527Q651 472 480 514Z',mix(w.color,w.dark,.18));
  terrain(g,w,554,'Q143 442 285 537T568 537Q705 471 830 547',w.stone);
  stroke(g,'M-20 557Q143 445 285 540T568 540Q705 474 830 550',w.light,3);
  shape(g,'M-20 554Q143 442 285 537T568 537Q705 471 830 547L830 567Q705 491 568 554T285 553Q143 464 -20 576Z',mix(w.stone,w.light,.22));
  terrain(g,w,606,'Q160 545 320 603T650 600L830 578',mix(w.dark,w.color,.44));
  for(let i=0;i<8;i++){const x=seed(i+32)*800,y=590+seed(i+89)*44;stroke(g,'M'+x+' '+y+'q18 -4 42 1',mix(w.stone,w.light,.5),1.4)}
 }else if(m==='jungle'){
  ridge(g,420,42,18,far,1);ridge(g,490,30,12,mid,2);surfaceMist(g,w,350,180,.19);
  for(const [x,y,s] of [[14,552,1.22],[130,530,.72],[263,523,.38],[599,528,.48],[770,552,1.25]])tree(g,w,x,y,s,x>400?-1:1);
  ridge(g,570,16,6,w.dark,3);
  shape(g,'M-20 596L70 556 135 571 196 562 248 592 161 607 88 594 -20 617Z',mix(w.dark,w.color,.48));
  shape(g,'M830 577L758 551 686 575 619 596 725 610 830 597Z',mix(w.dark,w.color,.36));
  for(const [x,y,s] of [[28,615,1.2],[146,590,.7],[672,604,.9],[790,610,1.1]])at(g,x,y,s,()=>{
   stroke(g,'M0 0Q-6 -38 -18 -72M0 0Q16 -47 40 -59M0 0Q1 -44 4 -86',w.stone,3);
   shape(g,'M-18 -72Q-53 -81 -51 -104Q-15 -107 -18 -72ZM40 -59Q40 -93 71 -92Q78 -68 40 -59ZM4 -86Q-18 -114 5 -137Q25 -112 4 -86Z',w.color);
  });
 }else if(m==='ocean'){
  ridge(g,432,8,4,mix(w.sky,w.dark,.24),1);
  g.fillStyle=w.color;g.fillRect(0,455,800,185);
  terrain(g,w,493,'Q20 466 72 475T161 491L218 503L252 550L-30 560',w.stone);
  shape(g,'M620 535Q650 488 711 497T830 511V640H602Z',mix(w.stone,w.light,.37));
  surfaceMist(g,w,370,136,.16);
  shape(g,'M0 480Q200 456 365 483T800 477V496Q600 507 365 494T0 500Z',mix(w.color,w.light,.24));
  shape(g,'M-20 550L218 503 252 550 170 579 58 568 -20 580Z',mix(w.stone,w.dark,.28));
  shape(g,'M620 535Q650 488 711 497T830 511L830 526Q705 512 674 533Z',mix(w.stone,w.light,.55));
  for(let i=0;i<13;i++){const x=seed(i+85)*800,y=465+seed(i+121)*168;stroke(g,'M'+x+' '+y+'q24 -5 55 0',mix(w.color,w.light,.54),1.4+i%2)}
  for(const [x,y,s] of [[76,511,.85],[743,535,.95]])at(g,x,y,s,()=>{
   stroke(g,'M0 0Q-3 -52 14 -108',w.dark,8);
   shape(g,'M14 -108Q-17 -142 -48 -116Q-7 -125 14 -108Q47 -145 75 -115Q39 -125 14 -108Q-13 -108 -24 -74Q1 -91 14 -108Q46 -116 56 -83Q32 -98 14 -108Z',w.dark);
  });
 }else if(m==='alpine'){
  terrain(g,w,443,'L45 370 92 405 175 251 239 335 296 294 348 408 444 334 523 216 603 365 647 320 736 401 830 310',mix(w.dark,w.sky,.45));
  shape(g,'M110 361L175 251 239 335 214 319 192 341 175 286 150 343ZM455 314L523 216 603 365 568 330 540 348 523 264 496 321Z',w.light);
  shape(g,'M175 251L239 335 296 294 348 408 246 375 208 324Z',mix(w.sky,w.dark,.36));
  shape(g,'M523 216L603 365 647 320 736 401 627 382 572 329Z',mix(w.sky,w.dark,.43));
  terrain(g,w,512,'L30 456 98 482 154 411 220 470 334 454 410 500 497 430 555 478 620 405 713 467 830 430',mid);
  surfaceMist(g,w,340,175,.19);
  ridge(g,567,23,11,w.stone,3);
  for(const [x,y,s] of [[44,560,.9],[143,550,.66],[675,558,.85],[770,570,1]])at(g,x,y,s,()=>{shape(g,'M-7 0H7V-83H-7Z',w.stone);shape(g,'M0 -144L-35 -78H-17L-47 -38H47L17 -78H35Z',w.dark);shape(g,'M0 -144L-21 -104 0 -114 21 -104Z',w.light)});
 }else if(m==='savanna'){
  ridge(g,449,21,6,far,1);ridge(g,510,27,9,w.color,4);surfaceMist(g,w,370,150,.16);
  for(const [x,y,s] of [[57,545,1],[254,526,.38],[644,550,.75],[782,558,1.1]])at(g,x,y,s,()=>{
   shape(g,'M-7 0L-4 -72 -30 -98 -21 -103 6 -84 35 -108 42 -103 13 -70 11 0Z',w.stone);
   shape(g,'M-72 -105Q-61 -129 -16 -128Q21 -141 64 -116L76 -100Q15 -94 -72 -105Z',w.dark);
   shape(g,'M-57 -114Q-23 -135 12 -123Q40 -130 61 -113Q10 -105 -57 -114Z',mix(w.color,w.dark,.35));
   shape(g,'M-72 -105L-57 -114 12 -123 4 -109 -28 -101Z',mix(w.color,w.dark,.15));
   shape(g,'M6 -84L13 -70 11 0 4 0Z',mix(w.stone,w.light,.22));
  });
  ridge(g,579,16,8,mix(w.dark,w.color,.34),2);
  shape(g,'M-20 617Q144 567 303 612L246 640H-20Z',mix(w.color,w.dark,.34));
  for(let i=0;i<13;i++)tinyGrass(g,seed(i+54)*800,585+seed(i+90)*50,.45+seed(i+121)*.5,mix(w.color,w.light,.45));
 }else if(m==='marsh'){
  ridge(g,429,23,11,far,1);ridge(g,482,18,8,mid,4);surfaceMist(g,w,350,160,.20);
  g.fillStyle=mix(w.sky,w.dark,.3);g.fillRect(0,509,800,131);
  terrain(g,w,553,'Q130 520 241 566T473 575Q630 535 830 557',w.stone);
  shape(g,'M-20 567Q130 535 241 581T473 590Q630 550 830 572L830 594Q630 570 473 610T241 601Q130 550 -20 589Z',mix(w.stone,w.light,.21));
  for(let i=0;i<12;i++){const x=seed(i+80)*800,y=520+seed(i+150)*119;stroke(g,'M'+x+' '+y+'q18 -2 36 0',mix(w.haze,w.color,.35),1.4);if(i%3===0)ellipse(g,x,y,9,3,w.color)}
  for(const [x,y,s] of [[34,594,1],[132,575,.75],[650,590,.8],[785,607,1.2]])at(g,x,y,s,()=>{
   for(let i=0;i<5;i++){const xx=i*8-16,yy=-43-i%3*13;stroke(g,'M'+xx+' 0Q'+(xx-8)+' -23 '+xx+' '+yy,w.dark,2.5);ellipse(g,xx,yy,3,8,w.stone)}
  });
 }else{
  terrain(g,w,448,'L46 416 93 431 174 343 235 367 286 419 360 383 437 412 515 338 558 349 610 331 681 417 830 387',mix(w.sky,w.dark,.4));
  surfaceMist(g,w,350,150,.17);
  terrain(g,w,535,'L100 465 194 484 302 377 357 353 401 363 443 350 489 377 620 492 730 457 830 498',w.dark);
  shape(g,'M302 377L357 353 401 363 366 420 326 478 285 535 194 484Z',mix(w.dark,w.stone,.48));
  shape(g,'M443 350L489 377 620 492 581 535 485 454 458 400Z',mix(w.dark,w.color,.23));
  shape(g,'M302 377L357 353 401 363 443 350 489 377 444 385 400 379 355 390Z',w.color);
  stroke(g,'M401 379L391 427 415 450 396 495 430 536', '#f28a63',6);stroke(g,'M401 379L391 427 415 450 396 495 430 536',w.light,2);
  ridge(g,576,23,11,w.stone,4);stroke(g,'M-20 612Q160 583 318 608T640 605L830 594','#ed986b',3);
  for(let i=0;i<8;i++){const x=seed(i+51)*800,y=583+seed(i+90)*54;poly(g,[[x-12,y],[x-6,y-8],[x+9,y-5],[x+14,y+2]],w.dark);poly(g,[[x-12,y],[x-6,y-8],[x+9,y-5],[x,y-2]],mix(w.stone,w.light,.19))}
 }
 return true;
}
// Emerald Valley: a composed landscape, inspired by the opening artwork.
// All shapes are cached with the existing scenery system; no new image requests.
function emeraldTree(g,x,y,s,lit=true){
 at(g,x,y,s,()=>{
  shape(g,'M-7 0L-5 -65 -22 -95 -14 -98 3 -80 15 -114 24 -111 12 -66 15 0Z','#30484b');
  shape(g,'M-5 -63L3 -80 15 -114 24 -111 12 -66 8 -10 3 0Z','#647c65');
  shape(g,'M-79 -103L-62 -129 -20 -146 25 -141 61 -125 85 -103 47 -89 7 -93 -31 -86Z','#365e59');
  shape(g,'M-79 -103L-62 -129 -20 -146 25 -141 61 -125 18 -118 -19 -124 -42 -106Z',lit?'#839e72':'#658d7c');
  shape(g,'M-42 -106L-19 -124 18 -118 47 -89 7 -93Z','#50796a');
 });
}
function emeraldPine(g,x,y,s,c){
 at(g,x,y,s,()=>{
  shape(g,'M-2 0H3V-31H-2Z',c);
  shape(g,'M0 -48L-11 -27H-6L-15 -10H15L6 -27H11Z',c);
  shape(g,'M0 -48L-11 -27H-6L-15 -10H-2Z','#ffffff13');
 });
}
function emeraldValley(g){
 // Distant snow ridges: warm left faces and cool shaded faces, no repeated arch.
 shape(g,'M-30 327L68 279 128 292 199 212 243 251 312 183 347 220 398 259 469 226 524 155 576 205 612 188 670 258 738 209 830 281V640H-30Z','#91b3b8');
 shape(g,'M199 212L243 251 312 183 347 220 398 259 343 247 310 214 272 255 247 265Z','#becfca');
 shape(g,'M469 226L524 155 576 205 612 188 670 258 632 232 615 218 596 231 560 202 526 185 494 231Z','#f4e4c6');
 shape(g,'M524 155L576 205 612 188 670 258 622 255 585 230 561 222 546 188Z','#a0bcc5');
 shape(g,'M0 339L75 298 159 315 249 273 309 302 386 266 444 310 540 280 627 328 726 268 830 314V640H0Z','#7faaa9');
 shape(g,'M-20 371L61 340 151 358 212 326 300 370 367 329 431 352 505 321 609 349 696 314 830 358V640H-20Z','#6f9b97');
 // Broad valley floor and a winding light-catching river.
 shape(g,'M-20 409L100 384 190 407 268 388 370 412 460 392 560 402 664 376 830 397V640H-20Z','#92b3a0');
 shape(g,'M407 382C478 397 536 407 511 425S357 445 405 469S604 489 570 524S377 559 420 640H723C621 571 703 546 690 515S464 462 466 450S620 427 583 409S475 391 435 382Z','#9fc9c7');
 shape(g,'M425 392C497 402 554 410 546 421S409 446 433 466S639 495 605 530S434 572 461 640H497C464 574 656 545 632 516S460 466 452 451S583 429 568 413S478 399 425 392Z','#c9ddd0');
 shape(g,'M-20 443L64 419 118 423 192 401 255 420 303 444 266 483 171 510 75 527 -20 562Z','#517e72');
 shape(g,'M-20 443L64 419 118 423 192 401 255 420 303 444 236 453 186 442 115 458 36 456 -20 476Z','#91ad79');
 shape(g,'M830 386L760 369 704 385 638 394 603 421 651 441 646 495 715 522 830 543Z','#527e80');
 shape(g,'M830 386L760 369 704 385 638 394 603 421 664 425 715 404 775 411 830 403Z','#a0b683');
 // Waterfalls follow the faceted cliff rather than floating in front of it.
 shape(g,'M724 404L749 405 747 430 735 459 724 479 714 477 725 450 730 425Z','#b9dbd4');
 shape(g,'M732 405L739 405 737 434 722 472 718 478 729 439Z','#f2ead1');
 shape(g,'M774 411L786 409 784 444 772 474 763 476 774 444Z','#a8d4d0');
 ellipse(g,728,480,33,7,'#d4e3d340');ellipse(g,768,477,22,5,'#d4e3d345');
 // Distant groves are small and irregular, keeping the play space readable.
 for(const [x,y,s] of [[22,427,.42],[45,424,.35],[79,420,.42],[113,425,.31],[158,411,.4],[192,407,.52],[210,411,.34],[240,418,.32],[276,434,.31],[644,410,.35],[666,402,.5],[686,395,.37],[763,376,.45],[790,381,.36]])emeraldPine(g,x,y,s,'#4d7970');
 shape(g,'M-20 535L42 492 114 486 176 512 220 546 201 591 136 640H-20Z','#3a6261');
 shape(g,'M-20 535L42 492 114 486 176 512 220 546 142 542 91 521 25 539Z','#7f9d71');
 shape(g,'M-20 567L46 545 91 521 142 542 108 599 45 640H-20Z','#39555a');
 shape(g,'M830 538L771 511 697 526 652 550 682 595 749 640H830Z','#3d6568');
 shape(g,'M830 538L771 511 697 526 652 550 712 555 771 537 830 561Z','#8da677');
 shape(g,'M712 555L771 537 830 561V640H749L728 604Z','#304e56');
 emeraldTree(g,25,506,1.02);emeraldTree(g,149,512,.47,false);emeraldTree(g,779,520,.78);emeraldTree(g,691,530,.33,false);
 // A few deliberately placed foreground leaf silhouettes, not random confetti.
 for(const [x,y,s,f] of [[13,590,1,1],[61,580,.58,-1],[794,586,.9,-1],[748,577,.5,1]]){g.save();g.translate(x,y);g.scale(s*f,s);
  shape(g,'M0 0Q-25 -24 -31 -59Q-8 -56 0 -27Q3 -64 25 -82Q28 -40 7 -13Q28 -36 48 -28Q35 -7 0 0Z','#2d5055');
  shape(g,'M3 -21Q10 -61 25 -82Q23 -49 14 -32Z','#7b9b75');g.restore()}
}
function emeraldSky(g,alpha,z){
 if(alpha<.005)return;g.save();g.globalAlpha=alpha;
 const grad=g.createLinearGradient(0,0,0,640);grad.addColorStop(0,'#4e8599');grad.addColorStop(.44,'#9ac3c6');grad.addColorStop(.71,'#d9d8bc');grad.addColorStop(1,'#c4c9ab');g.fillStyle=grad;g.fillRect(0,0,800,640);
 // Sparse, broad luminous cloud silhouettes and a distant crescent.
 g.save();g.globalAlpha=.39;ellipse(g,640,119+z*22,58,58,'#ecdfc4');ellipse(g,656,105+z*22,53,53,'#719eaa');g.restore();
 shape(g,'M-25 239Q36 211 91 227Q128 191 173 214Q204 188 243 218Q284 212 334 241Q159 231 -25 256Z','#e9dfc4aa');
 shape(g,'M459 195Q505 171 546 187Q573 159 611 178Q664 159 710 188L820 197Q657 189 459 204Z','#e6e3cc88');
 g.restore();
}
function emeraldBirds(g,alpha,z,clock){
 if(alpha<.01)return;g.save();g.globalAlpha=alpha*.66;
 for(let i=0;i<4;i++){const x=((clock*12+102+i*26)%950)-75,y=270+i%2*9+Math.sin(clock*.65+i)*6+z*125,k=Math.sin(clock*2.8+i*.8)*3.8;stroke(g,'M'+(x-7)+' '+(y+k)+'Q'+(x-3)+' '+(y-4)+' '+x+' '+y+'Q'+(x+4)+' '+(y-5)+' '+(x+9)+' '+(y+k),'#426c73',1.3)}
 g.restore();
}
// Playable ledges use the same contact edge and dimensions as before.
export function drawEmeraldPlatform(g,p,current){
 const w=p.w,kind=p.shape||'grass',d=kind==='pillar'?86:kind==='branch'?56:kind==='stump'?58:kind==='grass'?72:54;
 g.save();g.translate(p.x-w/2,p.y);
 const wood=['branch','stump','log'].includes(kind),base=wood?'#53605a':'#39575d',face=wood?'#877d60':'#718a81',shade=wood?'#625f51':'#4e6c6d';
 const outline=kind==='pillar'?[[0,0],[w,0],[w*.87,19],[w*.73,19],[w*.68,d-5],[w*.51,d],[w*.29,d-8],[w*.26,19],[w*.12,19]]:kind==='branch'?[[0,0],[w,0],[w*.96,20],[w*.71,31],[w*.49,39],[w*.35,d],[w*.27,d-4],[w*.38,32],[w*.1,26]]:[[0,0],[w,0],[w*.94,d*.38],[w*.76,d*.75],[w*.53,d],[w*.28,d*.82],[w*.09,d*.48]];
 poly(g,outline,base);
 if(kind==='pillar'){
  poly(g,[[w*.26,19],[w*.46,19],[w*.51,d-3],[w*.3,d-8]],face);poly(g,[[w*.46,19],[w*.73,19],[w*.68,d-5],[w*.51,d-3]],shade);
  poly(g,[[0,0],[w,0],[w*.87,19],[w*.12,19]],'#9caa91');
 }else if(kind==='branch'){
  poly(g,[[0,0],[w,0],[w*.96,17],[w*.7,23],[w*.38,26],[w*.1,20]],face);poly(g,[[w*.38,26],[w*.49,39],[w*.35,d],[w*.27,d-4]],shade);
 }else{
  poly(g,[[0,0],[w,0],[w*.94,d*.38],[w*.57,d*.47],[w*.31,d*.37],[w*.09,d*.48]],face);
  poly(g,[[w*.57,d*.47],[w*.94,d*.38],[w*.76,d*.75],[w*.53,d]],shade);
  poly(g,[[w*.09,d*.48],[w*.31,d*.37],[w*.57,d*.47],[w*.53,d],[w*.28,d*.82]],wood?'#77735b':'#5e7772');
 }
 const top=current?'#a3ce88':'#789d73',lit=current?'#deedac':'#c3d69a';
 shape(g,'M0 -3H'+w+'V5L'+(w*.79)+' 8 '+(w*.60)+' 5 '+(w*.36)+' 9 '+(w*.16)+' 6 0 5Z',top);
 g.fillStyle=lit;g.fillRect(3,-3,Math.max(0,w-6),2.6);
 g.restore();
}

function scene(g,w){
 if(w.name==='Emerald Valley'){emeraldValley(g);return}
 if(terrestrialScene(g,w))return;
 const m=w.motif,far=hue(w,w.haze,.48),mid=hue(w,w.dark,.65),near=mix(w.dark,w.stone,.53);
 // The empty upper middle gives the words and Bunny Fox a quiet backdrop.
 if(m==='isles'){
  for(const [x,y,s,k] of [[-20,350,.65,1],[300,395,.38,2],[670,330,.5,3],[850,415,.7,4]]){g.save();g.globalAlpha=.34;island(g,w,x,y,s,k);g.restore()}
  for(let i=0;i<5;i++){let x=i*190-42,y=485+(i%2)*28;ellipse(g,x,y,126,22,mix(w.haze,w.light,.44))}
  surfaceMist(g,w,305,215,.16);
  island(g,w,82,470,1.15,0);island(g,w,699,520,1.05,1);island(g,w,390,600,.7,2);
  return;
 }
 if(m==='rings'){
  // View from the surface: one immense perspective arch, not the two
  // projected sides of an orbit seen from space. The bands widen overhead
  // and converge toward the distant horizons behind the mountains.
  g.save();
  const edge=(n)=>[-95,490+n*4,135,-116+n*95,590,-206+n*95,900,450+n*4];
  function skyBand(lo,hi,color,opacity){
   const a=edge(lo),b=edge(hi);
   const fade=g.createLinearGradient(0,30,0,490);
   fade.addColorStop(0,color);fade.addColorStop(.58,color);fade.addColorStop(1,'rgba(255,255,255,0)');
   g.globalAlpha=opacity;g.beginPath();g.moveTo(a[0],a[1]);
   g.bezierCurveTo(...a.slice(2));g.lineTo(b[6],b[7]);
   g.bezierCurveTo(b[4],b[5],b[2],b[3],b[0],b[1]);g.closePath();
   g.fillStyle=fade;g.fill();
  }
  skyBand(0,.30,mix(w.color,w.light,.35),.29);
  skyBand(.30,.37,mix(w.stone,w.light,.25),.17);
  skyBand(.42,.83,mix(w.color,w.light,.58),.37);
  skyBand(.83,.87,mix(w.light,w.color,.32),.24);
  skyBand(.93,1.02,mix(w.light,w.haze,.45),.15);
  g.restore();
 }
 if(m==='forest'){ridge(g,416,41,15,far,1);ridge(g,475,31,14,mid,4)}
 else if(m==='bones'||m==='forge'||m==='ruins'){terrain(g,w,430,'L20 396 63 365 91 401 132 328 183 361 235 411 300 390 339 342 369 363 419 427 487 382 522 309 557 363 597 379 650 351 718 401 784 333 830 392',far);
  if(refinedWorld(w)){
   const lit=mix(w.haze,w.light,.28),shadow=mix(far,w.dark,.24);
   shape(g,'M91 401L132 328 144 378 183 361 170 409 144 431Z',shadow);
   shape(g,'M300 390L339 342 351 375 369 363 367 413 332 429Z',lit);
   shape(g,'M487 382L522 309 535 362 557 363 549 423 514 448Z',shadow);
   shape(g,'M718 401L784 333 795 378 830 392 830 447 762 442Z',lit);
  }
  ridge(g,492,30,16,mid,3)}
 else {ridge(g,433,38,17,far,1);ridge(g,505,23,12,mid,4)}
 if(refinedWorld(w)){
  // Soft aerial perspective between the same distant ridge and foreground landmarks.
  const mist=g.createLinearGradient(0,375,0,526);mist.addColorStop(0,'rgba(255,255,255,0)');mist.addColorStop(.55,mix(w.haze,w.light,.20));mist.addColorStop(1,'rgba(255,255,255,0)');
  g.save();g.globalAlpha=.14;g.fillStyle=mist;g.fillRect(0,375,800,151);g.restore();
 }
 // A different major landmark composition for every biome.
 switch(m){
 case 'forest':
  for(const [x,y,s,f] of [[-15,499,1.05,1],[119,512,.54,-1],[257,527,.34,1],[558,505,.43,-1],[744,526,1.08,-1]])tree(g,w,x,y,s,f);
  break;
 case 'ruins':
  g.save();g.globalAlpha=.43;arch(g,w,450,489,.8,true);arch(g,w,520,493,.64,true);g.restore();
  arch(g,w,98,544,1.12,false);arch(g,w,705,555,.94,true);
  shape(g,'M-20 541L162 530 187 548 20 567 -20 560Z',w.stone);shape(g,'M630 549L820 537 830 562 652 572Z',w.stone);
  if(w.name==='Pale Ruins'){
   shape(g,'M-20 541L162 530 187 548 20 557 -20 552Z',mix(w.stone,w.light,.31));
   shape(g,'M630 549L820 537 830 550 652 561Z',mix(w.stone,w.light,.31));
   shape(g,'M20 567L187 548 174 562 46 578Z',mix(w.dark,w.stone,.32));
   shape(g,'M652 572L830 562 830 575 674 584Z',mix(w.dark,w.stone,.32));
  }
  break;
 case 'fungi':
  g.save();g.globalAlpha=.48;fungus(g,w,260,518,.48,-1);fungus(g,w,545,523,.46,1);g.restore();
  fungus(g,w,32,547,1.18,1);fungus(g,w,169,565,.55,-1);fungus(g,w,730,555,1.05,-1);fungus(g,w,630,567,.52,1);
  break;
 case 'forge':
  shape(g,'M-10 546L18 438 51 424 88 297 112 357 148 365 188 538Z',w.dark);
  shape(g,'M18 438L51 424 88 297 81 409 65 473 43 546 0 546Z',w.stone);
  if(w.name==='Ember Forge'){
   shape(g,'M51 424L88 297 81 409 65 473 43 546 31 485Z',mix(w.stone,w.color,.28));
   shape(g,'M88 297L112 357 148 365 129 424 116 491 188 538 116 542 91 472 105 411Z',mix(w.dark,w.stone,.38));
   stroke(g,'M87 324L77 410 101 441 77 480 88 533',mix(w.color,w.dark,.55),15);
  }
  stroke(g,'M87 324L77 410 101 441 77 480 88 533',w.color,8);stroke(g,'M87 324L77 410 101 441 77 480 88 533',w.light,2);
  for(const [x,y,s,r] of [[688,551,1.04,.16],[765,563,.7,-.2],[630,550,.44,-.28],[225,552,.35,.12]])crystal(g,w,x,y,s,r);
  break;
 case 'bones':
  for(let i=0;i<6;i++){let x=20+i*27;rib(g,w,x,549-i*1.4,.9-i*.075,-.16-i*.047)}
  for(let i=0;i<4;i++)rib(g,w,700+i*24,565+i*3,.65-i*.08,.1+i*.05);
  shape(g,'M542 540Q569 523 608 531L635 553 553 554Z',mix(w.light,w.stone,.52));
  break;
 case 'rings':
  for(const [x,y,s,r] of [[84,548,.93,-.22],[155,553,.5,.18],[689,552,1.08,.2],[747,566,.54,-.2]])crystal(g,w,x,y,s,r);
  break;
 case 'jellies':
  g.save();g.globalAlpha=.42;for(const [x,y,s,r] of [[176,493,.68,.12],[330,520,.46,-.1],[562,516,.56,.17]])crystal(g,w,x,y,s,r);g.restore();
  for(const [x,y,s,r] of [[42,557,1.5,-.18],[102,548,.95,.24],[160,564,.48,.2],[709,560,1.22,.14],[775,562,.78,-.18]])crystal(g,w,x,y,s,r);
  break;
 case 'ice':
  for(const [x,y,s,r] of [[-5,550,1.16,-.08],[70,561,.9,.18],[151,560,.52,-.15],[638,548,.73,.24],[726,553,1.4,-.13],[813,567,.9,.2]])crystal(g,w,x,y,s,r);
  for(const x of [112,663])at(g,x,560,.55,()=>{stroke(g,'M0 0Q-18 -48 0 -83Q8 -114 0 -131',w.light,3);shape(g,'M0 -78Q-47 -105 -25 -122Q-7 -115 0 -97Q16 -132 35 -115Q31 -88 0 -78Z',w.color)});
  break;
 }
 ridge(g,570,14,6,near,2);
 if(refinedWorld(w)){
  const face=mix(w.stone,w.dark,.30),lit=mix(w.stone,w.color,.38);
  shape(g,'M-20 596L44 568 123 580 182 571 247 603 173 612 94 598 39 615 -20 612Z',lit);
  shape(g,'M-20 612L39 615 94 598 173 612 247 603 205 640H-20Z',face);
  shape(g,'M830 576L761 563 702 584 646 578 574 606 674 610 744 596 830 608Z',lit);
  shape(g,'M830 608L744 596 674 610 574 606 624 640H830Z',face);
 }
 if(m==='forge'){shape(g,'M-20 606Q150 573 318 600T580 595Q709 580 830 593L830 620Q704 610 580 623T307 619Q139 595 -20 629Z',w.color);stroke(g,'M-20 610Q150 587 318 605T580 604Q709 588 830 600',w.light,3)}
 else if(m==='forest'){shape(g,'M-20 584Q130 552 261 576T570 579Q728 553 830 576L830 640H-20Z',mix(w.color,w.dark,.28))}
 else if(m==='jellies'){stroke(g,'M0 599Q147 574 260 598T545 595T830 589',mix(w.color,w.light,.26),2)}
 for(let i=0;i<(refinedWorld(w)?12:27);i++){const x=seed(i+31)*800,y=582+seed(i+73)*60,s=.35+seed(i+163)*.6;
 if(m==='forest'||m==='fungi')tinyGrass(g,x,y,s,mix(w.dark,w.color,.48));
 else{ellipse(g,x,y,3+s*11,1+s*2,mix(w.stone,w.light,.22),-.1);if(i%5===0)ellipse(g,x-4,y-2,2.5,1.2,mix(w.color,w.light,.38))}
 }
}
function sceneryLayer(w){
 const key=w.motif+'|'+w.sky+'|'+w.color;
 if(scenes.has(key))return scenes.get(key);
 const cv=typeof OffscreenCanvas==='function'?new OffscreenCanvas(800,640):typeof document!=='undefined'?document.createElement('canvas'):null;
 if(!cv)return null;cv.width=800;cv.height=640;const ctx=cv.getContext('2d');scene(ctx,w);scenes.set(key,cv);return cv;
}
function drawScene(g,w,alpha,offset){if(alpha<.005)return;g.save();g.globalAlpha=alpha;g.translate(0,offset);const layer=sceneryLayer(w);if(layer)g.drawImage(layer,0,0);else scene(g,w);g.restore()}
function motes(g,w,alpha,z,clock){if(alpha<.035)return;g.save();g.globalAlpha=alpha*.65;for(let i=0;i<23;i++){let x=((seed(i+140)*800+clock*(2+i%4))%800+800)%800,y=190+seed(i+720)*380+Math.sin(clock*.5+i)*10+z*9;let r=.65+seed(i+41)*1.8;if(w.motif==='forge')y=580-((seed(i+230)*350+clock*(5+i%3))%350);if(w.motif==='ice'||w.motif==='jellies'||w.motif==='forge'||w.motif==='fungi'){ellipse(g,x,y,r*2.3,r*2.3,mix(w.color,w.sky,.65));ellipse(g,x,y,r,r,w.light)}else ellipse(g,x,y,r*.8,r*.8,w.light)}g.restore()}
export function drawAlienScenery(g,view,level,z,clock){
 const from=worldAt(level-1),to=worldAt(level),W=800,H=640,space=smooth(clamp((z-.65)/1.85,0,1)),arrival=smooth(clamp((z-3.15)/1.85,0,1));
 g.save();const sky=mix(mix(from.sky,'#10152e',space),to.sky,arrival),horizon=mix(mix(from.haze,'#222641',space),to.haze,arrival);const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,sky);grad.addColorStop(.64,mix(sky,horizon,.63));grad.addColorStop(1,horizon);g.fillStyle=grad;g.fillRect(0,0,W,H);
 if(level===1)emeraldSky(g,1-space,z);
 // A broad, soft atmospheric band rather than busy detail behind the words.
 g.save();g.globalAlpha=.12+.16*space;const haze=g.createLinearGradient(0,180,0,540);haze.addColorStop(0,'rgba(255,255,255,0)');haze.addColorStop(.6,to.color);haze.addColorStop(1,'rgba(255,255,255,0)');shape(g,'M-50 320Q165 193 422 254T850 218L850 415Q588 478 358 384T-50 460Z',haze);g.restore();
 g.save();g.globalAlpha=(level===1?.025:.13)+.7*space;for(let i=0;i<87;i++){let x=seed(i+5)*W,y=(seed(i+97)*H+z*9)%H,r=i%19===0?1.65:.45+seed(i+24)*.48;ellipse(g,x,y,r,r,i%7===0?to.light:'#f8f8ff');if(i%19===0&&space>.35){stroke(g,'M'+(x-3)+' '+y+'L'+(x+3)+' '+y,i%7===0?to.light:'#d5e4f5',.65);stroke(g,'M'+x+' '+(y-3)+'L'+x+' '+(y+3),'#d5e4f5',.65)}}g.restore();
 // Departing and approaching planets remain behind the painted terrain.
 if(space>.01&&arrival<.98&&z<4.5){g.save();const sy=view.height/H,scale=Math.min(view.sx,sy);g.translate(135,lerp(690,530,space));g.scale(scale/view.sx,scale/sy);orb(g,from,0,0,lerp(430,76,space),space*(1-arrival)*(1-smooth(clamp((z-3.35)/1.15,0,1))));g.restore()}
 if(z>.8&&z<4.5){const t=clamp((z-.8)/4.2,0,1),a=clamp((z-.8)*1.3,0,1)*(1-smooth(clamp((z-3.35)/1.15,0,1)));g.save();const sy=view.height/H,scale=Math.min(view.sx,sy);g.translate(lerp(655,410,t),lerp(100,665,Math.pow(t,3)));g.scale(scale/view.sx,scale/sy);orb(g,to,0,0,lerp(30,440,Math.pow(t,2.6)),a);g.restore()}
 drawScene(g,from,1-space,z*125);drawScene(g,to,arrival,(1-arrival)*155);
 if(level===1)emeraldBirds(g,(1-space)*clamp(1-z/1.65,0,1),z,clock);
 motes(g,from,(1-space)*.8,z,clock);motes(g,to,arrival,0,clock);
 g.restore();
}
export function drawAlienPlatform(g,p,w,current){
 const x=p.x-p.w/2,y=p.y,width=p.w,shapeName=p.shape;g.save();g.translate(x,y);
 const depth=shapeName==='pillar'?76:shapeName==='stump'?55:shapeName==='branch'?34:48;
 const top=current?w.light:w.color,edge=mix(w.dark,w.stone,.58),detail=mix(w.stone,w.light,.45);
 if(refinedWorld(w)){
  // Preserve each platform family and the horizontal landing edge; simplify the face lighting.
  const d=depth,ww=width,shade=mix(w.dark,w.stone,.26),lit=mix(w.stone,w.light,.36);
  if(w.motif==='fungi'){
   shape(g,'M0 0Q'+ww*.08+' '+d*.45+' '+ww*.43+' '+d*.38+'L'+ww*.45+' '+d+' '+ww*.61+' '+d+' '+ww*.64+' '+d*.34+'Q'+ww*.94+' '+d*.45+' '+ww+' 0Z',w.dark);
   shape(g,'M0 0Q'+ww*.25+' '+d*.6+' '+ww*.5+' '+d*.37+'Q'+ww*.76+' '+d*.55+' '+ww+' 0Z',w.stone);
   poly(g,[[ww*.43,d*.38],[ww*.52,d*.36],[ww*.54,d],[ww*.45,d]],lit);
   poly(g,[[ww*.52,d*.36],[ww*.64,d*.34],[ww*.61,d],[ww*.54,d]],shade);
   for(let i=1;i<4;i++)line(g,[[ww*i/4,4],[ww*.45+(i-2)*ww*.08,d*.32]],mix(w.stone,w.light,.27),1.4);
  }else if(w.motif==='ruins'||w.motif==='rings'){
   poly(g,[[0,0],[ww,0],[ww-9,d*.59],[ww*.75,d*.59],[ww*.67,d],[ww*.31,d],[ww*.23,d*.59],[9,d*.59]],w.dark);
   poly(g,[[0,0],[ww,0],[ww-10,d*.24],[10,d*.24]],lit);
   poly(g,[[10,d*.24],[ww*.49,d*.24],[ww*.49,d],[ww*.31,d],[ww*.23,d*.59],[9,d*.59]],w.stone);
   poly(g,[[ww*.49,d*.24],[ww-10,d*.24],[ww-9,d*.59],[ww*.75,d*.59],[ww*.67,d],[ww*.49,d]],shade);
   line(g,[[12,d*.27],[ww*.48,d*.27]],mix(w.stone,w.light,.45),1.3);
  }else if(w.motif==='bones'){
   shape(g,'M0 0L'+ww+' 0Q'+ww*.87+' '+d*.77+' '+ww*.56+' '+d*.49+'L'+ww*.42+' '+d+' '+ww*.27+' '+d*.49+'Q'+ww*.07+' '+d*.52+' 0 0Z',edge);
   shape(g,'M0 0H'+ww+'Q'+ww*.82+' '+d*.37+' '+ww*.56+' '+d*.30+'Q'+ww*.22+' '+d*.43+' 0 0Z',lit);
   shape(g,'M'+ww*.27+' '+d*.49+'L'+ww*.42+' '+d+' '+ww*.45+' '+d*.43+'Z',shade);
   stroke(g,'M7 8Q'+ww*.27+' '+d*.62+' '+ww*.43+' '+d*.35+'T'+(ww-8)+' 8',detail,2);
  }else{
   poly(g,[[0,0],[ww,0],[ww*.95,d*.45],[ww*.69,d*.83],[ww*.54,d],[ww*.34,d*.71],[ww*.12,d*.57]],w.dark);
   poly(g,[[0,0],[ww*.57,0],[ww*.63,d*.51],[ww*.34,d*.71],[ww*.12,d*.57]],w.stone);
   poly(g,[[ww*.57,0],[ww,0],[ww*.95,d*.45],[ww*.69,d*.83],[ww*.63,d*.51]],shade);
   poly(g,[[ww*.34,d*.71],[ww*.63,d*.51],[ww*.69,d*.83],[ww*.54,d]],mix(w.dark,w.stone,.48));
   if(w.motif==='forge'||w.motif==='volcano'){
    stroke(g,'M'+ww*.32+' 7L'+ww*.41+' '+d*.26+' '+ww*.36+' '+d*.43,mix(w.color,w.light,.14),2.3);
    stroke(g,'M'+ww*.76+' 6L'+ww*.69+' '+d*.19+' '+ww*.74+' '+d*.34,mix(w.color,w.dark,.20),1.6);
   }else if(['ice','jellies'].includes(w.motif)){
    for(const k of [.25,.62]){const x=ww*k;poly(g,[[x-7,8],[x+5,3],[x+10,d*.36],[x-2,d*.60]],mix(w.color,w.light,.24));line(g,[[x+5,4],[x-2,d*.60]],mix(w.light,w.color,.3),1.1)}
   }else if(w.motif==='isles'){
    stroke(g,'M'+ww*.6+' '+d*.52+'Q'+ww*.62+' '+d*.82+' '+ww*.55+' '+d,detail,1.6)
   }else if(['dunes','ocean','marsh'].includes(w.motif)){
    stroke(g,'M8 10Q'+ww*.3+' '+d*.25+' '+ww*.56+' 11T'+(ww-8)+' 12',mix(w.stone,w.light,.35),1.5);
   }
  }
 }else if(w.motif==='fungi'){
  shape(g,'M0 0Q'+width*.08+' '+depth*.45+' '+width*.43+' '+depth*.38+'L'+width*.45+' '+depth+' '+width*.61+' '+depth+' '+width*.64+' '+depth*.34+'Q'+width*.94+' '+depth*.45+' '+width+' 0Z',w.dark);
  shape(g,'M0 0Q'+width*.25+' '+depth*.6+' '+width*.5+' '+depth*.37+'Q'+width*.76+' '+depth*.55+' '+width+' 0Z',w.stone);
  for(let i=1;i<6;i++)line(g,[[width*i/6,6],[width*.51+(i-3)*width*.06,depth*.36]],detail,1.8);
 }else if(w.motif==='bones'){
  shape(g,'M0 0L'+width+' 0Q'+width*.87+' '+depth*.77+' '+width*.56+' '+depth*.49+'L'+width*.42+' '+depth+' '+width*.27+' '+depth*.49+'Q'+width*.07+' '+depth*.52+' 0 0Z',edge);
  stroke(g,'M7 8Q'+width*.27+' '+depth*.62+' '+width*.43+' '+depth*.35+'T'+(width-8)+' 8',detail,3);
 }else if(w.motif==='rings'||w.motif==='ruins'){
  poly(g,[[0,0],[width,0],[width-9,depth*.59],[width*.75,depth*.59],[width*.67,depth],[width*.31,depth],[width*.23,depth*.59],[9,depth*.59]],w.dark);
  poly(g,[[3,5],[width-3,5],[width-12,depth*.45],[12,depth*.45]],w.stone);
  for(let i=1;i<5;i++)line(g,[[width*i/5,10],[width*i/5-4,depth*.43]],detail,1.4);
 }else{
  poly(g,[[0,0],[width,0],[width*.95,depth*.45],[width*.69,depth*.83],[width*.54,depth],[width*.34,depth*.71],[width*.12,depth*.57]],w.dark);
  poly(g,[[3,5],[width-4,5],[width*.85,depth*.36],[width*.63,depth*.51],[width*.41,depth*.7],[width*.16,depth*.38]],w.stone);
  if(['ice','forge','jellies'].includes(w.motif))for(let i=1;i<4;i++){const xx=width*i/4;poly(g,[[xx-8,10],[xx+5,5],[xx+10,depth*.4],[xx-2,depth*.65]],i%2?w.color:detail);line(g,[[xx+5,7],[xx-2,depth*.6]],detail,1.2)}
  else{for(let i=1;i<4;i++)ellipse(g,width*i/4,depth*.31,4.5,2.6,edge);if(w.motif==='isles')stroke(g,'M'+width*.6+' '+depth*.52+'Q'+width*.62+' '+depth*.82+' '+width*.55+' '+depth,detail,2)}
 }
 // The contact edge stays at y=0, exactly matching the original collision plane.
 g.fillStyle=top;g.beginPath();g.roundRect(0,-3,width,8,refinedWorld(w)?1.5:3);g.fill();g.fillStyle=mix(top,w.light,.45);g.fillRect(5,-3,Math.max(0,width-10),2);g.restore();
}
