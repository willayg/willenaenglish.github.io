// A completed door is a window, not a medal or a check box. Paint small
// living world views from vector silhouettes and the existing botanical art.
// The cached tile is independent of label, animation and child profile.
import * as forest from './forest-growth.js?v=chamberbotany2';
import * as river from './river-world.js?v=chamberbotany2';
const cache=new Map(),radianceCache=new Map(),W=220,H=250;
const rng=n=>{const v=Math.sin(n*123.71+3.91)*43758.5453;return v-Math.floor(v)};
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const ell=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.283);g.fillStyle=c;g.fill()};
const gradient=(g,x,y,X,Y,stops)=>{let a=g.createLinearGradient(x,y,X,Y);for(const [n,c] of stops)a.addColorStop(n,c);return a};
function light(g,x,y,r,c){let v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c+'c4');v.addColorStop(.38,c+'55');v.addColorStop(1,c+'00');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)}
const palette={
 forest:['#3d486d','#f1a5b0','#e9d7a5','#739790','#9acdb1','#e99ab7','#395c69','forest'],
 river:['#966b83','#f8cd96','#ffe2aa','#bd8a6d','#7fb99d','#a6e0d1','#466d6e','river'],
 'short-a':['#628a9b','#f2d8ab','#ffe5b0','#7d9e81','#8ab388','#f0c697','#4b766d','orchard'],
 'short-e':['#6f568e','#e1b2d3','#ffdfb0','#987ba8','#8898b0','#f5afe1','#57587f','fungus'],
 'short-i':['#486a9e','#b6e1ef','#e9f9eb','#8db9ce','#bde5e8','#95ecff','#4f8096','ice'],
 'short-o':['#a65761','#ffc17d','#ffe5a9','#bd795c','#dfaa7a','#ffd29f','#865468','ember'],
 'short-u':['#55548b','#c0b8e6','#fff0c8','#8989bb','#a8bfd2','#eac2ff','#5a6891','moon'],
 frozen:['#45648d','#d6edf0','#fff5cf','#8eb4cb','#b9e7dc','#c9ecff','#557f90','ice'],
 'long-a':['#392c63','#936fbe','#efd7ff','#69548c','#ab8ed3','#d9aeff','#434970','crystal'],
 'long-i':['#26505c','#76b3a2','#daf6b9','#467e77','#85d5aa','#c2ffd6','#315967','crystal'],
 'long-o':['#452c49','#ba6e61','#ffdd99','#80515a','#db896e','#ffc098','#633d4e','lava'],
 'long-u':['#2c426e','#77b4d5','#e3fbff','#496e99','#8bd9f2','#b3faff','#375b82','crystal'],
 bridge:['#8e737d','#f7c795','#ffebbb','#ad997b','#7fb8a0','#c0e8c8','#486f6b','bridge'],
 'lost-isles':['#386b82','#9bded0','#f9e1bc','#5c9184','#c7e4bd','#a9f8df','#32606a','bridge'],
 tombs:['#58517e','#c5a5ce','#ffdbad','#756486','#e1a9c2','#f6d2b6','#4c4e77','tomb'],
 'echo-long':['#555b7d','#cfb19e','#ffe6b3','#707988','#bba58b','#f1d59a','#3e5c70','temple'],
 whisper:['#405e6e','#a2c9af','#e3f7c3','#587f7c','#a4cfa2','#f0aac8','#40596b','fungus'],
 windcliff:['#5b86a3','#d6e9d4','#fff1bd','#759cb1','#b8d0be','#e5f5dd','#506e8d','wind'],
 alien:['#88567b','#f0b1a4','#ffddb3','#a87991','#dca2a0','#eeecb6','#634b70','alien'],
 'echo-review':['#4f587a','#c5b0a6','#ffddab','#71848b','#a7c3a6','#efc5a7','#395968','temple'],
 alphabet:['#596482','#f2c89c','#fff1c1','#8e9d84','#a4cf9f','#f4a8b5','#436f73','alphabet'],
 short:['#63849a','#ffd1aa','#fff2c8','#8ea4a0','#9ad4bc','#ffcfae','#496c7d','orchard'],
 long:['#3d3768','#8a9acb','#d9f6ef','#6b729d','#8fdaab','#f0bdff','#44547f','crystal'],
 clusters:['#4e6683','#d4b0bc','#f9e5b1','#8294a2','#accbb5','#e5bcce','#47657d','fungus'],
 more:['#976b79','#f0c38b','#ffe8bb','#ad826f','#e0bc88','#ffdda4','#74566a','temple']
};
function flower(g,x,y,size,seed){if(forest.forestFlower){forest.forestFlower(g,x,y,size,seed,true);return}for(let j=0;j<5;j++){let a=j*6.283/5;ell(g,x+Math.cos(a)*size*.55,y+Math.sin(a)*size*.55,size*.52,size*.52,['#f7b1bf','#fbdca2','#b9e9c5'][seed%3])}ell(g,x,y,size*.25,size*.25,'#ffe7b5')}
function grove(g,x,y,h,w,p,seed,fruit=false){
 g.save();g.translate(x,y);g.scale(w,h);path(g,'M-.31 .02Q-.11 -.11 -.13 -.31L-.18 -.54Q-.36 -.62 -.51 -.82L-.48 -.87Q-.29 -.71 -.15 -.67Q-.13 -.83 -.2 -.98L-.1 -.98Q-.04 -.8 .02 -.72Q.16 -.8 .23 -.98L.31 -.95Q.27 -.74 .09 -.63Q.34 -.69 .46 -.88L.52 -.84Q.4 -.61 .15 -.53Q.2 -.31 .1 -.12Q.19 -.04 .36 .02Q.2 .06 .04 .01Q-.14 .05 -.31 .02Z',p[6]);line(g,'M-.13 -.02Q-.05 -.29 -.08 -.52Q-.09 -.72 -.11 -.88','#bed7b7aa',.018);g.restore();
 for(const [xx,yy,ang,len] of [[-.47,-.84,-.85,.33],[-.13,-.96,-.2,.36],[.27,-.96,.32,.31],[.49,-.84,.82,.28],[-.26,-.70,-.88,.24],[.22,-.66,.9,.25]]){
  const a=x+xx*w,b=y+yy*h;
  if(forest.forestShoot){for(let j=0;j<3;j++)forest.forestShoot(g,a,b,ang+(j-1)*.5,h*len*.78,Math.floor(seed+j*37+a*2),13,{flower:j===1,small:false})}
  else{ell(g,a,b,w*.2,h*.09,p[4]);flower(g,a,b,4,seed)}
  if(fruit){for(let k=0;k<3;k++)ell(g,a+(rng(seed+k)-.5)*20,b-8-rng(k+seed+3)*12,3,3,'#edaa68')}
 }
}
function fir(g,x,y,h,p,seed){line(g,'M'+x+' '+y+'v-'+h,p[6],3);for(let j=0;j<4;j++){let yy=y-h+j*h*.22,w=h*(.17+j*.075);path(g,'M'+x+' '+yy+'Q'+(x-w*.55)+' '+(yy+h*.2)+' '+(x-w)+' '+(yy+h*.33)+'Q'+x+' '+(yy+h*.27)+' '+(x+w)+' '+(yy+h*.33)+'Q'+(x+w*.5)+' '+(yy+h*.2)+' '+x+' '+yy+'Z',j%2?p[4]:p[6]);line(g,'M'+(x-w*.75)+' '+(yy+h*.29)+'Q'+x+' '+(yy+h*.23)+' '+(x+w*.58)+' '+(yy+h*.31),'#effdf0aa',2)}}
function mushroom(g,x,y,w,h,p,seed,alien=false){const top=y-h;let a=x+(rng(seed)-.5)*w*.22;
 path(g,'M'+(x-w*.13)+' '+y+'Q'+(x-w*.01)+' '+(y-h*.52)+' '+(a-w*.12)+' '+top+'H'+(a+w*.12)+'Q'+(x+w*.03)+' '+(y-h*.42)+' '+(x+w*.15)+' '+y+'Z',gradient(g,x-w*.15,0,x+w*.15,0,[[0,p[6]],[.55,p[3]],[1,p[6]]]));
 if(alien){path(g,'M'+(a-w*.6)+' '+top+'Q'+(a-w*.5)+' '+(top-w*.43)+' '+a+' '+(top-w*.57)+'Q'+(a+w*.63)+' '+(top-w*.56)+' '+(a+w*.6)+' '+top+'Q'+a+' '+(top+w*.29)+' '+(a-w*.6)+' '+top+'Z',p[5]);light(g,a,top,w*.57,p[5])}
 else{path(g,'M'+(a-w*.63)+' '+top+'Q'+(a-w*.33)+' '+(top-w*.55)+' '+a+' '+(top-w*.53)+'Q'+(a+w*.39)+' '+(top-w*.52)+' '+(a+w*.64)+' '+top+'Q'+a+' '+(top+w*.2)+' '+(a-w*.63)+' '+top+'Z',gradient(g,0,top-w*.53,0,top+w*.1,[[0,p[2]],[.28,p[5]],[1,p[3]]]));line(g,'M'+(a-w*.55)+' '+top+'Q'+a+' '+(top+w*.12)+' '+(a+w*.55)+' '+top,p[2],1.8)}
 for(let j=0;j<5;j++){let xx=a+(rng(seed+j*7)-.5)*w*.85,yy=top-(.1+rng(seed+13*j)*.28)*w;ell(g,xx,yy,1.5+rng(j)*1.8,1.6,p[2]+'aa')}}
function peak(g,x,y,w,h,c,shade,snow=false){path(g,'M'+(x-w)+' '+y+'L'+(x-w*.4)+' '+(y-h*.68)+'L'+x+' '+(y-h)+'L'+(x+w*.25)+' '+(y-h*.72)+'L'+(x+w)+' '+y+'Z',c);path(g,'M'+x+' '+(y-h)+'L'+(x+w*.25)+' '+(y-h*.72)+'L'+(x+w)+' '+y+'H'+(x+w*.19)+'Z',shade);if(snow)path(g,'M'+(x-w*.4)+' '+(y-h*.68)+'L'+x+' '+(y-h)+'L'+(x+w*.25)+' '+(y-h*.72)+'L'+(x+w*.38)+' '+(y-h*.53)+'L'+x+' '+(y-h*.66)+'L'+(x-w*.16)+' '+(y-h*.52)+'Z','#ebf7ed')}
function crystal(g,x,y,w,h,c,p,tilt=0){g.save();g.translate(x,y);g.rotate(tilt);light(g,0,-h*.6,h*.9,c);path(g,'M'+(-w*.46)+' 0L'+(-w*.53)+' '+(-h*.65)+'L0 '+(-h)+'L'+(w*.48)+' '+(-h*.65)+'L'+(w*.45)+' 0Z',gradient(g,-w*.5,-h,w*.55,0,[[0,'#effff1'],[.32,c],[1,p[6]]]));path(g,'M0 '+(-h)+'L'+(w*.48)+' '+(-h*.65)+'L'+(w*.45)+' 0H0Z',p[3]+'a0');line(g,'M'+(-w*.5)+' '+(-h*.65)+'L0 '+(-h)+'L'+(w*.48)+' '+(-h*.65),p[2],1);g.restore()}
function ruin(g,x,y,w,h,p){let d='M'+(x-w/2)+' '+y+'V'+(y-h*.64)+'Q'+(x-w*.5)+' '+(y-h*.93)+' '+x+' '+(y-h)+'Q'+(x+w*.5)+' '+(y-h*.93)+' '+(x+w/2)+' '+(y-h*.64)+'V'+y+'Z';path(g,d,p[3]);line(g,d,p[4],2);path(g,'M'+(x-w*.27)+' '+y+'V'+(y-h*.6)+'Q'+x+' '+(y-h*.91)+' '+(x+w*.27)+' '+(y-h*.6)+'V'+y+'Z',p[6]);light(g,x,y-h*.61,w*.6,p[2]);ell(g,x,y-h*.6,6,14,p[2]);for(let j=1;j<5;j++){let yy=y-j*h*.14;line(g,'M'+(x-w*.5)+' '+yy+'h'+(w*.23)+'M'+(x+w*.27)+' '+yy+'h'+(w*.23),p[4]+'aa',.8)}}
function artFor(id){
 if(cache.has(id))return cache.get(id);
 const p=palette[id]||palette.forest,kind=p[7],canvas=document.createElement('canvas');canvas.width=W*1.5;canvas.height=H*1.5;const g=canvas.getContext('2d');g.scale(1.5,1.5);
 g.fillStyle=gradient(g,0,0,0,H,[[0,p[0]],[.60,p[1]],[1,p[4]]]);g.fillRect(0,0,W,H);light(g,108,78,87,p[2]);ell(g,108,78,22,22,p[2]+'da');
 // The eye is led from the stone rim into layers of scenery and a lit focal point.
 path(g,'M0 151Q25 99 58 122Q82 85 115 123Q145 92 174 115Q202 95 220 140V250H0Z',p[3]);path(g,'M0 177Q45 139 83 158T147 150Q178 143 220 166V250H0Z',p[4]);
 if(['forest','orchard','alphabet'].includes(kind)){
  grove(g,23,200,174,100,p,41,kind==='orchard');grove(g,191,198,169,96,p,83,kind==='orchard');
  if(kind==='alphabet'){peak(g,178,177,77,121,p[3],p[6]);path(g,'M161 94Q170 97 177 93L173 160Q179 184 165 197H155Q161 170 158 146Z','#b3f0dd')}
  else grove(g,106,181,115,70,p,22,kind==='orchard');
  path(g,'M0 205Q46 180 90 197Q132 219 220 195V250H0Z',p[6]);path(g,'M0 196Q42 190 89 202Q145 219 220 198L220 207Q133 230 85 211Q31 198 0 206Z',p[4]);for(let j=0;j<12;j++){let x=4+j*19,y=200+rng(j)*9;if(forest.forestTuft)forest.forestTuft(g,x,y,.7,j,13);if(j%3===0)flower(g,x,y-5,4,j)}
 }else if(['river','bridge','ember'].includes(kind)){
  peak(g,19,194,96,165,p[3],p[6]);peak(g,210,200,90,163,p[3],p[6]);line(g,'M0 113Q30 121 60 113M160 119Q187 124 220 114',p[2]+'75',2);
  if(kind!=='ember'){path(g,'M163 65L184 64Q175 104 179 138Q182 164 168 181Q156 196 183 216L137 225Q128 210 146 187Q158 166 158 133Z',gradient(g,163,63,163,220,[[0,'#e2fff0'],[.5,'#84d8d0'],[1,'#4fa8b2']]));path(g,'M0 196Q55 180 102 191Q143 205 220 185V250H0Z',gradient(g,0,180,0,245,[[0,'#b5f1d4'],[.55,'#69bcb4'],[1,p[6]]]));for(let i=0;i<4;i++)line(g,'M'+(153+i*5)+' 72q-3 46 -1 75t-8 55','#edf9dfaa',1);
   if(kind==='bridge'){line(g,'M-6 156Q107 248 226 156','#476b53',8);for(let j=0;j<10;j++){let x=-4+j*24,y=157+80*Math.sin(j*Math.PI/9);path(g,'M'+(x-13)+' '+(y-8)+'l25 -3 4 12 -25 4Z','#e0b58c');line(g,'M'+(x-10)+' '+(y-6)+'l20 -2','#ffe7b3',1.4)}}
   for(let i=0;i<9;i++){let x=5+i*25;if(river.riverPlant)river.riverPlant(g,x,190+(i%3)*4,i,13,.57)}
  }else{path(g,'M0 193Q70 181 125 201Q172 210 220 185V250H0Z',p[6]);for(let i=0;i<5;i++)line(g,'M'+(23+i*40)+' 140l-12 16 7 10 -8 20',p[5]+'99',2)}
 }else if(['ice','moon','wind'].includes(kind)){
  peak(g,25,192,102,154,p[3],p[6],kind==='ice');peak(g,140,192,92,161,p[4],p[3],kind==='ice');peak(g,221,198,85,126,p[3],p[6],kind==='ice');
  if(kind==='ice'){fir(g,19,209,92,p,10);fir(g,192,202,79,p,20);path(g,'M0 205Q62 193 111 207Q169 218 220 198V250H0Z','#9ed5d9');line(g,'M0 207Q40 199 90 213T220 206','#effff3',4)}
  else if(kind==='wind'){for(let j=0;j<3;j++)line(g,'M'+(10+j*33)+' '+(95+j*22)+'q42 -12 83 1t47 0',p[2]+'c0',2.1);path(g,'M103 123l13 -15 11 15 -13 18Z','#ffd9ae');line(g,'M114 141q-12 25 9 28','#fff1bc',1)}
  else{for(let j=0;j<8;j++)ell(g,24+rng(j)*170,25+rng(j+3)*108,1.5,1.5,'#fff2cd');path(g,'M0 211Q60 180 110 212T220 200V250H0Z',p[6])}
 }else if(['crystal','lava'].includes(kind)){
  path(g,'M0 0H220V95L193 81 181 42 156 66 144 20 115 43 99 13 79 54 49 28 31 93 0 81Z',p[6]);path(g,'M0 184Q48 173 102 192Q155 203 220 179V250H0Z',gradient(g,0,180,0,245,[[0,p[4]],[.4,p[5]],[1,p[6]]]));for(let j=0;j<6;j++)line(g,'M'+(j*34)+' '+(196+j%3*8)+'q14 -2 27 0',p[2]+'99',1.6);
  if(kind==='lava'){for(let j=0;j<4;j++){let x=12+j*61;line(g,'M'+x+' 82l-11 23 8 16 -10 23 23 33',p[5]+'99',5);line(g,'M'+x+' 82l-11 23 8 16 -10 23 23 33',p[2],1.6)}for(let j=0;j<3;j++)line(g,'M'+(89+j*18)+' 198q-17 -20 0 -39t1 -30','#f8d9c0aa',2)}
  else{for(let j=0;j<8;j++){let x=j<4?8+j*22:148+(j-4)*22;crystal(g,x,205-(j%2)*12,17+j%3*5,43+rng(j+9)*69,p[5],p,(rng(j+4)-.5)*.27)}
   if(id==='long-u'){path(g,'M103 57L119 57Q115 104 123 133Q114 166 132 194L92 200Q96 183 99 159Q104 121 103 57Z','#b8f1ef');for(let i=0;i<4;i++)line(g,'M'+(104+i*3)+' 62v113','#ffffff99',1)}
   else{path(g,'M83 195Q97 192 111 195T139 194L145 199Q110 207 78 201Z','#c89b74');line(g,'M79 200Q112 207 145 199',p[2],1.1)}}
 }else if(['fungus','alien'].includes(kind)){
  mushroom(g,24,195,80,132,p,15,kind==='alien');mushroom(g,188,197,73,141,p,22,kind==='alien');mushroom(g,104,194,69,96,p,39,kind==='alien');
  path(g,'M0 203Q58 190 102 207T220 194V250H0Z',p[6]);for(let i=0;i<10;i++){let x=8+i*23,y=200+(i%3)*3;light(g,x,y-13,15,p[5]);flower(g,x,y-5,3.5,i)}
 }else{ruin(g,40,201,69,118,p);ruin(g,175,200,73,126,p);ruin(g,109,196,90,154,p);path(g,'M0 207Q61 197 109 208T220 202V250H0Z',p[6]);for(let j=0;j<5;j++){let x=20+j*49;light(g,x,174,21,p[2]);crystal(g,x,200,10,22,p[5],p,.08)}}
 // Small airborne glints. These are scene lighting, not completion confetti.
 for(let i=0;i<16;i++){let x=13+rng(i*3)*194,y=24+rng(i*7+4)*173;ell(g,x,y,1.2+rng(i)*.65,1.2+rng(i)*.65,p[2]+'b8')}
 cache.set(id,canvas);return canvas
}
export function portalLabelRows(label,large=false){
 if(label==='a–e · ee · oa')return ['a–e','ee · oa'];
 if(label==='sh · bl · str')return ['sh · bl','str'];
 if(label==='igh · ar · ow')return ['igh · ar','ow'];
 if(label==='a e i o u'&&large)return ['a e i','o u'];
 return [label]
}
export function paintPortalLabel(g,label,rx,ry,{y=0,large=false,alpha=1,outline=false}={}){
 const rows=portalLabelRows(label,large);if(!label)return;
 g.save();g.globalAlpha*=alpha;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 for(let i=0;i<rows.length;i++){const row=rows[i],dy=y+(i-(rows.length-1)/2)*Math.min(34,ry*.46),available=rx*1.86*Math.sqrt(Math.max(.22,1-(dy/ry)**2));let size=Math.min(rows.length>1?34:39,rx*1.55/(row.length*.56));g.font='700 '+Math.round(size)+'px Poppins,Arial,sans-serif';const width=g.measureText(row).width;if(width>available){size=Math.max(13,size*available/width);g.font='700 '+Math.floor(size)+'px Poppins,Arial,sans-serif'};if(outline){g.lineWidth=3.75;g.strokeStyle='#20394fd9';g.strokeText(row,0,dy)}g.fillStyle='#fff6d9';g.fillText(row,0,dy)}
 g.restore()
}
// rx/ry are the actual inside dimensions; no separate badge covers the art.
// An actual closed iris, illuminated when the world is completed.
// The miniature realm artwork is retained for future previews but is
// deliberately not shown on the door itself.
export function paintAwakenedPortal(g,id,label,rx,ry,u=0){
 const p=palette[id]||palette.forest;
 g.save();g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.clip();
 g.scale(rx,ry);
 const inner=g.createRadialGradient(0,0,.03,0,0,1);inner.addColorStop(0,p[5]);inner.addColorStop(.32,p[4]);inner.addColorStop(.77,p[3]);inner.addColorStop(1,p[6]);g.fillStyle=inner;g.fillRect(-1,-1,2,2);
 // Bright living iris leaves, as in the original round doors.
 for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);g.translate(0,-.86*u);g.globalAlpha=.66*(1-u);const shade=gradient(g,0,-1,0,0,[[0,p[2]],[.45,p[5]],[1,p[6]]]);path(g,'M0 0Q-.23 -.29 -.46 -.76Q0 -1.02 .46 -.76Q.35 -.27 0 0Z',shade);line(g,'M0 0Q-.07 -.39 0 -.86',p[2]+'bd',.015);g.restore()}
 const veil=g.createRadialGradient(0,0,.03,0,0,1);veil.addColorStop(0,p[6]+'68');veil.addColorStop(.56,p[6]+'34');veil.addColorStop(.88,p[5]+'19');veil.addColorStop(1,p[2]+'b0');g.fillStyle=veil;g.fillRect(-1,-1,2,2);
 // The engraved radial seams are the completion reward: light follows the
 // actual six iris leaves, rather than filling the door with an unrelated glow.
 if(u<.45){g.globalAlpha=1-u*2;for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);const groove='M0 0Q-.07 -.39 0 -.86';line(g,groove,p[5]+'77',.105);line(g,groove,p[5]+'ee',.052);line(g,groove,'#fff7df',.021);g.restore()}const jewel=g.createRadialGradient(0,0,0,0,0,.11);jewel.addColorStop(0,'#fffdf3');jewel.addColorStop(.4,p[2]);jewel.addColorStop(1,p[5]+'00');g.fillStyle=jewel;g.fillRect(-.12,-.12,.24,.24)}
 g.restore();
 g.save();paintPortalLabel(g,label,rx*.91,ry*.91,{alpha:1-u,large:true,outline:true});
 if(u>0){g.beginPath();g.ellipse(0,0,rx,ry,0,0,Math.PI*2);g.clip();g.fillStyle='#fff3c9';g.globalAlpha=Math.min(1,u*u);g.fillRect(-rx,-ry,rx*2,ry*2)}g.restore();
 g.save();g.strokeStyle=p[2];g.lineWidth=3;g.beginPath();g.ellipse(0,0,rx+.7,ry+.7,0,0,Math.PI*2);g.stroke();g.restore()
}

// Small five-star impressions carved along the crown of each lesson door.
// Unawarded impressions are dark recessed stone; only earned stars emit gold.
const starCanvas=new Map();
// Match the actual arch material rather than putting a navy icon on top.
const archMaterial={forest:'#55756f',river:'#c39374','short-a':'#617e68','short-e':'#766782','short-i':'#537b94','short-o':'#9c6a5c','short-u':'#535b84',frozen:'#537f91','long-a':'#50415e','long-i':'#405b58','long-o':'#64434a','long-u':'#425e7c',bridge:'#a77a62','lost-isles':'#477b77',tombs:'#6d567d','echo-long':'#637d86',whisper:'#466e66',windcliff:'#658b93',alien:'#8c6577','echo-review':'#637784'};
const blend=(a,b,n)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-n)+parseInt(b.slice(i,i+2),16)*n).toString(16).padStart(2,'0')).join('');
function starImpression(id,lit){
 const key=id+':'+lit;if(starCanvas.has(key))return starCanvas.get(key);
 const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.translate(64,64);
 const wood=archMaterial[id]||'#526e70',shade=blend(wood,'#152733',.65),highlight=blend(wood,'#f9e6b6',.48);
 // A very small neutral light leak around the carved well, not a gold
 // badge. The upper edges retain shadow so the star looks cut into the wood.
 if(lit){const halo=g.createRadialGradient(0,0,17,0,0,44);halo.addColorStop(0,'#fffef6a0');halo.addColorStop(.48,'#f7fff644');halo.addColorStop(1,'#f5fffc00');g.fillStyle=halo;g.fillRect(-48,-48,96,96)}
 const outer=[],inner=[];
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?16.2:33;outer.push([Math.cos(a)*r,Math.sin(a)*r]);inner.push([Math.cos(a)*r*.77,Math.sin(a)*r*.77])}
 const shape=pts=>'M'+pts.map(q=>q.join(' ')).join('L')+'Z';
 const cut=shape(outer),well=shape(inner);
 // The top-left walls are in shadow; the lower-right walls catch light.
 // Edges are individual flat-cut surfaces, not an outlined sticker.
 for(let j=0;j<10;j++){
  const a=outer[j],b=outer[(j+1)%10],aa=inner[j],bb=inner[(j+1)%10],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy)||1,litSide=(dy-dx)/n;
  path(g,shape([a,b,bb,aa]),litSide>0?blend(wood,shade,.38+Math.min(.45,litSide*.18)):blend(wood,highlight,.30+Math.min(.60,-litSide*.28)))
 }
 const innerLight=g.createRadialGradient(0,3,0,0,0,29);innerLight.addColorStop(0,'#ffffff');innerLight.addColorStop(.48,'#fffff9');innerLight.addColorStop(.8,'#e5efea');innerLight.addColorStop(1,'#96c1b5');
 path(g,well,lit?innerLight:gradient(g,-14,-26,18,26,[[0,blend(wood,shade,.73)],[.64,blend(wood,shade,.39)],[1,blend(wood,shade,.24)]]));
 // Continue fine woodgrain across the bottom of the recess.
 if(!lit){g.save();g.clip(new Path2D(well));for(let j=0;j<3;j++){let xx=-10+j*10;line(g,'M'+xx+' -34q-5 13 0 26t-2 35',blend(wood,shade,.23)+'55',1.25)}g.restore()}
 // A delicate inner highlight makes the incision read as depth.
 for(let j=0;j<10;j++){const a=inner[j],b=inner[(j+1)%10],dx=b[0]-a[0],dy=b[1]-a[1];if(lit){if(dy-dx<0)line(g,'M'+a.join(' ')+'L'+b.join(' '),'#fffefa',1.15)}else if(dy-dx>0)line(g,'M'+a.join(' ')+'L'+b.join(' '),shade+'aa',1.35)}
 // No external outline or shadow: the cut terminates at the surface.
 starCanvas.set(key,cv);return cv
}
// Thicken the upper wooden/stone arch itself. The five impressions then
// sit in solid material between the lip and the old outer edge.
export function paintStarFrame(g,id,rx,ry){
 const wood=archMaterial[id]||'#526e70',dark=blend(wood,'#213649',.36),pale=blend(wood,'#eddfb7',.20);
 g.save();const arch=new Path2D();arch.ellipse(0,0,rx+34,ry+34,0,Math.PI,Math.PI*2);arch.bezierCurveTo(rx+35,ry*.36,rx+27,ry*.64,rx+12,ry*.87);arch.bezierCurveTo(rx+19,ry*.40,rx+5,ry*.22,rx+5,0);arch.ellipse(0,0,rx+5,ry+5,0,Math.PI*2,Math.PI,true);arch.bezierCurveTo(-rx-7,ry*.27,-rx-19,ry*.48,-rx-19,ry*.88);arch.bezierCurveTo(-rx-33,ry*.65,-rx-37,ry*.32,-rx-34,0);arch.closePath();
 g.fillStyle=gradient(g,-rx,-ry,rx,ry,[[0,wood],[.24,pale],[.49,wood],[.68,dark],[1,dark+'00']]);g.fill(arch);
 g.save();g.clip(arch);for(let j=0;j<3;j++){g.strokeStyle=j===0?pale+'99':dark+'35';g.lineWidth=j===0?1.3:1.1;g.beginPath();g.ellipse(0,0,rx+17+j*7,ry+17+j*7,0,Math.PI,Math.PI*2);g.stroke()}g.restore();
 g.restore()
}
export function paintDoorStars(g,x,y,rx,ry,count=0,id='forest'){
 const score=Number.isInteger(count)?Math.max(0,Math.min(5,count)):0;
 for(let j=0;j<5;j++){const a=Math.PI+(j+1)*Math.PI/6,xx=x+Math.cos(a)*(rx+18),yy=y+Math.sin(a)*(ry+18),size=Math.max(28,rx*.54);g.drawImage(starImpression(id,j<score),xx-size/2,yy-size/2,size,size)}
}

// Pre-rendered annular bloom: the centre stays clear, and coloured light
// spills onto the surrounding bark/stone. One small cached sprite per hue
// avoids per-frame blur/filter work on phones.
function radianceFor(id){
 if(radianceCache.has(id))return radianceCache.get(id);
 const p=palette[id]||palette.forest,cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d'),x=128,y=128;
 const r=g.createRadialGradient(x,y,0,x,y,128);
 for(const [at,color] of [[0,p[5]+'00'],[.29,p[5]+'00'],[.39,p[5]+'16'],[.454,p[5]+'18'],[.49,p[2]+'78'],[.51,'#fff8df66'],[.535,p[2]+'42'],[.57,p[5]+'29'],[.65,p[5]+'16'],[.79,p[5]+'09'],[1,p[5]+'00']])r.addColorStop(at,color);
 g.fillStyle=r;g.fillRect(0,0,256,256);radianceCache.set(id,cv);return cv
}
export function paintPortalRadiance(g,id,x,y,rx,ry,t=0,reduced=false){
 const cv=radianceFor(id),pulse=reduced?1:.91+.09*Math.sin(t/950+x*.015);
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=pulse;g.drawImage(cv,x-rx*2.0,y-ry*2.0,rx*4,ry*4);g.restore()
}
