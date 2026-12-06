import {floorCaustics} from './floor-caustics.js?v=light1';
// The royal hall: coral-stone architecture, pearl inlays, underwater windows
// and a scallop-shell throne. The king and crown remain separate game layers.
const P=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>';
const E=(x,y,rx,ry,f,s='none',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const G=(body,t='',attrs='')=>'<g '+(t?'transform="'+t+'" ':'')+attrs+'>'+body+'</g>';
const gold='#d5a76d',pale='#f1d6aa',edge='#6b7392';
const floor='M0 332 Q210 321 400 330 T800 330 V450H0Z';
function fish(x,y,s,c){return G(G(P('M-16 0 Q-7 -10 9 -3 Q15 0 9 3 Q-7 10 -16 0Z',c)+P('M8 -2 L20 -9 L19 9 L8 2Z',c),'scale('+s+')','class="palace-fish-bob"'),'translate('+x+' '+y+')');}
function windowArch(x,y,w,h,id){
 const shape='M'+(-w/2)+' '+h+' V'+(w*.5)+' A'+w/2+' '+w/2+' 0 0 1 '+w/2+' '+w*.5+' V'+h+'Z';
 const frame='M'+(-w/2-10)+' '+(h+9)+' V'+(w*.5)+' A'+(w/2+10)+' '+(w/2+10)+' 0 0 1 '+(w/2+10)+' '+w*.5+' V'+(h+9)+'Z';
 let a=P(frame,'#b6b8cd',edge,3)+P(shape,'#4fa7bf','#d8c7ba',5);
 a+='<clipPath id="palace-window-'+id+'">'+P(shape,'white')+'</clipPath>';
 a+=G(P('M-130 -10 H130 V45 Q65 61 0 37 Q-60 12 -130 43Z','#87d1d0')+
 P('M-130 74 Q-55 44 0 77 Q54 110 130 65 V250 H-130Z','#368ba9')+
 P('M-130 131 Q-58 100 0 133 T130 120V250H-130Z','#286a94')+
 P('M-120 207 Q-59 166 0 197 T130 181 V250 H-130Z','#388495')+
 G(P('M-40 5 L-12 5 L59 220 L14 220Z','#d1f4dc')+P('M20 0H35L107 225H73Z','#d1f4dc'),'','class="palace-window-rays palace-motion" opacity=".22"')+
 G(fish(-95,80,.65,'#b6e4dd')+fish(-54,95,.46,'#a4d6d5')+fish(-23,79,.55,'#a4d6d5'),'','class="palace-school palace-motion"')+
 P('M-65 240 Q-100 182 -65 151 Q-80 192 -49 207 L-42 240Z','#398b94')+P('M48 240 Q18 191 55 162 Q40 193 65 216L70 240Z','#459c9e')+
 P('M-23 30 Q-43 40 -48 57','none','#e1f5e8',4),
 '', 'clip-path="url(#palace-window-'+id+')"');
 a+=P(shape,'none','#e9d3b7',4)+P('M'+(-w/2-13)+' '+(h+6)+' H'+(w/2+13)+' L'+(w/2+18)+' '+(h+17)+' H'+(-w/2-18)+'Z','#e0c4a6',edge,2);
 return G(a,'translate('+x+' '+y+')');
}
function column(x,y,h,s=1){const a=P('M-25 0 H25L32 13V28H-32V13Z','#e4c6b2',edge,2)+P('M-21 28 H21 V'+(h-31)+'H-21Z','#c1bed1',edge,2)+P('M-16 33 H-5 V'+(h-34)+'H-16Z','#e1d9d9')+P('M8 34 H19 V'+(h-34)+'H8Z','#9ba4c1')+P('M-26 '+(h-31)+' H26 V'+(h-15)+'H-26Z','#d9c0ae',edge,2)+P('M-34 '+(h-15)+' H34V'+h+'H-34Z','#b2afc4',edge,2)+P('M-30 13H30M-30 '+(h-12)+'H30','none','#f7e2c5',3);return G(a,'translate('+x+' '+y+') scale('+s+')');}
function banner(x,y,s){
 let a=P('M-25 0 H25 V108 Q0 99 -25 108Z','#8c496d','#684c74',2)+P('M-20 3 V101 M20 3V101','none','#e4b785',2.8)+P('M-11 52 Q-13 35 0 33 Q13 35 11 52 Q8 60 0 64 Q-8 60 -11 52Z','#e3bf8b')+P('M0 36V60 M-8 43L0 59 8 43','none','#a67975',1.4)+P('M-22 105 Q0 95 22 105','none','#e4b785',3);
 return G(P('M-32 -2 H32','none','#b48e69',6)+E(-34,-2,5,5,pale)+E(34,-2,5,5,pale)+G(a,'','class="palace-banner"'),'translate('+x+' '+y+') scale('+s+')');
}
function lamp(x,y,s){return G(P('M0 -28V0','none',gold,4)+E(0,0,14,8,'#c49871',edge,2)+P('M-21 25 Q-20 1 0 1 Q20 1 21 25 Q10 34 0 29 Q-10 34 -21 25Z','#f5d897','#b68b70',2)+P('M-11 24 Q-11 5 -5 4 M6 5Q12 13 12 24','none','#fff0c2',2.2)+E(0,29,4,4,'#eac4a1')+G(E(0,17,33,30,'#ffe3aa22'),'','class="palace-lamp-glow palace-motion"'),'translate('+x+' '+y+') scale('+s+')');}
function coral(x,y,s,flip=1){return G(E(0,3,27,6,'#526b8760')+P('M-5 0 Q-9 -20 -27 -39 Q-37 -46 -30 -53 Q-22 -57 -12 -38 Q-17 -53 -13 -71 Q-9 -80 -1 -74 Q4 -67 2 -45 Q11 -58 9 -76 Q8 -87 17 -86 Q25 -83 22 -67 L16 -43 Q29 -57 36 -51 Q43 -43 32 -32 Q17 -20 9 0Z','#c48fac','#896b94',2)+P('M0 -4L-8 -65 M3 -12Q14 -40 17 -75 M8 -6Q20 -29 31 -45 M-3 -10Q-13 -29 -28 -46','none','#f0bfc8',2),'translate('+x+' '+y+') scale('+s*flip+' '+s+')');}
function weed(x,y,s,phase){return G(G(P('M0 0 C-16 -23 8 -38 -4 -56 C-17 -75 -7 -94 1 -110 Q-2 -87 17 -69 Q24 -43 7 -26 Q-2 -14 0 0Z','#427c87')+P('M-2 -11 Q-28 -29 -33 -50 Q-19 -40 -9 -43 Q7 -29 -2 -11Z','#73aea4')+P('M7 -29Q24 -40 33 -67Q39 -47 26 -36Q13 -24 7 -29Z','#73aea4')+P('M1 -3Q7 -29 2 -52Q-6 -75 1 -95','none','#a0c5b5',1.8),'','class="palace-weed" style="--sway-delay:'+(-phase)+'s"'),'translate('+x+' '+y+') scale('+s+')');}
function bubble(x,y,r,d,delay){return G(E(0,0,r,r,'#d9f3e41b','#b7e3e0',1.1)+P('M'+(-r*.6)+' '+(-r*.15)+'Q'+(-r*.4)+' '+(-r*.6)+' 0 '+(-r*.7),'none','#f3fbe2',.8),'translate('+x+' '+y+')','class="palace-bubble" style="--bubble-duration:'+d+'s;--bubble-delay:'+delay+'s"');}
let a='<rect width="800" height="450" fill="#577f9f"/>';
// Architecture in broad, clean shapes: recessed gallery, arch mouldings,
// carved stone blocks and warm shell sconces.
a+=P('M0 0H800V328H0Z','#7c9bb1')+P('M0 0H800V50 Q687 29 580 45 Q400 67 219 44 Q96 30 0 52Z','#566f92');
a+=P('M0 42 Q169 20 340 40 T680 36 Q749 31 800 42 V57 Q731 49 680 54 Q507 74 340 58 T0 60Z','#d0bac4','#8490ad',2);
a+=P('M0 65 Q154 51 323 66 T655 65 Q748 52 800 65 V75 Q748 63 655 76 Q485 90 323 77 T0 77Z','#b0b5ca');
a+=P('M0 260Q400 244 800 260V331H0Z','#91a9bc')+P('M0 264Q400 248 800 264','none','#cfccd4',4);
a+=P('M0 305Q400 293 800 305','none','#7a91a8',2);
for(const x of [55,200,350,500,650,780])a+=P('M'+x+' 77V91 M'+x+' 270V299','none','#6f8aa5',2);
a+=windowArch(147,76,137,170,'left')+windowArch(376,83,119,157,'middle');
a+=column(52,72,255,.92)+column(253,65,263,.96)+column(475,65,267,.98)+column(757,67,265,.98);
a+=banner(251,87,.74)+banner(757,87,.74)+lamp(55,122,.83)+lamp(469,122,.83);
// Raised throne alcove aligns with the king at (584,247.5) and leaves
// the gift crown at (531.2,158.4) entirely unpainted until completion.
a+=P('M500 299 V151 Q500 103 543 80 Q584 59 625 80 Q684 106 684 151V299Z','#6686a2','#b9adbf',4);
a+=P('M514 292 V151 Q514 112 551 94 Q584 76 617 94 Q669 113 669 151V292Z','#557c99','#dfc8bb',4);
a+=P('M522 153 Q522 117 557 101 Q584 86 612 101 Q659 118 659 153','none','#b8d0cb',3);
a+=E(591,94,8,8,'#efe0c1',gold,2);
a+=P(floor,'#b5c9c4')+P('M0 372 Q400 360 800 372V450H0Z','#cbd6cb')+P('M0 421 Q400 408 800 421V450H0Z','#a4c2bd');
for(const x of [-60,40,140,240,340,440,540,640,740,840]){
 const near=400+(x-400)*1.65;a+=P('M'+x+' 331 L'+near+' 450','none','#8eaeaf',1.6);
}
a+=P('M0 359 Q400 352 800 359 M0 397 Q400 391 800 397','none','#8fadb1',1.7);
a+=floorCaustics('palace',floor);
// Dais, shell throne and runner are distinct depth planes. All foreground
// decoration stays outside the central lane and finale guest positions.
a+=E(585,351,154,20,'#476a8050');
a+=P('M451 334 Q585 357 719 334 L734 353 Q585 385 435 353Z','#a7a8bf',edge,3);
a+=P('M435 353 Q585 385 734 353V365 Q585 397 435 365Z','#7b90ac',edge,3);
a+=P('M463 317 Q585 338 706 317 L719 334 Q585 357 451 334Z','#e2c8b2',edge,3);
a+=P('M451 334 Q585 357 719 334','none','#f2d8bb',4);
// Shell-backed throne with pearl-inlaid frame, burgundy cushion, low armrests.
const shell='M584 293 C537 279 481 245 472 198 C467 174 482 155 507 165 C495 132 517 114 542 131 C549 98 574 99 584 122 C601 99 625 105 632 132 C657 114 679 133 667 165 C692 155 707 178 699 201 C686 248 632 280 584 293Z';
a+=P(shell,'#ba9bc6','#796a94',4);
a+=P('M584 285 Q527 246 507 166 M584 285 Q555 231 542 132 M584 285V125 M584 285 Q614 231 632 132 M584 285 Q640 241 667 166','none','#8e7ba8',4);
a+=P('M481 196 Q473 165 507 174 Q504 133 541 142 Q554 111 584 133 Q613 113 632 141 Q669 130 667 175 Q699 166 691 197','none','#eed5dc',5);
a+=P('M514 272 Q582 249 651 272 L671 301 Q585 324 498 301Z','#a56287',edge,4);
a+=P('M498 301 Q585 324 671 301 V318 Q585 343 498 318Z','#885376',edge,3);
a+=P('M502 282 Q584 266 667 282','none','#d5a1b6',4);
a+=P('M493 269 Q476 267 477 287 L490 313 Q505 319 515 308 L509 285 Q508 273 493 269Z','#d6b284',edge,3)+P('M676 269 Q693 267 692 287 L679 313 Q664 319 654 308 L660 285 Q661 273 676 269Z','#d6b284',edge,3);
a+=E(493,279,9,9,'#f2dfca',gold,2)+E(676,279,9,9,'#f2dfca',gold,2);
a+=P('M500 319 Q585 339 670 319','none','#e9c693',4);
// An understated royal carpet, away from the throne, leaves the lighting
// visible on both sides and the entire central swimming area open.
a+=P('M248 389 Q382 372 473 391 L530 449 H174Z','#a07ea9','#806c99',2);
a+=P('M256 396 Q379 382 465 398 L508 450 H196Z','#bd96b5');
a+=P('M257 394Q380 381 468 397 L510 450 M257 394L195 450','none','#e7c3b3',3);
a+=P('M314 425 L350 411 L386 425 L350 439Z','#d9b3bf')+P('M330 425 L350 418 L370 425 L350 432Z','#9c7fa6');
// Small planters, pearl shells and marine plants at the margins.
function planter(x,y,s,flip){return G(weed(-12,-12,.67,2)+weed(15,-12,.53,4)+coral(1,-10,.55,flip)+E(0,1,30,7,'#627f9460')+P('M-29 -16 Q0 -4 29 -16 L22 10 Q0 20 -22 10Z','#a49ab8',edge,2.6)+E(0,-17,29,7,'#d6c2ca',edge,2)+P('M-20 -12Q0 -4 20 -12','none','#eddbd6',3),'translate('+x+' '+y+') scale('+s+')');}
a+=planter(43,391,1.05,1)+planter(758,390,1.0,-1);
a+=G(E(0,4,29,7,'#64899a50')+P('M-25 1 Q-33 -20 -14 -23 Q-8 -35 1 -25 Q12 -36 20 -23 Q36 -20 26 1Z','#ce9eb6','#927c9e',2)+P('M0 1L-14 -20 M0 1V-24 M0 1L20 -20','none','#edc5cc',2)+E(0,-5,8,8,'#f6e1d0',pale,1.3),'translate(99 427) scale(.8)');
a+=G([[39,358,3,16,-3],[97,346,2.5,19,-10],[213,333,2.7,15,-8],[449,343,3,19,-6],[730,348,3.5,17,-12],[775,389,4,15,-5]].map(v=>bubble(...v)).join(''),'','class="palace-motion" opacity=".65"');
export const royalPalaceArt='<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" class="royal-palace-art" aria-hidden="true">'+a+'</svg>';
