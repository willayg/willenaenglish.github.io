import {drawCrabFrame} from './crab-pose.js?v=cast10';
import {drawSharkFrame} from './shark-pose-v9.js';
import {drawReferenceFrame} from './reference-cast.js?v=cast3';
// Pigfish Adventures supporting cast — hand-authored flat character geometry.
// Transparent raster frames are baked on demand and shared by the mission and viewer.
const TAU=Math.PI*2, ink='#2b2529';
export const FPS=24,SIZE=320;
export const castNames={pirate:'Shark pirate',messenger:'Messenger crab',octopus:'Octopus',king:'Turtle king'};
export const animations={idle:48,talk:24,blink:12,swim:24,walk:24,sleep:48,wake:24,surprised:20,angry:24,sad:24,cheer:24};
export const castModes={pirate:['idle','talk','blink','swim','surprised','angry','sad','cheer'],messenger:['idle','talk','blink','walk','surprised','angry','sad','cheer'],octopus:['idle','talk','blink','swim','sleep','wake','surprised','angry','sad','cheer'],king:['idle','talk','blink','swim','surprised','angry','sad','cheer']};
const paths=new Map(),cache=new Map();
function path(g,d,fill,stroke=ink,w=4.5){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size>1800)paths.clear();paths.set(d,p);}if(fill){g.fillStyle=fill;g.fill(p);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p);}}
function e(g,x,y,rx,ry,fill,stroke=ink,w=4.5){g.beginPath();g.ellipse(x,y,rx,Math.max(.1,ry),0,0,TAU);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function rotate(g,x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();}
function eye(g,x,y,rx,ry,m,look=-1){let shut=m==='sleep'||m==='blink';if(shut){path(g,'M'+(x-rx*.88)+' '+y+' Q'+x+' '+(y+ry*.65)+' '+(x+rx*.88)+' '+y,null,ink,5);return;}e(g,x,y,rx,ry,'#fff9e9');e(g,x+look*rx*.31,y+1,rx*.48,ry*.64,'#202931',null);e(g,x+look*rx*.34-3,y-ry*.26,3,3,'#fff',null);}
function mouth(g,x,y,m,t,w=27){if(m==='talk'&&Math.sin(t*2)>.05||m==='surprised'||m==='wake'){e(g,x,y,w*.45,Math.max(4,m==='surprised'?13:9+Math.sin(t*2)*4),'#633941',ink,3);e(g,x,y+4,w*.24,3,'#e78b83',null);}else{const curve=m==='sad'||m==='angry'?-8:m==='sleep'?0:6;path(g,'M'+(x-w*.5)+' '+y+' Q'+x+' '+(y+curve)+' '+(x+w*.5)+' '+y,null,ink,4);}}
function brow(g,x,y,m){if(m==='angry')path(g,'M'+(x-15)+' '+(y-5)+' L'+(x+15)+' '+(y+5),null,ink,5);else path(g,'M'+(x-14)+' '+(y+4)+' Q'+x+' '+(y-9)+' '+(x+14)+' '+(y+4),null,ink,5);}
// Shared art language: dark warm ink, cream whites, broad flat shadow shapes,
// closed relaxed mouths, and accessories following the underlying form.
function shark(g,m,t,friend){
 const w=Math.sin(t)*(m==='swim'?.24:.075);g.translate(0,Math.sin(t)*3);
 const blue='#7599b2',shade='#557c98',cream='#fff0d9',navy='#303b4c',red='#be4751',gold='#e9b65d';
 rotate(g,251,181,w,()=>{
  path(g,'M241 169 Q270 156 293 119 Q301 116 304 129 Q309 155 287 179 Q308 202 308 229 Q307 242 296 232 Q268 208 242 204Z',blue);
  path(g,'M265 180 Q284 160 295 139 M265 186 Q285 204 299 222',null,shade,3);
 });
 // Dorsal fin is rooted in the shoulder, not the hat.
 path(g,'M185 138 Q202 78 250 65 Q245 101 265 149Z',shade);
 // Small rear flippers and socks are integrated at their actual roots.
 function lowerFin(x,y,phase,covered){
  g.save();g.translate(x,y);g.rotate(phase);
  if(covered){
   path(g,'M-7 -5 Q6 -10 16 -2 L14 17 Q31 20 31 31 Q30 43 15 42 L-3 35 Q-11 32 -10 20Z',red);
   path(g,'M-9 6 L15 10 M-9 16 L14 20',null,cream,5);
   path(g,'M-8 -2 Q3 2 17 2',null,'#963944',3);
  }else path(g,'M-8 -7 Q8 -12 18 0 Q24 17 14 29 Q5 34 -2 20Z',blue);
  g.restore();
 }
 lowerFin(204,232,w*.65,true);lowerFin(163,235,-w*.65,friend);
 // Full continuous shark silhouette with a rounded, low snout.
 const hull='M39 152 Q57 132 86 124 Q117 104 163 112 Q210 112 246 145 Q270 167 267 192 Q263 224 226 242 Q184 262 124 249 Q67 240 39 219 Q18 204 19 184 Q17 162 39 152Z';
 path(g,hull,blue);
 path(g,'M21 183 Q51 177 82 190 Q139 213 189 209 Q234 205 265 187 Q264 221 226 241 Q181 261 124 249 Q68 240 39 219 Q20 204 21 183Z',cream,null);
 path(g,hull,null);
 path(g,'M47 153 Q76 130 112 127',null,'#a4bfce',5);
 // Side fin joins the body at the shoulder with a broad root.
 rotate(g,193,190,-w*.8,()=>{
  path(g,'M192 188 Q170 194 166 213 Q162 233 178 248 Q184 253 194 242 Q220 215 208 198',blue);
  path(g,'M180 230 Q188 222 193 211',null,shade,3);
 });
 path(g,'M210 156 Q200 169 205 181 M223 160 Q213 173 218 184',null,shade,3.5);
 // Bandana hugs the curved forehead; its knot sits on the rear of the head.
 path(g,'M66 128 Q115 102 171 111 L204 121 Q205 132 192 137 Q124 121 73 140Z',red);
 path(g,'M191 119 Q207 109 221 119 Q228 129 217 138 Q205 146 194 135Z',red);
 path(g,'M215 132 Q237 127 249 136 Q236 146 225 148 L245 158 Q232 164 216 151Z',red);
 // Eyepatch strap follows the head, and the patch is tucked under the bandana.
 path(g,'M101 141 Q145 131 195 132',null,navy,7);
 eye(g,77,158,23,27,m);
 if(!['blink','sleep','surprised'].includes(m)){
  path(g,'M55 145 Q76 132 97 145',null,ink,m==='angry'?6:4);
 }
 path(g,'M113 145 Q126 135 142 143 Q155 152 150 167 Q143 182 128 180 Q111 175 109 158Z',navy);
 e(g,38,179,2.7,3.4,ink,null);e(g,48,178,2.3,3,ink,null);
 // Resting expression is a sly, mostly closed smirk; teeth show only a little.
 if(m==='talk'||m==='surprised'||m==='cheer'){
  const a=m==='surprised'?14:5+Math.max(0,Math.sin(t*2))*12;
  path(g,'M43 204 Q83 216 132 198 Q117 '+(213+a)+' 92 '+(217+a)+' Q65 '+(215+a)+' 43 204Z','#673944');
  path(g,'M62 208 L76 212 L72 219Z M92 211 L106 207 L100 218Z',cream,ink,2);
 }else if(m==='sad'||m==='angry'){
  path(g,m==='sad'?'M48 210 Q90 196 130 211':'M48 204 Q89 211 130 202',null,ink,4);
 }else{
  path(g,'M43 205 Q89 222 133 199 Q125 207 116 211',null,ink,4.5);
  path(g,'M102 211 L112 207 L108 217Z',cream,ink,2);
 }
 // Tricorn: the brim curves around the head instead of sitting above it.
 const hat='M52 126 Q35 117 32 96 Q31 86 40 89 Q62 103 87 84 Q103 73 109 48 Q126 23 151 25 Q182 26 197 56 Q209 78 230 82 Q249 82 266 68 Q273 63 275 75 Q277 104 251 120 Q217 136 173 131 Q116 116 52 126Z';
 path(g,hat,navy);
 path(g,'M40 96 Q61 115 91 92 Q111 81 118 51 Q129 32 151 34 Q176 35 189 60 Q207 96 234 91 Q254 87 267 77',null,gold,6);
 path(g,'M56 121 Q105 108 155 120 Q208 139 250 114',null,'#202b3c',4);
 // Small hand-drawn skull emblem contained within the crown of the hat.
 e(g,151,64,12,12,cream,null);path(g,'M144 70 L144 79 L158 79 L158 70Z',cream,null);
 e(g,146,63,3.3,4,navy,null);e(g,156,63,3.3,4,navy,null);
 path(g,'M136 84 L165 72 M136 72 L165 84',null,cream,3.5);
}
function crab(g,m,t){
 const w=Math.sin(t),walking=m==='walk',raise=m==='cheer'?.23:0;
 const coral='#e96a50',shadow='#c9523e',light='#fa9271',bag='#a97650',cream='#fff0d9';
 g.translate(0,walking?Math.sin(t*2)*3:Math.sin(t)*2);
 // Three tapering, jointed walking legs per side, attached behind the shell.
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=160+side*(50-i*12),xx=160+side*(91-i*23);
  const y=205+i*4,dy=walking?Math.sin(t*2+i*1.7+(side===1?Math.PI:0))*9:Math.sin(t+i)*2;
  const yy=248+i*9+dy;
  path(g,'M'+x+' '+y+' Q'+(xx+side*10)+' '+(y-3)+' '+(xx+side*12)+' '+(yy-10)+' Q'+(xx+side*8)+' '+(yy+4)+' '+xx+' '+yy+' Q'+(xx-side*6)+' '+(yy-22)+' '+(x-side*6)+' '+(y+12)+'Z',shadow);
 }
 // Claw and arm share a tapered wrist and distinct pincer silhouette.
 for(const side of [-1,1]){
  g.save();g.translate(160+side*65,181);g.scale(side,1);g.rotate(side*(w*.085-raise));
  path(g,'M-9 9 Q12 -8 29 -16 Q16 -35 28 -57 Q35 -70 49 -73 Q43 -49 59 -38 Q62 -64 78 -78 Q105 -65 101 -35 Q99 -12 77 -3 Q63 2 50 -3 Q28 22 5 24Z',coral);
  path(g,'M46 -9 Q75 9 94 -23 Q90 -8 77 -3 Q63 2 50 -3 Q28 22 5 24Z',shadow,null);
  path(g,'M78 -69 Q90 -60 93 -49',null,light,4);
  g.restore();
 }
 // The eyestalks emerge directly from the curved carapace.
 path(g,'M116 149 Q111 111 102 97 L115 89 Q130 118 133 146Z',coral);
 path(g,'M186 147 Q191 109 205 90 L218 97 Q207 118 204 151Z',coral);
 const shell='M83 177 Q78 145 109 132 Q131 118 160 120 Q196 118 221 139 Q247 156 234 194 Q221 233 160 238 Q105 237 87 208 Q80 194 83 177Z';
 path(g,shell,coral);path(g,'M84 188 Q119 214 160 217 Q205 216 234 192 Q221 233 160 238 Q105 237 87 208Z',shadow,null);path(g,shell,null);
 path(g,'M110 143 Q133 129 155 131',null,light,4);
 eye(g,107,82,25,29,m,-.8);eye(g,211,82,25,29,m,-.8);
 // Eyebrows are integrated into the upper eye silhouette instead of floating far above it.
 if(!['blink','sleep'].includes(m)){brow(g,107,48,m);brow(g,211,48,m);}
 mouth(g,157,174,m,t,29);
 // Strap follows the convex shell and continues into a compact side satchel.
 path(g,'M105 139 Q130 166 163 188 Q190 206 218 215',null,ink,13);
 path(g,'M105 139 Q130 166 163 188 Q190 206 218 215',null,bag,8);
 path(g,'M151 181 L165 176 L174 187 L161 196Z','#e8bb75',ink,2.5);
 path(g,'M156 182 L164 180 L169 187 L162 191Z',bag,null);
 const pouch='M200 187 Q223 176 243 190 L249 220 Q249 240 230 246 Q213 249 195 239 Q187 230 188 214Z';
 path(g,pouch,bag);path(g,'M190 218 Q221 234 248 216 L248 231 Q242 247 223 247 Q202 247 195 239Z','#865c42',null);
 path(g,'M200 187 Q223 176 243 190 L243 205 Q222 221 192 207Z','#c18b5b');
 e(g,220,213,4.2,4.2,'#e9be76',ink,2);
}
function octopus(g,m,t){
 const asleep=m==='sleep',swell=Math.sin(t),swimming=m==='swim';
 const purple='#af91c9',dark='#9474b1',pale='#d9c2e6',glasses='#393344';
 g.translate(0,swell*(asleep?2:4));
 // Eight continuous tapered arms. The four back arms sit behind the mantle.
 const order=[0,7,2,5,1,6,3,4];
 for(const i of order){
  const dx=i-3.5,x=160+dx*18,tip=160+dx*34,low=257+Math.cos(dx*.8)*26;
  const a=Math.sin(t+i*.72)*(swimming?12:m==='cheer'?9:4),side=dx<0?-1:1;
  const y=low+a, curl=tip+side*17, outer=tip+side*15;
  const d='M'+(x-13)+' 181 Q'+(x+dx*4-13)+' '+(218+a*.4)+' '+(tip-11)+' '+(y-9)+' Q'+(tip-9)+' '+(y+11)+' '+curl+' '+(y+9)+' Q'+(outer+side*13)+' '+(y+4)+' '+(outer+side*10)+' '+(y-10)+' Q'+(outer+side*2)+' '+(y-17)+' '+outer+' '+(y-5)+' Q'+(tip+9)+' '+(y+1)+' '+(tip+10)+' '+(y-12)+' Q'+(x+dx*4+10)+' '+(216+a*.4)+' '+(x+13)+' 181Z';
  path(g,d,i===0||i===7?dark:purple);
  e(g,tip+side*5,y-6,4,3,pale,null);e(g,tip+side*13,y+1,3,2.5,pale,null);
 }
 // Broad soft mantle, blending naturally over the arm roots.
 const body='M78 162 Q61 106 89 62 Q117 20 160 25 Q211 26 240 63 Q267 100 253 160 Q246 194 222 205 Q195 221 161 215 Q132 221 103 205 Q85 191 78 162Z';
 path(g,body,purple);
 path(g,'M78 153 Q96 186 132 194 Q161 203 191 195 Q230 194 251 165 Q246 194 222 205 Q195 221 161 215 Q132 221 103 205 Q85 191 78 162Z',dark,null);
 path(g,body,null);
 path(g,'M93 99 Q104 65 129 52',null,pale,5);
 for(const [x,y,r] of [[110,76,6],[126,58,4],[100,94,4]])e(g,x,y,r,r*.73,dark,null);
 let em=m==='wake'?(t<1.2?'sleep':t<3.1?'surprised':'idle'):m;
 // Lenses hug the rounded head; no long disconnected temple pieces.
 const cy=133;
 eye(g,125,cy,25,27,em,-.55);eye(g,192,cy,25,27,em,-.55);
 path(g,'M97 127 L81 135 M153 131 Q159 124 165 131 M220 127 L246 134',null,glasses,4.5);
 e(g,125,cy,29,30,null,glasses,5);e(g,192,cy,29,30,null,glasses,5);
 if(em==='angry'){path(g,'M106 104 L143 112 M176 112 L211 104',null,ink,4);}
 else if(em!=='sleep'&&em!=='blink')path(g,'M109 96 Q125 89 140 96 M178 96 Q193 89 207 97',null,dark,4);
 if(em==='idle'||em==='sleep')path(g,'M147 178 Q160 181 174 176',null,ink,3.8);
 else mouth(g,160,177,em,t,26);
 if(asleep){g.font='bold 17px system-ui';g.fillStyle='#d9c2e6';g.fillText('z',251,60+swell*3);g.font='bold 12px system-ui';g.fillText('z',270,40+swell*3);}
}
function turtle(g,m,t){
 const w=Math.sin(t),green='#9ab780',shell='#6c9167',dark='#587a58',cream='#fff0d9',cape='#91495f',gold='#e7b965';
 g.translate(0,w*2.5);
 rotate(g,250,213,w*(m==='swim'?.22:.08),()=>path(g,'M243 207 Q269 196 296 224 Q304 239 290 246 Q270 247 247 235Z',green));
 rotate(g,221,236,-w*.1,()=>path(g,'M211 230 Q232 220 249 238 Q263 256 248 269 Q233 276 215 252Z',dark));
 // Long neck flows from beneath the shell and supports the heavy old head.
 path(g,'M87 145 Q117 141 135 171 Q153 195 173 208 L145 237 Q108 227 94 205 Q73 178 77 158Z',green);
 const dome='M123 185 Q109 128 147 91 Q176 63 220 70 Q265 77 280 118 Q299 162 276 205 Q245 246 196 250 Q147 249 123 185Z';
 path(g,dome,dark);
 path(g,'M127 169 Q124 123 155 96 Q181 73 219 79 Q257 85 272 121 Q289 153 276 180 Q245 215 198 217 Q156 217 127 169Z',shell);
 path(g,'M157 98 L188 120 L173 158 L130 155 M188 120 L232 113 L258 93 M232 113 L253 156 L280 153 M173 158 L205 191 L200 217 M205 191 L253 156',null,dark,3.5);
 path(g,'M128 181 Q186 232 279 183 Q268 222 233 240 Q188 263 147 236Z','#c9b381');
 // Cape conforms to the front edge of the shell, leaving its back visible.
 const cloak='M120 154 Q146 164 169 155 Q182 168 188 189 Q207 226 236 239 Q218 263 185 271 Q151 279 112 259 Q124 230 120 200 Q110 177 120 154Z';
 path(g,cloak,cape);
 path(g,'M119 158 Q145 178 169 159',null,cream,12);
 path(g,'M118 254 Q156 275 185 265 Q214 260 232 242',null,gold,5);
 path(g,'M165 184 Q165 222 184 256',null,'#70364c',4);
 e(g,143,173,11,11,gold);e(g,143,173,4.5,4.5,'#b65f69',null);
 // Head connects over the neck and collar, with a naturally broad turtle beak.
 const head='M34 116 Q38 81 68 66 Q96 55 121 75 Q143 94 140 123 Q157 141 144 160 Q132 178 106 181 Q77 186 53 173 Q30 161 29 142 Q26 130 34 116Z';
 path(g,head,green);
 path(g,'M29 140 Q58 150 87 142 Q114 135 143 143 Q151 160 130 174 Q106 188 78 181 Q45 178 29 154Z','#c8d4a0',null);
 path(g,head,null);path(g,'M42 109 Q48 90 66 83',null,'#bed0a1',4);
 eye(g,54,118,16,20,m,-.8);eye(g,103,113,22,25,m,-.8);
 path(g,'M39 93 Q48 83 65 90 M83 85 Q103 71 121 85',null,cream,8);
 path(g,'M116 142 Q129 146 132 155 M115 149 Q125 153 127 160',null,dark,2.3);
 e(g,39,140,2.4,3.1,dark,null);e(g,49,139,2.3,2.9,dark,null);
 if(m==='idle')path(g,'M47 158 Q71 164 94 155',null,ink,3.8);else mouth(g,71,157,m,t,31);
 // Sceptre is held diagonally beside the front flipper, below the face.
 rotate(g,108,229,w*.045,()=>{
  path(g,'M91 210 L67 289',null,ink,12);path(g,'M91 210 L67 289',null,'#ae824c',7);
  path(g,'M79 203 Q65 193 73 180 Q83 169 95 181 Q109 173 115 185 Q121 199 105 208 Q91 216 79 203Z',gold);
  e(g,93,194,7,8,cream,ink,2);
  path(g,'M143 211 Q121 213 108 224 Q97 237 83 231 Q76 224 86 215 Q102 204 112 194 Q132 192 143 211Z',green);
  path(g,'M91 226 L100 218',null,dark,3);
 });
}
function draw(g,id,mode,i,n,variant,size=SIZE){if(id==='pirate'){drawSharkFrame(g,size,mode,i,n,variant==='friend');return;}if(id==='messenger'){drawCrabFrame(g,size,mode,i,n);return;}if(drawReferenceFrame(g,id,mode,i,n,variant))return;g.save();g.scale(SIZE/320,SIZE/320);g.lineCap='round';g.lineJoin='round';g.translate(160,160);g.scale(.88,.88);g.translate(-160,-160);const t=i/n*TAU;
let m=mode;if(mode==='idle'&&i>=n-4&&i<n-1)m='blink';if(mode==='blink'&&(i<3||i>=n-3))m='idle';
if(mode==='cheer'){g.translate(160,160);g.rotate(Math.sin(t)*.045);g.translate(-160,-160);}
if(mode==='wake'){g.translate(0,-Math.sin(t/2)*9);}
if(id==='pirate')shark(g,m,t,variant==='friend');else if(id==='messenger')crab(g,m,t);else if(id==='octopus')octopus(g,m,t);else turtle(g,m,t);g.restore();}
export function getCastSheet(id,mode='idle',variant=''){if(!castNames[id])throw Error('Unknown character '+id);if(!animations[mode])mode='idle';const key=[id,mode,variant].join(':');if(cache.has(key)){const s=cache.get(key);cache.delete(key);cache.set(key,s);return s;}const n=animations[mode],size=['pirate','messenger'].includes(id)?512:SIZE,cols=size===512?6:8,sheet=document.createElement('canvas');sheet.width=size*Math.min(n,cols);sheet.height=size*Math.ceil(n/cols);const g=sheet.getContext('2d'),frames=[];for(let i=0;i<n;i++){const x=i%cols*size,y=Math.floor(i/cols)*size;g.save();g.beginPath();g.rect(x,y,size,size);g.clip();g.translate(x,y);draw(g,id,mode,i,n,variant,size);g.restore();frames.push([x,y,size,size]);}const value={sheet,frames,fps:FPS};cache.set(key,value);while(cache.size>1&&[...cache.values()].reduce((sum,a)=>sum+a.sheet.width*a.sheet.height*4,0)>64*1024*1024){const k=cache.keys().next().value;cache.delete(k);}while(cache.size>3)cache.delete(cache.keys().next().value);return value;}
export function paintFrame(canvas,atlas,index){const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(atlas.sheet,...atlas.frames[index%atlas.frames.length],0,0,canvas.width,canvas.height);}
