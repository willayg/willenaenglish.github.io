// Static approval artwork only. Hand-drawn contours; native 1024px canvas.
const ink='#292934',cream='#fff5df';
function make(draw){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.scale(1024/800,1024/800);g.lineJoin='round';g.lineCap='round';draw(g);return c;}
function tools(g){
 const p=(d,f=null,s=ink,w=8)=>{const q=new Path2D(d);if(f){g.fillStyle=f;g.fill(q);}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(q);}return q;};
 const e=(x,y,rx,ry,f,s=null,w=8)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke();}};
 return {p,e};
}
// The approved static contour is the source of every animated frame.
// Warp the vector contour, never the raster image. Small smooth displacement
// steps preserve the topology; suction cups follow the same deformation.
const octRight=[[505,105,584,174,596,271],[604,339,575,390,537,420],[521,435,520,455,538,461],[562,469,584,445,607,411],[632,374,671,370,693,393],[713,413,714,446,694,460],[679,472,664,452,674,435],[680,423,670,409,658,418],[646,426,646,447,631,469],[607,503,578,514,550,505],[590,529,622,524,666,510],[705,496,740,518,745,550],[751,580,730,605,707,605],[690,605,685,585,705,575],[718,570,716,554,704,550],[691,546,670,558,650,565],[600,584,568,568,530,545],[547,581,573,598,607,605],[637,612,650,639,640,664],[631,687,602,691,592,676],[587,663,601,655,603,649],[609,642,605,640,594,638],[545,630,508,603,488,569],[490,613,503,650,492,675],[479,707,444,716,429,697],[421,687,426,674,437,672],[450,669,454,651,446,637],[425,605,412,578,400,535]];
const octCubic=[...octRight];
for(let i=octRight.length-1;i>=0;i--){const a=octRight[i],st=i?octRight[i-1].slice(4):[400,110];octCubic.push([800-a[2],a[3],800-a[0],a[1],800-st[0],st[1]]);}
const octOutline='M400 110 '+octCubic.map(a=>'C'+a.join(' ')).join(' ')+'Z';
const octSamples=[[400,110]];
let prev=[400,110];
for(const a of octCubic){
 for(let j=1;j<=16;j++){const t=j/16,u=1-t;octSamples.push([u*u*u*prev[0]+3*u*u*t*a[0]+3*u*t*t*a[2]+t*t*t*a[4],u*u*u*prev[1]+3*u*u*t*a[1]+3*u*t*t*a[3]+t*t*t*a[5]]);}
 prev=a.slice(4);
}
const octCups=[[691,442,5],[686,425,6],[674,410,7],[657,415,7],[644,435,7],[710,587,5],[722,567,6],[712,546,7],[688,546,7],[664,555,7],[612,670,5],[628,651,6],[614,633,7],[591,623,7],[570,614,7],[446,695,5],[465,688,6],[478,673,7],[478,649,7],[469,628,7]];
function octMotion(mode,i,n){
 const u=i/Math.max(1,n-1),t=2*Math.PI*i/n,w=Math.sin(t),pulse=Math.sin(Math.PI*u)**2;
 const fields=[];
 for(const side of [1,-1]){
  const phase=side===1?0:1.6,a=Math.sin(t+phase),b=Math.sin(t*2+phase);
  let dx=[0,0,0,0],dy=[0,0,0,0];
  if(mode==='idle'||mode==='blink'){dx=[2*a,3*w,2*a,1*w];dy=[7*a,5*w,4*a,3*w];}
  if(mode==='talk'){dx=[side===1?9*b:4*a,5*a,3*w,2*a];dy=[side===1?-26-23*b:-9-12*a,8*a,5*w,4*a];}
  if(mode==='wave'){dx=[side===1?10*b:3*a,3*a,0,0];dy=[side===1?-55-24*b:5*a,5*w,3*a,2*w];}
  if(mode==='point'){dx=[side===1?35:0,3*a,0,0];dy=[side===1?-35+6*w:5*a,3*w,2*a,0];}
  if(mode==='think'){dx=[side===1?-48:5*a,-8,0,0];dy=[side===1?-45+5*w:6*a,5,3*w,0];}
  if(mode==='swim'){dx=[-12+13*a,-9+10*b,-7+7*a,-4+5*b];dy=[20*a,18*Math.sin(t+phase+.8),16*Math.sin(t+phase+1.6),12*Math.sin(t+phase+2.4)];}
  if(mode==='sleep'){dx=[-20,-12,-8,-4];dy=[27+2*a,15+2*w,10+2*a,4+w];}
  if(mode==='wake'){const open=Math.min(1,u*3),stretch=Math.sin(Math.PI*u)**2;dx=[-20*(1-open)+12*stretch,-12*(1-open),-8*(1-open),-4*(1-open)];dy=[27*(1-open)-45*stretch,15*(1-open)-10*stretch,10*(1-open),4*(1-open)];}
  if(mode==='surprised'){dx=[16+8*pulse,10,6,3];dy=[-36-24*pulse,-16-8*pulse,-5,4];}
  if(mode==='angry'){dx=[-18-8*a,-12,-5,-3];dy=[-20+10*a,-9+5*b,5,5];}
  if(mode==='sad'){dx=[-19,-12,-8,-3];dy=[30+4*a,17+3*w,13,6];}
  if(mode==='cheer'){dx=[6+9*a,7*a,4*w,3*a];dy=[-48-22*a,-22-9*b,-8-6*a,4*w];}
  const centers=[[660,425,130,104],[688,555,125,92],[600,633,104,93],[460,670,79,87]];
  for(let k=0;k<4;k++){const [x,y,rx,ry]=centers[k];fields.push([side===1?x:800-x,y,rx,ry,side*dx[k],dy[k]]);}
 }
 return {fields,u,t,w};
}
function octWarp(x,y,fields){
 // A smooth, compactly supported velocity field is integrated in eight
 // small increments. Adjacent arms flow into one another at their roots.
 for(let pass=0;pass<8;pass++){
  let dx=0,dy=0;
  for(const [cx,cy,rx,ry,vx,vy] of fields){const q=((x-cx)/rx)**2+((y-cy)/ry)**2;if(q>=1)continue;const k=(1-q)**2;dx+=vx*k;dy+=vy*k;}
  x+=dx/8;y+=dy/8;
 }
 return [x,y];
}
export function drawOctopusFrame(g,size=1024,mode='base',i=0,n=1){
 const {p,e}=tools(g),purple='#b297c9',dark='#9679af',pale='#e0c8e7';
 const {fields,u,t,w}=octMotion(mode,i,n);
 const base=mode==='base',sleep=mode==='sleep',wake=mode==='wake',sad=mode==='sad',angry=mode==='angry',surprise=mode==='surprised',cheer=mode==='cheer',talk=mode==='talk';
 g.save();g.scale(size/800,size/800);g.lineJoin='round';g.lineCap='round';
 g.translate(400,390);g.translate(0,base?0:cheer?-12*Math.abs(w):sleep?2*w:4*w);g.rotate(mode==='swim'?.025*w:mode==='think'?-.018:0);g.translate(-400,-390);
 const points=base?null:octSamples.map(([x,y])=>octWarp(x,y,fields));
 const d=base?octOutline:'M'+points.map(([x,y])=>x.toFixed(3)+' '+y.toFixed(3)).join(' L')+'Z';
 const outline=p(d,purple);g.save();g.clip(outline);
 for(const side of [1,-1])for(const [x,y,r] of octCups){const px=side===1?x:800-x;const a=base?[px,y]:octWarp(px,y,fields);e(a[0],a[1],r,r*.72,pale);}
 for(const [x,y,rx,ry] of [[276,196,19,12],[247,232,14,20],[296,247,23,14],[237,284,10,16],[329,153,13,9]])e(x,y,rx,ry,dark);
 p('M239 211 Q260 157 316 141',null,'#d1b8df',7);g.restore();p(d,null);
 p('M321 332 L257 340 Q248 342 249 352 M432 331 Q445 321 457 330 M555 325 L577 322',null,ink,8);
 const blink=mode==='blink'?Math.sin(Math.PI*u)**2:mode==='idle'&&i>=n-9&&i<=n-3?Math.sin(Math.PI*(i-n+9)/6)**2:0;
 const closed=sleep?1:wake?Math.max(0,1-u*3):blink;
 for(const [x,y,rx,ry] of [[375,334,57,64],[510,328,54,62]]){
  e(x,y,rx,ry,cream,ink,9);
  g.save();g.beginPath();g.ellipse(x,y,rx-3,ry-3,0,0,2*Math.PI);g.clip();
  const look=mode==='think'?-8:mode==='point'?22:sad?7:17;
  e(x+look,y+(sad?12:mode==='think'?-12:0),surprise?17:24,surprise?23:32,ink);
  if(closed>.001){
   if(closed>.92){e(x,y,rx,ry,purple);p('M'+(x-rx*.62)+' '+(y+4)+' Q'+x+' '+(y+34)+' '+(x+rx*.62)+' '+(y+4),null,ink,8);}
   else {const yy=y-ry+2*ry*closed;p('M'+(x-rx-6)+' '+(y-ry-5)+' H'+(x+rx+6)+' V'+yy+' Q'+x+' '+(yy+7)+' '+(x-rx-6)+' '+yy+'Z',purple,null);p('M'+(x-rx)+' '+yy+' Q'+x+' '+(yy+7)+' '+(x+rx)+' '+yy,null,ink,7);}
  }else if(angry){const sign=x<450?1:-1;const yy=y-ry*.3;p('M'+(x-rx-4)+' '+(y-ry-4)+' H'+(x+rx+4)+' V'+(yy+sign*18)+' L'+(x-rx-4)+' '+(yy-sign*18)+'Z',purple,null);p('M'+(x-rx)+' '+(yy-sign*18)+' L'+(x+rx)+' '+(yy+sign*18),null,ink,8);}
  g.restore();e(x,y,rx,ry,null,ink,9);
 }
 if(angry)p('M349 242 L395 261 M483 260 L528 240',null,ink,10);
 else if(sad)p('M349 257 Q375 231 395 239 M483 239 Q505 235 528 257',null,ink,9);
 else if(surprise||wake&&u>.3&&u<.7)p('M349 236 Q375 210 395 231 M483 230 Q505 204 528 227',null,ink,9);
 else p('M349 252 Q375 232 395 250 M483 246 Q505 226 528 245',null,ink,9);
 const opening=talk?Math.abs(Math.sin(t*2)):0;
 if(surprise||wake&&u>.3&&u<.7){e(437,415,20,25,'#704252',ink,6);e(437,426,11,6,'#e992a5');}
 else if(cheer||talk&&opening>.12){const dep=cheer?28:8+opening*23;const jaw='M413 410 Q436 422 461 409 Q437 '+(420+dep)+' 413 410Z';p(jaw,'#704252',ink,6);g.save();g.clip(new Path2D(jaw));e(437,420+dep*.7,14,7,'#e992a5');g.restore();}
 else if(sad||angry)p('M414 427 Q436 '+(sad?399:408)+' 461 427',null,ink,7);
 else if(sleep)p('M422 416 Q437 420 453 416',null,ink,7);
 else if(mode==='think')p('M425 417 Q439 412 454 417',null,ink,7);
 else p('M414 411 Q436 435 461 409',null,ink,7);
 if(sleep){g.fillStyle='#9679af';g.font='bold 26px system-ui';g.fillText('z',614,237+w*4);g.font='bold 19px system-ui';g.fillText('z',644,206+w*4);}
 g.restore();
}
function octopus(g){drawOctopusFrame(g,800,'base',0,1);}
function king(g){
 const {p,e}=tools(g),G='#a4b66e',D='#6b874e',S='#789451',gold='#f3c46a',cape='#893b52';
 p('M430 500 Q461 470 497 495 L524 625 Q517 643 487 641 L424 641 Q408 636 412 618Z',D);
 p('M592 507 Q632 489 660 519 L685 624 Q684 641 664 641 H601 Q584 637 585 616Z',D);
 const shell='M355 462 C337 355 399 265 489 242 C573 221 654 255 690 331 C727 408 707 493 649 541 Q578 601 476 577 Q384 555 355 462Z';
 const shellPath=p(shell,S);g.save();g.clip(shellPath);
 p('M399 302 L450 345 L429 417 L366 408 M450 345 L536 333 L572 247 M536 333 L603 398 L709 375 M429 417 L492 482 L603 398 M603 398 L655 486',null,'#536c40',7);g.restore();p(shell,null);
 p('M316 385 C365 376 400 398 444 428 Q488 446 555 449 L593 518 Q559 594 453 606 Q355 607 317 549 Q286 489 316 385Z','#bfc78a');
 p('M347 471 Q405 503 480 507 M366 534 Q426 557 494 555 M444 431 Q419 504 430 585',null,'#7f9459',5);
 const cloak='M340 342 C394 301 439 294 486 318 C542 341 579 398 609 452 C647 521 676 551 720 574 Q745 586 733 608 Q717 631 685 616 C631 589 570 562 514 550 C446 534 390 517 345 472 C322 450 297 414 302 389Z';
 p(cloak,cape);
 p('M322 377 Q353 424 383 451 Q441 499 514 519 Q612 543 697 595',null,'#a65064',8);
 p('M310 386 Q340 443 385 474 C453 528 511 526 574 553 Q649 580 698 607 Q719 619 733 596',null,gold,11);
 for(const d of ['M338 511 Q366 489 389 513 Q397 529 381 567 L355 632 Q344 643 322 641 H279 Q265 636 276 616 L307 539 Q317 518 338 511Z','M469 515 C491 496 527 508 542 539 L581 620 Q592 640 571 642 H506 Q486 640 476 617 L449 555 Q437 530 469 515Z'])p(d,G);
 for(const [x,y,r] of [[491,544,11],[512,557,9],[494,577,8],[530,585,7]])e(x,y,r,r*.8,D);
 p('M298 621 L291 639 M321 619 L316 640 M519 620 L526 641 M544 620 L553 640',null,D,5);
 // Staff left of the face, with the hand gripping its shaft.
 const staff='M124 334 Q130 463 127 649';p(staff,null,ink,21);p(staff,null,'#ad733f',13);
 p('M125 354 C116 331 104 308 89 294 C70 276 69 246 85 226 C104 204 137 201 158 215 C183 232 185 259 168 283 C155 301 144 316 142 335 Q139 354 125 354Z',gold);
 p('M145 267 C162 249 145 229 129 235 C107 243 114 267 130 268 Q146 268 140 254',null,'#996230',8);
 const arm='M343 404 C310 403 277 420 251 453 C228 480 199 489 170 467 L145 497 Q188 535 238 520 C284 505 318 474 350 455Z';
 p(arm,G);p('M341 400 Q310 411 278 438 Q263 454 252 469 Q277 489 300 493 Q324 476 352 455Z',cape);
 p('M251 468 Q274 485 300 493',null,gold,8);
 p('M151 451 C135 438 109 444 102 464 C95 483 106 506 124 510 C139 514 152 504 158 491 Q177 494 183 480 Q189 465 171 459 Q162 456 151 451Z',G);
 p('M141 455 Q151 468 143 487',null,D,5);
 const face='M230 274 C236 220 276 183 333 181 C392 178 438 219 444 277 C450 337 418 391 366 410 Q329 425 290 409 C267 399 254 384 244 368 C219 373 194 360 191 337 C188 309 207 289 230 288Z';
 const facePath=p(face,G);g.save();g.clip(facePath);p('M201 337 Q220 351 244 346 Q276 341 305 354 Q339 365 373 353 Q400 347 425 325 Q410 381 366 402 Q328 419 290 401 Q260 387 244 368 Q213 371 201 337Z','#bac785',null);g.restore();p(face,null);
 for(const [x,y,rx,ry] of [[252,269,29,34],[341,270,44,48]]){e(x,y,rx,ry,cream,ink,7);e(x-11,y+4,rx*.45,ry*.60,ink);}
 p('M227 231 Q235 209 258 214 Q270 215 277 229 Q254 223 227 231Z',cream,D,3);
 p('M304 220 Q331 200 361 214 Q380 224 381 239 Q353 218 320 234 Q310 235 304 220Z',cream,D,3);
 e(211,319,4,5,D);e(227,315,4,5,D);
 p('M236 359 Q258 373 280 351',null,ink,7);p('M362 340 Q384 345 391 360 M360 352 Q376 357 381 370',null,D,4);
 p('M365 410 Q388 411 413 395 Q432 380 441 353',null,gold,10);e(386,419,25,25,gold,ink,7);
}
export const createOctopusPose=()=>make(octopus);
export const createKingPose=()=>make(king);
