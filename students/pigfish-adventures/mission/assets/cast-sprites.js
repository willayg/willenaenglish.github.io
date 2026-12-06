// Pigfish Adventures supporting cast — hand-authored flat character geometry.
// Transparent raster frames are baked on demand and shared by the mission and viewer.
const TAU=Math.PI*2, ink='#25252d';
export const FPS=24,SIZE=320;
export const castNames={pirate:'Shark pirate',messenger:'Messenger crab',octopus:'Octopus',king:'Turtle king'};
export const animations={idle:48,talk:24,blink:12,swim:24,walk:24,sleep:48,wake:24,surprised:20,angry:24,sad:24,cheer:24};
export const castModes={pirate:['idle','talk','blink','swim','surprised','angry','sad','cheer'],messenger:['idle','talk','blink','walk','surprised','angry','sad','cheer'],octopus:['idle','talk','blink','swim','sleep','wake','surprised','angry','sad','cheer'],king:['idle','talk','blink','swim','surprised','angry','sad','cheer']};
const paths=new Map(),cache=new Map();
function path(g,d,fill,stroke=ink,w=5){let p=paths.get(d);if(!p){p=new Path2D(d);if(paths.size>1800)paths.clear();paths.set(d,p);}if(fill){g.fillStyle=fill;g.fill(p);}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p);}}
function e(g,x,y,rx,ry,fill,stroke=ink,w=5){g.beginPath();g.ellipse(x,y,rx,Math.max(.1,ry),0,0,TAU);if(fill){g.fillStyle=fill;g.fill();}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke();}}
function rotate(g,x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);fn();g.restore();}
function eye(g,x,y,rx,ry,m,look=-1){let shut=m==='sleep'||m==='blink';if(shut){path(g,'M'+(x-rx*.88)+' '+y+' Q'+x+' '+(y+ry*.65)+' '+(x+rx*.88)+' '+y,null,ink,5);return;}e(g,x,y,rx,ry,'#fff9e9');e(g,x+look*rx*.31,y+1,rx*.48,ry*.64,'#202931',null);e(g,x+look*rx*.34-3,y-ry*.26,3,3,'#fff',null);}
function mouth(g,x,y,m,t,w=27){if(m==='talk'&&Math.sin(t*2)>.05||m==='surprised'||m==='wake'){e(g,x,y,w*.45,Math.max(4,m==='surprised'?13:9+Math.sin(t*2)*4),'#633941',ink,3);e(g,x,y+4,w*.24,3,'#e78b83',null);}else{const curve=m==='sad'||m==='angry'?-8:m==='sleep'?0:6;path(g,'M'+(x-w*.5)+' '+y+' Q'+x+' '+(y+curve)+' '+(x+w*.5)+' '+y,null,ink,4);}}
function brow(g,x,y,m){if(m==='angry')path(g,'M'+(x-15)+' '+(y-5)+' L'+(x+15)+' '+(y+5),null,ink,5);else path(g,'M'+(x-14)+' '+(y+4)+' Q'+x+' '+(y-9)+' '+(x+14)+' '+(y+4),null,ink,5);}
function shark(g,m,t,friend){const wave=Math.sin(t)*(m==='swim'?0.24:.10);g.translate(0,Math.sin(t)*3);
rotate(g,255,185,wave,()=>{path(g,'M248 175 Q280 155 300 111 Q319 141 302 171 L288 187 Q318 208 313 246 Q273 225 246 207Z','#7497ad');});
path(g,'M177 118 Q202 51 251 43 Q245 85 269 135Z','#7497ad');
path(g,'M193 221 Q224 237 227 260 Q213 278 196 251Z','#7497ad');
path(g,'M40 158 Q60 122 130 119 Q206 95 251 143 Q282 172 265 213 Q235 252 169 258 Q91 259 43 220 Q21 201 22 180 Q24 165 40 158Z','#769aaf');
path(g,'M24 182 Q66 187 99 202 Q168 232 264 194 Q258 229 215 247 Q137 274 64 237 Q27 216 24 182Z','#e5e9e7',null);
path(g,'M40 158 Q60 122 130 119 Q206 95 251 143 Q282 172 265 213 Q235 252 169 258 Q91 259 43 220 Q21 201 22 180 Q24 165 40 158Z',null);
rotate(g,196,204,-wave*.7,()=>path(g,'M195 199 Q163 218 173 250 Q180 273 206 245 Q228 219 208 206Z','#769aaf'));
path(g,'M205 158 Q195 172 202 182 M218 160 Q208 174 215 184',null,'#40596b',4);
eye(g,83,159,23,28,m);brow(g,83,127,m);
path(g,'M105 139 L193 111',null,'#232a34',9);path(g,'M112 145 Q126 133 146 141 Q160 153 147 174 Q132 185 118 173 Q108 166 112 145Z','#252e3c');
e(g,40,182,2,3,ink,null);e(g,51,184,2,3,ink,null);
if(m==='talk'||m==='surprised'||m==='cheer'){const d=7+Math.abs(Math.sin(t*2))*13;path(g,'M54 205 Q95 223 141 204 Q125 '+(224+d)+' 99 '+(225+d)+' Q72 '+(224+d)+' 54 205Z','#65373f');path(g,'M62 209 L76 215 L73 224Z M85 217 L99 219 L94 229Z M108 217 L122 211 L116 224Z','#fff8e8',ink,2);}else if(m==='angry'||m==='sad'){mouth(g,100,215,m,t,55);}else{path(g,'M53 205 Q97 222 142 199 Q126 229 101 230 Q73 228 53 205Z','#623a40');path(g,'M65 209 L81 215 L76 223Z M91 216 L105 216 L98 225Z M114 213 L128 205 L121 218Z','#fff8e8',ink,2);}
path(g,'M166 111 Q195 104 217 117 L247 105 L237 127 L262 141 Q242 155 215 136 L191 125Z','#c84841');
path(g,'M56 119 Q31 109 41 86 Q73 99 96 64 Q120 19 160 17 Q199 19 223 62 Q245 92 272 74 Q284 102 259 119 Q160 145 56 119Z','#263142');
path(g,'M45 95 Q80 113 106 77 Q127 29 160 29 Q194 30 216 73 Q239 105 269 86',null,'#ffc865',8);
e(g,158,62,15,16,'#fff3d8',null);path(g,'M149 69 V81 H167 V69Z','#fff3d8',null);e(g,152,61,4,5,'#263142',null);e(g,165,61,4,5,'#263142',null);path(g,'M138 86 L179 70 M138 70 L179 86',null,'#fff3d8',5);
function sock(x,y){g.save();g.translate(x,y);path(g,'M0 0 L23 4 L18 23 Q36 28 34 38 Q27 50 4 39 L-6 30Z','#c94c47');path(g,'M-1 10 L20 15 M-4 22 L19 27',null,'#fff5e5',6);g.restore();}
rotate(g,201,242,wave,()=>sock(207,239));if(friend)rotate(g,165,251,-wave,()=>sock(160,249));
}
function crab(g,m,t){const w=Math.sin(t),walk=m==='walk',up=m==='cheer'?-.22:0;g.translate(0,walk?Math.sin(t*2)*4:Math.sin(t)*2);
for(let side of [-1,1])for(let i=0;i<3;i++){let x=160+side*(40-i*4),xx=160+side*(92-i*23),y=189+i*8,yy=244+i*9+(walk?Math.sin(t*2+i*1.6+side)*10:Math.sin(t+i)*2);path(g,'M'+x+' '+y+' Q'+(xx+side*18)+' '+(y-2)+' '+xx+' '+yy,null,ink,18);path(g,'M'+x+' '+y+' Q'+(xx+side*18)+' '+(y-2)+' '+xx+' '+yy,null,'#d95434',10);}
for(let side of [-1,1]){g.save();g.translate(160+side*68,161);g.scale(side,1);g.rotate(side*w*.09+up);path(g,'M-6 15 Q28 12 38 -16 Q17 -37 27 -65 Q34 -78 47 -82 Q41 -56 59 -46 Q66 -75 83 -85 Q115 -67 103 -33 Q96 -14 68 -8 L11 37Z','#f2633e');path(g,'M43 -19 Q71 -5 91 -28 Q86 -13 68 -8 L11 37Z','#ce4d31',null);g.restore();}
path(g,'M117 147 L104 90 M203 147 L215 90',null,ink,17);path(g,'M117 147 L104 90 M203 147 L215 90',null,'#e95a39',10);
path(g,'M85 165 Q83 128 133 119 Q191 111 220 133 Q252 158 233 199 Q212 235 159 238 Q100 236 85 197Z','#f2643f');
path(g,'M88 192 Q147 219 233 191 Q223 230 162 238 Q110 236 88 192Z','#d95030',null);
eye(g,104,78,25,29,m);eye(g,215,78,25,29,m);brow(g,104,42,m);brow(g,215,42,m);
mouth(g,159,166,m,t,38);
path(g,'M103 139 Q143 184 208 218',null,ink,17);path(g,'M103 139 Q143 184 208 218',null,'#aa7043',11);
path(g,'M190 191 Q228 178 250 193 L255 232 Q252 253 217 253 Q190 250 185 231Z','#a66d3f');path(g,'M190 191 Q226 177 250 193 L250 209 Q226 224 190 210Z','#bf8b54');e(g,225,216,5,5,'#e5b969',ink,2);
}
function octopus(g,m,t){let sleeping=m==='sleep',drowsy=sleeping?1:0;g.translate(0,Math.sin(t)*(sleeping?2:4));const stretch=m==='swim'?15:m==='cheer'?12:5;
for(let i=0;i<8;i++){let x=91+i*20,dx=(i-3.5),xx=160+dx*38,yy=253+Math.cos(dx*.8)*35,off=Math.sin(t+i*.82)*stretch;let p='M'+x+' 192 Q'+(x+dx*6)+' '+(236+off)+' '+xx+' '+(yy+off)+' Q'+(xx+Math.sign(dx)*22)+' '+(yy-6+off)+' '+(xx+Math.sign(dx)*15)+' '+(yy-26+off);path(g,p,null,ink,30);path(g,p,null,i%2?'#af8bc6':'#a583be',21);e(g,xx,yy+off,4,3,'#d9bfe0',null);e(g,xx+Math.sign(dx)*9,yy-6+off,4,3,'#d9bfe0',null);}
path(g,'M79 171 Q55 102 101 50 Q135 13 188 31 Q253 49 258 116 Q269 174 228 204 Q205 226 160 223 Q108 221 79 171Z','#b394cf');path(g,'M78 151 Q113 211 192 205 Q223 202 246 183 Q227 221 161 223 Q103 221 79 171Z','#9876b0',null);
for(const [x,y,r] of [[101,72,9],[122,51,6],[91,96,7],[109,103,4]])e(g,x,y,r,r*.72,'#9876b0',null);
let em=m==='wake'?(Math.sin(t/2)<.45?'sleep':'surprised'):m;
eye(g,125,139,28,29,em,1);eye(g,199,139,28,29,em,1);
path(g,'M93 135 L72 140 M153 135 Q162 127 171 135 M227 135 L243 130',null,'#343240',5);
for(const x of [125,199])e(g,x,139,31,32,null,'#343240',5);
brow(g,125,96,em);brow(g,199,96,em);mouth(g,163,188,em,t,31);
if(drowsy){g.font='bold 19px system-ui';g.fillStyle='#e8ddef';g.fillText('z',255,64+Math.sin(t)*4);g.font='bold 13px system-ui';g.fillText('z',277,43+Math.sin(t)*4);}
}
function turtle(g,m,t){const w=Math.sin(t);g.translate(0,w*3);
rotate(g,254,211,w*.10,()=>path(g,'M247 206 Q284 201 301 243 Q290 260 256 239Z','#7c9b66'));
path(g,'M109 180 Q100 99 175 70 Q248 43 282 106 Q312 157 277 218 Q242 259 179 253 Q124 245 109 180Z','#668653');
path(g,'M127 167 Q123 113 169 86 Q229 58 264 108 Q287 134 283 168 Q245 216 188 215 Q145 209 127 167Z','#8da96c');
path(g,'M173 83 L194 128 L161 169 L130 153 M194 128 L238 137 L265 108 M238 137 L258 190 M161 169 L173 211',null,'#587447',4);
path(g,'M101 174 Q135 175 152 199 L128 229 Q91 223 76 183Z','#96b467');
path(g,'M29 144 Q20 101 57 76 Q92 50 129 74 Q159 90 154 130 Q159 163 136 185 Q105 206 62 189 Q28 181 29 144Z','#a0bd70');
path(g,'M33 148 Q67 158 98 147 Q132 149 145 167 Q120 197 84 195 Q45 190 33 148Z','#b9c881',null);
eye(g,54,119,16,20,m);eye(g,104,118,23,26,m);
path(g,'M39 92 Q54 79 68 90 M85 86 Q103 73 121 86',null,'#fff7e2',10);e(g,45,144,3,3,'#557447',null);e(g,60,141,3,3,'#557447',null);
path(g,'M117 151 Q132 154 137 162 M120 158 Q133 162 135 169',null,'#718d55',2.5);mouth(g,86,166,m,t,35);
path(g,'M133 170 Q163 186 180 167 Q231 168 267 209 Q291 241 300 253 Q289 276 260 276 Q215 252 182 251 Q137 284 100 262 Q121 224 133 170Z','#85374f');
path(g,'M133 175 Q153 193 180 174 M103 255 Q143 267 181 243 Q222 241 270 267 Q290 274 300 253',null,'#f2c765',8);
e(g,161,188,15,15,'#edbc54');e(g,161,188,7,7,'#fbdc80',null);
rotate(g,177,227,w*(m==='swim'?.25:.08),()=>{path(g,'M178 219 Q151 231 149 260 Q151 280 175 274 Q201 255 199 231Z','#99b76c');path(g,'M160 266 L169 248 M175 267 L183 250',null,'#688951',3);});
g.save();g.translate(-22,24);rotate(g,53,216,w*.035,()=>{path(g,'M53 127 L55 285',null,ink,15);path(g,'M53 127 L55 285',null,'#b17a44',9);e(g,52,112,22,25,'#efba56');path(g,'M52 126 Q34 119 42 104 Q58 91 65 109 Q70 120 59 123',null,'#9a6639',4);e(g,54,217,17,19,'#99b76c');});g.restore();
}
function draw(g,id,mode,i,n,variant){g.save();g.scale(SIZE/320,SIZE/320);g.lineCap='round';g.lineJoin='round';g.translate(160,160);g.scale(.88,.88);g.translate(-160,-160);const t=i/n*TAU;
let m=mode;if(mode==='idle'&&i>=n-4&&i<n-1)m='blink';if(mode==='blink'&&(i<3||i>=n-3))m='idle';
if(mode==='cheer'){g.translate(160,160);g.rotate(Math.sin(t)*.045);g.translate(-160,-160);}
if(mode==='wake'){g.translate(0,-Math.sin(t/2)*9);}
if(id==='pirate')shark(g,m,t,variant==='friend');else if(id==='messenger')crab(g,m,t);else if(id==='octopus')octopus(g,m,t);else turtle(g,m,t);g.restore();}
export function getCastSheet(id,mode='idle',variant=''){if(!castNames[id])throw Error('Unknown character '+id);if(!animations[mode])mode='idle';const key=[id,mode,variant].join(':');if(cache.has(key)){const s=cache.get(key);cache.delete(key);cache.set(key,s);return s;}const n=animations[mode],cols=8,sheet=document.createElement('canvas');sheet.width=SIZE*Math.min(n,cols);sheet.height=SIZE*Math.ceil(n/cols);const g=sheet.getContext('2d'),frames=[];for(let i=0;i<n;i++){const x=i%cols*SIZE,y=Math.floor(i/cols)*SIZE;g.save();g.beginPath();g.rect(x,y,SIZE,SIZE);g.clip();g.translate(x,y);draw(g,id,mode,i,n,variant);g.restore();frames.push([x,y,SIZE,SIZE]);}const value={sheet,frames,fps:FPS};cache.set(key,value);while(cache.size>3){const k=cache.keys().next().value;cache.delete(k);}return value;}
export function paintFrame(canvas,atlas,index){const g=canvas.getContext('2d');g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(atlas.sheet,...atlas.frames[index%atlas.frames.length],0,0,canvas.width,canvas.height);}
