// Forest-only visual response. A correct answer radiates successive damped
// harmonics; a mistake sends several red resonances back to the wrong orb.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TAU=Math.PI*2;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function ring(g,x,y,r,alpha,core,halo,width){
 if(r<0||alpha<=0)return;
 g.globalAlpha=alpha*.22;g.strokeStyle=halo;g.lineWidth=width*3.4;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
 g.globalAlpha=alpha;g.strokeStyle=core;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();
}
export function drawForestResonance(g,w,t,stage){
 const age=t-w.start,extent=w.extent||650,reverse=!w.correct;
 if(age<0)return true;
 if(age>(reverse?1820:1500))return false;
 g.save();
 if(reduced){const u=clamp(age/900,0,1);ring(g,w.x,w.y,reverse?29:45,(1-u)*.65,reverse?'#ef6275':'#b0eac9',reverse?'#ff8b90':'#a0e4dc',2.7);g.restore();return age<900}
 if(!reverse){
  // Light rings arrive in successive waves, each softer than the last.
  const core=stage>=11?'#ffe5bd':stage>=5?'#d8f8c5':'#c3fff0',halo=stage>=11?'#efc49c':stage>=5?'#81d3ad':'#69dce5';
  for(let j=0;j<4;j++){const u=(age-j*100)/1120;if(u<0||u>1)continue;const r=20+extent*1.44*u;ring(g,w.x,w.y,r,(.79-j*.135)*(1-u)**1.3,core,halo,4.1-j*.7)}
  const u=clamp(age/380,0,1);if(u<1){g.globalAlpha=(1-u)*.28;g.fillStyle=core;g.beginPath();g.arc(w.x,w.y,16+u*14,0,TAU);g.fill()}
 }else{
  // Contracting red rings are visible well before the energy reaches the
  // orb; smaller radii start first so they stay readable on portrait phones.
  for(let j=0;j<3;j++){const u=(age-j*75)/1450;if(u<0||u>1)continue;const r=14+extent*(1-j*.23)*(1-u)**1.05;
   const a=(.92-j*.15)*Math.min(1,u*9+.16,(1-u)*8+.16);ring(g,w.x,w.y,r,a,'#ff5166','#dc284c',5.2-j*.9)
  }
  // Stable particle bearings, pulled from the scene into the wrong letter.
  const u=clamp(age/1430,0,1);
  for(let i=0;i<36;i++){
   const a=i*2.399963,lag=(i%5)*.035,p=clamp((u-lag)/(1-lag),0,1),r=13+extent*(.34+(i%7)*.09)*(1-p)**1.16;
   if(p<=0||p>=1)continue;
   const tx=w.x+Math.cos(a)*r,ty=w.y+Math.sin(a)*r,len=5+12*p;
   g.globalAlpha=Math.sin(Math.PI*p)*.75;g.strokeStyle=i%3?'#ff8794':'#ffc0ba';g.lineWidth=2;g.lineCap='round';g.beginPath();g.moveTo(tx+Math.cos(a)*len,ty+Math.sin(a)*len);g.lineTo(tx,ty);g.stroke();
   g.fillStyle='#ffb7b0';g.beginPath();g.arc(tx,ty,1.7,0,TAU);g.fill();
  }
  const focus=clamp((age-720)/700,0,1),fade=1-clamp((age-1450)/350,0,1);
  if(focus>0){const h=g.createRadialGradient(w.x,w.y,5,w.x,w.y,38);h.addColorStop(0,'#ff5168a0');h.addColorStop(.64,'#f3647b47');h.addColorStop(1,'#d43b5900');g.globalAlpha=focus*fade;g.fillStyle=h;g.beginPath();g.arc(w.x,w.y,38,0,TAU);g.fill()}
 }
 g.restore();return true
}
