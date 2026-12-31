// Side-view portal corridors. Editable vector scenes are raster-cached one
// bay at a time, rather than allocating a giant texture for a whole region.
// Every door uses the real curriculum stop, and the return door is a route.
import * as forestArt from './forest-growth.js?v=chamberbotany2';
import * as riverArt from './river-world.js?v=chamberbotany2';
import * as woodsArt from './whispering-woods-art.js?v=chamber2';
import * as iceArt from './frozen-world.js?v=chamber2';
import * as windArt from './windcliff-art.js?v=chamber2';
import * as portalArt from './awakened-portal.js?v=whitestar2';
import * as islesArt from './lost-isles-art.js?v=1';
import {staticSceneContext,cachedSceneAlive,watchScene,releaseSceneCanvas} from './scenery-recovery.js?v=1';
const {paintAwakenedPortal}=portalArt;
export const CHAMBER_H=760;
const STEP=610, R=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const P=d=>new Path2D(d);
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(typeof d==='string'?P(d):d)};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(typeof d==='string'?P(d):d)};
const oval=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()};
const grad=(g,x,y,X,Y,stops)=>{let a=g.createLinearGradient(x,y,X,Y);for(const [n,c] of stops)a.addColorStop(n,c);return a};
const glow=(g,x,y,r,c)=>{let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c+'99');a.addColorStop(.4,c+'30');a.addColorStop(1,c+'00');return a};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// Individual world hues: sky, mist, far land, rock, illuminated edge, magic.
const themes={
 home:['#26394f','#657b83','#445768','#496b70','#a6b99b','#a6efd0','tree'],
 'short-a':['#536d72','#d4bf91','#779b83','#617e68','#c2c89a','#d9e8a6','orchard'],
 'short-e':['#443a64','#bd9ebc','#797095','#766782','#d6a9bf','#f0b5d9','mushroom'],
 'short-i':['#294a6d','#95bacd','#688da6','#537b94','#c1dfdc','#a5f5ff','ice'],
 'short-o':['#633e53','#deb18a','#a16e64','#9c6a5c','#f4c095','#ffab80','ember'],
 'short-u':['#312d66','#8a91ba','#515b94','#535b84','#abaed6','#cebbff','moon'],
 frozen:['#244962','#97c6d2','#527f99','#537f91','#d0e8e2','#a3e8ff','ice'],
 'long-a':['#24243e','#51416c','#463956','#50415e','#a38db8','#d2a4fa','crystal'],
 'long-i':['#203a40','#416e67','#385851','#405b58','#83bfa0','#a0f5c9','crystal'],
 'long-o':['#352a37','#80534f','#65434c','#64434a','#b87d70','#ff9579','lava'],
 'long-u':['#183249','#3c627a','#344e6b','#425e7c','#7baac1','#93d8ff','crystal'],
 bridge:['#66506a','#e4ba8e','#b08f72','#a77a62','#e6c69c','#a5e3cf','sand'],
 'lost-isles':['#4f7895','#b1d9cb','#5a9190','#477b77','#c9dec0','#b6f4d8','isles'],
 tombs:['#342b58','#877298','#6b587a','#6d567d','#d1a6bf','#ffcdd5','fairy'],
 'echo-long':['#453c65','#8b8c9e','#646d85','#637d86','#d0baa1','#f0cfa5','temple'],
 whisper:['#263e4a','#7a8f85','#4d746b','#466e66','#a1ae93','#b2f8d5','spore'],
 windcliff:['#41617b','#c4d0c2','#8da8a7','#658b93','#c7d4c0','#baf5eb','wind'],
 alien:['#563b54','#c28f80','#936275','#8c6577','#e6ab95','#f1b6af','alien'],
 'echo-review':['#383855','#91909f','#657080','#637784','#c1b6a8','#e2c7a1','temple'],
 roaring:['#583d4e','#ddb395','#a87367','#965c58','#ecac83','#ffd6a5','ember'],
 dunes:['#68536a','#f2d3a3','#ba987e','#b18d67','#f7d6a1','#95e9d9','sand'],
 sky:['#39476d','#c6d4df','#829bb6','#687e9a','#cbd7ce','#f8e6b7','fairy'],
 dormant:['#373754','#8b8297','#655d78','#596879','#b7b4bd','#c3c2d9','tree']
};
const glyphs={sky:'sun · set',frozen:'cat',bridge:'ai · oa',tombs:'ee · ea','lost-isles':'igh · oo','echo-long':'cake',whisper:'sh · ch',windcliff:'bl · tr',alien:'str · spr','echo-review':'ship'};
export function chamberLayout(group,stops){
 const back={id:'home',title:'Living Tree',home:true,color:'#a6efd0'};
 const list=[back,...stops.map((s,i)=>({...s,lessonIndex:i})),...(stops.length?[{...back,id:'home-end'}]:[{id:'dormant',title:'More adventures',dormant:true,glyph:'···'}])];
 const W=STEP*list.length,height=x=>574+12*Math.sin(x/174)+11*Math.cos(x/295);
 const points=list.map((s,i)=>({...s,x:STEP*i+STEP*.5,y:height(STEP*i+STEP*.5),glyph:glyphs[s.id]||s.glyph||'',theme:themes[s.home?'home':s.id]||themes.dormant}));
 return {W,H:CHAMBER_H,points,height,start:{x:points[0].x+150,y:height(points[0].x+150)},group};
}
function flower(g,x,y,r,c){g.save();g.translate(x,y);for(let j=0;j<5;j++){g.save();g.rotate(j*Math.PI*2/5);oval(g,0,-r*.6,r*.46,r*.7,c);g.restore()}oval(g,0,0,r*.35,r*.35,'#ffe1a4');g.restore()}
// Namespace imports let an older CDN edge render a valid scene during
// propagation instead of failing application startup on a new named export.
const forestFlower=forestArt.forestFlower||((g,x,y,r,seed)=>flower(g,x,y,r,['#e7a4b5','#f4c18e','#b8d6ac'][Math.abs(seed)%3]));
const forestShoot=forestArt.forestShoot||((g,x,y,a,len,seed,stage)=>forestArt.foregroundSprig(g,x,y,a,len,stage,Math.abs(seed)));
const forestTuft=forestArt.forestTuft||((g,x,y,s,seed)=>forestArt.foregroundSprig(g,x,y,0,20*s,13,seed));
const riverPlant=riverArt.riverPlant||((g,x,y,seed,stage,s)=>foliage(g,x,y,s,seed,true,themes.bridge));
const drawChamberFungus=woodsArt.drawChamberFungus||((g,x,y,w,h,seed,live,alien)=>mushroom(g,x,y,h/219,alien?themes.alien:themes.whisper,live,seed));
const chamberPine=iceArt.chamberPine||((g,x,y,s,seed,stage)=>tree(g,x,y,s*.45,themes.frozen,stage===13,seed));
const chamberMountain=windArt.chamberMountain||((g,x,y,w,h,c)=>fill(g,'M'+x+' '+y+'L'+(x+w*.45)+' '+(y-h)+'L'+(x+w)+' '+y+'Z',c));
const chamberCloud=windArt.chamberCloud||((g,x,y,w,c)=>oval(g,x+w/2,y,w*.5,17,c+'65'));
function foliage(g,x,y,s,seed,live,p){g.save();g.translate(x,y);g.scale(s,s);
 for(let j=0;j<6;j++){const a=(j-2.5)*.33,h=19+R(seed+j)*26;g.save();g.rotate(a);fill(g,'M0 0Q-13 -'+(h*.43)+' 0 -'+h+'Q11 -'+(h*.46)+' 0 0Z',live?[p[4],'#7faf91','#9bcc9e','#6cafa8'][j%4]:p[2]);line(g,'M0 0Q1 -'+(h*.5)+' 0 -'+(h*.86),live?'#d5d8ab88':p[4]+'55',1);g.restore()}
 if(live)flower(g,3,-25,5+R(seed)*2,['#e7a4b5','#f4c18e','#b8d6ac'][seed%3]);g.restore()
}
function crystal(g,x,y,h,w,c,base,rot=0){g.save();g.translate(x,y);g.rotate(rot);let shape='M'+(-w*.47)+' 0L'+(-w*.57)+' '+(-h*.74)+'L'+(-w*.03)+' '+(-h)+'L'+(w*.5)+' '+(-h*.7)+'L'+(w*.42)+' 0Z';
 fill(g,shape,grad(g,-w/2,-h,w/2,0,[[0,c],[.5,mix(c,base,.45)],[1,base]]));fill(g,'M'+(-w*.47)+' 0L'+(-w*.57)+' '+(-h*.74)+'L'+(-w*.03)+' '+(-h)+'L'+(w*.05)+' '+(-h*.62)+'L'+(w*.02)+' 0Z',c+'99');line(g,'M'+(-w*.03)+' '+(-h)+'L'+(w*.05)+' '+(-h*.62)+'L'+(w*.02)+' 0',c+'aa',1.5);g.restore()}
function tree(g,x,y,s,p,live,seed=1){g.save();g.translate(x,y);g.scale(s,s);const bark=p[3],edge=p[4];
 // One integrated silhouette with crooked branching forks, ragged roots,
 // engraved bark, and the same rooted shoots used in Sleeping Forest.
 const body='M-127 20C-71 5 -43 -40 -36 -92Q-32 -137 -41 -176C-84 -187 -132 -243 -166 -295L-178 -315 -165 -310Q-116 -261 -77 -231Q-57 -217 -36 -219C-29 -278 -45 -335 -43 -385L-30 -409 -16 -402Q-9 -366 -4 -339Q18 -349 29 -384L45 -422 58 -416Q51 -367 26 -322C29 -285 42 -253 49 -213Q89 -231 122 -284Q145 -317 163 -322L171 -310Q144 -270 123 -235Q89 -192 54 -175C66 -127 41 -87 50 -49Q63 -6 121 18Q72 26 22 6Q-22 31 -64 16Z';
 fill(g,body,grad(g,-120,0,130,-110,[[0,mix(bark,'#1a293e',.55)],[.31,mix(bark,edge,.58)],[.5,bark],[.77,mix(bark,'#26384c',.28)],[1,mix(bark,'#142638',.55)]]));
 g.save();g.clip(P(body));
 fill(g,'M-115 17Q-44 -28 -30 -99Q-25 -146 -37 -183L-72 -231Q-24 -231 -18 -264Q-25 -338 -29 -395L-13 -401Q10 -313 -9 -241Q4 -177 -7 -123Q-17 -13 12 22Z',edge+'45');
 line(g,'M-69 8Q-30 -56 -21 -109Q-12 -170 -25 -215Q-25 -264 -13 -319Q-17 -372 -25 -395',edge+'9e',2.4);
 line(g,'M18 14Q-3 -48 10 -112Q28 -174 20 -228Q10 -275 16 -321',mix(bark,'#1b2a3e',.6),4);
 line(g,'M44 -185Q99 -218 132 -283M-42 -209Q-110 -245 -152 -297',edge+'7c',2.1);
 for(let j=0;j<4;j++){let xx=-18+j*13,yy=-70-j*63;line(g,'M'+xx+' '+yy+'q-13 -18 0 -34q10 15 0 27',mix(bark,'#20374a',.5),1.5)}
 g.restore();
 for(const [xx,yy,dx,dy] of [[-135,-275,-32,-39],[-4,-340,18,-44],[122,-283,38,-43],[43,-382,12,-32]])line(g,'M'+xx+' '+yy+'q'+(dx*.6)+' '+(dy*.2)+' '+dx+' '+dy,mix(bark,edge,.20),5);
 if(live){for(const [xx,yy,ang,len] of [[-165,-308,-.9,74],[-25,-398,-.2,70],[49,-412,.25,78],[162,-316,.85,68],[-92,-249,-1,48],[91,-240,1,48]])for(let j=0;j<3;j++)forestShoot(g,xx,yy,ang+(j-1)*.53,len*(.8+j*.1),seed*53+j*17+xx,13,{flower:j===1,small:false})}
 g.restore()}
function mushroom(g,x,y,s,p,live,seed){g.save();g.translate(x,y);g.scale(s,s);let c=live?p[5]:mix(p[4],p[3],.35);fill(g,'M-25 4Q-9 -44 -17 -96Q-23 -126 0 -130Q25 -131 18 -96Q6 -49 28 4Q-1 9 -25 4Z',grad(g,-30,0,30,0,[[0,p[3]],[.4,p[4]],[1,p[2]]]));fill(g,'M-104 -115Q-82 -204 -12 -219Q62 -230 111 -121Q76 -97 12 -103Q-61 -95 -104 -115Z',grad(g,0,-222,0,-100,[[0,c],[.64,mix(c,p[3],.45)],[1,p[3]]]));line(g,'M-98 -117Q-5 -150 104 -118',p[4],2);for(let j=0;j<7;j++)oval(g,-70+j*23,-142-R(seed+j)*40,6+R(j)*5,3,c+'aa');if(live)oval(g,0,-144,88,55,glow(g,0,-144,95,c));g.restore()}
function rock(g,x,y,s,p,seed,cave){g.save();g.translate(x,y);g.scale(s,s);
 let body=cave?'M-265 17L-221 -61 -209 -179 -169 -222 -150 -322 -88 -373 -21 -394 76 -383 119 -332 194 -293 212 -192 242 -109 274 22Z':'M-274 10Q-201 -46 -190 -132L-160 -208 -155 -274 -93 -323 -15 -346 53 -334 98 -307 167 -274 185 -189 222 -89 277 17Z';
 fill(g,body,grad(g,-260,-220,265,100,[[0,p[4]],[.23,p[3]],[.62,mix(p[3],p[2],.2)],[1,mix(p[3],'#222c40',.4)]]));g.save();g.clip(P(body));
 fill(g,'M-270 20L-230 -80 -215 -179 -169 -222 -150 -322 -88 -373 -20 -394Q-105 -224 -94 -145Q-108 -50 -170 16Z',mix(p[3],p[4],.45));fill(g,'M115 -332L194 -293 212 -192 242 -109 274 22 163 30Q110 -76 128 -137Q111 -212 115 -332Z',mix(p[3],'#253047',.25));
 for(let k=0;k<12;k++){let a=-355+k*33+R(seed+k)*11;line(g,'M-275 '+a+'Q-160 '+(a-12)+' -52 '+(a+6)+'T112 '+(a-4)+'T283 '+(a+12),k%3===0?p[4]+'55':p[2]+'80',k%3===0?3:1.5)}
 g.restore();g.restore()
}
// The large mark lives in the door itself, not in a tiny corner badge.
// Compatibility for an older cached ABC module. It now paints a world, too.
export function paintClearedSeal(g,label,color,u=0){paintAwakenedPortal(g,label==='2'?'river':'forest',label,79,89,u)}
function door(g,p,earned,u=0){
 let x=p.x,y=p.y,c=p.theme||themes.home,magic=c[5],isHome=p.home;
 g.save();g.translate(x,y-102);
 let outer=isHome?'M-133 104Q-91 82 -96 24Q-106 -67 -58 -104Q-12 -130 44 -112Q101 -87 102 -4Q100 78 137 104Q50 119 0 105Q-81 116 -133 104Z':'M-130 104L-110 79Q-110 25 -108 -14Q-112 -64 -79 -99Q-38 -135 9 -129Q78 -128 107 -74Q119 -38 110 36L139 104Q79 116 0 105Q-78 116 -130 104Z';
 fill(g,outer,grad(g,-130,-120,135,108,[[0,c[4]],[.34,c[3]],[.72,mix(c[3],c[4],.15)],[1,mix(c[3],'#1c2a42',.4)]]));line(g,'M-114 101Q-89 65 -97 0Q-107 -71 -57 -104Q-8 -134 46 -107',c[4],3);
 if(!isHome&&!p.dormant)portalArt.paintStarFrame?.(g,p.id,86,98);
 oval(g,0,0,91,101,mix(c[3],'#192536',.55));oval(g,0,0,87,97,earned?magic:c[4]);oval(g,0,0,82,92,'#25364b');
 g.save();g.beginPath();g.ellipse(0,0,79,89,0,0,Math.PI*2);g.clip();
 let a=g.createRadialGradient(0,0,0,0,0,95);a.addColorStop(0,u>.28?magic:mix(c[3],magic,.34));a.addColorStop(1,'#233047');g.fillStyle=a;g.fillRect(-92,-101,184,202);
 for(let j=0;j<6;j++){g.save();g.rotate(j*Math.PI/3);g.translate(0,-85*u);g.globalAlpha=(1-u)*(earned?.66:.36);fill(g,'M0 0Q-24 -32 -43 -74Q0 -103 43 -74Q30 -28 0 0Z',magic);line(g,'M0 0Q-7 -42 0 -84','#f6eac0',1);g.restore()}
 g.globalAlpha=1-u;if(isHome){line(g,'M0 32V-27M0 -9Q-15 -25 -36 -27M0 -2Q16 -21 35 -25M0 13Q-20 0 -36 4M0 16Q19 4 34 3M0 32l-20 10m20-10 20 10','#f2eace',4);for(const [xx,yy] of [[0,-33],[-36,-27],[35,-25],[-36,4],[34,3]])oval(g,xx,yy,4.8,4.8,'#a8f4cd');}
 else if(earned){g.globalAlpha=1;paintAwakenedPortal(g,p.id,p.glyph,79,89,u)}else{g.fillStyle='#fff1dc';g.textAlign='center';g.textBaseline='middle';g.font='700 '+(p.glyph.length>6?26:p.glyph.length>3?32:46)+'px Poppins,Arial,sans-serif';g.fillText(p.glyph,0,0)}
 g.globalAlpha=1;g.restore();
 if(earned){for(let j=0;j<4;j++){const side=j%2?1:-1;forestFlower(g,side*(116+j%2*2),29+Math.floor(j/2)*28,8+j%2,j*13,true)}}
 g.restore()
}
export function paintHomeDoor(g,x,y,u=0){let p={x,y,home:true,theme:themes.home,glyph:''};g.save();tree(g,x,y,.74,themes.home,true,9);g.restore();door(g,p,false,u)}
function buildBay(layout,i,done){
 const pp=layout.points[i],p=pp.theme,prev=layout.points[i-1]?.theme||p,next=layout.points[i+1]?.theme||p,live=done.has(pp.id),cave=layout.group==='long'&&['crystal','lava'].includes(p[6]);const ox=i*STEP;
 const canvas=document.createElement('canvas'),ratio=1.25;canvas.width=STEP*ratio;canvas.height=CHAMBER_H*ratio;const g=staticSceneContext(canvas);if(!g)return canvas;g.scale(ratio,ratio);
 const tint=(slot,x)=>x<150?mix(mix(prev[slot],p[slot],.5),p[slot],x/150):x>STEP-150?mix(p[slot],mix(p[slot],next[slot],.5),(x-STEP+150)/150):p[slot];
 const sweep=fn=>grad(g,0,0,STEP,0,[[0,fn(0)],[150/STEP,fn(150)],[1-150/STEP,fn(STEP-150)],[1,fn(STEP)]]);
 // Interpolate the sky vertically and horizontally. Adjacent bays share
 // the exact same edge colours, even where the biomes change.
 for(let x=0;x<STEP;x+=3){const z=x+1.5,g0=tint(0,z),g1=tint(1,z),g2=tint(2,z);g.fillStyle=grad(g,0,0,0,CHAMBER_H,[[0,g0],[.48,g1],[1,mix(g1,g2,.4)]]);g.fillRect(x,0,3.85,CHAMBER_H)}
 if(!cave){oval(g,465,145,95,95,glow(g,465,145,107,p[5]));oval(g,465,145,33,33,mix(p[4],p[5],.65)+'bb')}
 // Layered ridge silhouettes; sculpted rock shelves continue across tile joins.
 for(let l=0;l<3;l++){let y=350+l*78,edge=(x)=>y+Math.sin((x+ox)/142+l*.9)*(48-l*8)+Math.cos((x+ox)/71+l*1.3)*16;let d='M0 '+edge(0);for(let x=0;x<STEP;x+=30)d+=' L'+Math.min(STEP,x+30)+' '+edge(Math.min(STEP,x+30));fill(g,d+'V760H0Z',sweep(x=>mix(tint(2,x),tint(1,x),.48-l*.18)));}
 if(cave){fill(g,'M0 0H610V137L560 166 526 97 492 108 472 212 429 176 415 92 365 68 326 126 280 90 242 148 198 218 186 124 134 69 90 127 42 106 0 139Z',grad(g,0,0,0,230,[[0,'#252638'],[1,p[2]]]));for(let k=0;k<7;k++)crystal(g,45+k*83,45+R(i*10+k)*58,58+R(k)*38,23,p[5],p[3],Math.PI+.3)}
 if(p[6]==='wind'||p[6]==='ice'){chamberMountain(g,-25,535,270,320,p[2],mix(p[2],p[0],.25),i+5);chamberMountain(g,337,560,275,386,p[2],mix(p[2],p[0],.3),i+9);if(p[6]==='wind'){chamberCloud(g,30,176,190,p[4],.48);chamberCloud(g,335,224,230,p[4],.65)}else{chamberPine(g,92,layout.height(ox+92),1.7,19,live?13:0);chamberPine(g,518,layout.height(ox+518),1.65,30,live?13:0)}}
 if(pp.home){tree(g,305,pp.y,1.02,p,true,i+2)}else if(p[6]==='isles'&&islesArt.paintIslesChamber){islesArt.paintIslesChamber(g,305,pp.y,live)}
 else if(['orchard','spore','alien','mushroom','fairy','tree'].includes(p[6])){
  if(['spore','alien','mushroom'].includes(p[6])){drawChamberFungus(g,305,pp.y,315,344,i+3,live,p[6]==='alien')}else tree(g,305,pp.y,1.12,p,live||p[6]==='fairy',i+3);
  for(const [x,s] of [[110,.50],[500,.50]]){if(['spore','alien','mushroom','fairy'].includes(p[6]))drawChamberFungus(g,x,layout.height(ox+x),115,145+i%3*20,i+Math.round(x),live,p[6]==='alien');else tree(g,x,layout.height(ox+x),s,p,live,i+3);}
 }else{rock(g,305,pp.y,1.06,p,i,cave);if(p[6]==='lava'){for(let j=0;j<7;j++){let x=63+j*77,y=230+R(j+i)*170;line(g,'M'+x+' '+y+'l-18 26 12 20 -12 29 10 30','#e06f5c55',8);line(g,'M'+x+' '+y+'l-18 26 12 20 -12 29 10 30',live?'#ffbb7f':'#e69578',2.6)}}else if(['ice','crystal','moon'].includes(p[6])){for(let j=0;j<10;j++){let x=j<5?35+j*34:438+(j-5)*31;let y=layout.height(ox+x)+3;crystal(g,x,y,(live?1.38:1)*(37+R(j+i*4)*103),21+R(j)*20,mix(p[5],p[3],live?.05:.27),p[3],(R(j+83)-.5)*.35)}}else if(p[6]==='wind'){for(let j=0;j<3;j++){let x=40+j*170,y=165+j*26;line(g,'M'+x+' '+y+'q35 -17 79 1t63 0',p[4]+'aa',2)}}else if(p[6]==='sand'){for(let j=0;j<3;j++)line(g,'M'+(42+j*180)+' 510q42 -24 92 -5',p[4]+'aa',3)}
 }
 // Sand/stone path follows one collision-free continuous height function.
 let ground='M0 '+layout.height(ox);for(let x=0;x<STEP;x+=10)ground+=' L'+Math.min(x+10,STEP)+' '+layout.height(ox+Math.min(x+10,STEP));
 fill(g,ground+'V760H0Z',sweep(x=>tint(3,x)));g.save();g.clip(P(ground+'V760H0Z'));g.fillStyle=grad(g,0,570,0,760,[[0,'#25334900'],[1,'#253349a0']]);g.fillRect(0,540,STEP,220);g.restore();line(g,ground,sweep(x=>tint(4,x)),4);
 for(let j=0;j<17;j++){let x=12+j*34+R(i*30+j)*12,y=layout.height(ox+x);line(g,'M'+x+' '+(y+14+R(j)*21)+'q14 5 25 0',p[4]+'55',1.4);if(Math.abs(x-305)>124){if(live||pp.home){if(p[6]==='sand'||p[6]==='ember')riverPlant(g,x,y,i*31+j,13,.9);else forestTuft(g,x,y,1.45,i*31+j,13)}else foliage(g,x,y,.6,i*31+j,false,p)}}
 if(pp.home){door(g,{...pp,x:305},false)}else{door(g,{...pp,x:305},live)}
 return canvas
}
export function mountRegionalChamber(view,anchor,{layout,done,stars={},reduced=false}){
 const canvas=document.createElement('canvas');canvas.className='abc-chamber-canvas regional-chamber-canvas';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;pointer-events:none';view.insertBefore(canvas,anchor);const g=canvas.getContext('2d',{alpha:false});
 const ratio=Math.min(devicePixelRatio||1,1.2),cache=new Map();let visible=true,last='',opening=null,opened=0,lastAt=-1000,closed=false;
 const invalidate=()=>{for(const c of cache.values())releaseSceneCanvas(c);cache.clear();last='';lastAt=-1000};const guard=watchScene(canvas,g,invalidate);
 function tile(i,t){if(cache.has(i)){let c=cache.get(i);cache.delete(i);if(cachedSceneAlive(c,t)){cache.set(i,c);return c}releaseSceneCanvas(c)}let c=buildBay(layout,i,done);cache.set(i,c);while(cache.size>5){let k=cache.keys().next().value,old=cache.get(k);cache.delete(k);releaseSceneCanvas(old)}return c}
 return {render({cameraX,scale,ox=0,oy=0,vw,vh,t,door:index=null}){if(!visible||closed||!guard.check(t))return;const w=Math.max(1,Math.round(vw*ratio)),h=Math.max(1,Math.round(vh*ratio));let dirty=canvas.width!==w||canvas.height!==h;if(dirty){canvas.width=w;canvas.height=h}if(opening!==index){opening=index;opened=t;dirty=true}
 const sig=[cameraX.toFixed(2),scale.toFixed(4),vw,vh,oy].join(':'),animate=!reduced;if(!dirty&&last===sig&&(!animate||t-lastAt<42))return;last=sig;lastAt=t;
 g.setTransform(ratio,0,0,ratio,0,0);g.fillStyle='#34485b';g.fillRect(0,0,vw,vh);
 const lo=Math.max(0,Math.floor(cameraX/STEP)),hi=Math.min(layout.points.length-1,Math.floor((cameraX+vw/scale+2)/STEP));
 for(let i=lo;i<=hi;i++){g.drawImage(tile(i,t),ox+(i*STEP-cameraX)*scale,oy,STEP*scale+.5,CHAMBER_H*scale)}
 g.save();g.translate(ox-cameraX*scale,oy);g.scale(scale,scale);
 if(animate)for(let i=lo;i<=hi;i++){const p=layout.points[i],live=done.has(p.id)||p.home;for(let j=0;j<(live?15:6);j++){const x=i*STEP+40+R(i*27+j)*530+12*Math.sin(t/1450+j),y=90+(R(j*13+i)*410+t*.014)%450,a=.22+.34*(1+Math.sin(t/830+j))/2;g.globalAlpha=a;oval(g,x,y,3+R(j)*2,3+R(j)*2,glow(g,x,y,7,p.theme[5]));g.globalAlpha=1}}
 if(index!==null&&layout.points[index])door(g,layout.points[index],done.has(layout.points[index].id),reduced?1:clamp((t-opened)/460,0,1));for(let i=lo;i<=hi;i++){const p=layout.points[i];if(done.has(p.id))portalArt.paintPortalRadiance?.(g,p.id,p.x,p.y-102,89,100,t,reduced);if(!p.home&&!p.dormant)portalArt.paintDoorStars?.(g,p.x,p.y-102,89,100,stars[p.id]||0,p.id)}g.restore();canvas.dataset.ready='cached';canvas.dataset.region=layout.group;guard.painted(t);
 },show(on){if(visible===on)return;visible=on;canvas.hidden=!on;canvas.style.display=on?'block':'none';if(on)guard.reset();else{invalidate();releaseSceneCanvas(canvas)}},dispose(){closed=true;guard.dispose();invalidate();releaseSceneCanvas(canvas);canvas.remove()}};
}
