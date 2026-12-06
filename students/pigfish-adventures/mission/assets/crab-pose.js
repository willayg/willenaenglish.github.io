// Original messenger crab: native vector geometry rasterised directly into sprites.
// Base and animated poses use precisely the same shell, accessories and proportions.
export function drawCrabFrame(g,size=1024,mode='base',frame=0,n=1){
 const t=2*Math.PI*frame/n,active=mode!=='base',wave=active?Math.sin(t):0;
 const walk=mode==='walk',talk=mode==='talk'||mode==='angryTalk',cheer=mode==='cheer',angry=mode==='angry'||mode==='angryTalk',sad=mode==='sad',surprise=mode==='surprised';
 const blink=mode==='blink'?Math.sin(Math.PI*frame/Math.max(1,n-1))**2:mode==='idle'&&frame>=n-9&&frame<=n-3?Math.sin(Math.PI*(frame-n+9)/6)**2:0;
 const ink='#302925',orange='#f36b38',shade='#d74d2c',highlight='#ff9359',cream='#fff5df',leather='#ac7548',leatherDark='#805135',gold='#efbc68';
 g.save();g.scale(size/800,size/800);g.translate(400,410);
 g.translate(walk?wave*8:0,active?(cheer?-Math.abs(wave)*16:walk?-Math.abs(Math.sin(t*2))*7:wave*3):0);
 g.rotate(active?(walk?.018:cheer?.035:.006)*wave:0);g.translate(-400,-410);
 g.lineCap='round';g.lineJoin='round';
 function p(d,fill,stroke=ink,w=8){const a=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(a);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a);}return a;}
 function e(x,y,rx,ry,fill,stroke=ink,w=8){g.beginPath();g.ellipse(x,y,rx,Math.max(.1,ry),0,0,Math.PI*2);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
 function pivot(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();}
 // Six curved, broad-based legs, behind the shell. Each starts inside it.
 for(const side of [-1,1]){
  g.save();g.translate(400,0);g.scale(side,1);g.translate(-400,0);
  const phase=side===1?0:Math.PI;
  pivot(282,473,walk?.19*Math.sin(t+phase):.015*wave,()=>{
   p('M293 451 C240 437 186 455 161 492 C143 518 141 550 151 564 Q157 572 166 562 C189 524 226 505 279 503 L313 475Z',orange);
   p('M158 555 Q176 510 220 491',null,shade,5);
  });
  pivot(309,511,walk?.21*Math.sin(t+phase+2):-.018*wave,()=>{
   p('M312 489 C264 479 227 502 211 545 C198 578 199 606 212 617 Q221 625 227 610 C241 568 266 548 310 540Z',orange);
   p('M217 607 Q225 560 257 538',null,shade,5);
  });
  pivot(352,534,walk?.22*Math.sin(t+phase+4):.02*wave,()=>{
   p('M350 512 C303 510 271 538 266 577 C263 606 270 632 285 636 Q295 638 295 620 C295 583 320 562 354 560Z',orange);
   p('M281 617 Q278 577 309 550',null,shade,5);
  });
  g.restore();
 }
 // Claws and wrists are contiguous; arm roots extend well into the shell.
 for(const side of [-1,1]){
  g.save();g.translate(400,0);g.scale(side,1);g.translate(-400,0);
  const ph=side===1?0:1.2, swing=cheer?.22+.13*Math.sin(t+ph):walk?.09*Math.sin(t+ph):talk?.06*Math.sin(t+ph):.025*wave;
  pivot(279,386,-swing,()=>{
   p('M290 360 C251 356 220 335 206 306 L170 327 C188 377 232 407 288 414 L310 386Z',orange);
   p('M176 334 Q222 390 285 402',null,shade,6);
   // The pincer is a single silhouette, with a generous curved notch.
   const claw='M207 333 C165 355 111 341 84 305 C57 269 64 219 87 182 C99 163 117 146 139 137 Q151 132 147 145 C134 177 144 210 165 229 C178 206 183 173 173 150 Q170 139 181 143 C217 157 238 190 241 229 C245 270 232 311 207 333Z';
   p(claw,orange);g.save();g.clip(new Path2D(claw));
   p('M68 260 C93 309 145 332 191 303 C222 283 236 258 248 227 L254 355 L62 356Z',shade,null);
   p('M85 242 C84 205 103 179 121 164',null,highlight,7);
   g.restore();p(claw,null);
  });
  g.restore();
 }
 // Eyestalks are planted in the carapace and are hidden by its foreground edge.
 const lean=active?(sad?4:talk?Math.sin(t)*3:wave*2):0;
 p('M325 351 C320 308 '+(305+lean)+' 259 '+(294+lean)+' 220 L326 214 C343 269 354 312 358 351Z',orange);
 p('M442 351 C449 302 '+(464-lean)+' 255 '+(474-lean)+' 218 L507 225 C489 274 477 320 476 351Z',orange);
 // Oval shell, with a low broad underside and simple flat countershading.
 const shell='M243 378 C264 330 315 313 368 313 C399 304 433 308 462 315 C520 318 568 342 584 390 C603 442 581 497 536 530 C500 556 450 566 400 566 C343 566 289 550 253 512 C220 478 218 424 243 378Z';
 p(shell,orange);g.save();g.clip(new Path2D(shell));
 p('M219 461 C270 513 328 532 399 533 C471 534 539 512 592 466 L600 576 L209 580Z',shade,null);
 p('M263 381 Q295 345 344 341',null,highlight,8);
 g.restore();p(shell,null);
 // Alert, friendly eyes: no pasted-on highlights or huge grin in the resting face.
 function eye(cx,cy,side){
  const rx=48,ry=53,ey='M'+(cx-rx)+' '+cy+' C'+(cx-rx)+' '+(cy-34)+' '+(cx-25)+' '+(cy-ry)+' '+cx+' '+(cy-ry)+' C'+(cx+31)+' '+(cy-ry)+' '+(cx+rx)+' '+(cy-31)+' '+(cx+rx)+' '+cy+' C'+(cx+rx)+' '+(cy+34)+' '+(cx+24)+' '+(cy+ry)+' '+cx+' '+(cy+ry)+' C'+(cx-29)+' '+(cy+ry)+' '+(cx-rx)+' '+(cy+32)+' '+(cx-rx)+' '+cy+'Z';
  p(ey,cream);g.save();g.clip(new Path2D(ey));
  const dx=surprise?5:sad?10:side*3+13;
  e(cx+dx,cy+(sad?9:0),surprise?20:22,26,ink,null);
  const lid=blink>.01?blink:angry?.52:0;
  if(lid>0){const y=cy-ry+2*ry*lid;p('M'+(cx-55)+' '+(cy-ry-4)+' H'+(cx+55)+' V'+(y+(angry?side*12:0))+' Q'+cx+' '+(y+8)+' '+(cx-55)+' '+(y-(angry?side*12:0))+'Z',orange,null);p('M'+(cx-49)+' '+(y-(angry?side*12:0))+' Q'+cx+' '+(y+8)+' '+(cx+49)+' '+(y+(angry?side*12:0)),null,ink,7);}
  g.restore();p(ey,null);
  if(angry)p('M'+(cx-28)+' '+(cy-66+side*22)+' Q'+cx+' '+(cy-62)+' '+(cx+27)+' '+(cy-66-side*22),null,ink,10);
  else if(sad)p('M'+(cx-27)+' '+(cy-64+side*8)+' Q'+cx+' '+(cy-82)+' '+(cx+25)+' '+(cy-64-side*8),null,ink,8);
  else p('M'+(cx-23)+' '+(cy-ry-17-(surprise?9:0))+' Q'+cx+' '+(cy-ry-36-(surprise?9:0))+' '+(cx+24)+' '+(cy-ry-17-(surprise?9:0)),null,ink,9);
 }
 eye(312+lean,202,-1);eye(490-lean,198,1);
 // Small expressive mouth, placed above the messenger's strap.
 const open=talk?Math.abs(Math.sin(t*2)):0;
 if(surprise){e(412,402,23,28,'#68362d',ink,6);e(412,413,12,6,'#ed8668',null);}
 else if(cheer||open>.12){
  const depth=cheer?35:9+open*28;
  const m='M376 390 Q411 403 449 388 Q440 '+(399+depth)+' 413 '+(402+depth)+' Q389 '+(400+depth)+' 376 390Z';
  p(m,'#68362d',ink,6);g.save();g.clip(new Path2D(m));e(414,399+depth,20,11,'#ed8668',null);g.restore();
 }else if(angry||sad)p('M378 414 Q411 '+(sad?382:391)+' 447 414',null,ink,7);
 else p('M379 394 Q412 419 448 394',null,ink,7);
 // Messenger strap follows the convex body and disappears behind the actual bag.
 const strap='M277 344 C302 374 322 399 354 420 C386 443 419 459 467 474 L453 499 C402 484 365 467 335 445 C304 422 273 390 253 365Z';
 p(strap,leather,ink,7);p('M269 355 Q331 432 457 486',null,'#cd935f',4);
 // A single small buckle on the diagonal, attached to the strap.
 pivot(335,421,-.78,()=>{
  p('M322 402 Q318 402 318 410 L318 431 Q318 439 325 439 L347 439 Q353 439 353 431 L353 410 Q353 402 346 402Z',gold,ink,5);
  p('M327 410 H344 V430 H327Z',leatherDark,ink,3);
  p('M335 405 V426',null,gold,4);
 });
 // Bag sits against the lower right of the shell. The strap ends underneath it.
 pivot(489,452,active?(walk?.05:cheer?.035:.008)*Math.sin(t+.6):0,()=>{
  const bag='M452 438 Q487 426 532 437 Q556 441 558 460 L564 526 Q564 557 536 570 Q497 582 452 572 Q429 568 426 544 L425 474 Q425 449 452 438Z';
  p(bag,leather);g.save();g.clip(new Path2D(bag));
  p('M433 542 Q490 570 568 536 L577 589 L422 590Z',leatherDark,null);g.restore();p(bag,null);
  p('M440 447 Q487 424 539 438 Q554 442 557 455 L559 482 Q544 508 502 510 Q459 509 430 482Z','#bc8652');
  p('M453 451 Q490 438 531 447',null,'#d49e65',5);
  p('M499 489 L515 489 L515 520 Q507 529 499 520Z',leatherDark,ink,5);
  p('M500 490 Q497 478 507 476 Q516 476 516 485',null,ink,5);
 });
 g.restore();
}
export function createCrabPose(){const c=document.createElement('canvas');c.width=c.height=1024;drawCrabFrame(c.getContext('2d'));return c;}
