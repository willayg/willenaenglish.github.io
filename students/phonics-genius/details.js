const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export const orchard=`<path d="M-40 0Q4-46-23-115L-66-158Q-20-141-5-102Q26-198 78-191Q26-164 18-93L63-118Q6-65 34 0" fill="#46394e"/><path d="M-9-9Q8-92-11-114M8-119Q25-168 53-179" stroke="#ac7961" stroke-width="6" fill="none"/>${repeat(9,i=>`<g transform="translate(${(i*43%157)-78} ${-127-i*37%80}) rotate(${i*21-80})"><path d="M0 0Q-53-38 0-62Q34-37 0 0" fill="${['#176564','#28957c','#88bd65'][i%3]}"/><path d="M0 0L-2-51" stroke="#d4e581" stroke-width="2"/></g>`)}${repeat(5,i=>`<g transform="translate(${i*34-65} ${-133-i*41%57})"><path d="M0-21Q8-2 0 6" stroke="#244052" stroke-width="4" fill="none"/><path fill="#bd325e" d="M0 0Q-31 4-14 27L0 46 16 21Q24 4 0 0"/><path fill="#ff9842" d="M0 0Q-18 9 0 40Q20 11 0 0"/><circle cy="12" r="5" fill="#fff293"/><path d="M0 40q-9 18 4 21" stroke="#ffbf60" stroke-width="2" fill="none"/></g>`)}`;
export const mill=`<path fill="#573c4b" d="M-65 0Q-19-61-34-137L0-222 31-147Q16-59 74 0Z"/><path fill="#c2764d" d="M-45 0Q-12-65-25-135L0-211 4-82 32 0Z"/><path fill="#185865" d="M-56-128Q-14-142 0-225Q9-150 61-136L17-120Z"/><path d="M-50-129L0-118 58-136M-41-42Q0-18 45-44" stroke="#ffcf78" stroke-width="5" fill="none"/>${repeat(3,i=>`<path transform="translate(${i*19-19} -52)" d="M-4 0v-16l4-7 4 7V0" fill="#ffe899"/>`)}<g transform="translate(0 -119)"><g>${repeat(5,i=>`<g transform="rotate(${72*i})"><path fill="#fff0bb" stroke="#6f4236" stroke-width="3" d="M0 0Q-20-36 5-107Q12-72 39-48Q6-33 0 0"/><path d="M0-78L23-51M-4-56L11-42" stroke="#c58258" stroke-width="3"/></g>`)}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="34s" repeatCount="indefinite"/></g><circle r="14" fill="#794839"/><circle r="7" fill="#ffc967"/></g>`;
export function canyon(far,hill,wood,deep){
 const wall=(i,h,color)=>`<g transform="translate(${i} ${h})"><path fill="${color}" d="M-160 600L-115 175-71 136-56 27-39 23-34 0H43L51 39 65 41 80 162 134 222 196 600Z"/><path fill="#ffce963d" d="M-34 0H34L3 20-9 151-51 227-67 421-95 454-85 182-58 123-50 34Z"/><path fill="#180f393d" d="M22 0H43L55 52 67 64 82 167 114 210 152 480 18 450 46 167Z"/>${repeat(6,j=>`<path d="M-50 ${42+14*j}l105 -6" stroke="#ffe2a3" opacity=".27" stroke-width="${j%3+2}"/>`)}</g>`;
 return `<svg id="canyon" viewBox="0 0 1600 800" preserveAspectRatio="none"><defs><linearGradient id="mist" x2="0" y2="1"><stop stop-color="${hill}"/><stop offset="1" stop-color="${deep}"/></linearGradient></defs><path fill="url(#mist)" d="M0 446H1600V800H0Z"/>${repeat(12,i=>wall(i*150,257+i*71%109,far))}${repeat(9,i=>wall(i*208-55,355+i*67%140,hill))}${repeat(7,i=>wall(i*271,490+i*121%130,wood))}<path fill="#bdf7ef" d="M650 800Q1050 716 717 702T872 639Q492 691 749 692T888 800"/>${wall(70,361,deep)}${wall(1504,412,deep)}</svg>`;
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
 const beacon='<path fill="'+base+'" d="M0 0l6-71 7-8 5-33 8 30 9 3L44 0Z"/><path fill="#fff3c8" d="M14-59h5v17h-5ZM24-59h5v17h-5Z"/>';

 const shapes={
 a:'<path d="M-48 0Q-44-30-17-26Q0-62 23-31Q52-39 49-7Q63 0 43 0Z" fill="#fff0a2"/>',
 e:'<path d="M-50 0Q-65-20-36-32Q-28-60-7-39Q9-67 26-36Q58-43 55-17Q68 0 40 0Z" fill="#ffe8fb"/>',
 i:'<path d="M-63 0Q-48-10-50-23Q-31-35-22-15Q-12-61 1-29Q19-62 29-18Q52-38 58-13Q69 0 39 0Z" fill="#dcffff"/>',
 o:'<path d="M-51 0Q-60-33-26-30Q-12-65 8-39Q36-60 37-31Q65-38 55-14Q71 0 42 0Z" fill="#ffe4c8"/>',
 u:'<path d="M-57 0Q-51-29-31-19Q-23-58-2-33Q20-65 33-31Q54-41 59-14Q70 0 40 0Z" fill="#d5ccff"/>'
 };
 const ornaments={
 a:'<path d="M-8 0Q0-45 8 0" stroke="#b07a47" stroke-width="5" fill="none"/><circle cy="-47" r="12" fill="#ffdc74"/>',
 e:'<path d="M-8 0L0-46 8 0Z" fill="#ef999f"/><circle cy="-51" r="13" fill="#ffec91"/>',
 i:'<path d="M-8 0L0-53 8 0Z" fill="#b7f8fa"/><path d="M0-48V-68" stroke="#fff" stroke-width="4"/>',
 o:'<path d="M-12 0Q0-34 12 0Z" fill="#ef9860"/><circle cy="-43" r="15" fill="#ffdb79"/>',
 u:'<path d="M-16 0L0-58 16 0Z" fill="#9073da"/><ellipse cy="-59" rx="9" ry="20" fill="#9bfff0"/>'
 };
 const movers=repeat(9,i=>'<g class="drift d'+i+'" transform="translate('+(70+i*181)+' '+(108+(i*67)%245)+') scale('+(0.48+(i%4)*.12)+')">'+shapes[v]+ornaments[v]+'</g>');
 const constellation=v==='u'?repeat(32,i=>'<circle class="star star'+(i%4)+'" cx="'+(i*113%1500)+'" cy="'+(37+i*61%342)+'" r="'+(1+i%3)+'" fill="#fff7be"/>'):'';
 return constellation+movers+repeat(3,i=>'<g opacity=".48" transform="translate('+(190+i*527)+' '+(466+i*61%47)+')"><path fill="'+far+'" d="M-174 159L-41-21 94-33 194 166Z"/>'+repeat(4,k=>'<g transform="translate('+(k*24-33)+' -12) scale('+(k===1?1.44:.7)+')">'+beacon+'</g>')+'</g>');

}
