
export const TEMPLE_W=1900,TEMPLE_H=900;
export const SURFACES=[
 {id:'root', points:[[0,723],[200,705],[480,705],[615,693],[785,693],[1000,710],[1200,710],[1435,691],[1650,704],[1900,721]]},
 {id:'left', points:[[70,494],[175,482],[330,482],[445,494],[540,509],[635,509],[734,520],[795,528]]},
 {id:'upper',points:[[740,382],[815,365],[1000,365],[1090,380],[1140,387]]},
 {id:'right',points:[[1070,515],[1180,496],[1320,496],[1475,510],[1570,540],[1710,540],[1840,522]]},
 {id:'weststep',points:[[385,602],[440,590],[540,596],[600,610]]},
 {id:'midstep',points:[[815,534],[884,522],[990,520],[1060,533]]},
 {id:'eaststep',points:[[1365,610],[1450,600],[1550,614],[1600,630]]}
];
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function surfacePoint(id,x){const s=SURFACES.find(s=>s.id===id);x=clamp(x,s.points[0][0],s.points.at(-1)[0]);for(let i=1;i<s.points.length;i++){const [a,b]=s.points[i-1],[c,d]=s.points[i];if(x<=c)return {x,y:b+(d-b)*(x-a)/(c-a),p:id}}return{x,y:s.points.at(-1)[1],p:id}}
export const TEMPLE_POINTS=[surfacePoint('left',244),surfacePoint('left',580),surfacePoint('upper',919),surfacePoint('right',1270),surfacePoint('right',1650),surfacePoint('root',645),surfacePoint('root',1200)];
export const TEMPLE_START=surfacePoint('left',365);
export function templeHeight(x){return surfacePoint('root',x).y}
export function nearestSurface(x,y){return SURFACES.map(s=>surfacePoint(s.id,x)).map(p=>({p,d:Math.hypot((p.x-x)*1.3,p.y-y)})).sort((a,b)=>a.d-b.d)[0].p}
const links=[
 ['root',475,'weststep',475],['weststep',525,'left',550],
 ['left',785,'midstep',840],['midstep',903,'upper',850],
 ['midstep',1050,'right',1120],['upper',1125,'right',1190],
 ['right',1480,'eaststep',1480],['eaststep',1500,'root',1500]
];
export function routeTree(from,to){
 from=surfacePoint(from.p||nearestSurface(from.x,from.y).p,from.x);to=surfacePoint(to.p||nearestSurface(to.x,to.y).p,to.x);
 if(from.p===to.p)return [{...to,jump:false}];
 // Search the small, connected graph using the actual walking/jump distance.
 const queue=[{at:from,cost:0,route:[],seen:[from.p]}];let best=null;
 while(queue.length){queue.sort((a,b)=>a.cost-b.cost);const q=queue.shift();if(best&&q.cost>=best.cost)continue;if(q.at.p===to.p){const cost=q.cost+Math.abs(to.x-q.at.x);if(!best||cost<best.cost)best={cost,route:[...q.route,{...to,jump:false}]};continue}
 for(const l of links){let z=l[0]===q.at.p?l:l[2]===q.at.p?[l[2],l[3],l[0],l[1]]:null;if(!z||q.seen.includes(z[2]))continue;const edge=surfacePoint(z[0],z[1]),land=surfacePoint(z[2],z[3]);queue.push({at:land,cost:q.cost+Math.abs(edge.x-q.at.x)+Math.hypot(land.x-edge.x,land.y-edge.y)*1.3,route:[...q.route,{...edge,jump:false},{...land,jump:true}],seen:[...q.seen,z[2]]})}
 }
 return best?.route||[];
}

export function paintTemple(){
 const path=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
 const stroke=(d,c,w=1,a='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
 const ell=(x,y,rx,ry,c,o=1,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" ${a}/>`;
 const circ=(x,y,r,c,o=1,a='')=>ell(x,y,r,r,c,o,a);
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
 const g=(x,y,sc,b,ex='')=>`<g transform="translate(${x} ${y}) scale(${sc})" ${ex}>${b}</g>`;
 const R=n=>{let v=Math.sin(n*72.61+3.74)*47849.234;return v-Math.floor(v)};
 const grad=(id,stops,axis='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${axis}>${stops.map(([n,c])=>`<stop offset="${n}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const rad=(id,c,o)=>`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".4" stop-color="${c}" stop-opacity="${o*.55}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
 const txt=(x,y,t,n,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="${n}" font-weight="650" fill="${c}">${t}</text>`;
 let s=`<defs>${grad('tg-sky',[[0,'#575675'],[.44,'#ba858d'],[.76,'#eeb197'],[1,'#f6d5ab']])}${grad('tg-trunk',[[0,'#355965'],[.32,'#567c79'],[.54,'#4a686e'],[.78,'#33475c'],[1,'#27394f']],'x1="0" y1="0" x2=".96" y2=".45"')}${grad('tg-branch',[[0,'#7f9a87'],[.22,'#4a7b78'],[.57,'#31545f'],[1,'#21374e']])}${grad('tg-lip',[[0,'#e6b48a'],[.48,'#92c1a0'],[1,'#3b9c9c']],'x1="0" y1="0" x2="1" y2=".6"')}${grad('tg-water',[[0,'#739d9b'],[.23,'#366d79'],[.65,'#234c64'],[1,'#25364c']])}${grad('tg-leaf1',[[0,'#f8bd83'],[.35,'#e69870'],[.7,'#b45e73'],[1,'#655369']])}${grad('tg-leaf2',[[0,'#8ed8c0'],[.4,'#52afa8'],[1,'#376778']])}${grad('tg-leaf3',[[0,'#eda4a0'],[.42,'#d2778a'],[1,'#76546e']])}${rad('tg-sun','#ffe4ba',.69)}${rad('tg-mint','#99f5dc',.68)}${rad('tg-peach','#ffc48d',.66)}${rad('tg-rose','#ff9cbc',.65)}${grad('tg-hole',[[0,'#202c42'],[.58,'#243c50'],[1,'#426269']])}</defs>`;
 s+=rect(0,0,1900,900,'url(#tg-sky)')+circ(1570,270,320,'url(#tg-sun)')+circ(1580,283,95,'#ffe0b4',.48);
 s+=path('M0 405Q52 292 125 307T283 238Q337 232 388 295T540 315Q626 254 697 317T855 337Q1008 228 1140 328T1424 341Q1523 196 1653 286T1900 331V900H0Z','#b68d99');
 s+=path('M0 480Q126 361 238 435T463 430Q568 334 683 438T870 440Q1010 350 1120 438T1400 427Q1570 342 1690 451T1900 415V900H0Z','#8c8797');
 s+=path('M0 563Q125 433 230 508T418 511Q542 437 703 538T1060 504Q1203 427 1350 523T1618 508Q1750 452 1900 516V900H0Z','#697d8b');
 function distant(x,y,sc,k){
  let b=path('M-27 2Q-9-47-8-112Q-25-156-54-186L-49-192Q-17-164 8-145Q31-177 50-216L61-214Q46-167 17-118Q12-41 30 2Z','#536a7b');
  b+=path('M0-130Q-48-150-82-200Q-99-234-77-247Q-51-255-27-225Q-28-267-5-278Q26-274 29-236Q54-262 76-249Q105-234 82-198Q57-159 0-130Z',k%2?'#c09598':'#83ada8','opacity=".8"');
  return g(x,y,sc,b,'opacity=".53"')
 }
 for(const a of [[25,630,1.4,1],[320,644,1.18,2],[450,582,.86,3],[1250,612,.84,4],[1545,623,1.25,2],[1885,690,1.55,1]])s+=distant(...a);
 // Small distant stone remnants are buried into hills, not separate buildings.
 s+=path('M80 643L106 557 126 555 134 601 158 601 159 545 190 541 201 641Z','#69737f','opacity=".59"')+path('M1670 638l22-105 26-5 7 54 28 1 4-35 26-4 26 103Z','#736e80','opacity=".62"');
 s+=ell(285,560,500,150,'url(#tg-sun)',.35)+ell(1500,554,430,160,'url(#tg-sun)',.36);
 // Single continuous ancient tree, a thick trunk spreading into curved roots and broad branches.
 const trunk='M329 750Q464 708 584 657Q739 591 766 491Q778 442 757 384Q721 319 709 241Q696 153 737 77L783-72 1164-78Q1136 28 1158 101Q1169 174 1115 246Q1077 299 1084 393Q1111 492 1181 559Q1294 666 1570 749Q1487 763 1360 744Q1217 717 1136 727Q1017 754 907 744Q774 748 658 761Q474 773 329 750Z';
 s+=path(trunk,'url(#tg-trunk)')+path('M329 750Q463 712 584 657Q739 591 766 491Q778 442 757 384Q721 319 709 241Q696 153 737 77L783-72H842Q783 145 804 258Q821 336 835 398Q861 514 773 617Q673 714 502 751Z','#6c9584','opacity=".58"')
 +path('M1043-48Q1085 97 1045 209Q1003 334 1040 465Q1078 615 1325 713Q1450 750 1570 749Q1484 761 1360 744Q1217 717 1136 727Q1049 688 996 625Q922 524 944 380Q970 238 966 145Q980 35 959-48Z','#263f54','opacity=".46"');
 const furrows=['M468 740Q687 654 739 578Q831 480 803 394Q754 262 760 204','M557 740Q758 661 836 521Q877 406 836 302Q787 201 849 86','M678 741Q851 635 886 522Q913 440 885 323Q852 192 916 49','M784 741Q947 662 949 528Q935 404 951 307Q991 159 965 56','M1020 725Q986 648 997 529Q1010 426 1011 353Q1002 232 1088 100','M1184 713Q1076 652 1058 556Q1038 471 1082 416','M1360 744Q1202 695 1130 609','M817 167Q792 142 798 117'];
 for(let i=0;i<furrows.length;i++)s+=stroke(furrows[i],'#263f54',i%2?5:8,'opacity=".48"')+stroke(furrows[i],'#a8ae8f',1.8,'opacity=".45" transform="translate(-5 -1)"');
 // Curved limb silhouettes: every wide shelf merges into the tree instead of floating.
 const limb1='M70 494Q119 487 175 482H330L445 494 540 509H635L734 520 795 528Q840 504 874 457L905 503Q851 589 740 576Q657 567 559 551Q457 523 343 532Q220 538 159 522Q114 510 70 494Z';
 const limb2='M740 382L815 365H1000L1090 380 1140 387Q1119 410 1095 414L1015 408Q917 443 825 416Q778 396 740 382Z';
 const limb3='M1010 562Q1058 541 1070 515L1180 496H1320L1475 510 1570 540H1710L1840 522Q1797 570 1697 585Q1609 599 1519 560Q1400 530 1287 554Q1135 589 1010 562Z';
 s+=path(limb1,'url(#tg-branch)')+path('M73 494Q167 519 283 510T505 528Q625 549 729 553Q812 563 864 492Q835 558 756 575Q653 575 559 551Q445 523 343 532Q180 540 73 494Z','#233d50','opacity=".57"');
 s+=path(limb3,'url(#tg-branch)')+path('M1010 562Q1141 573 1287 536Q1398 522 1519 550Q1690 598 1840 522Q1797 570 1697 585Q1609 599 1519 560Q1400 530 1287 554Q1135 589 1010 562Z','#223e54','opacity=".54"');
 s+=path(limb2,'url(#tg-branch)');
 s+=path('M385 602L440 590 540 596 600 610Q668 608 720 571L737 597Q662 649 531 637Q427 635 385 602Z','url(#tg-branch)')+path('M815 534L884 522 990 520 1060 533Q1002 565 936 566Q858 567 815 534Z','url(#tg-branch)')+path('M1365 610L1450 600 1550 614 1600 630Q1547 655 1463 649Q1388 646 1365 610Z','url(#tg-branch)');
 // Root fingers that visibly support the two small steps.
 s+=path('M533 634Q636 644 720 608Q681 664 619 685Q585 672 533 634Z','#385866')+path('M1465 649Q1377 626 1305 584Q1344 642 1426 682Z','#385866');
 // Finer curves and scars follow the grain rather than making repeating tiles.
 for(const d of ['M145 512Q255 528 332 512T558 536Q704 574 785 555','M405 608Q486 618 546 621Q633 634 690 607','M801 397Q920 419 1002 392Q1082 400 1119 400','M1104 536Q1221 512 1310 516Q1435 526 1510 547Q1658 588 1788 550','M840 543Q948 556 1028 541','M1389 622Q1478 637 1570 633'])s+=stroke(d,'#a2ad8f',2,'opacity=".49"');

// Secondary trunks are part of the same tree: twisted upwards from the shelf,
// through the hollow and into small branches. Their bases merge with the limb.
const shoots=[
 {d:'M100 495Q138 484 151 444Q159 405 158 353Q153 294 183 248L174 190 195 199Q201 238 215 245Q251 211 285 197L299 214Q241 247 242 281Q277 318 288 388Q301 448 365 483L319 491Q283 472 263 442Q235 425 202 459Q179 480 100 495Z',a:'M156 480Q167 449 170 387Q166 300 194 268Q213 241 224 233',x:209,y:248,k:0},
 {d:'M441 494Q491 483 501 432Q505 395 498 349Q480 290 510 252Q513 205 496 175L516 170Q543 223 537 254Q558 237 591 242L616 214 636 229Q603 259 591 279Q632 307 647 365Q651 445 713 518Q658 517 620 465Q584 450 551 474Q502 508 441 494Z',a:'M485 489Q516 466 526 399Q527 329 522 289Q521 255 544 243',x:540,y:250,k:1},
 {d:'M1110 511Q1164 486 1177 437Q1185 383 1166 331Q1146 277 1181 239L1172 198 1191 190Q1200 231 1205 245Q1228 240 1247 211L1263 215Q1242 251 1239 271Q1311 288 1334 360Q1350 421 1370 462Q1382 490 1420 511Q1380 511 1358 491Q1310 460 1287 451Q1250 456 1226 481Q1184 520 1110 511Z',a:'M1153 504Q1197 466 1204 411Q1187 342 1190 313Q1195 278 1213 255',x:1210,y:252,k:2},
 {d:'M1498 516Q1559 518 1570 470Q1577 434 1571 385Q1552 331 1576 289L1563 245 1581 240Q1597 282 1600 292Q1631 270 1662 275L1687 245 1701 262Q1662 302 1665 319Q1706 347 1714 406Q1713 489 1784 530Q1726 545 1696 499Q1657 478 1638 493Q1588 550 1498 516Z',a:'M1540 526Q1593 505 1599 447Q1595 386 1595 347Q1584 316 1609 292',x:1603,y:292,k:3}
];
for(const t of shoots){s+=path(t.d,'url(#tg-trunk)')+stroke(t.a,'#83a798',6,'opacity=".63"')+stroke(t.a,'#c1c6a6',1.5,'opacity=".53" transform="translate(-4 0)"')}
// Root-level entry chambers actually grow out of the broad roots.
s+=path('M495 705Q559 688 570 657Q569 610 590 585Q634 556 671 584Q706 613 711 655Q719 679 787 695Q722 706 683 680Q634 663 599 690Z','url(#tg-trunk)')+path('M1060 714Q1103 686 1113 642Q1120 594 1162 585Q1214 558 1250 603Q1274 632 1274 663Q1284 689 1360 701Q1305 708 1254 688Q1203 677 1166 698Z','url(#tg-trunk)');

 // Branches sprout tall organic wooden walls around the hollows; these are true extensions of the limb.
 function knot(x,y,rx,ry,col,seed){
  const d=`M${x-rx*1.63} ${y+9} Q${x-rx*1.13} ${y-24} ${x-rx*1.05} ${y-ry*.77} Q${x-rx*1.2} ${y-ry*1.74} ${x-rx*.64} ${y-ry*2.07} Q${x-rx*.33} ${y-ry*2.56} ${x+rx*.15} ${y-ry*2.18} Q${x+rx*.91} ${y-ry*2.14} ${x+rx*1.06} ${y-ry*1.48} Q${x+rx*1.35} ${y-ry*.62} ${x+rx*1.14} ${y-25} Q${x+rx*1.5} ${y+4} ${x+rx*1.69} ${y+12} Q${x} ${y+26} ${x-rx*1.63} ${y+9}Z`;
  let b=path(d,'url(#tg-trunk)')+path(`M${x-rx*1.63} ${y+9}Q${x-rx*1.13} ${y-24} ${x-rx*1.05} ${y-ry*.77}Q${x-rx*1.2} ${y-ry*1.74} ${x-rx*.64} ${y-ry*2.07}Q${x-rx*.33} ${y-ry*2.56} ${x+rx*.15} ${y-ry*2.18}Q${x-rx*.52} ${y-ry*1.89} ${x-rx*.78} ${y-ry*1.04}Q${x-rx*.87} ${y-25} ${x-rx*.95} ${y+9}Z`,'#759b84','opacity=".68"');
  const cy=y-ry-7;
  // Hollow shaped by concentric wood growth, with irregular edges and inlaid amber.
  b+=ell(x,cy,rx*1.09,ry*1.055,'#253c4d')+ell(x,cy,rx*1.016,ry*.99,'#93a88b')+ell(x,cy+1,rx*.945,ry*.94,'url(#tg-hole)');
  b+=stroke(`M${x-rx*.9} ${cy+ry*.35}Q${x-rx*1.15} ${cy-ry*.65} ${x-rx*.27} ${cy-ry}Q${x+rx*.38} ${cy-ry*1.08} ${x+rx*.83} ${cy-ry*.47}`,'#eed6a0',2.3,'opacity=".51"');
  if(seed!==4){b+=ell(x,cy,rx*.9,ry*.9,col,.10)+ell(x,cy,rx*.92,ry*.88,`url(#${seed===2?'tg-rose':seed===1||seed===5?'tg-peach':'tg-mint'})`,.84);}
  else{b+=stroke(`M${x} ${cy-ry*.86}v${ry*1.72}`,'#736d7c',2);b+=stroke(`M${x-rx*.8} ${cy+ry*.22}q${rx*.9} 18 ${rx*1.56} -1`,'#70807a',2,'opacity=".6"')}
  for(let i=0;i<3;i++){let a=-2.7+i*.4;const xx=x+Math.cos(a)*rx*1.06,yy=cy+Math.sin(a)*ry*1.07;b+=circ(xx,yy,2.4,col,.8)}
  b+=stroke(`M${x-rx*1.28} ${y-17}q${rx*.28} ${-ry*.2} ${rx*.21} ${-ry*.63}M${x+rx*1.18} ${y-20}q${-rx*.28} ${-ry*.19} ${-rx*.21} ${-ry*.52}`,'#b3b795',2.1,'opacity=".55"');
  if(seed===5){b+=path(`M${x-22} ${cy-16}q12-5 22 3q10-8 22-3v29q-12-4-22 3q-10-7-22-3Z`,'none','stroke="#ffdcab" stroke-width="2.8" stroke-linejoin="round"')+stroke(`M${x} ${cy-12}v27`,'#ffdcab',2.3)}
  else if(seed===6){b+=stroke(`M${x} ${cy+22}v-24q-1-12-16-18M${x} ${cy+5}q12-15 21-15`,'#b9efce',3.1)+path(`M${x} ${cy-3}q-24-7-23-24q22 0 23 24ZM${x} ${cy+7}q5-23 24-24q-3 22-24 24Z`,'#b9efce')}
  else b+=txt(x,cy+8,['ABC','a e i o u','a–e · ee · oa','sh · bl · str','···'][seed],seed===0?29:seed===4?28:Math.min(24,rx*1.53/(['ABC','a e i o u','a–e · ee · oa','sh · bl · str','···'][seed].length)*1.7),seed===4?'#acabb0':'#fff0c5');
  return b;
 }
 const specs=[[67,74,'#6ce5cb'],[78,76,'#fac189'],[89,82,'#ed93b0'],[78,76,'#80dce0'],[65,68,'#aaa9b5'],[48,49,'#f5ce8e'],[48,49,'#94e2c4']];
 for(let i=0;i<TEMPLE_POINTS.length;i++){const p=TEMPLE_POINTS[i];s+=knot(p.x,p.y,...specs[i],i)}
 // Visible, narrow walking surfaces (not flat UI bars).
 function lip(surf){let d=surf.points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');return stroke(d,'#365d62',7)+stroke(d,'url(#tg-lip)',3.7)+stroke(d,'#e4cd9f',1,'opacity=".48"')}
 for(const v of SURFACES.filter(v=>v.id!=='root'))s+=lip(v);
 // Ground roots tuck beneath the walkable root and behind the pool.
 s+=path('M0 723L200 705H480L615 693H785L1000 710H1200L1435 691 1650 704 1900 721V900H0Z','url(#tg-branch)');
 s+=path('M0 785Q150 754 320 780Q450 816 650 788T1010 790Q1216 820 1450 779T1900 791V900H0Z','#263f55');
 s+=path('M0 816Q136 806 265 827T580 824Q736 796 879 826T1200 815Q1439 795 1590 823T1900 820V900H0Z','url(#tg-water)');
 s+=lip(SURFACES[0]);
s+=path('M0 764Q104 730 194 736Q285 744 376 762Q474 774 545 739Q611 739 665 722Q729 753 870 767Q981 788 1057 755Q1169 723 1213 736Q1328 779 1439 747Q1630 752 1900 765L1900 805Q1624 792 1478 809Q1369 832 1221 796Q1111 767 1037 805Q946 826 860 810Q709 791 640 777Q530 807 397 801Q231 775 0 798Z','#32596a','opacity=".65"')+
stroke('M30 775Q160 744 280 769T501 778Q570 754 630 749M1050 782Q1167 739 1240 765T1477 777Q1600 760 1760 781','#82a895',2.2,'opacity=".47"');

 // Canopy: large varied shapes, with tinted edges and hand-drawn vein fans.
 function leaf(x,y,l,w,angle,col,vein,op=1){
  let b=path(`M0 0C${-w*.75} ${-l*.21} ${-w*1.12} ${-l*.56} ${-w*.46} ${-l*.82}Q${-w*.16} ${-l*.94} 0 ${-l}Q${w*.67} ${-l*.92} ${w*.77} ${-l*.63}Q${w*.91} ${-l*.3} 0 0Z`,col)+stroke(`M0 0Q${w*.17} ${-l*.52} 0 ${-l*.91}`,vein,1.6,'opacity=".62"');
  for(let j=1;j<6;j++){const yy=-l*j/7,xx=w*.14*Math.sin(j/7*Math.PI);b+=stroke(`M${xx} ${yy}q${w*.25} -${l*.018} ${w*.48} -${l*.09}M${xx} ${yy}q-${w*.26} -${l*.025} -${w*.55} -${l*.09}`,vein,1,'opacity=".34"')}
  return `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${angle})">${b}</g>`;
 }
 function canopy(x,y,sc,seed){let b=stroke('M0 0Q-12-69 20-132M0-3Q-84-44-109-106M7-32Q80-52 136-95','#4e686b',12);
 const colors=['url(#tg-leaf1)','url(#tg-leaf2)','url(#tg-leaf3)'];const arr=[[-78,-76,124,61,-47],[4,-108,157,72,-15],[54,-104,129,57,29],[112,-80,122,67,58],[-33,-54,88,40,-76]];
 for(let i=0;i<arr.length;i++)b+=leaf(...arr[i],colors[(seed+i)%3],i%2?'#acdfc2':'#f7c18f',.92);
 return g(x,y,sc,b)}
 s+=canopy(780,185,1.43,0)+canopy(1170,151,1.48,1)+canopy(520,205,1.14,2)+canopy(1480,210,1.24,0);
for(const [x,y,sc,k] of [[205,262,.58,0],[538,267,.48,1],[1210,262,.52,2],[1601,299,.55,1]])s+=canopy(x,y,sc,k);
s+=leaf(609,96,112,48,-51,'url(#tg-leaf3)','#f4c8a2',.72)+leaf(1370,89,147,57,83,'url(#tg-leaf1)','#f9c592',.78);

 // Hanging tendrils and flowers, no lantern frames.
 function creeper(x,y,len,seed){let b=stroke(`M0 0Q-13 ${len*.22} 3 ${len*.42}T5 ${len*.76}Q7 ${len*.92} -4 ${len}`,'#77aa98',2.4);for(let i=1;i<=5;i++){let k=i/6,Y=len*k,X=Math.sin(i*1.31+seed)*8;b+=leaf(X,Y,12+R(seed+i)*13,5.4,i%2?123:-120,i%2?'#72b6a4':'#97c8aa','#d4d8a7')};b+=circ(-4,len+1,21,seed%2?'url(#tg-rose)':'url(#tg-mint)',.66)+circ(-4,len+1,3.4,seed%2?'#f3b6be':'#a6f3d7');return g(x,y,1,b)}
 for(const q of [[97,496,48,2],[355,523,74,8],[685,548,69,2],[855,395,65,5],[1130,418,72,8],[1285,548,74,1],[1787,563,69,5],[899,130,83,2],[1310,160,94,3],[520,165,84,5]])s+=creeper(...q);
 // Fairy-light fungi and a few tufts, rooted into each actual platform.
 function mushroom(x,y,sc,seed){const c=seed%2?'#dfa1ac':'#e7b284',halo=seed%2?'url(#tg-rose)':'url(#tg-peach)';let b=stroke('M0 0Q-5-17-2-29','#9fb8a1',3.5)+path('M-22-28Q-18-44-3-45Q13-46 22-30Q17-22 0-24Q-17-22-22-28Z',c)+path('M-22-28Q-11-34 0-33T22-30Q15-22 0-24Q-15-22-22-28Z','#53716f')+ell(0,-29,26,18,halo,.7)+circ(-8,-36,2.1,'#ffe1b1')+circ(6,-38,1.6,'#fbe3bd');return g(x,y,sc,b)}
 function tuft(x,y,sc,seed){let b='';for(let j=0;j<4;j++){let xx=(j-1.5)*10,ln=17+R(seed+j)*19;b+=leaf(0,0,ln,4.5,xx*2.5,j%2?'#4fae9b':'#94c1a4','#c3cdaf',.9)}return g(x,y,sc,b)}
 for(const surf of SURFACES){for(let j=0;j<surf.points.length-1;j++){let x=surf.points[j][0]+(surf.points[j+1][0]-surf.points[j][0])*.43;if(TEMPLE_POINTS.some(p=>p.p===surf.id&&Math.abs(p.x-x)<104))continue;let p=surfacePoint(surf.id,x);s+=tuft(p.x,p.y-1,.58+R(j+p.x)*.45,j);if(j%2===0)s+=mushroom(p.x+20,p.y,.47+R(x)*.4,j)}}
 for(const [x,y,sc,k] of [[88,867,.9,2],[348,879,1.1,4],[532,858,.84,5],[1183,862,.8,3],[1515,864,1.1,7],[1802,881,1.2,4]]){s+=tuft(x,y,sc,k)+mushroom(x+24,y,sc,k)}
 // Scattered soft motes, not a wall of glowing effects.
 for(let i=0;i<38;i++){let x=35+R(i*7+4)*1830,y=65+R(i*3+8)*732,rr=1.3+R(i+21)*1.8;if(TEMPLE_POINTS.some(p=>Math.abs(p.x-x)<95&&Math.abs(p.y-75-y)<90))continue;s+=circ(x,y,rr*6,i%3?'url(#tg-mint)':'url(#tg-peach)',.62)+circ(x,y,rr,i%3?'#b3efdb':'#ffdab0',.83,`class="tree-mote" style="animation-delay:-${i%7*.7}s"`)}
 for(let i=0;i<36;i++){let x=R(i*4+14)*1900,y=830+R(i*5+93)*63,w=18+R(i+9)*63;s+=stroke(`M${x} ${y}q${w*.4} -2 ${w} 0`,i%4===0?'#eeb49d':'#74c6b9',1.6,'opacity=".28"')}
 return s;
}
