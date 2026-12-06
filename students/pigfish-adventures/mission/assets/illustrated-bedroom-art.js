// Smooth illustrated bedroom art, painted into high-resolution bitmap layers.
// Original mascot geometry is retained, but frames are baked once to canvas sheets.
// No SVG elements or SVG-to-image conversion are used by this renderer.
const TAU=Math.PI*2;
const ink='#211715';
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ellipse(g,x,y,rx,ry,fill,stroke,width=2){g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}}
function paint(g,d,fill,stroke,width=2){const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(p)}}
function linear(g,x,y,x2,y2,stops){const z=g.createLinearGradient(x,y,x2,y2);for(const [n,c] of stops)z.addColorStop(n,c);return z}
function radial(g,x,y,r,stops){const z=g.createRadialGradient(x,y,0,x,y,r);for(const [n,c] of stops)z.addColorStop(n,c);return z}
function round(g,x,y,w,h,r,fill,stroke,width=2){g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
function shell(g,x,y,s,fill='#edb6b1',edge='#a77c92'){
 g.save();g.translate(x,y);g.scale(s,s);
 paint(g,'M0 31 C-48 22 -78 0 -74 -26 C-72 -46 -56 -51 -42 -42 C-42 -64 -15 -74 0 -56 C16 -74 40 -65 42 -42 C57 -51 75 -43 75 -23 C77 2 48 23 0 31Z',fill,edge,3);
 paint(g,'M0 29 Q-27 4 -43 -40 M0 29 Q-14 -8 0 -56 M0 29 Q22 -9 42 -40 M0 29 Q47 6 65 -25 M0 29 Q-49 7 -65 -25',null,edge,2.3);
 paint(g,'M-68 -24 C-67 -43 -54 -46 -43 -36 C-39 -60 -16 -65 0 -50 C15 -66 35 -60 42 -36 C54 -43 65 -40 69 -29',null,'#ffe2ca',5);
 g.restore();
}
function weed(g,x,y,h,color,phase=0){
 g.save();g.translate(x,y);g.scale(h/100,h/100);
 paint(g,'M0 0 C-14 -24 8 -38 -1 -54 C-15 -76 -7 -89 6 -100 C1 -78 23 -70 16 -48 C7 -27 21 -10 0 0Z',color);
 paint(g,'M3 -3 C8 -35 0 -47 6 -70',null,'#9dd5b8',1.8);g.restore();
}
function coral(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);paint(g,'M0 0 Q-5 -25 -1 -54 M-1 -18 Q-24 -16 -26 -42 M-1 -30 Q25 -26 25 -48 M-25 -31 L-37 -42 M25 -35 L37 -43',null,col,11);g.restore()}
function bubble(g,x,y,r,alpha=.52){g.save();g.globalAlpha=alpha;ellipse(g,x,y,r,r,null,'#a7e4e6',1.5);paint(g,'M'+(x-r*.58)+' '+(y-r*.4)+' q2 -3 4 -3',null,'#f3f7dd',1.6);g.restore()}
function room(g,flat=false){
 g.fillStyle=flat?'#397f91':linear(g,0,0,0,450,[[0,'#16486c'],[.65,'#397f94'],[1,'#639ca4']]);g.fillRect(0,0,800,450);
 // Layered curved shell architecture, warm coral trim and cool underwater tones.
 paint(g,'M0 0H800V65 C718 22 677 51 624 65 C552 23 502 16 448 48 C361 2 286 41 230 61 C145 14 68 30 0 88Z','#315877');
 paint(g,'M0 0H800V27 C708 -3 657 15 620 31 C544 -8 500 -12 449 16 C366 -21 284 11 231 30 C148 -8 60 6 0 49Z','#4d7d92');
 paint(g,'M0 345 C121 321 250 350 392 341 S652 326 800 339 V450H0Z',flat?'#91b9b5':linear(g,0,335,0,450,[[0,'#9bbfc0'],[1,'#5b8ca1']]));
 paint(g,'M0 397 C155 365 277 402 401 391 S650 378 800 389V450H0Z','#6e9da9');
 paint(g,'M0 435 Q167 406 340 433 T800 425V450H0Z','#54839a');
 // Quiet speckled light, no harsh outlines in the environment.
 let seed=291;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;!flat&&i<300;i++){const x=rand()*800,y=rand()*450;g.globalAlpha=.06+rand()*.12;ellipse(g,x,y,1+rand()*2,1+rand(),i%2?'#cce8d7':'#193c66')}g.globalAlpha=1;
 // Deep round window. Moving fish will be a separate canvas layer.
 ellipse(g,183,116,104,104,'#284c70');ellipse(g,183,115,100,100,'#b29ec2');ellipse(g,183,115,93,93,'#e4c6cc');ellipse(g,183,115,87,87,'#2c7299');
 g.save();g.beginPath();g.arc(183,115,84,0,TAU);g.clip();
 g.fillStyle=flat?'#389fb9':linear(g,0,35,0,200,[[0,'#56bfd4'],[.6,'#288eae'],[1,'#195c8b']]);g.fillRect(96,28,174,174);
 paint(g,'M92 151Q123 117 157 139T225 143T276 128V204H92Z','#358ca6');
 paint(g,'M91 170Q131 143 163 167T224 156T276 158V206H91Z','#226d91');
 if(!flat)for(const [x,y,h,c] of [[121,202,64,'#277c8b'],[145,205,91,'#2c8290'],[226,204,70,'#2c8290'],[250,204,90,'#327e89']])weed(g,x,y,h,c);
 paint(g,'M110 102Q115 58 150 43',null,'#c2e9e7',5);g.restore();
 for(let i=0;i<8;i++){let a=i*TAU/8;ellipse(g,183+Math.cos(a)*96,115+Math.sin(a)*96,3.2,3.2,'#f6dfce')}
 // Large shell bed, correctly positioned underneath the original sleeping mascot.
 ellipse(g,197,350,146,19,'#4d748e');
 shell(g,197,261,1.72,flat?'#edc1be':linear(g,70,155,310,330,[[0,'#f5d2c2'],[1,'#d2a1b9']]),'#b48aa8');
 ellipse(g,197,299,137,39,'#ebc6b5','#b389a1',3);
 ellipse(g,197,286,128,30,'#fff0d6');
 ellipse(g,149,280,43,17,'#fdf0ed','#c4a8c4',2);
 paint(g,'M106 290Q144 269 195 287Q243 301 310 282L321 310Q218 344 75 312Z','#b1a0d3');
 paint(g,'M75 309Q194 351 322 309Q316 371 197 372Q88 369 75 309Z','#d9a9bc','#b2809c',3);
 paint(g,'M78 311Q194 349 319 311',null,'#ffe3d1',6);
 for(let i=0;i<5;i++){const xx=108+i*44;paint(g,'M'+xx+' 331 Q'+(xx+4)+' 351 '+(xx+8)+' 358',null,'#b281a0',3)}
 // Pearl lamp on a polished shell pedestal.
 ellipse(g,366,356,45,9,'#588296');
 paint(g,'M334 340Q348 319 347 302H385Q384 323 400 340Q367 355 334 340Z','#b6a4c9','#8490ad',3);
 ellipse(g,367,306,43,13,'#edc7bc','#af97b2',3);
 shell(g,367,291,.55,'#f5ce9e','#c89991');if(!flat){g.fillStyle=radial(g,367,266,45,[[0,'#ffe9ae66'],[1,'#ffe9ae00']]);g.fillRect(318,218,98,96);}
 ellipse(g,367,266,17,17,'#fff0c0','#d9b98f',2);ellipse(g,361,260,6,5,'#fffbe7');
 // Hanging jellyfish light (legacy illustration only).
 if(!flat){
 paint(g,'M385 0V34',null,'#254564',4);
 g.fillStyle=radial(g,385,67,74,[[0,'#ffedb52e'],[1,'#ffedb500']]);g.fillRect(310,0,150,142);
 paint(g,'M344 71Q344 34 385 33Q425 34 426 71Q414 81 405 71Q395 84 385 73Q374 84 364 71Q353 82 344 71Z','#edc28e','#c39898',3);
 paint(g,'M352 64Q362 41 375 39 M392 39Q408 46 417 64',null,'#ffe5b4',3);
 for(let i=0;i<5;i++){const x=354+i*15,y=94+Math.sin(i*Math.PI/4)*9;paint(g,'M'+x+' 76Q'+(x+4)+' 87 '+x+' '+y,null,'#e6c396',2);ellipse(g,x,y,4,4,'#fff1b5')}
 }
 // Niche shelves with curved outline.
 paint(g,'M412 269V139Q412 91 462 89Q516 87 524 136V269Z','#285773','#8197b5',7);
 paint(g,'M420 266V143Q420 98 463 97Q508 96 516 142V266Z','#1d496e');
 for(const yy of [163,215,266]){round(g,410,yy,116,9,4,'#c2aac7');round(g,412,yy,112,3,1,'#ead0d2')}
 for(const [x,y,w,h,c] of [[425,121,17,41,'#d59ca9'],[444,114,16,48,'#edc68d'],[462,127,15,35,'#8fc0ba'],[427,184,19,30,'#98b2d1'],[448,179,16,35,'#d4a9c4'],[466,185,18,29,'#e5b9a2']]){round(g,x,y,w,h,3,c,'#365a78',1.5);paint(g,'M'+(x+3)+' '+(y+5)+'H'+(x+w-3),null,'#f7e0d2',1.8)}
 shell(g,494,246,.23,'#eac4c3','#c398af');
 // Circular portal in exactly the same location and size as the interactive door.
 ellipse(g,636,216,108,108,'#2b5372');ellipse(g,636,216,104,104,'#a287af');ellipse(g,636,216,99,99,'#d9b2c7');ellipse(g,636,216,92,92,'#e5c2bf');ellipse(g,636,216,90,90,'#173956');
 paint(g,'M543 216A93 93 0 0 1 636 123',null,'#f9ded0',4);
 for(let i=0;i<10;i++){let t=i*TAU/10;ellipse(g,636+Math.cos(t)*100,216+Math.sin(t)*100,3.2,3.2,'#f8dfc9','#a891a8',1)}
 ellipse(g,636,318,95,11,'#94a9b0');ellipse(g,636,315,93,9,'#e0c3be');
 ellipse(g,509,391,99,23,'#a780a9');ellipse(g,509,388,94,22,'#d9acbf');ellipse(g,509,388,78,16,null,'#f0cfcc',4);ellipse(g,509,388,57,10,null,'#bc90ac',3);
 // Organic foreground framing, shells and coral.
 if(!flat)for(const [x,y,h,c] of [[15,418,110,'#458d87'],[33,423,78,'#78b6a0'],[780,433,139,'#448b85'],[757,429,89,'#70a99a']])weed(g,x,y,h,c);
 coral(g,51,430,.9,'#dc99b0');coral(g,751,419,1.1,'#d194ae');shell(g,285,426,.25,'#efc6b8','#b995ae');
 if(!flat)for(const [x,y,r] of [[42,112,5],[54,83,3],[746,63,6],[730,91,3],[296,174,4],[309,155,2.8]])bubble(g,x,y,r);
}
function cover(g){
 paint(g,'M75 309Q194 351 322 309Q316 371 197 372Q88 369 75 309Z','#d9a9bc','#b2809c',3);
 paint(g,'M78 311Q194 349 319 311',null,'#ffe3d1',6);
 for(let i=0;i<5;i++){const xx=108+i*44;paint(g,'M'+xx+' 331 Q'+(xx+4)+' 351 '+(xx+8)+' 358',null,'#b281a0',3)}
}
// Canonical Pigfish paths and facial landmarks from the original Willena sprite.
// Using Canvas Path2D preserves the actual silhouette; all animation is baked into raster frames.
function pig(g,mood,frame,n){
 g.save();g.scale(400/1024,400/1024);g.lineJoin='round';g.lineCap='round';
 const t=frame/n*TAU,swimming=mood==='swim',sleep=mood==='sleep';
 g.translate(0,sleep?Math.sin(t)*3:Math.sin(t)*9);
 g.save();g.translate(765,550);g.rotate((sleep?0:Math.sin(t)*(swimming?10:5))*Math.PI/180);g.translate(-765,-550);
 paint(g,'M742 480 C859 426 897 328 995 327 C1018 327 999 407 974 453 Q955 501 908 547 C954 599 990 673 1000 740 C1004 779 959 742 932 721 C885 691 862 651 842 614 C818 639 811 650 735 690Z','#f47797',ink,13);g.restore();
 paint(g,'M365 192 Q470 74 583 47 C616 36 635 49 624 85 Q621 94 620 100 L550 258Z','#f87798',ink,13);
 paint(g,'M174 271 C147 237 124 205 109 177 C93 150 81 145 80 166 C80 198 96 251 115 309Z','#f47799',ink,13);
 paint(g,'M430 793 Q490 912 566 948 C630 976 663 945 635 910 L554 805Z','#ee648b',ink,13);
 paint(g,'M160 225 C242 129 385 116 505 149 C626 180 700 247 751 335 C802 426 818 466 870 478 C885 528 855 579 819 641 C749 771 655 866 531 884 C385 909 227 850 128 744 C39 650 0 514 37 379 C51 323 93 267 160 225Z',linear(g,0,170,280,900,[[0,'#ff89a0'],[1,'#ed5982']]),ink,13);
 paint(g,'M45 572 C130 584 209 635 315 709 C419 780 533 793 641 763 C720 742 767 705 806 663 C744 778 653 861 532 883 C388 905 226 846 128 744 C81 693 54 636 45 572Z','#ffc5ce');
 paint(g,'M345 775 C474 797 587 794 708 735 C674 769 640 785 606 795 C510 820 412 804 345 775Z','#e94878');
 g.save();g.translate(550,590);g.rotate((sleep?0:Math.sin(t+1.8)*8)*Math.PI/180);g.translate(-550,-590);
 paint(g,'M548 570 C630 570 669 621 667 651 Q666 689 627 683 C581 677 537 652 521 614','#f46f93',ink,12);g.restore();
 const shock=mood==='shocked',sad=mood==='sad',angry=mood==='angry',wink=mood==='wink';
 const blink=mood==='idle'&&frame>=n-7&&frame<=n-2?Math.sin(Math.PI*(frame-n+7)/5)**2:0;
 function eye(cx,cy,rx,ry,pcx,pcy,hx,hy,rot,side){
  if(sleep){paint(g,'M'+(cx-rx*.85)+' '+(cy+6)+'Q'+cx+' '+(cy+50)+' '+(cx+rx*.85)+' '+(cy+6),null,ink,13);return}
  const height=ry*(shock?1.16:1);
  const shut=wink&&side===-1?Math.sin(Math.PI*frame/Math.max(1,n-1))**.65:blink;
  if(shut>.91){paint(g,'M'+(cx-rx*.85)+' '+(cy+6)+'Q'+cx+' '+(cy+39)+' '+(cx+rx*.85)+' '+(cy+6),null,ink,13);return;}
  g.save();g.translate(cx,cy);g.rotate(rot*Math.PI/180);g.scale(1,1-shut*.9);
  ellipse(g,0,0,rx,height,'#fffdf9',ink,12);g.save();g.beginPath();g.ellipse(0,0,rx-5,height-5,0,0,TAU);g.clip();
  const q=shock?.48:angry?.59:.64;
  ellipse(g,pcx-cx+(sad?-8:0),pcy-cy+(sad?12:0),rx*q,height*(shock?.49:.67),'#1a1111');
  ellipse(g,hx-cx+(sad?-8:0),hy-cy+(sad?12:0),shock?10:14,shock?10:14,'#fff');
  if(angry){const ly=side===-1?-height*.55:-height*.12,ry2=side===-1?-height*.12:-height*.55;paint(g,'M'+(-rx-3)+' '+(-height-4)+' H'+(rx+3)+' V'+ry2+' L'+(-rx-3)+' '+ly+'Z','#f77b97');paint(g,'M'+(-rx)+' '+ly+'L'+rx+' '+ry2,null,ink,13);}
  g.restore();ellipse(g,0,0,rx,height,null,ink,12);g.restore();
 }
 eye(107,385,60,80,108,393,126,363,9,-1);
 eye(309,398,64,81,319,412,342,378,6,1);
 // The mouth lives below the snout, so speech and surprise aren't masked by it.
 const opening=Math.abs(Math.sin(t*2)),talk=mood==='talk',munch=mood==='munch';
 if(shock){ellipse(g,176,679,36,40,'#96304f',ink,10);ellipse(g,176,695,19,10,'#ffb8c8');}
 else if(talk&&opening>.1||munch&&opening>.2){const ry2=munch?9+opening*16:10+opening*29;ellipse(g,176,669,42,ry2,'#96304f',ink,10);ellipse(g,176,669+ry2*.48,23,Math.max(4,ry2*.28),'#ffb8c8');}
 else if(sad)paint(g,'M135 681Q176 649 220 681',null,ink,12);
 else if(angry)paint(g,'M135 671Q175 651 220 670',null,ink,12);
 else if(sleep)paint(g,'M153 658Q176 663 199 658',null,ink,11);
 else paint(g,'M135 638Q176 678 220 637',null,ink,12);
 paint(g,'M55 468 C101 437 194 434 254 465 C307 495 314 562 286 604 C260 643 211 651 167 631 C113 639 65 628 46 591 C21 548 23 493 55 468Z','#ffabba',ink,12);
 ellipse(g,101,547,24,34,ink);ellipse(g,208,557,24,34,ink);
 paint(g,'M367 224 C402 184 435 188 458 228 C474 260 460 298 443 324 C425 306 414 290 394 281',null,ink,12);
 if(angry){paint(g,'M50 305L158 341M248 341L362 306',null,ink,15)}else if(sad){paint(g,'M50 322Q102 286 150 310 M252 310Q308 289 358 324',null,ink,12)}else if(shock){paint(g,'M55 286Q107 258 153 283 M254 285Q308 259 360 286',null,ink,12)}
 g.restore();
}
function crab(g,frame,n){
 g.save();g.scale(400/480,400/480);const t=frame/n*TAU,d=Math.sin(t)*7;
 const stroke='#493b49';
 for(let i=0;i<3;i++){paint(g,'M'+(155+i*25)+' 245Q'+(114+i*29)+' 272 '+(104+i*48)+' '+(314+i*12+d),null,stroke,17);paint(g,'M'+(155+i*25)+' 245Q'+(114+i*29)+' 272 '+(104+i*48)+' '+(314+i*12+d),null,'#d77459',10);paint(g,'M'+(319-i*25)+' 245Q'+(363-i*27)+' 272 '+(375-i*47)+' '+(314+i*12-d),null,stroke,17);paint(g,'M'+(319-i*25)+' 245Q'+(363-i*27)+' 272 '+(375-i*47)+' '+(314+i*12-d),null,'#d77459',10)}
 g.save();g.translate(145,220);g.rotate(d*.009);g.translate(-145,-220);paint(g,'M146 222Q101 217 87 173Q45 175 28 141Q10 107 35 83Q40 111 63 124Q69 93 91 73Q127 88 123 128Q124 152 111 166L161 203Z','#e68c6f',stroke,6);g.restore();
 g.save();g.translate(330,220);g.rotate(-d*.009);g.translate(-330,-220);paint(g,'M328 221Q369 208 378 170Q417 176 444 144Q466 114 440 85Q436 114 413 124Q407 96 388 76Q348 91 354 133Q352 154 365 169L312 203Z','#e68c6f',stroke,6);g.restore();
 paint(g,'M190 183L172 116M282 183L298 115',null,stroke,23);paint(g,'M190 183L172 116M282 183L298 115',null,'#d77459',15);
 paint(g,'M129 224Q124 163 196 154Q271 141 323 168Q363 187 348 239Q328 289 238 291Q160 291 129 224Z','#eb9576',stroke,6);
 paint(g,'M154 246Q234 270 328 241Q308 279 238 283Q181 283 154 246Z','#f2c097');
 for(const x of [170,298]){ellipse(g,x,109,34,40,'#fff8e5',stroke,6);ellipse(g,x-6,112,15,22,stroke);ellipse(g,x-8,100,5,5,'white')}
 paint(g,'M208 225Q236 241 263 222',null,stroke,5);
 paint(g,'M172 174Q215 225 281 271',null,'#8b6049',14);round(g,271,234,69,59,13,'#bf8e60',stroke,5);paint(g,'M274 241Q306 232 338 241V260Q308 276 274 260Z','#d9ab73',stroke,4);ellipse(g,306,265,6,6,'#fff0b5',stroke,3);
 g.restore();
}
function door(g){ellipse(g,180,180,178,178,'#8b657e','#604c69',4);ellipse(g,180,180,170,170,'#c48c99');g.save();g.beginPath();g.arc(180,180,166,0,TAU);g.clip();for(let x=48;x<340;x+=45){paint(g,'M'+x+' 0V360',null,'#a56f87',4);paint(g,'M'+(x+5)+' 0V360',null,'#e2adb1',2)}g.restore();shell(g,167,170,1.04,'#f1cfb4','#bd929a');ellipse(g,300,190,23,23,'#bd8e72','#906c72',3);ellipse(g,299,187,19,19,'#f4cd83');ellipse(g,293,180,6,6,'#fff2d1')}
function letter(g){round(g,7,26,146,108,10,'#fff0cd','#594a57',5);paint(g,'M9 29L80 92L151 29M9 130L58 72M151 130L102 72',null,'#c59c85',3);ellipse(g,80,91,14,14,'#b95a74','#90556d',3)}
// Preserve approximately the same cycle durations, sampled at 24 fps.
export const frameCounts={idle:42,swim:20,sleep:40,talk:16,wink:6,shocked:8,sad:8,angry:8,munch:16};
export const animationFPS=24;
export const crabFrameCount=24;
export function createIllustratedAssets({flat=false,cove=false}={}){
 const roomCanvas=canvas(1600,900),coverCanvas=canvas(1600,900);
 for(const [c,fn] of [[roomCanvas,cove?coveRoom:room],[coverCanvas,cove?coveBedFront:cover]]){const g=c.getContext('2d');g.scale(2,2);fn(g,flat)}
 // Build only the current animation's sheet, not a huge atlas of every possible mood.
 const size=400,cols=8,sheets=new Map();
 function getPigSheet(name){
  name=Object.hasOwn(frameCounts,name)?name:'idle';
  if(sheets.has(name)){const v=sheets.get(name);sheets.delete(name);sheets.set(name,v);return v;}
  const n=frameCounts[name],sheet=canvas(size*Math.min(cols,n),size*Math.ceil(n/cols)),g=sheet.getContext('2d'),frames=[];
  for(let i=0;i<n;i++){const x=i%cols*size,y=Math.floor(i/cols)*size;g.save();g.beginPath();g.rect(x,y,size,size);g.clip();g.translate(x,y);pig(g,name,i,n);g.restore();frames.push([x,y,size,size]);}
  const result={sheet,frames};sheets.set(name,result);
  // Bound decoded bitmap memory on mobile; rebuild an evicted mood if needed.
  while(sheets.size>2){const key=sheets.keys().next().value,old=sheets.get(key);sheets.delete(key);old.sheet.width=0;old.sheet.height=0;}
  return result;
 }
 const crabSheet=canvas(3200,1200),cg=crabSheet.getContext('2d');for(let i=0;i<crabFrameCount;i++){cg.save();cg.translate(i%8*400,Math.floor(i/8)*400);crab(cg,i,crabFrameCount);cg.restore()}
 const dc=canvas(360,360),lc=canvas(160,160);(cove?coveDoor:door)(dc.getContext('2d'));letter(lc.getContext('2d'));
 return {images:{room:roomCanvas,cover:coverCanvas,crab:crabSheet,door:dc,letter:lc},getPigSheet};
}

// Low-resolution transparent motion layer. All coordinates use the original
// 800 x 450 composition; furniture, door and Pigfish retain their own depth.
function swayWeed(g,x,y,h,color,t,phase){
 g.save();g.translate(x,y);g.scale(h/100,h/100);
 const s=Math.sin(t*.8+phase)*12,b=Math.sin(t*.8+phase+.6)*7;
 paint(g,`M0 0 C${-14+b} -24 ${8+b} -38 ${-1+s*.6} -54 C${-15+s} -76 ${-7+s} -89 ${6+s} -100 C${1+s} -78 ${23+s*.8} -70 ${16+s*.6} -48 C${7+b} -27 ${21+b} -10 0 0Z`,color);
 g.restore();
}
function driftingFish(g,x,y,size,dir,color,t,phase){
 g.save();g.translate(x,y);g.scale(size*dir,size);
 const tail=5+3*Math.sin(t*12+phase);
 paint(g,`M-6 0 L-17 ${-tail} Q-14 0 -17 ${tail} Z`,color);
 ellipse(g,0,0,10,5,color);
 ellipse(g,5,-1,1,1,'#ccece1');
 g.restore();
}
function lightBeam(g,x,y,endX,endY,width,alpha){
 const grad=g.createLinearGradient(x,y,endX,endY);
 grad.addColorStop(0,`rgba(214,255,227,${alpha})`);
 grad.addColorStop(.65,`rgba(214,255,227,${alpha*.48})`);
 grad.addColorStop(1,'rgba(214,255,227,0)');
 g.fillStyle=grad;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.lineTo(endX+width,endY);g.lineTo(endX-width,endY);g.closePath();g.fill();
}
export function drawFlatAmbient(g,ms,cove=false){
 const t=ms/1000;
 g.clearRect(0,0,800,450);
 // Moving underwater view, fully clipped inside the glass.
 g.save();g.beginPath();if(cove){g.ellipse(183,109,102,83,0,0,TAU);g.clip();const mask=new Path2D();mask.rect(0,0,800,450);mask.addPath(new Path2D(COVE_HEAD));g.clip(mask,'evenodd');}else{g.arc(183,115,82,0,TAU);g.clip();}
 for(let i=0;i<4;i++){
  const x=110+i*38,drift=Math.sin(t*.38+i*1.1)*18;
  lightBeam(g,x,27,x+28+drift,205,12+i*3,.16+.04*Math.sin(t*.6+i));
 }
 for(const [x,y,h,c,p] of [[121,202,64,'#277c8b',.3],[145,205,91,'#2c8290',1.7],[226,204,70,'#2c8290',3.2],[250,204,90,'#327e89',4.7]])swayWeed(g,x,y,h,c,t,p);
 const fish=[[17,73,.75,1,'#225e85',.1],[12,113,1,-1,'#235c80',3.2],[20,92,.62,1,'#397c98',2.7],[9,150,.56,-1,'#296d8b',1.5],[14,136,.72,1,'#246b8b',4.1]];
 fish.forEach(([speed,y,size,dir,c,phase],i)=>{
  const f=(t*speed+i*61)%210,x=dir===1?78+f:288-f;
  driftingFish(g,x,y+Math.sin(t*1.1+phase)*4,size,dir,c,t,phase);
 });
 for(let i=0;i<9;i++){
  const p=((t*(.085+i%3*.018)+i*.147)%1),x=111+(i*47)%143+Math.sin(t*1.2+i)*5,y=205-p*185;
  bubble(g,x,y,1.7+i%3*.9,.66*Math.min(1,p*7,(1-p)*7));
 }
 g.restore();
 // Floor-only caustics, with holes for furniture and the rug.
 g.save();g.beginPath();
 if(cove)g.clip(new Path2D(COVE_FLOOR));else{g.moveTo(0,345);g.bezierCurveTo(121,321,250,350,392,341);g.bezierCurveTo(534,332,660,326,800,339);g.lineTo(800,450);g.lineTo(0,450);g.closePath();g.clip();}
 // Intersect each exclusion separately so overlapping furniture masks never
 // turn into illuminated holes, and nothing spills above the floor.
 const exclude=trace=>{g.beginPath();g.rect(0,0,800,450);trace();g.clip('evenodd');};
 if(cove){exclude(()=>{g.rect(26,300,300,97);});exclude(()=>{g.rect(301,302,90,62);});exclude(()=>{g.moveTo(647,382);g.ellipse(507,382,140,35,0,0,TAU);g.closePath();});exclude(()=>{g.rect(545,302,215,35);});}else{
 exclude(()=>{g.moveTo(55,300);g.lineTo(340,300);g.lineTo(340,360);g.lineTo(291,380);g.lineTo(89,380);g.lineTo(55,350);g.closePath();});
 exclude(()=>{g.rect(320,318,92,51);});
 exclude(()=>{g.moveTo(613,388);g.ellipse(509,388,104,27,0,0,TAU);g.closePath();});}
 for(let i=0;i<3;i++){
  const d=Math.sin(t*.37+i*.9)*33;
  lightBeam(g,140+i*32,163,310+i*146+d,480,34+i*15,.27+.045*Math.sin(t*.48+i));
 }
 // A warped mesh of softly moving, connected light cells rather than
 // static streaks. Perspective increases the cell size towards the viewer.
 const point=(i,j)=>{const scale=1+j*.23;return [400+(i-7)*52*scale+Math.sin(t*.65+j*1.8+i*.72)*10,331+j*27+Math.sin(t*.8+i*.9+j*1.45)*6];};
 g.lineCap='round';g.lineJoin='round';
 for(let j=0;j<5;j++)for(let i=0;i<15;i++){
  const a=point(i,j),b=point(i+1,j),c=point(i,j+1);
  g.beginPath();g.moveTo(...a);g.quadraticCurveTo((a[0]+b[0])/2,(a[1]+b[1])/2+4*Math.sin(t+i),...b);
  g.moveTo(...a);g.quadraticCurveTo((a[0]+c[0])/2+6*Math.cos(t+j+i),(a[1]+c[1])/2,...c);
  g.strokeStyle='rgba(222,255,225,.075)';g.lineWidth=5+j*.5;g.stroke();
  g.strokeStyle='rgba(232,255,231,.19)';g.lineWidth=1.3+j*.25;g.stroke();
 }
 g.restore();
 // Foreground plants and occasional bubbles remain independent of the room.
 if(cove)coveForeground(g,t);else for(const [x,y,h,c,p] of [[15,418,110,'#458d87',1],[33,423,78,'#78b6a0',2.8],[780,433,139,'#448b85',4],[757,429,89,'#70a99a',5.3]])swayWeed(g,x,y,h,c,t,p);
 for(let i=0;i<5;i++){
  const p=(t*.062+i*.22)%1;
  bubble(g,(i%2?738:38)+Math.sin(t*.8+i)*8+i%3*9,352-p*330,2+i%3,.32*Math.min(1,p*8,(1-p)*8));
 }
}

// Cove bedroom: painted composition, clean flat color shapes, independent motion.
const COVE_HEAD='M34 270 C17 258 19 228 36 216 Q48 203 66 207 C53 182 76 165 101 175 C113 180 122 185 130 188 C145 145 192 137 218 162 Q230 174 239 187 C265 174 291 184 297 213 C318 211 334 227 330 251 Q326 272 299 285 L58 285 Q44 281 34 270 Z';
const COVE_FLOOR='M0 319 C155 311 253 328 395 318 S655 305 800 315 V450 H0 Z';
const COVE_BASE='M30 303 Q173 341 319 303 Q319 347 291 369 Q264 385 176 385 Q88 385 59 366 Q38 347 30 303 Z';
const COVE_BLANKET='M38 298 Q49 277 81 270 Q161 251 241 265 Q292 269 309 291 L319 310 Q320 319 301 323 Q272 333 248 326 Q225 319 205 327 Q178 336 155 327 Q136 319 109 326 Q83 333 65 321 Q44 317 30 311 Z';
function coveBedFront(g){
 paint(g,COVE_BASE,'#b97f9f','#865e88',2.5);
 paint(g,'M34 310 Q172 345 315 310 Q314 333 301 344 Q171 375 47 340 Z','#cb94ae');
 paint(g,'M69 337 Q73 361 90 376 M124 344 Q124 368 135 383 M185 347 L185 384 M246 343 Q246 370 236 381 M293 336 Q286 359 271 374',null,'#a36f95',3);
 paint(g,COVE_BLANKET,'#ac8acb','#8269a8',2);
 paint(g,'M45 294 Q126 270 206 276 Q276 276 305 292 Q292 311 235 310 Q145 300 86 313 Q56 314 45 306 Z','#bea0dc');
 paint(g,'M30 310 Q52 320 66 321 Q84 333 109 326 Q136 319 155 327 Q178 336 205 327 Q225 319 248 326 Q272 333 301 323 Q316 321 319 310',null,'#f9e3db',7);
 paint(g,'M53 292 Q44 304 43 314 Q50 319 61 321 Q66 300 83 277',null,'#e4d9f3',10);
}
function coveRock(g,x,y,s,base,highlight){
 g.save();g.translate(x,y);g.scale(s,s);
 paint(g,'M-42 12 Q-45 -8 -24 -23 Q-6 -34 18 -24 Q35 -20 43 10 Z',base);
 paint(g,'M-38 -2 Q-24 -27 2 -25 Q21 -23 30 -11 L2 -14 L-8 -4 Z',highlight);g.restore();
}
function coveStar(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 paint(g,'M0 -17 Q3 -19 7 -6 L21 -3 Q24 0 11 6 L13 18 Q10 22 0 12 L-11 20 Q-14 20 -11 7 L-23 1 Q-24 -3 -8 -6 Z','#e8a05e','#c47e57',1.5);
 paint(g,'M0 -10 L0 2 L-10 0 M0 2 L8 12 M0 2 L13 0',null,'#f5c48d',1.5);g.restore();
}
function coveCoral(g,x,y,s,base,highlight){
 g.save();g.translate(x,y);g.scale(s,s);
 paint(g,'M0 0 Q-6 -22 -3 -41 Q-12 -46 -16 -59 M-4 -28 Q-24 -25 -29 -43 M-2 -41 Q11 -51 10 -66 M-1 -16 Q21 -24 24 -43 M18 -29 Q33 -29 35 -40',null,base,9);
 paint(g,'M-2 -4 Q-7 -22 -5 -38 M-6 -29 Q-20 -30 -25 -39 M2 -43 Q7 -52 7 -60 M4 -18 Q17 -25 20 -38',null,highlight,2.5);g.restore();
}
function coveRoom(g){
 g.fillStyle='#225c7e';g.fillRect(0,0,800,450);
 paint(g,'M0 0H800V74 Q752 38 700 54 Q641 76 587 44 Q538 13 474 48 Q418 79 361 57 Q303 36 263 62 Q204 84 145 46 Q81 14 0 75Z','#17496d');
 paint(g,'M0 0H800V24 Q752 12 714 28 Q651 53 595 22 Q547 -4 488 24 Q424 55 368 34 Q316 11 261 35 Q211 54 157 25 Q77 -8 0 43Z','#347d9a');
 paint(g,'M0 0H800V9 Q735 14 708 24 Q651 38 609 10 Q568 -6 529 9 Q463 27 415 16 Q339 -8 272 16 Q209 37 160 12 Q85 -8 0 22Z','#4b9ab0');
 paint(g,'M0 67 Q51 59 79 99 Q96 139 62 183 Q29 217 38 283 L0 332 Z','#286c89');
 paint(g,'M800 84 Q761 89 748 129 Q731 163 759 207 Q783 253 761 309 L800 340Z','#286c89');
 paint(g,'M340 39 Q371 69 344 119 Q319 152 335 192 Q361 246 330 321 L290 322 Q324 258 301 211 Q282 162 314 107 Q330 75 319 56Z','#286783');
 paint(g,COVE_FLOOR,'#649ca8');
 paint(g,'M0 365 Q165 333 315 356 Q465 378 600 346 Q707 332 800 345V450H0Z','#76abb3');
 paint(g,'M0 425 Q111 402 215 416 Q352 435 467 414 Q638 389 800 406V450H0Z','#518fa2');
 // Oversized porthole and clean ocean aperture.
 ellipse(g,181,113,128,105,'#174663');ellipse(g,183,109,126,103,'#8d749a');
 ellipse(g,183,109,121,99,'#d4abc2');ellipse(g,183,109,115,94,'#f3d3ce');
 ellipse(g,183,109,107,87,'#775e88');ellipse(g,183,109,103,84,'#299fc4');
 g.save();g.beginPath();g.ellipse(183,109,103,84,0,0,TAU);g.clip();
 paint(g,'M75 23H292V85 Q249 65 209 80 Q156 101 75 75 Z','#52bfd4');
 paint(g,'M69 151 Q112 124 145 143 Q180 159 215 140 Q254 115 291 143 V196 H69Z','#278aab');
 paint(g,'M65 174 Q103 152 137 170 Q176 184 212 164 Q254 137 293 162 V200 H65Z','#1d7097');g.restore();
 for(let i=0;i<10;i++){const a=(i+.5)*TAU/10,x=183+Math.cos(a)*119,y=109+Math.sin(a)*97;ellipse(g,x,y,4.4,4.4,'#aa829f');ellipse(g,x-.6,y-.7,3.3,3.3,'#f4dbd3')}
 paint(g,'M85 78 Q103 29 157 18',null,'#fae0d8',4);
 // Recessed bookcase.
 paint(g,'M377 279 V145 Q377 71 454 66 Q532 68 533 145 V279 Q533 291 518 291H392 Q377 291 377 279Z','#194b6c');
 paint(g,'M384 271 V144 Q384 78 454 77 Q523 78 523 145 V271 Q523 282 511 282H396 Q384 282 384 271Z','#7493ad');
 paint(g,'M395 269 V145 Q395 88 454 88 Q512 88 512 145 V269Z','#204d70');
 paint(g,'M401 145 Q402 99 453 97 Q504 99 507 145V267H401Z','#245976');
 for(const yy of [158,216,270]){round(g,393,yy,121,10,4,'#bc93ad');round(g,393,yy,121,4,2,'#f0c8c5');}
 function book(x,y,w,h,col,edge,rot=0){g.save();g.translate(x,y+h);g.rotate(rot);round(g,0,-h,w,h,3,col,edge,1.5);paint(g,'M4 '+(-h+7)+'H'+(w-4)+' M4 -7H'+(w-4),null,'#f2d5c9',1.8);g.restore();}
 book(407,117,17,40,'#a58bc9','#776ba6');book(426,110,18,47,'#e8bf9e','#b58a84');book(447,119,16,38,'#75b9b2','#548e9c',-.12);
 book(408,179,16,36,'#83b6d0','#577eaa');book(426,176,17,39,'#b8a0cf','#8e77ae');book(445,180,16,35,'#d1a0b6','#a5779c',-.18);
 paint(g,'M476 114 Q489 108 500 119 Q499 151 503 174',null,'#578f82',3);
 for(let i=0;i<6;i++){const yy=120+i*8;g.save();g.translate(497+(i%2?4:-5),yy);g.rotate(i%2?.7:-.7);ellipse(g,0,0,4.6,8.5,i%2?'#9ab88a':'#70a98d');g.restore();}
 round(g,474,187,24,26,6,'#60a9b8','#8fd4d1',2);round(g,481,182,10,7,2,'#b59174');coveStar(g,486,201,.55);
 shell(g,423,252,.35,'#e2bdcc','#b78cae');coveCoral(g,481,265,.48,'#da8a9f','#edb0b5');
 // Circular door, deliberately empty in the backdrop.
 ellipse(g,652,206,121,118,'#174761');ellipse(g,652,206,116,113,'#9b7d9d');
 ellipse(g,652,206,111,108,'#d6a9bd');ellipse(g,652,206,104,102,'#f1ceca');
 ellipse(g,652,206,98,99,'#193b57');paint(g,'M552 179 Q569 119 621 108',null,'#fbe0d4',4);
 for(let i=0;i<10;i++){const a=(i+.5)*TAU/10,x=652+Math.cos(a)*110,y=206+Math.sin(a)*107;ellipse(g,x,y,4.1,4.1,'#a9819d');ellipse(g,x-.6,y-.6,3,3,'#f5dad1');}
 ellipse(g,652,327,106,10,'#437b94');paint(g,'M549 314 Q651 300 755 314 L755 325 Q654 336 549 325 Z','#c49aab');ellipse(g,652,314,103,11,'#eac8b9');
 // Shell bed: layered silhouettes and broad highlights.
 ellipse(g,175,382,150,15,'#427b92');paint(g,COVE_HEAD,'#f5d2ba','#b8869c',3);
 paint(g,'M44 264 Q25 241 43 224 Q59 209 81 224 Q66 188 99 187 Q118 191 137 208 Q151 160 182 162 Q217 162 234 207 Q264 187 283 203 Q297 214 287 234 Q312 224 319 242 Q329 266 294 277L63 277Z','#e6b2b0');
 paint(g,'M49 260 Q30 235 56 227 Q67 224 82 234 L130 275 L80 274Z','#f2c8bc');
 paint(g,'M95 196 Q114 192 138 219 L159 277 L129 275 Z','#efc0b7');
 paint(g,'M151 200 Q180 160 210 199 L194 277H168Z','#f6cfbf');
 paint(g,'M238 213 Q264 199 282 218 L228 277H201Z','#edbdb5');
 paint(g,'M287 235 Q309 229 316 246 Q321 259 296 273 L238 277 Z','#f3c7b9');
 paint(g,'M82 225 L136 279 M137 208 L165 279 M234 207 L193 279 M287 234 L224 279',null,'#c894a6',3);
 paint(g,'M41 216 Q54 203 71 210 M74 187 Q94 166 118 183 M145 165 Q178 143 206 158 M247 187 Q273 184 286 198',null,'#fff0d9',5);
 ellipse(g,176,289,146,27,'#bc94b6','#896f9c',2);ellipse(g,176,282,139,22,'#f0d7df');
 paint(g,'M99 252 Q97 241 112 239 Q161 231 208 241 Q220 243 223 258 L231 270 Q229 278 213 278 Q162 273 111 280 Q101 277 104 269Z','#c5b1d7','#a18ab8',2);
 paint(g,'M105 250 Q108 242 121 243 Q164 237 207 245 Q216 248 218 258 L220 267 Q159 265 113 273 Z','#eee0eb');
 paint(g,'M139 249 Q157 255 168 252 Q180 247 191 249',null,'#d3bfdb',2);coveBedFront(g);
 // Pearl lamp, compact pedestal and a clear floor.
 ellipse(g,345,354,43,10,'#487f94');
 paint(g,'M323 310 Q335 327 326 347 Q345 358 365 347 Q357 328 369 310Z','#bd91aa','#9b7f9e',2);
 paint(g,'M339 320 Q343 338 337 348 L350 350 Q354 333 350 320Z','#deb2bc');
 ellipse(g,345,309,44,10,'#dcb6b9','#b48caa',2);shell(g,345,295,.57,'#efc398','#c58d88');
 ellipse(g,345,275,20,20,'#fbe3b4','#d3a981',2);ellipse(g,340,269,7,6,'#fff6da');
 ellipse(g,507,387,139,32,'#467f93');ellipse(g,507,382,137,32,'#b47ea7');
 ellipse(g,507,379,133,30,'#dca8c6');ellipse(g,507,378,121,25,'#f0c8c8');ellipse(g,507,378,109,20,'#d09ebc');
 for(let i=0;i<7;i++){const a=(i-3)*.38,x=507+Math.sin(a)*98,y=371+Math.cos(a)*23;
  paint(g,'M507 358 Q'+((507+x)/2-11)+' 363 '+(x-12)+' '+(y-3)+' Q'+x+' '+(y+7)+' '+(x+12)+' '+(y-3)+' Q'+((507+x)/2+10)+' 362 507 358Z',i%2?'#eec7c3':'#f5d5c9','#c48fac',1.2);}
 coveRock(g,399,320,.62,'#487b94','#6696aa');coveRock(g,527,312,.65,'#497b94','#6c9fb0');
}
function coveDoor(g){
 ellipse(g,180,180,178,178,'#895e87','#694c73',3);ellipse(g,180,180,169,169,'#cf98ae');
 g.save();g.beginPath();g.arc(180,180,166,0,TAU);g.clip();
 for(let i=0;i<8;i++){const x=-8+i*48;g.fillStyle=i%2?'#dba6b7':'#ce96ad';g.fillRect(x,0,48,360);paint(g,'M'+x+' 0V360',null,'#a87696',3);paint(g,'M'+(x+4)+' 0V360',null,'#e9bbc7',2);}g.restore();
 paint(g,'M35 106 Q73 38 149 25',null,'#e6b4c4',4);
 shell(g,166,176,1.1,'#f4cdb6','#bf90a2');ellipse(g,298,191,23,23,'#b27d79','#90657b',3);ellipse(g,297,189,18,18,'#f3cb87');ellipse(g,292,183,6,5,'#fff0d0');
}
function coveForeground(g,t){
 for(const [x,y,h,c,p] of [[6,415,137,'#428f86',.4],[22,414,111,'#67aa92',2],[37,425,84,'#83b49a',3],[793,434,126,'#4a9086',4],[774,428,106,'#75ae93',5],[786,441,72,'#90bc97',.7]])swayWeed(g,x,y,h,c,t,p);
 coveCoral(g,24,428,.87,'#e38da0','#f3b3b7');coveCoral(g,757,427,1.05,'#d87997','#efa5b1');
 coveRock(g,13,444,1.0,'#514f83','#7477a4');coveRock(g,55,451,1.1,'#5d5889','#8584b0');
 coveRock(g,759,448,1.1,'#514e80','#777aa8');coveRock(g,803,442,1.0,'#625b8c','#8a87b1');
 coveCoral(g,105,451,.40,'#c2759b','#e4a0b6');coveStar(g,734,430,.72);shell(g,667,445,.22,'#e7b7ba','#b58ea8');
}
