import {createForestTunnels} from './forest-tunnels.js?v=3';
import {createForestGrowth,distantGrowth} from './forest-growth.js?v=3';
// Dormant Sleeping Forest artwork. All silhouettes are vector paths in world
// coordinates; the engine rasterizes them into its bounded static chunk cache.
// Ground-contact geometry remains owned by P/height in sleeping-forest.js.
// Tree limbs and their ornamentation are deliberately separate from future
// grass, blossom and foliage overlay layers.
const path=d=>new Path2D(d),tau=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const inside=(b,l,t,r,d)=>b[0]<=r&&b[2]>=l&&b[1]<=d&&b[3]>=t;
const fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)};
const stroke=(g,p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const paint=(g,d,c)=>fill(g,path(d),c);
const vein=(g,d,c,w=2)=>stroke(g,path(d),c,w);

// Three silhouettes designed as complete trees, not procedural platform props.
const distantForms=[
 'M-48 0Q-23 -71 -19 -202L-27 -350Q-84 -370 -136 -449Q-79 -414 -23 -423L-17 -534Q-63 -584 -82 -684Q-27 -608 -7 -596L8 -795Q27 -688 25 -572Q82 -609 124 -693Q102 -603 37 -535L28 -413Q86 -443 113 -509Q104 -427 34 -380Q21 -180 56 0Z',
 'M-63 0Q-46 -97 -25 -225Q-38 -399 -21 -485Q-82 -528 -115 -612Q-53 -562 -9 -562Q6 -650 -7 -785L9 -842Q31 -744 25 -650Q76 -705 90 -782Q109 -717 38 -620Q21 -542 25 -454Q90 -470 167 -556Q143 -470 44 -412Q35 -161 63 0Z',
 'M-45 0Q-12 -129 -13 -259Q-49 -345 -67 -389Q-97 -414 -137 -480Q-66 -445 -32 -416L-10 -401Q16 -500 1 -614Q-29 -668 -61 -725Q-7 -699 17 -650Q31 -721 27 -832Q57 -758 45 -692Q100 -730 109 -790Q126 -723 50 -652Q44 -530 22 -428Q88 -453 131 -521Q106 -425 27 -386Q17 -147 57 0Z'
].map(path);
const backgroundLayouts=[
 [[-120,1035,1,.94,0],[80,1030,.8,1.2,1],[295,1023,1.02,.98,2],[495,1020,.68,.93,0],[735,1025,1.1,1.16,1],[960,1030,.7,.93,2],[1160,1035,1.2,1.08,0],[1460,1030,.82,.96,2],[1670,1020,.72,1.12,1],[1885,1030,1.12,1.15,0],[2150,1030,.78,1,2],[2420,1030,1,.9,1]],
 [[-150,1070,1.05,1.17,1],[145,1060,.7,1.04,2],[390,1060,1.28,1.2,0],[700,1060,.84,.96,1],[970,1060,1.1,1.25,2],[1300,1070,.94,1.17,0],[1610,1060,.85,1.1,2],[1920,1065,1.1,1.14,1],[2240,1070,1.25,1.2,0]],
 [[-185,1045,1.28,1.4,2],[90,1075,.9,1.12,1],[445,1070,1.3,1.38,2],[795,1070,1,1.2,0],[1200,1070,.95,1.3,1],[1645,1070,1.15,1.23,0],[2080,1070,1.06,1.2,2],[2450,1070,.96,1.3,1]]
];
const mist=['#71899a','#516d7b','#405c67'];
const fineTwigs=[
 path('M-25 -423Q-92 -471 -103 -527M-84 -481l-30 -18M31 -538Q91 -567 104 -617M86 -579l28 -20'),
 path('M-10 -562Q-55 -607 -57 -651M-40 -599l-34 -28M39 -414Q102 -416 143 -469M96 -437l21 -36'),
 path('M-28 -400Q-95 -444 -111 -496M-89 -458l-36 -10M47 -649Q91 -671 119 -714M95 -684l31 -9')
];

// Six carefully shaped foreground silhouettes. Branch attachments below use
// these trunk coordinates: no disconnected nearest-tree support polygons.
const trunks=[
 {b:[-10,-50,245,1050],p:'M18 1034Q59 995 86 961C110 910 118 760 104 646C88 528 90 411 118 315C139 230 130 146 116 54Q139 99 149 189Q164 139 175 83Q190 177 159 257C154 385 133 460 148 592C167 725 150 879 156 945Q176 1000 215 1034Q172 1026 142 1001Q106 1031 18 1034Z',r:'M127 962C141 824 120 747 123 645S99 442 132 330Q147 255 139 191',s:'M151 969Q173 1017 215 1034Q160 1034 141 1007Q112 1031 77 1031Q113 1000 119 965C129 883 124 770 120 704Q153 809 151 969Z',knots:[[128,627,7,17,-.12]]},
 {b:[172,130,410,1050],p:'M172 1035C232 1005 263 942 273 881C288 811 280 711 287 618C293 539 275 473 285 400L306 301Q314 234 291 147Q333 213 332 298C329 390 311 453 333 553C356 638 339 740 334 822Q323 919 358 974Q377 1004 409 1032Q351 1026 323 993Q294 1017 249 1037Q273 1004 277 981Q234 1028 172 1035Z',r:'M292 939Q309 841 306 748C319 632 290 542 309 443Q326 348 318 283',s:'M320 553C348 634 322 746 326 824Q318 927 358 974L409 1032Q354 1022 324 991Q309 958 312 887C309 739 332 638 320 553Z',knots:[[314,715,8,21,.13]]},
 {b:[365,-270,728,1055],p:'M374 1039C451 1018 487 979 508 922C541 833 513 739 529 649C544 560 517 483 506 404C495 317 514 251 526 183C540 80 516 -23 523 -106L545 -254Q557 -123 567 -13C586 82 565 163 576 238C590 316 587 393 577 470C567 561 590 627 588 705C586 806 577 898 611 949Q637 1004 724 1041Q629 1030 588 992Q559 1041 498 1052Q536 1013 539 978Q465 1032 374 1039Z',r:'M520 936C547 836 539 767 555 684C566 584 528 518 543 425C548 329 528 275 548 175C560 93 547 23 543 -49',s:'M570 243C594 337 584 422 568 491C570 570 591 662 584 729C575 850 588 933 624 985L724 1041Q637 1026 587 992Q575 952 568 894C551 772 574 712 562 625C552 546 557 513 556 473Q566 333 570 243Z',knots:[[554,503,11,27,-.13],[557,808,14,27,.1],[544,100,7,17,.12]]},
 {b:[540,-200,820,1050],p:'M538 1037Q607 1009 651 943C681 893 666 793 677 706C687 603 669 548 689 462C708 385 688 304 706 226C720 137 710 37 708 -66L733 -190Q740 -63 739 55C756 146 732 231 746 324C756 419 724 484 730 579C743 680 717 764 734 874Q737 982 818 1032Q750 1020 721 989Q684 1022 638 1040Q660 1005 666 982Q615 1031 538 1037Z',r:'M681 938C705 815 689 774 704 674S686 546 713 460Q739 359 720 256Q724 133 724 0',s:'M738 329C759 417 723 493 730 579C743 680 717 764 734 874Q737 982 818 1032Q760 1024 720 989C711 905 711 841 709 785Q710 678 720 598Q708 519 724 456Z',knots:[[709,572,6,16,.15]]},
 {b:[740,-240,1100,1070],p:'M741 1041Q821 1014 849 961C886 883 866 789 873 690C879 590 903 522 892 432C880 334 886 267 903 188C925 89 905 -6 916 -99L935 -230Q954 -102 956 9C972 109 948 187 954 265C967 355 947 424 963 517C973 620 947 731 960 809C976 906 971 989 1098 1044Q1008 1032 951 995Q916 1037 862 1060Q895 1016 895 980Q841 1031 741 1041Z',r:'M873 963C912 839 887 760 904 664C913 550 921 516 921 428C909 334 916 263 932 178Q944 80 937 -70',s:'M957 268C968 355 947 424 963 517C973 620 947 731 960 809C976 906 971 989 1098 1044Q1008 1032 952 995Q938 951 934 873C920 763 949 660 937 555C927 485 938 364 957 268Z',knots:[[925,433,15,29,-.12],[910,788,11,25,.12],[936,127,7,16,.25]]},
 {b:[1120,-300,1605,1080],p:'M1117 1042Q1204 1011 1279 965C1336 930 1348 838 1351 752C1359 647 1335 573 1357 475C1378 376 1369 287 1389 205C1412 116 1403 -8 1408 -111L1440 -293C1461 -171 1459 -57 1461 49C1484 173 1447 282 1457 389C1468 473 1447 557 1471 650C1488 733 1461 831 1477 915C1490 981 1544 1021 1605 1045Q1517 1035 1453 998Q1402 1038 1329 1061Q1362 1033 1374 983Q1283 1036 1117 1042Z',r:'M1330 965C1391 870 1364 782 1387 673C1399 568 1377 524 1404 421C1422 331 1402 270 1427 174Q1446 63 1434 -82',s:'M1460 389C1473 475 1447 557 1471 650C1488 733 1461 831 1477 915C1490 981 1544 1021 1605 1045Q1517 1035 1453 998C1438 950 1431 880 1437 811C1447 717 1431 660 1429 594Q1439 491 1460 389Z',knots:[[1403,611,15,32,.12],[1424,300,12,25,-.18],[1404,855,15,24,.25]]},
 {b:[1740,-240,2120,1070],p:'M1743 1037Q1837 1005 1880 941C1917 875 1900 787 1920 704C1940 612 1905 540 1926 456C1946 365 1921 293 1942 211Q1970 99 1951 -25L1974 -240Q1996 -132 1997 -35C2017 74 1986 166 1995 250C2005 335 1984 421 1998 504C2014 587 1985 694 2003 787C2015 882 2006 961 2056 1004Q2086 1028 2122 1045Q2054 1043 2004 1000Q1961 1038 1900 1060Q1930 1023 1935 983Q1845 1035 1743 1037Z',r:'M1908 945C1950 866 1929 787 1952 688C1969 594 1938 535 1960 443C1977 359 1950 279 1975 181Q1990 88 1978 -40',s:'M1994 251C2005 335 1984 421 1998 504C2014 587 1985 694 2003 787C2015 882 2006 961 2056 1004L2122 1045Q2054 1043 2004 1000Q1981 925 1981 850C1969 764 1986 677 1972 593Q1969 491 1985 401Z',knots:[[1966,524,10,25,-.15],[1968,839,13,25,.14]]},
 {b:[2060,30,2330,1055],p:'M2061 1039Q2129 1001 2162 925C2194 849 2162 778 2178 694C2195 601 2173 524 2187 440C2205 347 2185 256 2200 166L2218 30Q2240 150 2233 238C2244 330 2220 416 2230 504C2248 601 2223 687 2240 775C2258 873 2250 961 2333 1037Q2263 1025 2228 993Q2193 1031 2140 1043Q2164 1007 2176 976Q2137 1029 2061 1039Z',r:'M2182 939C2217 845 2194 789 2204 707Q2220 614 2204 536Q2215 441 2214 344Q2207 240 2221 166',s:'M2230 504C2248 601 2223 687 2240 775C2258 873 2250 961 2333 1037Q2263 1025 2228 993Q2214 933 2217 869Q2212 777 2221 713Q2213 614 2223 564Z',knots:[[2206,825,8,20,.1]]}
].map(o=>({...o,p:path(o.p),r:path(o.r),s:path(o.s)}));

// Deliberately authored small broken limbs; never horizontal surfaces.
// These are silhouette details rather than an extra set of "fake platforms".
const twigs=[
 ['M112 411C80 386 67 343 51 303Q74 332 87 342L76 297Q99 321 105 364L130 387Z','#394d59'],
 ['M295 405C244 367 222 319 201 266Q238 316 262 326L249 280Q286 318 300 373Z','#344958'],
 ['M529 240C463 210 442 153 413 114Q451 147 473 152L459 91Q489 119 502 171L557 202Z','#354958'],
 ['M575 398C624 361 643 319 661 268Q666 333 633 372L610 400Z','#364d5a'],
 ['M690 482C655 462 631 426 619 393Q651 429 684 439L699 461Z','#374b56'],
 ['M916 132C864 91 838 14 828 -35Q860 17 879 40L875 -17Q906 11 926 96Z','#344653'],
 ['M952 333C1009 301 1041 235 1053 206Q1057 268 1017 304Q994 329 957 353Z','#394e58'],
 ['M1400 107C1331 70 1304 8 1294 -36Q1326 8 1350 15L1340 -47Q1377 -4 1421 73Z','#354754'],
 ['M1451 375C1507 351 1536 296 1566 238Q1557 320 1523 359L1471 398Z','#364a58'],
 ['M1947 217C1887 176 1874 106 1857 59Q1891 114 1918 124L1914 80Q1941 114 1970 195Z','#354858'],
 ['M1995 409C2048 375 2071 313 2078 277Q2090 344 2049 388L2012 427Z','#394d58'],
 ['M2193 558C2147 521 2136 480 2117 445Q2157 478 2203 520Z','#384e59']
].map(([d,c])=>{const n=d.match(/-?\d+(?:\.\d+)?/g).map(Number),xs=n.filter((_,i)=>i%2===0),ys=n.filter((_,i)=>i%2===1);return [path(d),c,[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]]});

// Each walkable organic platform gets its own underside silhouette. The
// sampled upper edge is EXACTLY the existing collision profile; the depth
// profiles below are hand chosen, with taper toward exposed tips.
const limbs={
 1:{join:548,depth:[10,33,46,61,96,9],kind:'root',accent:1},
 3:{join:1401,depth:[7,28,48,65,96,45],kind:'root',accent:2},
 5:{join:1395,depth:[18,20,27,42,66,87],accent:1,twig:.27},
 6:{join:925,depth:[13,23,33,38,56,71],accent:2,twig:.24},
 7:{join:548,depth:[5,15,24,35,51,79],accent:0,twig:.42},
 9:{join:1965,depth:[15,22,37,44,60,76],accent:2,twig:.25},
 11:{join:1447,depth:[55,65,46,31,18,5],accent:1,twig:.72},
 12:{join:311,depth:[5,18,28,35,31,5],accent:2},
 13:{join:548,depth:[6,23,47,48,26,6],accent:1},
 14:{join:934,depth:[4,21,63,76,32,5],accent:0,twig:.76},
 15:{join:1970,depth:[5,17,32,48,36,5],accent:2},
 16:{join:2212,depth:[4,22,54,71,50,5],kind:'root',accent:0},
 17:{join:133,depth:[4,15,25,31,22,5],accent:1},
 18:{join:722,depth:[5,11,21,30,42,37],accent:0}
};
const barkPal=[
 ['#5c7271','#485e63','#334652'],
 ['#617a72','#476165','#304350'],
 ['#657b74','#4d6267','#374953']
];
function depthAt(values,u){const f=u*(values.length-1),i=Math.min(values.length-2,Math.floor(f)),t=f-i;return mix(values[i],values[i+1],t*t*(3-2*t));}
// Every playable limb belongs to an actual authored trunk. Compute the wood
// cross-section at its height so a joint follows the real silhouette instead
// of terminating at the collision rectangle. This is a one-time vector probe.
const ownerFor={1:2,3:5,5:5,6:4,7:2,9:6,11:5,12:1,13:2,14:4,15:6,16:7,17:0,18:3};
function trunkSection(g,tree,y){
 let l=Infinity,r=-Infinity;
 for(let x=tree.b[0];x<=tree.b[2];x+=2)if(g.isPointInPath(tree.p,x,y)){l=Math.min(l,x);r=Math.max(r,x)}
 return Number.isFinite(l)?{l,r,c:(l+r)/2}:null;
}
function barkGradient(g,o,offset=0){
 const [l,,r]=o.b,grad=g.createLinearGradient(l-offset,0,r-offset,0);
 grad.addColorStop(0,'#26364c');grad.addColorStop(.40,'#536f72');grad.addColorStop(.60,'#425d68');grad.addColorStop(.82,'#303f54');grad.addColorStop(1,'#26384b');return grad;
}
const smooth=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
function alphaColor(hex,alpha){return hex.slice(0,7)+Math.round(clamp(alpha,0,1)*255).toString(16).padStart(2,'0')}
function branchTint(g,o,color,opacity=1){
 const grad=g.createLinearGradient(o.p.a,0,o.p.b,0);
 for(let i=0;i<=24;i++){const u=i/24,x=o.p.a+o.span*u;grad.addColorStop(u,alphaColor(color,opacity*o.free(x)))}
 return grad;
}
function weldLimb(o,probe,owner){
 const {p,d,span,top,depth}=o,rootY=top(clamp((d.join-p.a)/span,0,1));
 const sec=trunkSection(probe,owner,rootY)||{l:d.join-20,r:d.join+20,c:d.join};
 const welds=[],grain=[];
 // The buttress/collar curves are tangent to the actual tree silhouette at
 // both ends. Its edge is inside the wood, not a visible vertical cut.
 for(const side of [-1,1]){
  const edge=side<0?sec.l:sec.r,extent=side<0?edge-p.a:p.b-edge;
  if(extent<7)continue;
  const dir=-side,reach=Math.min(extent*.88,span>230?65+(o.id%3)*7:Math.max(17,span*.31));
  const shoulder=clamp(edge+side*reach,p.a,p.b),u=clamp((shoulder-p.a)/span,0,1),sy=top(u),bot=sy+depth(u);
  const variation=(o.id%4)*4+(side===1?5:-2);
  const rise=clamp(span*.115+variation,15,48),fall=clamp(span*.13+variation,18,66);
  const upperY=rootY-rise,lowerY=rootY+depth(clamp((edge-p.a)/span,0,1))+fall;
  const upper=trunkSection(probe,owner,upperY)||sec,lower=trunkSection(probe,owner,lowerY)||sec;
  const upperEdge=side<0?upper.l:upper.r,lowerEdge=side<0?lower.l:lower.r;
  const upperIn=upperEdge+dir*Math.min(15,(upper.r-upper.l)*.3),lowerIn=lowerEdge+dir*Math.min(14,(lower.r-lower.l)*.3);
  const collar=path(`M${shoulder} ${sy}
    Q${shoulder+dir*reach*.27} ${sy-2} ${shoulder+dir*reach*.43} ${sy-7}
    l${dir*4} -1 ${dir*2} -4
    Q${upperEdge+side*6} ${upperY+rise*.38} ${upperIn} ${upperY}
    L${upper.c} ${upperY-4} Q${sec.c} ${rootY+fall*.3} ${lower.c} ${lowerY+5}
    L${lowerIn} ${lowerY}
    Q${lowerEdge+side*4} ${lowerY-fall*.37} ${shoulder+dir*reach*.61} ${bot+reach*.38}
    l${side*4} -3 ${side*6} -1
    Q${shoulder+dir*reach*.28} ${bot+reach*.17} ${shoulder} ${bot}Z`);
  welds.push(collar);
  // Follow bark flow from the bough into the upward and downward trunk
  // grain. A vertical stroke from the old trunk is never left across a cut.
  const upperGrain=path(`M${shoulder} ${sy+2} C${shoulder+dir*reach*.50} ${sy+1} ${upperEdge+side*1} ${upperY+rise*.42} ${upperIn} ${upperY-8}`);
  const lowerGrain=path(`M${shoulder} ${bot-3} C${shoulder+dir*reach*.55} ${bot+reach*.16} ${lowerEdge+side*6} ${lowerY-fall*.38} ${lowerIn} ${lowerY-4}`);
  const forkGrain=path(`M${shoulder+dir*reach*.12} ${sy+(bot-sy)*.48} C${shoulder+dir*reach*.62} ${sy+(bot-sy)*.63} ${sec.c+side*9} ${rootY+fall*.30} ${lowerIn+dir*3} ${lowerY-7}`);
  const plate=path(`M${shoulder+dir*reach*.18} ${sy+3} Q${shoulder+dir*reach*.52} ${sy+1} ${upperIn} ${upperY+6}
    L${upperIn+dir*7} ${upperY+15} Q${sec.c+side*9} ${rootY-4} ${sec.c+side*12} ${rootY+fall*.30}
    L${shoulder+dir*reach*.69} ${sy+(bot-sy)*.49} Q${shoulder+dir*reach*.32} ${sy+12} ${shoulder+dir*reach*.18} ${sy+3}Z`);
 const split=path(`M${shoulder+dir*reach*.27} ${sy+(bot-sy)*.57} l${dir*reach*.18} 4 ${dir*5} -1 ${dir*7} 8
    Q${sec.c+side*13} ${rootY+fall*.48} ${lowerIn+side*4} ${lowerY-11}`);
 const split2=path(`M${upperIn+dir*5} ${upperY+3} l${side*3} 10 ${dir*2} 7 ${side*5} 13
    Q${sec.c+side*15} ${rootY+fall*.24} ${shoulder+dir*reach*.63} ${sy+(bot-sy)*.38}`);
 // Broken grain trails down into the parent trunk, with crooked, forked
 // ends rather than a large smooth shaded panel.
 const trunkSplit=path(`M${upper.c+side*4} ${upperY+8} l${side*3} 13 ${dir*2} 8
    Q${sec.c+side*5} ${rootY+8} ${sec.c+side*4} ${rootY+fall*.55}
    l${dir*3} 13 ${side*4} 10 Q${lower.c+side*3} ${lowerY-3} ${lower.c+side*5} ${lowerY+5}`);
 const sliver=path(`M${shoulder+dir*reach*.55} ${sy+7}l${dir*reach*.17} -4 ${dir*9} -8 ${side*4} 11 ${side*reach*.19} 4Z`);
 grain.push({upperGrain,lowerGrain,forkGrain,upperY,lowerY,sy,bot,collar,plate,split,split2,trunkSplit,sliver});
 }
 const free=x=>{
  const dist=x<sec.l?sec.l-x:x>sec.r?x-sec.r:0;
  return smooth(dist/Math.min(95,Math.max(23,span*.25)));
 };
 const bounds=[Math.min(o.b[0],sec.l-25),Math.min(o.b[1],rootY-90),Math.max(o.b[2],sec.r+25),Math.max(o.b[3],rootY+Math.max(...d.depth)+125)];
 return {...o,owner,welds,grain,free,b:bounds,sec};
}
function organic(p,id,height,probe){
 const d=limbs[id],span=p.b-p.a,top=u=>height(p,p.a+span*u);
 // An asymmetric collar merges the underside into the supporting trunk.
 // This is part of the SAME branch silhouette (not a separate support).
 // Bound it near its actual joint, and taper at genuinely exposed tips.
 const join=clamp((d.join-p.a)/span,0,1),radius=clamp(86/span,.16,.62);
 const nicks=[.16+(id%3)*.027,.42+(id%4)*.021,.77-(id%3)*.028];
 const depth=u=>{const z=Math.abs(u-join)/radius,collar=z<1?(1-z*z)**2:0,free=smooth(z*.82);
  const chips=nicks.reduce((v,k,i)=>v+(i===1?1:-1)*Math.max(0,1-Math.abs(u-k)/(.017+span*.000025))*(span>220?4.3:2.2),0);
  const texture=(Math.sin(u*41+id)*1.15+Math.sin(u*89+id)*.65)*free;
  return Math.max(3,depthAt(d.depth,u)+collar*(span>240?12:8)+chips*free+texture);
 };

 const N=64,outline=new Path2D(),edge=new Path2D();
 for(let j=0;j<=N;j++){let u=j/N,x=p.a+span*u,y=top(u);if(!j){outline.moveTo(x,y);edge.moveTo(x,y)}else{outline.lineTo(x,y);edge.lineTo(x,y)}}
 for(let j=N;j>=0;j--){let u=j/N;outline.lineTo(p.a+span*u,top(u)+depth(u))}outline.closePath();
 return weldLimb({p,id,d,span,top,depth,outline,edge,b:[p.a-12,p.y-45,p.b+12,p.y+Math.max(...d.depth)+118]},probe,trunks[ownerFor[id]]);
}

function trunkGrain(g,o,joints,color,opacity=1){
 const [,top,,bottom]=o.b,grad=g.createLinearGradient(0,top,0,bottom);
 // Bark grain tapers out into every fork rather than being visibly chopped
 // off by a collar. Use the exact same world coordinates in every tile.
 const positions=[top,bottom];for(const j of joints)positions.push(j.upperY-32,j.upperY-16,j.upperY,j.lowerY,j.lowerY+16,j.lowerY+32);
 for(const y of [...new Set(positions.map(v=>clamp(v,top,bottom)))].sort((a,b)=>a-b)){const u=(y-top)/(bottom-top);let a=1;
  for(const j of joints){const d=y<j.upperY?j.upperY-y:y>j.lowerY?y-j.lowerY:0;a=Math.min(a,smooth(d/32))}
  grad.addColorStop(u,alphaColor(color,opacity*a));
 }
 return grad;
}
function drawTree(g,o,joints=[]){
 const grad=barkGradient(g,o);
 fill(g,o.p,grad);g.save();g.clip(o.p);
 fill(g,o.s,'#25384c');stroke(g,o.r,trunkGrain(g,o,joints,'#718c84',1),2.1);stroke(g,o.r,trunkGrain(g,o,joints,'#a3abab',.18),7);
 // Fine, discontinuous bark grooves trace the hand-shaped trunk, fading
 // rather than making every tree look like a striped column.
 g.save();g.translate(-11,0);stroke(g,o.r,trunkGrain(g,o,joints,'#162d41',.33),2.8);g.restore();
 g.save();g.translate(9,0);stroke(g,o.r,trunkGrain(g,o,joints,'#99a89b',.29),1.3);g.restore();

 // Sparse natural splitting around the knots, clipped to bark.
 for(const [x,y,w,h] of o.knots){
  const sx=x-w-5,sy=y+h+10;
  if(joints.some(j=>sy+22>j.upperY&&sy-22<j.lowerY))continue;
  vein(g,`M${sx} ${sy-15}l-3 8 3 6 -2 15M${sx+8} ${sy+5}l2 12 -3 8`,'#263f4e88',1.7);
  vein(g,`M${sx+2} ${sy-10}l-1 12 2 6`,'#98a99c44',1.2)
 }
 for(const [x,y,w,h,rot] of o.knots){
  if(joints.some(j=>y+h+12>j.upperY&&y-h-12<j.lowerY))continue;
  g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.ellipse(0,0,w,h,0,0,tau);g.fillStyle='#304651';g.fill();g.strokeStyle='#70837f';g.lineWidth=2;g.stroke();g.beginPath();g.ellipse(1,-1,w*.54,h*.58,0,0,tau);g.fillStyle='#293b4b';g.fill();// Split grain around each knot; each follows the bend of the trunk.
  vein(g,`M${-w-4} ${-h-34}Q${-w-9} ${-h*.55} ${-w-5} 1T${-w-4} ${h+29}`,'#9dad9b45',1.4);
  vein(g,`M${w+6} ${-h-20}Q${w+12} -8 ${w+6} ${h+19}`,'#21374aab',2);
  g.restore()
 }
 g.restore();
}
function drawOrganic(g,o){
 const {p,d,span,top,depth,outline,edge,owner,welds,grain}=o,[light,mid,dark]=barkPal[d.accent];
 // Identical continuous wood material across trunk and bough. Paint the
 // joined silhouette first, then shade only the exposed portion of the limb.
 const wood=barkGradient(g,owner);
 for(const shape of [outline,...welds]){
  fill(g,shape,wood);
  g.save();g.clip(shape);fill(g,owner.s,'#25384c');g.restore()
 }
 g.save();g.clip(outline);
 fill(g,outline,branchTint(g,o,mid,1));
 let face=new Path2D(),facet=new Path2D(),rib=new Path2D();
 for(let j=0;j<=64;j++){let u=j/64,x=p.a+span*u,y=top(u);if(!j)face.moveTo(x,y);else face.lineTo(x,y)}
 for(let j=64;j>=0;j--){let u=j/64;face.lineTo(p.a+span*u,top(u)+depth(u)*(.30+.08*Math.sin(u*7+o.id)))}face.closePath();
 fill(g,face,branchTint(g,o,light,.86));
 for(let j=0;j<=64;j++){let u=j/64,x=p.a+span*u,y=top(u)+depth(u)*(.34+.08*Math.sin(u*7+o.id));if(!j){facet.moveTo(x,y);rib.moveTo(x,y)}else{facet.lineTo(x,y);rib.lineTo(x,y)}}
 for(let j=64;j>=0;j--){let u=j/64;facet.lineTo(p.a+span*u,top(u)+depth(u))}facet.closePath();
 fill(g,facet,branchTint(g,o,dark,.84));stroke(g,rib,branchTint(g,o,'#728983',.42),1.5);
 for(const [a,b,f,c,w] of [[.06,.58,.46,'#273e4b',2.2],[.35,.97,.69,'#80928a',1.5],[.10,.39,.77,'#2e444e',1.8]]){
  const q=new Path2D(),X=u=>p.a+span*u,Y=u=>top(u)+depth(u)*f;
  q.moveTo(X(a),Y(a));q.bezierCurveTo(X(mix(a,b,.32)),Y(mix(a,b,.32))-3,X(mix(a,b,.72)),Y(mix(a,b,.72))+4,X(b),Y(b));stroke(g,q,branchTint(g,o,c,.65),w);
 }
 // Small angular bark fissures and broken scars only in exposed wood.
 for(let i=0;i<Math.max(2,Math.floor(span/90));i++){
  const u=.12+i*.76/Math.max(2,Math.floor(span/90)),x=p.a+span*u,y=top(u)+depth(u)*(.45+(i%3)*.12);
  if(o.free(x)<.35||depth(u)<13)continue;
  const len=Math.min(span*.07,16+(i%3)*5);
  const scar=path(`M${x} ${y}l${len*.32} -3 ${len*.20} 3 ${len*.48} -2`);
  stroke(g,scar,branchTint(g,o,'#233d4b',.65),1.3);
  stroke(g,path(`M${x+3} ${y+3}l${len*.46} -2`),branchTint(g,o,'#88998d',.40),1);
 }
 if(span>230){const u=d.accent===1?.62:.34,xx=p.a+span*u,yy=top(u)+depth(u)*.59;
  if(o.free(xx)>.6){g.save();g.translate(xx,yy);g.rotate(-.10);g.beginPath();g.ellipse(0,0,9+o.id%5,depth(u)*.12,0,0,tau);g.fillStyle='#384d56';g.fill();g.strokeStyle='#84978a77';g.lineWidth=1.7;g.stroke();g.restore()}
 }
 g.restore();
 // The playable rim remains precise on exposed wood and fades where bark
 // turns upward into a fork, eliminating the 'shelf ending at a post' line.
 stroke(g,edge,'#83958a66',1.7);
 stroke(g,edge,branchTint(g,o,'#9aa78c',.94),2.5);
 for(const j of grain){
  const fade=g.createLinearGradient(0,j.upperY-12,0,j.lowerY+10);
  fade.addColorStop(0,'#849b8900');fade.addColorStop(.23,'#849b8975');fade.addColorStop(.55,'#78918568');fade.addColorStop(1,'#849b8900');
  // The rougher fork is softly faceted and split into branching grain,
  // rather than having the previous large flat, smooth collar.
  g.save();g.clip(j.collar);fill(g,j.plate,'#748f8045');fill(g,j.sliver,'#9daa8e3d');
  const crevice=g.createLinearGradient(0,j.upperY,0,j.lowerY+8);
  crevice.addColorStop(0,'#243c4b00');crevice.addColorStop(.22,'#243c4ba0');crevice.addColorStop(.78,'#243c4b98');crevice.addColorStop(1,'#243c4b00');
  stroke(g,j.split,crevice,3.1);stroke(g,j.split2,'#90a29370',1.7);stroke(g,j.trunkSplit,crevice,2.2);
  g.restore();
  stroke(g,j.upperGrain,fade,2.2);stroke(g,j.lowerGrain,fade,1.7);
  const deep=g.createLinearGradient(0,j.sy,0,j.lowerY+6);deep.addColorStop(0,'#243c4b00');deep.addColorStop(.5,'#243c4b80');deep.addColorStop(1,'#243c4b00');stroke(g,j.forkGrain,deep,2.4);
 }
 if(d.twig!==undefined){const u=d.twig,x=p.a+span*u,y=top(u)+depth(u)-2,dir=d.join>x?-1:1;paint(g,`M${x-7},${y-4} Q${x+dir*13},${y+12} ${x+dir*24},${y+30} L${x+dir*11},${y+18} L${x+dir*7},${y+24} Q${x-3},${y+8} ${x-7},${y-4}Z`,dark)}
 const marks=span>240?[.12,.46,.83]:[.29,.72];
 for(let i=0;i<marks.length;i++){const u=marks[i],x=p.a+span*u,y=top(u),w=span>240?12+((o.id+i)%3)*7:6;
  if(o.free(x)>.3)paint(g,`M${x-w},${y+2} Q${x-w*.66},${y-3} ${x-w*.13},${y-1} Q${x+w*.4},${y-3} ${x+w},${y+2} Q${x+w*.45},${y+5} ${x-w},${y+2}Z`,'#87987e');
 }
}

// Four ancient masonry structures, each physically joined to the forest floor.
// Arched negative spaces and tapered silhouette are genuine shapes, not green
// appendages drawn back to the nearest tree.
const ruins={
 2:{base:1004,legs:[710,789,920,999],arch:824,notch:22,detail:'M743 798L765 791 753 819M967 861L952 880 968 891'},
 4:{base:1006,legs:[1491,1570,1705,1770],arch:794,notch:34,detail:'M1518 830L1543 809 1530 856M1731 906L1758 883 1744 928'},
 8:{base:1001,legs:[1084,1160,1321,1390],arch:466,notch:48,detail:'M1108 488L1137 468 1119 536M1345 590L1364 564 1353 632'},
 10:{base:1008,legs:[1868,1939,2065,2131],arch:698,notch:30,detail:'M1890 743L1916 724 1902 780M2096 825L2118 801 2105 854'}
};
function drawRuin(g,p,id,back){
 const o=ruins[id],a=p.a,b=p.b,y=p.y,[L,I,J,R]=o.legs,base=o.base,cap=y+47;
 if(back){
  const d=path(`M${a+12},${y+25} L${b-10},${y+25} L${R},${base-93} Q${R+9},${base-39} ${R+27},${base} L${J-10},${base} L${J},${o.arch+54} Q${(I+J)/2},${o.arch-64} ${I},${o.arch+54} L${I+7},${base} L${L-25},${base} Q${L-9},${base-47} ${L},${base-119}Z`);
  const grad=g.createLinearGradient(a,y,b,base);grad.addColorStop(0,'#52696b');grad.addColorStop(.5,'#3c535d');grad.addColorStop(1,'#293e4d');fill(g,d,grad);g.save();g.clip(d);
  paint(g,`M${L+11},${cap} L${L+34},${cap} L${L+35},${base} L${L+2},${base}Z`,'#7a888363');
  paint(g,`M${R-27},${cap} L${R},${cap} L${R+26},${base} L${R-16},${base}Z`,'#26394d77');
  for(let yy=cap+50;yy<base;yy+=73){vein(g,`M${L-3} ${yy}L${I+4} ${yy-3}M${J-3} ${yy+13}L${R+5} ${yy+9}`,'#273b4b88',2)}
  vein(g,o.detail,'#a0ad9a55',2);
  const courses=[cap+79,cap+167,cap+269,cap+381,cap+502];
  for(let i=0;i<courses.length;i++){const yy=courses[i];if(yy>base-25)continue;const xx=L+18+(i%2)*19;
   paint(g,`M${L+8} ${yy-12}L${xx+9} ${yy-17}L${xx+17} ${yy+8}L${L+8} ${yy+11}Z`,'#83978b18');
   vein(g,`M${xx} ${yy-22}l-3 17 6 13`,'#273e4c60',1.6)
  }
  // Asymmetrical creeping, dormant vine hugs the masonry; thin and low contrast.
  if(id===8||id===10)vein(g,`M${L+8} ${base}Q${L+44} ${base-96} ${L+17} ${base-178}T${L+25} ${y+66}`,'#566f65',4);
  g.restore();
  const arch=path(`M${I},${base-10}L${I},${o.arch+54}Q${(I+J)/2},${o.arch-64} ${J},${o.arch+54}L${J},${base-10}`);
  stroke(g,arch,'#22384786',10);stroke(g,arch,'#80928a4d',2);
  // Vertical inset carvings are decorative, not traversable ledges.
  for(const x of [L+24,R-24]){const yy=y+76;vein(g,`M${x} ${yy}l8 15 -8 15 -8 -15Z M${x} ${yy+30}v35`,'#9aa9996a',2)}
  return;
 }
 const mid=(a+b)/2,capShape=path(`M${a},${y}L${b},${y}L${b-3},${y+19}L${b-17},${y+24}L${b-24},${cap}L${b-51},${cap-3}L${b-61},${cap+4}L${mid+36},${cap+1}L${mid+27},${cap+6}L${mid-32},${cap+2}L${mid-54},${cap-2}L${a+30},${cap+5}L${a+12},${cap+7}L${a+4},${y+27}Z`);
 const grad=g.createLinearGradient(0,y,0,cap+8);grad.addColorStop(0,'#8b9d91');grad.addColorStop(.23,'#657a78');grad.addColorStop(1,'#435963');fill(g,capShape,grad);
 g.save();g.clip(capShape);
 const widths=[57,88,44,70,50,96];let x=a+widths[id%6],i=id;
 while(x<b-4){vein(g,`M${x} ${y+2}l-5 17 6 10 -4 19`,'#344b5699',2.6);x+=widths[(++i)%6]}
 vein(g,`M${a} ${y+12}Q${(a+b)/2} ${y+18} ${b} ${y+10}`,'#c3c9ad50',1.5);
 for(const u of [.19,.53,.86]){const xx=mix(a,b,u),yy=y+21+(id%3)*4;
  paint(g,`M${xx-6} ${yy}l11 -4 8 3 -5 4 -10 1Z`,'#344b5655');
  vein(g,`M${xx+2} ${yy+6}l9 -2 4 -4`,'#acb5a366',1.2)
 }
 g.restore();
 vein(g,`M${a} ${y}H${b}`,'#a9b69d',2.7);
 for(const u of [.07,.79]){const x=mix(a,b,u);paint(g,`M${x-7} ${y+2}q9 -7 17 0l10 1q-12 6 -27 -1Z`,'#84967c')}
}
function ground(g,l,r){
 // Use absolute world coordinates so neighbouring chunks have identical edges.
 const y=1000,q=path('M-220 1000H2560V1280H-220Z');
 let grad=g.createLinearGradient(0,y,0,1170);grad.addColorStop(0,'#526b65');grad.addColorStop(.24,'#3c514e');grad.addColorStop(1,'#263b44');fill(g,q,grad);
 paint(g,'M-220 1021 Q180 1056 405 1027T880 1032T1370 1029T1900 1039T2560 1030V1280H-220Z','#2e4650');
 vein(g,'M-220 1000H2560','#9bab90',3);
 vein(g,'M-160 1024Q202 1050 463 1020T975 1037T1530 1032T2040 1040T2540 1027','#77908249',2);
 // Tiny attached, downward root tips and pebbles; no detached fake ledges.
 for(let x=Math.max(30,30+Math.floor((l-65)/90)*90);x<Math.min(2300,r+80);x+=90){
  const z=Math.sin(x*1.7)*9;paint(g,`M${x-15} ${1000}Q${x} ${992+z*.35} ${x+18} 1000Q${x+9} 1008 ${x-15} 1000Z`,'#81927a');
  vein(g,`M${x-3} 1011q${z} 24 ${z-2} 41`,'#70877b4a',2);
 }
}

// Exposed roots merge trees, rubble and masonry into the same ground contact.
// These tapering vector shapes remain below the route and never suggest an
// additional walkable platform.
const rootJoints=[
 ['M584 943Q610 977 650 989Q686 1001 726 996Q699 1010 661 1004Q617 994 590 977Z','#3e5658'],
 ['M876 947Q843 977 809 986Q777 994 745 998Q787 1008 837 990Q864 983 885 969Z','#40585b'],
 ['M953 958Q989 978 1033 992L1103 1000Q1066 1008 1018 1002Q979 993 956 979Z','#3a5056'],
 ['M1357 939Q1339 971 1307 985Q1265 1001 1211 997Q1264 1014 1317 995Q1353 982 1374 954Z','#40575a'],
 ['M1454 951Q1487 980 1523 990L1568 998Q1533 1009 1494 995Q1466 985 1448 977Z','#3a5055'],
 ['M1934 948Q1908 976 1870 988L1823 999Q1864 1009 1905 992Q1931 981 1947 965Z','#42585b'],
 ['M2228 954Q2253 982 2292 990L2330 1000Q2298 1007 2265 996Q2238 986 2222 973Z','#40575a']
].map(([d,c])=>[path(d),c]);
const masonryRoots=[
 {b:[681,685,786,1015],owner:3,d:'M702 690C695 718 701 731 715 749C724 766 721 775 723 817C725 872 741 932 780 1004Q741 990 716 943C689 895 713 849 698 808Q690 763 690 731Q688 707 702 690Z',grain:'M699 757Q719 799 714 849T746 970'},
 {b:[902,685,1008,1010],owner:4,d:'M938 690Q934 720 950 750Q961 770 958 817C953 885 980 949 1007 998Q966 977 949 931C929 890 948 857 936 819Q925 774 925 733Q924 710 938 690Z',grain:'M939 765Q950 813 944 859T979 972'},
 {b:[1340,265,1448,998],owner:5,d:'M1399 269Q1390 298 1396 317Q1408 361 1391 410C1367 471 1399 533 1388 596C1377 645 1408 722 1389 780Q1377 864 1428 993Q1380 951 1368 883C1354 818 1374 776 1366 729C1357 674 1380 622 1366 566C1346 511 1378 454 1379 407Q1388 365 1379 320Q1380 287 1399 269Z',grain:'M1390 333Q1399 373 1386 412T1379 558T1376 695T1398 937'},
 {b:[1444,660,1533,1009],owner:5,d:'M1464 665Q1458 689 1470 711Q1490 728 1493 774C1498 838 1480 921 1530 1001Q1495 982 1477 934C1451 865 1478 817 1469 773Q1464 745 1455 729Q1449 694 1464 665Z',grain:'M1473 731Q1485 774 1482 832T1500 962'},
 {b:[1930,535,2022,1004],owner:6,d:'M1970 542Q1966 571 1981 600Q1995 622 1980 677C1964 739 2002 797 1989 859Q1980 929 2020 999Q1980 976 1963 927C1942 860 1975 825 1953 768C1933 714 1956 662 1953 625Q1952 602 1954 575Q1958 551 1970 542Z',grain:'M1969 603Q1982 642 1968 682T1971 835T1993 965'}
].map(o=>({...o,d:path(o.d),grain:path(o.grain)}));
function drawMasonryRoots(g,l,t,r,b){
 for(const o of masonryRoots){if(!inside(o.b,l,t,r,b))continue;fill(g,o.d,barkGradient(g,trunks[o.owner]));stroke(g,o.grain,'#82938566',2)}
}
// Shared distant forest artwork; menus can render the actual realm without loading gameplay.
export function drawForestBackdrop(g,layer,l,t,r,b,stage=0){
   for(const [x,y,sx,sy,i] of backgroundLayouts[layer]){
    if(!inside([x-185*sx,y-850*sy,x+185*sx,y],l,t,r,b))continue;
    g.save();g.translate(x,y);g.scale(sx,sy);g.globalAlpha=[.49,.7,.78][layer];fill(g,distantForms[i],mist[layer]);g.globalAlpha*=.84;stroke(g,fineTwigs[i],mist[layer],3.5);distantGrowth(g,i,layer,stage,Math.round(x+200)*3+layer);g.restore()
   }
}
export function createForestScenery(P,height){
 const probe=document.createElement('canvas').getContext('2d');
 const organicItems=P.flatMap((p,id)=>limbs[id]?[organic(p,id,height,probe)]:[]);
 const growth=createForestGrowth(P,height,limbs,ruins,organicItems);
 const jointsByTree=new Map(trunks.map(o=>[o,organicItems.filter(b=>b.owner===o).flatMap(b=>b.grain)]));
 const tunnels=createForestTunnels(P,height,(g,id,offset)=>barkGradient(g,trunks[id],offset));
 function drawScenery(g,layer,l,t,r,b,stage=0){
  if(layer<3){drawForestBackdrop(g,layer,l,t,r,b,stage);return;}
  // Far masonry shafts behind trees, wood roots and true playable caps.
  for(const [id,shape] of Object.entries(ruins)){const p=P[id];if(inside([p.a-35,p.y,p.b+35,shape.base],l,t,r,b))drawRuin(g,p,+id,true)}
  growth.stone(g,stage,l,t,r,b);
  // Twigs are precompiled and rendered only in this foreground cache.
  const twigOwners=[0,1,2,2,3,4,4,5,5,6,6,7];
  for(let i=0;i<twigs.length;i++){const [p,c,box]=twigs[i];if(inside(box,l,t,r,b)){const owner=trunks[twigOwners[i]];fill(g,p,barkGradient(g,owner));g.save();g.globalAlpha=.22;fill(g,p,c);g.restore()}}
  for(const o of trunks)if(inside(o.b,l,t,r,b))drawTree(g,o,jointsByTree.get(o));
  if(b>=925&&t<=1015)for(const [p,c] of rootJoints)fill(g,p,c);
  growth.canopy(g,stage,l,t,r,b);
  // Complete the floor before branches and stones, so no visible seam at roots.
  if(b>=990)ground(g,l,r);
  for(const o of organicItems)if(inside(o.b,l,t,r,b))drawOrganic(g,o);
  for(const id of Object.keys(ruins)){const p=P[id];if(inside([p.a,p.y-5,p.b,p.y+65],l,t,r,b))drawRuin(g,p,+id,false)}
  drawMasonryRoots(g,l,t,r,b);
  tunnels.back(g,stage,l,t,r,b);
  growth.surface(g,stage,l,t,r,b);
  tunnels.front(g,stage,l,t,r,b);
 }
 // Existing roots cross the near plane; the player walks behind them.
 // No literal hollow, tunnel entrance or artificial enclosed doorway.
 const rootOn=[2,2,8,4,10];
 function crossingRoots(x,y,from,to){return masonryRoots.filter((o,i)=>
  (from===rootOn[i]||to===rootOn[i])&&inside(o.b,x-28,y-54,x+28,y+3))}
 drawScenery.coverNear=(x,y,from,to)=>tunnels.near(x,y,from,to)||crossingRoots(x,y,from,to).length>0;
 drawScenery.actorForeground=(g,stage,x,y,from,to)=>{
  for(const o of crossingRoots(x,y,from,to)){fill(g,o.d,barkGradient(g,trunks[o.owner]));stroke(g,o.grain,'#82938566',2)}
  tunnels.actor(g,stage,x,y,from,to);
 };
 return drawScenery;
}
