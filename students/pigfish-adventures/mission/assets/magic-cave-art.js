import {floorCaustics} from './floor-caustics.js?v=light1';
// Magic cavern: layered sandstone / violet rock, a bright spring of turquoise
// water, and a built-in circular door matched exactly to the separate puzzle prop.
const P=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const E=(x,y,rx,ry,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const G=(body,t='',a='')=>'<g '+(t?'transform="'+t+'" ':'')+a+'>'+body+'</g>';
const floor='M0 359 C104 335 170 350 264 343 Q383 327 470 348 Q603 373 800 338V450H0Z';
function stone(x,y,s,a,b,c){return G(E(0,4,46,10,'#263f6650')+P('M-43 0 Q-42 -20 -25 -31 L-5 -39 Q22 -38 39 -18 L45 -4 Q31 10 1 13 Q-28 10 -43 0Z',a)+P('M-36 -13 L-20 -29 L-5 -35 Q15 -35 30 -23 L14 -18 L-4 -21 L-19 -7Z',b)+P('M-38 1 Q0 10 43 -7 Q38 8 4 14 Q-24 15 -38 1Z',c),'translate('+x+' '+y+') scale('+s+')');}
function crystal(x,y,s,flip=1){return G(E(0,3,34,7,'#68d8d044')+P('M-26 0 L-37 -28 L-27 -42 L-13 -36 L-9 0Z','#6ab9c4','#405e85',2)+P('M-28 -39 L-27 -22 L-13 -36Z','#c9f4dc')+P('M-11 0 L-15 -63 L0 -85 L16 -63 L13 0Z','#70c9c9','#3f6488',2)+P('M0 -82 L-2 -55 L-12 -63Z','#ddf9db')+P('M0 -82 L16 -63 L-2 -55Z','#a8eee0')+P('M-2 -55 L0 0 L13 0 L16 -63Z','#51a9be')+P('M12 0 L18 -36 L34 -48 L45 -34 L34 0Z','#9cc7d7','#4d7094',2)+P('M34 -46 L31 -24 L44 -34Z','#d7f1df')+P('M-9 0 Q8 7 34 0','none','#537b9b',2),'translate('+x+' '+y+') scale('+s*flip+' '+s+')');}
function fan(x,y,s,flip=1){return G(P('M-6 0 Q-8 -23 -30 -39 Q-37 -47 -30 -53 Q-23 -58 -12 -38 Q-16 -53 -12 -70 Q-8 -79 -1 -74 Q4 -68 2 -44 Q9 -54 8 -75 Q8 -85 17 -84 Q25 -82 21 -67 L16 -43 Q29 -56 36 -51 Q43 -43 32 -32 Q17 -20 9 0Z','#b28ebc','#6f719a',2)+P('M0 -3 L-9 -65 M3 -12 Q14 -40 16 -75 M8 -6 Q20 -30 31 -45 M-3 -10 Q-13 -29 -28 -46','none','#e4bbd2',2),'translate('+x+' '+y+') scale('+s*flip+' '+s+')');}
function weed(x,y,h,phase){return G(G(P('M0 0 C-16 -27 10 -39 -5 -58 Q-18 -79 0 -105 Q-3 -83 15 -67 Q26 -42 7 -29 Q-2 -15 0 0Z','#488a91')+P('M-2 -11 Q-29 -30 -33 -50 Q-19 -40 -9 -43 Q7 -30 -2 -11Z','#70b4ac')+P('M7 -29 Q24 -40 33 -67 Q39 -47 26 -36 Q13 -24 7 -29Z','#79b8aa')+P('M0 -3 Q7 -24 3 -45 Q-4 -66 2 -90','none','#a6d2bf',1.8),'','class="cave-weed" style="--sway-delay:'+(-phase)+'s"'),'translate('+x+' '+y+') scale('+h/105+')');}
function bubble(x,y,r,d,delay){return G(E(0,0,r,r,'#daf7e61a','#bee8e2',1.2)+P('M'+(-r*.65)+' '+(-r*.2)+'Q'+(-r*.4)+' '+(-r*.65)+' 0 '+(-r*.7),'none','#e9f8e6',.8),'translate('+x+' '+y+')','class="cave-bubble" style="--bubble-duration:'+d+'s;--bubble-delay:'+delay+'s"');}
let a='<rect width="800" height="450" fill="#263c63"/>';
// The deep water-filled chamber is visible through the left-hand opening.
a+=P('M0 71 Q61 17 137 67 Q189 100 220 170 Q252 237 208 310 L0 386Z','#377b98');
a+=P('M0 102 Q65 56 121 101 Q175 141 181 205 Q186 253 139 306 L0 350Z','#4b9cad');
a+=P('M0 147 Q58 111 101 146 Q133 178 135 230 L0 318Z','#65b8bd');
a+=P('M0 256 Q52 215 110 241 Q154 266 173 308L0 359Z','#397e9a');
a+=P('M99 325 Q139 170 219 120 Q297 70 399 94 Q510 50 609 104 Q696 67 763 131 L800 344 Q618 402 389 363Z','#3e587c');
a+=P('M148 337 Q155 253 211 221 Q258 195 299 214 Q331 145 394 132 Q464 111 520 159 Q558 132 608 165 Q671 153 727 215 L800 350Z','#4f6689');
a+=P('M177 340 Q206 274 253 267 Q294 275 337 236 Q403 186 475 221 Q524 187 561 229 Q635 209 692 278 L800 365Z','#435a7a');
a+=P('M231 278 Q273 261 310 278 M342 236 Q390 212 433 226 M470 143 Q492 143 514 158 M175 210 Q198 163 232 143','none','#637da0',5);
a+=G(P('M0 23 L60 12 L259 347 L171 347Z','#b7e9df')+P('M75 27 L103 38 L335 342 L296 343Z','#b7e9df')+P('M335 9 L373 9 L464 351 L409 351Z','#c4e9e4'),'','class="cave-rays cave-motion" opacity=".14"');
// Arching ceiling: multiple broad graphic stone planes, split seams and
// blunt stalactites. The dark rim frames, rather than covers, the play area.
a+=P('M0 0H800V111 Q762 132 725 100 L691 79 Q662 107 627 77 L603 59 Q576 95 544 77 L502 47 Q470 77 434 51 L398 63 Q373 96 344 77 L318 55 Q282 102 247 78 L206 60 Q172 95 137 66 L93 40 Q51 73 0 62Z','#35476c');
a+=P('M0 0H800V56 Q753 83 710 58 Q669 26 627 51 Q591 67 548 43 Q505 14 461 45 Q410 57 371 35 Q329 70 285 48 Q233 24 191 50 Q139 62 90 31 Q48 50 0 38Z','#536789');
a+=P('M0 0H800V18 Q732 43 670 22 Q619 7 566 28 Q505 44 441 18 Q374 0 311 29 Q239 44 175 17 Q107 3 0 26Z','#697d9d');
a+=P('M208 64 Q225 74 247 78 Q261 82 272 75 L260 114 Q253 130 244 116 L228 86Z','#35476c');
a+=P('M341 74 Q359 92 379 79 L366 132 Q360 150 352 133Z','#35476c');
a+=P('M628 76 Q650 94 672 82 L656 119 Q649 131 643 120Z','#35476c');
a+=P('M113 48 Q142 60 165 56 M425 39 Q460 57 480 45 M697 51 Q730 74 749 68','none','#8393ae',3.5);
// Right wall and recessed door housing. Door radius 90, centre 612/220.5,
// exactly the same coordinates as mission's removable door object.
a+=P('M800 68 Q748 65 722 101 Q681 112 664 147 Q623 170 623 235 Q618 290 664 330 L800 372Z','#37496d');
a+=P('M800 86 Q762 89 735 132 L719 166 Q686 179 680 225 Q674 283 722 322 L800 335Z','#596d91');
a+=P('M800 109 Q772 124 760 150 L755 181 Q725 203 724 238 L742 293 L800 319Z','#6c81a2');
a+=P('M743 131 L732 162 L752 188 M771 252 L754 274 L770 296','none','#435b7c',4);
a+=E(612,220.5,113,113,'#74b6b4');
a+=E(612,220.5,107,107,'#b5b2cf','#55668a',3);
a+=E(612,220.5,97,97,'#827f9f','#d3c9da',3);
a+=E(612,220.5,90,90,'#172d4d');
a+=E(612,220.5,80,80,'#1e4360');
a+=P('M542 177 Q555 145 583 137 M565 129 Q584 119 606 119 M679 286 Q666 300 650 308','none','#e4d5e2',4);
for(let i=0;i<10;i++){const t=i*Math.PI*2/10;const x=612+102*Math.cos(t),y=220.5+102*Math.sin(t);a+=G(P('M0 -5 L4 0 L0 5 L-4 0Z','#f2dca8','#82799e',1),'translate('+x.toFixed(1)+' '+y.toFixed(1)+')');}
a+=P('M512 318 Q612 337 712 318 L732 340 Q612 366 491 340Z','#7f8daa','#53678a',3);
a+=P('M505 338 Q609 359 722 337 L743 355 Q612 383 480 357Z','#a1b1c5','#657c9d',3);
a+=P('M515 322 Q612 340 707 323','none','#c5c7d8',4);
a+=G(E(612,220.5,112,112,'none','#bcead3',3)+P('M544 140 Q612 106 677 140','none','#d8f4d9',3),'','class="cave-door-glow cave-motion" opacity=".5"');
// Layered floor behind all movable art. Keep broad central swimming lane
// open and preserve high contrast behind the octopus and map/crown.
a+=P('M0 336 Q92 311 184 333 Q263 347 354 327 Q432 313 518 335 Q650 352 800 317V450H0Z','#6687a0');
a+=P(floor,'#91a9b9');
a+=P('M0 390 Q118 368 231 388 Q342 404 451 384 Q618 358 800 382V450H0Z','#adbec4');
a+=P('M0 426 Q152 405 282 423 Q418 443 545 416 Q683 395 800 420V450H0Z','#829fb3');
a+=floorCaustics('cave',floor);
a+=P('M102 391 Q153 381 188 388 M295 418 Q332 410 376 415 M487 392 Q525 386 564 391 M647 428 Q691 419 729 425','none','#7899b2',2.5);
for(const [x,y,s] of [[100,415,1],[238,399,.7],[308,435,.8],[445,416,.6],[567,435,.8],[689,398,1]])a+=E(x,y,5*s,2*s,'#7899ad')+E(x+8*s,y-3*s,2*s,1.4*s,'#c9d1cf');
// A few luminous mineral clusters, kept at edges or behind the actors.
a+=stone(130,352,.77,'#69809f','#97aac1','#4f6587')+crystal(115,342,.49)+crystal(365,334,.38,-1)+stone(397,341,.6,'#667f9d','#a0b3c8','#4e6487');
a+=stone(52,398,1.1,'#657b9f','#9ba9c5','#4e638a')+stone(748,390,.87,'#687c9d','#a2b4c7','#4b6284');
a+=weed(27,441,143,1)+weed(64,440,104,3)+weed(781,443,156,4)+weed(739,443,108,2);
a+=fan(28,434,.77)+fan(756,438,.8,-1)+crystal(59,433,.9)+crystal(753,430,.88,-1);
a+=stone(8,450,1.18,'#4b5b80','#7886a7','#374a70')+stone(82,457,.78,'#5f7193','#a0abc2','#455c82')+stone(794,450,1.21,'#4c5e83','#8593b2','#384b72')+stone(725,457,.77,'#627594','#a1aec2','#465c83');
// Foreground cliff lips sit at the edges, not over the door or dialogue.
a+=P('M0 0V0 H24 Q8 39 28 77 Q40 108 27 143 Q9 190 33 232 Q43 254 27 293 Q14 318 26 352 Q45 387 31 424 L0 450Z','#415477');
a+=P('M800 0H781 Q798 40 779 80 Q766 110 781 144 Q795 180 779 219 Q768 254 789 287 Q799 320 783 351 Q770 382 782 420 L800 450Z','#425476');
a+=G([[44,383,3,14,-5],[83,357,4,16,-10],[159,354,2.4,18,-6],[368,348,3,17,-13],[691,365,3,15,-8],[734,384,4.3,17,-3]].map(v=>bubble(...v)).join(''),'','class="cave-motion" opacity=".8"');
a+=G(E(202,157,2.5,2.5,'#b3ddd9')+E(301,129,1.8,1.8,'#b3ddd9')+E(425,169,2.3,2.3,'#b3ddd9')+E(489,104,2,2,'#b3ddd9')+E(735,126,2.4,2.4,'#b3ddd9'),'','class="cave-sparkles cave-motion" opacity=".7"');
export const magicCaveArt='<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" class="magic-cave-art" aria-hidden="true">'+a+'</svg>';
