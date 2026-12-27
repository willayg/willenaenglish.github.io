// Hand-drawn vector environment and props. All geometry is in a 1000×700
// logical viewport; hit targets and the Bunny Fox sprite stay screen-sized.
const TAU=2*Math.PI;
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
export function crystal(g,x,y,s=1,col='#7bcde6',lit=false){
 g.save();g.translate(x,y);g.scale(s,s);if(lit)glow(g,0,-28,105,col+'60');
 oval(g,0,2,53,9,'#06142388');
 path(g,'M-44 0L-38 -24 -24 -34 -15 -10 -11 0Z','#263e56');
 path(g,'M-38 -24L-24 -34 -25 0 -44 0Z',col+'9a');
 path(g,'M-28 0L-29 -49 0 -80 28 -48 25 0Z','#385475');
 path(g,'M-29 -49L0 -80 -6 0 -28 0Z',col);
 path(g,'M0 -80L28 -48 25 0 -6 0Z',col+'ae');
 path(g,'M0 -80L6 -50 -6 0 -29 -49Z','#dff8f7a8');
 path(g,'M25 0L28 -22 41 -38 54 -20 49 0Z',col+'c5');
 stroke(g,'M-25 -46L0 -75M-34 -22L-25 -30M30 -20L41 -34','#f0ffff90',1.6);
 g.restore()
}
function ledge(g,x,y,w=155,light=false){
 g.save();g.translate(x,y);const d='M'+(-w/2)+' 0Q'+(-w*.3)+' -13 0 -8Q'+(w*.32)+' -17 '+(w/2)+' 0L'+(w*.32)+' 36 '+(w*.10)+' 53 '+(-w*.18)+' 46 '+(-w*.39)+' 28Z';
 path(g,d,light?'#46757f':'#34475d');path(g,'M'+(-w/2)+' 0Q'+(-w*.3)+' -13 0 -8Q'+(w*.32)+' -17 '+(w/2)+' 0L'+(w*.25)+' 9 '+(-w*.27)+' 12Z',light?'#8cbdb6':'#58717d');
 stroke(g,'M'+(-w*.34)+' 20l28 6 20 -5m15 22l28 -9','#a7ccd02c',2);g.restore()
}
function tree(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);path(g,'M-8 0Q-5 -18 -8 -40L-3 -53 5 -52Q5 -20 11 0Z','#594956');
 path(g,'M-43 -42Q-57 -64 -39 -82Q-23 -110 2 -99Q26 -124 47 -86Q65 -71 42 -48Q25 -29 -2 -43Q-27 -26 -43 -42Z','#467b79');
 path(g,'M-43 -62Q-24 -104 2 -99Q25 -114 41 -86Q18 -82 -3 -64T-43 -62Z','#77aa93');g.restore()
}
// Authored routes: each cluster has a distinct silhouette and elevation, not
// a repeated row of stepping stones. Coordinates are shared with collision,
// camera, buttons and checkpoints. All stones stay in place.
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
export const ASCENT_PATH=[
 [[202,2140],[505,2184],[790,2112]],
 [[159,1985],[459,2031],[750,1954]],
 [[261,1874],[574,1819],[836,1888]],
 [[168,1704],[472,1752],[756,1683]],
 [[243,1565],[562,1607],[835,1532]],
 [[161,1401],[455,1453],[746,1381]],
 [[257,1289],[548,1230],[815,1306]],
 [[171,1110],[470,1156],[769,1090]],
 [[268,977],[565,1016],[838,951]],
 [[164,826],[464,866],[755,802]],
 [[261,683],[557,729],[826,661]],
 [[181,554],[483,513],[783,572]]
];
export const ROUTE_START={1:{x:485,y:375},2:{x:485,y:2328}};
export const LAKE_SHORE={x:830,y:422};
export const routeCamera=(stage,y)=>Math.max(0,y-(stage===1?335:493));
const rockColors=['#40556c','#4e5577','#34566d','#4f597a','#365e68'];
const topColors=['#8498a0','#a28eae','#789fa6','#9da8bf','#7daea7'];
function rockStep(g,x,y,i,j,selected=false){
 const w=73+(i*29+j*17)%28,h=37+(i*13+j*27)%39,slant=((i+j)%3-1)*14;
 g.save();g.translate(x,y);
 const top='M'+(-w)+' -4L'+(-w*.64)+' -19 '+(-w*.17)+' -23 '+(w*.44)+' -18 '+w+' -5 '+(w*.68)+' 8 '+(-w*.65)+' 9Z';
 const face='M'+(-w)+' -4L'+(-w*.65)+' 9 '+(w*.68)+' 8 '+w+' -5 '+(w*.74+slant)+' '+(h*.72)+' '+(w*.21)+' '+h+' '+(-w*.21+slant)+' '+(h-7)+' '+(-w*.75)+' '+(h*.52)+'Z';
 path(g,face,rockColors[(i+j)%5]);path(g,top,selected?'#b8dfd0':topColors[(i+j)%5]);
 path(g,'M'+(-w*.65)+' 9L'+(-w*.21+slant)+' '+(h-7)+' '+(w*.21)+' '+h+' '+(w*.02)+' 8Z','#172d4147');
 stroke(g,'M'+(-w*.68)+' -10L'+(-w*.17)+' -17L'+(w*.41)+' -12','#d6eeea72',2);
 stroke(g,'M'+(-w*.63)+' 17L'+(-w*.28)+' 23 '+(w*.05)+' 16m'+(w*.2)+' 14l'+(w*.3)+' -8','#a4c4d044',2);
 g.restore()
}
function cavernRib(g,x,y,w,h,flip,col){
 g.save();g.translate(x,y);g.scale(flip,1);
 path(g,'M0 '+(-h*.55)+'Q'+(w*.64)+' '+(-h*.42)+' '+w+' 0L'+(w*.78)+' '+(h*.54)+' '+(w*.38)+' '+(h*.72)+' 0 '+h+'Z',col);
 path(g,'M0 '+(-h*.55)+'Q'+(w*.64)+' '+(-h*.42)+' '+w+' 0L'+(w*.79)+' '+(h*.18)+' '+(w*.53)+' '+(h*.12)+' 0 '+(-h*.14)+'Z','#8aa2b329');
 stroke(g,'M0 '+(-h*.21)+'L'+(w*.43)+' '+(-h*.04)+' '+(w*.69)+' '+(h*.18),'#b1d6d32d',3);
 g.restore()
}
function fern(g,x,y,s,col){
 g.save();g.translate(x,y);g.scale(s,s);
 stroke(g,'M0 0Q-7 -19 0 -46M0 0Q14 -18 24 -34M0 0Q-16 -14 -29 -24',col,2);
 for(let k=0;k<5;k++){const yy=-9-k*7,xx=Math.sin(k)*3;path(g,'M'+xx+' '+yy+'q-14 -3 -15 -12q14 2 15 12q11 -14 15 -11q-1 11 -15 11Z',col)}
 g.restore()
}
export function drawRoute(g,camera,t,stage,selected=null,hidden=null){
 const descent=stage===1,route=descent?DESCENT_PATH:ASCENT_PATH,depth=descent?2180:2480;
 g.save();g.translate(0,-camera);
 // Deep background, with different mineral seams and chambers at successive heights.
 const bg=g.createLinearGradient(0,0,0,depth);
 if(descent){bg.addColorStop(0,'#badcc8');bg.addColorStop(.20,'#596e79');bg.addColorStop(.42,'#24394e');bg.addColorStop(.72,'#302d4d');bg.addColorStop(1,'#112e40')}
 else{bg.addColorStop(0,'#385b75');bg.addColorStop(.22,'#254761');bg.addColorStop(.45,'#332d53');bg.addColorStop(.70,'#243c57');bg.addColorStop(1,'#122a3e')}
 g.fillStyle=bg;g.fillRect(0,0,1000,depth+300);
 if(descent&&camera<700){
  // Daylight above a broken ridge; the entrance is a real cleft in the hillside.
  path(g,'M0 224Q108 126 184 153L269 68 358 183 435 131 514 230 640 143 727 91 850 203 1000 119V420H0Z','#94b7ad');
  path(g,'M0 291Q129 199 260 269L379 214 522 285 664 214 817 260 1000 205V445H0Z','#638f98');
  path(g,'M0 336Q160 288 295 342L430 313 570 347Q761 274 1000 314V410H0Z','#80ac90');
  for(const [x,y,s] of [[44,349,.85],[135,331,1.15],[249,353,.54],[779,337,1.1],[925,321,.81]])tree(g,x,y,s);
  path(g,'M0 366Q129 332 272 358L370 342 424 372 455 410 395 459 354 523 236 484 106 551 0 519Z','#4b7472');
  path(g,'M532 417L582 358 673 338 779 355 1000 331V528L888 507 812 564 732 486 657 507 603 449Z','#4b7472');
  path(g,'M0 361Q129 330 272 353L370 339 424 367 455 403 532 410 582 353 673 332 779 349 1000 326V341Q770 363 672 347L588 365 538 429 449 422 419 381 371 354 272 369Q129 347 0 377Z','#adc69a');
  for(const [x,y] of [[94,354],[203,353],[320,350],[678,343],[742,351],[889,341]])fern(g,x,y,.60,'#bbd6a4');
 }
 // Layered, irregular wall contours. Far pillars are soft against the central shaft.
 for(let j=0;j<9;j++){const y=340+j*242;if(y<camera-280||y>camera+1000)continue;
  const color=['#698695','#5d7088','#565674','#617a89'][j%4]+'35';
  cavernRib(g,0,y,230+(j*73)%145,240,1,color);cavernRib(g,1000,y+96,215+(j*37)%148,260,-1,color);
 }
 const wallStart=descent?370:105;
 path(g,'M0 '+wallStart+'L'+(descent?'369 344 405 390 365 464':'185 112 252 197 145 275')+'Q210 515 152 613L198 731 93 840 145 985 67 1130 176 1295 91 1435 212 1570 125 1736 196 1870 87 2045 142 2290 75 2600H0Z','#293c51');
 path(g,'M1000 '+(descent?335:120)+'L'+(descent?'661 334 586 376 627 455':'836 130 768 210 862 300')+'Q794 524 838 608L925 727 818 835 892 966 792 1129 929 1300 833 1439 946 1597 817 1742 910 1869 805 2040 931 2300 866 2600H1000Z','#293c51');
 // Sculpted shelves, arch remnants, crystal seams and small dripping springs.
 for(let j=0;j<13;j++){
  let y=445+j*145;if(y<camera-240||y>camera+930)continue;
  const l=72+37*Math.sin(j*1.9),r=928+38*Math.cos(j*1.6),col=['#81dce2','#b8a1e8','#8aa8e8','#edc590','#83dcc2'][j%5];
  cavernRib(g,0,y+20,145+j%3*28,118,1,rockColors[j%5]);cavernRib(g,1000,y+82,139+(j+1)%3*33,135,-1,rockColors[(j+1)%5]);
  stroke(g,'M0 '+(y-21)+'Q'+l+' '+(y-18)+' '+(l+70)+' '+(y+30),'#b2d9d133',3);
  stroke(g,'M1000 '+(y+43)+'Q'+r+' '+(y+29)+' '+(r-70)+' '+(y+74),'#b2d9d12f',3);
  if(j%2===0)crystal(g,l+36,y+18,.58+(j%3)*.12,col,true);
  if(j%3!==1)crystal(g,r-37,y+80,.48+(j%4)*.08,col,true);
  if(j%4===1){const wx=l+16;glow(g,wx,y+92, 80,'#85dfeb28');for(let k=0;k<4;k++){let u=((t/1700)+k*.26)%1;stroke(g,'M'+(wx+k*4)+' '+(y+22+u*110)+'v17','#94dbea64',1.4)}oval(g,wx+8,y+145,28,3,'#9de2e23d')}
  for(let k=0;k<3;k++){const x=210+(j*173+k*193)%585,yy=y+12+Math.sin(t/1600+k*3)*8;oval(g,x,yy,1.8,1.8,col+'90')}
 }
 function eighty(){return 80}
 // Large silhouette features distinguish the chambers along the route:
 // broken limestone curtains, mineral arches and ancient half-buried masonry.
 if(camera<1040&&camera+700>560){
  path(g,'M282 565Q326 533 371 547L348 618 328 631 310 698 304 637Z','#26374799');
  path(g,'M644 492Q691 517 720 533L706 635 688 685 677 596Z','#293b5099');
  path(g,'M307 557L343 548 328 631 310 698 316 610Z','#64839251');
  stroke(g,'M647 503L669 555 688 685','#afcada40',2);
 }
 if(camera<1560&&camera+700>1010){
  // Huge amethyst seam partly buried in the back wall.
  glow(g,504,1150,300,'#aa8dee32');
  path(g,'M340 1358L366 1198 417 1123 439 1008 481 1062 525 1180 561 1127 612 1069 656 1222 639 1395Z','#514d7954');
  path(g,'M417 1123L439 1008 481 1062 464 1237Z','#a39bd334');
  path(g,'M525 1180L612 1069 656 1222 601 1375Z','#8296cd38');
  stroke(g,'M439 1012L464 1237 481 1307M612 1075L601 1375','#d6c7f44b',2);
 }
 if(camera<2070&&camera+700>1420){
  path(g,'M327 1948V1704Q334 1540 500 1528Q666 1540 673 1704V1948H607V1708Q600 1608 500 1604Q400 1608 393 1708V1948Z','#54708735');
  stroke(g,'M341 1948V1703Q343 1563 500 1549Q657 1563 659 1703V1948','#94b3b73e',6);
  for(let n=0;n<6;n++){const angle=Math.PI+(n+1)*Math.PI/7,x=500+143*Math.cos(angle),y=1706+145*Math.sin(angle);g.save();g.translate(x,y);g.rotate(angle+Math.PI/2);path(g,'M-12 0L0 -22 12 0 0 22Z','#b7d4cc38');g.restore()}
 }
 // A continuous shadowed mineral fin underpins the central stepping stones.
 path(g,'M453 378Q500 407 523 471L486 637 544 785 508 944 553 1100 497 1289 559 1460 507 1640 569 1805 522 1980 609 2170 665 2600H330L424 2180 393 1965 452 1797 402 1635 462 1451 411 1281 466 1092 411 929 459 781 398 625 453 471Z','#182d4352');
 path(g,'M453 378L481 487 448 635 499 789 459 946 500 1100 456 1290 516 1460 464 1650 524 1810 480 1982 536 2170 560 2600H420L424 2180 393 1965 452 1797 402 1635 462 1451 411 1281 466 1092 411 929 459 781 398 625 453 471Z','#66839922');
 // Basalt columns link the route to the surrounding rock, extending behind
 // the playable ledges; foreground surfaces remain legible.
 route.forEach((row,i)=>{
  row.forEach(([x,y],j)=>{
   if(y<camera-170||y>camera+850)return;
   const w=31+(i+j)%3*9,foot=x+(j===0?-86:j===2?86:((i%2)?54:-56));
   path(g,'M'+(x-w)+' '+(y+8)+'L'+(x+w)+' '+(y+8)+' '+(x+w*1.16)+' '+(y+62)+' '+(foot+24)+' '+(y+153)+' '+(foot-19)+' '+(y+187)+' '+(x-w*.82)+' '+(y+80)+'Z','#263b51');
   path(g,'M'+(x-w)+' '+(y+8)+'L'+(x-w*.82)+' '+(y+80)+' '+(foot-19)+' '+(y+187)+' '+(foot-3)+' '+(y+104)+' '+(x-9)+' '+(y+12)+'Z','#465974');
   if(!hidden||hidden.x!==x||hidden.y!==y)rockStep(g,x,y,i,j,selected?.x===x&&Math.abs(selected.y-y)<4)
  })
 });
 const start=ROUTE_START[stage];
 if(descent)path(g,'M362 353L411 352 453 360 485 365 559 371 566 394 500 417 472 486 418 442 357 414Z','#4f6871');
 rockStep(g,start.x,start.y,-1,2,true);
 if(descent){if(camera+700>1850){const pool=g.createLinearGradient(0,1950,0,2200);pool.addColorStop(0,'#3d8999');pool.addColorStop(1,'#102b48');path(g,'M0 2040Q170 2000 330 2051Q530 1989 720 2031L1000 2002V2460H0Z',pool);for(let i=0;i<8;i++){const x=(i*159+t/50)%1100-50;stroke(g,'M'+x+' '+(2054+i*18)+'q40 -4 80 0','#8ed9dd55',2)}}}
 else if(camera<570){
  // The final opening looks out over the same crystal-lit lake reached in stage 3.
  glow(g,788,275,230,'#9ce6dd55');path(g,'M561 389Q641 323 690 342L765 256 836 315 900 247 1000 302V485H561Z','#507488');
  path(g,'M533 405Q663 361 765 393L1000 372V466Q904 492 810 456Q709 480 613 443Q572 439 533 405Z','#477f8b');
  path(g,'M562 415Q736 398 1000 405V448Q900 465 824 442Q701 469 616 439Z','#70b5bd');
  for(let i=0;i<6;i++){const x=580+(i*91+t/65)%392;stroke(g,'M'+x+' '+(415+i*4)+'q19 -2 39 0','#bcf2df72',1.7)}
  // A bank connected into the rock wall, not a floating platform in a rectangle of water.
  path(g,'M676 430L710 411 768 407 822 418 876 405 934 413 1000 392V662L949 630 922 551 848 575 800 531 732 515Z','#344f63');
  path(g,'M676 430L710 411 768 407 822 418 876 405 934 413 1000 392V426L936 447 872 434 815 442 764 428 706 444Z','#96b9af');
  path(g,'M706 444L764 428 815 442 872 434 849 575 800 531 732 515Z','#597482');
  stroke(g,'M706 439L764 419 815 432 872 420 936 433','#c0e1c9a0',2.5);
  crystal(g,922,411,.72,'#b4e4d3',true)
 }
 g.restore()
}
export function drawDescentChoice(g,x,y,label,scale,col,lit=false,alpha=1){
 g.save();g.globalAlpha=alpha;
 // The luminous crystal is anchored to the actual stone surface.
 crystal(g,x,y-8,scale,col,lit);g.font='600 '+Math.round(28*scale)+'px Poppins,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#142b43';g.fillText(label,x,y-36*scale);g.restore()
}
export function drawAscentChoice(g,x,y,value,selected=false){
 g.save();g.translate(x,y);
 const glowColor=selected?'#e8d3a778':'#98d8e92d';
 glow(g,0,-13,87,glowColor);
 path(g,'M-55 -12L-45 -39 -14 -48 38 -40 58 -12 39 5 -41 5Z',selected?'#b1c7ba':'#849dab');
 path(g,'M-55 -12L-45 -39 -14 -48 -8 -15Z','#b1cad0');
 path(g,'M-8 -15L38 -40 58 -12 39 5Z','#526e82');
 stroke(g,'M-44 -32L-15 -41 34 -34','#e0edef90',2);
 g.font='600 27px Poppins,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#243e50';g.fillText(value,0,-21);g.restore()
}
export function paintCauseway(g,progress){
 // Ruined bridges stand on stone piers rather than hovering.
 for(let i=0;i<5;i++){const x=100+i*205,y=480-(i%2)*34;path(g,'M'+(x-70)+' '+y+'L'+(x-42)+' '+(y-15)+' '+(x+51)+' '+(y-10)+' '+(x+70)+' '+y+'L'+(x+34)+' 632 '+(x-26)+' 655Z','#2e4354');ledge(g,x,y,145,i<=progress);if(i<=progress)crystal(g,x-43,y-5,.38,'#8ee2e4',true)}
}
export function paintRapids(g,t,offset){
 // Long turbulent streaks, circular eddies and bright foam travel in world
 // space under the raft. The falls do not cover the navigable foreground.
 g.save();
 for(let j=0;j<44;j++){const speed=95+(j%4)*50,x=((j*157-t*.001*speed-offset*130)%1170+1170)%1170-85,y=306+(j*67)%345,len=15+(j%5)*14;stroke(g,'M'+(x-len)+' '+y+'Q'+x+' '+(y+Math.sin(j)*5)+' '+(x+len)+' '+(y+2),j%6===0?'#dffdf68b':'#8fd9e154',1+(j%3)*.6)}
 for(const [x,y,s] of [[895,282,1],[940,290,.7]]){glow(g,x,y,110*s,'#93dcf12f');for(let j=0;j<5;j++){const u=(t*.001*(.9+j*.2))%1;oval(g,x+Math.sin(j*4)*34*s,y+u*95*s,(15+u*34)*s,2+s,'#d3fff3'+Math.round((1-u)*95).toString(16).padStart(2,'0'))}}
 g.restore()
}
export function drawGate(g,unlocked,t,complete=false){
 g.save();
 // Actual arch and opening. The walls carry the six inlaid glyphs.
 path(g,'M220 512L220 288Q220 91 500 78Q780 91 780 288V512H669V290Q669 171 500 169Q331 171 331 290V512Z','#52606d');
 path(g,'M220 512L220 288Q220 91 500 78Q780 91 780 288V512H747V286Q747 117 500 105Q253 117 253 286V512Z','#6e8791');
 path(g,'M331 512V290Q331 171 500 169Q669 171 669 290V512Z',complete?'#e1bd7b':'#101d30');
 glow(g,500,330,complete?260:112,complete?'#fff0ba95':'#e7ab5c18');
 if(!complete){path(g,'M349 512V295Q352 187 500 184Q649 187 651 295V512Z','#273548');stroke(g,'M500 186V512','#69949b70',3);for(let j=0;j<6;j++)stroke(g,'M'+(358+j*47)+' 308V506','#8299a52b',3)}
 for(let i=0;i<6;i++){const a=Math.PI+(i+1)*Math.PI/7,x=500+236*Math.cos(a),y=305+205*Math.sin(a);g.save();g.translate(x,y);g.rotate(a+Math.PI/2);path(g,'M-19 0L0 -29 19 0 0 28Z',i<unlocked?'#ffe5a0':'#344757');stroke(g,'M-19 0L0 -29 19 0 0 28Z',i<unlocked?'#fff6ce':'#849cac',2);if(i<unlocked)glow(g,0,0,57,'#ffe5a065');g.restore()}
 ledge(g,500,524,545,true);
 for(const [x,s] of [[165,.8],[835,.88]])crystal(g,x,510,s,'#bf9ded',true);
 g.restore()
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
