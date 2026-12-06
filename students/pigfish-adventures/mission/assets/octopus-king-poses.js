// Flat hand-authored character art. Direct native raster frames, no bitmap warping.
const ink='#292934', cream='#fff5df', TAU=Math.PI*2;
function tools(g){
 function p(d,fill,stroke=ink,w=8){const a=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(a);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a);}return a;}
 function e(x,y,rx,ry,fill,stroke=ink,w=7){g.beginPath();g.ellipse(x,y,rx,Math.max(.1,ry),0,0,TAU);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
 function pivot(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();}
 return {p,e,pivot};
}
function state(mode,i,n){const t=i/n*TAU,base=mode==='base';return {t,w:base?0:Math.sin(t),base,swim:mode==='swim',cheer:mode==='cheer',talk:mode==='talk',sad:mode==='sad',angry:mode==='angry',surprise:mode==='surprised',sleep:mode==='sleep',wake:mode==='wake',blink:mode==='blink'?Math.sin(Math.PI*i/Math.max(1,n-1))**2:mode==='idle'&&i>=n-9&&i<=n-3?Math.sin(Math.PI*(i-n+9)/6)**2:0};}
function faceEye(g,x,y,rx,ry,s,color,look,side){const {p,e}=tools(g);e(x,y,rx,ry,cream,ink,8);g.save();g.beginPath();g.ellipse(x,y,rx-3,ry-3,0,0,TAU);g.clip();
 e(x+look*rx*.37,y+(s.sad?8:0),rx*.51,ry*.59,ink,null);
 const close=s.sleep?1:s.wake?Math.max(0,1-s.t/2.5):s.blink;
 const lid=Math.max(close,s.angry?.4:0);
 if(lid>.001){let yy=y-ry+2*ry*lid;const sl=s.angry?side*10:0;p('M'+(x-rx-5)+' '+(y-ry-5)+' H'+(x+rx+5)+' V'+(yy+sl)+' Q'+x+' '+(yy+8)+' '+(x-rx-5)+' '+(yy-sl)+'Z',color,null);p('M'+(x-rx)+' '+(yy-sl)+' Q'+x+' '+(yy+8)+' '+(x+rx)+' '+(yy+sl),null,ink,7);}
 g.restore();e(x,y,rx,ry,null,ink,7);
}
function faceMouth(g,x,y,s,w=44){const {p,e}=tools(g);const a=s.talk?Math.abs(Math.sin(s.t*2)):0;
 if(s.surprise||s.wake&&s.t>2&&s.t<4){e(x,y,w*.42,24,'#704252',ink,6);e(x,y+10,w*.23,6,'#e992a5',null);}
 else if(s.cheer||a>.13){const d=s.cheer?28:7+a*25;const path='M'+(x-w*.6)+' '+y+' Q'+x+' '+(y+7)+' '+(x+w*.6)+' '+y+' Q'+x+' '+(y+d*2)+' '+(x-w*.6)+' '+y+'Z';p(path,'#704252',ink,6);g.save();g.clip(new Path2D(path));e(x,y+d,w*.35,8,'#e992a5',null);g.restore();}
 else {const d=s.sad?-23:s.angry?-15:s.sleep?0:18;p('M'+(x-w*.6)+' '+y+' Q'+x+' '+(y+d)+' '+(x+w*.6)+' '+y,null,ink,7);}
}
export function drawOctopusFrame(g,size=1024,mode='base',i=0,n=1){
 const s=state(mode,i,n),{p,e}=tools(g),purple='#b297c9',dark='#9376ad',pale='#dfc9e8';
 g.save();g.scale(size/800,size/800);g.translate(400,420);g.translate(0,s.sleep?2*s.w:s.cheer?-15*Math.abs(s.w):s.w*4);g.rotate(s.swim?.035*s.w:0);g.translate(-400,-420);g.lineJoin='round';g.lineCap='round';
 // Four purpose-drawn, non-self-intersecting arm shapes on each side.
 // Rigid root overlap with small independent rotations keeps their joints intact.
 const motion=s.base?0:s.swim?.095:s.cheer?.075:s.sleep?.012:.025;
 const arms=[
 {x:295,y:435,d:'M295 435 C247 471 207 454 180 414 C153 373 120 360 92 381 C73 395 68 423 80 440 C90 453 111 445 111 428 C111 411 124 402 137 412 C151 424 154 455 181 480 C218 516 265 511 314 483Z',dots:[[89,426],[92,411],[103,399],[118,395],[137,401]]},
 {x:303,y:459,d:'M303 459 C249 491 213 520 166 506 C120 490 78 503 60 535 C39 572 68 609 97 605 C110 603 114 589 104 581 C91 573 90 561 101 551 C116 537 139 546 162 557 C222 584 279 550 329 502Z',dots:[[85,589],[78,574],[79,558],[93,542],[113,535],[137,536]]},
 {x:347,y:485,d:'M347 485 C301 532 269 565 224 579 C192 588 169 613 172 642 C176 665 198 679 215 670 C226 665 226 652 215 647 C203 642 206 627 223 622 C270 608 324 589 369 528Z',dots:[[202,659],[190,646],[190,632],[202,616],[222,603],[244,593]]},
 {x:382,y:492,d:'M382 492 C356 540 356 595 332 634 C319 657 297 657 282 648 C270 640 259 651 264 665 C270 690 305 706 334 692 C378 672 409 605 415 532Z',dots:[[281,673],[297,682],[315,683],[332,675],[346,660],[359,641]]}
 ];
 for(let k=0;k<arms.length;k++)for(const side of [1,-1]){
 const a=arms[k],phase=k*.8+(side===1?0:1.7);
 g.save();if(side<0){g.translate(800,0);g.scale(-1,1);}
 g.translate(a.x,a.y);g.rotate(motion*Math.sin(s.t+phase));g.translate(-a.x,-a.y);
 p(a.d,k===0?'#a487bb':purple);g.save();g.clip(new Path2D(a.d));
 // Suction cups follow the curled tips, not a separate disconnected appendage.
 for(let j=0;j<a.dots.length;j++){const [x,y]=a.dots[j],r=5.5+j*.28;e(x,y,r,r*.72,pale,null);}
 g.restore();p(a.d,null);g.restore();
 }
 const mantle='M224 386 C188 328 197 230 252 169 C293 122 349 99 410 103 C489 105 558 143 590 207 C628 276 619 355 591 413 C573 456 546 478 502 501 C470 522 436 532 400 529 C347 534 294 514 262 484 C239 459 228 422 224 386Z';
 p(mantle,purple);g.save();g.clip(new Path2D(mantle));
 p('M209 340 C261 453 331 491 420 490 Q526 489 603 398 L635 540 H190Z',dark,null);
 p('M250 249 Q270 189 332 154',null,'#ceb5df',9);
 for(const [x,y,rx,ry] of [[294,182,22,13],[261,220,16,20],[311,235,22,15],[241,275,11,15],[333,149,13,8]])e(x,y,rx,ry,dark,null);
 g.restore();p(mantle,null);
 // Large round spectacles, close to the face rather than floating.
 const left=365,right=486,cy=360;
 faceEye(g,left,cy,51,57,s,purple,1,-1);faceEye(g,right,cy-5,48,55,s,purple,1,1);
 p('M309 357 L267 365 Q257 366 258 378 M420 354 Q430 346 438 351 M539 351 L557 347',null,ink,9);
 e(left,cy,57,62,null,ink,9);e(right,cy-5,54,60,null,ink,9);
 if(!s.sleep){
  if(s.angry)p('M339 279 L390 292 M460 292 L509 276',null,ink,9);
  else if(s.sad)p('M339 282 Q366 264 389 283 M461 280 Q486 262 508 281',null,ink,8);
  else p('M340 281 Q362 258 386 275 M462 274 Q484 252 507 270',null,ink,8);
 }
 faceMouth(g,425,448,s,48);
 if(s.sleep){g.fillStyle='#d8c5e7';g.font='bold 29px system-ui';g.fillText('z',626,232+s.w*4);g.font='bold 20px system-ui';g.fillText('z',655,197+s.w*4);}
 g.restore();
}
export function drawKingFrame(g,size=1024,mode='base',i=0,n=1){
 const s=state(mode,i,n),{p,e,pivot}=tools(g),green='#a3b76c',dark='#69834c',shell='#789451',cape='#8b3b53',gold='#f4c46b';
 g.save();g.scale(size/800,size/800);g.translate(400,410);g.translate(0,s.cheer?-14*Math.abs(s.w):s.w*3);g.rotate(s.swim?.022*s.w:0);g.translate(-400,-410);g.lineJoin='round';g.lineCap='round';
 // Rear feet sit behind the shell; front flippers have broad overlapping roots.
 for(const [x,y,ang] of [[450,564,-.1],[604,558,.16]])pivot(x,y,s.swim?ang*s.w:ang*.12*s.w,()=>{
 p('M'+(x-30)+' '+(y-30)+' Q'+(x+12)+' '+(y-43)+' '+(x+36)+' '+(y+7)+' Q'+(x+55)+' '+(y+34)+' '+(x+33)+' '+(y+42)+' H'+(x-35)+' Q'+(x-48)+' '+(y+37)+' '+(x-36)+' '+(y+12)+'Z',dark);
 });
 const dome='M315 448 C305 355 351 250 438 214 C522 178 621 213 666 279 C707 337 706 424 662 482 C604 560 476 573 388 531 Q333 508 315 448Z';
 p(dome,shell);g.save();g.clip(new Path2D(dome));
 p('M316 426 Q420 482 531 479 Q622 476 689 414 L706 580 H302Z',dark,null);
 p('M401 235 L441 300 L410 365 L339 351 M441 300 L525 294 L566 221 M525 294 L573 355 L675 345 M410 365 L475 432 L573 355 M475 432 L485 509 M573 355 L619 432',null,'#556d43',7);
 p('M351 310 Q392 245 457 235',null,'#a2b671',8);g.restore();p(dome,null);
 // Neck and pale underside stay connected when the head nods.
 p('M265 361 C301 357 337 380 354 421 Q407 444 456 462 L447 532 Q386 565 324 530 C284 509 258 456 250 413Z',green);
 p('M300 456 Q368 486 457 462 L447 532 Q379 567 324 530Z','#c1c98d',null);
 // Cloak hangs from the collar over the shell, with a single hem.
 const cloak='M303 346 C354 327 414 344 463 370 C519 395 565 431 598 473 C636 519 668 547 717 566 Q734 581 716 600 Q693 620 659 607 C601 577 540 559 494 557 C437 553 385 584 334 563 C295 548 276 500 282 455Z';
 p(cloak,cape);g.save();g.clip(new Path2D(cloak));
 p('M318 362 Q354 469 399 518 Q439 552 494 557 Q383 586 334 563 Q287 546 282 455Z','#713148',null);
 p('M308 527 Q346 568 389 550 Q446 530 494 542 Q606 543 688 596 Q710 607 727 580',null,gold,12);g.restore();p(cloak,null);
 p('M305 350 Q347 388 398 367',null,gold,14);p('M399 367 Q455 384 481 403',null,'#dba457',8);
 // Front flippers are in front of the cape, emerging under its lower folds.
 pivot(459,507,s.swim?.14*s.w:.022*s.w,()=>{
 p('M437 493 C467 477 500 493 515 524 L555 595 Q559 610 540 613 H471 Q447 611 440 588 L418 532 Q411 511 437 493Z',green);
 for(const [x,y,r] of [[462,525,10],[484,541,9],[468,556,7],[503,567,7]])e(x,y,r,r*.75,dark,null);
 p('M476 591 L481 608 M503 590 L512 609',null,dark,5);
 });
 // A dignified old turtle, with broad cheeks, cream eyebrows and gentle eyes.
 pivot(294,350,s.base?0:s.sad?-.025:s.cheer?.03*s.w:.012*s.w,()=>{
 const head='M184 271 C189 224 217 184 263 173 C313 158 363 185 379 233 C393 275 382 317 364 344 C345 373 307 391 269 388 C225 389 190 368 176 342 C160 329 156 302 166 287 Q173 277 184 271Z';
 p(head,green);g.save();g.clip(new Path2D(head));p('M164 320 Q214 343 264 328 Q326 320 373 341 L384 397 H160Z','#b9c686',null);
 p('M209 223 Q230 191 261 188',null,'#c7d198',7);g.restore();p(head,null);
 faceEye(g,214,263,27,34,s,green,-1,-1);faceEye(g,300,265,40,45,s,green,-1,1);
 const brow1=s.angry?'M190 224 Q213 224 237 238':'M188 228 Q204 201 236 214 Q242 220 234 231 Q209 218 188 228Z';
 const brow2=s.angry?'M267 232 Q298 209 332 218':'M263 218 Q289 194 326 209 Q343 219 343 234 Q311 211 279 230 Q269 231 263 218Z';
 p(brow1,cream,ink,4);p(brow2,cream,ink,4);
 e(180,306,4.5,6,dark,null);e(197,303,4,5,dark,null);
 p('M328 316 Q345 321 351 334 M324 327 Q338 333 341 346',null,dark,4);
 faceMouth(g,234,345,s,39);
 });
 e(380,408,29,29,gold,ink,7);e(380,408,15,15,'#f9d78a',null);
 // Curved wooden sceptre, securely held by the left front flipper.
 pivot(179,475,s.cheer?.06*s.w:.015*s.w,()=>{
 p('M163 291 Q167 412 158 603',null,ink,21);p('M163 291 Q167 412 158 603',null,'#a9703d',13);
 const top='M164 306 C145 280 112 257 108 224 C102 186 131 154 168 157 C210 157 232 188 223 224 C216 253 192 264 183 290 L179 310Z';
 p(top,gold,ink,8);p('M180 230 C203 216 192 184 166 185 C142 184 130 209 145 226 Q161 239 172 220 Q176 208 164 203',null,'#99612f',8);
 p('M239 431 C211 416 184 426 168 439 C151 428 134 439 132 457 C128 479 146 502 165 504 C185 505 194 490 204 480 Q232 480 250 462Z',green);
 p('M157 440 Q174 438 178 454 L175 478',null,dark,6);
 });
 g.restore();
}
function base(draw){const c=document.createElement('canvas');c.width=c.height=1024;draw(c.getContext('2d'));return c;}
export const createOctopusPose=()=>base(drawOctopusFrame);
export const createKingPose=()=>base(drawKingFrame);
