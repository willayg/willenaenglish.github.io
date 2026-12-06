export function drawKingFrame(g,size=1024,mode='base',i=0,n=1){
 const t=2*Math.PI*i/n,w=mode==='base'?0:Math.sin(t),talk=mode==='talk',cheer=mode==='cheer',sad=mode==='sad',angry=mode==='angry',shock=mode==='surprised';
 const ink='#222a26',green='#a2b961',shadow='#7b994e',shell='#4b773e',dark='#3d5830',cream='#fff6e6',gold='#ffc655',cape='#8a1b46',fold='#631433',belly='#b6bc6a';
 g.save();g.scale(size/1254,size/1254);g.translate(625,625);g.translate(0,cheer?-12*Math.abs(w):w*4);g.rotate(mode==='swim'?.018*w:0);g.translate(-625,-625);g.lineJoin='round';g.lineCap='round';
 function p(d,f=null,s=ink,width=11){const q=new Path2D(d);if(f){g.fillStyle=f;g.fill(q);}if(s){g.strokeStyle=s;g.lineWidth=width;g.stroke(q);}return q;}
 function e(x,y,rx,ry,f,s=null,width=10){g.beginPath();g.ellipse(x,y,rx,Math.max(.2,ry),0,0,Math.PI*2);if(f){g.fillStyle=f;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=width;g.stroke();}}
 function pivot(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();}
 // Low, broad body and rear feet. The cloak lies across the shell, not beside it.
 p('M452 806 C510 808 550 849 542 900 L494 973 Q484 998 432 999 L340 994 Q306 990 311 967 L355 862 Q382 819 452 806Z',shadow);
 p('M834 820 C893 798 963 834 987 888 L1032 966 Q1047 991 1015 997 H898 Q859 997 847 972 L810 895Z',shadow);
 p('M345 991 Q345 965 365 944 M396 996 Q399 964 420 941 M941 995 Q936 969 915 950 M986 994 Q981 966 964 953',null,dark,8);
 const dome='M611 409 C666 347 755 325 824 340 C947 355 1034 438 1068 548 C1099 645 1080 733 1039 799 C1001 854 935 882 847 870 C725 855 636 785 606 684 C576 587 574 473 611 409Z';
 const dp=p(dome,shell);g.save();g.clip(dp);p('M678 349 L781 402 L737 505 L602 485 M781 402 L900 431 L949 388 M900 431 L939 523 L1012 551 L1062 523 M737 505 L826 574 L939 523 M826 574 L826 694 M1012 551 L1035 650 L1088 688 M939 523 L903 633 L1035 650',null,'#294729',9);g.restore();p(dome,null);
 p('M429 711 C533 662 664 672 771 698 C875 724 947 789 931 859 C907 940 791 969 664 959 C542 949 459 899 419 818 Q396 764 429 711Z',belly);
 p('M445 816 Q620 885 902 809 M491 888 Q662 954 869 877',null,'#7c8245',7);
 // The royal cloak follows a high collar and wraps around the belly and shell.
 const robe='M416 581 C465 519 570 465 662 416 C710 390 743 425 769 473 C785 498 796 512 800 525 C871 525 936 582 980 652 C1036 740 1085 790 1159 828 C1193 847 1201 887 1179 925 C1156 971 1103 987 1055 969 C994 946 945 892 901 848 C842 784 804 760 748 761 C650 764 595 756 530 734 C478 805 419 852 347 868 C284 883 247 848 242 798 C239 743 277 685 334 661 Q345 616 416 581Z';
 const rp=p(robe,cape);g.save();g.clip(rp);
 p('M698 436 C769 507 756 569 735 620 Q805 575 794 513Z',fold,null);
 p('M500 708 C616 751 734 730 816 627 C740 686 660 696 551 690Z',fold,null);
 p('M917 682 Q1001 784 1081 842 Q983 807 917 682Z',fold,null);
 p('M258 818 C295 867 350 861 410 818 Q470 776 523 713 C603 752 663 752 742 746 C826 741 876 793 930 854 C994 925 1062 973 1114 949 Q1183 920 1179 850',null,gold,33);
 g.restore();p(robe,null);
 // Main front flipper overlaps the underside and is broad at the shoulder.
 pivot(703,789,mode==='swim'?.09*w:.008*w,()=>{p('M653 767 C681 750 731 748 760 770 C810 811 828 884 834 967 Q837 1001 809 1006 L679 1006 Q641 1005 632 973 C619 919 606 860 618 816 Q629 783 653 767Z',green);
 e(719,853,25,27,shadow);e(705,901,13,14,shadow);e(763,902,21,22,shadow);p('M717 1004 Q714 969 693 950 M781 1005 Q779 969 758 949',null,dark,9);});
 // The sceptre is one piece; sleeve and hand meet with a wide overlap.
 pivot(348,706,cheer?.04*w:talk?.018*w:0,()=>{
 const staff='M180 469 Q191 621 216 986 Q218 1002 231 1000 L246 998 Q256 996 255 983 L220 461Z';p(staff,'#a95f2a');
 const top='M199 555 C187 524 150 522 137 486 C127 459 140 433 166 410 C115 434 70 406 65 366 C54 292 108 263 171 267 C234 264 280 310 280 370 C280 429 239 461 211 492 Q197 517 220 543Z';p(top,gold);g.save();g.clip(new Path2D(top));p('M77 343 Q105 287 165 285 Q226 285 252 327',null,'#ffe18d',13);g.restore();p(top,null);
 p('M170 369 C197 363 198 398 176 408 C146 422 120 395 131 365 C146 325 198 320 223 351 C258 398 207 442 174 466 Q155 487 179 507',null,'#79471f',10);
 // Sleeve originates inside the cloak, and the hand wraps the shaft.
 p('M420 653 C384 650 340 670 307 694 L265 730 Q249 771 284 802 C328 809 379 763 420 727 Q447 688 420 653Z',cape);
 p('M310 696 Q344 720 349 771',null,fold,8);
 p('M255 683 C273 668 301 690 306 722 C311 755 298 789 277 805 Q248 818 232 796 L220 733Z',green);
 p('M200 642 C172 625 144 638 134 669 C122 701 130 748 148 773 C165 793 199 790 221 772 C240 757 244 737 229 721 C252 701 253 667 232 646 Q218 630 200 642Z',green);
 p('M203 642 C182 654 181 683 194 697 Q215 712 231 689 M153 696 Q177 687 199 696 M157 735 Q178 742 204 729',null,dark,8);
 });
 // Neck, collar and head. The silhouette includes the broad turtle beak.
 p('M403 531 C453 485 582 433 656 451 C704 466 717 520 681 569 C636 634 582 667 522 678 C469 660 413 617 403 531Z',shadow);
 p('M365 606 C391 636 444 670 505 689 C592 680 665 637 708 569 Q739 517 702 464',null,ink,44);
 p('M365 606 C391 636 444 670 505 689 C592 680 665 637 708 569 Q739 517 702 464',null,gold,27);
 // Head is broad and asymmetric, with a real cheek and pronounced snout.
 const head='M315 396 C321 318 368 260 447 245 C529 223 609 247 653 302 C691 349 707 423 685 492 C663 563 602 613 537 623 C474 633 411 607 372 566 Q349 544 337 533 C308 544 277 521 273 489 C267 447 289 414 315 396Z';
 const hp=p(head,green);g.save();g.clip(hp);p('M296 491 C369 563 475 587 570 553 Q645 525 690 473 L720 640 H280Z',shadow,null);g.restore();p(head,null);
 // Eyes tucked into the skull behind the beak, with understated expressions.
 const blink=mode==='blink'?Math.sin(Math.PI*i/Math.max(1,n-1))**2:mode==='idle'&&i>=n-8&&i<=n-2?Math.sin(Math.PI*(i-n+8)/6)**2:0;
 for(const [x,y,rx,ry] of [[375,373,40,52],[511,414,58,64]]){
  e(x,y,rx,ry,cream,ink,10);g.save();g.beginPath();g.ellipse(x,y,rx-3,ry-3,0,0,2*Math.PI);g.clip();e(x-rx*.48,y+(sad?12:0),rx*(shock?.38:.55),ry*(shock?.43:.65),ink);
  const lid=Math.max(blink,angry?.4:0);if(lid>.01){const yy=y-ry+2*ry*lid;p('M'+(x-rx-7)+' '+(y-ry-7)+' H'+(x+rx+7)+' V'+yy+' Q'+x+' '+(yy+10)+' '+(x-rx-7)+' '+yy+'Z',green,null);p('M'+(x-rx)+' '+yy+' Q'+x+' '+(yy+10)+' '+(x+rx)+' '+yy,null,ink,8);}
  g.restore();e(x,y,rx,ry,null,ink,10);
 }
 // Generous, recognisable white eyebrows, not separate eye-sized plates.
 p('M304 314 C306 296 330 281 354 278 Q335 266 349 253 C364 241 392 242 412 254 C430 265 441 289 438 308 Q437 320 426 321 C389 309 356 325 323 342 Q306 350 302 337 Q297 326 320 314Z',cream,ink,9);
 p('M482 311 C493 279 526 270 553 275 C584 281 599 294 598 304 Q627 314 644 342 Q655 358 644 364 L630 354 Q645 379 632 395 Q626 406 611 392 C580 354 548 338 506 334 Q479 331 482 311Z',cream,ink,9);
 // Foreground muzzle masks the lower far eye naturally.
 const muzzle='M314 412 C355 402 401 413 433 439 C453 457 462 483 450 507 C432 527 396 524 372 520 Q339 522 321 541 Q297 552 282 527 C257 489 277 436 314 412Z';p(muzzle,green,ink,10);
 // No contour across the upper cheek where the muzzle merges into the face.
 p('M414 428 Q437 436 456 457 Q475 487 449 514 L397 518 Q424 478 414 428Z',green,null);
 e(321,463,7,10,dark);e(370,466,9,7,dark);p('M563 484 Q600 485 617 511 M553 505 Q582 511 598 531 M550 541 Q573 559 564 584',null,shadow,7);
 const a=talk?Math.abs(Math.sin(t*2)):0;
 if(shock){e(410,553,28,35,'#3b2929',ink,9);e(411,570,15,8,'#e88378');}
 else if(cheer||a>.12){const d=cheer?46:12+a*33;const m='M365 531 Q407 545 466 520 Q446 '+(548+d)+' 411 '+(550+d)+' Q383 '+(548+d)+' 365 531Z';p(m,'#3b2929');g.save();g.clip(new Path2D(m));e(419,552+d*.7,27,13,'#e88378');g.restore();}
 else if(sad||angry)p('M373 564 Q412 '+(sad?532:545)+' 461 563',null,ink,9);
 else {p('M365 531 Q409 552 464 519 Q450 567 415 580 Q384 586 365 531Z','#3b2929');g.save();g.clip(new Path2D('M365 531 Q409 552 464 519 Q450 567 415 580 Q384 586 365 531Z'));e(420,571,26,13,'#e88378');g.restore();}
 e(653,421,13,14,shadow);e(630,458,20,20,shadow);e(655,487,10,12,shadow);
 // Central gold clasp joins the collar to the cloak edge.
 e(520,715,63,65,gold,ink,11);p('M477 715 Q479 676 513 672 Q543 668 557 686',null,'#ffe297',9);
 g.restore();
}
export function createKingPose(){const c=document.createElement('canvas');c.width=c.height=1024;drawKingFrame(c.getContext('2d'));return c;}
