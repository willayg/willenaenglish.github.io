const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const orchard=`<path d="M-40 0Q4-46-23-115L-66-158Q-20-141-5-102Q26-198 78-191Q26-164 18-93L63-118Q6-65 34 0" fill="#46394e"/><path d="M-9-9Q8-92-11-114M8-119Q25-168 53-179" stroke="#ac7961" stroke-width="6" fill="none"/>${repeat(9,i=>`<g transform="translate(${(i*43%157)-78} ${-127-i*37%80}) rotate(${i*21-80})"><path d="M0 0Q-53-38 0-62Q34-37 0 0" fill="${['#176564','#28957c','#88bd65'][i%3]}"/><path d="M0 0L-2-51" stroke="#d4e581" stroke-width="2"/></g>`)}${repeat(5,i=>`<g transform="translate(${i*34-65} ${-133-i*41%57})"><path d="M0-21Q8-2 0 6" stroke="#244052" stroke-width="4" fill="none"/><path fill="#bd325e" d="M0 0Q-31 4-14 27L0 46 16 21Q24 4 0 0"/><path fill="#ff9842" d="M0 0Q-18 9 0 40Q20 11 0 0"/><circle cy="12" r="5" fill="#fff293"/><path d="M0 40q-9 18 4 21" stroke="#ffbf60" stroke-width="2" fill="none"/></g>`)}`;
export const mill=`<path fill="#573c4b" d="M-65 0Q-19-61-34-137L0-222 31-147Q16-59 74 0Z"/><path fill="#c2764d" d="M-45 0Q-12-65-25-135L0-211 4-82 32 0Z"/><path fill="#185865" d="M-56-128Q-14-142 0-225Q9-150 61-136L17-120Z"/><path d="M-50-129L0-118 58-136M-41-42Q0-18 45-44" stroke="#ffcf78" stroke-width="5" fill="none"/>${repeat(3,i=>`<path transform="translate(${i*19-19} -52)" d="M-4 0v-16l4-7 4 7V0" fill="#ffe899"/>`)}<g transform="translate(0 -119)"><g>${repeat(5,i=>`<g transform="rotate(${72*i})"><path fill="#fff0bb" stroke="#6f4236" stroke-width="3" d="M0 0Q-20-36 5-107Q12-72 39-48Q6-33 0 0"/><path d="M0-78L23-51M-4-56L11-42" stroke="#c58258" stroke-width="3"/></g>`)}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="34s" repeatCount="indefinite"/></g><circle r="14" fill="#794839"/><circle r="7" fill="#ffc967"/></g>`;
export function canyon(far,hill,wood,deep,v){
 if(v==='u')return `<svg id="canyon" viewBox="0 0 1600 800" preserveAspectRatio="none"><defs><linearGradient id="void" x2="0" y2="1"><stop stop-color="#5542ac"/><stop offset="1" stop-color="#100b35"/></linearGradient></defs><path fill="url(#void)" d="M0 430H1600V800H0Z"/>${repeat(7,i=>{const x=90+i*240,y=390+i*37%100;return '<g transform="translate('+x+' '+y+')"><path fill="#39256e" d="M-100 0Q0-65 100 0L48 80 0 145-48 80Z"/><ellipse rx="100" ry="24" fill="#9367cf"/><ellipse rx="65" ry="13" fill="#342363"/><path stroke="#82fff5" fill="none" stroke-width="3" d="M-85 5Q0 50 85 5M-48 80L0 145 48 80"/></g>'})}<path fill="#211744" d="M0 480Q300 380 530 510L420 630 610 800H0ZM1600 460Q1280 370 1070 510L1190 640 990 800H1600Z"/><path fill="#6b3da1" d="M0 480Q300 380 530 510L480 540Q270 440 0 520ZM1600 460Q1280 370 1070 510L1120 540Q1320 430 1600 510Z"/>${repeat(5,i=>'<path fill="none" stroke="'+(i%2?'#fa92d8':'#82fff5')+'" stroke-width="'+(2+i*2)+'" opacity="'+(.3+i*.12)+'" d="M800 470C'+(480+i*70)+' 550 '+(1150-i*50)+' 610 '+(650+i*70)+' 800"/>')}${repeat(18,i=>'<path fill="#a48be4" opacity=".65" d="M'+(610+i*97%390)+' '+(510+i*43%270)+'l12 -22 15 15-9 19Z"/>')}</svg>`;

 if(v==='i'){
 const glacier=(x,y,w,h,flip)=>`<g transform="translate(${x} ${y}) scale(${flip*w/300} ${h/300})"><path fill="#77c9e5" d="M-180 300L-145 42 -102 18 -68 35 -20-8 30 12 65-24 110 32 85 118 130 300Z"/><path fill="#e4fcff" d="M-145 42L-102 18 -68 35 -20-8 30 12 65-24 110 32 55 48 32 32 3 64 -24 37 -55 78 -82 54 -111 88Z"/><path fill="#3685b9" d="M110 32L85 118 130 300H35L60 166 40 99 55 48Z"/><path fill="#b8efff" d="M-102 18L-82 54 -98 216 -70 300H-115L-120 144ZM-20-8L3 64 -13 170 14 300H-27L-42 180Z"/><path fill="#dffaff" d="M-55 78l13 64 12-76M32 32l8 90 15-74M-111 88l8 55 12-70"/><path fill="none" stroke="#387fae" stroke-width="3" opacity=".65" d="M-68 35l-8 76 24 39-17 80M30 12L12 100l18 38-12 65"/></g>`;
 return `<svg id="canyon" viewBox="0 0 1600 800" preserveAspectRatio="none"><path fill="#c4e8f5" d="M0 470L490 510 800 460 1110 505 1600 440V800H0Z"/><g opacity=".45">${repeat(8,i=>glacier(i*230,365+i*37%65,250,200,i%2?1:-1))}</g><path fill="#e5f9ff" d="M0 520L650 500 850 520 1600 480V800H0Z"/><defs><linearGradient id="iceWater" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9cdce6"/><stop offset=".5" stop-color="#287f9e"/><stop offset="1" stop-color="#124968"/></linearGradient><clipPath id="iceChannel"><path d="M782 500Q921 531 848 562T817 623Q890 674 1110 800H390Q665 724 735 664T733 596Q688 555 782 500Z"/></clipPath></defs><path fill="#a8e0ef" d="M770 493Q953 531 876 570T853 626Q930 690 1170 800H325Q620 711 703 651T698 593Q650 552 770 493Z"/><path fill="url(#iceWater)" d="M782 500Q921 531 848 562T817 623Q890 674 1110 800H390Q665 724 735 664T733 596Q688 555 782 500Z"/><g clip-path="url(#iceChannel)">${repeat(32,i=>{const y=520+i*9,x=800+Math.sin(i*1.9)*(35+i*7),w=12+i*3;return `<g transform="translate(${x} ${y}) rotate(${i*37%50-25})"><path fill="#a5ddea" d="M${-w} 0L${-w*.4} ${-w*.23} ${w*.7} ${-w*.19} ${w} 3 ${w*.3} ${w*.25} ${-w*.7} ${w*.16}Z"/><path fill="#e5fcff" d="M${-w} 0L${-w*.4} ${-w*.23} ${w*.7} ${-w*.19} ${w} 3 ${w*.3} ${w*.1}Z"/></g>`})}<path d="M790 515Q890 543 806 582T810 650Q860 710 1020 790" fill="none" stroke="#b8faff" stroke-width="3" opacity=".45"/></g>${glacier(250,330,420,440,1)}${glacier(1360,350,460,430,-1)}${glacier(0,500,350,340,1)}${glacier(1600,510,350,340,-1)}</svg>`;
 }
 // Successive shelves open towards a floodplain, leaving a clear horizon.
 const ledge=(x,y,w,h,c)=>`<g transform="translate(${x} ${y}) scale(${w/300} ${h/300})">
 <path fill="${c}" d="M-180 300L-104 153 -89 130 -74 36 -52 27 -48 0H64L70 45 92 62 106 160 190 300Z"/>
 <path fill="#fff3ba" opacity=".32" d="M-48 0H64L31 12 -13 15 -40 92 -92 146 -74 36 -52 27Z"/>
 <path fill="#251842" opacity=".32" d="M64 0L70 45 92 62 106 160 190 300H54L24 142 48 117 38 61Z"/>
 ${repeat(5,j=>`<path stroke="#ffddb7" opacity=".22" stroke-width="${2+j%3}" d="M-74 ${55+j*16}l119 -7"/>`)}</g>`;
 return `<svg id="canyon" viewBox="0 0 1600 800" preserveAspectRatio="none">
 <defs><linearGradient id="floor" x2="0" y2="1"><stop stop-color="${far}"/><stop offset=".6" stop-color="${hill}"/><stop offset="1" stop-color="${wood}"/></linearGradient></defs>
 <g opacity=".6">${repeat(9,i=>ledge(i*207,350+i*79%85,265,215,far))}</g>
 <path fill="url(#floor)" d="M0 450L520 515 845 493 1130 511 1600 427V800H0Z"/>
 ${ledge(280,323,400,308,hill)}${ledge(1240,370,440,265,hill)}
 <path fill="#fff2b1" opacity=".22" d="M256 590L924 532 512 606 1200 585 427 663 759 695 0 758Z"/>
 <path fill="#251535" opacity=".23" d="M1600 512L931 575 1370 605 947 626 1291 675 800 774 1600 800Z"/>
 <path fill="#ffdfab" d="M860 502Q1068 536 804 568C443 613 1340 623 519 800H976C1322 603 572 617 850 573Q1072 534 860 502"/>
 <path fill="#66bcbe" d="M860 502Q1068 536 811 569C475 613 1334 623 569 800H925C1320 609 540 618 838 572Q1072 534 860 502"/>
 <path d="M794 575C512 619 1246 628 817 745" fill="none" stroke="#beffef" stroke-width="5"/>
 ${ledge(10,395,540,457,wood)}${ledge(1500,442,512,395,wood)}
 ${ledge(22,552,295,322,deep)}${ledge(1580,582,332,285,deep)}</svg>`;
}
export function relics(v){
 const lamp='<path stroke="#493252" stroke-width="2" d="M0 0v26"/><path fill="#ffdc78" stroke="#a14b52" stroke-width="2" d="M0 20l7 10-7 12-7-12Z"/><circle cy="30" r="3" fill="white"/>';
 const spire='<path d="M-9 0v-38L0-68l9 30V0Z" fill="#21375d"/><path d="M0-57L3-14H-3Z" fill="#ffebad"/>';
 const arch='<path d="M-33 0V-37Q0-108 33-37V0H14V-34Q0-64-14-34V0Z" fill="#523958"/><path d="M-27-3V-37Q0-92 27-37V-3" fill="none" stroke="#ffdb8c" stroke-width="3"/>';
 const motifs={
  a:'<path fill="#ece395" d="M-8 0l8-20L8 0Z"/>'+repeat(4,i=>'<g transform="translate('+(26+i*15)+' -6) scale(.17)">'+orchard+'</g>'),
  e:repeat(5,i=>'<g transform="translate('+(i<3?-64+i*19:44+(i-3)*20)+' -98) scale(.72)">'+lamp+'</g>')+'<path d="M-34-16Q-72 5-87-40T-125-50M26-6Q69-9 84-48" stroke="#533762" stroke-width="5" fill="none"/><circle cx="-89" cy="-43" r="7" fill="#fffca5"/><circle cx="84" cy="-48" r="6" fill="#ffe09a"/>',
  i:'<g transform="translate(-12 -5)">'+arch+'</g>'+repeat(5,i=>'<path transform="translate('+(i*30-70)+' '+(-144-i*31%89)+')" d="M0-14L3-3 14 0 3 3 0 14-3 3-14 0-3-3Z" fill="white"/>'),
  o:'<g transform="translate(-26 -157) scale(.85)">'+spire+'</g><g transform="translate(12 -160) scale(1.35)">'+spire+'</g><path d="M-58-95Q0-35 60-101" fill="none" stroke="#773f43" stroke-width="3"/>'+repeat(5,i=>'<g transform="translate('+(i*19-38)+' '+(-68-6*(i-2)**2)+') scale(.5)">'+lamp+'</g>'),
  u:'<g stroke="#8cffee" fill="none" stroke-width="2"><ellipse cy="-130" rx="116" ry="21" transform="rotate(-14 0 -130)"/><path d="M-31-24V60M-20-19V22M31-23V42"/></g>'+repeat(5,i=>'<circle cx="'+(i*28-62)+'" cy="'+(-80-i*9%23)+'" r="4" fill="#fff591"/>')
 };
 return motifs[v];
}
export function skyline(v,far,base){
 if(v==='u')return repeat(6,i=>'<g opacity=".55" transform="translate('+(110+i*280)+' '+(390+i*31%90)+')"><ellipse rx="65" ry="105" fill="none" stroke="#b18ee7" stroke-width="14" transform="rotate(28)"/><ellipse rx="48" ry="16" fill="#82fff5" opacity=".6"/><path fill="#372666" d="M-30 25L0 105 30 25 0 40Z"/></g>');

 const beacon='<path fill="'+base+'" d="M0 0l6-71 7-8 5-33 8 30 9 3L44 0Z"/><path fill="#fff3c8" d="M14-59h5v17h-5ZM24-59h5v17h-5Z"/>';

 const constellation=v==='u'?repeat(32,i=>'<circle class="star star'+(i%4)+'" cx="'+(i*113%1500)+'" cy="'+(37+i*61%342)+'" r="'+(1+i%3)+'" fill="#fff7be"/>'):'';
 return constellation+repeat(3,i=>'<g opacity=".48" transform="translate('+(190+i*527)+' '+(466+i*61%47)+')"><path fill="'+base+'" d="M-234 270L-94 19 -62-14 93-14 165 63 256 270Z"/>'+repeat(4,k=>'<g transform="translate('+(k*24-33)+' -12) scale('+(k===1?1.44:.7)+')">'+beacon+'</g>')+'</g>');

}
