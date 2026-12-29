import {VOWEL,REALM} from './magic-e-realms.js?v=2';
import {caveFlight,caveCrawler,heatFissure,steam} from './cave-life.js?v=2';
import {BLEND_STEPS} from './magic-e-blend.js?v=2';
// Hand-drawn vector environment and props. All geometry is in a 1000×700
// logical viewport; hit targets and the Bunny Fox sprite stay screen-sized.
const TAU=2*Math.PI;
let propMetric={x:1,y:1},choiceMagnify=1;
// Logical positions are responsive, but individual prop geometry and text
// retain a single physical scale on portrait and landscape screens.
export function setPropMetric(x,y,unit=1){propMetric={x,y};choiceMagnify=Math.max(1,.65/unit)}
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
// Continuous mineral surfaces: quartz grows out of fissures in bedrock.
function mineral(g,x,y,s,col,marked='',lit=true){
 g.save();g.translate(x,y);g.scale(s*propMetric.x,s*propMetric.y);
 const t=marked?-94:-76,w=marked?76:29;
 if(lit)glow(g,0,t*.45,marked?110:78,col+'42');
 // The small veins join the major crystal where it emerges from the rock.
 path(g,'M-49 6L-48 -15 -34 -34 -16 -17 -10 5Z',col+'98');
 path(g,'M23 5L28 -23 44 -39 54 -21 47 7Z',col+'b0');
 const d='M'+(-w)+' 5L'+(-w*.92)+' '+(t*.61)+' 0 '+t+' '+(w*.89)+' '+(t*.62)+' '+w+' 5 '+(w*.42)+' 11 '+(-w*.64)+' 11Z';
 const fill=g.createLinearGradient(-w,t,w,8);fill.addColorStop(0,'#e2fff1');fill.addColorStop(.30,col);fill.addColorStop(1,'#435a83');path(g,d,fill);
 path(g,'M'+(-w)+' 5L'+(-w*.92)+' '+(t*.61)+' 0 '+t+' '+(-w*.66)+' '+(t*.46)+' '+(-w*.62)+' 7Z',col+'d0');
 path(g,'M0 '+t+'L'+(w*.89)+' '+(t*.62)+' '+w+' 5 '+(w*.42)+' 11 '+(w*.64)+' '+(t*.40)+'Z','#526e98aa');
 path(g,'M0 '+t+'L'+(-w*.27)+' '+(t*.69)+' '+(w*.60)+' '+(t*.44)+' '+(w*.89)+' '+(t*.62)+'Z','#effffb75');
 stroke(g,'M'+(-w*.86)+' '+(t*.58)+'L0 '+(t+3)+' '+(w*.80)+' '+(t*.61),'#edfffbb0',1.7);
 if(marked){g.font='600 '+(marked.length>1?33:40)+'px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  // Incised dark crystal lettering with a thin illuminated lower bevel.
  g.fillStyle='#effff7b5';g.fillText(marked,1,-39+2);g.fillStyle='#193c50';g.fillText(marked,0,-39);
 }
 // Crystal base is embedded in the surrounding mineral bed, never on a black disk.
 path(g,'M-58 8L-45 1 -33 7 -17 3 -6 10 13 4 33 8 45 1 61 9 33 16 -33 16Z','#355565');
 stroke(g,'M-42 6L-22 11 2 9 24 12 45 6',col+'88',2);
 g.restore()
}
export function crystal(g,x,y,s=1,col='#7bcde6',lit=false){mineral(g,x,y,s,col,'',lit)}
function fern(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);stroke(g,'M0 0Q-7 -19 0 -46M0 0Q14 -18 24 -34M0 0Q-16 -14 -29 -24',col,2);for(let k=0;k<5;k++){const yy=-9-k*7;path(g,'M0 '+yy+'q-14 -3 -15 -12q14 2 15 12q11 -14 15 -11q-1 11 -15 11Z',col)}g.restore()}
function tree(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);path(g,'M-17 4Q-4 -14 -9 -53L1 -64 7 -55Q4 -21 16 4L4 0Z','#465558');path(g,'M-53 -60Q-63 -89 -34 -106Q-11 -124 9 -110Q36 -131 53 -96Q72 -67 42 -49Q14 -36 -4 -52Q-39 -38 -53 -60Z','#3c7275');path(g,'M-53 -79Q-27 -117 8 -110Q36 -124 48 -97Q22 -104 3 -79T-53 -79Z','#729f91');g.restore()}
export const DESCENT_PATH=[
 [[296,537],[689,586]],
 [[178,707],[561,765]],
 [[185,902],[463,952],[778,872]],
 [[264,1108],[554,1053],[824,1149]],
 [[160,1253],[484,1307],[748,1234]],
 [[254,1462],[588,1410],[851,1507]],
 [[167,1632],[434,1693],[752,1588]],
 [[256,1832],[540,1785],[827,1860]]
];
// Each new choice is further to the right; the three candidate stones
// sit at different elevations in the same continuous passage.
export const ASCENT_PATH=Array.from({length:6*BLEND_STEPS},(_,i)=>{
 const x=560+425*i,shift=[0,24,-18,32,-28,12][i%6];
 return [[x-72,320+shift*.28],[x+42,449+shift*.2],[x-15,579+shift*.28]];
});
export const ROUTE_START={1:{x:485,y:375},2:{x:165,y:479}};
export const DESCENT_EXIT={x:885,y:1965};
export const LAKE_SHORE={x:ASCENT_PATH.at(-1)[0][0]+72+390,y:479};
export const routeCamera=(stage,y)=>stage===1?Math.max(0,y-335):0;
export const passageCamera=x=>Math.max(0,x-268);
// The shaft, passage, lake and river are geographic zones of one cave.
export const PASSAGE_OFFSET={x:DESCENT_EXIT.x-ROUTE_START[2].x,y:DESCENT_EXIT.y-ROUTE_START[2].y};
export const LAKE_OFFSET={x:PASSAGE_OFFSET.x+LAKE_SHORE.x-85,y:PASSAGE_OFFSET.y};
const rockColors=VOWEL==='o'?['#48363e','#4c363d','#493e45','#49303a','#544447']:VOWEL==='i'?['#3a465f','#50456b','#3b4c63','#4b4669','#3d5664']:VOWEL==='u'?['#294c74','#34486c','#2a546f','#445175','#315b71']:['#344e63','#464a64','#315566','#4a506c','#36565c'];
const minerals=VOWEL==='o'?['#c88470','#df7d79','#bf9a86','#ed9e72','#b9938a']:VOWEL==='i'?['#ab8fed','#a3d5e5','#bfc4ff','#81dfaa','#b196d7']:VOWEL==='u'?['#89ddf9','#90a5ff','#80b5fb','#8dd0ff','#99ecf3']:['#90dbd9','#b6a5e6','#9baede','#e6c68e','#8cd8bf'];
const hash=(i)=>{let n=Math.sin(i*128.1+31.7)*43758.5453;return n-Math.floor(n)};
function bedrock(g,d,top,base,hi){
 const q=g.createLinearGradient(0,top-30,0,top+210);q.addColorStop(0,hi);q.addColorStop(.18,base);q.addColorStop(1,'#1b3044');path(g,d,q)
}
function strata(g,x,y,dir=1,w=180,col='#81a7b54a'){
 g.save();g.translate(x,y);g.scale(dir,1);stroke(g,'M0 0Q'+(w*.23)+' -13 '+(w*.46)+' 3T'+w+' 18M-17 15Q'+(w*.32)+' 4 '+(w*.59)+' 24L'+(w*.88)+' 30',col,2);g.restore()
}
// A shelf is an outgrowth of a deeper rock mass. Its flank tapers into
// that mass, so even a central ledge is not a pasted-on polygon.
function rootedShelf(g,x,y,i,j,anchor,chosen=false,short=false){
 const w=(72+hash(i*7+j)*21)*Math.max(.83,propMetric.x),a=anchor-x,dir=Math.sign(a)||1,base=rockColors[(i+j+50)%5];
 const dx=Math.abs(a)<w*.7?dir*w*.75:a;
 g.save();g.translate(x,y);
 let d='M'+(-w)+' -3Q'+(-w*.67)+' -17 '+(-w*.29)+' -12L'+(w*.08)+' -17Q'+(w*.59)+' -15 '+w+' -3L'+(w*.78)+' 19 '+(w*.44)+' 38Q'+(dx*.62)+' 69 '+(dx+w*.48*dir)+' '+(short?126:210)+'L'+(dx-w*.62*dir)+' '+(short?180:255)+'Q'+(dx*.30)+' 112 '+(-w*.48)+' 46L'+(-w*.79)+' 23Z';
 bedrock(g,d,0,base,'#7897a0');
 path(g,'M'+(-w)+' -3Q'+(-w*.67)+' -17 '+(-w*.29)+' -12L'+(w*.08)+' -17Q'+(w*.59)+' -15 '+w+' -3L'+(w*.58)+' 8 '+(-w*.57)+' 10Z',chosen?'#8cbcb2':'#6e929c');
 path(g,'M'+(-w*.57)+' 10L'+(-w*.48)+' 46Q'+(dx*.30)+' 112 '+(dx-w*.62*dir)+' '+(short?180:255)+'L'+(dx-w*.25*dir)+' '+(short?136:210)+'L'+(-w*.12)+' 42L'+(-w*.03)+' 10Z','#1a334951');
 stroke(g,'M'+(-w*.76)+' -3Q'+(-w*.18)+' -12 '+(w*.17)+' -9L'+(w*.71)+' -2','#d5e7d971',2.1);
 strata(g,-w*.55,24,1,w*1.06,'#a2bcba43');strata(g,-w*.31,50,dir,Math.min(105,Math.abs(dx)*.7),'#9bc9c433');
 // Crystal seams run through the shelf itself.
 if(i%3===0){stroke(g,'M'+(-w*.45)+' 22L'+(-w*.16)+' 30 '+(-w*.09)+' 45 '+(w*.23)+' 60',minerals[(i+j+50)%5]+'68',2.7)}
 g.restore()
}
function backdrop(g,y,depth){
 let q=g.createLinearGradient(0,0,0,depth);q.addColorStop(0,'#b7d6bb');q.addColorStop(.17,'#476d78');q.addColorStop(.40,'#1f374c');q.addColorStop(.72,'#252b42');q.addColorStop(1,'#142d40');g.fillStyle=q;g.fillRect(0,y,1000,700)
}
// The descent is carved from a continuous central spine and two rock walls.
export function drawRoute(g,camera,t,stage,selected=null,hidden=null){
 g.save();g.translate(0,-camera);backdrop(g,camera,2300);
 if(camera<630&&REALM.entry==='surface'){
  path(g,'M0 245Q92 120 184 157L277 76 358 176 437 125 520 223 630 145 724 83 846 190 1000 110V1000H0Z','#87aba4');
  path(g,'M0 307Q127 219 259 266L378 211 522 280 665 220 817 267 1000 205V1000H0Z','#537c88');
  path(g,'M0 347Q159 291 299 339L428 309 572 348Q764 277 1000 320V1000H0Z','#729b89');
  for(const [x,y,s] of [[33,350,.88],[144,331,1.10],[265,351,.56],[788,337,1.0],[937,326,.84]])tree(g,x,y,s);
  for(const [x,y] of [[70,352],[212,349],[309,352],[702,343],[889,338]])fern(g,x,y,.64,'#b1cda0');const fade=g.createLinearGradient(0,373,0,1000);fade.addColorStop(0,'#21394a00');fade.addColorStop(.42,'#21394afa');fade.addColorStop(1,'#23384b');g.fillStyle=fade;g.fillRect(0,373,1000,627)
 }
 if(REALM.entry==='cave'&&camera<410){
  path(g,'M0 0H1000V350L865 290 796 157 724 220 655 132 566 250 479 184 392 277 256 188 146 307 0 365Z','#263848');
  path(g,'M0 0H1000V126L880 163 790 94 677 138 560 97 406 160 300 78 166 126 0 103Z','#172338');
  for(let j=0;j<7;j++)mineral(g,78+j*143,260+Math.sin(j*2)*55,.6,REALM.light,'',true);
 }
 for(let j=0;j<11;j++){const y=415+j*179;if(y<camera-310||y>camera+900)continue;
  const l=120+hash(j+17)*145,r=1000-115-hash(j+52)*135,mid=478+Math.sin(j*.83)*72;
  path(g,'M0 '+(y-95)+'Q'+(l*.7)+' '+(y-120)+' '+l+' '+(y-12)+'Q'+(l+29)+' '+(y+45)+' '+(l*.73)+' '+(y+104)+'L0 '+(y+176)+'Z','#50687948');
  path(g,'M1000 '+(y-72)+'Q'+(r+68)+' '+(y-118)+' '+r+' '+(y-10)+'Q'+(r-28)+' '+(y+66)+' '+(r+50)+' '+(y+142)+'L1000 '+(y+205)+'Z','#6f718640');
  path(g,'M'+(mid-90)+' '+(y-95)+'Q'+(mid-33)+' '+(y-140)+' '+(mid+42)+' '+(y-74)+'L'+(mid+99)+' '+(y+123)+' '+(mid-79)+' '+(y+193)+'Z','#142a4080');
 }
 // Cut, irregular wall profiles flow into the fissure. A deliberate opening
 // in the lower right leads physically to the passage.
 path(g,'M0 365Q170 323 338 354L397 390Q352 455 270 478L246 565 174 631 218 726 135 855 180 963 102 1115 216 1282 145 1404 250 1580 159 1730 232 1866 119 2043 214 2200 0 2320Z','#293e50');
 path(g,'M1000 329Q848 311 688 351L602 394Q646 470 733 514L769 614 894 735 795 839 863 958 752 1119 865 1261 798 1414 916 1550 845 1710 963 1803 1000 1820Z','#293e50');
 path(g,'M0 376Q175 342 335 369L378 390Q293 432 244 484L219 550 154 621 193 713 108 852 158 970 80 1112 175 1286 122 1418 210 1581 136 1733 191 1868 96 2059 170 2200 0 2280Z','#3c586777');
 path(g,'M1000 340Q838 327 689 365L628 394 725 473 785 596 925 735 821 842 899 967 786 1117 911 1278 837 1415 946 1550 881 1712 1000 1812Z','#4a5d7270');
 const spine='M459 373Q503 408 544 472L520 623 569 782 527 946 585 1102 528 1290 581 1460 527 1642 580 1805 526 1973 597 2160 665 2400H328L420 2160 396 1975 446 1802 402 1640 452 1455 403 1283 453 1095 413 946 451 783 399 624 450 475Z';
 bedrock(g,spine,400,'#354a5d','#668a8c');path(g,'M459 373L502 490 477 632 522 790 481 945 543 1102 487 1290 533 1460 482 1645 535 1810 482 1975 542 2160 580 2400H421L420 2160 396 1975 446 1802 402 1640 452 1455 403 1283 453 1095 413 946 451 783 399 624 450 475Z','#557a8944');
 for(let j=0;j<12;j++){let y=430+j*147;if(y<camera-190||y>camera+810)continue;const x=138+(j%3)*14,l=865-(j%4)*10,c=minerals[j%5];strata(g,20,y,1,198,c+'42');strata(g,980,y+47,-1,174,c+'36');strata(g,453,y+24,1,90,c+'28');
  // Clusters nest into natural wall cavities, not individual black discs.
  if(j%2===0&&(VOWEL!=='o'||j%4===0)){path(g,'M70 '+(y+14)+'Q149 '+(y-6)+' 207 '+(y+8)+'L178 '+(y+39)+' 95 '+(y+66)+' 0 '+(y+61)+'Z','#405a6a');mineral(g,x,y+12,.50+(j%3)*.11,c,'',true)}
  if(j%3!==1&&(VOWEL!=='o'||j%5===0)){path(g,'M1000 '+(y+65)+'Q917 '+(y+38)+' 808 '+(y+64)+'L854 '+(y+99)+' 1000 '+(y+122)+'Z','#45566b');mineral(g,l,y+67,.49,c,'',true)}
  if(j%3===1){for(let k=0;k<3;k++){const yy=y+((t*.085+k*37)%122);stroke(g,'M'+(x+j%4*4)+' '+yy+'v12','#a3e6e86c',1.2)}}
 }
 // These accents are independent of wildlife. Keep the hot cave empty.
 for(let j=0;j<12;j++){
  const y=485+j*143;if(y<camera-120||y>camera+800)continue;
  if(VOWEL==='o'){heatFissure(g,85,y,.75);steam(g,934,y,t,.7,j)}
  if(VOWEL==='u')mineral(g,508+Math.sin(j*2)*54,y,.48,REALM.light,'',true);
  if(!REALM.animals)continue;
  // Rock-crawlers cling to the solid walls; flying species occupy the fissure.
  if(j%3===0)caveCrawler(g,j%2?951:58,y,t,j+6,REALM.light,{wall:true,scale:.62});
  else if(j%3===1)caveFlight(g,145+(j%2)*650,y-46,t,j+8,REALM.light,j%2?'moth':'bat',.62,53);
  if(VOWEL==='u'&&j%3===2)caveCrawler(g,948,y-29,t,j+15,REALM.light,{wall:true,scale:.58});
 }
 DESCENT_PATH.forEach((row,i)=>row.forEach(([x,y],j)=>{if(y<camera-150||y>camera+840)return;let anchor=x<390?Math.max(25,x-230):x>630?Math.min(1000,x+250):500+Math.sin(i)*45;rootedShelf(g,x,y,i,j,anchor,selected?.x===x&&Math.abs(selected.y-y)<4)}));
 rootedShelf(g,ROUTE_START[1].x,ROUTE_START[1].y,0,2,500,true);
 // Exit shelf continues into the eastward mineral corridor.
 path(g,'M745 1957Q788 1938 847 1949L898 1943 958 1952 1000 1945V2180L920 2129 852 2072 795 2038Z','#3b5968');
 rootedShelf(g,DESCENT_EXIT.x,DESCENT_EXIT.y,6,1,1000,true);
 g.restore()
}
// The passage continues from the shaft into a low vaulted gorge; the
// walkway stones are cut into tall, irregular ribs that grow out of the floor.
export function drawPassage(g,camera,t,selected=null,hidden=null){
 g.save();g.translate(-camera,0);
 const bg=g.createLinearGradient(0,0,0,700);bg.addColorStop(0,'#15273a');bg.addColorStop(.48,'#2c455b');bg.addColorStop(1,'#142e3d');g.fillStyle=bg;g.fillRect(camera,0,1000,700);
 const start=Math.max(0,Math.floor(camera/400)-1),end=Math.ceil((camera+1000)/400)+1;
 // One continuous ceiling silhouette across adjacent visible sections. Each
 // shared edge has the same height and tangent, even as culling moves.
 const roofY=i=>130+(hash(i+11)+hash(i+12))*32.5;
 let roof='M'+(start*400)+' 0 L'+(start*400)+' '+roofY(start);
 for(let i=start;i<=end;i++){const x=i*400,r=hash(i+12)*65;
  roof+=' C'+(x+24)+' '+roofY(i)+' '+(x+42)+' '+(176+r)+' '+(x+60)+' '+(176+r)
    +' L'+(x+113)+' '+(138+r)+' Q'+(x+162)+' '+(94+r)+' '+(x+213)+' '+(161+r)
    +' L'+(x+251)+' '+(244+r)+' '+(x+283)+' '+(198+r)
    +' C'+(x+320)+' '+(118+r)+' '+(x+372)+' '+roofY(i+1)+' '+(x+400)+' '+roofY(i+1);
 }
 roof+=' L'+((end+1)*400)+' 0Z';path(g,roof,'#34495d');
 for(let i=start;i<=end;i++){const x=i*400,m=minerals[Math.floor(i/3)%5],r=hash(i+12)*65;
  path(g,'M'+(x+24)+' 0H'+(x+144)+'L'+(x+116)+' 118 '+(x+80)+' 179Z','#637f8d30');
  path(g,'M'+(x+246)+' '+(241+r)+'L'+(x+282)+' '+(198+r)+' '+(x+327)+' 0 '+(x+304)+' 120Z','#75949d37');
  path(g,'M'+(x+52)+' 657Q'+(x+70)+' 478 '+(x+106)+' 333L'+(x+151)+' 260Q'+(x+177)+' 401 '+(x+206)+' 657Z','#182e425a');
  path(g,'M'+(x+220)+' 668L'+(x+247)+' 397 '+(x+303)+' 286Q'+(x+334)+' 369 '+(x+369)+' 660Z','#6b83942c');
  path(g,'M'+x+' 631Q'+(x+70)+' 594 '+(x+141)+' 631T'+(x+285)+' 622L'+(x+400)+' 631V700H'+x+'Z','#314f60');
  path(g,'M'+x+' 654Q'+(x+70)+' 617 '+(x+141)+' 654T'+(x+285)+' 645L'+(x+400)+' 654V700H'+x+'Z','#486879');
  strata(g,x+1,646,1,210,'#b1d4cf40');
  if(VOWEL!=='o'||i%3===0)mineral(g,x+77,621,.64,VOWEL==='a'?m:REALM.light,'',true);if(VOWEL==='u'||(VOWEL==='a'||VOWEL==='i')&&i%2)mineral(g,x+338,641,.62,VOWEL==='a'?m:REALM.light,'',true);
  if(REALM.animals&&i%2===0)caveFlight(g,x+217,245,t,i+17,REALM.light,i%4?'moth':'bat',.72,86);
  if(REALM.animals&&i%3===1)caveCrawler(g,x+123,633,t,i+4,REALM.light,{scale:.62});
  if(VOWEL==='u'&&i%3===2)caveFlight(g,x+260,155,t,i+39,REALM.light,'moth',.55,65);
  if(VOWEL==='o'){heatFissure(g,x+275,160,.85);steam(g,x+145,630,t,1.2,i)}
 }
 for(let i=0;i<ASCENT_PATH.length;i++){const points=ASCENT_PATH[i];if(points[0][0]<camera-250||points[0][0]>camera+1250)continue;
  for(let j=0;j<points.length;j++){const [x,y]=points[j],w=(63+hash(i*7+j)*16)*Math.max(.85,propMetric.x*choiceMagnify),foot=x+(j-1)*43;
   // Broad floor-rooted shapes and stratified edges share the stone color.
   const d='M'+(x-w)+' '+(y-3)+'Q'+(x-w*.83)+' '+(y-34)+' '+(x-w*.35)+' '+(y-40)+'L'+(x+w*.24)+' '+(y-41)+' '+(x+w)+' '+(y-5)+'Q'+(x+w*.70)+' '+(y+60)+' '+(foot+w*1.1)+' 700L'+(foot-w*1.9)+' 700Q'+(x-w*.87)+' '+(y+60)+' '+(x-w)+' '+(y-3)+'Z';
   bedrock(g,d,y,rockColors[(i+j)%5],'#829fa5');path(g,'M'+(x-w)+' '+(y-3)+'Q'+(x-w*.87)+' '+(y+60)+' '+(foot-w*1.9)+' 700L'+(foot-w*.5)+' 700 '+(x-w*.25)+' '+(y+30)+'Z','#192f475c');
   strata(g,x-w*.69,y+19,1,w*1.3);strata(g,foot-w*.9,620,1,w*1.65);
   if(!hidden||hidden.x!==x||hidden.y!==y){if(selected?.x===x&&Math.abs(selected.y-y)<4)stroke(g,'M'+(x-w*.56)+' '+y+'L'+(x+w*.56)+' '+y,'#d0efe0bf',3)}
  }
 }
 if(camera<570){path(g,'M0 466L85 455 168 468 242 461 300 481 263 550 201 589 168 700H0Z','#3c596a');rootedShelf(g,ROUTE_START[2].x,ROUTE_START[2].y,4,1,0,true)}
 const endX=LAKE_SHORE.x;if(camera+1150>endX-210){
  const x=endX;glow(g,x+60,345,260,'#8eddd652');path(g,'M'+(x-190)+' 484Q'+(x+30)+' 444 '+(x+310)+' 479V700H'+(x-190)+'Z','#24495e');
  path(g,'M'+(x-220)+' 478L'+(x-123)+' 462 '+(x-51)+' 469 '+(x+54)+' 463 '+(x+104)+' 484  '+(x+37)+' 540 '+(x-110)+' 585 '+(x-220)+' 660Z','#3b5969');
  stroke(g,'M'+(x-205)+' 478L'+(x-123)+' 465 '+(x-51)+' 473 '+(x+54)+' 467','#adcfc0a0',2.2)
 }
 g.restore()
}
export function drawDescentChoice(g,x,y,label,scale,col,lit=false,alpha=1){g.save();g.globalAlpha=alpha;mineral(g,x,y,scale*choiceMagnify,col,label,lit);g.restore()}
export function drawAscentChoice(g,x,y,value,selected=false){
 g.save();g.translate(x,y);g.scale(propMetric.x*choiceMagnify,propMetric.y*choiceMagnify);
 // Mineral inscription carved into a continuous broad stone face.
 glow(g,0,-24,104,selected?'#e7d99c60':'#89d5d92b');
 const top=g.createLinearGradient(-55,-55,68,12);top.addColorStop(0,'#d5e5d4');top.addColorStop(.52,'#abc9c3');top.addColorStop(1,'#759ba9');
 path(g,'M-79 4Q-76 -28 -60 -43L-29 -57 22 -59 57 -47Q74 -30 79 2L62 13 -52 14Z','#587983');
 path(g,'M-79 4Q-76 -28 -60 -43L-29 -57 22 -59 57 -47Q74 -30 75 -4L60 4 -52 4Z',top);
 path(g,'M-79 4Q-76 -28 -60 -43L-29 -57 -44 -38 -58 -2Z','#d3e9d2bb');path(g,'M22 -59L57 -47Q74 -30 75 -4L60 4 52 -36Z','#7799a9ae');
 stroke(g,'M-50 -40L-28 -52 22 -53 53 -42','#dcefe297',2);
 stroke(g,'M-68 7L-53 12 -19 8 15 13 60 7','#b4d1c780',1.6);
 g.font='600 41px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e6f4e6a0';g.fillText(value,1,-25+2);g.fillStyle='#19394a';g.fillText(value,0,-25);g.restore()
}
// Feedback travels through the mineral rather than flashing the whole screen.
export function drawCrystalFeedback(g,x,y,stage,type,u,t,seed=0,reduced=false){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));u=clamp(u,0,1);
 g.save();g.translate(x,y);g.scale(propMetric.x*choiceMagnify,propMetric.y*choiceMagnify);
 const cy=stage===1?-42:-29,alpha=1-u;
 if(type==='growth'){
  // Fresh facets gather light as their upper edge emerges from the stone.
  const yy=-105*u,light=Math.sin(Math.PI*u);g.globalAlpha=light*.6;
  for(let j=0;j<5;j++){const xx=(j-2)*20+Math.sin(j*2.3+t*4)*7,py=yy-Math.abs(j-2)*4;oval(g,xx,py,1.2+j%2*.6,1.2+j%2*.6,'#dcfff0')}
  g.restore();return
 }
 if(type==='correct'){
  const peak=reduced?.45:Math.sin(Math.PI*Math.min(1,u*1.25)),r=56+u*68;
  const q=g.createRadialGradient(0,cy,23,0,cy,r);q.addColorStop(0,'#dafff000');q.addColorStop(.36,'#b8ffe1'+Math.round(82*peak).toString(16).padStart(2,'0'));q.addColorStop(.72,'#d6ffbe'+Math.round(43*alpha).toString(16).padStart(2,'0'));q.addColorStop(1,'#d7fff000');g.fillStyle=q;g.fillRect(-r,cy-r,r*2,r*2);
  g.globalAlpha=alpha*.85;g.strokeStyle='#d7ffd8';g.lineWidth=2.1;g.beginPath();g.ellipse(0,cy,45+u*58,31+u*37,0,0,TAU);g.stroke();
  if(!reduced){for(let j=0;j<7;j++){const angle=j*TAU/7+seed*.77,dist=45+u*51,xx=Math.cos(angle)*dist,yy=cy+Math.sin(angle)*dist*.77;g.globalAlpha=alpha*.78;path(g,'M'+xx+' '+(yy-4)+'l2 4 -2 4 -2 -4Z','#f7ffd4')}}
 }else if(type==='wrong'){
  // A local, red-violet charge spreads down the cracks. Deterministic
  // branches slide and curl; no full-screen or high-frequency flashing.
  const strength=reduced?.38:Math.sin(Math.PI*Math.min(1,.10+u*.90)),r=86+13*u;
  const q=g.createRadialGradient(0,cy,22,0,cy,r);q.addColorStop(0,'#d8559e00');q.addColorStop(.46,'#d34b9b'+Math.round(73*strength).toString(16).padStart(2,'0'));q.addColorStop(1,'#e0578500');g.fillStyle=q;g.fillRect(-r,cy-r,r*2,r*2);
  if(reduced){g.strokeStyle='#f2a3b9';g.globalAlpha=alpha*.7;g.lineWidth=2;g.beginPath();g.ellipse(0,cy,62,39,0,0,TAU);g.stroke()}else{
   for(let b=0;b<5;b++){const a=b*TAU/5+seed*.9+Math.sin(t*3+b)*.10;let d='',last=null;
    for(let j=0;j<=6;j++){const rad=32+j*(7+4*u),w=j===0?0:Math.sin(j*4.3+b*2.6+t*6)*8,xx=Math.cos(a)*rad-Math.sin(a)*w,yy=cy+Math.sin(a)*rad*.78+Math.cos(a)*w;d+=(j?'L':'M')+xx.toFixed(1)+' '+yy.toFixed(1)+' ';last={xx,yy}}
    g.globalAlpha=strength*.66;stroke(g,d,'#e4519b',5);g.globalAlpha=strength*.92;stroke(g,d,'#ffd0dc',1.45);
    if(last){const ang=a+(b%2?.65:-.65);g.globalAlpha=alpha*.65;stroke(g,'M'+last.xx+' '+last.yy+'l'+(Math.cos(ang)*13)+' '+(Math.sin(ang)*12)+' '+(Math.cos(ang+.5)*9)+' '+(Math.sin(ang+.5)*8),'#ef8eb8',1.3)}
   }
  }
 }
 g.restore()
}
// A shaped limestone mouth masks the meeting point without extending into
// the first island's viewport. Colors, water and strata lead into the lake.
export function drawLakeMouth(g,t){
 g.save();const dark=g.createLinearGradient(-245,0,0,220);dark.addColorStop(0,'#2c455b');dark.addColorStop(.63,'#304e60');dark.addColorStop(1,'#1a2c40');
 path(g,'M-255 0H-12Q-61 64 -111 102Q-159 137 -163 191Q-187 162 -204 174L-220 232Q-239 175 -255 168Z',dark);
 path(g,'M-255 0H-12Q-61 64 -111 102Q-159 137 -163 191L-186 145Q-161 95 -101 58L-75 0Z','#64838c52');
 stroke(g,'M-249 93Q-180 103 -137 72L-85 26M-231 125Q-189 133 -162 111','#9dbdbc40',2.5);
 // The step shelf becomes a tapering wet bank; lake reflections travel
 // across the same exposed mineral veins as the water comes through.
 const bank=g.createLinearGradient(-260,430,0,700);bank.addColorStop(0,'#516f77');bank.addColorStop(.41,'#405d6d');bank.addColorStop(1,'#1d3c50');
 path(g,'M-258 475Q-211 454 -180 472L-142 465 -103 481Q-62 494 -42 548L-6 700H-258Z',bank);
 path(g,'M-258 475Q-211 454 -180 472L-142 465 -103 481Q-62 494 -42 548L-99 527 -148 507 -192 499 -258 509Z','#82a6a1a0');
 stroke(g,'M-253 481Q-210 469 -179 482L-144 474 -107 489','#b0d1c37b',2);
 for(let j=0;j<4;j++){const x=-122+j*20,yy=544+j*20;g.globalAlpha=.18+.12*Math.sin(t/790+j);stroke(g,'M'+(x-16)+' '+yy+'q15 -3 31 0','#a7e8dc',2)}g.restore()
}
// Rapids are painted in the downstream channel, with white foam and
// eddies. The moving plank art is the same wet, rough-cut wood as stage 3.
export function paintRapids(g,t,offset){
 g.save();for(let j=0;j<55;j++){const speed=100+(j%5)*38,x=((j*151+t*.001*speed-offset*1.3)%1170+1170)%1170-85,y=302+(j*73)%365,len=15+(j%5)*15;
 stroke(g,'M'+(x-len)+' '+y+'Q'+x+' '+(y+Math.sin(j)*4)+' '+(x+len)+' '+(y+2),j%7===0?'#e4fff3a0':'#89d5e15b',1+(j%3)*.55)}
 g.restore()
}
// The cascade's source appears upstream, and the falling water, carved rock
// lip, mist and plunge pool are one connected geographic landmark.
export const FALL_DROP=490;
// Screen-space depth: far side is high/right; near side low/left. The lip
// and impact share the same perspective line, with one continuous water sheet.
export function drawCascade(g,x,y,t){
 g.save();g.translate(x,y);
 const lip=(u)=>({x:-120+270*u,y:230-355*u});
 const foot=(u)=>({x:-120+270*u,y:610-355*u});
 const l=lip(0),r=lip(1),b=foot(0),q=foot(1);
 const flowEdge='M-120 230L150 -125';
 // The far cave jamb overlaps the join between the upper and lower vault.
 // It tapers into the rear shoreline at the lip instead of ending in a
 // screen-height rectangular seam.
 const jamb=g.createLinearGradient(100,0,245,0);jamb.addColorStop(0,'#22384b');jamb.addColorStop(.55,'#22384b');jamb.addColorStop(1,'#233a4b00');
 path(g,'M88 -550L210 -550 221 -429 208 -338 231 -278 201 -209 196 -166 155 -125 128 -160 136 -231 113 -302 128 -382 102 -471Z',jamb);
 path(g,'M96 -550L127 -550 144 -469 139 -400 167 -351 148 -271 170 -202 155 -125 128 -160 136 -231 113 -302 128 -382 102 -471Z','#35536678');
 stroke(g,'M130 -477L151 -404 158 -350 141 -282M151 -221L157 -167','#7999a847',2.5);
 const inlet=g.createLinearGradient(-480,0,110,0);inlet.addColorStop(0,'#527c9100');inlet.addColorStop(.42,'#527c9133');inlet.addColorStop(.82,'#75aab49e');inlet.addColorStop(1,'#b6dce4bf');
 path(g,'M-580 -126L150 -125 -120 230Q-310 260 -580 282Z',inlet);
 // Continuous aerated curtain: twelve fine moving ribbons inside the one
 // volume, rather than twelve upright cylindrical pillars.
 const curtain='M-135 235Q-119 227 -120 222L150 -125Q160 -125 161 -118L161 255 150 255 -120 610Q-132 622 -137 610Z';
 const sheet=g.createLinearGradient(-60,-130,45,610);sheet.addColorStop(0,'#d7f8edeb');sheet.addColorStop(.23,'#a5d9e2e8');sheet.addColorStop(.57,'#78b4c8e3');sheet.addColorStop(.83,'#b7e8e6f4');sheet.addColorStop(1,'#ecfff0e8');path(g,curtain,sheet);
 g.save();g.clip(new Path2D(curtain));
 for(let i=0;i<12;i++){
  const u=(i+.5)/12,p=lip(u),f=foot(u),width=10+10*(1-u);
  const tone=g.createLinearGradient(p.x-width/2,p.y,p.x+width/2,p.y);tone.addColorStop(0,'#eafff37a');tone.addColorStop(.36,'#d5f7ec56');tone.addColorStop(1,'#397d9c36');
  path(g,'M'+(p.x-width/2)+' '+(p.y-8)+'L'+(p.x+width/2)+' '+(p.y-14)+' '+(f.x+width/2)+' '+(f.y+20)+' '+(f.x-width/2)+' '+(f.y+18)+'Z',tone);
  for(let j=0;j<8;j++){const phase=(t*.00115+j*.17+i*.11)%1,yy=p.y+(f.y-p.y)*phase,xx=p.x+(j%5-2)*width*.19;stroke(g,'M'+xx+' '+yy+'v'+(28+j%4*14),j%3?'#d6fcf070':'#edfef6ac',1.5+(1-u)*1.2)}
 }g.restore();
 stroke(g,flowEdge,'#d9fff0bb',4);
 for(let i=0;i<18;i++){const u=(i+.5)/18,p=lip(u),phase=(t*.00054+i*.16)%1;stroke(g,'M'+(p.x-12-phase*105)+' '+(p.y+17)+'q'+(15+phase*24)+' -3 '+(30+phase*24)+' -1','#d1f1e57d',1.3)}
 // Foam follows the full diagonal impact, with wider ripples in foreground.
 const impact='M-152 615Q-120 632 -91 589L166 250Q157 238 142 252L-138 595Z';path(g,impact,'#ddf9eb75');
 for(let i=0;i<12;i++){const u=(i+.45)/12,p=foot(u),w=18+16*(1-u);
  glow(g,p.x,p.y+3,w*1.6,'#c0ebe83c');
  for(let j=0;j<5;j++){const f=(t*.00066+j/5+i*.13)%1;oval(g,p.x+f*(26+34*(1-u)),p.y+Math.sin(j*2.2)*8-f*12,4+f*14,2+f*5,'#e6fff4'+Math.round((1-f)*112).toString(16).padStart(2,'0'))}
  for(let j=0;j<3;j++){const f=(t*.00049+j/3+i*.13)%1;g.save();g.globalAlpha=(1-f)*.38;g.strokeStyle='#d8fff0';g.lineWidth=1.3;g.beginPath();g.ellipse(p.x+f*20,p.y+8,w*.38+f*w*1.7,4+f*12,0,0,Math.PI*2);g.stroke();g.restore()}
 }
 g.restore()
}
// Aerated whitewater spreads from the entire diagonal base of the
// waterfall. The same world coordinates are used in the live descent and
// lower basin; perspective widens the near-end turbulence naturally.
let whitewaterApron=null;
function drawPlungeWhitewater(g,t,shore){
 g.save();g.clip(new Path2D(shore));
 const edge=u=>({x:-80+270*u,y:525-355*u});
 function haze(x,y,rx,ry,strength,ctx=g){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const m=ctx.createRadialGradient(0,0,0,0,0,1);
  const alpha=a=>Math.round(a*strength).toString(16).padStart(2,'0');
  m.addColorStop(0,'#e9fff4'+alpha(174));m.addColorStop(.24,'#c4f4e9'+alpha(137));m.addColorStop(.56,'#b2e5e0'+alpha(72));m.addColorStop(1,'#9bd4dc00');ctx.fillStyle=m;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 // A soft continuous turbulent apron, broad and pale at the cliff, then
 // diminishing into the quieter gate-side pool instead of a narrow decal.
 const paintApron=ctx=>{for(let i=0;i<12;i++){
  const u=i/11,{x,y}=edge(u),depth=1-u*.42,w=105+110*depth,ry=30+44*depth;
  haze(x+26*depth,y+12*depth,w*.87,ry,.90,ctx);
  haze(x+90*depth,y+24*depth,w,ry*1.26,.54,ctx);
 }};
 if(!whitewaterApron&&typeof document!=='undefined'){try{const canvas=document.createElement('canvas');canvas.width=760;canvas.height=720;const c=canvas.getContext('2d');c.translate(270,0);paintApron(c);whitewaterApron=canvas}catch{}}
 if(whitewaterApron)g.drawImage(whitewaterApron,-270,0);else paintApron(g);
 // The boiling surface is broken, not a single flat white slab. The
 // foam clusters drift away from the base and dissolve in the darker water.
 for(let j=0;j<46;j++){
  const u=(j*.618033)%1,phase=(t*.00018+j*.137)%1,{x,y}=edge(u),depth=1-u*.42,d=phase*(105+135*depth);
  const xx=x+14+d,yy=y+depth*(8+phase*34)+Math.sin(j*2.399+phase*3)*25*depth;
  const opacity=(1-phase)*(.55+.45*Math.sin(j*1.9)**2);
  if(j%3===0)haze(xx,yy,(18+j%5*5)*depth,(7+j%3*4)*depth,opacity*.72);
  if(j%2===0){g.globalAlpha=opacity*.67;g.strokeStyle='#effff1';g.lineWidth=(.8+depth)*1.15;g.beginPath();g.ellipse(xx,yy,(8+phase*22)*depth,(3+phase*6)*depth,0,Math.PI*.18,Math.PI*(.83+(j%4)*.17));g.stroke();g.globalAlpha=1}
  if(j%3===0){const r=(2.3+j%4*.85)*depth;oval(g,xx+5,yy-2,r,r*.5,'#eafff0'+Math.round(opacity*120).toString(16).padStart(2,'0'))}
 }
 // Wider eddies carry the wash laterally; their incomplete rings are
 // more organic than repeated concentric circles along a straight line.
 for(let k=0;k<14;k++){
   const u=(k*.381966)%1,phase=(t*.00023+k*.19)%1,{x,y}=edge(u),depth=1-u*.45,xx=x+32+phase*(115+125*depth),yy=y+20*depth+phase*29+Math.sin(k*2.4)*22;
   g.save();g.globalAlpha=(1-phase)*.5;g.strokeStyle='#d9ffef';g.lineWidth=1.25+depth*.65;g.beginPath();g.ellipse(xx,yy,(17+phase*44)*depth,(5+phase*14)*depth,0,.5+k*.42,4.1+k*.42);g.stroke();g.restore()
 }
 g.restore()
}
export function drawPlungePool(g,t){
 // Continue the lake's slate vault and irregular mineral banks into the
 // lower cavern. The visible shoreline and the pool surface are one shape.
 const bg=g.createLinearGradient(0,-490,0,700);bg.addColorStop(0,'#182d40');bg.addColorStop(.5,'#253e50');bg.addColorStop(1,'#0c1a2b');g.fillStyle=bg;g.fillRect(-270,-490,1400,1210);
 // A receding vaulted cave wall ties the upper spillway to the chamber.
 path(g,'M-270 -490H1130V-120L1020 -179 951 -242 804 -241 720 -162 608 -211 510 -153 418 -177 369 -79 298 -113 228 -43 164 -124 66 -156 -50 -225 -270 -142Z','#192d40');
 path(g,'M132 -490L238 -490 221 -356 252 -264 286 -204 259 -123 310 -42 283 46 216 111 185 153 172 43 209 -49 181 -140 151 -262Z','#34526664');
 path(g,'M540 -490L714 -490 671 -357 739 -266 668 -163 708 -86 638 28 588 124 521 157 549 34 608 -72 574 -168 604 -265 558 -351Z','#35536838');
 path(g,'M950 -490H1130V100L1004 52 970 -51 1009 -170 941 -258 994 -359Z','#31496191');
 stroke(g,'M244 -290L280 -216 255 -135 287 -62M650 -338L688 -267 629 -170M1008 -251L1050 -173 1020 -79','#668d9c25',3);
 path(g,'M0 0H1000V267L942 241 897 259 832 202 787 233 735 150 672 191 627 120 569 164 512 94 453 143 403 117 335 210 281 169 226 253 179 206 122 265 66 222 0 244Z','#243c50');
 path(g,'M0 230Q79 219 141 282L209 265 259 316 312 299 375 326 437 285 489 309 551 284 616 335 674 302 743 342 814 290 871 315 921 279 1000 315V451H0Z','#365767');
 path(g,'M0 333L77 297 119 316 159 307 202 336 269 326 312 349 357 333 415 352 490 335 545 353 617 339 682 366 751 343 808 362 870 334 927 356 1000 335V415H0Z','#4f6d7a7a');
 const shore='M-270 430Q-100 310 -20 265Q80 145 190 153Q250 196 300 290Q390 331 490 306Q655 285 760 312Q900 324 1130 288V720H-270Z';
 const water=g.createLinearGradient(0,355,0,700);if(VOWEL==='a'){water.addColorStop(0,'#315e70');water.addColorStop(.26,'#254b62');water.addColorStop(.58,'#1b3c51');water.addColorStop(1,'#0e2138')}else [0,.26,.58,1].forEach((v,i)=>water.addColorStop(v,REALM.water[i]));path(g,shore,water);
 stroke(g,'M-270 340Q-100 330 30 320Q130 290 230 314Q360 331 490 306Q655 285 760 312Q900 324 1130 288','#82acb073',2.5);
 for(const [x,y,rx,ry] of [[65,390,72,15],[240,394,55,10],[902,403,83,17],[170,680,53,8],[820,672,52,9]])oval(g,x,y,rx,ry,'#102c3f9c');
 if(REALM.ending==='falls')drawPlungeWhitewater(g,t,shore);
 // Broken stones and luminous mineral clusters belong to the bank rather
 // than floating over the water, with light that spills down onto ripples.
 for(const [x,y,s,c] of [[73,353,.66,'#aab9e9'],[205,365,.48,'#a9d9c7'],[930,351,.86,'#e9be86'],[810,351,.56,'#b3e0c9']]){
  path(g,'M'+(x-36)+' '+(y-2)+'l19 -14 24 2 15 -9 34 16 -13 11 -48 3Z','#425e6c');mineral(g,x,y,s,c,'',true);
  glow(g,x,y+15,70*s,c+'40');
  for(let j=0;j<5;j++){const yy=y+12+j*9,width=7+j*5+Math.sin(t/600+j)*3;stroke(g,'M'+(x-width)+' '+yy+'q'+width+' -2 '+(2*width)+' 0',c+'46',1.4)}
 }
 for(let j=0;j<34;j++){const x=((j*153+t*.018)%1110)-50,y=386+(j*47)%299,len=9+(y-386)*.11+(j%4)*6;stroke(g,'M'+(x-len)+' '+y+'q'+len+' -3 '+2*len+' 0',j%5===0?'#bad8d17a':'#6f9da75a',1.1+(y-386)*.002)}
 // A far ledge reaches around the golden gate into the cave wall; this
 // makes the gate a destination on the distant shore, not a floating island.
 path(g,'M660 318Q731 292 789 301L867 294 952 303 1003 282 1130 263V352L1041 369 956 360 871 369 790 355 719 357Z','#405e6b');
 path(g,'M660 318Q731 292 789 301L867 294 952 303 1003 282 1130 263V307L1034 328 954 321 875 335 795 325 721 338Z','#587a80');
 stroke(g,'M676 318Q737 303 791 309L867 301 952 311 1003 289 1120 271','#97b7b352',2);
 // A broad landing rock emerges from the plunge pool before the stepping-stone trail.
 path(g,'M240 553L270 529 327 526 359 535 398 566 377 588 301 599 259 581Z','#375b6c');path(g,'M240 553L270 529 327 526 359 535 398 566 363 569 306 567 270 572Z','#66858a');stroke(g,'M252 552L277 536 326 533 357 541','#95b8b88a',2);
 // A broad submerged shelf and near bank make the pool visibly deep.
 path(g,'M0 680L44 661 91 672 128 650 176 657 205 694 272 704V720H0Z','#183549');
 stroke(g,'M3 679L44 665 90 675 127 654 176 661 205 696','#628a9640',2.2)
}
// Hammered gold, recessed panels, glowing inlay, and a bedrock pedestal.
export function drawGate(g,unlocked,t,opening=0){
 const [ice,mid,deep,facet,edge,shadow]=REALM.gem;
 const open=typeof opening==='number'?Math.max(0,Math.min(1,opening)):(opening?1:0);
 g.save();g.translate(610,75);g.scale(.43,.43);glow(g,505,345,290+unlocked*17+open*190,open?ice+'98':mid+'45');
 if(unlocked){for(let j=0;j<unlocked;j++){const a=Math.PI+(j+1)*Math.PI/7,x=500+237*Math.cos(a),y=305+205*Math.sin(a);glow(g,x,y,70+14*unlocked,edge+'68')}}
 path(g,'M132 538L159 291Q174 131 290 61L333 50 500 24 674 48 822 112 864 280 888 538 801 653 212 650Z','#3a5964');
 path(g,'M170 524L193 303Q201 163 309 94L349 80 500 51 658 80 789 154 828 301 847 524Z','#587675');
 const metal=g.createLinearGradient(220,95,764,460);metal.addColorStop(0,ice);metal.addColorStop(.18,mid);metal.addColorStop(.43,deep);metal.addColorStop(.62,facet);metal.addColorStop(.82,edge);metal.addColorStop(1,shadow);
 path(g,'M220 522V287Q220 91 500 78Q780 91 780 287V522H665V287Q665 171 500 169Q335 171 335 287V522Z',metal);
 stroke(g,'M247 515V288Q247 117 500 110Q753 117 753 288V515',edge,5);
 stroke(g,'M324 516V287Q324 155 500 151Q676 155 676 287V516',shadow,5);
 path(g,'M335 522V287Q335 171 500 169Q665 171 665 287V522Z',open?ice:'#191f2e');
 if(open>0){g.save();g.clip(new Path2D('M335 522V287Q335 171 500 169Q665 171 665 287V522Z'));const interior=g.createLinearGradient(350,200,650,510);interior.addColorStop(0,'#ebd1f2');interior.addColorStop(.48,'#fff7c9');interior.addColorStop(1,'#8ae5cb');g.fillStyle=interior;g.fillRect(330,165,340,365);for(let k=0;k<8;k++){const phase=(t*.00063+k*.16)%1,x=390+k*31,y=475-phase*295;oval(g,x,y,3+phase*4,3+phase*4,'#fffbe6ab')}g.restore()}
 if(open<1){
  const doors=g.createLinearGradient(349,0,651,0);doors.addColorStop(0,deep);doors.addColorStop(.37,facet);doors.addColorStop(.5,edge);doors.addColorStop(.52,mid);doors.addColorStop(1,shadow);
  g.save();g.clip(new Path2D('M349 522V295Q352 187 500 184Q648 187 651 295V522Z'));
  for(const side of [-1,1]){g.save();g.translate(side*174*open,0);g.beginPath();g.rect(side<0?349:500,175,151,352);g.clip();path(g,'M349 522V295Q352 187 500 184Q648 187 651 295V522Z',doors);for(const d of ['M349 295L422 187 500 298 451 522Z','M500 298L575 188 651 295 552 522Z'])path(g,d,ice+'38');for(let j=0;j<6;j++)stroke(g,'M'+(365+j*51)+' 305V514',ice+'5f',2.2);stroke(g,'M369 362Q435 299 485 367M515 367Q565 299 631 362',ice+'9a',4);oval(g,482,391,5,7,ice);oval(g,518,391,5,7,ice);g.restore()}g.restore();
  if(open<.005)stroke(g,'M500 190V522',shadow,4);
 }
 const marks=['M-10 9L0 -10 10 9Z','M-10 0Q0 -12 9 0Q0 10 -10 0Z','M0 -11L10 0 0 11 -10 0Z','M3 -12Q-15 0 4 12Q-2 3 3 -12Z','M-10 6L0 -11 2 -1 10 -6 0 11V1Z','M-10 -7L-4 7 2 -7 8 7'];
 for(let i=0;i<6;i++){const a=Math.PI+(i+1)*Math.PI/7,x=500+237*Math.cos(a),y=305+205*Math.sin(a),awake=i<unlocked;g.save();g.translate(x,y);g.rotate(a+Math.PI/2);path(g,'M-21 0L0 -32 21 0 0 30Z',awake?edge:deep);stroke(g,'M-21 0L0 -32 21 0 0 30Z',awake?ice:mid,2.2);if(awake){glow(g,0,0,76,edge+'89');stroke(g,marks[i],deep,2.6)}else stroke(g,marks[i],edge+'61',1.8);g.restore()}
 path(g,'M158 515Q252 497 352 520L648 520Q739 499 842 516L902 540 1000 531V700H239L207 685 173 671 144 620 100 555Z','#3d6170');path(g,'M173 671L207 685 239 700H1000V657L780 664 650 650 512 668 390 649 292 668Z','#243f52');
 const bank=g.createLinearGradient(0,510,0,640);bank.addColorStop(0,'#819b98');bank.addColorStop(.5,'#6d8e8c');bank.addColorStop(1,'#557b80');path(g,'M158 515Q252 497 352 520L648 520Q739 499 842 516L902 540 1000 531V610L867 631 730 626 530 640 353 627 193 621 100 555Z',bank);stroke(g,'M142 576Q230 599 359 588L590 606 795 589 993 580','#a8c3bc64',2.5);path(g,'M100 555L164 585 193 621 160 643 144 620Z','#355c6a');path(g,'M193 621L266 639 292 668 207 685 173 671Z','#476a76');stroke(g,'M153 601L184 628 203 654M291 634l25 19M722 637l42 15','#91b2b358',2.1);
 stroke(g,'M180 526Q260 512 350 535H650Q740 511 820 529','#d3dfb19a',2.6);stroke(g,'M260 557H740',edge+'88',3);g.restore()
}
const svg=(inside)=>'<svg viewBox="0 0 128 128" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>';
// Purpose-drawn transparent pictograms, not emoji or word hints.
export const PICTURES={
 cape:svg('<path d="M42 16Q62 35 86 16L109 106Q64 87 19 106Z" fill="#a43b76" stroke="#e5c5d5" stroke-width="3"/><path d="M45 22L29 97Q54 86 64 95V31Z" fill="#e26790"/><path d="M82 22L99 98 64 95V31Z" fill="#7a3b85"/><path d="M43 18Q64 37 87 18" fill="none" stroke="#f9c578" stroke-width="5"/><circle cx="64" cy="32" r="5" fill="#fbe19c"/>'),
 cake:svg('<ellipse cx="64" cy="100" rx="50" ry="11" fill="#d6e7e3"/><path d="M22 65H106V98Q64 113 22 98Z" fill="#c4855b" stroke="#7e5372" stroke-width="2"/><path d="M22 75Q45 90 63 78Q82 92 106 76V84Q78 99 63 88Q42 101 22 85Z" fill="#f6ddbd"/><ellipse cx="64" cy="65" rx="42" ry="14" fill="#f5b0c5"/><path d="M60 37H67V65H60Z" fill="#7dbedc"/><path d="M63 35Q53 28 64 17Q74 29 63 35" fill="#ffd47e"/><circle cx="42" cy="64" r="5" fill="#bc4d75"/><circle cx="87" cy="65" r="5" fill="#bc4d75"/>'),
 tape:svg('<ellipse cx="57" cy="68" rx="41" ry="35" fill="#b38571" stroke="#e9c78b" stroke-width="4"/><ellipse cx="57" cy="61" rx="41" ry="34" fill="#efcd91"/><ellipse cx="57" cy="61" rx="20" ry="17" fill="#6d6075" stroke="#fff0bd" stroke-width="5"/><path d="M91 70Q110 76 111 100L91 113Q93 94 78 81Z" fill="#efcd91" stroke="#b18b75" stroke-width="2"/>'),
 cane:svg('<path d="M45 109V43Q45 22 63 22Q83 22 83 43" fill="none" stroke="#895a43" stroke-width="15" stroke-linecap="round"/><path d="M42 106V44Q42 22 63 20Q79 20 81 42" fill="none" stroke="#deb280" stroke-width="5" stroke-linecap="round"/><path d="M39 105H51" stroke="#594a55" stroke-width="8" stroke-linecap="round"/>'),
 gate:svg('<path d="M18 103V27H27V103M101 103V27H110V103" stroke="#8f789a" stroke-width="7" fill="none"/><path d="M27 99V47Q63 13 101 47V99Z" fill="#6d8a91" stroke="#d2b1a2" stroke-width="4"/><path d="M44 38V99M62 31V99M80 37V99M28 70H100" stroke="#b7d1c9" stroke-width="5"/><circle cx="56" cy="76" r="3.5" fill="#f7d082"/><circle cx="69" cy="76" r="3.5" fill="#f7d082"/>'),
 lake:svg('<path d="M9 70Q27 42 48 64Q69 27 89 51Q113 61 119 78V105H9Z" fill="#6d938a"/><path d="M13 75Q37 61 57 76Q80 53 111 77Q129 91 104 108Q64 119 23 106Q0 98 13 75Z" fill="#6cbdcf" stroke="#acdcd5" stroke-width="3"/><path d="M27 87Q49 83 58 88M65 100Q84 94 103 98M50 74L7 73" stroke="#e2f1df" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M21 78L16 53 25 73 35 51 29 78M94 81L97 57 102 77" fill="#73976e"/>')
};

// Shared geometry used by the live rapids and isolated waterfall preview.
export function drawFallCliff(g,x,y){
 g.save();g.translate(x,y);
 const rock=g.createLinearGradient(-200,0,125,850);rock.addColorStop(0,'#233c51');rock.addColorStop(.48,'#2c4b5c');rock.addColorStop(1,'#153044');
 path(g,'M-390 660L-120 635 150 280Q137 390 114 515L72 645 -25 800 -115 1010 -274 1060 -400 875Z',rock);
 path(g,'M-395 692L-235 660 -120 635 -135 779 -196 880 -285 950 -390 888Z','#36596b8c');
 path(g,'M-190 804L-135 779 -115 791 -144 891 -225 977 -258 955Z','#40657966');
 stroke(g,'M-385 720L-270 692 -200 684 -165 651M-316 850L-255 821 -218 829M-238 920L-201 896 -174 902','#7496a349',2.5);
 g.restore()
}

// Travelling light runs from the answered stone into one specific rune,
// then continues along the gate and mineral bed, growing with each answer.
export function drawGateMagic(g,pulse,t){
 if(!pulse)return;const u=Math.max(0,Math.min(1,(t-pulse.start)/1050)),a=Math.PI+(pulse.index+1)*Math.PI/7,x=610+.43*(500+237*Math.cos(a)),y=75+.43*(305+205*Math.sin(a));
 const v=Math.min(1,u*2.2),sx=pulse.x+(x-pulse.x)*v,sy=pulse.y+(y-pulse.y)*v-Math.sin(v*Math.PI)*100;
 if(u<.58){glow(g,sx,sy,42+6*pulse.index,REALM.gem[0]+'ab');oval(g,sx,sy,4+2*pulse.index,5+2*pulse.index,REALM.gem[0]);g.save();g.globalAlpha=1-u;stroke(g,'M'+pulse.x+' '+pulse.y+'Q'+((pulse.x+sx)/2)+' '+((pulse.y+sy)/2-65)+' '+sx+' '+sy,REALM.gem[4],2.5+u*2);g.restore()}
 if(u>.36){const f=(u-.36)/.64;g.save();g.globalAlpha=(1-f)*.9;glow(g,x,y,60+f*(125+pulse.index*9),REALM.gem[4]+'bf');g.strokeStyle=REALM.gem[0];g.lineWidth=2;for(let i=0;i<2;i++){g.beginPath();g.ellipse(x,y,10+f*120+i*16,8+f*75+i*10,0,0,TAU);g.stroke()}for(let j=0;j<14+pulse.index*3;j++){const angle=j*2.4,rad=f*(36+j%4*17);oval(g,x+Math.cos(angle)*rad,y+Math.sin(angle)*rad,2,2,REALM.gem[4])}g.restore()}
}

