// Kelp cove — hand-authored flat environment, using the same 800x450
// coordinate system and visual palette as the illustrated bedroom.
// No interactive object is painted into the backdrop.
const P=(d,fill,stroke='none',w=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const E=(x,y,rx,ry,fill)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const G=(body,transform='',attrs='')=>'<g '+(transform?'transform="'+transform+'" ':'')+attrs+'>'+body+'</g>';
const f=n=>Number(n.toFixed(2));
// Stems are gently curved ribbons with hand-shaped tapered blades. The
// inner animated group sways about the root; the placement never shifts.
function plant(x,y,h,palette,lean=0,phase=0,mirror=1,detail=true){
 const [stem,leaf,light]=palette;
 let body=P('M-4 0 C-18 -26 12 -50 -2 -76 C-11 -89 -9 -102 3 -111 C-2 -93 12 -83 9 -71 C22 -48 -4 -23 4 0Z',stem);
 const blades=[
 ['M0 -12 C-11 -24 -37 -20 -42 -43 C-27 -36 -10 -43 0 -29 Q6 -20 0 -12Z','M-3 -21 Q-18 -29 -34 -35'],
 ['M5 -29 C15 -43 34 -38 43 -60 C45 -40 34 -24 5 -21Z','M8 -29 Q26 -41 36 -48'],
 ['M0 -49 C-15 -62 -37 -53 -40 -80 Q-28 -68 -17 -70 Q-1 -70 6 -58Z','M-2 -56 Q-18 -66 -34 -73'],
 ['M4 -68 C16 -82 31 -75 37 -96 C42 -76 25 -59 4 -59Z','M10 -68 Q25 -77 32 -87'],
 ['M-3 -86 C-17 -94 -31 -98 -27 -117 Q-21 -107 -8 -104 Q0 -99 1 -90Z','M-5 -92 Q-17 -101 -23 -108'],
 ['M3 -105 C9 -122 22 -121 24 -140 Q35 -120 19 -108 Q9 -101 3 -98Z','M6 -106 Q17 -118 22 -130']
 ];
 for(let i=0;i<blades.length;i++){body+=P(blades[i][0],i%2?light:leaf);if(detail)body+=P(blades[i][1],'none',stem,1.1);}
 return G(G(body,'','class="forest-kelp-sway" style="--kelp-delay:'+(-phase)+'s;--kelp-time:'+(5+phase%3)+'s"'),'translate('+x+' '+y+') rotate('+lean+') scale('+f(h/140*mirror)+' '+f(h/140)+')');
}
function rock(x,y,s,base,light,dark){
 return G(E(0,5,38,9,'#315f7270')+P('M-43 -2 Q-44 -15 -28 -31 Q-10 -46 15 -37 Q42 -32 47 -9 Q38 9 -2 10 Q-34 9 -43 -2Z',base)+P('M-38 -9 Q-20 -33 3 -34 Q24 -36 37 -20 Q11 -23 -6 -13 Q-20 -4 -38 -9Z',light)+P('M-36 0 Q4 10 43 -9 Q40 10 1 13 Q-27 12 -36 0Z',dark)+P('M-23 -17 Q-8 -28 7 -28','none','#d2e0d02a',2),'translate('+x+' '+y+') scale('+s+')');
}
function fan(x,y,s,base,hi,mirror=1){
 return G(E(0,4,30,6,'#345a7070')+P('M-8 0 Q-13 -25 -38 -46 Q-43 -54 -34 -59 Q-24 -63 -15 -40 Q-16 -55 -23 -73 Q-24 -81 -16 -83 Q-7 -82 -3 -59 L0 -45 Q4 -64 1 -89 Q2 -101 11 -99 Q20 -96 16 -79 L13 -52 Q21 -72 30 -76 Q39 -79 40 -71 Q39 -63 26 -46 Q36 -51 44 -49 Q54 -44 46 -35 Q27 -22 14 -2Z',base)+P('M0 -3 Q-2 -30 -33 -53 M4 -12 Q-1 -37 -15 -75 M8 -18 Q10 -55 10 -90 M11 -10 Q24 -48 33 -68 M15 -7 Q27 -29 44 -42','none',hi,3),'translate('+x+' '+y+') scale('+s*mirror+' '+s+')');
}
function sponge(x,y,s){
 return G(E(0,3,22,6,'#315f7270')+P('M-17 1 Q-21 -10 -18 -29 Q-15 -40 -6 -34 Q-2 -29 -5 -14 Q0 -19 0 -42 Q0 -52 10 -52 Q19 -50 17 -38 L14 -22 Q20 -32 25 -28 Q32 -23 25 -8 L21 1Z','#c894a5')+E(8,-45,8,4,'#8b6a98')+E(-11,-30,5,3,'#986d99')+E(23,-24,4,2.7,'#986d99')+P('M5 -31 Q6 -19 4 -11 M-12 -20 L-13 -12','none','#f0bdba',2),'translate('+x+' '+y+') scale('+s+')');
}
function star(x,y,s,rot){
 return G(P('M0 -17 Q3 -18 5 -10 L7 -5 L17 -5 Q22 -3 17 1 L9 6 L12 16 Q11 20 7 16 L0 10 L-9 16 Q-14 18 -12 12 L-9 5 L-18 0 Q-21 -4 -15 -5 L-6 -5 L-3 -15Q-2 -18 0 -17Z','#e2a1aa','#af7692',1.3)+E(0,0,3,3,'#f5c3bf')+P('M-2 -9 L-1 -5 M7 1 L10 0 M-4 6 L-6 9','none','#f8cbc1',1.2),'translate('+x+' '+y+') rotate('+rot+') scale('+s+')');
}
function shell(x,y,s){
 return G(P('M0 12 Q-25 9 -25 -5 Q-22 -13 -14 -8 Q-13 -19 -5 -16 Q1 -23 8 -15 Q17 -18 19 -8 Q30 -9 26 2 Q18 12 0 12Z','#e7b8af','#ad8aa3',1.5)+P('M0 10 L-18 -5 M0 10 L-7 -14 M0 10 L8 -12 M0 10 L20 -4','none','#c38da1',1.5),'translate('+x+' '+y+') scale('+s+')');
}
const far=['#286784','#307e92','#398a99'],mid=['#236b78','#378e89','#54a69b'],near=['#245f69','#378878','#75b29a'],foreground=['#254f67','#357a77','#5f9c88'];
const school=(x,y,s,col,dur,delay)=>G(G(P('M-15 0 Q-7 -10 7 -3 Q12 0 7 3 Q-7 10 -15 0Z',col)+P('M6 -2 L15 -8 Q17 -7 16 0 L17 7 Q16 8 6 2Z',col), 'scale('+s+')','class="forest-fish-tail"'),'translate('+x+' '+y+')','class="forest-fish-position" style="--fish-duration:'+dur+'s;--fish-delay:'+delay+'s"');
function bubbles(x,y,s,d,delay){
 return G('<circle cx="0" cy="0" r="'+s+'" fill="#b5e9df13" stroke="#b7e6df" stroke-width="1.2"/>'+P('M'+(-s*.55)+' '+(-s*.2)+' Q'+(-s*.4)+' '+(-s*.65)+' 0 '+(-s*.68),'none','#efffe8',.9),'translate('+x+' '+y+')','class="forest-bubble" style="--bubble-duration:'+d+'s;--bubble-delay:'+delay+'s"');
}
let art='<rect width="800" height="450" fill="#236c91"/>';
// Clear surface, broad graphic water bands, distant ridges.
art+=P('M0 0H800V88 Q744 71 689 91 Q609 116 536 76 Q473 44 402 76 Q336 104 264 76 Q178 39 107 72 Q50 95 0 76Z','#3c91ac');
art+=P('M0 0H800V40 Q724 25 660 47 Q591 65 526 35 Q457 12 392 38 Q325 60 257 30 Q181 7 121 32 Q53 53 0 37Z','#60b2bf');
art+=P('M0 0H800V12 Q732 29 681 14 Q621 0 561 14 Q485 25 423 10 Q349 0 285 14 Q213 26 149 10 Q70 0 0 16Z','#91d1d0');
art+=P('M0 151 Q53 98 104 134 Q157 171 207 138 Q257 112 324 155 Q379 192 446 149 Q504 109 562 139 Q613 169 678 130 Q741 102 800 142 V382H0Z','#2e809b');
art+=P('M0 259 Q58 183 118 220 Q190 269 246 224 Q298 185 359 231 Q419 274 490 225 Q554 182 626 230 Q705 273 800 208 V400H0Z','#2d7692');
art+=G(P('M34 0 L91 0 L252 352 L170 365Z','#b3e7dc')+P('M190 0 L224 0 L350 347 L307 350Z','#b3e7dc')+P('M443 0 L493 0 L586 351 L532 349Z','#c1edda')+P('M659 0 L679 0 L733 354 L707 354Z','#b3e7dc'),'','class="forest-rays forest-motion" opacity=".14"');
// Dense distant forest; subdued colors preserve depth and keep the center airy.
art+=G([[9,340,213,-13,1],[49,349,260,-8,-1],[96,350,172,5,1],[143,340,225,10,-1],[192,345,140,9,1],[241,340,185,-7,1],[287,338,130,-5,-1],[327,345,155,8,1],[386,342,139,-8,-1],[446,349,175,8,1],[492,343,138,-7,-1],[553,346,198,6,1],[606,342,157,9,-1],[656,340,222,-8,1],[711,344,255,7,-1],[770,341,235,10,1],[798,342,190,8,-1]].map(([x,y,h,l,m],i)=>plant(x,y,h,far,l,i*.6,m,false)).join(''),'','opacity=".78"');
// Far fish pass behind the midground kelp. Each group swims at a different depth.
art+=G(G(school(30,116,.65,'#91c7ca',31,-8)+school(79,145,.48,'#8abfc8',31,-8)+school(108,122,.56,'#9bd1cd',31,-8),'','class="forest-swim forest-swim-one"')+G(school(20,202,.48,'#6eb3c0',39,-18)+school(61,184,.44,'#7bbcc3',39,-18)+school(94,213,.61,'#72b5c1',39,-18),'','class="forest-swim forest-swim-two"'),'','class="forest-fish-layer forest-motion" opacity=".8"');
art+=P('M0 324 Q83 295 151 320 Q227 349 312 326 Q420 292 503 324 Q615 358 697 316 Q759 293 800 314V450H0Z','#538e99');
art+=P('M0 341 Q102 325 188 345 Q273 365 375 339 Q472 318 563 346 Q665 366 800 332V450H0Z','#83b2ae');
// Midground groves frame the three-chest clearing. Tall silhouettes live near
// the sides; the central swimming area remains readable.
art+=[[19,349,299,-13,1],[61,344,249,10,-1],[110,348,202,-7,1],[150,344,156,12,-1],[254,343,175,-7,1],[293,340,128,7,-1],[468,342,145,-8,1],[519,344,172,6,-1],[665,345,168,-10,1],[720,345,240,-8,-1],[774,350,284,9,1],[811,353,311,12,-1]].map(([x,y,h,l,m],i)=>plant(x,y,h,mid,l,1+i*.55,m)).join('');
art+=rock(81,344,.8,'#537e98','#78a2b0','#436a87')+rock(311,341,.64,'#5b8299','#88aab5','#476f87')+rock(532,343,.7,'#58849a','#87aab4','#426f86')+rock(738,344,.9,'#547f96','#7e9fae','#426d84');
art+=fan(110,350,.39,'#b98da9','#e3b0bb')+sponge(282,345,.65)+fan(526,350,.37,'#c095b1','#edb9c5',-1)+sponge(718,346,.67);
// Wide, pale sea floor. The chests' real bottom edges sit within this clearing.
art+=P('M0 367 Q82 347 177 358 Q282 369 396 354 Q508 340 609 358 Q717 373 800 352 V450H0Z','#a8c8b5');
art+=P('M0 396 Q139 373 253 393 Q376 413 500 392 Q635 371 800 390 V450H0Z','#c4d5bc');
art+=P('M0 431 Q130 406 244 424 Q386 445 505 422 Q635 397 800 415 V450H0Z','#a1c3b0');
art+=P('M86 392 Q141 383 174 387 M280 409 Q341 398 377 406 M475 378 Q516 373 555 380 M650 409 Q699 398 744 406','none','#88b5aa',2.2);
art+=G(P('M79 374 Q119 355 158 369 Q196 384 241 368 Q210 392 166 386 Q122 373 79 374Z','#e6e9c7')+P('M314 387 Q354 371 396 383 Q433 392 470 378 Q443 403 393 397 Q355 383 314 387Z','#e6e9c7')+P('M548 405 Q584 387 626 397 Q669 407 712 390 Q673 418 627 410 Q586 400 548 405Z','#e6e9c7'),'','class="forest-caustics forest-motion" opacity=".48"');
for(const [x,y,s] of [[83,411,1],[143,429,.6],[272,383,.5],[324,427,.85],[453,420,.65],[550,411,.8],[691,432,.8],[743,387,.5]])art+=E(x,y,5*s,2.2*s,'#89b5aa')+E(x+9*s,y-3*s,2.5*s,1.3*s,'#e4dfc1');
art+=shell(113,399,.46)+star(288,424,.82,-12)+shell(468,403,.37)+star(562,427,.64,18)+shell(706,397,.48);
// Low detail stays near the edges, not in the Pigfish/chest interaction lane.
art+=rock(25,412,1.02,'#667a98','#95a1b2','#4b6384')+rock(772,403,.98,'#657c98','#9aa8b8','#4e6686');
art+=plant(13,436,183,near,11,1,1);
// Foreground frame: plants, fans and stones are restricted to the margins.
art+=plant(-6,451,235,foreground,-9,1,1)+plant(40,450,137,near,14,3,-1)+plant(801,452,248,foreground,9,4,-1)+plant(764,448,151,near,-11,2,1);
art+=fan(30,439,.79,'#d58ea4','#f5b9bd')+fan(760,437,.85,'#cb82a0','#f2b4be',-1)+sponge(60,442,.68)+sponge(744,445,.58);
art+=rock(5,451,1.12,'#575b85','#8588ac','#454e77')+rock(60,456,.85,'#716b92','#a19bb7','#575b82')+rock(793,454,1.25,'#575b85','#8588ac','#454e77')+rock(741,457,.84,'#706b93','#a09ab7','#55577e')+star(99,444,.57,-5)+shell(691,445,.35);
art+=G([[77,371,4,13,-3],[90,393,2.8,15,-9],[133,342,3.5,18,-7],[303,347,2.8,14,-11],[528,367,4,17,-4],[715,358,3,16,-13],[741,390,5,19,-8],[759,337,2.5,12,-5]].map(a=>bubbles(...a)).join(''),'','class="forest-bubble-layer forest-motion" opacity=".8"');
export const kelpForestArt='<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="kelp-forest-art">'+art+'</svg>';
