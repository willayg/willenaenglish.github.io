// Locally animated wildlife and falling leaves, distinct from the cached forest.
// None of these objects participates in collision, collection or input.
export const skyColors=['#9bb9a5','#9fbba2','#a4bfa2','#a8c2a2','#aec7a5','#b5caa5','#b7cba7','#bccdac','#c3cdb2','#cfcdb6','#d5c9b6','#ddc1b7','#e2b9ac','#e5b7a3'];
const rand=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const TAU=2*Math.PI;
const P=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const ell=(g,x,y,rx,ry,c,a=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fillStyle=c;g.fill()};
const trees=[[51,303],[201,266],[413,114],[661,268],[828,-35],[1053,206],[1294,-36],[1566,238],[1857,59],[2078,277],[2117,445]];
const warm=['#e6a4ac','#d9899e','#eec19a','#e5aa73','#f4c8dc','#bfd6ae'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function butterfly(g,x,y,t,seed){
 const wing=.23+.77*Math.abs(Math.sin(t/88+seed)),color=['#d6c39a','#d595ac','#9acfc3'][seed%3];
 g.save();g.translate(x,y);g.rotate(Math.sin(t/420+seed)*.3);
 for(const side of [-1,1]){
  g.save();g.scale(side*wing,1);
  P(g,'M0 0C3 -12 15 -13 13 -3Q10 3 2 3C10 3 11 12 5 11Q1 9 0 2Z',color);
  P(g,'M2 0Q7 -6 10 -7Q9 -1 2 0Z','#f3ddbf');g.restore();
 }
 ell(g,0,1,1.15,4.7,'#4f5965',-.14);g.restore();
}
function bird(g,x,y,t,seed,dir){
 const colors=['#8bb7bb','#d2aaa1','#adbc9b'];
 g.save();g.translate(x,y);g.scale(dir,1);g.rotate(Math.sin(t/500+seed)*.06);
 P(g,'M-11 2L-18 5L-14 -3L-5 -3Z','#607b88');
 P(g,'M-12 0Q-8 -8 3 -6Q7 -13 12 -8Q16 -4 11 2Q6 9 -6 7Z',colors[seed%3]);
 P(g,'M8 -2L16 0L10 3Z','#dcc49a');
 ell(g,10,-6,1.2,1.2,'#31465b');
 g.save();g.translate(-3,0);g.rotate(Math.sin(t/104+seed)*.95-.25);
 P(g,'M1 1Q-5 -5 -13 -9Q-19 -7 -14 -1Q-8 7 1 1Z','#688b98');g.restore();
 g.restore();
}
function squirrel(g,x,y,t,seed,dir){
 g.save();g.translate(x,y);g.scale(dir,1);
 // A broad curling tail, ears, head and little paws in silhouette.
 P(g,'M-6 -7C-12 -6 -24 -12 -23 -25C-22 -35 -10 -36 -9 -26Q-9 -19 -15 -18Q-9 -13 -5 -15Z','#a27874');
 P(g,'M-8 -9Q-17 -19 -17 -26Q-15 -31 -12 -26Q-13 -17 -8 -13Z','#d09d8b');
 ell(g,-4,-8,9,7,'#b68e7a',-.38);ell(g,4,-13,7,7,'#bd9780');
 P(g,'M0 -17Q-3 -26 2 -24L5 -19Q9 -27 11 -23L10 -16Z','#b68e7a');
 P(g,'M7 -16Q12 -13 13 -11Q10 -9 7 -10Z','#e3c6ad');
 ell(g,7.5,-15,1.25,1.25,'#344051');ell(g,13,-12,1.2,1.1,'#66535a');
 const step=Math.sin(t/100+seed)*3;
 ell(g,2+step,-2,4,2,'#9d786b');ell(g,-7-step,-2,4,2,'#a78372');g.restore();
}
export function drawForestLife(g,stage,t,cx,cy,w,h){
 if(stage<3)return;
 // Use world coordinates. A visible margin avoids creatures popping at edges.
 const visible=(x,y,m=40)=>x>cx-m&&x<cx+w+m&&y>cy-m&&y<cy+h+m;
 if(reduced)t=0;
 g.save();
 // Fireflies begin with the first ferns. Their tiny lights are not orbs.
 const glows=stage<7?14:stage<11?23:30;
 for(let i=0;i<glows;i++){const x=48+rand(i+8)*2200+Math.sin(t/1900+i)*27,y=160+rand(i+87)*790+Math.cos(t/1300+i)*19;
  if(!visible(x,y))continue;
  const alpha=.22+.20*(1+Math.sin(t/680+i))*0.5;
  ell(g,x,y,4,4,`rgba(201,235,177,${alpha*.25})`);
  ell(g,x,y,1.5,1.5,`rgba(219,244,184,${alpha+.2})`);
 }
 // Squirrels explore the real forest floor, never open air or the platforms.
 if(stage>=6){
  for(let i=0;i<(stage>=10?3:2);i++){const start=[320,1172,2040][i],phase=t/2400+i*1.6;
   const x=start+Math.sin(phase)*90,y=1000-Math.abs(Math.sin(t/170+i))*3;
   if(visible(x,y)) squirrel(g,x,y,t,i,Math.cos(phase)>=0?1:-1)
  }
 }
 // Birds fly between the actual crowns. Their paths drift slowly.
 if(stage>=7){
  for(let i=0;i<(stage>=10?6:3);i++){const [ax,ay]=trees[(i*3+1)%trees.length],phase=t/3300+i*2.1;
   const x=ax+Math.sin(phase)*165,y=ay-28+Math.cos(phase*.84)*40;
   if(visible(x,y))bird(g,x,y,t,i,Math.cos(phase)>=0?1:-1)
  }
 }
 // Butterflies follow the blooming branches, with smaller pairs near roots.
 if(stage>=9){
  for(let i=0;i<(stage>=13?12:stage>=11?9:5);i++){const [ax,ay]=trees[(i*7+2)%trees.length],nearGround=i%3===0;
   const x=(nearGround?190+i*180:ax)+Math.sin(t/1500+i)*46,y=(nearGround?954:ay+68)+Math.cos(t/910+i)*29;
   if(visible(x,y))butterfly(g,x,y,t,i);
  }
 }
 // Petals/foliage emerge from actual crown coordinates. Disappear beneath
 // the floor rather than float forever. All particles are deterministic.
 if(stage>=9){
  const n=stage>=13?58:stage>=12?40:stage>=11?27:stage>=10?15:8;
  for(let i=0;i<n;i++){
   const [ax,ay]=trees[i%trees.length],u=(t*.000065*(.8+rand(i+12))+rand(i+4))%1;
   const x=ax+(rand(i*3+41)-.5)*56+Math.sin(u*11+i)*36+u*(rand(i+99)-.4)*115;
   const y=ay+10+u*(1000-ay);if(!visible(x,y)||y>998)continue;
   const alpha=Math.min(1,u*8,(1-u)*8)*.70,leaf=stage>=11&&i%3!==0;
   const color=warm[i%warm.length];g.save();g.translate(x,y);g.rotate(Math.sin(u*17+i)*1.2+i);
   g.scale(1,.42+.58*Math.abs(Math.sin(t/440+i)));g.globalAlpha=alpha;
   P(g,leaf?'M0 5Q-5 0 0 -6Q5 -1 0 5Z':'M0 4C-6 0 -4 -5 0 -5C4 -5 6 0 0 4Z',color);
   g.restore();
  }
 }
 // The final light remains translucent so original indigo wood and
 // turquoise silhouettes survive. No large opaque overlays.
 if(stage>=10){
  const x=cx+w*.74,y=cy+h*.08,rad=Math.max(w,h)*.9;
  const light=g.createRadialGradient(x,y,0,x,y,rad);
  light.addColorStop(0,`rgba(255,218,166,${.045+(stage-10)*.016})`);
  light.addColorStop(.45,'rgba(244,184,144,.025)');light.addColorStop(1,'rgba(244,184,144,0)');
  g.fillStyle=light;g.fillRect(cx,cy,w,h);
 }
 g.restore();
}
