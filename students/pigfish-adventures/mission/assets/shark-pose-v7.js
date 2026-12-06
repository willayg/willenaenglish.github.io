// Original hand-drawn shark base pose, facing right as in the approved art.
// Native 1024px transparent raster output; no source image, tracing or sharpening.
export function createSharkPose(){
 const c=document.createElement('canvas');c.width=c.height=1024;
 const g=c.getContext('2d');
 const ink='#202833',blue='#7799ac',light='#dce7e7',navy='#293343',red='#d64d46',gold='#ffc45c',cream='#fff5df';
 g.scale(1024/800,1024/800);g.translate(0,90);g.lineCap='round';g.lineJoin='round';
 function p(d,fill,stroke=ink,w=7){const a=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(a);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(a);}return a;}
 function ell(x,y,rx,ry,fill,stroke=null,w=5){g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
 // Dorsal fin: swept back and behind the bandana.
 p('M326 262 C279 185 184 130 115 133 C96 134 91 140 102 153 C139 198 155 250 163 294 Q166 305 176 298 C198 285 217 278 237 281 C254 288 250 312 237 333 L315 324Z',blue);
 p('M111 142 C172 142 224 173 263 215',null,'#9db9c8',5);
 // Far-side fin, almost hidden below the belly.
 p('M236 427 Q229 446 238 455 Q249 463 265 436Z',blue);
 // Sock sits on the far pelvic fin, not an extra foot.
 p('M506 407 Q539 396 570 402 Q560 439 542 456 L501 444 Q497 425 506 407Z',blue);
 const sock='M503 439 Q528 455 552 454 L535 478 Q562 479 574 496 Q582 512 562 520 Q537 526 492 509 Q474 504 477 490 Q480 477 503 439Z';
 p(sock,red);
 g.save();g.clip(new Path2D(sock));
 p('M478 454 Q514 474 546 469 L539 481 Q507 485 486 471Z',cream,null);
 p('M479 491 Q511 472 534 492 L523 516 L480 505Z',cream,null);
 g.restore();p(sock,null);
 // Tail and body form one continuous silhouette.
 const body='M65 364 C89 356 131 383 155 409 C190 370 201 328 235 294 C274 251 338 212 411 194 C475 178 534 172 582 194 C613 210 638 239 651 253 C688 240 723 233 745 243 C767 254 761 277 752 296 C737 329 711 345 681 355 C663 401 618 431 570 448 C511 469 445 470 385 460 C311 451 245 457 179 476 C161 513 130 543 94 556 C82 560 72 555 78 543 C93 514 107 482 111 453 C102 428 82 399 63 379 Q54 366 65 364Z';
 p(body,blue);
 g.save();g.clip(new Path2D(body));
 // Cream countershading flows from the lower tail into the face.
 p('M171 475 C211 429 278 405 333 407 C378 410 417 399 442 381 C452 346 473 320 508 301 C547 290 575 297 607 305 C650 317 694 295 728 274 Q746 263 765 271 L779 474 L217 521Z',light,null);
 p('M168 475 Q211 457 263 454 L240 468 L177 486Z','#b6cbd0',null);
 g.restore();p(body,null);
 // Pectoral fin overlaps the belly, with a rounded shoulder and a tapered tip.
 p('M329 392 C307 425 299 465 306 485 Q310 498 324 494 C359 479 392 445 405 410 Q414 389 404 379 Q370 365 329 392Z',blue,null);
 p('M329 392 C307 425 299 465 306 485 Q310 498 324 494 C359 479 392 445 405 410 Q414 389 404 379',null,ink,7);
 p('M320 466 Q336 447 343 427',null,'#66889d',4);
 // Eye patch strap follows the head.
 p('M344 232 Q439 216 538 204 Q571 201 600 214',null,ink,11);
 p('M438 219 Q475 208 516 212 L522 239 C517 267 495 282 468 277 C445 273 433 254 429 236 Q426 226 438 219Z',navy);
 // Visible eye: a single off-centre pupil and the half-lidded pirate expression.
 p('M548 213 C559 189 583 183 606 196 C627 208 635 237 625 260 C615 284 585 290 565 276 C546 263 539 238 548 213Z',cream,ink,6);
 g.save();g.clip(new Path2D('M548 213 C559 189 583 183 606 196 C627 208 635 237 625 260 C615 284 585 290 565 276 C546 263 539 238 548 213Z'));
 ell(609,239,19,25,ink);
 g.restore();
 p('M545 218 Q565 189 584 193 Q613 194 629 224 Q593 222 545 218Z',blue,ink,6);
 p('M555 218 Q588 225 627 222',null,ink,4);
 // Two gill slits and two small nostrils.
 p('M366 281 Q355 304 369 325 M388 275 Q377 298 389 321',null,ink,6);
 ell(707,282,5,7,ink);ell(736,280,4,6,ink);
 // Crooked grin; a readable small group of triangular teeth, not a huge smile.
 const jaw='M500 333 C521 348 551 366 587 371 Q613 373 642 355 C628 384 608 400 582 400 C544 399 510 370 500 333Z';
 p(jaw,'#73353a');
 g.save();g.clip(new Path2D(jaw));
 p('M516 350 Q554 365 577 370 Q600 376 622 368 L633 399 L514 405Z','#d66455',null);
 p('M507 340 L535 357 L518 367Z M539 359 L566 369 L546 384Z M570 370 L598 371 L582 388Z M601 371 L625 362 L612 383Z',cream,ink,3.5);
 g.restore();p(jaw,null,ink,5.5);
 p('M492 339 Q501 322 516 331',null,ink,6);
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
 return c;
}
