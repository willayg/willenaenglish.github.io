import {VOWEL,REALM} from './magic-e-realms.js?v=2';
import {caveFlight,caveCrawler,caveSwimmer,heatFissure,steam} from './cave-life.js?v=2';
// One connected underground lake. World-space x is measured in 1000 units
// per screen; adjacent shores are 1450 units apart. The camera never rebuilds
// the geography or moves the character to a different bank.
export const STRIDE=1450;
export const LAKE_CHAMBERS=[
 {name:'Crystal Grotto',layout:[[0,.145,0,.145,.073],[.415,.49,.635,.755,.88]]},
 {name:'Falling Springs',layout:[[.012,.145,0,.145,.075],[.49,.415,.70,.645,.86]]},
 {name:'Lantern Roots',layout:[[.015,.135,.135,0,.07],[.43,.54,.76,.645,.88]]},
 {name:'The Sunken Gate',layout:[[.135,0,.145,.015,.075],[.43,.53,.66,.75,.88]]}
];
const TAU=Math.PI*2;
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function glow(g,x,y,r,c){const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,c);k.addColorStop(1,'#79d5d000');g.fillStyle=k;g.fillRect(x-r,y-r,2*r,2*r)}
// Each cavern has a different mineral family. Colors come from the
// crystals themselves; the rock and water receive their cast light.
const MINERALS=[
 {main:['#267b91','#62dce3','#c7ffff'],alt:['#2b7cb8','#74b5ee','#bce7ff'],light:'#5ce8df',other:'#7abaff'},
 {main:['#694788','#bb83ee','#ecd8ff'],alt:['#963f8a','#ef8bc6','#ffe2f4'],light:'#b18bff',other:'#f683ca'},
 {main:['#8c5532','#edaf5f','#fff1aa'],alt:['#9a5358','#e48782','#ffcfb0'],light:'#ffc36d',other:'#ff9c89'},
 {main:['#297b5d','#85e5a0','#e0ffd2'],alt:['#237f81','#60e0ca','#cdfff2'],light:'#8df3a7',other:'#62f1d5'},
];
let crystalTheme=0,collector=null,inverseWorld=null;
function shade(c,alpha){return c+Math.round(Math.max(0,Math.min(1,alpha))*255).toString(16).padStart(2,'0')}
function crystal(g,x,y,s,c=0,theme=crystalTheme,record=true){
 if(record&&VOWEL==='o'&&Math.abs(Math.round(x/13+y))%3===0)return;
 if(record&&VOWEL==='u')s*=1.26;
 const mineral=MINERALS[(theme+({a:0,i:1,o:2,u:0}[VOWEL])+MINERALS.length)%MINERALS.length],variant=record?(Boolean(c)||Math.abs(Math.round(x))%4===1):Boolean(c),alt=variant?1:0,pal=variant?mineral.alt:mineral.main,col=variant?mineral.other:mineral.light;
 if(record&&collector&&inverseWorld){const matrix=g.getTransform(),p=inverseWorld.transformPoint(matrix.transformPoint(new DOMPoint(x,y)));collector.push({x:p.x,y:p.y,s,alt,theme,col})}
 g.save();g.translate(x,y);g.scale(s,s);glow(g,0,-17,52,shade(col,.35));
 path(g,'M-19 0L-25 -18 -18 -28 -10 -17 -5 0Z',pal[0]);path(g,'M-18 -28L-16 -10 -10 -17Z',pal[2]);
 path(g,'M-9 1L-11 -36 1 -49 14 -34 15 1Z',pal[0]);path(g,'M1 -49L5 -13 15 1 14 -34Z',pal[1]);path(g,'M-11 -36L1 -49 5 -13 -1 0Z',pal[2]);
 path(g,'M13 1L19 -22 28 -29 34 -19 29 0Z',pal[1]);path(g,'M28 -29L26 -8 29 0 34 -19Z',pal[2]);
 stroke(g,'M-8 -35L1 -46M18 -21L27 -27',shade(pal[2],.85),1);
 glow(g,0,-27,18,shade(pal[2],.45));g.restore()
}
function castCrystal(g,q){
 // Three layers: diffuse color on the rock, the brighter inner glow near
 // the emitter, and a broken reflection that widens toward the viewer.
 const {x,y,s,col}=q,scale=Math.max(.55,s),r=145+scale*125;
 g.save();g.globalCompositeOperation='screen';
 glow(g,x,y-27*scale,r,shade(col,.32));glow(g,x,y-19*scale,65*scale,shade(col,.22));
 if(y<310){const rr=150*scale;g.save();g.beginPath();g.rect(x-rr-2,y+1,2*rr+4,rr+48);g.clip();
  const reflect=g.createRadialGradient(x,y+29,0,x,y+40,rr);reflect.addColorStop(0,shade(col,.34));reflect.addColorStop(1,shade(col,0));g.fillStyle=reflect;g.fillRect(x-rr-2,y,2*rr+4,rr+48);
  for(let k=0;k<8;k++){const width=(10+k*4)*scale,yy=y+10+k*9*scale;ellipse(g,x+Math.sin(k*2.4+x)*7*scale,yy,width,1.0+k*.19,shade(col,.12*(1-k/9)))}
  g.restore()
 }else{glow(g,x,y+14,46*scale,shade(col,.14))}
 g.restore()
}
function mushroom(g,x,y,s,c){
 g.save();g.translate(x,y);g.scale(s,s);
 path(g,'M-4 0Q-6 -11 -3 -23L5 -23Q7 -11 5 0Z','#9caaa4');
 path(g,'M-25 -20Q-23 -39 -2 -42Q17 -41 25 -19Q8 -12 -25 -20Z',c?'#b57b9c':'#6c9c9b');
 path(g,'M-25 -20Q0 -13 25 -19Q19 -12 0 -13Q-17 -12 -25 -20Z','#e2caca70');
 for(let i=0;i<5;i++)ellipse(g,-16+i*8,-24-Math.sin(i*1.2)*7,2,1.1,'#d6dad29a');g.restore()
}
function roof(g,end){
 // Hand-cut silhouettes with soft bevel bands and broad cave vaults.
 // Curves and cracked facets share the same world-space rock ceiling.
 let d='M0 0H'+end+'V',rim=[];
 for(let x=0,i=0;x<=end+160;x+=130,i++){const y=55+Math.sin(i*1.71)*23+Math.sin(i*.58)*27;rim.push([x,y+(i%5===1?90:i%5===2?51:9)])}
 d+=rim.at(-1)[1];const reversed=rim.slice().reverse();for(let i=1;i<reversed.length;i++){const a=reversed[i-1],b=reversed[i],mx=(a[0]+b[0])/2;d+='Q'+mx+' '+(a[1]+(b[1]-a[1])*.36)+' '+b[0]+' '+b[1]}d+='L0 0Z';
 const grad=g.createLinearGradient(0,0,0,210);grad.addColorStop(0,'#10172c');grad.addColorStop(.65,'#17283d');grad.addColorStop(1,'#26354c');path(g,d,grad);
 for(let j=0;j<Math.ceil(end/195);j++){
  const x=60+j*195,y=40+(j%4)*9,l=53+(j%5)*20,r=12+(j%3)*8;
  // Stalactites taper and split naturally; warmish quartz veins in the lip.
  path(g,'M'+(x-r-10)+' '+y+'Q'+(x-r)+' '+(y+34)+' '+(x-3)+' '+(y+l*.88)+'Q'+x+' '+(y+l+9)+' '+(x+5)+' '+(y+l*.82)+'L'+(x+r)+' '+(y+9)+'Z','#213247');
  path(g,'M'+(x-2)+' '+y+'Q'+(x+3)+' '+(y+27)+' '+(x+2)+' '+(y+l)+'Q'+(x+11)+' '+(y+l*.60)+' '+(x+r)+' '+(y+9)+'Z','#405161');
  stroke(g,'M'+(x-9)+' '+(y+3)+'q5 20 8 38','#66798544',1.5);
 }
 // Arcing strata and small distant glimmers on the vault.
 for(let j=0;j<Math.ceil(end/145);j++){const x=35+j*145,y=25+Math.sin(j*1.2)*11;stroke(g,'M'+(x-45)+' '+y+'q31 17 65 9t75 3','#677a8a23',2)}
}
function pillars(g,left,index){
 // Asymmetrical bedrock forms frame different caverns.
 const x=left+415;crystalTheme=index;
 g.save();g.translate(x,0);
 if(index===0){
  
  path(g,'M-410 270L-368 224 -340 239 -310 128 -275 146 -245 260 -185 284 -163 213 -118 175 -86 213 -55 280Z','#315768');
  path(g,'M-45 280L0 218 32 220 62 272 130 265 171 145 199 125 215 250 268 285 315 215 366 260 420 277V330H-45Z','#315568');
  for(const [a,b,s] of [[-300,280,1.05],[-155,279,.9],[-52,270,.7],[177,279,1.15],[318,275,.7]])crystal(g,a,b,s);
 }else if(index===1){
  
  path(g,'M-415 267L-347 196 -309 216 -270 160 -230 154 -199 217 -155 206 -116 275 -73 277 -37 225 6 246 29 165 64 156 103 212 145 201 181 270 229 221 271 234 302 156 349 175 415 265V320H-415Z','#2d5262');
  // Spring source pockets with water cut into the rock; source and pool
  // are drawn together, with the moving stream painted in the frame layer.
  for(const [a,y,s] of [[-130,153,1],[42,113,1.2],[225,190,.8]]){g.save();g.translate(a,y);g.scale(s,s);path(g,'M-34 -10L-22 -28 18 -30 37 -14 28 15 13 20 -20 16 -33 8Z','#1c3449');path(g,'M-24 -6L-17 -17 18 -19 26 -9 20 10 -18 11Z','#172b3f');stroke(g,'M-30 -12L-20 -23 18 -24 33 -12','#567c86',3);g.restore()}
  for(const [a,s] of [[-300,.65],[155,.7],[325,.75]])crystal(g,a,276,s);
 }else if(index===2){
  
  path(g,'M-415 273L-360 246 -318 254 -287 189 -250 198 -218 258 -166 265 -126 230 -79 244 -16 250 34 214 87 249 129 265 163 226 221 249 273 190 302 224 353 251 415 266V318H-415Z','#344a5e');
  // Vast ancient roots grow through the cavern ceiling and disappear into
  // the distant shore. Curves are layered with highlights, not primitives.
  for(const [a,d] of [[-255,'M-18 -20C-70 67 25 130 -13 215Q-21 253 13 282L43 281Q8 242 29 198C74 117 -24 64 10 -20Z'],[35,'M-12 -20C-38 87 56 108 19 183Q-8 223 -6 282L24 285Q17 233 43 198C89 104 -2 76 20 -20Z'],[260,'M-28 -20C-42 42 9 81 -5 147Q-16 208 25 277L52 277Q3 204 21 151C39 81 -2 42 9 -20Z']]){g.save();g.translate(a,0);path(g,d,'#34484a');stroke(g,'M0 8Q-20 54 4 103T20 190Q9 245 22 273','#75867a54',4);g.restore()}
  for(const [a,s] of [[-340,.78],[-197,.86],[-105,.48],[75,1.0],[174,.61],[298,.84]])mushroom(g,a,278,s,Math.floor(a/50)%2);
  for(const [a,s] of [[-291,.86],[-55,.72],[134,1.0],[347,.78]])crystal(g,a,278,s);
 }else{
  path(g,'M-415 274L-310 249 -266 202 -219 223 -175 271 -124 254 -70 272 -21 252 31 258 87 228 132 239 186 270 233 216 272 245 328 220 415 266V321H-415Z','#355969');
  // Broken ancient colonnade and monumental doorway at the far shore.
  for(const x of [-285,-181,210,318]){path(g,'M'+(x-19)+' 281L'+(x-16)+' 173 '+(x+12)+' 164 '+(x+17)+' 281Z','#526d77');path(g,'M'+(x-23)+' 164L'+(x+19)+' 159 '+(x+23)+' 174 '+(x-21)+' 179Z','#6f8990');stroke(g,'M'+(x-7)+' 182L'+(x-6)+' 270','#9ab1ad44',3)}
  path(g,'M-119 284L-119 193Q-113 120 -42 105Q36 95 90 157L109 284H69V200Q66 149 -8 149Q-73 151 -78 202V284Z','#55717a');
  path(g,'M-78 284V202Q-73 151 -8 149Q66 149 69 200V284Z','#182b3e');stroke(g,'M-111 194Q-102 134 -40 117Q32 101 88 169','#8aa8a7',5);
  stroke(g,'M-42 282V215Q-35 180 -3 177Q30 181 40 215V282','#567d7370',3);
  for(const [a,s] of [[-345,.55],[-140,.55],[118,.6],[350,.9]])crystal(g,a,282,s,1)
 }
 g.restore()
}
function passage(g,left,index){
 const x=left+1120;crystalTheme=index;g.save();g.translate(x,0);
 let grd=g.createLinearGradient(0,75,0,280);grd.addColorStop(0,'#28364f');grd.addColorStop(.72,'#36586a');grd.addColorStop(1,'#253f50');
 path(g,'M-310 282Q-260 267 -228 213L-188 184Q-161 191 -152 249L-116 267Q-70 242 -51 179L-24 142Q-4 149 12 222L35 269Q70 239 97 183L139 155 163 194 178 253 241 273 310 280V322H-310Z',grd);
 // Chiseled faces continue into the rock below the waterline.
 path(g,'M-228 213L-188 184 -174 231 -188 271 -220 264Z','#4b6b7970');
 path(g,'M-51 179L-24 142 -5 224 12 253 -14 265Z','#56768266');
 path(g,'M97 183L139 155 135 233 163 263 115 267Z','#476d7f92');
 stroke(g,'M-233 226Q-198 215 -171 230M-65 209Q-31 195 -3 214M92 221L140 206 161 234','#8ca8ad34',2);
 if(index===0){
  for(const [a,b,s] of [[-235,279,.65],[-125,273,.85],[-38,264,1.55],[45,280,.95],[145,273,1.1],[246,280,.65]])crystal(g,a,b,s);
 }else if(index===1){
  for(const [a,b,s] of [[-210,277,.6],[-72,266,.8],[48,276,1.25],[209,278,.8]])crystal(g,a,b,s);
  // Hollow wind-carved arcade with a shallow pool beneath it.
  path(g,'M-155 276L-147 217Q-126 119 -28 119Q73 123 108 220L119 279H85L75 228Q54 151 -28 153Q-108 151 -118 230L-119 276Z','#314f61');
  stroke(g,'M-144 214Q-122 130 -28 130Q58 133 91 219','#7399a04c',3)
 }else if(index===2){
  
  for(const [a,dir] of [[-190,1],[45,-1],[240,1]]){g.save();g.translate(a,0);g.scale(dir,1);path(g,'M-23 -10Q-57 91 9 159Q40 191 17 278L52 280Q83 188 37 139Q-19 69 8 -10Z','#374e52');stroke(g,'M-8 9Q-33 75 23 150T35 275','#8a9f8b50',4);g.restore()}
  for(const [a,s] of [[-255,.6],[-134,1.0],[-50,.75],[75,.83],[174,1.05],[260,.52]])mushroom(g,a,278,s,a>0);
  for(const [a,s] of [[-207,.85],[14,1.2],[233,.75]])crystal(g,a,278,s);
 }else{
  path(g,'M-145 276L-142 139 -106 117 -77 139 -77 276Z','#435e6d');path(g,'M77 276V135L110 117 146 140 149 276Z','#435e6d');path(g,'M-165 139L-139 112 -107 95 -78 114 -66 139Z','#6a8890');path(g,'M66 139L81 115 111 95 143 113 166 139Z','#6a8890');stroke(g,'M-108 151v119M113 151v119','#a6c6bd44',3);
  for(const [a,s] of [[-240,.7],[-52,.92],[27,.7],[225,1.05]])crystal(g,a,278,s,1)
 }
 g.restore()
}
function island(g,x,i,last){
 crystalTheme=Math.min(i,3);g.save();g.translate(x,0);
 const colors=[['#243849','#172638'],['#343549','#24253b'],['#413b35','#292a2e'],['#303f3f','#1e3035'],['#314944','#1b3436']],c=colors[i%colors.length];
 let top='M-91 475L-68 459 -35 465 -17 457 12 461 32 456 65 465 90 483 62 506 31 512 -5 510 -42 505 -70 496Z';
 let body='M-91 475L-70 496 -42 505 -5 510 31 512 62 506 90 483 63 559 44 589 15 631 -25 621 -52 582 -76 535Z';
 const grad=g.createLinearGradient(0,480,0,640);grad.addColorStop(0,c[1]);grad.addColorStop(1,'#1d344a10');path(g,body,grad);path(g,top,c[0]);
 stroke(g,'M-81 478L-67 468 -36 474 -18 467 12 470 33 465 63 472','#91aaa934',2.3);
 stroke(g,'M-70 522L-46 533 -7 529 38 542 64 520M-48 568L-22 560 14 581 35 574','#9fb9ba16',2.6);
 if(i===0){crystal(g,-52,466,.62);crystal(g,-33,465,.40)}
 else if(i===1){crystal(g,-47,466,.52);crystal(g,53,472,.66)}
 else if(i===2){mushroom(g,-41,463,.72,1);mushroom(g,54,470,.43,0);crystal(g,32,466,.45)}
 else if(i===3){path(g,'M-54 469L-55 429 -36 420 -22 429 -22 468Z','#6a8285');path(g,'M-60 429L-20 427 -16 439 -59 441Z','#8da29a');crystal(g,50,470,.55,1)}
 else{crystal(g,-48,466,.65,1);crystal(g,48,468,.8);path(g,'M39 461L42 431 50 423 57 433 57 463Z','#658e87');}
 g.restore()
}
export function paintLakeJourney(g,w,h,origin,count=4,bankCount=count){
 const maxX=STRIDE*count+1000;
 g.save();g.scale(w/1000,h/700);g.translate(-origin,0);collector=[];inverseWorld=g.getTransform().inverse();
 const sky=g.createLinearGradient(0,0,0,700);sky.addColorStop(0,'#070d1b');sky.addColorStop(.25,'#101827');sky.addColorStop(.43,'#182b3e');sky.addColorStop(1,'#101c2e');g.fillStyle=sky;g.fillRect(origin,0,1000,700);
 // Broad continuous distant silhouette behind all four hand-designed rooms.
 let d='M0 280';for(let x=0,i=0;x<maxX+130;x+=110,i++)d+='L'+x+' '+(210+Math.sin(i*2.7)*47+Math.sin(i*.81)*25);d+='L'+maxX+' 350H0Z';path(g,d,'#243f52');
 for(let i=0;i<count;i++)if(i*STRIDE+STRIDE>origin-300&&i*STRIDE<origin+1300){pillars(g,i*STRIDE,i%LAKE_CHAMBERS.length);passage(g,i*STRIDE,i%LAKE_CHAMBERS.length)}
 roof(g,maxX+100);
 if(VOWEL==='o'){for(let i=Math.floor(origin/300);i<Math.ceil((origin+1000)/300)+1;i++)heatFissure(g,i*300+75,130+(i%3)*35,.9)}
 // No unmotivated daylight: the cave remains in shadow between luminous crystals.
 g.fillStyle=VOWEL==='o'?'#14090dc3':'#070b17a6';g.fillRect(origin,0,1000,700);
 const water=g.createLinearGradient(0,260,0,700);[0,.16,.53,.83,1].forEach((v,i)=>water.addColorStop(v,REALM.water[i]));
 // Unbroken lake surface runs the length of the map.
 path(g,'M0 279Q125 264 250 278'+Array.from({length:Math.ceil(maxX/250)},()=> 't250 0').join('')+'V700H0Z',water);
 for(let j=0;j<Math.ceil(maxX/38);j++){const x=j*38,y=306+(j*71)%380;if(x<origin-40||x>origin+1040)continue;const len=12+(j%5)*8;stroke(g,'M'+(x-len)+' '+y+'q'+len+' -2 '+2*len+' 0','#8bc6c50d',.8)}
 // Each bank is one physical island. End of chamber i equals start of i+1.
 for(let i=0;i<=bankCount;i++){const x=85+i*STRIDE;if(x>origin-240&&x<origin+1240)island(g,x,i,i===bankCount)}
 if(VOWEL==='u')for(let i=Math.floor(origin/220);i<=Math.ceil((origin+1000)/220);i++)crystal(g,i*220,274+(i%3)*5,1.0+(i%3)*.25,i%2,1);
 const lights=collector;collector=null;inverseWorld=null;
 for(const q of lights)if(q.x>origin-270&&q.x<origin+1270)castCrystal(g,q);
 for(const q of lights)if(q.x>origin-90&&q.x<origin+1090)crystal(g,q.x,q.y,q.s,q.alt,q.theme,false);
 g.restore();return lights
}
// A shared world-space light field for floating timber, the character and
// moving water effects. Each source is the actual painted crystal cluster.
export function lakeLight(lights,x,y,t=0){
 let red=0,green=0,blue=0,total=0;
 for(const q of lights){
  const dx=(x-q.x)/(325+q.s*95),dy=(y-(q.y-15*q.s))/(220+q.s*70);
  const d=dx*dx+dy*dy;if(d>3.0)continue;
  const w=Math.exp(-d*1.6)*q.s*(.92+.08*Math.sin(t/1050+q.x*.013));
  const rgb=q.rgb;red+=rgb[0]*w;green+=rgb[1]*w;blue+=rgb[2]*w;total+=w;
 }
 const a=Math.min(1,total*.77),n=Math.max(.001,total);
 return [.54+a*(.18+.72*red/n),.57+a*(.18+.72*green/n),.65+a*(.16+.68*blue/n)];
}
export function collectLakeLights(...tiles){
 const unique=new Map();for(const q of tiles.flat())if(q)unique.set(q.x.toFixed(2)+':'+q.y.toFixed(2)+':'+q.col,{...q,rgb:[1,3,5].map(i=>parseInt(q.col.slice(i,i+2),16)/255)});
 return [...unique.values()];
}
// Live waterfalls, drifting cave-lantern spores and the exit's reflected
// pulse use the same world coordinates as their cached set pieces.
export function drawJourneyLife(g,w,h,origin,t,count=4,bankCount=count,lights=[]){
 g.save();g.scale(w/1000,h/700);g.translate(-origin,0);
 const springs=[[-130,153,1],[42,113,1.2],[225,190,.8]];
 if(origin<STRIDE+1080&&origin+1000>STRIDE){
  for(const [a,y,s] of springs){const x=STRIDE+415+a;if(x<origin-65||x>origin+1065)continue;
   const bw=20*s,water=g.createLinearGradient(x,y,x,281);water.addColorStop(0,'#c7a3eb86');water.addColorStop(.45,'#8f77c560');water.addColorStop(1,'#cab1eea1');
   path(g,'M'+(x-bw/2)+' '+(y+5)+'Q'+(x-bw*.34)+' '+((y+281)/2)+' '+(x-bw*.67)+' 279Q'+x+' 292 '+(x+bw*.67)+' 279Q'+(x+bw*.26)+' '+((y+281)/2)+' '+(x+bw/2)+' '+(y+5)+'Z',water);
   for(let j=0;j<6;j++){const yy=y+8+((t*.10+j*24)%(281-y-8));stroke(g,'M'+(x+(j%3-1)*bw*.22)+' '+yy+'v'+(8+j%3*3),'#e2c8fc7c',1.2)}
   for(let j=0;j<3;j++){const u=(t/1000+j*.33)%1;g.save();g.globalAlpha=(1-u)*.45;g.strokeStyle='#d3b9fa';g.lineWidth=1;g.beginPath();g.ellipse(x,282,8+u*30*s,2+u*6*s,0,0,TAU);g.stroke();g.restore()}
  }
 }
 // Each animated lighting effect is anchored to an actual crystal cluster.
 const anchors=[
  [[115,280],[260,279],[592,279],[1082,264]],
  [[115,276],[570,276],[740,276],[1168,276]],
  [[124,278],[360,278],[549,278],[1134,278]],
  [[70,282],[275,282],[533,282],[1068,278]]
 ];
 for(let i=0;i<count;i++){const mineral=MINERALS[i%4];for(let j=0;j<anchors[i%4].length;j++){const [ax,ay]=anchors[i%4][j],x=i*STRIDE+ax;if(x<origin-160||x>origin+1160)continue;
  const col=j%2?mineral.other:mineral.light,pulse=.035+.025*Math.sin(t/850+j*1.7+i);
  g.save();g.globalCompositeOperation='screen';glow(g,x,ay-22,72,shade(col,pulse));for(let k=0;k<5;k++){const yy=ay+15+k*15,phase=t/700+k*.9+j;const width=8+k*5+Math.sin(phase)*4;stroke(g,'M'+(x-width+Math.sin(phase)*7)+' '+yy+'q'+width+' -2 '+2*width+' 0',shade(col,.10+.07*Math.sin(phase)),1.3)}g.restore()
 }}
 // A hot cave is intentionally lifeless; steam is environmental, not wildlife.
 if(VOWEL==='o')for(let i=Math.max(0,Math.floor((origin-100)/340));i<=Math.ceil((origin+1100)/340);i++)steam(g,i*340+170,298,t,1.25,i);
 if(REALM.animals){
  const hueAt=(x,y)=>{const c=lakeLight(lights,x,y,t),raw=[1,3,5].map((p,i)=>Math.min(255,Math.round(parseInt(REALM.light.slice(p,p+2),16)*(.64+.36*c[i]))));return '#'+raw.map(n=>n.toString(16).padStart(2,'0')).join('')};
  // A handful of moths and bats glide in the high space, never at choice height.
  for(let i=Math.max(0,Math.floor((origin-180)/520));i<=Math.ceil((origin+1180)/520);i++){
   const x=i*520+180+(i%3)*34,y=145+(i*37)%70;
   caveFlight(g,x,y,t,i+2,hueAt(x,y),i%3===1?'bat':'moth',.68+(i%3)*.09,105);
   if(VOWEL==='u'&&i%2===0)caveFlight(g,x+185,y-54,t,i+25,hueAt(x+185,y),'moth',.56,60);
  }
  // Fish live beneath the water surface, at varying depths; they are drawn
  // before all moving planks, so their soft silhouettes cannot obscure words.
  for(let i=Math.max(0,Math.floor((origin-200)/690));i<=Math.ceil((origin+1180)/690);i++){
   const x=i*690+280,y=351+(i%3)*22,seed=i+11;
   caveSwimmer(g,x,y,t,seed,hueAt(x,y),.68,0);
   if(VOWEL==='u')caveSwimmer(g,x,y+10,t,seed,hueAt(x,y),.51,1);
  }
  // Salamanders patrol actual islands, not empty air or open water.
  for(let i=Math.max(0,Math.floor((origin-150)/STRIDE));i<=Math.min(bankCount,Math.ceil((origin+1100)/STRIDE));i++){
   if(VOWEL==='i'&&i%2===1)continue;const x=85+i*STRIDE;
   if(x<origin-100||x>origin+1100)continue;
   caveCrawler(g,x+7,465,t,i+3,hueAt(x,465),{scale:.56});
  }
 }
 g.restore()
}

