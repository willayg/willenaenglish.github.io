// Illustrated reward album. The cards are invitations to actual playable
// awakened landscapes, not scores, not speculative gardens.
export const GARDEN_REWARDS=Object.freeze([
 {id:'forest',title:'Awakened forest',ko:'깨어난 숲',href:'sound-awakening.html?explore=1',accent:'#ffc4a0',palette:['#34244e','#7b5375','#436e76','#285453']},
 {id:'river',title:'Restored river',ko:'되살아난 강',href:'forgotten-river.html?explore=1',accent:'#a6f0cc',palette:['#796070','#e5a77e','#b87657','#6a6654']},
 {id:'frozen',title:'Spring forest',ko:'봄이 온 숲',href:'frozen-awakening.html?explore=1',accent:'#ffbcd7',palette:['#52628e','#b4ceda','#729ba4','#4d8275']},
 {id:'crystal',title:'Crystal garden',ko:'수정 정원',href:'crystal-lake.html?vowel=u&stage=5&garden=1',accent:'#d7c3ff',palette:['#191c3b','#493764','#394071','#294958'],requires:['long-a','long-i','long-o','long-u']},
 {id:'bridge',title:'Secret oasis',ko:'비밀 오아시스',href:'twin-vowel-islands.html?explore=1',accent:'#ffdb9d',palette:['#514f78','#cd9ba0','#5d7e73','#365a65']},
 {id:'lost-isles',title:'The Lost Island',ko:'잃어버린 섬',href:'lost-isles.html?explore=1&v=account1',accent:'#ffe4bc',palette:['#3a596a','#c4999b','#578f83','#2c707c']},
 {id:'tombs',title:'Fairy lights',ko:'요정의 빛',href:'fairy-light-tombs.html?explore=1',accent:'#ffe7a0',palette:['#242043','#6b567c','#69576c','#433c59']},
 {id:'alien',title:'Living Sporelands',ko:'깨어난 외계 숲',href:'alien-sporelands.html?explore=1',accent:'#d4ffaa',palette:['#36284e','#bf746b','#955b69','#574352']}
]);
export const gardenUnlocked=(d,done,preview=false)=>preview||(d.requires||[d.id]).every(id=>done.has(id));
const ellipse=(x,y,rx,ry,c,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+o+'"/>';
const path=(d,c,more='')=>'<path d="'+d+'" fill="'+c+'" '+more+'/>';
const stroke=(d,c,w=1,o=1)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+o+'"');
const shimmer=(id,x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#'+id+'-glow)" opacity=".8"/>'+ellipse(x,y,2.1,2.1,c);
function leaves(x,y,s,colors){
 return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
 stroke('M0 0C-6 -19 -14 -29 -26 -42M-3 -15C9 -28 19 -40 28 -45M-5 -23Q-2 -42 4 -52','#4d8573',2)+
 [[-21,-38,-35],[-12,-24,-54],[-2,-44,3],[13,-30,40],[24,-43,55]].map(([lx,ly,rot],i)=>'<g transform="translate('+lx+' '+ly+') rotate('+rot+')">'+path('M0 2C-11 -3 -11 -18 0 -24 11 -17 13 -5 0 2Z',colors[i%colors.length])+stroke('M0 -1L0 -18','#fff4cb',.65,.48)+'</g>').join('')+'</g>'
}
function flower(x,y,s,c){
 return '<g transform="translate('+x+' '+y+') scale('+s+')">'+stroke('M0 0Q-3 -13 0 -21','#59987b',1.9)+path('M-1 -9Q-13 -17 -14 -7Q-8 -3 -1 -9M0 -12Q9 -19 12 -11Q6 -6 0 -12','#70b993')+
 [0,72,144,216,288].map(r=>'<ellipse transform="translate(0 -22) rotate('+r+')" cy="-5" rx="4" ry="7" fill="'+c+'"/>').join('')+ellipse(0,-22,3,3,'#ffe3a4')+'</g>'
}
function flowers(seed=0,colors=['#f5aca9','#ffdf97','#8de1c8']){return Array.from({length:13},(_,i)=>flower(10+i*24+Math.sin(i*3.4+seed)*6,166+Math.sin(i*2.1+seed)*5,.47+((i*7+seed)%5)*.12,colors[i%colors.length])).join('')}
function tree(x,y,s,p,flowersOn=true){
 const [dark,light,colors]=p;
 return '<g transform="translate('+x+' '+y+') scale('+s+')">'+
 path('M-25 0Q-5 -23 -8 -57Q-19 -81 -28 -85Q-10 -77 1 -67Q10 -110 3 -145Q26 -99 22 -63Q42 -89 61 -92Q37 -72 28 -49Q25 -17 44 0Z',dark)+
 path('M-7 -7Q9 -21 6 -49Q13 -83 13 -123Q24 -88 16 -53Q12 -14 30 -2Z',light,'opacity=".58"')+
 stroke('M-3 -16Q13 -30 10 -49T14 -93',light,1.7,.8)+
 (flowersOn?leaves(-16,-73,.92,colors)+leaves(40,-78,1,colors)+leaves(15,-114,1.15,colors):'')+'</g>'
}
function hill(p){return path('M0 83L35 54 61 75 94 45 123 79 157 58 191 83 219 48 248 82 283 56 320 75V180H0Z',p[2],'opacity=".42"')+
 path('M0 112Q49 83 91 111T177 103T247 107T320 92V180H0Z',p[2],'opacity=".65"')}
function riverBands(c1='#67b7ba',c2='#b3dfc9'){return path('M0 121Q75 122 118 108Q155 96 187 122Q217 151 320 135V180H0Z',c1)+path('M0 151Q87 152 155 128Q191 119 212 143T320 155V180H0Z',c2,'opacity=".23"')+Array.from({length:8},(_,i)=>stroke('M'+(i*42-8)+' '+(143+(i%3)*9)+'q22 -4 43 1',c2,1,.65)).join('')}
function crystal(x,y,s,c1,c2){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-13 0L-12 -38 1 -55 14 -38 11 0Z',c1)+path('M1 -55V0L11 0 14 -38Z',c2)+path('M-12 -38L1 -55 1 -36Z','#f8f0ff','opacity=".7"')+stroke('M-12 -38L1 -36 14 -38','#f2f4ff',.8,.55)+'</g>'}
function reed(x,y,s,c){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+stroke('M0 0Q-5 -16 -22 -30M0 0Q0 -28 2 -40M0 0Q5 -22 19 -30',c,2.5)+path('M-22 -31Q-33 -29 -17 -20Q-13 -27 -22 -31M2 -40Q-5 -53 2 -56Q11 -51 2 -40M19 -30Q33 -33 26 -22Q17 -16 19 -30',c)+'</g>'}
function arch(x,y,s,c,trim,glow){return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-30 0V-39Q-30 -76 0 -80Q34 -75 34 -39V0H17V-41Q18 -59 0 -60Q-15 -57 -15 -39V0Z',c)+stroke('M-26 -2V-40Q-27 -72 0 -76Q30 -71 30 -39V-2',trim,2,.72)+stroke('M-14 -3V-39Q-14 -58 0 -60Q18 -57 18 -40V-3',glow,2.2,.9)+path('M-18 -5H21V0H-18Z',trim)+'</g>'}
function bulb(x,y,s,c){
 return '<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M-9 0Q-4 -13 -2 -29L5 -29Q2 -12 8 0Z','#875a6d')+path('M0 -23Q-38 -31 -17 -52Q3 -71 19 -50Q35 -31 0 -23Z',c)+ellipse(-8,-45,7,9,'#fff4c0',.5)+stroke('M-16 -29Q0 -22 17 -32','#fff4c0',1,.45)+'</g>'
}
function gardenScene(d){
 const [top,sky,horizon,ground]=d.palette,id='album-'+d.id,a=d.accent;
 const gl=(x,y,r,c=a)=>shimmer(id,x,y,r,c);
 let defs='<defs><linearGradient id="'+id+'-sky" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+sky+'"/></linearGradient><radialGradient id="'+id+'-glow"><stop stop-color="'+a+'" stop-opacity=".68"/><stop offset="1" stop-color="'+a+'" stop-opacity="0"/></radialGradient></defs>';
 let out=defs+'<rect width="320" height="180" fill="url(#'+id+'-sky)"/>'+ellipse(235,42,31,31,a,.14)+ellipse(235,42,19,19,a,.44)+hill(d.palette);
 if(d.id==='forest'||d.id==='frozen'){
  let spring=d.id==='frozen',trunk=spring?['#385c70','#729a9d',['#f8afce','#f6dc8e','#a9e1c4']]:['#27495b','#65958e',['#ffd190','#ee9ba4','#f6acba','#a5c794']];
  if(spring)out+=path('M0 92L42 40 62 63 95 26 135 79 180 36 220 88 258 34 320 77V140H0Z','#cee3df','opacity=".46"');
  out+=tree(37,149,.97,trunk)+tree(180,135,.62,trunk)+tree(300,165,1.08,trunk)+riverBands(spring?'#85c7cc':'#427b83')+path('M0 155Q31 135 76 138Q126 151 165 153T320 142V180H0Z',ground)+flowers(spring?6:1);
  out+=leaves(95,160,.55,trunk[2])+leaves(256,163,.65,trunk[2]); 
 }else if(d.id==='river'){
  out+=path('M0 109L40 53 103 57 111 83 150 92 150 151H0ZM320 115L282 42 235 42 227 75 198 90 196 151H320Z','#bc805e')+
   path('M8 110L43 63 101 63 108 88 139 101L136 115H8ZM311 109L277 52 240 52 232 78 207 91 207 116H311Z','#e4b285')+
   stroke('M13 94H119M29 81H106M236 65H284M218 90H299','#ffe0ab',1.5,.6)+
   path('M113 83H150L178 122H142Z','#f3e8ca','opacity=".8"')+path('M217 85H233L205 120H183Z','#a5d4d0','opacity=".7"')+
   riverBands('#67baaf')+path('M0 146Q72 124 107 149Q150 176 320 147V180H0Z',ground)+
   [35,77,267,293].map((x,i)=>reed(x,156,.7+i%2*.16,'#91c68c')).join('')+flowers(2,['#f2ab9c','#fbe0a2','#ace2b4']);
 }else if(d.id==='bridge'){
  out+=tree(37,141,.8,['#46646f','#80aa8f',['#f9cfa9','#e7a9b8','#a8dfb6']])+tree(287,150,1,['#3f676d','#72a890',['#f6cdad','#d89cb4','#94d7ac']])+riverBands('#78bbc1')+
   path('M0 153Q35 127 87 139Q121 156 167 150T320 144V180H0Z',ground)+
   arch(142,142,.82,'#69877a','#d0c2a6','#ffe4af')+gl(141,112,35)+flowers(4)+leaves(245,155,.94,['#eea9c0','#f7d691','#a0d4bc']);
 }else if(d.id==='lost-isles'){
  out+=riverBands('#5ca6a4','#bbefd5')+
   path('M35 123Q58 103 118 101Q161 79 213 99Q250 101 278 126Q252 159 159 162Q76 154 35 123Z','#bf987d')+
   path('M35 123Q58 103 118 101Q161 79 213 99Q250 101 278 126Q237 143 161 143Q89 141 35 123Z','#80bd8e')+
   tree(119,122,.63,['#40746c','#9bc594',['#ffe2a6','#e9b1b5','#a4dbba']])+tree(214,128,.71,['#3b6968','#82bba0',['#f3c2a8','#ffcde0','#c4edb0']])+arch(172,129,.53,'#819c82','#ecceac','#fdecbd')+
   [80,98,145,187,245].map((x,i)=>flower(x,130,.54+i%2*.18,['#ffd78f','#f8bad1'][i%2])).join('')+
   stroke('M13 155q34 -5 68 0M239 159q32 -4 70 -1','#b9f5d3',2,.6);
 }else if(d.id==='crystal'){
  out+=path('M0 0H320V47L298 38 273 64 255 20 227 40 208 17 183 56 162 22 135 37 117 11 85 54 58 28 40 57 0 42Z','#1e2549')+
   path('M0 137L24 112 48 121 79 95 95 141 125 135 150 149 177 126 204 137 232 111 255 143 280 97 320 130V180H0Z','#263c55')+
   riverBands('#437b9d','#abdcea')+path('M0 155Q34 136 75 151Q102 169 165 163T320 147V180H0Z',ground);
  for(let i=0;i<11;i++){let x=i*30+12,y=163+Math.sin(i*4)*10,s=.36+(i%4)*.16,c=['#b49ef9','#65ddd6','#f2a5cf','#94b5f7'][i%4];out+=gl(x,y-17*s,26*s,c)+crystal(x,y,s,c,['#7768af','#3a97a5','#aa72bb','#5972bd'][i%4])}
  out+=gl(178,102,41)+crystal(175,153,1.25,'#a8eafa','#7488c9')+crystal(153,154,.75,'#ceacf5','#816ea9')+crystal(202,161,.6,'#ebc6ef','#b177bc');
 }else if(d.id==='tombs'){
  out+=path('M0 136L16 60 56 46 88 90 110 70 145 52 177 69 220 49 267 82 304 38 320 65V180H0Z','#4f4564')+
   arch(100,141,1.2,'#796279','#c2a0b1','#f9d78e')+arch(232,143,.9,'#66566d','#aa8eaa','#ffd4a0')+
   path('M0 153Q57 137 104 147T196 146 320 141V180H0Z',ground)+
   Array.from({length:12},(_,i)=>{let x=14+i*26,y=158+(i%3)*4;return gl(x,y-13,18)+flower(x,y,.7,['#f6ce80','#eaa9db','#9bd5cb'][i%3])}).join('');
 }else if(d.id==='alien'){
  out+=path('M0 128Q41 97 76 116Q121 139 162 104Q206 79 255 112Q286 130 320 98V180H0Z','#735260')+
   bulb(36,144,1.6,'#d895b4')+bulb(111,110,.96,'#9cd8ae')+bulb(262,139,1.8,'#d5a0ca')+
   path('M0 154Q62 137 112 147T214 151 320 144V180H0Z',ground)+
   [17,66,146,183,234,304].map((x,i)=>gl(x,144,23)+bulb(x,165,.52+i%3*.16,['#b4e5a3','#e4aaad','#75d5cb'][i%3])).join('');
 }
 // Wisps link the cards visually, but geography, silhouettes and palettes remain distinctive.
 for(let i=0;i<17;i++){let x=14+(i*43)%298,y=17+(i*31)%114;out+=ellipse(x,y,.8+(i%3)*.45,.8+(i%3)*.45,a,.34+(i%4)*.13)}
 out+='<image href="./bunny-fox.png" x="133" y="123" width="37" height="37" preserveAspectRatio="xMidYMax meet"/>';
 return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+out+'</svg>'
}
const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
const lock='<svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14v-4a7 7 0 0 1 14 0v4"/><rect x="5" y="13" width="20" height="15" rx="5"/><path d="M15 19v3"/></svg>';
const openGlyph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V9a8 8 0 0 1 16 0v10M4 19H20M12 7v8m-3-3 3 3 3-3"/></svg>';
export function mountGardenAlbum(host,{done,preview=false,onVisit}){
 if(!document.querySelector('link[data-garden-album-style]')){const link=document.createElement('link');link.rel='stylesheet';link.href='./garden-album.css?v=album1';link.dataset.gardenAlbumStyle='1';document.head.append(link)}
 let page=0;
 const count=Math.ceil(GARDEN_REWARDS.length/4);
 function render(){
  const items=GARDEN_REWARDS.slice(page*4,page*4+4);
  host.innerHTML='<div class="garden-album-info"><span class="album-petal">'+openGlyph+'</span><span>모험을 끝내면 정원이 열려요</span><span class="album-count">'+GARDEN_REWARDS.filter(d=>gardenUnlocked(d,done,preview)).length+' / '+GARDEN_REWARDS.length+'</span></div><div class="garden-album-grid">'+items.map(d=>{
   const open=gardenUnlocked(d,done,preview);
   return '<button type="button" data-garden="'+d.id+'" class="garden-album-card'+(open?' opened':' sealed')+'" style="--garden-accent:'+d.accent+'" '+(open?'':'disabled')+' aria-label="'+d.title+(open?' · Explore':' · Not yet unlocked')+'"><span class="garden-album-picture">'+gardenScene(d)+(open?'':'<span class="album-lock">'+lock+'</span>')+'</span><span class="garden-album-name"><strong>'+d.ko+'</strong><small>'+d.title+'</small><i>'+(open?arrow:lock)+'</i></span></button>'
  }).join('')+'</div><nav class="garden-album-pages" aria-label="Garden album pages"><button class="album-prev" aria-label="Previous page" '+(page===0?'disabled':'')+'>'+arrow+'</button><span class="album-page-dots">'+Array.from({length:count},(_,i)=>'<b class="'+(i===page?'active':'')+'"></b>').join('')+'</span><button class="album-next" aria-label="Next page" '+(page===count-1?'disabled':'')+'>'+arrow+'</button></nav>';
  host.querySelector('.album-prev').onclick=()=>{if(page>0){page--;render()}};
  host.querySelector('.album-next').onclick=()=>{if(page<count-1){page++;render()}};
  host.querySelectorAll('[data-garden]').forEach(b=>{if(b.disabled)return;b.onclick=()=>{const d=GARDEN_REWARDS.find(g=>g.id===b.dataset.garden);if(d&&gardenUnlocked(d,done,preview))onVisit(d)}});
 }
 render();
}
