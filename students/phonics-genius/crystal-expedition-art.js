// Hand-drawn vector environment and props. All geometry is in a 1000×700
// logical viewport; hit targets and the Bunny Fox sprite stay screen-sized.
const TAU=2*Math.PI;
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const stroke=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
export function crystal(g,x,y,s=1,col='#7bcde6',lit=false){
 g.save();g.translate(x,y);g.scale(s,s);if(lit)glow(g,0,-28,105,col+'60');
 oval(g,0,2,53,9,'#06142388');
 path(g,'M-44 0L-38 -24 -24 -34 -15 -10 -11 0Z','#263e56');
 path(g,'M-38 -24L-24 -34 -25 0 -44 0Z',col+'9a');
 path(g,'M-28 0L-29 -49 0 -80 28 -48 25 0Z','#385475');
 path(g,'M-29 -49L0 -80 -6 0 -28 0Z',col);
 path(g,'M0 -80L28 -48 25 0 -6 0Z',col+'ae');
 path(g,'M0 -80L6 -50 -6 0 -29 -49Z','#dff8f7a8');
 path(g,'M25 0L28 -22 41 -38 54 -20 49 0Z',col+'c5');
 stroke(g,'M-25 -46L0 -75M-34 -22L-25 -30M30 -20L41 -34','#f0ffff90',1.6);
 g.restore()
}
function ledge(g,x,y,w=155,light=false){
 g.save();g.translate(x,y);const d='M'+(-w/2)+' 0Q'+(-w*.3)+' -13 0 -8Q'+(w*.32)+' -17 '+(w/2)+' 0L'+(w*.32)+' 36 '+(w*.10)+' 53 '+(-w*.18)+' 46 '+(-w*.39)+' 28Z';
 path(g,d,light?'#46757f':'#34475d');path(g,'M'+(-w/2)+' 0Q'+(-w*.3)+' -13 0 -8Q'+(w*.32)+' -17 '+(w/2)+' 0L'+(w*.25)+' 9 '+(-w*.27)+' 12Z',light?'#8cbdb6':'#58717d');
 stroke(g,'M'+(-w*.34)+' 20l28 6 20 -5m15 22l28 -9','#a7ccd02c',2);g.restore()
}
function tree(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);path(g,'M-8 0Q-5 -18 -8 -40L-3 -53 5 -52Q5 -20 11 0Z','#594956');
 path(g,'M-43 -42Q-57 -64 -39 -82Q-23 -110 2 -99Q26 -124 47 -86Q65 -71 42 -48Q25 -29 -2 -43Q-27 -26 -43 -42Z','#467b79');
 path(g,'M-43 -62Q-24 -104 2 -99Q25 -114 41 -86Q18 -82 -3 -64T-43 -62Z','#77aa93');g.restore()
}
// Vertical world: the open sky and the actual mouth of the cavern are
// continuous with the layers of rock revealed by each downward jump.
export function drawDescent(g,camera,t,rows){
 g.save();g.translate(0,-camera);const depth=rows*180+850;
 let q=g.createLinearGradient(0,10,0,650);q.addColorStop(0,'#a4ddd0');q.addColorStop(.45,'#c2d9a9');q.addColorStop(1,'#34495b');g.fillStyle=q;g.fillRect(0,0,1000,710);
 path(g,'M0 250Q90 133 220 171Q290 88 381 198Q445 131 566 209Q690 81 805 172Q926 104 1000 170V490H0Z','#7ba5a6');
 path(g,'M0 313Q145 233 275 276Q423 202 537 274Q676 215 822 263Q929 248 1000 275V550H0Z','#4d8483');
 path(g,'M0 398Q150 359 308 385Q379 353 420 364L580 390Q743 340 1000 382V700H0Z','#6ea98c');
 for(const [x,y,s] of [[42,391,.86],[116,380,.67],[795,370,1.12],[935,378,.8],[866,374,.61]])tree(g,x,y,s);
 // A fissure opens under the landscape: visible sky above and daylight spilling in.
 const ground='M0 400Q120 373 261 397Q349 405 410 383Q450 373 476 420Q502 445 518 420Q548 370 614 389Q766 363 1000 393V'+depth+'H0Z';
 path(g,ground,'#293747');
 const chamber='M476 402Q442 461 356 492Q235 547 130 670Q71 785 119 918Q153 1003 66 1130Q44 1250 120 1440Q210 1610 94 '+depth+'H924Q818 1580 943 1430Q996 1260 879 1116Q817 1031 925 885Q971 770 853 643Q744 510 624 453Q560 420 518 402Z';
 let dark=g.createLinearGradient(0,398,0,depth);dark.addColorStop(0,'#577884');dark.addColorStop(.23,'#253b52');dark.addColorStop(.55,'#17253e');dark.addColorStop(1,'#091c33');path(g,chamber,dark);
 path(g,'M0 405Q159 381 269 405T406 391L476 402Q442 461 356 492Q204 555 130 670Q71 785 119 918Q153 1003 66 1130Q44 1250 120 1440L200 '+depth+'H0Z','#354c56');
 path(g,'M1000 395Q795 371 614 389L518 402Q560 420 624 453Q759 514 853 643Q971 770 925 885Q817 1031 879 1116Q996 1260 943 1430L820 '+depth+'H1000Z','#354b58');
 for(let y=440,j=0;y<depth;y+=155,j++){
  if(y<camera-200||y>camera+900)continue;
  const left=55+36*Math.sin(j*1.7),right=945-45*Math.cos(j*1.4);
  stroke(g,'M0 '+(y-30)+'Q'+(left+45)+' '+(y-7)+' '+(left+85)+' '+(y+28),'#789caa3b',5);
  stroke(g,'M1000 '+(y-20)+'Q'+(right-33)+' '+(y+13)+' '+(right-83)+' '+(y+38),'#789caa30',4);
  if(j%2===0){ledge(g,left+75,y+100,143);crystal(g,left+75,y+94,.60,j%4?'#b9a3fa':'#86dbdb',true)}
  if(j%3!==1){ledge(g,right-78,y+85,125);crystal(g,right-78,y+79,.52,'#9bafec',true)}
  for(let k=0;k<4;k++){const x=145+((j*191+k*163)%700),yy=y+18+Math.sin(t/1300+k)*6;oval(g,x,yy,1.5,1.5,'#d1fff54f')}
 }
 for(let j=-1;j<rows;j++){const rowY=395+(j+1)*180;if(rowY<camera-80||rowY>camera+800)continue;if(j<0){ledge(g,480,rowY,195,true);continue}
  for(const x of [245,500,755]){ledge(g,x,rowY,128,false)}
 }
 g.restore()
}
export function drawDescentChoice(g,x,y,label,scale,col,lit=false,alpha=1){
 g.save();g.globalAlpha=alpha;crystal(g,x,y,scale,col,lit);g.font='600 '+Math.round(28*scale)+'px Poppins,sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#142b43';g.fillText(label,x,y-29*scale);g.restore()
}
export function paintCauseway(g,progress){
 // Ruined bridges stand on stone piers rather than hovering.
 for(let i=0;i<5;i++){const x=100+i*205,y=480-(i%2)*34;path(g,'M'+(x-70)+' '+y+'L'+(x-42)+' '+(y-15)+' '+(x+51)+' '+(y-10)+' '+(x+70)+' '+y+'L'+(x+34)+' 632 '+(x-26)+' 655Z','#2e4354');ledge(g,x,y,145,i<=progress);if(i<=progress)crystal(g,x-43,y-5,.38,'#8ee2e4',true)}
}
export function paintRapids(g,t,offset){
 // Long turbulent streaks, circular eddies and bright foam travel in world
 // space under the raft. The falls do not cover the navigable foreground.
 g.save();
 for(let j=0;j<44;j++){const speed=95+(j%4)*50,x=((j*157-t*.001*speed-offset*130)%1170+1170)%1170-85,y=306+(j*67)%345,len=15+(j%5)*14;stroke(g,'M'+(x-len)+' '+y+'Q'+x+' '+(y+Math.sin(j)*5)+' '+(x+len)+' '+(y+2),j%6===0?'#dffdf68b':'#8fd9e154',1+(j%3)*.6)}
 for(const [x,y,s] of [[895,282,1],[940,290,.7]]){glow(g,x,y,110*s,'#93dcf12f');for(let j=0;j<5;j++){const u=(t*.001*(.9+j*.2))%1;oval(g,x+Math.sin(j*4)*34*s,y+u*95*s,(15+u*34)*s,2+s,'#d3fff3'+Math.round((1-u)*95).toString(16).padStart(2,'0'))}}
 g.restore()
}
export function drawGate(g,unlocked,t,complete=false){
 g.save();
 // Actual arch and opening. The walls carry the six inlaid glyphs.
 path(g,'M220 512L220 288Q220 91 500 78Q780 91 780 288V512H669V290Q669 171 500 169Q331 171 331 290V512Z','#52606d');
 path(g,'M220 512L220 288Q220 91 500 78Q780 91 780 288V512H747V286Q747 117 500 105Q253 117 253 286V512Z','#6e8791');
 path(g,'M331 512V290Q331 171 500 169Q669 171 669 290V512Z',complete?'#e1bd7b':'#101d30');
 glow(g,500,330,complete?260:112,complete?'#fff0ba95':'#e7ab5c18');
 if(!complete){path(g,'M349 512V295Q352 187 500 184Q649 187 651 295V512Z','#273548');stroke(g,'M500 186V512','#69949b70',3);for(let j=0;j<6;j++)stroke(g,'M'+(358+j*47)+' 308V506','#8299a52b',3)}
 for(let i=0;i<6;i++){const a=Math.PI+(i+1)*Math.PI/7,x=500+236*Math.cos(a),y=305+205*Math.sin(a);g.save();g.translate(x,y);g.rotate(a+Math.PI/2);path(g,'M-19 0L0 -29 19 0 0 28Z',i<unlocked?'#ffe5a0':'#344757');stroke(g,'M-19 0L0 -29 19 0 0 28Z',i<unlocked?'#fff6ce':'#849cac',2);if(i<unlocked)glow(g,0,0,57,'#ffe5a065');g.restore()}
 ledge(g,500,524,545,true);
 for(const [x,s] of [[165,.8],[835,.88]])crystal(g,x,510,s,'#bf9ded',true);
 g.restore()
}
const svg=(inside)=>'<svg viewBox="0 0 128 128" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+inside+'</svg>';
// Purpose-drawn transparent pictograms, not emoji or word hints.
export const PICTURES={
 cape:svg('<path d="M42 16Q62 35 86 16L109 106Q64 87 19 106Z" fill="#a43b76" stroke="#e5c5d5" stroke-width="3"/><path d="M45 22L29 97Q54 86 64 95V31Z" fill="#e26790"/><path d="M82 22L99 98 64 95V31Z" fill="#7a3b85"/><path d="M43 18Q64 37 87 18" fill="none" stroke="#f9c578" stroke-width="5"/><circle cx="64" cy="32" r="5" fill="#fbe19c"/>'),
 cake:svg('<ellipse cx="64" cy="100" rx="50" ry="11" fill="#d6e7e3"/><path d="M22 65H106V98Q64 113 22 98Z" fill="#c4855b" stroke="#7e5372" stroke-width="2"/><path d="M22 75Q45 90 63 78Q82 92 106 76V84Q78 99 63 88Q42 101 22 85Z" fill="#f6ddbd"/><ellipse cx="64" cy="65" rx="42" ry="14" fill="#f5b0c5"/><path d="M60 37H67V65H60Z" fill="#7dbedc"/><path d="M63 35Q53 28 64 17Q74 29 63 35" fill="#ffd47e"/><circle cx="42" cy="64" r="5" fill="#bc4d75"/><circle cx="87" cy="65" r="5" fill="#bc4d75"/>'),
 tape:svg('<ellipse cx="57" cy="68" rx="41" ry="35" fill="#b38571" stroke="#e9c78b" stroke-width="4"/><ellipse cx="57" cy="61" rx="41" ry="34" fill="#efcd91"/><ellipse cx="57" cy="61" rx="20" ry="17" fill="#6d6075" stroke="#fff0bd" stroke-width="5"/><path d="M91 70Q110 76 111 100L91 113Q93 94 78 81Z" fill="#efcd91" stroke="#b18b75" stroke-width="2"/>'),
 cane:svg('<path d="M45 109V43Q45 22 63 22Q83 22 83 43" fill="none" stroke="#895a43" stroke-width="15" stroke-linecap="round"/><path d="M42 106V44Q42 22 63 20Q79 20 81 42" fill="none" stroke="#deb280" stroke-width="5" stroke-linecap="round"/><path d="M39 105H51" stroke="#594a55" stroke-width="8" stroke-linecap="round"/>'),
 gate:svg('<path d="M18 103V27H27V103M101 103V27H110V103" stroke="#8f789a" stroke-width="7" fill="none"/><path d="M27 99V47Q63 13 101 47V99Z" fill="#6d8a91" stroke="#d2b1a2" stroke-width="4"/><path d="M44 38V99M62 31V99M80 37V99M28 70H100" stroke="#b7d1c9" stroke-width="5"/><circle cx="56" cy="76" r="3.5" fill="#f7d082"/><circle cx="69" cy="76" r="3.5" fill="#f7d082"/>'),
 lake:svg('<path d="M9 70Q27 42 48 64Q69 27 89 51Q113 61 119 78V105H9Z" fill="#6d938a"/><path d="M13 75Q37 61 57 76Q80 53 111 77Q129 91 104 108Q64 119 23 106Q0 98 13 75Z" fill="#6cbdcf" stroke="#acdcd5" stroke-width="3"/><path d="M27 87Q49 83 58 88M65 100Q84 94 103 98M50 74L7 73" stroke="#e2f1df" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M21 78L16 53 25 73 35 51 29 78M94 81L97 57 102 77" fill="#73976e"/>')
};
