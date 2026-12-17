// Original procedural alien fantasy biomes. Geometry is decorative; word
// platform physics, grading, and collision coordinates remain unchanged.
import {worldAt} from './campaign.js?v=2';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
function mix(a,b,t){const n=s=>s.startsWith('#')?[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)):s.match(/\d+(?:\.\d+)?/g).map(Number);const x=n(a),y=n(b);return 'rgb('+x.map((v,i)=>Math.round(lerp(v,y[i],t))).join(',')+')'}
function ellipse(g,x,y,rx,ry,c,rot=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rot,0,Math.PI*2);g.fill()}
function poly(g,pts,c){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill()}
function line(g,pts,c,width){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.stroke()}
function orb(g,w,x,y,r,alpha){g.save();g.globalAlpha=alpha;const grad=g.createRadialGradient(x-r*.35,y-r*.4,1,x,y,r);grad.addColorStop(0,w.light);grad.addColorStop(.55,w.color);grad.addColorStop(1,w.dark);ellipse(g,x,y,r,r,grad);g.beginPath();g.arc(x,y,r,0,7);g.clip();for(let k=0;k<8;k++){const xx=x+Math.sin(k*2.41)*r*.76,yy=y+Math.cos(k*1.71)*r*.76;if(w.motif==='ruins'){ellipse(g,xx,yy,r*(.04+k%3*.06),r*(.04+k%3*.06),w.stone)}else if(w.motif==='ice'){poly(g,[[xx-r*.18,yy+r*.12],[xx,yy-r*.24],[xx+r*.13,yy+r*.12]],w.light)}else{g.globalAlpha=alpha*.24;ellipse(g,xx,yy,r*.45,r*.10,w.light,k*.23)}}g.restore();if(w.motif==='rings'){g.save();g.globalAlpha=alpha*.7;g.translate(x,y);g.rotate(-.28);g.strokeStyle=w.light;g.lineWidth=Math.max(2,r*.08);g.beginPath();g.ellipse(0,0,r*1.65,r*.38,0,0,Math.PI*2);g.stroke();g.restore()}}
function landmark(g,w,x,y,s,k,clock){
 g.save();g.translate(x,y);g.scale(s,s);
 switch(w.motif){
 case 'forest':line(g,[[0,0],[0,-95]],w.stone,10);ellipse(g,-18,-70,32,46,w.dark,-.4);ellipse(g,21,-81,32,48,w.color,.4);break;
 case 'ruins':poly(g,[[-39,0],[-36,-115],[-22,-126],[-8,-103],[-8,0]],w.dark);poly(g,[[12,0],[10,-85],[24,-99],[38,-80],[40,0]],w.stone);poly(g,[[-40,-119],[30,-108],[37,-91],[-38,-101]],w.color);for(let n=0;n<4;n++)ellipse(g,-22,-25-n*19,4,7,w.light);break;
 case 'fungi':line(g,[[0,0],[-9,-56],[0,-103]],w.stone,13);ellipse(g,0,-100,58,21,w.dark);ellipse(g,0,-109,57,23,w.color);ellipse(g,-9,-120,31,8,w.light);for(let n=0;n<6;n++){ellipse(g,-40+n*15,-105+Math.sin(n*2)*7,4,4,w.light)}line(g,[[28,0],[37,-43]],w.stone,7);ellipse(g,37,-46,26,10,w.light);break;
 case 'forge':poly(g,[[-48,0],[-27,-137],[-8,-110],[10,-151],[45,0]],w.dark);line(g,[[-18,-110],[-8,-76],[-18,-46],[5,0]],w.light,3);line(g,[[17,-113],[8,-65],[31,-30]],w.color,4);break;
 case 'bones':g.strokeStyle=w.light;g.lineWidth=13;g.beginPath();g.moveTo(-43,0);g.bezierCurveTo(-58,-140,51,-142,43,0);g.stroke();for(let n=0;n<4;n++){line(g,[[-35+n*22,-91-Math.sin(n)*13],[-27+n*17,-67]],w.light,5)}break;
 case 'isles':ellipse(g,0,-100,63,20,w.light);poly(g,[[-59,-99],[59,-99],[30,-64],[0,-38],[-34,-65]],w.dark);line(g,[[-15,-78],[-23,-30],[-20,3]],w.color,5);ellipse(g,-20,12,22,8,w.haze);break;
 case 'rings':g.strokeStyle=w.light;g.lineWidth=9;g.beginPath();g.ellipse(0,-65,43,65,-.3,0,7);g.stroke();g.strokeStyle=w.color;g.lineWidth=4;g.beginPath();g.ellipse(0,-65,60,75,-.3,0,7);g.stroke();break;
 case 'jellies':{const bob=Math.sin(clock*.6+k)*8;g.translate(0,bob);ellipse(g,0,-90,38,24,w.color);ellipse(g,-7,-100,21,8,w.light);for(let n=0;n<5;n++){g.strokeStyle=w.light;g.lineWidth=2.5;g.beginPath();g.moveTo(-25+n*12,-78);g.bezierCurveTo(-35+n*12,-50,-10+n*12,-28,-25+n*12,-8);g.stroke()}break}
 case 'ice':for(let n=0;n<4;n++){const x=-38+n*24,h=65+(n%2)*56;poly(g,[[x-13,0],[x-9,-h*.72],[x+4,-h],[x+16,-h*.68],[x+13,0]],n%2?w.color:w.dark);poly(g,[[x+4,-h],[x+16,-h*.68],[x+5,-h*.51],[x-9,-h*.72]],w.light)}break;
 }
 g.restore();
}
export function drawAlienScenery(g,view,level,z,clock){
 const from=worldAt(level-1),to=worldAt(level),W=800,H=640,space=clamp((z-.85)/1.8,0,1),arrival=clamp((z-3.2)/1.8,0,1);
 g.save();const grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,mix(mix(from.sky,'#12152d',space),to.sky,arrival));grad.addColorStop(1,mix(mix(from.haze,'#252a49',space),to.haze,arrival));g.fillStyle=grad;g.fillRect(0,0,W,H);
 g.globalAlpha=.3+.7*space;for(let i=0;i<105;i++){const x=(i*173.317+53)%W,y=(i*97.719+29+z*11)%H;ellipse(g,x,y,i%13===0?1.8:.65,i%13===0?1.8:.65,i%5===0?to.light:'#f8f8ff')}g.globalAlpha=1;
 // Separate departure and approach, with layered alien silhouettes.
 for(const [w,a,base] of [[from,1-space,485+z*150],[to,arrival,lerp(720,505,arrival)]]){
 if(a<=.01)continue;g.save();g.globalAlpha=a;for(let layer=0;layer<2;layer++){const yy=base+layer*65;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W+20;x+=20)g.lineTo(x,yy+Math.sin(x/(70+layer*30)+level)*19+Math.cos(x/45+level)*11);g.lineTo(W,H);g.fillStyle=layer?w.stone:w.dark;g.fill()}
 for(let k=0;k<8;k++){const x=35+k*111,y=base+18+(k%3)*24;landmark(g,w,x,y,.65+(k%3)*.21,k,clock)}g.restore();}
 if(space>.01&&arrival<.98){g.save();const scale=Math.min(view.sx,view.height/H);g.translate(130,lerp(645,530,space));g.scale(scale/view.sx,scale/(view.height/H));orb(g,from,0,0,lerp(420,73,space),space*(1-arrival));g.restore()}
 if(z>.8){const t=clamp((z-.8)/4.2,0,1),a=clamp((z-.8)*1.3,0,1)*(1-clamp((z-4.6)/.4,0,1));g.save();const scale=Math.min(view.sx,view.height/H);g.translate(lerp(655,410,t),lerp(100,630,Math.pow(t,3)));g.scale(scale/view.sx,scale/(view.height/H));orb(g,to,0,0,lerp(30,460,Math.pow(t,2.6)),a);g.restore()}
 g.restore();
}
export function drawAlienPlatform(g,p,w,current){
 const x=p.x-p.w/2,y=p.y,width=p.w,shape=p.shape;g.save();g.translate(x,y);
 const depth=shape==='pillar'?82:shape==='stump'?55:shape==='branch'?38:49;
 poly(g,[[0,0],[width,0],[width*.91,depth*.56],[width*.65,depth],[width*.41,depth*.89],[width*.12,depth*.5]],w.dark);
 poly(g,[[4,4],[width-5,4],[width*.83,depth*.4],[width*.53,depth*.65],[width*.22,depth*.45]],w.stone);
 if(w.motif==='fungi'){ellipse(g,width*.5,4,width*.5,9,w.color);for(let i=0;i<3;i++)ellipse(g,width*(.24+i*.24),depth*.35,5,6,w.light)}
 else if(w.motif==='ice'||w.motif==='forge'){for(let i=1;i<4;i++){const xx=width*i/4;poly(g,[[xx-8,10],[xx+4,6],[xx+9,depth*.52],[xx-3,depth*.67]],i%2?w.light:w.color)}}
 else if(w.motif==='ruins'||w.motif==='rings'){for(let i=1;i<5;i++)line(g,[[width*i/5,11],[width*i/5-5,depth*.45]],w.light,2)}
 else if(w.motif==='bones'){line(g,[[width*.18,12],[width*.5,depth*.65],[width*.82,12]],w.light,5)}
 else{for(let i=1;i<4;i++)ellipse(g,width*i/4,depth*.38,5,3,w.light)}
 g.fillStyle=current?w.light:w.color;g.fillRect(0,-3,width,8);g.fillStyle=w.light;g.fillRect(5,-3,width-10,2);g.restore();
}
