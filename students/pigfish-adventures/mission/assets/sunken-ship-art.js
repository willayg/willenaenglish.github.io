// Sunken ship: a complete new composition with the original mission coordinates.
// The wreck occupies the middle distance; the shark and map stay on separate
// gameplay layers. Flat color planes, deliberately simple highlights and
// curved hand-drawn contours match the cove bedroom and kelp forest.
const P=(d,f,s='none',w=1,extra='')=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
const E=(x,y,rx,ry,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const G=(body,t='',a='')=>'<g '+(t?'transform="'+t+'" ':'')+a+'>'+body+'</g>';
function weed(x,y,h,flip,colors,phase){const [a,b,c]=colors;return G(G(P('M0 0 C-17 -24 10 -39 -6 -64 C-20 -88 -8 -110 0 -128 C-4 -101 20 -87 11 -65 C1 -43 17 -22 0 0Z',a)+P('M3 -9 C18 -30 38 -29 39 -55 Q25 -45 16 -48 Q1 -42 3 -9Z',b)+P('M-3 -25 C-21 -43 -43 -44 -44 -69 Q-23 -57 -14 -60 Q2 -48 -3 -25Z',b)+P('M5 -58 C18 -77 36 -71 38 -96 Q24 -87 19 -89 Q3 -77 5 -58Z',c)+P('M-3 -79 Q-25 -91 -22 -115 Q-14 -105 -4 -104 Q6 -95 -3 -79Z',c)+P('M1 -5 Q6 -35 1 -56 Q-6 -79 1 -110','none',a,1.5),'','class="ship-weed-sway" style="--sway-delay:'+(-phase)+'s;--sway-time:'+(5+phase%3)+'s"'),'translate('+x+' '+y+') scale('+flip*h/128+' '+h/128+')');}
function rock(x,y,s,a,b,c){return G(E(0,5,44,9,'#214c6760')+P('M-42 0 Q-44 -17 -27 -30 Q-9 -44 18 -34 Q43 -28 44 -6 Q31 11 2 11 Q-27 11 -42 0Z',a)+P('M-36 -10 Q-20 -32 4 -34 Q27 -32 34 -19 Q11 -23 -8 -13 Q-23 -6 -36 -10Z',b)+P('M-36 1 Q5 12 41 -7 Q38 9 0 13 Q-26 13 -36 1Z',c),'translate('+x+' '+y+') scale('+s+')');}
function coral(x,y,s,a,b){return G(E(0,3,24,6,'#345a6b60')+P('M-7 0 Q-9 -21 -29 -39 Q-42 -50 -32 -57 Q-23 -64 -13 -42 Q-17 -57 -17 -74 Q-15 -86 -6 -81 Q3 -78 0 -56 L1 -42 Q13 -55 10 -82 Q9 -94 18 -94 Q28 -90 25 -78 L20 -49 Q35 -65 43 -59 Q51 -50 38 -39 Q21 -23 12 0Z',a)+P('M0 -4 Q-7 -29 -29 -48 M3 -15 L-9 -72 M7 -17 Q18 -47 18 -84 M12 -7 Q25 -34 39 -51','none',b,2.4),'translate('+x+' '+y+') scale('+s+')');}
function fish(x,y,s,c){return G(G(P('M-18 0 Q-8 -12 10 -3 Q16 0 10 3 Q-8 12 -18 0Z',c)+P('M8 -3 L20 -10 Q23 -10 22 0 L22 10 Q20 11 8 3Z',c),'scale('+s+')','class="ship-fish-bob"'),'translate('+x+' '+y+')');}
function bubble(x,y,r,d,delay){return G(E(0,0,r,r,'#d9f3e418','#b7e3e0',1.25)+P('M'+(-r*.65)+' '+(-r*.15)+' Q'+(-r*.45)+' '+(-r*.65)+' 0 '+(-r*.72),'none','#e4f7e6',.9),'translate('+x+' '+y+')','class="ship-bubble" style="--bubble-duration:'+d+'s;--bubble-delay:'+delay+'s"');}
function barnacles(x,y,s){return G(E(-8,-2,7,5,'#cabaa5','#8b848b',1)+E(-8,-3,2.4,1.8,'#7f777e')+E(6,-7,8,6,'#dfcbb0','#9c9291',1)+E(6,-8,3,2,'#817d85')+E(12,3,5,4,'#c3b4a3'),'translate('+x+' '+y+') scale('+s+')');}
function port(x,y,s){return G(E(0,0,31,31,'#634b4b')+E(0,0,28,28,'#cfaa74','#574d56',2.6)+E(0,0,21,21,'#244b64','#986f58',2.8)+P('M-14 -12 Q-6 -20 6 -16','none','#81bec3',3)+E(-23,0,2,2,'#f5dba1')+E(23,0,2,2,'#f5dba1')+E(0,-23,2,2,'#f5dba1')+E(0,23,2,2,'#f5dba1'),'translate('+x+' '+y+') scale('+s+')');}
const far=['#327b91','#3e8796','#529da4'],near=['#245c6b','#3d817c','#70ae98'];
let a='<rect width="800" height="450" fill="#1c5b83"/>';
// Deep cobalt water, softly layered silhouettes and a pale surface.
a+=P('M0 0H800V125 Q729 98 672 120 Q604 145 535 108 Q457 73 381 115 Q292 153 224 105 Q135 59 0 110Z','#2b7b9d');
a+=P('M0 0H800V52 Q710 27 636 53 Q559 76 492 42 Q407 11 331 43 Q247 68 179 36 Q94 11 0 45Z','#489bb0');
a+=P('M0 0H800V13 Q731 28 661 14 Q591 3 519 17 Q441 31 370 12 Q285 0 214 17 Q118 29 0 11Z','#82c4ca');
a+=P('M0 233 Q67 170 139 193 Q199 210 264 171 Q343 147 412 190 Q473 213 545 185 Q648 141 800 199V410H0Z','#266c8c');
a+=P('M0 295 Q81 239 153 267 Q218 295 287 262 Q372 221 457 261 Q553 295 625 249 Q718 212 800 254V411H0Z','#2c7187');
a+=G(P('M29 0H84L234 360 166 362Z','#b9e6dd')+P('M266 0H313L397 340 348 346Z','#bce9da')+P('M512 0H559L647 340 592 352Z','#c5ecdd')+P('M710 0H733L774 348 745 348Z','#b6e4db'),'','class="ship-rays ship-motion" opacity=".16"');
a+=[[17,346,205,1],[81,344,139,-1],[140,342,175,1],[210,343,133,-1],[282,340,172,1],[355,347,126,-1],[451,345,155,1],[528,344,115,-1],[625,345,187,1],[706,349,165,-1],[783,350,220,1]].map(([x,y,h,m],i)=>weed(x,y,h,m,far,i*.61)).join('');
a+=G(G(fish(22,94,.65,'#8fc9d0')+fish(68,114,.48,'#8fc9d0')+fish(104,93,.55,'#a1d4d2'),'','class="ship-school-left"')+G(fish(26,164,.45,'#69aebd')+fish(65,147,.6,'#75b9c2')+fish(98,173,.46,'#69aebd'),'','class="ship-school-right"'),'','class="ship-motion" opacity=".8"');
// The wreck is a recognizable, slanted wooden sailing vessel: broken mast,
// torn sail, raised quarterdeck and a curved, ribbed hull. All shapes share
// this single coordinate transform; no scattered or disconnected ship parts.
a+=E(330,349,259,30,'#19485f55');
let wreck='';
const edge='#4d4659',wood='#8f6c68',woodHi='#b98f78',woodDark='#665162';
const hull='M49 202 Q81 215 109 211 L132 176 L159 202 Q264 222 357 202 Q441 190 514 153 L571 128 Q565 170 548 216 Q530 277 474 309 Q384 353 255 341 Q131 327 89 278 Q62 244 49 202Z';
wreck+=P('M149 190 L157 47 L171 38 L179 51 L188 30 L202 43 L186 203Z','#775a60',edge,3.5);
wreck+=P('M166 55 L174 182','none','#c1987e',6);
wreck+=P('M172 80 L319 104 L316 115 L170 91Z','#946f69',edge,3);
wreck+=P('M174 85 Q235 92 310 108 L306 150 L284 142 L275 174 L249 153 L230 182 L213 151 L184 164Z','#a9a5ad',edge,3);
wreck+=P('M183 93 Q196 113 187 148 M225 99 Q239 126 231 165 M273 106 Q278 124 278 142','none','#d4c4b5',3);
wreck+=P('M174 54 Q223 102 286 174 M195 44 Q326 80 433 184','none','#6a6777',2.1);
wreck+=G(P('M0 0 Q34 -8 68 8 L61 40 Q31 27 0 35Z','#3a455b',edge,2.4)+G(E(0,-2,8,8,'#e1d9c5')+P('M-5 1H5V9H-5Z','#e1d9c5')+E(-3,-2,2,2,'#3a455b')+E(3,-2,2,2,'#3a455b')+P('M-12 13L12 4 M-12 4L12 13','none','#e1d9c5',2.8),'translate(34 15)'),'translate(174 41)','class="ship-flag"');
wreck+=P('M378 195 L389 132 Q437 111 499 114 L521 87 L561 95 L573 160 Q525 185 462 200Z',wood,edge,4);
wreck+=P('M390 137 Q440 120 497 124 L525 96 L563 104 L559 124 Q495 155 392 152Z',woodHi,edge,3);
wreck+=P('M403 150 L401 186 M420 145 L418 181 M484 140 L484 173 M538 127 L535 159','none','#6e535e',2.6);
wreck+=P('M420 147 Q441 132 458 142 L456 170 L421 179Z','#315970','#c9ad80',4);
wreck+=P('M477 134 Q492 121 511 126 L508 154 L475 165Z','#315970','#c9ad80',4);
wreck+=P('M437 143 L437 174 M492 131 L491 159','none','#d3bd91',2.5);
wreck+=P('M388 129 Q476 112 521 87 L561 95','none','#d9b18a',6);
wreck+=P(hull,wood,edge,5);
wreck+='<clipPath id="ship-hull-mask">'+P(hull,'#fff')+'</clipPath>';
wreck+=G(P('M49 205 Q274 260 573 134 L555 174 Q278 282 66 233Z',woodHi)+P('M70 242 Q295 293 551 191 L540 212 Q298 319 83 263Z','#a17a6c')+P('M90 280 Q293 340 530 231 L514 258 Q308 371 113 303Z','#a37c70')+P('M105 303 Q301 362 512 258 L484 320 L246 363Z',woodDark)+P('M63 230 Q274 280 559 166 M80 260 Q297 317 547 204 M101 292 Q311 347 524 241 M150 322 Q325 361 483 290','none','#604c5d',3.3)+P('M158 230 L151 274 M230 246 L222 294 M334 246 L336 304 M409 223 L414 281 M479 193 L489 241 M197 305 L194 328','none','#775963',2.1)+P('M77 215 Q257 251 452 193','none','#d0a98a',4.5),'','clip-path="url(#ship-hull-mask)"');
wreck+=P(hull,'none',edge,5);
wreck+=P('M56 199 Q100 222 123 201 L136 180 L159 202 Q276 222 355 203 Q466 182 571 127','none','#d1a980',7);
wreck+=P('M60 199 Q89 188 108 192 L111 173 L124 166 L132 176','none',edge,4);
wreck+=P('M114 204 L112 182 M204 215 L204 194 M248 219 L248 195 M299 215 L298 192 M349 203 L346 180 M402 186 L397 162 M452 168 L447 145 M506 144 L500 123','none','#6f565d',4.3);
wreck+=P('M157 185 L201 194 Q274 205 347 181 Q431 150 498 123','none','#ae917d',4);
wreck+=port(166,258,.84)+port(262,275,.83)+port(365,256,.82);
wreck+=P('M435 207 Q463 192 477 216 L476 251 Q452 269 430 252 L429 224Z','#294c61',edge,4);
wreck+=P('M438 204 L432 227 L442 237 L435 255 M473 204 L463 225 L476 231','none','#c0977e',4);
wreck+=P('M104 279 Q137 291 163 285 M289 316 Q323 316 353 303 M486 263 Q503 254 512 245','none','#d1a58b',2.8);
wreck+=barnacles(122,267,.72)+barnacles(204,313,.8)+barnacles(399,291,.9)+barnacles(493,238,.68);
wreck+=P('M148 307 Q159 287 151 266 Q177 281 169 311 M311 337 Q306 309 322 295 Q318 321 328 333 M492 294 Q484 273 502 252 Q499 281 507 285','none','#4a847d',7);
// Ropes hang from the broken rail; mild water motion, anchored at the top.
wreck+=G(P('M381 195 Q364 228 388 242 Q409 257 396 277','none','#d2a77d',4)+P('M388 199 Q373 229 394 240','none','#9c7c6e',2),'','class="ship-rope"');
a+=G(wreck,'translate(-3 12) rotate(-6 305 250) scale(1.04)');
a+=P('M0 354 Q90 330 176 350 Q247 367 339 354 Q457 323 552 348 Q675 369 800 340V450H0Z','#83aaa7');
a+=P('M0 389 Q121 369 237 385 Q350 402 468 379 Q620 355 800 380V450H0Z','#b2cabb');
a+=P('M0 425 Q154 405 273 425 Q408 442 554 417 Q665 396 800 418V450H0Z','#91b9ad');
// Abandoned anchor and plank debris on the far left; the play lane remains
// empty on the right for the pirate and his interactive map.
a+=G(E(0,5,35,9,'#537f8850')+P('M-5 -71H5V-14 Q23 -11 34 -31 L44 -21 Q29 4 3 5 Q-26 5 -42 -21 L-32 -31 Q-21 -11 -5 -14Z','#63768b','#45576c',3)+E(0,-78,10,10,'none','#45576c',6)+P('M-25 -48H25','none','#45576c',7)+P('M-24 -50H24','none','#9aabb0',2),'translate(105 386) rotate(-26) scale(.8)');
a+=G(P('M-56 -5 L29 -15 L39 -8 L-49 7Z','#a78c7d','#776574',2)+P('M-41 -2 L21 -10','none','#d1ae93',1.8)+P('M-22 13 L48 5 L56 13 L-15 24Z','#927a78','#776574',2),'translate(318 380) rotate(5)');
a+=rock(41,382,.8,'#66849c','#96aab7','#526d88')+rock(433,383,.57,'#66849c','#91a8b1','#526d88')+rock(742,370,.82,'#66849c','#96aab7','#526d88');
a+=G(P('M60 395 Q108 375 152 391 Q189 403 229 385 Q198 412 152 406 Q102 393 60 395Z','#e0e9d2')+P('M328 419 Q369 400 416 411 Q469 421 508 398 Q475 431 419 424 Q375 414 328 419Z','#e0e9d2')+P('M578 389 Q612 373 658 382 Q699 394 738 375 Q710 405 659 398 Q618 385 578 389Z','#e0e9d2'),'','class="ship-caustics ship-motion" opacity=".5"');
a+=P('M132 412 Q165 405 193 410 M258 435 Q296 426 326 431 M473 390 Q503 385 536 391 M630 432 Q680 421 712 429','none','#81a9a4',2.2);
for(const [x,y,s] of [[88,420,1],[219,400,.7],[275,435,.9],[423,408,.6],[553,436,.8],[672,411,.9],[719,390,.6]])a+=E(x,y,5*s,2*s,'#7fa7a5')+E(x+9*s,y-3*s,2.4*s,1.4*s,'#dfdbc1');
a+=weed(-3,447,221,1,near,1)+weed(41,445,139,-1,near,3)+weed(800,449,208,-1,near,4)+weed(758,441,143,1,near,2);
a+=coral(42,438,.76,'#c58ea9','#f1b7bb')+coral(761,435,.79,'#c98fa7','#eeb6bd')+coral(83,443,.38,'#8ca7b1','#c6d4c9');
a+=rock(9,451,1.03,'#5c6689','#858eaa','#454e74')+rock(62,454,.76,'#6d7493','#99a0b5','#535b7a')+rock(791,454,1.18,'#5b6488','#8791a9','#475273')+rock(739,456,.75,'#727b97','#9ca7b7','#535e7c');
a+=G([[44,377,3,13,-3],[87,391,4,17,-9],[228,344,2.5,14,-6],[417,339,3,17,-12],[667,365,3,18,-7],[735,375,4.5,15,-10],[779,345,2.8,12,-3]].map(v=>bubble(...v)).join(''),'','class="ship-motion" opacity=".8"');
export const sunkenShipArt='<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" class="sunken-ship-art" aria-hidden="true">'+a+'</svg>';
