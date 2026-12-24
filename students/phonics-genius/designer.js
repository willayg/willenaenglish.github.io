/*
 * Phonics Genius — portable Me Designer avatar.
 *
 * Version 1 data: a flat object of preset IDs (version, body, height, face,
 * skin, eyes, iris, mood, hair, hairColor, outfit, outfitColor, feet, animal,
 * accessory). No DOM markup or user-supplied SVG is ever persisted. Every ID is
 * validated before rendering. Compatible games can use renderAvatar(settings)
 * directly in a DOM element, or avatarDataURL(settings) for a canvas Image.
 *
 * Existing Willena Character Runtime provides fixed mascot SVGs; Sprite
 * Studio is an animation editor, and students/avatar.js stores an emoji via a
 * signed-in profile API. This editor follows the existing bold outlined,
 * layered vector style, but stays entirely outside the student account API.
 */
const choice = (id, label, icon) => ({ id, label, icon });
const color = (id, label, value) => ({ id, label, value });
const options = Object.freeze({
  body: [choice('round','Round','●'),choice('slim','Slim','◆'),choice('wide','Wide','■')],
  height: [choice('short','Little','▂'),choice('medium','Medium','▅'),choice('tall','Tall','▇')],
  face: [choice('round','Round','●'),choice('oval','Oval','⬮'),choice('soft','Soft square','▢')],
  skin: [color('peach','Peach','#ffdab7'),color('gold','Golden','#e9b276'),color('tan','Tan','#c68c5c'),color('brown','Brown','#9c603f'),color('dark','Deep brown','#704533'),color('pink','Pink','#ff8fbc'),color('mint','Mint','#89dfc5'),color('lavender','Lavender','#c5b6ff'),color('blue','Blue','#9bd9ff'),color('cream','Cream','#fff1d4')],
  eyes: [choice('sparkle','Sparkly','✦'),choice('round','Round','●'),choice('happy','Happy','⌒'),choice('sleepy','Sleepy','⌣')],
  iris: [color('coffee','Coffee','#4d332a'),color('blue','Blue','#227fbe'),color('green','Green','#318c69'),color('violet','Violet','#7955ad'),color('black','Black','#292236')],
  mood: [choice('smile','Smile','😊'),choice('grin','Big grin','😁'),choice('surprise','Surprise','😮'),choice('cat','Cat smile','😺')],
  hair: [choice('short','Short','✂'),choice('swoop','Swoop','⚡'),choice('long','Long','☾'),choice('buns','Buns','●●'),choice('curly','Curly','☁'),choice('none','No hair','○')],
  hairColor: [color('black','Black','#38293b'),color('brown','Brown','#8e5535'),color('gold','Gold','#f3ba47'),color('red','Red','#e96749'),color('pink','Pink','#ef76aa'),color('blue','Blue','#5488ca'),color('purple','Purple','#9270d7'),color('mint','Mint','#51ba9a'),color('white','White','#fff9e1')],
  outfit: [choice('tee','T-shirt','👕'),choice('dress','Dress','👗'),choice('overalls','Overalls','🧑‍🌾'),choice('hoodie','Hoodie','🧥'),choice('cape','Superhero','🦸')],
  outfitColor: [color('cyan','Cyan','#42d3d4'),color('pink','Pink','#f672ae'),color('purple','Purple','#b18df5'),color('yellow','Yellow','#f9ce58'),color('green','Green','#76ce79'),color('red','Red','#ed6667'),color('blue','Blue','#648ff4'),color('orange','Orange','#ff9c4f'),color('navy','Navy','#51638f'),color('white','White','#fff7e2')],
  feet: [choice('trainers','Trainers','👟'),choice('boots','Boots','🥾'),choice('slippers','Slippers','🩴'),choice('bare','Barefoot','🐾')],
  animal: [choice('human','No ears','🧒'),choice('bunny','Bunny ears','🐰'),choice('fox','Fox ears','🦊'),choice('cat','Cat ears','🐱'),choice('bear','Bear ears','🐻'),choice('fish','Fish fins','🐠'),choice('unicorn','Unicorn','🦄')],
  accessory: [choice('none','Nothing','○'),choice('glasses','Glasses','👓'),choice('bow','Bow','🎀'),choice('crown','Crown','👑'),choice('cap','Cap','🧢'),choice('headphones','Headphones','🎧'),choice('scarf','Scarf','🧣'),choice('backpack','Backpack','🎒')]
});
const presets = {version:1,body:'round',height:'medium',face:'round',skin:'peach',eyes:'sparkle',iris:'coffee',mood:'smile',hair:'swoop',hairColor:'brown',outfit:'tee',outfitColor:'cyan',feet:'trainers',animal:'human',accessory:'none'};
export function defaultAvatar(){return {...presets}}
export function normalizeAvatar(input={}){
 const out=defaultAvatar();
 if(input&&typeof input==='object'&&!Array.isArray(input)){
   for(const field of Object.keys(options)){
     if(options[field].some(v=>v.id===input[field]))out[field]=input[field];
   }
 }
 return out;
}
const pickColor=(field,id)=>options[field].find(v=>v.id===id)?.value||'#fff1d4';
const darken=(hex,f=.75)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*f).toString(16).padStart(2,'0')).join('');
const lighten=(hex)=>'#'+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*.45+255*.55).toString(16).padStart(2,'0')).join('');
const outline='#38263d';
const path=(d,fill='none',stroke=outline,width=3.4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ellipse=(cx,cy,rx,ry,fill,stroke=outline,width=3.4)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const circle=(cx,cy,r,fill,stroke=outline,width=3.2)=>ellipse(cx,cy,r,r,fill,stroke,width);
function earArt(animal,skin,hair){
 if(animal==='bunny')return path('M67 65C45 42 40 7 56 5Q76 0 84 57Z',skin)+path('M69 51Q55 21 59 15Q68 12 77 53Z','#f7a6bb','none',0)+path('M139 59Q145 3 163 8Q182 15 155 70Z',skin)+path('M148 53Q158 10 165 20Q165 35 153 55Z','#f7a6bb','none',0);
 if(animal==='fox'||animal==='cat')return path('M64 69Q49 40 51 15L91 46Z',hair)+path('M62 53L59 29L83 50Z','#f6b1bc','none',0)+path('M131 48L174 15Q177 42 157 71Z',hair)+path('M144 50L166 29L163 55Z','#f6b1bc','none',0);
 if(animal==='bear')return circle(63,48,21,hair)+circle(63,48,12,skin,'none',0)+circle(158,48,21,hair)+circle(158,48,12,skin,'none',0);
 if(animal==='fish')return path('M59 78Q30 51 24 60L34 91L22 109L57 109Z','#f672ae')+path('M166 78Q196 50 200 62L192 91L202 109L165 109Z','#f672ae')+path('M32 71L54 92M193 70L170 93','none','#d64f93',2.6);
 if(animal==='unicorn')return path('M93 46L110 5L127 48Z','#ffcf60')+path('M106 18L116 25M101 30L121 35','none','#d99736',2.5)+path('M65 65L55 34L91 51Z',skin)+path('M135 53L167 34L155 68Z',skin);
 return '';
}
function tailArt(animal,skin,hair,top){
 if(animal==='bunny')return circle(154,186,19,skin);
 if(animal==='fox')return path('M145 192Q180 186 188 151Q206 165 207 185Q205 226 151 227Z',hair)+path('M184 164Q189 154 188 151Q206 165 207 185L195 197Z','#fff2db');
 if(animal==='cat')return path('M147 201Q199 211 192 168Q190 155 197 155Q208 154 207 177Q209 228 145 215Z',hair);
 if(animal==='fish')return path('M149 187Q171 176 199 163L196 184L207 205L177 201L152 206Z','#f672ae');
 if(animal==='unicorn')return path('M150 189Q188 174 199 184Q207 207 195 225Q199 198 180 202L154 214Z',hair)+path('M176 193Q198 187 198 207','none',lighten(top),5);
 return '';
}
function hairBack(h,hc){
 if(h==='long')return path('M55 80Q42 34 85 27Q160 9 175 70L184 164Q171 190 134 152L110 141L76 153Q43 185 38 158Z',hc);
 if(h==='buns')return circle(59,43,24,hc)+circle(163,43,24,hc);
 if(h==='curly')return [ [60,61,24],[80,43,25],[109,37,28],[139,44,28],[161,63,25] ].map(a=>circle(...a,hc)).join('');
 if(h==='short'||h==='swoop')return path('M54 85Q44 40 78 23Q118 10 151 30Q179 38 172 83L154 93L68 94Z',hc);
 return '';
}
function hairFront(h,hc){
 if(h==='short')return path('M57 79Q50 47 79 35Q113 20 144 38Q166 42 167 75Q155 62 146 65Q129 64 123 47Q102 65 91 62L79 74L71 65L63 83Z',hc)+path('M82 43Q94 32 107 34','none',lighten(hc),5);
 if(h==='swoop')return path('M55 78Q51 41 86 31Q123 9 153 29Q172 43 167 74L152 57Q133 78 112 64L126 47Q91 81 68 70L63 85Z',hc)+path('M86 39Q109 21 136 34','none',lighten(hc),5);
 if(h==='long')return path('M55 83Q44 40 85 28Q163 12 174 78L161 105L159 66Q129 64 109 43Q86 70 64 71L60 107Z',hc)+path('M80 39Q104 25 131 35','none',lighten(hc),5);
 if(h==='buns')return path('M56 77Q61 30 111 30Q158 27 167 77L154 65Q131 61 111 43Q98 66 70 73L63 86Z',hc)+path('M73 42Q94 30 108 36','none',lighten(hc),4);
 if(h==='curly')return [[63,66,15],[77,50,16],[94,45,18],[113,44,17],[132,47,18],[151,61,16],[162,75,12]].map(([cx,cy,r])=>circle(cx,cy,r,hc)).join('');
 return '';
}
function eyeArt(a,iris){
 const pairs=[88,137]; let out='';
 if(a.eyes==='happy')return pairs.map(x=>path(`M${x-12} 99Q${x} 84 ${x+12} 99`,'none',outline,4.8)).join('');
 if(a.eyes==='sleepy')return pairs.map(x=>path(`M${x-11} 95Q${x} 105 ${x+11} 95`,'none',outline,4.8)).join('');
 for(const x of pairs){
  const ry=a.eyes==='sparkle'?14:11;
  out+=ellipse(x,96,10.7,ry,'#fffdf7',outline,2.4)+ellipse(x,97,7.5,ry-3.0,iris,outline,1.5)+circle(x-2.6,92,3.4,'white','none',0);
  if(a.eyes==='sparkle')out+=circle(x+3.3,102,1.8,'white','none',0);
 }
 return out;
}
function mouthArt(m){
 if(m==='surprise')return ellipse(112,125,7,10,'#8b4b64',outline,2.8)+ellipse(113,129,3.8,3.2,'#f4a0b2','none');
 if(m==='grin')return path('M99 121Q111 117 125 121Q121 137 111 137Q101 136 99 121Z','#8a415b',outline,2.6)+path('M102 121L122 121L120 126L103 126Z','#fffdf7','none',0)+ellipse(112,133,5.8,2.4,'#f5a0b6','none');
 if(m==='cat')return path('M111 119V123M111 123Q102 132 97 124M111 123Q119 132 126 124','none',outline,3.4);
 return path('M101 120Q111 133 123 120','none',outline,3.4);
}
function headArt(a,skin,hc,iris){
 const face=a.face==='oval'?'M111 48Q160 46 165 97Q169 132 141 149Q112 164 82 148Q55 132 58 98Q61 49 111 48Z':a.face==='soft'?'M66 59Q77 45 111 46Q148 44 161 60Q173 79 169 120Q165 148 137 153L87 153Q60 151 56 124Q51 79 66 59Z':'M111 45Q164 45 171 92Q178 129 154 143Q133 157 111 157Q82 157 63 141Q45 122 52 91Q58 45 111 45Z';
 const ears=a.animal==='human'?ellipse(54,108,12,16,skin)+ellipse(169,108,12,16,skin):'';
 let out=hairBack(a.hair,hc)+earArt(a.animal,skin,hc)+ears+path(face,skin)+path('M65 77Q74 57 94 55','none',lighten(skin),6)+hairFront(a.hair,hc)+eyeArt(a,iris);
 out+=ellipse(74,117,10,5.6,'#ff84a7','none',0)+ellipse(149,117,10,5.6,'#ff84a7','none',0);
 if(['cat','fox','bunny','bear'].includes(a.animal)){
  out+=path('M107 112Q112 108 117 112L112 117Z','#a85369',outline,1.7);
  if(a.animal==='cat'||a.animal==='fox')out+=path('M72 113L57 108M72 121L57 123M151 113L166 108M151 121L166 123','none',outline,2.2);
 } else out+=path('M109 109Q113 107 114 112','none',darken(skin,.6),2.5);
 out+=mouthArt(a.mood);
 return out;
}
function clothing(a,top,skin){
 const shade=darken(top,.77),light=lighten(top);
 let s='';
 if(a.outfit==='cape')s+=path('M69 154Q51 153 39 184L21 224Q52 235 74 210L150 210Q167 233 197 224L184 185Q166 153 150 154Z','#f36b83');
 if(a.accessory==='backpack')s+=path('M65 155Q49 157 44 179L47 205Q53 217 68 213L156 213Q178 215 181 200L178 175Q171 151 156 155Z','#f3b84c')+path('M50 176Q56 171 63 173M160 173Q169 171 176 180','none','#966432',3);
 // Arms with visible hands and sleeves.
 s+=path('M70 167Q51 164 44 183L38 203Q37 214 48 217Q58 220 64 207L83 183Z',skin)+path('M146 167Q167 164 175 183L182 202Q186 214 174 218Q162 220 156 207L137 182Z',skin);
 s+=path('M75 156L62 155Q46 158 43 182L57 188L78 181Z',top)+path('M147 156L161 155Q176 159 180 182L166 189L144 181Z',top);
 if(a.outfit==='dress'){
  s+=path('M80 153L100 152Q111 165 124 152L143 153Q146 172 141 185L167 218Q113 229 55 218L81 185Q77 168 80 153Z',top)+path('M81 185Q111 193 141 185','none',shade,5)+path('M75 213L85 194M146 213L137 194','none',light,3.2);
 }else{
  s+=path('M78 153L101 152Q111 164 123 152L145 153Q154 173 151 200L147 214Q112 222 74 214Q66 185 78 153Z',top)+path('M81 207Q112 213 144 207','none',shade,3);
  if(a.outfit==='hoodie'){
   s+=path('M87 153Q84 144 95 144L111 155L127 144Q139 144 135 154L111 168Z',light)+path('M102 165L102 183M120 165L120 183','none',outline,2.4)+path('M100 192L122 192L133 201Q110 210 89 201Z',shade);
  }else if(a.outfit==='overalls'){
   s+=path('M84 151L93 152L99 171L124 171L131 152L140 152L135 181L144 214Q112 222 77 214L87 181Z','#648ff4')+circle(96,177,3.4,'#ffdb81',outline,1.3)+circle(128,177,3.4,'#ffdb81',outline,1.3)+path('M101 188L123 188L121 200L103 200Z','#87a8f9',outline,2);
  }else if(a.outfit==='cape'){
   s+=path('M111 169L119 181L133 185L123 195L125 209L111 203L98 209L100 195L90 185L104 181Z','#ffde6c',outline,2.2);
  }else{
   s+=path('M111 176L115 184L125 185L118 191L120 201L111 196L103 201L105 191L98 185L107 184Z','#fff3ce',outline,1.7);
  }
 }
 if(a.accessory==='scarf')s+=path('M80 153Q111 166 142 153L143 164Q114 179 79 164Z','#f672ae')+path('M127 166L140 168L144 196L134 190L126 196Z','#f672ae');
 if(a.accessory==='backpack')s+=path('M84 155L91 157L87 190L79 190ZM137 155L144 157L150 190L142 190Z','#f3b84c',outline,2.4);
 return s;
}
function footwear(a,skin,top){
 const dark=darken(top,.68),light=lighten(top);
 let out=path('M80 207L109 207L109 239L83 239Z',skin)+path('M114 207L143 207L140 239L114 239Z',skin);
 if(a.outfit!=='dress')out+=path('M78 205L145 205L145 223L114 226L111 215L108 226L79 223Z',a.outfit==='overalls'?'#648ff4':'#5f6b9a');
 if(a.feet==='bare')return out+ellipse(89,243,19,9,skin)+ellipse(133,243,19,9,skin);
 if(a.feet==='boots')return out+path('M79 223L107 223L111 248L70 248Q67 237 79 234Z',dark)+path('M115 223L143 223L143 234Q155 237 154 248L113 248Z',dark)+path('M76 225L106 225M117 225L145 225','none',light,4.5);
 if(a.feet==='slippers')return out+path('M76 237Q89 232 108 237L108 249L68 249Q68 242 76 237Z',light)+path('M114 237Q135 232 147 237Q155 242 155 249L114 249Z',light)+circle(86,239,4.5,'#f672ae','none',0.1)+circle(135,239,4.5,'#f672ae','none',0.1);
 return out+path('M79 232L106 232L110 248L67 248Q66 238 79 232Z',top)+path('M116 232L143 232Q157 238 155 248L113 248Z',top)+path('M69 247L109 247M114 247L154 247','none','#fff7e1',4.4)+path('M82 235L99 235M122 235L140 235','none','#fff7e1',3);
}
function accessoryArt(a,top){
 if(a.accessory==='glasses')return ellipse(88,96,18,17,'none',outline,4)+ellipse(137,96,18,17,'none',outline,4)+path('M106 96Q112 90 119 96M54 92L69 95M155 95L170 92','none',outline,3.7);
 if(a.accessory==='bow')return path('M143 49Q124 30 119 43L120 61L139 56L158 63L161 40Q157 33 143 49Z','#f672ae')+circle(141,52,7,'#f9cc54',outline,2.5);
 if(a.accessory==='crown')return path('M75 50L72 24L92 38L111 18L132 38L152 24L148 50Z','#f9ce58')+circle(111,42,5,'#f672ae',outline,1.6);
 if(a.accessory==='cap')return path('M55 75Q56 27 111 28Q158 26 171 68L171 75Z',top)+path('M57 75Q125 63 171 71Q194 75 188 83Q167 94 119 83L58 83Z',darken(top,.75))+path('M110 31Q118 46 118 67','none',lighten(top),3);
 if(a.accessory==='headphones')return path('M54 96Q41 27 111 26Q182 27 171 96','none',outline,8)+path('M54 96Q41 27 111 26Q182 27 171 96','none',top,5)+ellipse(56,105,12,20,top)+ellipse(168,105,12,20,top)+path('M51 97L51 112M173 97L173 112','none',lighten(top),4);
 return '';
}
export function renderAvatar(settings={}){
 const a=normalizeAvatar(settings);
 const skin=pickColor('skin',a.skin),hc=pickColor('hairColor',a.hairColor),top=pickColor('outfitColor',a.outfitColor),iris=pickColor('iris',a.iris);
 const sx={round:1,slim:.85,wide:1.12}[a.body],sy={short:.78,medium:1,tall:1.16}[a.height];
 const ts=(1-sx)*111,ty=(1-sy)*249,shift=(1-sy)*94; // fixed ground contact; head tracks torso
 return `<svg class="pg-avatar-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 224 282" aria-hidden="true" focusable="false">
 <g stroke-linecap="round" stroke-linejoin="round">
 <ellipse cx="111" cy="253" rx="63" ry="7" fill="#38263d" opacity=".13"/>
 <g transform="translate(${ts.toFixed(2)} ${ty.toFixed(2)}) scale(${sx} ${sy})">
 ${tailArt(a.animal,skin,hc,top)}
 ${footwear(a,skin,top)}
 ${path('M96 145L127 145L127 161Q112 171 96 161Z',skin)}
 ${clothing(a,top,skin)}
 </g>
 <g transform="translate(0 ${(shift*.87).toFixed(2)})">${headArt(a,skin,hc,iris)}${accessoryArt(a,top)}</g></g></svg>`;
}
export function avatarDataURL(settings){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(renderAvatar(settings))}

const categories = [
 ['body','Body','🧍',['body','height']],
 ['face','Face','😊',['face','skin','eyes','iris','mood']],
 ['hair','Hair','💇',['hair','hairColor']],
 ['clothes','Clothes','👕',['outfit','outfitColor','feet']],
 ['animal','Animal','🐾',['animal']],
 ['extra','Extras','👑',['accessory']]
];
const fieldLabels={body:'Shape',height:'Height',face:'Head',skin:'Skin colour',eyes:'Eyes',iris:'Eye colour',mood:'Smile',hair:'Hair style',hairColor:'Hair colour',outfit:'Outfit',outfitColor:'Outfit colour',feet:'Shoes',animal:'Animal features',accessory:'Accessories'};
const titleCSS=`
.pg-design{--pgd-ink:#38263d;--pgd-cyan:#4cd2d0;--pgd-pink:#ff67ad;--pgd-muted:#6c667a;color:var(--pgd-ink);font:inherit;width:100%;box-sizing:border-box;max-width:1060px;margin:0 auto;padding:clamp(10px,2.4vw,24px)}
.pg-design *{box-sizing:border-box}
.pg-design button{font:inherit;color:inherit;cursor:pointer;border:0;min-height:48px;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.pg-design button:focus-visible{outline:4px solid #684ec8;outline-offset:3px}
.pg-design .pgd-heading{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px}
.pg-design .pgd-heading h2{font-size:clamp(22px,4vw,36px);margin:0;line-height:1.1;color:#38263d}
.pg-design .pgd-heading p{font-size:clamp(11px,2.6vw,15px);margin:4px 0 0;color:var(--pgd-muted)}
.pg-design .pgd-back{border:2px solid #e6e0ee;background:#fff;border-radius:22px;padding:0 14px;font-size:clamp(14px,3vw,17px);font-weight:800;flex:none}
.pg-design .pgd-layout{display:grid;grid-template-columns:minmax(240px,.86fr) minmax(0,1.14fr);gap:14px;align-items:start}
.pg-design .pgd-preview{background:linear-gradient(160deg,#dff7f4,#fce5f2 72%);border:3px solid white;border-radius:30px;box-shadow:0 7px 0 #d3ece9;display:grid;grid-template-rows:1fr auto;min-height:340px;position:relative;overflow:hidden}
.pg-design .pgd-stage{position:relative;display:grid;place-items:center;min-height:270px;padding:14px 16px 0;background:radial-gradient(ellipse 160px 100px at 50% 83%,#fff8 0 50%,transparent 70%)}
.pg-design .pgd-stage:before,.pg-design .pgd-stage:after{content:'✦';position:absolute;color:#fff;top:10%;font-size:34px;left:8%;pointer-events:none;opacity:.85;text-shadow:0 2px 0 #bcf0eb}
.pg-design .pgd-stage:after{left:auto;right:8%;top:30%;font-size:24px}
.pg-design .pgd-avatar{width:100%;max-width:280px;aspect-ratio:224/282;display:grid;place-items:center;filter:drop-shadow(0 8px 5px #38263d22)}
.pg-design .pgd-avatar svg{display:block;width:100%;height:100%}
.pg-design .pgd-preview-footer{padding:10px;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:#fffaf8cc;border-top:2px solid #fff}
.pg-design .pgd-preview-footer button{padding:0 12px;border:2px solid #d9d4e6;border-radius:18px;background:white;display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:14px;font-weight:800}
.pg-design .pgd-preview-footer .pgd-save{border-color:#25aaa8;background:#49d3d0;box-shadow:0 3px 0 #25aaa8;color:#183f48}
.pg-design .pgd-controls{padding:12px;background:#fff;border:2px solid #eae0f0;border-radius:24px;box-shadow:0 5px 0 #ecdae9;min-width:0}
.pg-design .pgd-tabs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin-bottom:12px}
.pg-design .pgd-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;background:#f7f3fb;border:2px solid #eee6f5;min-height:62px;border-radius:14px;font-size:12px;font-weight:800;padding:5px 2px;white-space:nowrap}
.pg-design .pgd-tab .pgd-icon{font-size:25px;line-height:1}
.pg-design .pgd-tab[aria-selected="true"]{background:#e1f9f7;border-color:#40c6c2;box-shadow:0 3px 0 #b9ebe7}
.pg-design .pgd-group{margin:0 0 13px;min-width:0}
.pg-design .pgd-group h3{font-size:14px;margin:0 0 6px;line-height:1.2}
.pg-design .pgd-options{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:7px}
.pg-design .pgd-option{min-height:68px;border-radius:14px;border:2px solid #e5dced;background:#fbf8fd;display:grid;place-items:center;gap:2px;padding:5px 3px;color:var(--pgd-ink);font-size:11px;font-weight:750;text-align:center;line-height:1.1}
.pg-design .pgd-option[aria-pressed="true"]{border-color:#df4e94;background:#ffecf5;box-shadow:0 3px 0 #f9bddd}
.pg-design .pgd-option .pgd-symbol{display:grid;place-items:center;min-width:34px;font-size:27px;line-height:1.1}
.pg-design .pgd-option .pgd-swatch{width:31px;height:31px;border:2px solid #38263d33;border-radius:50%;display:block}
.pg-design .pgd-option .pgd-sample{display:block;width:38px;height:47px}
.pg-design .pgd-option .pgd-sample svg{width:100%;height:100%;display:block}
.pg-design .pgd-notice{min-height:18px;display:block;font-weight:700;font-size:12px;color:#277875;padding:3px 6px;text-align:center}
@media(max-width:700px){.pg-design .pgd-layout{grid-template-columns:1fr}.pg-design .pgd-preview{min-height:0;grid-template-rows:auto auto;grid-template-columns:1fr}.pg-design .pgd-stage{min-height:0;padding:5px}.pg-design .pgd-avatar{width:min(46vw,174px)}.pg-design .pgd-preview-footer{padding:6px}.pg-design .pgd-controls{padding:8px}.pg-design .pgd-tab{min-height:57px}.pg-design .pgd-options{grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}.pg-design .pgd-option{min-height:66px}}
@media(max-width:360px){.pg-design .pgd-tab{font-size:10px;min-height:55px}.pg-design .pgd-tab .pgd-icon{font-size:22px}.pg-design .pgd-tabs{gap:3px}.pg-design .pgd-options{grid-template-columns:repeat(auto-fit,minmax(57px,1fr))}.pg-design .pgd-back{padding:0 7px}}
@media(prefers-reduced-motion:no-preference){.pg-design .pgd-option:active,.pg-design .pgd-tab:active{transform:translateY(2px)}}
`;
export function mountDesigner(root,ctx={}){
 if(!root||typeof root.replaceChildren!=='function')throw new TypeError('Designer root required');
 let state=normalizeAvatar(ctx.profile?.avatar),active='body',alive=true;
 const shell=document.createElement('section');shell.className='pg-design';
 shell.innerHTML=`<style>${titleCSS}</style><header class="pgd-heading"><div><h2>Me Designer</h2><p>Make your own character!</p></div><button type="button" class="pgd-back" data-action="back" aria-label="Go back">← Home</button></header><div class="pgd-layout"><div class="pgd-preview"><div class="pgd-stage"><div class="pgd-avatar" aria-label="Your character preview"></div></div><footer class="pgd-preview-footer"><button type="button" data-action="random" aria-label="Surprise me, random avatar">🎲 Surprise</button><button type="button" data-action="reset" aria-label="Reset character">↻ Reset</button><button type="button" class="pgd-save" data-action="save" aria-label="Save character and return home">✓ Done!</button></footer></div><div class="pgd-controls"><nav class="pgd-tabs" role="tablist" aria-label="Customise character"></nav><div class="pgd-panel" role="tabpanel"></div><span class="pgd-notice" role="status" aria-live="polite"></span></div></div>`;
 root.replaceChildren(shell);
 const select=(s)=>shell.querySelector(s);
 const status=(s)=>{if(alive)select('.pgd-notice').textContent=s};
 function persist() {
  try{const result=ctx.saveAvatar?.({...state});if(result&&typeof result.then==='function')result.catch(()=>status('Could not save yet. Try again.'));else status('Saved ✓');}
  catch{status('Could not save yet. Try again.')}
 }
 function renderPreview(){select('.pgd-avatar').innerHTML=renderAvatar(state)}
 function renderTabs(){
  select('.pgd-tabs').innerHTML=categories.map(([id,label,icon])=>`<button class="pgd-tab" type="button" role="tab" data-tab="${id}" aria-selected="${id===active}" aria-label="${label}"><span class="pgd-icon" aria-hidden="true">${icon}</span>${label}</button>`).join('');
 }
 function renderPanel(){
  const category=categories.find(c=>c[0]===active)||categories[0];
  select('.pgd-panel').innerHTML=category[3].map(field=>`<section class="pgd-group"><h3>${fieldLabels[field]}</h3><div class="pgd-options">${options[field].map(o=>{
    const mini=['body','height','face','eyes','mood','hair','outfit','feet','animal','accessory'].includes(field);
    const art=o.value?`<span class="pgd-swatch" style="background:${o.value}" aria-hidden="true"></span>`:mini?`<span class="pgd-sample" aria-hidden="true">${renderAvatar({...state,[field]:o.id})}</span>`:`<span class="pgd-symbol" aria-hidden="true">${o.icon}</span>`;
    return `<button type="button" class="pgd-option" data-field="${field}" data-choice="${o.id}" aria-label="${o.label}" aria-pressed="${state[field]===o.id}">${art}<span>${o.label}</span></button>`;
   }).join('')}</div></section>`).join('');
 }
 function redraw({focusField,focusChoice}={}){
  renderPreview();renderPanel();
  if(focusField&&focusChoice){const node=[...shell.querySelectorAll('[data-field]')].find(b=>b.dataset.field===focusField&&b.dataset.choice===focusChoice);node?.focus({preventScroll:true})}
 }
 function onClick(e){
  const target=e.target.closest('button');if(!target||!shell.contains(target))return;
  const {tab,field,choice,action}=target.dataset;
  if(tab&&categories.some(c=>c[0]===tab)){active=tab;renderTabs();renderPanel();return}
  if(field&&options[field]?.some(o=>o.id===choice)){state={...state,[field]:choice};redraw({focusField:field,focusChoice:choice});persist();return}
  if(action==='random'){const next=defaultAvatar();for(const f of Object.keys(options)){next[f]=options[f][Math.floor(Math.random()*options[f].length)].id}state=next;redraw();persist();}
  if(action==='reset'){state=defaultAvatar();redraw();persist();}
  if(action==='save'){persist();ctx.back?.()}
  if(action==='back')ctx.back?.();
 }
 shell.addEventListener('click',onClick);renderTabs();renderPanel();renderPreview();
 return ()=>{alive=false;shell.removeEventListener('click',onClick);if(root.contains(shell))shell.remove()};
}
