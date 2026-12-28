// Small living silhouettes: built from facets, not emoji or sprites.
// Their motion is independent of practice targets and they never block taps.
const TAU=Math.PI*2;
const poly=(g,pts,fill)=>{g.fillStyle=fill;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
export function caveCreature(g,x,y,s,t,kind=0,hue='#81cfe2'){
 g.save();g.translate(x,y);g.scale(s,s);
 const phase=t*.002+x*.017;
 if(kind%3===0){ // crystalline cave moth
  const wing=.30+.70*Math.abs(Math.sin(t*.008+x));g.scale(1,wing);poly(g,[[-4,1],[-25,-15],[-34,-3],[-13,14]],hue+'99');poly(g,[[4,1],[25,-15],[34,-3],[13,14]],hue+'99');poly(g,[[-4,2],[-25,-15],[-14,4],[-13,14]],'#d8fffac0');poly(g,[[4,2],[25,-15],[14,4],[13,14]],'#e8fffac0');ellipse(g,0,1,3,14,'#bad9e3');
 }else if(kind%3===1){ // low crystal lizard
  poly(g,[[-20,2],[-34,6],[-48,-1],[-20,-6],[-3,-8],[18,-9],[34,-3],[23,6],[-5,9]],'#576b7d');poly(g,[[-18,2],[-4,-18],[3,1],[15,-15],[23,2]],hue+'cc');poly(g,[[16,-4],[27,-9],[36,-4],[26,2]],'#afc6b8');ellipse(g,28,-5,2,2,'#f4efcd');
  g.strokeStyle='#81999f';g.lineWidth=2.5;g.lineCap='round';for(let j=0;j<4;j++){const xx=-13+j*10;g.beginPath();g.moveTo(xx,6);g.lineTo(xx+Math.sin(phase+j*.9)*8,13);g.lineTo(xx+8+Math.sin(phase+j*.9)*8,14);g.stroke()}
 }else{ // crystalline fish just beneath the surface
  const tail=Math.sin(phase*2)*8;poly(g,[[-24,0],[-35,-12+tail],[-35,12+tail],[-22,3]],hue+'77');poly(g,[[-24,0],[-9,-12],[10,-8],[22,0],[9,9],[-8,12]],hue+'c0');poly(g,[[-24,0],[-9,-12],[10,-8],[9,0]],'#dafff3a0');ellipse(g,15,-2,2.3,2.3,'#153547');
 }
 g.restore()
}
export function heatFissure(g,x,y,s=1,t=0){
 g.save();g.translate(x,y);g.scale(s,s);const points=[[-38,-80],[-14,-45],[-25,-18],[0,2],[-6,30],[15,54],[9,90]];g.lineJoin='round';g.lineCap='round';for(const [w,c] of [[15,'#b6242335'],[7,'#f4423570'],[2.7,'#ff8d55'],[.9,'#ffd899']]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.stroke()}g.strokeStyle='#e9583a9c';g.lineWidth=1.6;g.beginPath();g.moveTo(-25,-18);g.lineTo(-55,-34);g.lineTo(-69,-19);g.stroke();g.restore()
}
export function steam(g,x,y,t,scale=1,seed=0){
 g.save();g.translate(x,y);g.scale(scale,scale);for(let j=0;j<6;j++){const u=(t*.00032+j/6+seed*.21)%1,bx=Math.sin(u*5+j)*16,by=-u*105,r=8+u*27;const q=g.createRadialGradient(bx,by,1,bx,by,r);q.addColorStop(0,'rgba(233,219,210,'+(.23*Math.sin(Math.PI*u))+')');q.addColorStop(1,'rgba(233,219,210,0)');g.fillStyle=q;g.fillRect(bx-r,by-r,2*r,2*r)}g.restore()
}
export function geyser(g,x,y,t,power=1){
 g.save();g.translate(x,y);const h=180*power;const q=g.createLinearGradient(0,-h,0,25);q.addColorStop(0,'#f5fffac9');q.addColorStop(.35,'#bae9e1bf');q.addColorStop(1,'#e7fff760');
 g.fillStyle=q;g.beginPath();g.moveTo(-35,5);g.bezierCurveTo(-17,-h*.3,-44,-h*.75,-14,-h);g.quadraticCurveTo(6,-h-12,25,-h+9);g.bezierCurveTo(43,-h*.6,13,-h*.2,39,5);g.closePath();g.fill();
 for(let j=0;j<24;j++){const u=(t*.0015+j*.071)%1,dx=Math.sin(j*2.4+u*4)*u*60*power;ellipse(g,dx,-u*h+Math.sin(j*2)*10,2.2+u*2,3.3+u*4,'#effff9b0')}
 steam(g,0,-h*.55,t,1.1,1);g.restore()
}
