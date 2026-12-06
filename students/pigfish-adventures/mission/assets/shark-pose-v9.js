// Original hand-drawn shark base pose, facing right as in the approved art.
// Native 1024px transparent raster output; no source image, tracing or sharpening.
export function drawSharkFrame(g,size=1024,mode='base',frame=0,n=1,friend=false,bare=false){
 const t=2*Math.PI*frame/n, wave=Math.sin(t), active=mode!=='base';
 const swim=mode==='swim', cheer=mode==='cheer', angry=mode==='angry', sad=mode==='sad', surprise=mode==='surprised', talk=mode==='talk';
 const blink=mode==='blink'?Math.pow(Math.sin(Math.PI*frame/Math.max(1,n-1)),2):mode==='idle'&&frame>=n-9&&frame<=n-3?Math.pow(Math.sin(Math.PI*(frame-n+9)/6),2):0;
 const dress=mode==='putSock',remove=mode==='removeSocks',redress=mode==='putSocks',changing=dress||remove||redress,progress=changing?frame/Math.max(1,n-1):0;
 const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
 // Each sock moves through a grasp, guided pull and release, with a shared fin-tip anchor.
 const pair=(redress||remove)&&friend,first=pair?Math.min(1,progress*2):progress,second=pair?Math.max(0,progress*2-1):progress;
 const frontOn=remove?first<.34:redress?first>=.76:!bare||dress;
 const rearOn=remove?friend&&second<.34:redress?friend&&second>=.76:dress?progress>=.76:friend&&!bare;
 const foot=changing?((dress||(pair&&progress>=.5))&&friend?'rear':'front'):null;
 const phase=foot==='rear'?second:first;
 const moodHappy=cheer||friend&&!angry&&!sad&&!surprise;
 g.save();
 const ink='#202833',blue='#7799ac',light='#dce7e7',navy='#293343',red='#d64d46',gold='#ffc45c',cream='#fff5df';
 g.scale(size/800,size/800);g.translate(0,90);g.translate(400,300);g.translate(swim?wave*8:0,active?(cheer?-Math.abs(wave)*18:wave*5):0);g.rotate(changing?-.10*Math.sin(Math.PI*phase):active?(swim?.035:cheer?.028:.008)*wave:0);g.translate(-400,-300);g.lineCap='round';g.lineJoin='round';
 function p(d,fill,stroke=ink,w=7){const a=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(a);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a);}return a;}
 function ell(x,y,rx,ry,fill,stroke=null,w=5){g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
 // Dorsal fin is part of the main body contour below, not a separate outlined object.
 // Sock shapes are shared between worn and held poses.
 const sockRear='M235 446 Q247 451 258 445 L253 462 Q271 464 275 476 Q275 487 261 488 Q245 488 225 478 Q217 473 221 465Z';
 const sockFront='M503 439 Q528 455 552 454 L535 478 Q562 479 574 496 Q582 512 562 520 Q537 526 492 509 Q474 504 477 490 Q480 477 503 439Z';
 function drawSock(which){const path=which==='rear'?sockRear:sockFront;p(path,red);g.save();g.clip(new Path2D(path));p(which==='rear'?'M219 451 Q241 463 264 455 L261 465 Q240 473 219 462Z M219 477 Q239 465 252 477 L245 490 L218 485Z':'M478 454 Q514 474 546 469 L539 481 Q507 485 486 471Z M479 491 Q511 472 534 492 L523 516 L480 505Z',cream,null);g.restore();p(path,null);}
 p('M236 427 Q229 446 238 455 Q249 463 265 436Z',blue);if(rearOn)drawSock('rear');
 p('M506 407 Q539 396 570 402 Q560 439 542 456 L501 444 Q497 425 506 407Z',blue);if(frontOn)drawSock('front');
 // Tail and body form one continuous silhouette.
 const f=active?(swim?18:cheer?9:4)*wave:0;
 const body=`M65 ${364+f} C89 ${356+f} 131 ${383+f*.6} 155 409 C185 376 198 350 209 327 C188 315 174 300 167 276 C149 225 128 184 101 152 C91 141 96 134 115 133 C185 129 258 170 300 238 C338 217 375 203 411 194 C475 178 534 172 582 194 C613 210 638 239 651 253 C688 240 723 233 745 243 C767 254 761 277 752 296 C737 329 711 345 681 355 C663 401 618 431 570 448 C511 469 445 470 385 460 C311 451 245 457 179 476 C161 513 130 ${543+f*.65} 94 ${556+f} C82 ${560+f} 72 ${555+f} 78 ${543+f} C93 ${514+f*.65} 107 482 111 453 C102 428 82 ${399+f*.75} 63 ${379+f} Q54 ${366+f} 65 ${364+f}Z`;
 p(body,blue);
 g.save();g.clip(new Path2D(body));
 // Cream countershading flows from the lower tail into the face.
 p('M171 475 C211 429 278 405 333 407 C378 410 417 399 442 381 C452 346 473 320 508 301 C547 290 575 297 607 305 C650 317 694 295 728 274 Q746 263 765 271 L779 474 L217 521Z',light,null);
 p('M168 475 Q211 457 263 454 L240 468 L177 486Z','#b6cbd0',null);
 g.restore();p(body,null);
 p('M113 145 C174 142 232 174 270 211',null,'#9db9c8',5);
 // Articulated fin reaches for the cuff, slides it onto the pelvic fin and returns.
 if(changing&&foot&&(!remove||foot==='front'||friend)&&(!redress||foot==='front'||friend)){
  const cuff=foot==='rear'?{x:247,y:451}:{x:528,y:453},rest={x:318,y:483},offer=foot==='rear'?{x:610,y:400}:{x:605,y:400};
  const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
  const pull=remove?phase>=.34&&phase<.82:phase>=.19&&phase<.76;
  let tip;
  if(remove){tip=phase<.34?mix(rest,cuff,smooth(phase/.34)):phase<.82?mix(cuff,offer,smooth((phase-.34)/.48)):mix(offer,rest,smooth((phase-.82)/.18));}
  else{tip=phase<.19?mix(rest,offer,smooth(phase/.19)):phase<.76?mix(offer,cuff,smooth((phase-.19)/.57)):mix(cuff,rest,smooth((phase-.76)/.24));}
  // Draw the moving fin in the foreground so its tip really meets the sock cuff.
  const dx=tip.x-368,dy=tip.y-390,len=Math.max(1,Math.hypot(dx,dy)),nx=-dy/len,ny=dx/len;
  const path=`M329 392 Q${368+dx*.28+nx*42} ${390+dy*.28+ny*42} ${tip.x+nx*15} ${tip.y+ny*15} Q${tip.x+dx/len*12} ${tip.y+dy/len*12} ${tip.x-nx*13} ${tip.y-ny*13} Q${368+dx*.45-nx*30} ${390+dy*.45-ny*30} 405 382 Q370 365 329 392Z`;
  p(path,blue,ink,7);
  if(pull||(!remove&&phase<.19)){const anchor=pull?tip:offer;g.save();g.translate(anchor.x,anchor.y);g.rotate(remove?.18*smooth((phase-.34)/.48):-.16*(1-smooth((phase-.19)/.57)));g.translate(-cuff.x,-cuff.y);drawSock(foot);g.restore();}
  // A small crease at the gripping fin tip, not a separate floating hand.
  if(pull)p(`M${tip.x+nx*8} ${tip.y+ny*8} Q${tip.x-dx/len*9} ${tip.y-dy/len*9} ${tip.x-nx*8} ${tip.y-ny*8}`,null,'#66889d',4);
 }else{
 g.save();g.translate(368,387);g.rotate(active?(swim?.12:cheer?.09:.025)*Math.sin(t+1.1):0);g.translate(-368,-387);
 p('M329 392 C307 425 299 465 306 485 Q310 498 324 494 C359 479 392 445 405 410 Q414 389 404 379 Q370 365 329 392Z',blue,null);
 p('M329 392 C307 425 299 465 306 485 Q310 498 324 494 C359 479 392 445 405 410 Q414 389 404 379',null,ink,7);
 p('M320 466 Q336 447 343 427',null,'#66889d',4);g.restore();}
 // Eye patch strap follows the head.
 p('M344 232 Q439 216 538 204 Q571 201 600 214',null,ink,11);
 p('M438 219 Q475 208 516 212 L522 239 C517 267 495 282 468 277 C445 273 433 254 429 236 Q426 226 438 219Z',navy);
 // The default is a heavy, downward-sloping brow and a suspicious squint.
 const eye='M548 213 C559 189 583 183 606 196 C627 208 635 237 625 260 C615 284 585 290 565 276 C546 263 539 238 548 213Z';
 p(eye,cream,ink,6);
 g.save();g.clip(new Path2D(eye));
 ell(moodHappy?605:angry?615:surprise?598:608,surprise?232:sad?247:242,surprise?17:19,24,ink);
 g.restore();
 const ly=surprise?207:sad?224:moodHappy?218:angry?246:238;
 const ry=surprise?208:sad?217:moodHappy?225:angry?265:252;
 const left=ly+(269-ly)*blink,right=ry+(268-ry)*blink;
 g.save();g.clip(new Path2D(eye));
 p(`M539 183 L638 183 L638 ${right} Q590 ${left-3} 539 ${left}Z`,blue,null);
 p(`M543 ${left} Q585 ${left-3} 632 ${right}`,null,ink,6);
 g.restore();p(eye,null,ink,6);
 // Expressive brow, below the hat brim.
 if(angry)p('M552 223 Q588 224 626 249',null,ink,8);
 else if(surprise)p('M551 209 Q584 191 614 206',null,ink,5);
 else if(sad)p('M551 212 Q579 228 614 213',null,ink,5);
 else if(!moodHappy)p('M552 220 Q587 222 626 240',null,ink,7);
 // Two gill slits and two small nostrils.
 p('M366 281 Q355 304 369 325 M388 275 Q377 298 389 321',null,ink,6);
 ell(707,282,5,7,ink);ell(736,280,4,6,ink);
 // Grumpy resting mouth. All expressions use the same face landmarks.
 const opening=talk?Math.pow(Math.abs(Math.sin(t*2)),1.4):0;
 if(surprise){
  ell(568,359,26,30,'#73353a',ink,6);ell(568,371,14,8,'#d66455');
 }else if(cheer||moodHappy&&!talk){
  const jaw='M500 333 C521 348 551 366 587 371 Q613 373 642 355 C628 384 608 400 582 400 C544 399 510 370 500 333Z';
  p(jaw,'#73353a');g.save();g.clip(new Path2D(jaw));
  p('M516 350 Q554 365 577 370 Q600 376 622 368 L633 399 L514 405Z','#d66455',null);
  p('M507 340 L535 357 L518 367Z M539 359 L566 369 L546 384Z M570 370 L598 371 L582 388Z M601 371 L625 362 L612 383Z',cream,ink,3.5);
  g.restore();p(jaw,null,ink,5.5);p('M492 339 Q501 322 516 331',null,ink,6);
 }else if(talk&&opening>.12){
  const d=opening*30;
  const jaw=`M507 354 Q558 339 619 355 Q589 ${359+d} 557 ${361+d} Q529 ${361+d} 507 354Z`;
  p(jaw,'#73353a',ink,5.5);
  g.save();g.clip(new Path2D(jaw));
  p('M520 350 L541 347 L532 365Z M550 346 L572 345 L562 364Z M582 346 L604 350 L590 365Z',cream,ink,3);
  ell(563,366+d*.45,17,5,'#d66455');g.restore();
 }else{
  const line=sad?'M508 367 Q548 337 610 368':angry?'M503 360 Q552 327 619 362':'M507 357 Q558 340 619 357';
  p(line,null,ink,6);p('M503 350 Q508 360 507 365',null,ink,4.5);
  if(angry)p('M540 346 L553 345 L548 356Z M575 345 L588 349 L580 358Z',cream,ink,2.5);
 }
 // Red headband wraps around the skull and sits directly below the hat.
 p('M316 203 Q418 164 552 165 L595 179 Q591 195 563 210 Q425 197 330 231Z',red,ink,7);
 p('M338 210 Q436 183 551 181',null,'#ef7161',4);
 // Side knot and two flowing ties, attached at the same point.
 p('M325 216 C291 191 252 203 221 238 C243 255 277 255 298 247 C276 267 268 286 269 294 Q307 290 329 260 Q347 242 338 225Z',red,ink,7);
 p('M235 239 Q275 226 303 231 M279 282 Q310 264 322 242',null,'#b23e39',4);
 p('M329 210 Q344 208 351 224 Q355 241 341 248 Q324 249 318 236 Q314 219 329 210Z',red,ink,6);
 // Tricorn sits on the bandana. Its brim and crown are one shape.
 const hat='M318 206 C287 191 263 171 264 144 C265 128 279 125 296 133 C330 149 354 133 376 103 C406 58 426 31 470 24 C517 17 552 42 580 77 C603 104 625 116 647 111 C665 108 679 91 689 99 C702 110 685 144 668 163 C650 183 624 196 601 201 C572 187 543 181 509 185 C429 187 368 213 341 220 Q327 219 318 206Z';
 p(hat,navy,ink,8);
 // Gold trim is inset and follows the actual crown silhouette.
 p('M278 143 C314 161 350 151 379 116 C409 78 430 42 472 37 C514 32 545 53 570 84 C600 123 625 136 650 125 Q669 117 685 109',null,gold,12);
 p('M340 207 Q425 181 508 176 Q568 169 602 190',null,'#192332',5);
 // Compact skull and crossed bones; same flat cream as the eyes.
 p('M480 101 L531 139 M480 139 L531 101',null,cream,9);
 for(const [x,y] of [[479,100],[531,100],[480,139],[530,139]]){ell(x-3,y,5,6,cream);ell(x+3,y,5,6,cream);}
 p('M481 92 C480 74 495 65 507 65 C525 65 539 78 538 94 C537 106 529 112 522 115 L522 126 L515 126 L515 119 L508 119 L508 128 L501 128 L501 119 L494 119 L494 126 L487 126 L487 113 Q481 108 481 92Z',cream,null);
 ell(495,92,7,9,navy);ell(521,92,7,9,navy);
 p('M508 104 L503 112 L513 112Z',navy,null);
 g.restore();
}
export function createSharkPose(friend=false){const c=document.createElement('canvas');c.width=c.height=1024;drawSharkFrame(c.getContext('2d'),1024,'base',0,1,friend);return c;}
