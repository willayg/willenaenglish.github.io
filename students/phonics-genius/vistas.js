import {mill,orchard,canyon,relics,skyline} from './details.js?v=seam1';
// Each strip spans a full repeating world interval. The camera moves it by
// the distance actually travelled, including partial jumps and backtracking.
const palettes={
 a:'52add9 fff3b8 f6b478 a3c293 558d68 255b4a 133c39 fff2a0',
 e:'886bc9 ffc1bd ffe68f d98e92 925289 543d76 272548 ff9470',
 i:'246ba1 99eced fff4d7 8fbad8 4b88ab 284f82 132d53 a6fffa',
 o:'864985 ff945d ffdf93 e97d55 b34e48 73374b 392648 ffdd77',
 u:'111645 5542ac fa92d8 8362ba 483f91 283666 121b46 82fff5'
};
const landmarks={
 a:mill,
 e:`<path d="M-28 0Q3-61-12-108L20-111Q4-48 39 0" fill="#ffda9d"/><ellipse cy="-103" rx="75" ry="17" fill="#ffb588"/><path fill="#ed516a" d="M-82-102Q-40-202 19-170Q49-163 82-103Q0-86-82-102"/><g fill="#fff1c9"><ellipse cx="-28" cy="-136" rx="14" ry="10"/><circle cx="15" cy="-156" r="9"/><ellipse cx="40" cy="-120" rx="12" ry="8"/></g><path fill="#893975" d="M-7 0v-28q10-17 20 0V0"/><circle cy="-59" r="9" fill="#fff993"/>`,
 i:`<path fill="#b5faff" d="M-66 0l-12-103 29-35 17 61 19-113 31-38 29 52-12 111 34-58 14 46L53 0Z"/><path fill="#4996dc" d="M-49-138L-35 0h-16l-27-103Zm67-90L3-14l44-162Zm51 105L50 0l33-77Z"/><path fill="#fff" d="M-13-190l31-38-5 61-17 34Z"/>`,
 o:`<path fill="#a4453b" fill-rule="evenodd" d="M-96 0l14-125 31-32 99-5 36 34L99 0H55Q52-121 1-112Q-51-108-55 0Z"/><path fill="#ffad60" d="M-82-125l31-32 99-5 36 34-69-11ZM-96 0l14-125 15 16-12 109Z"/><path fill="#73304c" d="M18-111Q58-88 55 0h23l-12-90Z"/>`,
 u:`<g><path fill="#39236f" d="M-105-72Q-90-125 0-135Q90-125 105-72Q60-18 0-6Q-60-18-105-72Z"/><ellipse cy="-77" rx="98" ry="30" fill="#a38ae4"/><ellipse cy="-77" rx="72" ry="19" fill="#322260"/><ellipse cy="-77" rx="48" ry="11" fill="#82fff5"/><path fill="#f5a1df" opacity=".7" d="M-16-77Q-45-155 0-198Q45-155 16-77Z"/><path fill="none" stroke="#82fff5" stroke-width="4" d="M-60-40Q-20 15 0-6Q20 15 60-40"/></g>`
};
const villages={
 a:'<path fill="#b67d50" d="M-64 0V-68L0-122 64-68V0Z"/><path fill="#245b59" d="M-76-65L0-133 76-65 63-56 0-110-63-56Z"/><path stroke="#63404a" stroke-width="7" d="M-62-5L-8-65M62-5L8-65M-64-42H64"/><path fill="#ffe3a2" d="M-45-58h19v22h-19zm71 0h19v22H26z"/><path fill="#523b44" d="M-13 0v-32q13-18 26 0V0Z"/>',
 e:'<path fill="#e7b5a0" d="M-52 0Q-35-44-45-78Q0-95 45-78Q35-44 52 0Z"/><path fill="#a64e87" d="M-82-76Q-56-140 0-151Q56-140 82-76Q0-51-82-76Z"/><g fill="#ffebaa"><circle cx="-32" cy="-103" r="12"/><circle cx="24" cy="-119" r="10"/><circle cx="0" cy="-53" r="12"/></g><path fill="#643761" d="M-15 0v-28q15-25 30 0V0Z"/>',
 i:'<path fill="#518db7" d="M-75 0V-65L0-127 75-65V0Z"/><path fill="#d8faff" d="M-87-64L0-140 87-64 68-54 0-111-68-54Z"/><path fill="#2b567a" d="M-58-49h116v8H-58Z"/><path fill="#fff1ae" d="M-48-34h20v20h-20zm76 0h20v20H28z"/><path fill="#254e70" d="M-14 0v-33h28V0Z"/>',
 o:'<path fill="#ad5945" d="M-83 0V-95H-59V-117H-35V-95H35V-117H59V-95H83V0Z"/><path fill="#f2a46b" d="M-83-95H83V-86H-83ZM-83-55H83V-48H-83Z"/><path fill="#633247" d="M-22 0V-38Q0-74 22-38V0Z"/><path fill="#ffd078" d="M-60-75h9v18h-9zm111 0h9v18h-9z"/>',
 u:'<path fill="#443277" d="M-78 0Q-96-65-46-110Q0-154 46-110Q96-65 78 0Z"/><path fill="#a98be0" d="M-66-16Q-82-65-36-106Q0-132 36-106Q82-65 66-16Z"/><ellipse cy="-66" rx="46" ry="23" fill="#30265d"/><ellipse cy="-66" rx="34" ry="12" fill="#82fff5"/><path fill="#fa92d8" d="M-8 0Q-24-36 0-43Q24-36 8 0Z"/>'
};
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
export function landscape(v){
 const sky=document.querySelector('#sky'),colors=palettes[v].split(' ').map(x=>'#'+x);
 const [top,mid,haze,far,hill,wood,deep,light]=colors;
 sky.style.background='linear-gradient('+top+','+mid+' 45%,'+haze+' 68%,'+wood+')';
 // A single continuous SVG viewport per depth plane: adjacent copies share
 // coordinates instead of independent clipped/composited tile bounds. Extend
 // beyond both outer edges for crowns, clouds and other overhanging artwork.
 let plane=0;
 const repeat=body=>{
  const id='gorge-pan-'+plane++;
  return '<defs><g id="'+id+'">'+body+'</g></defs>'+[-1600,0,1600,3200,4800].map(x=>'<use href="#'+id+'" x="'+x+'"/>').join('');
 };
 const strip=(...parts)=>'<div class="pan pan-continuous"><svg viewBox="0 0 4800 800" preserveAspectRatio="none" aria-hidden="true">'+parts.join('')+'</svg></div>';
 // Paint hills and water as single continuous surfaces, not antialiased
 // overlapping copies. The contour remains periodic as the camera wraps.
 const ground=(y,sample)=>'M-1600 800L-1600 '+y+many(200,i=>{const k=i+1-40;return 'L'+(k*40)+' '+sample(k)})+'V800Z';
 const ridge=(y,h,c,k)=>'<path fill="'+c+'" d="'+ground(y,i=>y-h*(.56*Math.sin(i*Math.PI/5)+.32*Math.sin(i*Math.PI*k/20)))+'"/>';
 const cloud='<path fill="#fff" opacity=".38" d="M-95 0q8-23 35-18 12-51 63-26 16-7 30 17 40-11 62 27Z"/>';
 const tree=v==='a'||v==='e'?'<path d="M-6 0v-90h12V0Z"/><circle cy="-98" r="39"/><circle cy="-68" cx="24" r="24"/>':'<path d="M0-144L-23-84H-13L-36-45H-23L-45-9H-6V0H6V-9H45L23-45H36L13-84H23Z"/>';
 const accents={
  a:orchard,
  e:'<g transform="translate(-28 0) scale(.58)">'+landmarks.e+'</g><g transform="translate(42 0) scale(.36)">'+landmarks.e+'</g>',
  i:'<g fill="#336996">'+tree+'<g transform="translate(33 0) scale(.58)">'+tree+'</g></g>',
  o:'<path d="M0 0v-145M0-44q-48 1-48-29v-25M0-70q41 0 41-28v-22" stroke="#395e5b" stroke-width="20" stroke-linecap="round" fill="none"/><circle cy="-157" r="10" fill="#ff6687"/>',
  u:'<g fill="none" stroke="#82fff5" stroke-width="5"><ellipse cy="-95" rx="48" ry="83" transform="rotate(-25)"/><ellipse cy="-95" rx="34" ry="62" transform="rotate(25)"/><path d="M0 0Q-40-60 0-95T0-190"/></g><circle cy="-95" r="19" fill="#fa92d8"/>'
 };
 const stars=many(85,i=>'<circle fill="white" opacity=".67" cx="'+(i*127%1600)+'" cy="'+(i*73%417)+'" r="'+(1+i%3)+'"/>');
 sky.innerHTML='<div class="sun"></div>'+strip(repeat(v==='u'?stars:many(7,i=>'<g transform="translate('+(120+i*220)+' '+(128+i*131%197)+')">'+cloud+'</g>')),ridge(441,137,far,9),repeat(skyline(v,far,wood)),ridge(480,74,hill,7))+
 strip(repeat(many(5,i=>'<g transform="translate('+(156+320*i)+' '+(531-i%2*8)+') scale('+[.85,1.1,1,.75,.88][i]+')">'+ '<path fill="'+wood+'" d="M-175 45Q-93-15 0-6T175 45Z"/>'+(i%2?accents[v]:((v==='a'||v==='u')?landmarks[v]+relics(v):'<g transform="translate(0 8)">'+(i===2?villages[v]:landmarks[v])+'</g>'))+'</g>')),ridge(520,30,wood,3),
 '<defs><linearGradient id="gorge-water" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+mid+'"/><stop offset=".28" stop-color="'+hill+'"/><stop offset="1" stop-color="'+wood+'"/></linearGradient></defs>',
 '<path fill="url(#gorge-water)" d="'+ground(552,i=>552+14*Math.sin(i*Math.PI/5)+6*Math.sin(i*Math.PI*3/10))+'"/>',
 repeat(many(44,i=>'<path d="M'+(i*167%1490)+' '+(575+i*13%145)+'q'+(9+i%6*4)+' -2 '+(25+i%6*15)+' 0" fill="none" stroke="'+light+'" stroke-width="'+(1+i%3)+'" stroke-linecap="round" opacity="'+(.14+i%4*.07)+'"/>')))+
 strip(repeat(grove(v,deep,wood,light)),ridge(733,32,deep,8));
 sky.insertAdjacentHTML('beforeend',canyon(far,hill,wood,deep,v));
 sky.style.setProperty('--glow',light);
 const layers=[...sky.querySelectorAll('.pan')];
 const gorge=sky.querySelector('#canyon');
 const parts=gorge?[...gorge.children].filter(el=>el.tagName.toLowerCase()!=='defs'): [];
 const groups=[0,1,2,3].map(()=>document.createElementNS('http://www.w3.org/2000/svg','g'));
 parts.forEach((el,i)=>{
  const depth=i===0?0:i<parts.length*.35?1:i<parts.length*.72?2:3;
  groups[depth].append(el);
 });
 if(gorge)groups.forEach(g=>gorge.append(g));
 const last=[null,null,null,null];
 return cam=>{
  if(Number(document.body.dataset.stage)>=4){
   groups.forEach((g,i)=>{
    const dx=Math.round(-Math.tanh(cam*.32)*[0,18,55,110][i]);
    if(last[i]===dx)return;last[i]=dx;
    g.setAttribute('transform','translate('+dx+' 0)');
   });return;
  }
  layers.forEach((layer,i)=>layer.style.transform='translate3d('+(-(((cam*[.033,.089,.19][i])%1+1)%1)*(100/3))+'%,0,0)');
 };
}
// Off-centre crowns, wind-bent branches and small groups of satellite trees.
function grove(v,ink,leaf,light){
 if(v==='u')return many(13,i=>`<g transform="translate(${55+i*125} 765) scale(${.55+i*7%9*.09})"><path fill="#423077" d="M-38 0Q-50-45-10-70Q-28-120 0-185Q28-120 10-70Q50-45 38 0Z"/><g fill="#b58ee9" fill-opacity=".38" stroke="#82fff5" stroke-width="3"><ellipse cx="-35" cy="-125" rx="24" ry="65" transform="rotate(-30 -35 -125)"/><ellipse cx="35" cy="-125" rx="24" ry="65" transform="rotate(30 35 -125)"/><ellipse cy="-195" rx="25" ry="55"/></g><path fill="none" stroke="#fa92d8" stroke-width="4" d="M0-10Q-20-70 0-110T0-240"/><circle cy="-195" r="10" fill="#82fff5"/></g>`);

 if(v==='i')return many(17,i=>`<g transform="translate(${35+i*96} ${765+i%3*12}) scale(${.48+(i*7%9)*.085})"><path fill="#315c72" d="M-7 0V-170H7V0Z"/><path fill="${i%2?'#174c57':'#205c66'}" d="M0-235L-36-155H-22L-56-99H-35L-76-28Q0-7 76-28L35-99H56L22-155H36Z"/><path fill="#d9faff" d="M0-235L-36-155 -12-164 0-157 15-171 36-155ZM-22-155L-56-99 -20-110 4-103 26-117 56-99 22-155 12-139 -8-143ZM-35-99L-76-28 -37-43 -9-32 19-49 44-39 76-28 35-99 20-80 -5-84Z"/></g>`);
 const crown=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">
 <path fill="${ink}" d="M-62 4Q-74-6-49-10Q-43-23-22-17Q-4-32 17-20Q48-22 47-12Q67-12 72 1Q36 13 12 6Q-8 17-62 4"/>
 <path fill="${leaf}" d="M-53-6Q-38-23-20-15Q0-29 15-19Q45-21 49-8Q19-14 2-6Q-18-12-53-6"/>
 ${v==='e'||v==='u'?'<path stroke="'+ink+'" d="M-35 1v30M31 0v17"/><circle fill="'+light+'" cx="-35" cy="31" r="4"/>':''}</g>`;
 return [[75,.66],[166,.33],[297,.86],[364,.34],[628,.54],[760,.91],[823,.38],[1044,.62],[1259,.36],[1342,.96],[1492,.44]].map(([x,k],i)=>{
 const broad=(i+'aeiou'.indexOf(v))%3===0;
 return `<g transform="translate(${x} 763) scale(${i%2?k:-k} ${k})">
 <path fill="${ink}" d="${broad?'M-37 0Q-14-31-16-92L-68-135Q-21-118-8-104L15-167 4-97 70-137 18-81Q16-20 41 0Z':'M-36 0Q34-43-16-74Q-54-107 12-148Q-33-97 4-77L55-101 11-65Q37-24 18 0Z'}"/>
 ${broad?crown(-61,-132,.79)+crown(55,-136,.88)+crown(4,-165,1):crown(17,-148,.92)+crown(56,-101,.58)+crown(-45,-88,.52)}
 </g>`;
 }).join('');
}
