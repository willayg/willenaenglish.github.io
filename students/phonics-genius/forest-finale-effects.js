// A bounded shower of hand-shaped leaves, petals and flowers. The particles
// use the same storybook palette as the fully awake forest, with no raster art.
const colors=['#e38aa7','#f5b9cf','#ed776e','#f2ad75','#f6d58d','#b9dca3','#9fd3bc','#eec1ad','#cf688e'];
const random=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
const TAU=Math.PI*2,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function petals(g,col){
 g.fillStyle=col;
 for(let j=0;j<5;j++){g.save();g.rotate(j*TAU/5);g.beginPath();g.moveTo(0,.5);g.bezierCurveTo(-4,-1,-5,-5,-2,-7);g.quadraticCurveTo(1,-9,4,-6);g.bezierCurveTo(7,-2,5,-1,0,.5);g.fill();g.restore()}
 g.fillStyle='#fff0b3';g.beginPath();g.arc(0,0,2,0,TAU);g.fill()
}
function leaf(g,col){
 g.fillStyle=col;g.beginPath();g.moveTo(0,5);g.bezierCurveTo(-7,1,-7,-5,1,-10);g.bezierCurveTo(8,-6,7,1,0,5);g.fill();g.strokeStyle='#e7e6c980';g.lineWidth=.7;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(2,-2,1,-8);g.stroke()
}
export function drawForestFinaleBurst(g,b,t){
 const age=t-b.start;if(age<0||age>1850)return;
 g.save();const pop=Math.min(1,age/620),r=45+pop*115;
 if(pop<1){g.globalAlpha=(1-pop)*.68;g.strokeStyle='#fff1c9';g.lineWidth=3.2;g.beginPath();g.arc(b.x,b.y,r,0,TAU);g.stroke();g.globalAlpha=(1-pop)*.28;g.strokeStyle='#a6e7d7';g.lineWidth=7;g.beginPath();g.arc(b.x,b.y,r+7,0,TAU);g.stroke()}
 const count=reduced?18:78;
 for(let i=0;i<count;i++){
  const delay=(i%8)*14,age2=age-delay;if(age2<0)continue;
  const u=Math.min(1,age2/1720),life=Math.min(1,u*12,(1-u)*4);
  if(life<=0)continue;const theta=i*2.399963+random(i+81)*.36,spread=(.35+random(i+7)*.65)*b.extent,radius=38+spread*(1-(1-u)**2.3);
  const px=b.x+Math.cos(theta)*radius,py=b.y+Math.sin(theta)*radius+(reduced?0:80*u*u),size=(.57+random(i+143)*.85)*(1-.22*u);
  const col=colors[i%colors.length];
  g.save();g.globalAlpha=life*.91;g.translate(px,py);g.rotate(theta+i*.17+(reduced?0:u*(i%2?3:-3)));g.scale(size,size*.88);
  if(i%4===0)petals(g,col);else if(i%4===1||i%4===2)leaf(g,col);else{g.fillStyle=col;g.beginPath();g.ellipse(0,0,3.5,5,0,0,TAU);g.fill()}
  g.restore()
 }
 g.restore()
}
