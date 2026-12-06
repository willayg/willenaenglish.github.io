// Royal guard — flat, editable vector artwork and matching animated poses.
// All geometry is defined once and shared by the SVG workshop and canvas atlas.
const ink='#332e36',shell='#c95d42',shade='#a84239',light='#ef9166',navy='#34536c',steel='#7892a4',gold='#e8bd70',cream='#fff0d5',burgundy='#85394e';
const P=(d,fill,stroke=ink,w=5)=>({d,fill,stroke,w});
const E=(cx,cy,rx,ry,fill,stroke=ink,w=5)=>({cx,cy,rx,ry,fill,stroke,w});
const groups=[
 {id:'left-legs',pivot:[141,244],shapes:[P('M149 213Q105 206 76 233L53 271Q50 285 64 281L99 248 151 247Z',shell),P('M161 234Q112 239 97 278L94 306Q98 318 109 306L128 270 170 257Z',shell),P('M183 247Q140 264 142 303L150 324Q160 332 165 318L168 285 198 263Z',shade)]},
 {id:'right-legs',pivot:[259,244],shapes:[P('M251 213Q295 206 324 233L347 271Q350 285 336 281L301 248 249 247Z',shell),P('M239 234Q288 239 303 278L306 306Q302 318 291 306L272 270 230 257Z',shell),P('M217 247Q260 264 258 303L250 324Q240 332 235 318L232 285 202 263Z',shade)]},
 {id:'left-claw',pivot:[118,214],shapes:[P('M132 191Q88 186 75 157L48 173Q70 219 119 229L142 211Z',shell),P('M80 181C48 197 18 173 19 139Q20 100 50 85Q61 80 55 94Q46 118 63 133Q77 114 74 93Q73 83 84 90Q112 110 113 139Q112 168 80 181Z',shell),P('M24 150Q53 182 83 161Q101 150 111 132Q115 174 80 181Q43 196 24 150Z',shade,'none'),P('M31 128Q34 111 47 100','none',light,5),P('M81 184L102 204 119 184 98 167Z',steel),P('M88 180L109 195','none',gold,4)]},
 {id:'right-claw',pivot:[282,214],shapes:[P('M268 191Q312 186 325 157L352 173Q330 219 281 229L258 211Z',shell),P('M320 181C352 197 382 173 381 139Q380 100 350 85Q339 80 345 94Q354 118 337 133Q323 114 326 93Q327 83 316 90Q288 110 287 139Q288 168 320 181Z',shell),P('M376 150Q347 182 317 161Q299 150 289 132Q285 174 320 181Q357 196 376 150Z',shade,'none'),P('M369 128Q366 111 353 100','none',light,5),P('M319 184L298 204 281 184 302 167Z',steel),P('M312 180L291 195','none',gold,4)]},
 {id:'shell',pivot:[200,220],shapes:[P('M104 205Q110 160 158 151Q200 134 242 151Q290 160 296 205Q305 253 267 280Q200 313 133 280Q95 253 104 205Z',shell),P('M105 228Q200 284 295 228Q285 281 200 296Q115 281 105 228Z',shade,'none'),P('M119 190Q139 164 172 160','none',light,6)]},
 {id:'breastplate',pivot:[200,230],shapes:[P('M120 197Q200 217 280 197L274 255Q242 282 200 293Q158 282 126 255Z',navy),P('M128 205Q200 225 272 205L268 218Q200 240 132 218Z',steel,'none'),P('M132 244Q200 272 268 244L264 258Q200 291 136 258Z',burgundy),P('M134 244Q200 269 266 244','none',gold,5),P('M180 225L190 237 200 220 210 237 220 225 216 248H184Z',gold,ink,3),P('M185 249H215','none',gold,4)]},
 {id:'eye-stalks',pivot:[200,164],shapes:[P('M155 168L147 118Q160 104 175 115L181 166Z',shell),P('M245 168L253 118Q240 104 225 115L219 166Z',shell)]},
 {id:'helmet',pivot:[200,128],shapes:[P('M132 129Q131 72 174 55Q200 42 226 55Q269 72 268 129L251 151H149Z',navy),P('M143 108Q154 72 179 66Q204 58 230 71Q252 83 258 108Z',steel,'none'),P('M188 57V40Q200 16 212 40V57Z',burgundy),P('M194 57V37Q200 30 206 37V57Z',gold,'none'),P('M130 123Q200 113 270 123L267 141Q200 132 133 141Z',gold),P('M190 116L200 105 210 116 200 126Z',burgundy,ink,3),P('M133 140L145 168 153 158 148 140ZM267 140L255 168 247 158 252 140Z',steel)]},
 {id:'eyes',pivot:[200,164],shapes:[E(164,153,21,24,cream),E(236,153,21,24,cream),E(158,157,8,13,ink,'none'),E(230,157,8,13,ink,'none'),P('M143 140L181 150M218 150L257 140','none',ink,5)]},
 {id:'mouth',pivot:[200,185],shapes:[P('M184 184Q200 177 216 184','none',ink,5)]}
];
function pose(part,mode,i,n){const t=2*Math.PI*i/Math.max(1,n),w=mode==='base'?0:Math.sin(t),walking=mode==='walk'||mode==='escort';let a=0,dy=0,sy=1;
 if(part.id==='left-legs')a=walking?.13*Math.sin(t):0;
 if(part.id==='right-legs')a=walking?-.13*Math.sin(t):0;
 if(part.id==='left-claw')a=mode==='arrest'?-.25-.09*w:walking?-.08*w:mode==='angry'?-.15:mode==='salute'?-.6-.08*w:.018*w;
 if(part.id==='right-claw')a=mode==='arrest'?.25+.09*w:walking?.08*w:mode==='angry'?.15:.018*w;
 if(part.id==='eyes')sy=mode==='blink'?Math.max(.08,1-Math.sin(Math.PI*i/Math.max(1,n-1))**2):mode==='angry'?.8:mode==='idle'&&i>=n-8&&i<=n-2?Math.max(.12,1-Math.sin(Math.PI*(i-n+8)/6)**2):1;
 if(part.id==='mouth'&&mode==='talk')sy=1+2*Math.abs(Math.sin(t*2));
 return {a,dy,sy};
}
const attr=(s)=>' fill="'+s.fill+'" stroke="'+s.stroke+'" stroke-width="'+s.w+'" stroke-linecap="round" stroke-linejoin="round"';
export function guardSVG(){return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+groups.map(part=>'<g id="'+part.id+'">'+part.shapes.map(s=>s.d?'<path d="'+s.d+'"'+attr(s)+'/>':'<ellipse cx="'+s.cx+'" cy="'+s.cy+'" rx="'+s.rx+'" ry="'+s.ry+'"'+attr(s)+'/>').join('')+'</g>').join('')+'</svg>';}
export function drawGuardFrame(g,size=1024,mode='base',i=0,n=1){const t=2*Math.PI*i/Math.max(1,n),walking=mode==='walk'||mode==='escort';g.save();g.scale(size/400,size/400);if(walking)g.translate(0,-4*Math.abs(Math.sin(t*2)));g.lineJoin='round';g.lineCap='round';for(const part of groups){const p=pose(part,mode,i,n),[x,y]=part.pivot;g.save();g.translate(x,y+p.dy);g.rotate(p.a);g.scale(1,p.sy);g.translate(-x,-y);for(const s of part.shapes){let path;if(s.d)path=new Path2D(s.d);else{path=new Path2D();path.ellipse(s.cx,s.cy,s.rx,s.ry,0,0,Math.PI*2);}if(s.fill!=='none'){g.fillStyle=s.fill;g.fill(path);}if(s.stroke!=='none'){g.strokeStyle=s.stroke;g.lineWidth=s.w;g.stroke(path);}}g.restore();}g.restore();}
export function createGuardPose(){const c=document.createElement('canvas');c.width=c.height=1024;drawGuardFrame(c.getContext('2d'));return c;}
