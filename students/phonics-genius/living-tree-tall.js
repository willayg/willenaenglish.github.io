
export const TEMPLE_W=1900,TEMPLE_H=1180;
export const SURFACES=[
 {
  "id": "root",
  "points": [
   [
    0,
    1005
   ],
   [
    190,
    993
   ],
   [
    420,
    987
   ],
   [
    600,
    975
   ],
   [
    730,
    975
   ],
   [
    960,
    988
   ],
   [
    1180,
    988
   ],
   [
    1415,
    977
   ],
   [
    1640,
    1001
   ],
   [
    1900,
    1014
   ]
  ]
 },
 {
  "id": "low",
  "points": [
   [
    95,
    793
   ],
   [
    180,
    770
   ],
   [
    350,
    764
   ],
   [
    480,
    782
   ],
   [
    635,
    802
   ],
   [
    785,
    816
   ],
   [
    845,
    803
   ]
  ]
 },
 {
  "id": "left",
  "points": [
   [
    245,
    600
   ],
   [
    360,
    572
   ],
   [
    535,
    568
   ],
   [
    645,
    585
   ],
   [
    765,
    605
   ],
   [
    855,
    622
   ]
  ]
 },
 {
  "id": "high",
  "points": [
   [
    725,
    425
   ],
   [
    810,
    398
   ],
   [
    996,
    393
   ],
   [
    1078,
    408
   ],
   [
    1150,
    420
   ]
  ]
 },
 {
  "id": "right",
  "points": [
   [
    1040,
    553
   ],
   [
    1140,
    529
   ],
   [
    1270,
    510
   ],
   [
    1450,
    518
   ],
   [
    1650,
    546
   ],
   [
    1790,
    525
   ]
  ]
 },
 {
  "id": "crown",
  "points": [
   [
    1080,
    252
   ],
   [
    1190,
    231
   ],
   [
    1400,
    222
   ],
   [
    1530,
    239
   ],
   [
    1610,
    222
   ]
  ]
 },
 {
  "id": "rootstep",
  "points": [
   [
    405,
    890
   ],
   [
    475,
    873
   ],
   [
    550,
    875
   ],
   [
    620,
    890
   ]
  ]
 },
 {
  "id": "weststep",
  "points": [
   [
    555,
    702
   ],
   [
    625,
    682
   ],
   [
    715,
    686
   ],
   [
    780,
    697
   ]
  ]
 },
 {
  "id": "midstep",
  "points": [
   [
    790,
    523
   ],
   [
    850,
    509
   ],
   [
    930,
    507
   ],
   [
    995,
    521
   ]
  ]
 },
 {
  "id": "crownstep",
  "points": [
   [
    1005,
    331
   ],
   [
    1065,
    320
   ],
   [
    1130,
    322
   ],
   [
    1200,
    331
   ]
  ]
 },
 {
  "id": "eaststep",
  "points": [
   [
    1330,
    681
   ],
   [
    1410,
    664
   ],
   [
    1500,
    666
   ],
   [
    1600,
    681
   ]
  ]
 },
 {
  "id": "eastlow",
  "points": [
   [
    1270,
    839
   ],
   [
    1385,
    827
   ],
   [
    1500,
    831
   ],
   [
    1560,
    848
   ]
  ]
 }
];
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export function surfacePoint(id,x){const s=SURFACES.find(s=>s.id===id);x=clamp(x,s.points[0][0],s.points.at(-1)[0]);for(let i=1;i<s.points.length;i++){const [a,b]=s.points[i-1],[c,d]=s.points[i];if(x<=c)return {x,y:b+(d-b)*(x-a)/(c-a),p:id}}return{x,y:s.points.at(-1)[1],p:id}}
export const TEMPLE_POINTS=[surfacePoint('low',282),surfacePoint('left',490),surfacePoint('high',910),surfacePoint('right',1390),surfacePoint('crown',1380),surfacePoint('root',665),surfacePoint('root',1220)];
export const TEMPLE_START=surfacePoint('low',395);
export function templeHeight(x){return surfacePoint('root',x).y}
export function nearestSurface(x,y){return SURFACES.map(s=>surfacePoint(s.id,x)).map(p=>({p,d:Math.hypot((p.x-x)*1.3,p.y-y)})).sort((a,b)=>a.d-b.d)[0].p}
const links=[
 [
  "root",
  515,
  "rootstep",
  515
 ],
 [
  "rootstep",
  515,
  "low",
  495
 ],
 [
  "low",
  675,
  "weststep",
  675
 ],
 [
  "weststep",
  655,
  "left",
  640
 ],
 [
  "left",
  826,
  "midstep",
  850
 ],
 [
  "midstep",
  868,
  "high",
  870
 ],
 [
  "high",
  1100,
  "crownstep",
  1100
 ],
 [
  "crownstep",
  1175,
  "crown",
  1190
 ],
 [
  "high",
  1100,
  "right",
  1160
 ],
 [
  "right",
  1420,
  "eaststep",
  1420
 ],
 [
  "eaststep",
  1430,
  "eastlow",
  1430
 ],
 [
  "eastlow",
  1390,
  "root",
  1390
 ],
 [
  "midstep",
  985,
  "right",
  1040
 ]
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


export function paintTemple({bake=false,onlyDoor=null}={}){
const path=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
const stroke=(d,c,w=1,a='')=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}`);
const ell=(x,y,rx,ry,c,o=1,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}" ${a}/>`;
const circ=(x,y,r,c,o=1,a='')=>ell(x,y,r,r,c,o,a);
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const g=(x,y,sc,b,ex='')=>`<g transform="translate(${x} ${y}) scale(${sc})" ${ex}>${b}</g>`;
const R=n=>{let v=Math.sin(n*72.61+3.74)*47849.234;return v-Math.floor(v)};
const grad=(id,stops,axis='x1="0" y1="0" x2="0" y2="1"')=>`<linearGradient id="${id}" ${axis}>${stops.map(([n,c])=>`<stop offset="${n}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const rad=(id,c,o)=>`<radialGradient id="${id}"><stop stop-color="${c}" stop-opacity="${o}"/><stop offset=".38" stop-color="${c}" stop-opacity="${o*.54}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const txt=(x,y,t,n,c)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-size="${n}" font-weight="650" fill="${c}">${t}</text>`;
const glyphs=['ABC','a e i o u','a–e · ee · oa','sh · bl · str','···','',''];
const accent=['#8be6cf','#f4be91','#ea99bd','#8ddce5','#b7b4cb','#efc999','#a1e7b7'];
const radx=[69,76,86,79,65,47,48],rady=[73,75,83,76,67,48,48];
let s=`<defs>${grad('treeSky',[[0,'#584e71'],[.36,'#a77789'],[.72,'#e8ad93'],[1,'#f2cead']])}${grad('treeTrunk',[[0,'#42726f'],[.28,'#68928a'],[.46,'#436c72'],[.74,'#31495d'],[1,'#263951']],'x1="0" y1="0" x2=".95" y2=".38"')}${grad('treeBranch',[[0,'#739c88'],[.22,'#548780'],[.58,'#355967'],[1,'#263e55']])}${grad('treeGrain',[[0,'#b7bb9a'],[.37,'#75a595'],[1,'#385e6d']],'x1="0" y1="0" x2="1" y2=".7"')}${grad('treePool',[[0,'#6b9e9b'],[.27,'#417683'],[.63,'#294e68'],[1,'#26374e']])}${grad('leafCoral',[[0,'#feb68c'],[.35,'#e89577'],[.74,'#c25f79'],[1,'#785270']])}${grad('leafAmber',[[0,'#ffe1a7'],[.36,'#f0b075'],[.74,'#ce796a'],[1,'#946274']])}${grad('leafTeal',[[0,'#b4e8ce'],[.36,'#69c7b4'],[.74,'#429397'],[1,'#416d80']])}${grad('leafRose',[[0,'#ffb4b2'],[.44,'#dd889d'],[1,'#8f617d']])}${grad('doorVoid',[[0,'#212e44'],[.6,'#30485b'],[1,'#47616e']])}${rad('treeSun','#ffe3ae',.76)}${rad('treeHaze','#ffd6b4',.49)}${rad('treeMint','#a0f6db',.64)}${rad('treePeach','#ffca99',.64)}${rad('treeRose','#ffadc4',.64)}${accent.map((c,i)=>rad('treeGateGlow'+i,c,.77)).join('')}${accent.map((c,i)=>grad('treePetal'+i,[[0,c],[.48,['#529897','#b88479','#a56b94','#508b9d','#74738f','#9b8271','#6ea58b'][i]],[1,'#2d4258']])).join('')}</defs>`;
if(Number.isInteger(onlyDoor)&&onlyDoor>=0&&onlyDoor<TEMPLE_POINTS.length)return s+door(TEMPLE_POINTS[onlyDoor],onlyDoor,true);
s+=rect(0,0,1900,1180,'url(#treeSky)')+circ(1555,406,343,'url(#treeSun)')+circ(1555,406,91,'#ffe4b2',.58);
// Hand-drawn distant mountain profiles, each softer than the foreground.
s+=path('M0 555Q74 404 140 425Q230 510 313 379Q372 342 460 435Q583 548 682 439Q783 331 892 440T1130 472Q1230 343 1355 441T1615 445Q1764 357 1900 439V1180H0Z','#ae8498');
s+=path('M0 690Q113 590 205 624Q313 664 398 533Q467 506 583 620Q717 728 815 627T1080 595Q1233 511 1370 631T1595 594Q1780 518 1900 641V1180H0Z','#8b8797');
s+=path('M0 802Q136 677 237 749T457 746Q576 650 715 778T1000 738Q1130 620 1290 773T1550 723Q1690 654 1900 748V1180H0Z','#677d89');
function distant(x,y,sc,k){let b=path('M-41 5Q-15-47-13-124Q-35-169-64-205L-57-213Q-28-186 6-155Q42-185 64-222L75-218Q50-163 20-123Q14-47 40 5Z','#52697a');
b+=path('M0-130Q-61-151-100-207Q-120-242-90-258Q-58-273-29-235Q-33-286-5-299Q32-294 30-247Q63-284 97-259Q120-236 91-202Q55-154 0-130Z',k%2?'#b9979f':'#85b4ad','opacity=".81"');return g(x,y,sc,b,'opacity=".48"')}
for(const a of [[52,966,1.78,1],[265,981,1.12,2],[485,885,.94,1],[681,900,.78,0],[1280,925,.8,1],[1590,984,1.55,0],[1870,1000,1.91,1]])s+=distant(...a);
s+=`<g class="tree-haze-drift">${ell(281,730,520,125,'url(#treeHaze)',.61)}${ell(1470,755,537,151,'url(#treeHaze)',.65)}</g>`;
// branching trunk is deliberately asymmetric, with deep smooth timber grain and irregular shoulders.
const trunk='M288 1030Q498 994 633 932Q725 880 758 802Q821 685 792 558Q755 426 753 316Q745 211 706 143Q650 72 670-80H785Q802 71 874 143Q937 167 979 107Q1036 33 1020-80H1142Q1178 67 1136 159Q1078 251 1087 337Q1116 434 1113 532Q1096 667 1157 793Q1256 957 1599 1022Q1437 1059 1300 1017Q1192 995 1092 1015Q997 1050 895 1017Q798 996 681 1028Q476 1052 288 1030Z';
s+=path(trunk,'url(#treeTrunk)')+path('M288 1030Q499 994 633 932Q725 880 758 802Q821 685 792 558Q755 426 753 316Q745 211 706 143Q650 72 670-80H719Q708 76 785 205Q831 299 831 427Q843 551 860 644Q878 765 814 858Q716 990 460 1038Z','#83a48d','opacity=".37"');
s+=path('M974 106Q1036 33 1020-80H1066Q1090 42 1047 133Q986 239 1001 348Q1027 465 1007 580Q979 738 1061 862Q1143 977 1300 1017Q1437 1059 1599 1022Q1424 1010 1280 919Q1151 819 1110 692Q1082 600 1113 532Q1116 434 1087 337Q1078 251 1136 159Q1178 67 1142-80H1102Q1122 37 1054 123Q1022 156 974 106Z','#29455b','opacity=".48"');
const grain=['M429 1020Q680 946 780 820Q862 690 809 502Q776 376 785 260Q787 161 730 82','M542 1020Q778 930 849 803Q902 675 868 540Q836 382 860 292','M671 1016Q861 945 921 786Q961 643 914 518Q881 418 919 269Q954 171 1001 130','M784 1015Q961 926 988 799Q1008 663 974 527Q953 401 980 327Q1018 220 1039 178','M920 1019Q1011 947 1036 862Q1067 742 1047 658Q1033 558 1077 451','M1108 1008Q1080 948 1091 869Q1105 795 1088 721','M1221 1013Q1175 981 1140 927Q1115 878 1125 849','M1429 1024Q1274 977 1230 922','M762 221Q758 176 734 140','M1079 190Q1093 161 1102 110'];
for(let i=0;i<grain.length;i++){s+=stroke(grain[i],'#274456',i%3===0?7:4,'opacity=".48"')+stroke(grain[i],'url(#treeGrain)',i%3===0?2.7:1.55,'opacity=".56" transform="translate(-5 -1)"')}
// The great right bough is a structural limb, not a decoration. It supports the two higher shelves.
s+=path('M1065 610Q1132 472 1238 360Q1349 256 1403 125L1453 89Q1483 52 1485 0H1551Q1552 68 1507 139Q1468 242 1394 315Q1210 531 1161 690Q1121 684 1065 610Z','url(#treeTrunk)')+
path('M1072 603Q1143 469 1238 360Q1349 256 1403 125L1453 89Q1483 52 1485 0H1509Q1485 125 1410 239Q1285 381 1237 469Q1140 611 1161 690Q1120 684 1072 603Z','#638e84','opacity=".56"')+
stroke('M1123 620Q1151 498 1315 325Q1407 220 1461 133Q1505 80 1514 8','#b4b69a',2.6,'opacity=".47"');
const tops=id=>SURFACES.find(x=>x.id===id).points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
function limb(id,tail,shadow,grainline,depth=1){let d=tops(id)+tail;s+=path(d,'url(#treeBranch)');if(shadow)s+=path(shadow,'#29495c','opacity=".55"');if(grainline)s+=stroke(grainline,'url(#treeGrain)',2.1,'opacity=".57"');}
limb('low','Q886 764 899 716Q903 782 860 856Q806 894 712 874Q601 839 501 831Q386 811 302 817Q179 818 95 793Z','M95 793Q203 821 302 817Q385 810 501 831Q604 840 712 874Q817 899 860 856Q807 872 714 853Q601 824 505 815Q321 785 95 793Z','M132 801Q215 800 329 793Q469 806 584 825Q771 860 839 843');
limb('left','Q892 593 920 548Q901 642 841 668Q789 682 707 651Q613 620 538 612Q402 596 299 611Q269 609 245 600Z','M245 600Q349 592 440 588Q528 593 613 614Q748 654 841 653Q873 634 893 605Q871 658 841 668Q782 681 707 651Q612 620 538 612Q402 596 299 611Z','M278 604Q390 591 505 590Q612 600 713 636Q811 663 868 634');
limb('high','Q1177 421 1190 396Q1168 447 1094 454Q1018 436 949 438Q840 457 725 425Z','M725 425Q838 443 943 423Q1007 421 1096 440Q1158 439 1190 396Q1168 447 1094 454Q1018 436 949 438Q840 457 725 425Z','M761 434Q862 441 945 420Q1039 419 1120 439');
limb('right','Q1741 587 1654 597Q1558 604 1478 561Q1391 547 1308 564Q1182 585 1111 606Q1074 603 1015 585Q1031 563 1040 553Z','M1015 585Q1074 603 1111 606Q1182 585 1308 564Q1391 547 1478 561Q1558 604 1654 597Q1741 587 1790 525Q1740 569 1654 577Q1558 584 1478 547Q1390 533 1305 548Q1154 576 1015 585Z','M1080 572Q1204 545 1324 540Q1399 529 1477 546Q1648 603 1755 559');
limb('crown','Q1562 271 1487 266Q1378 259 1312 281Q1190 308 1080 252Z','M1080 252Q1190 289 1312 267Q1378 245 1487 251Q1562 256 1610 222Q1562 271 1487 266Q1378 259 1312 281Q1190 308 1080 252Z','M1105 262Q1203 285 1311 260Q1433 244 1521 259');
// Full connected fork branches behind the shorter walking ledges.
s+=path('M1083 640Q1186 672 1276 681Q1344 688 1410 664Q1500 666 1600 681Q1574 709 1504 724Q1425 736 1300 725Q1181 713 1129 693Z','url(#treeBranch)')+
path('M1093 812Q1193 838 1270 839L1385 827Q1485 832 1560 848Q1529 887 1441 903Q1355 894 1265 877Q1182 864 1132 857Z','url(#treeBranch)')+
path('M715 699Q765 658 819 612Q850 627 837 679Q814 748 730 772Q660 776 621 730Z','url(#treeBranch)')+
path('M543 893Q616 886 682 853Q728 819 753 780Q751 849 706 902Q642 949 569 943Z','url(#treeBranch)');
// smaller branch landings curl into neighboring boughs.
limb('rootstep','Q680 889 739 850Q708 920 616 934Q500 938 405 890Z',null,'M433 904Q543 911 618 910Q666 894 707 881');
limb('weststep','Q833 674 868 637Q836 721 783 741Q692 729 627 729Q584 726 555 702Z',null,'M576 711Q659 707 713 710Q795 726 832 680');
limb('midstep','Q1048 516 1091 487Q1047 558 976 561Q876 554 790 523Z',null,'M816 537Q905 536 975 542Q1030 542 1065 512');
limb('crownstep','Q1249 327 1287 292Q1253 359 1196 367Q1075 370 1005 331Z',null,'M1031 342Q1131 352 1203 344Q1231 339 1261 316');
limb('eaststep','Q1632 673 1661 647Q1621 724 1571 715Q1420 715 1330 681Z',null,'M1358 693Q1454 700 1577 700Q1615 685 1640 668');
limb('eastlow','Q1595 841 1627 815Q1579 890 1500 887Q1365 885 1270 839Z',null,'M1296 851Q1403 865 1488 867Q1560 870 1601 839');
// Secondary structural roots fill the visible joints rather than stopping in blank air.
s+=path('M489 907Q645 952 733 895Q796 851 835 808Q804 899 720 950Q646 983 563 980Q538 944 489 907Z','#355967')+path('M656 720Q752 772 801 710Q832 661 835 617Q855 716 781 769Q713 769 656 720Z','#355b69')+
path('M957 550Q1018 616 1119 570Q1167 534 1194 484Q1179 581 1104 619Q1033 634 957 550Z','#335461')+
path('M1109 692Q1238 734 1337 720Q1456 742 1550 703Q1505 750 1404 759Q1234 748 1144 720Z','#345663')+
path('M1130 858Q1254 903 1378 891Q1459 905 1510 889Q1468 923 1374 925Q1223 909 1164 876Z','#345663');
for(const d of ['M521 918Q639 954 737 890','M677 724Q743 741 797 702','M981 564Q1074 593 1140 554','M1471 727Q1350 752 1243 724','M1411 903Q1346 915 1240 888'])s+=stroke(d,'#9fb59b',1.6,'opacity=".39"');
// structural shoots rise out of each branch and grow around the portal cavity.
const stemShapes=[
'M110 792Q184 768 192 698Q187 646 181 609Q163 548 194 491L177 438 195 435Q220 491 234 493Q265 457 305 451L334 421 347 437Q314 478 305 516Q348 565 352 640Q351 712 412 755Q450 775 478 782Q408 797 360 757Q322 739 290 735Q247 737 220 774Q169 798 110 792Z',
'M288 591Q379 573 397 504Q389 446 373 410Q357 337 397 289L385 232 406 232Q425 284 443 300Q479 257 525 228L537 242Q487 295 491 326Q553 354 571 422Q586 503 645 584Q603 595 560 564Q519 536 485 537Q432 548 403 574Q340 596 288 591Z',
'M740 425Q795 401 811 342Q809 282 786 237Q772 165 819 122L806 70 831 64Q859 122 869 130Q914 95 929 57L951 62Q936 127 932 151Q1008 180 1016 258Q1008 353 1077 407Q1004 440 966 398Q918 367 881 370Q824 373 793 410Z',
'M1190 526Q1252 510 1270 465Q1275 416 1244 366Q1220 307 1256 267L1247 209 1266 210Q1286 265 1305 278Q1334 244 1369 241L1391 222 1408 235Q1380 265 1382 297Q1465 326 1473 399Q1484 466 1567 535Q1510 540 1460 507Q1420 479 1385 481Q1344 485 1313 515Z',
'M1175 234Q1248 220 1265 174Q1266 116 1246 95Q1230 59 1255 24L1250-20H1278Q1280 17 1298 25Q1326 3 1350-20H1386Q1357 26 1360 46Q1418 72 1437 127Q1452 185 1500 233Q1445 245 1412 221Q1366 196 1335 208Q1277 235 1220 239Z'
];
const stemLines=['M172 778Q213 741 219 648Q208 549 237 500','M346 581Q411 548 433 475Q423 388 418 348Q421 313 456 289','M781 412Q832 381 842 313Q823 230 842 176Q858 143 888 133','M1230 520Q1292 486 1302 428Q1278 357 1284 315Q1290 286 1316 270','M1210 229Q1299 201 1304 153Q1274 94 1301 47'];
for(let i=0;i<stemShapes.length;i++){s+=path(stemShapes[i],'url(#treeTrunk)')+stroke(stemLines[i],'#8ab09c',6,'opacity=".66"')+stroke(stemLines[i],'#d4c4a0',1.3,'opacity=".51" transform="translate(-3 0)"')}
// utility chambers tucked into old roots.
s+=path('M470 985Q553 967 568 919Q582 872 624 857Q680 831 721 876Q745 916 752 944Q773 969 837 984Q777 990 726 964Q678 950 631 960Q569 985 470 985Z','url(#treeTrunk)')
+path('M1025 993Q1103 964 1124 925Q1138 867 1185 857Q1243 841 1289 883Q1314 911 1314 944Q1341 974 1404 983Q1353 992 1292 963Q1234 951 1190 968Q1112 992 1025 993Z','url(#treeTrunk)');
// Round living doors. The rim is wood, the surface a soft iris of overlapping leaves.
function door(p,i,overlayOnly=false){
 const {x,y}=p,rx=radx[i],ry=rady[i],cy=y-ry-6,c=accent[i];
 let b=path(`M${x-rx*1.71} ${y+7}Q${x-rx*1.29} ${y-12} ${x-rx*1.13} ${cy+ry*.15}Q${x-rx*1.24} ${cy-ry*.89} ${x-rx*.5} ${cy-ry*1.15}Q${x-rx*.05} ${cy-ry*1.33} ${x+rx*.43} ${cy-ry*1.14}Q${x+rx*1.12} ${cy-ry*.96} ${x+rx*1.13} ${cy+ry*.07}Q${x+rx*1.2} ${y-14} ${x+rx*1.67} ${y+6}Q${x} ${y+16} ${x-rx*1.71} ${y+7}Z`,'url(#treeTrunk)');
 b+=path(`M${x-rx*1.64} ${y+5}Q${x-rx*1.24} ${y-13} ${x-rx*1.13} ${cy+ry*.1}Q${x-rx*1.25} ${cy-ry*.85} ${x-rx*.57} ${cy-ry*1.12}Q${x-rx*.3} ${cy-ry*1.19} ${x-rx*.08} ${cy-ry*1.2}Q${x-rx*.98} ${cy-ry*.7} ${x-rx*.94} ${cy+ry*.02}Q${x-rx*.85} ${y-10} ${x-rx*.93} ${y+8}Z`,'#82ab95','opacity=".53"');
 const rim=`M${x} ${cy-ry*1.06}C${x+rx*.61} ${cy-ry*1.08} ${x+rx*1.06} ${cy-ry*.61} ${x+rx*1.05} ${cy}C${x+rx*1.06} ${cy+ry*.62} ${x+rx*.56} ${cy+ry*1.05} ${x} ${cy+ry*1.03}C${x-rx*.62} ${cy+ry*1.04} ${x-rx*1.05} ${cy+ry*.61} ${x-rx*1.06} ${cy}C${x-rx*1.07} ${cy-ry*.62} ${x-rx*.55} ${cy-ry*1.04} ${x} ${cy-ry*1.06}Z`;
 b+=path(rim,'#293e50','stroke="#b4b092" stroke-width="3.2"')+ell(x,cy,rx*.94,ry*.94,'url(#doorVoid)');
 b+=stroke(`M${x-rx*.94} ${cy+ry*.23}Q${x-rx*1.06} ${cy-ry*.65} ${x-rx*.24} ${cy-ry*1.02}Q${x+rx*.45} ${cy-ry*1.1} ${x+rx*.86} ${cy-ry*.49}`,'#e1c89e',2,'opacity=".62"');
 // animation lives on seven independent, clipped translucent petal groups. 
 if(overlayOnly)b='';
 b+=`<g data-tree-door="${i}" transform="translate(${x} ${cy})"><defs><clipPath id="treeIris${i}"><ellipse rx="${rx*.91}" ry="${ry*.91}"/></clipPath></defs><ellipse class="tree-door-aura" rx="${rx*1.52}" ry="${ry*1.54}" fill="url(#treeGateGlow${i})" opacity=".32"/><g clip-path="url(#treeIris${i})"><ellipse rx="${rx}" ry="${ry}" fill="url(#doorVoid)"/><ellipse class="tree-door-core" rx="${rx*.94}" ry="${ry*.94}" fill="url(#treeGateGlow${i})" opacity=".52"/>`;
 if(i!==4){
  for(let j=0;j<6;j++){const rr=(rx+ry)/2;b+=`<g transform="rotate(${j*60})"><g class="tree-iris-petal" style="--petal-rise:${rr*.9}px;--petal-delay:${j*.025}s">${path(`M0 1Q${-rr*.22} ${-rr*.19} ${-rr*.47} ${-rr*.76}Q0 ${-rr*1.03} ${rr*.47} ${-rr*.76}Q${rr*.38} ${-rr*.19} 0 1Z`,'url(#treePetal'+i+')','opacity=".71"')}${stroke(`M0 0Q${-rr*.1} ${-rr*.39} 0 ${-rr*.87}`,c,1.2,'opacity=".58"')}${stroke(`M0 ${-rr*.36}q${rr*.16} ${-rr*.07} ${rr*.26} ${-rr*.23}M0 ${-rr*.36}q${-rr*.18} ${-rr*.05} ${-rr*.28} ${-rr*.22}`,c,.85,'opacity=".35"')}</g></g>`}
  b+=ell(0,0,rx*.72,ry*.72,'url(#doorVoid)',.56,'class="tree-door-veil"')+ell(0,0,rx*.56,ry*.55,'url(#treeGateGlow'+i+')',.64,'class="tree-door-veil"');
 }else{b+=stroke(`M0 ${-ry*.89}v${ry*1.78}M${-rx*.78} ${ry*.22}Q0 ${ry*.47} ${rx*.78} ${ry*.22}`,'#78828c',1.8,'opacity=".55"')}
 b+='<g class="tree-door-sign">';
 if(i===5)b+=path('M-20-14Q-10-18 0-10Q10-18 20-14V12Q10 9 0 15Q-10 9-20 12Z','none','stroke="#ffdfb6" stroke-width="2.5" stroke-linejoin="round"')+stroke('M0-10V14','#ffdfb6',2);
 else if(i===6)b+=path('M0 3Q-22-2-22-23Q0-22 0 3ZM0 8Q2-14 22-18Q22 3 0 8Z','#caf2cc')+stroke('M0 20V-4','#caf2cc',2.8);
 else if(i===2)b+=txt(0,-10,'a–e',30,'#fff2d3')+txt(0,22,'ee · oa',26,'#fff2d3');
 else if(i===3)b+=txt(0,-10,'sh · bl',26,'#fff2d3')+txt(0,22,'str',30,'#fff2d3');
 else b+=txt(0,8,glyphs[i],i===0?30:i===4?28:Math.min(25,rx*1.55/glyphs[i].length*1.74),i===4?'#c7bdc0':'#fff2d3');
 b+='</g></g></g>';
 return b;
}
TEMPLE_POINTS.forEach((p,i)=>{s+=door(p,i)});
// Scarred bark around the major forks: irregular grain, knots and small broken shoots.
for(const [x,y,sc,k] of [[789,807,1.1,1],[819,637,.9,3],[1051,541,.86,4],[1155,720,1.2,5],[1230,866,1.1,7],[1063,418,.74,8],[1394,251,.7,11]]){
 let b=path('M-44 0Q-21-12-10-38Q-7-8 12 4Q26 12 45 9Q11 29-13 19Q-31 12-44 0Z','#2c4e5d','opacity=".57"')+stroke('M-35 4Q-19 16 0 13Q18 8 29 7M-16-20Q-13-3 0 2','#a1af91',1.8,'opacity=".48"');
 if(k%2)b+=path('M-18 9q-6-15 6-25q14-9 22 4q8 12-7 18q-10 6-21 3Z','#253e52','opacity=".65"')+stroke('M-11 7q-7-10 2-14q10-5 14 4','#77938b',1.6);s+=g(x,y,sc,b);
}
 // Moss, engraved scars, soft branch-edge light and layered root floor.
for(const surf of SURFACES.filter(x=>x.id!=='root')){
 let d=tops(surf.id);s+=stroke(d,'#365c63',5.2,'opacity=".74"')+stroke(d,'url(#treeGrain)',2.5,'opacity=".75"');
 for(let j=0;j<surf.points.length-1;j++){const [x,y]=surf.points[j],[xx,yy]=surf.points[j+1];if(xx-x<35)continue;let u=(.17+R(x)*.24),a=x+(xx-x)*u,b=y+(yy-y)*u;s+=stroke(`M${a} ${b-1}q${(xx-x)*.09} -4 ${(xx-x)*.21} ${(yy-y)*.21}`,'#b4c19a',2.5,'opacity=".53"')}
}
s+=path(tops('root')+'V1180H0Z','url(#treeBranch)');
s+=path('M0 1061Q170 1016 337 1043Q479 1094 670 1035Q827 1009 957 1064Q1077 1104 1290 1043T1645 1075Q1770 1038 1900 1060V1180H0Z','#2d4a5d')
+path('M0 1110Q182 1083 360 1110T657 1113Q827 1071 1036 1111T1387 1100Q1648 1074 1900 1114V1180H0Z','url(#treePool)')
+stroke(tops('root'),'url(#treeGrain)',3.4);
for(const d of ['M28 1037Q184 1011 338 1031T639 1018Q760 1010 887 1044','M1010 1056Q1160 1033 1276 1019Q1420 1009 1531 1043T1859 1052'])s+=stroke(d,'#9fb29a',2,'opacity=".42"');
// Crown leaves use individually staggered clusters and soft translucent veins.
function leaf(x,y,l,w,angle,col,vein,op=1){
 let b=path(`M0 0C${-w*.75} ${-l*.21} ${-w*1.12} ${-l*.56} ${-w*.46} ${-l*.82}Q${-w*.16} ${-l*.94} 0 ${-l}Q${w*.67} ${-l*.92} ${w*.77} ${-l*.63}Q${w*.91} ${-l*.3} 0 0Z`,col)+stroke(`M0 0Q${w*.17} ${-l*.52} 0 ${-l*.91}`,vein,1.6,'opacity=".62"');
 for(let j=1;j<6;j++){const yy=-l*j/7,xx=w*.14*Math.sin(j/7*Math.PI);b+=stroke(`M${xx} ${yy}q${w*.25} -${l*.018} ${w*.48} -${l*.09}M${xx} ${yy}q-${w*.26} -${l*.025} -${w*.55} -${l*.09}`,vein,1,'opacity=".34"')}
 return `<g opacity="${op}" transform="translate(${x} ${y}) rotate(${angle})">${b}</g>`;
}
const palette=['url(#leafCoral)','url(#leafTeal)','url(#leafAmber)','url(#leafRose)'];
function canopy(x,y,sc,seed){let b=stroke('M0 0Q-13-62 19-120M0-3Q-56-38-89-95M7-31Q72-45 108-83','#4c6f73',9);const arr=[[-64,-72,113,51,-55],[6,-96,137,63,-12],[51,-90,111,50,32],[94,-72,99,44,65],[-24,-40,71,33,-72]];
for(let k=0;k<arr.length;k++){const [xx,yy,l,w,a]=arr[k];b+=leaf(xx,yy,l*(.88+R(seed+k)*.21),w,a,palette[(seed+k)%4],k%2?'#d1e4c7':'#f7c18f',.96)}
return g(x,y,sc,b,'class="tree-canopy"')}
// The various shoots share a canopy but have distinct branching profiles.
s+=path('M1460 202Q1494 246 1538 269Q1616 308 1681 298L1688 310Q1624 324 1546 297Q1491 270 1462 240Z','url(#treeTrunk)');
for(const q of [[235,501,.74,0],[443,299,.67,1],[884,138,1.04,2],[1258,293,.47,3],[1320,45,.86,2],[740,80,1.51,0],[1080,93,1.45,1],[1518,69,1.23,3],[1681,298,.78,0]])s+=canopy(...q);
// Layered, lower foreground fans frame the pool without looking walkable.
s+=leaf(0,1075,223,91,-40,'url(#leafTeal)','#a3d6bd',.85)+leaf(34,1093,171,69,27,'url(#leafRose)','#eac2a2',.76)+leaf(1886,1110,256,98,44,'url(#leafAmber)','#edc29b',.85)+leaf(1840,1115,162,63,-24,'url(#leafTeal)','#b3e0bc',.83);
function creeper(x,y,len,seed){let b=stroke(`M0 0Q-13 ${len*.22} 3 ${len*.42}T5 ${len*.76}Q7 ${len*.92} -4 ${len}`,'#77aa98',2.5);for(let i=1;i<=5;i++){let k=i/6,Y=len*k,X=Math.sin(i*1.31+seed)*8;b+=leaf(X,Y,12+R(seed+i)*13,5.4,i%2?123:-120,i%2?'#72b6a4':'#97c8aa','#d4d8a7')};b+=circ(-4,len+1,20,seed%2?'url(#treeRose)':'url(#treeMint)',.62)+circ(-4,len+1,3.2,seed%2?'#f3b6be':'#a6f3d7');return g(x,y,1,b)}
for(const q of [[108,800,69,2],[344,813,57,1],[600,840,93,2],[277,611,55,1],[704,648,71,5],[780,430,75,2],[1110,445,90,3],[1190,585,58,2],[1710,583,77,3],[1196,269,52,1],[1488,260,81,0],[533,931,62,3],[1515,885,64,4]])s+=creeper(...q);
function tuft(x,y,sc,k){let b='';for(let j=0;j<4;j++){const ln=16+R(k+j)*20;b+=leaf(0,0,ln,4.2,(j-1.5)*32,j%2?'#4fae9b':'#94c1a4','#c3cdaf',.88)}return g(x,y,sc,b)}
function mushroom(x,y,sc,k){let c=k%2?'#dfa1ac':'#e7b284';let b=stroke('M0 0Q-3-16-2-28','#a4bb9d',3.2)+path('M-23-27Q-17-44-3-45Q14-44 23-29Q17-22 0-24Q-17-22-23-27Z',c)+path('M-23-27Q-13-34 0-33T23-29Q14-22 0-24Q-15-22-23-27Z','#54736d')+ell(0,-29,24,15,k%2?'url(#treeRose)':'url(#treePeach)',.72)+circ(-8,-36,2.1,'#ffe1b1')+circ(6,-38,1.6,'#fbe3bd');return g(x,y,sc,b)}
for(const surf of SURFACES){for(let j=0;j<surf.points.length-1;j++){let x=surf.points[j][0]+(surf.points[j+1][0]-surf.points[j][0])*.41;if(TEMPLE_POINTS.some(p=>p.p===surf.id&&Math.abs(p.x-x)<105))continue;let p=surfacePoint(surf.id,x);s+=tuft(x,p.y-2,.52+R(x)*.47,j);if(j%3===0)s+=mushroom(x+19,p.y-2,.49+R(x+j)*.43,j)}}
for(const [x,y,sc,k] of [[90,1158,1.3,2],[335,1150,.9,7],[599,1141,1,2],[1257,1150,1.2,3],[1588,1156,1,5]])s+=tuft(x,y,sc,k)+mushroom(x+28,y,sc,k);
// Floating pollen and individually falling petals. Transform is on an inner group, not the world-coordinate wrapper.
if(!bake)for(let i=0;i<48;i++){let x=R(i*7+11)*1900,y=40+R(i*3+7)*1060,rr=1.45+R(i+21)*1.7;if(TEMPLE_POINTS.some(p=>Math.abs(p.x-x)<86&&Math.abs(p.y-75-y)<80))continue;let color=i%3?'#b7f3d9':'#ffdbac';s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="tree-fairy-dust" style="--dust-x:${(R(i+58)*52-26).toFixed(1)}px;--dust-y:${(R(i+72)*65-48).toFixed(1)}px;animation-delay:-${(R(i+12)*8).toFixed(1)}s;animation-duration:${(5+R(i+99)*6).toFixed(1)}s">${circ(0,0,rr*6,i%3?'url(#treeMint)':'url(#treePeach)',.62)}${circ(0,0,rr,color,.86)}</g></g>`}
if(!bake)for(let i=0;i<24;i++){let x=40+R(i*17+3)*1820,y=33+R(i*11+5)*840,dy=80+R(i+8)*200,dx=(R(i+33)-.37)*130,col=['#f3b58c','#e99eb0','#c8dac1','#91d5bc'][i%4];s+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="tree-falling-petal" style="--fall-x:${dx.toFixed(1)}px;--fall-y:${dy.toFixed(1)}px;animation-delay:-${(R(i+70)*13).toFixed(1)}s;animation-duration:${(8+R(i+51)*9).toFixed(1)}s">${path('M0-4Q9-5 10 0Q5 6 0 3Q-4 0 0-4Z',col)}${stroke('M0 0q3-1 6 0','#fff1c8',.6,'opacity=".5"')}</g></g>`}
for(let i=0;i<44;i++){let x=R(i*4+14)*1900,y=1120+R(i*5+93)*57,w=16+R(i+9)*63;s+=stroke(`M${x} ${y}q${w*.4} -2 ${w} 0`,i%4===0?'#eeb49d':'#74c6b9',1.4,`opacity=".29" class="tree-water-ripple" style="animation-delay:-${R(i+3)*8}s"`)}
return s.replace(/-?\d+\.\d{4,}/g,n=>String(Math.round(Number(n)*100)/100))
}

export function doorOverlayGeometry(i){const p=TEMPLE_POINTS[i],rx=[69,76,86,79,65,47,48][i],ry=[73,75,83,76,67,48,48][i];if(!p)return null;const cx=p.x,cy=p.y-ry-6,w=rx*3.2,h=ry*3.2;return {x:cx-w/2,y:cy-h/2,w,h,markup:paintTemple({onlyDoor:i})}}
