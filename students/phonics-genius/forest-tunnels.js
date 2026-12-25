// Side-profile depth, NOT doorway art. These are irregular, interwoven boughs
// and roots growing out of existing trunks. They are painted on the near
// plane so Bunny Fox occasionally passes behind them; the original horizontal
// routes remain exactly as they were. No enclosed silhouette or portal.
import {foregroundSprig} from './forest-growth.js?v=2';
const path=d=>new Path2D(d);
const intersects=(a,l,t,r,b)=>a[0]<=r&&a[2]>=l&&a[1]<=b&&a[3]>=t;
const stroke=(g,p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)};
// Explicit world-space front boughs. Each starts inside a real tree, follows
// a tapering, irregular curve across an existing route, then disappears
// into the soil, a stone pier, or further wood. Overhead limbs are open on
// one side; nothing outlines an entrance.
const raw=[
 {id:0,owner:2,b:[410,811,672,1032],
  // low crooked root sweeps down across the ground, with an open overhang
  d:'M570 812C558 859 526 877 488 889Q449 902 423 932L411 940L419 922Q441 885 487 871C514 857 528 833 536 827Z M529 871C514 902 508 932 515 951Q527 981 563 1000L588 1008Q557 1011 539 1000C506 989 488 966 491 936Q494 902 511 882Z',
  shade:'M516 884Q497 913 497 942Q498 978 551 1003Q523 980 514 951Q507 920 528 891Z',
  grain:['M536 843Q517 878 468 894L437 916','M505 901Q493 938 508 964T555 998','M498 943l5 7-1 9'],
  tips:[[423,930,-.8,28],[487,879,-.6,23],[563,999,1,16]]},
 {id:0,owner:5,b:[1270,850,1476,1030],
  d:'M1410 850C1376 874 1353 907 1348 934Q1343 963 1362 982L1399 1003L1418 1014Q1387 1013 1357 999C1329 984 1320 956 1326 928Q1334 886 1377 864Z M1338 899Q1306 908 1280 934L1270 939L1276 920Q1303 899 1334 885Z',
  shade:'M1386 864C1351 891 1337 922 1342 953Q1347 981 1384 1001Q1358 992 1341 976Q1322 950 1334 920Z',
  grain:['M1398 862Q1360 888 1347 923T1378 997','M1335 896Q1307 908 1284 930'],
  tips:[[1280,932,-.8,24],[1399,1003,1.2,14]]},
 {id:2,owner:4,b:[810,588,1000,784],
  // slender foreground wood threaded around the stone cap, no stone arch.
  d:'M937 589C917 616 882 627 849 643L823 670L810 675Q827 644 848 630C884 613 894 597 906 590Z M897 623C877 648 877 680 886 706Q900 735 924 756L938 779Q916 770 900 754C874 731 863 705 867 678Q869 648 882 632Z',
  shade:'M883 633Q866 669 874 703Q881 737 921 763C903 744 887 717 885 692Q882 662 899 633Z',
  grain:['M911 605Q883 632 850 641L827 664','M878 650Q868 683 883 712T921 758','M882 691l5 7-2 10'],
  tips:[[824,663,-.85,27],[900,754,2.2,18]]},
 {id:5,owner:5,b:[1190,418,1450,640],
  d:'M1425 418Q1388 456 1334 473C1288 489 1240 495 1204 525L1190 530L1201 510C1237 478 1281 475 1328 455Q1374 437 1390 421Z M1358 465C1329 497 1335 526 1346 551Q1362 584 1404 617L1426 641L1407 634Q1369 609 1341 579C1321 555 1318 529 1325 503L1341 477Z',
  shade:'M1344 477Q1321 516 1334 548Q1352 590 1409 628Q1371 589 1351 550Q1340 522 1358 487Z',
  grain:['M1395 439Q1349 465 1290 476T1205 518','M1341 491Q1326 519 1344 554T1408 626','M1342 548l6 8-1 7'],
  tips:[[1204,522,-.9,30],[1407,625,2.1,22]]},
 {id:8,owner:5,b:[1275,170,1430,370],
  d:'M1410 170Q1393 208 1364 232C1336 255 1329 277 1334 298Q1342 323 1373 352L1385 369Q1365 360 1349 344C1323 322 1314 297 1320 274Q1325 246 1351 218L1382 177Z M1350 220Q1321 230 1290 258L1275 264L1287 246Q1315 219 1346 209Z',
  shade:'M1388 184Q1364 232 1338 260Q1324 281 1335 306T1375 356Q1346 326 1336 294Q1330 265 1358 239Z',
  grain:['M1397 182Q1370 224 1343 252T1367 350','M1342 219Q1313 231 1288 255'],
  tips:[[1290,257,-.95,22],[1371,351,2.15,16]]},
 {id:14,owner:4,b:[785,25,980,265],
  // canopy tangle beside the circled central fork, open in side profile.
  d:'M943 25C919 65 883 88 844 103Q809 118 792 147L785 152Q791 118 836 90C879 65 898 44 909 26Z M910 69C899 99 904 119 915 145Q936 188 951 219L959 260L944 251Q928 217 914 193C890 158 881 128 888 104L897 82Z',
  shade:'M897 86Q884 116 895 150Q908 184 931 219L949 251Q935 209 920 178Q904 145 905 120Z',
  grain:['M914 43Q885 78 844 96T794 143','M898 92Q887 121 903 158T947 245','M907 171l7 7-2 10'],
  tips:[[794,145,-.9,25],[949,247,2,18]]},
 {id:9,owner:6,b:[1770,270,2020,516],
  d:'M1985 270C1960 307 1918 326 1866 342Q1811 357 1780 389L1770 394L1778 375Q1812 345 1852 330C1904 311 1930 291 1947 274Z M1924 325C1901 351 1901 375 1909 400Q1926 443 1960 465L1986 495L1992 516Q1977 503 1963 490C1927 463 1901 433 1889 405Q1881 374 1897 345Z',
  shade:'M1904 336Q1885 372 1898 405Q1917 447 1968 486Q1929 446 1912 403Q1900 376 1924 335Z',
  grain:['M1963 288Q1928 318 1873 336T1784 382','M1908 344Q1893 373 1906 403T1970 492','M1909 402l7 7-2 11'],
  tips:[[1784,383,-.85,29],[1981,493,2.05,20]]}
];
export function createForestTunnels(P,height,woodGradient){
 const items=raw.map((o,i)=>({...o,rootY:o.b[1],b:[o.b[0]-38,o.b[1]-40,o.b[2]+38,o.b[3]+40],shape:path(o.d),shadePath:path(o.shade),lines:o.grain.map(path),index:i}));
 function front(g,o,stage){
  // Start inside the parent trunk and fade the first few pixels of the
  // fork in gradually. This avoids another 'stuck-on' horizontal cut across
  // the bark while the lower, genuinely foreground wood remains opaque.
  const y=o.rootY,bottom=o.b[3]-40,d=Math.max(1,bottom-y),q=Math.min(.27,32/d);
  const material=g.createLinearGradient(0,y,0,bottom);
  material.addColorStop(0,'#435d6800');material.addColorStop(q*.45,'#435d6870');material.addColorStop(q,'#435d68');
  material.addColorStop(.55,'#3c5561');material.addColorStop(1,'#304653');
  fill(g,o.shape,material);g.save();g.clip(o.shape);
  const fade=(c,alpha)=>{const grad=g.createLinearGradient(0,y,0,bottom);grad.addColorStop(0,c+'00');grad.addColorStop(q,c+alpha);grad.addColorStop(1,c+alpha);return grad};
  fill(g,o.shadePath,fade('#253b4b','70'));
  for(let i=0;i<o.lines.length;i++)stroke(g,o.lines[i],i%2?fade('#21394c','99'):fade('#718a7e','88'),i%2?2.2:1.6);
  g.restore();
  if(stage>=2)for(let i=0;i<o.tips.length;i++){const [x,y,ang,len]=o.tips[i];foregroundSprig(g,x,y,ang,len,stage,9451+o.index*127+i*17)}
 }
 function near(o,x,y,from,to){
  return (from===o.id||to===o.id)&&intersects(o.b,x-28,y-54,x+28,y+3)&&Math.abs(y-height(P[o.id],x))<115
 }
 return {
  back(){}, // intentionally no dark door, recess or arched entrance
  front(g,stage,l,t,r,b){for(const o of items)if(intersects(o.b,l,t,r,b))front(g,o,stage)},
  near(x,y,from,to){return items.some(o=>near(o,x,y,from,to))},
  actor(g,stage,x,y,from,to){for(const o of items)if(near(o,x,y,from,to))front(g,o,stage)}
 }
}
