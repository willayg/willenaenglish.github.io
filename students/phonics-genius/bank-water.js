// Shared ground-level wetness and bounded, time-based footstep/landing spray.
// These pools are drawn at the collision floor, not on a distant water layer.
// Every wetness query uses the same footprint used by the shoreline painter.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const specs={
 frozen:{start:2,centers:[452,1812,760,1180,1520,2050,560,1320,110],color:['#bfe9ed','#70b9d4','#93d4df']},
 river:{start:1,centers:[2120,1360,740,270,1040,1660,1800,480,85],color:['#bce5cd','#68b1ac','#9ed5bd']}
};
export function bankPools(theme,stage){
 const s=specs[theme];if(!s||stage<s.start)return [];
 const advanced=stage>=6,progress=(stage-s.start)/(13-s.start),count=Math.min(s.centers.length,2+Math.floor((stage-s.start)*.75));
 return s.centers.slice(0,count).map((x,i)=>{
  let rx=28+progress*(theme==='frozen'?115:145)+(i%3)*9,ry=7+progress*12+(i%2)*3;
  // Keep the portal plinth dry; avoid an abrupt pool cut at its base.
  if(theme==='frozen'&&x>300)rx=Math.min(rx,x-350);
  return {x,y:1000,rx:Math.max(12,rx),ry,depth:advanced?.8+progress*.2:.36+progress*.5};
 })
}
export function bankWetness(theme,x,y,stage){
 if(Math.abs(y-1000)>4)return 0;
 return bankPools(theme,stage).reduce((d,p)=>{
  const norm=(x-p.x)/p.rx;
  if(Math.abs(norm)>.95)return d;
  return Math.max(d,p.depth*Math.sqrt(1-norm*norm));
 },0)
}
export function drawBankPools(g,theme,stage,l,r){
 const s=specs[theme];if(!s)return;
 for(const p of bankPools(theme,stage)){
  if(p.x+p.rx<l||p.x-p.rx>r)continue;
  const {x,y,rx,ry}=p;
  g.save();g.beginPath();
  g.moveTo(x-rx,y);
  g.bezierCurveTo(x-rx*.77,y-ry*.9,x-rx*.24,y-ry*1.12,x+rx*.04,y-ry*.74);
  g.bezierCurveTo(x+rx*.56,y-ry*1.3,x+rx*.89,y-ry*.53,x+rx,y);
  g.bezierCurveTo(x+rx*.84,y+ry*.92,x+rx*.23,y+ry*1.21,x-rx*.08,y+ry*.83);
  g.bezierCurveTo(x-rx*.58,y+ry*1.18,x-rx*.92,y+ry*.55,x-rx,y);g.closePath();
  const grad=g.createLinearGradient(0,y-ry,0,y+ry);grad.addColorStop(0,s.color[0]);grad.addColorStop(.38,s.color[1]);grad.addColorStop(1,s.color[2]);g.fillStyle=grad;g.globalAlpha=.83;g.fill();
  g.globalAlpha=.75;g.strokeStyle=s.color[0];g.lineWidth=1.3;g.stroke();g.clip();
  g.globalAlpha=.65;g.strokeStyle='#e1faf6';g.lineWidth=.85;
  for(let j=0;j<3;j++){const q=x-rx*.7+j*rx*.62;g.beginPath();g.moveTo(q,y-2+j*3);g.quadraticCurveTo(q+rx*.13,y-3+j*3,q+rx*.27,y-2+j*3);g.stroke()}
  g.restore()
 }
}
export function createBankSplash(){
 let drops=[],rings=[],powder=[],clock=0,lastStep=-1,lastSurface='',sequence=0;
 const random=()=>{const n=Math.sin(++sequence*78.233)*43758.5453;return n-Math.floor(n)};
 function emit(x,y,depth,dir,impact){
  const count=impact?12:5+Math.floor(depth*3);
  for(let i=0;i<count;i++){
   const side=i%2?1:-1,v=(35+random()*65)*(impact?1.3:1)*(0.65+depth*.4);
   drops.push({x:x+side*5,y:y-1,vx:side*v-dir*(impact?7:24),vy:-(37+random()*78)*(impact?1.35:1),life:.55+random()*.25,age:0,r:1.2+random()*1.9});
  }
  rings.push({x,y:y+2,age:0,life:impact?.78:.55,impact,depth});
  if(drops.length>90)drops.splice(0,drops.length-90);
  if(rings.length>14)rings.splice(0,rings.length-14);
 }
 function snowBurst(x,y,depth,dir,impact){
  // Small ice crystals arc out from the paws; softer clouds hang low.
  const count=impact?10+Math.floor(depth*12):4+Math.floor(depth*6);
  for(let i=0;i<count;i++){
   const side=impact?(i%2?1:-1):-dir;
   powder.push({x:x+(random()-.5)*12,y:y-2,floor:y+2,vx:side*(24+random()*54)*(impact?1.45:1),vy:-(25+random()*65)*(impact?1.4:1),life:.34+random()*.34,age:0,r:1.2+random()*2.6,soft:i%3===0,depth});
  }
  if(powder.length>104)powder.splice(0,powder.length-104)
 }
 function update(dt,{x,y,depth,walking,landed,face,enabled,snow=0}){
  dt=clamp(dt,0,.05);clock+=dt;
  for(const d of drops){d.age+=dt;d.x+=d.vx*dt;d.vy+=330*dt;d.y+=d.vy*dt}
  drops=drops.filter(d=>d.age<d.life&&!(d.y>1004&&d.vy>0));
  for(const r of rings)r.age+=dt;rings=rings.filter(r=>r.age<r.life);
  for(const p of powder){p.age+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=145*dt;p.vx*=Math.pow(.48,dt)}
  powder=powder.filter(p=>p.age<p.life&&(p.y<p.floor+6||p.vy<0));
  const surface=enabled?(depth>.18?'wet':snow>.12?'snow':''):'';
  if(surface&&(landed||(walking&&(surface!==lastSurface||clock-lastStep>.19)))){
    const xx=landed?x:x-face*7;
    if(surface==='wet')emit(xx,y,depth,face,landed);
    else snowBurst(xx,y,snow,face,landed);
    lastStep=clock
  }
  if(!walking&&!landed)lastSurface='';
  else lastSurface=surface;
 }
 function draw(g,l,t,r,b){
  g.save();g.lineWidth=1.3;
  for(const p of rings){if(p.x<l-60||p.x>r+60||p.y<t-60||p.y>b+60)continue;const u=p.age/p.life,rx=5+u*(p.impact?43:29);g.globalAlpha=(1-u)*.8;g.strokeStyle='#d6fff5';g.beginPath();g.ellipse(p.x,p.y,rx,rx*.24,0,0,TAU);g.stroke()}
  for(const p of drops){if(p.x<l-10||p.x>r+10||p.y<t-10||p.y>b+10)continue;g.globalAlpha=clamp(1-p.age/p.life,0,1)*.9;g.fillStyle='#c9f6f7';g.strokeStyle='#91cfd9';g.lineWidth=.6;g.beginPath();g.ellipse(p.x,p.y,p.r*.65,p.r*1.5,Math.atan2(-p.vx,p.vy),0,TAU);g.fill();g.stroke()}
  for(const p of powder){
   if(p.x<l-22||p.x>r+22||p.y<t-22||p.y>b+22)continue;
   const u=p.age/p.life,fade=(1-u)*(.50+.45*p.depth);
   g.globalAlpha=fade;g.fillStyle=p.soft?'#edf7fc':'#fbfeff';
   const rx=p.soft?p.r*(1.5+u*2.2):p.r*(1+u*.35);
   g.beginPath();g.ellipse(p.x,p.y,rx,p.soft?rx*.72:rx*.85,0,0,TAU);g.fill()
  }
  g.restore()
 }
 function reset(){drops=[];rings=[];powder=[];lastStep=-1;lastSurface='';clock=0}
 return {update,draw,reset,snapshot:()=>({drops:drops.length+powder.length,rings:rings.length})}
}
