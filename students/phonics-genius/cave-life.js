// Faceted, hand-drawn cave wildlife. Independent, deterministic motion
// keeps the same creatures in world coordinates when the camera pans.
const TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const fract=x=>x-Math.floor(x);
const easing=x=>x*x*(3-2*x);
const hash=n=>fract(Math.sin(n*127.1+311.7)*43758.5453);
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=1.25)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d))};
function ellipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()}
function color(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}
function glow(g,x,y,r,c){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c+'31');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
const palette=hue=>({deep:color('#203349',hue,.27),mid:color('#627d9c',hue,.48),fac:color('#91b7c5',hue,.65),rim:color('#d9f2e6',hue,.35),dark:'#1f3545',eye:'#dff5e9'});

function moth(g,t,seed,hue,flight=1){
 const p=palette(hue),wave=Math.sin(t*.011+seed),f=.25+.75*Math.abs(wave),tilt=wave*3;
 glow(g,0,0,31,hue);
 // Independently hinged wings; the abdomen and antennae do not flap.
 for(const side of [-1,1]){
  g.save();g.scale(side,1);g.rotate(tilt*.025*side);g.scale(f,1);
  const grad=g.createLinearGradient(0,-4,31,-15);grad.addColorStop(0,p.deep);grad.addColorStop(.62,p.fac+'dd');grad.addColorStop(1,p.rim+'de');
  path(g,'M3 -6C10 -20 22 -34 33 -27C44 -19 34 -7 19 -1Q10 4 3 -6Z',grad);
  path(g,'M3 1C13 -6 28 -3 29 11C31 22 12 26 5 15Z',p.mid+'e8');
  path(g,'M4 -6 21 -25 33 -27 20 -12 19 -1Z',p.rim+'66');
  path(g,'M5 1 19 1 29 11 16 13 12 23Z',p.fac+'70');
  line(g,'M4 -5Q15 -13 28 -25M13 -11 19 -1M7 3Q17 8 24 16M12 5 17 17',p.rim+'a0',.8);
  ellipse(g,25,-17,2.6,3.8,p.rim+'99');ellipse(g,21,12,2.1,2.4,p.rim+'80');
  g.restore();
 }
 const grad=g.createLinearGradient(-5,0,5,0);grad.addColorStop(0,p.deep);grad.addColorStop(.5,p.rim);grad.addColorStop(1,p.mid);ellipse(g,0,4,3.8,12,grad);ellipse(g,0,-8,5,5,p.mid);
 for(let j=0;j<3;j++)line(g,'M-2 '+(j*4+2)+'Q0 '+(j*4+4)+' 2 '+(j*4+2),p.deep+'aa',.9);
 line(g,'M-2 -10Q-7 -20 -12 -21M2 -10Q7 -20 12 -21',p.rim+'b0',1.15);ellipse(g,-12,-21,1.4,1.4,hue);ellipse(g,12,-21,1.4,1.4,hue);
}
function salamander(g,t,seed,hue,moving=1){
 const p=palette(hue),phase=t*.009+seed,breath=1+.024*Math.sin(t*.003+seed),tail=5*Math.sin(phase*.57)*moving+3*Math.sin(t*.002+seed);
 g.scale(1,breath);
 // Long articulated tail, tapering to a flexible point.
 const tg=g.createLinearGradient(-49,-5,1,4);tg.addColorStop(0,p.mid+'80');tg.addColorStop(1,p.deep);
 path(g,'M-12 -4Q-24 -9 -34 '+(-2+tail*.5)+'Q-43 '+(tail)+' -56 '+(tail-3)+'Q-46 '+(tail+6)+' -36 '+(tail*.7+5)+'Q-24 8 -12 8Z',tg);
 line(g,'M-14 1Q-28 1 -37 '+(tail*.65)+'Q-46 '+(tail+3)+' -53 '+(tail-2),p.fac+'b0',1.4);
 // Hind legs then foreground legs, each with a knee, ankle and tiny toes.
 const limb=(xx,offset,far)=>{
  const a=phase+offset,step=Math.sin(a)*moving,lift=Math.max(0,Math.cos(a))*moving*4,kx=xx-3+step*4,ky=9+(far?-2:2),fx=xx+step*10-1,fy=18-lift+(far?-4:0),c=far?p.deep:p.mid;
  line(g,'M'+xx+' 2Q'+kx+' '+ky+' '+fx+' '+fy,c,far?3:4);
  line(g,'M'+fx+' '+fy+'l4 0m-4 0 2 3m-2 -3 -2 2',far?p.mid:p.fac,1.15);
 };
 limb(-12,0,true);limb(12,Math.PI,true);
 const grad=g.createLinearGradient(0,-12,0,10);grad.addColorStop(0,p.fac);grad.addColorStop(.42,p.mid);grad.addColorStop(1,p.deep);
 path(g,'M-25 -4Q-15 -13 1 -12Q14 -13 22 -7Q32 -12 40 -5Q45 0 41 6Q35 12 24 7Q7 15 -8 10Q-19 8 -25 -4Z',grad);
 path(g,'M19 -5Q28 -13 38 -6L43 -1 37 1 26 0Z',p.fac+'c0');
 // Crystals grow from the animal's back as asymmetrical little scales.
 for(let j=0;j<5;j++){const x=-19+j*8,h=[6,8,12,9,5][j];path(g,'M'+(x-3)+' -7L'+(x+1)+' '+(-7-h)+' '+(x+6)+' -9 '+(x+3)+' -4Z',j%2?p.mid:p.fac);line(g,'M'+(x+1)+' '+(-7-h)+'L'+(x+3)+' -4',p.rim+'85',.7)}
 limb(-12,Math.PI,false);limb(13,0,false);
 const blink=(t+seed*111)%4200>4070;ellipse(g,33,-3,3.4,blink?.45:3.1,p.eye);if(!blink)ellipse(g,34,-3,1.55,2,p.dark);line(g,'M38 4q-4 2 -8 1',p.deep,1);
 for(let j=0;j<4;j++)ellipse(g,-10+j*6,4+Math.sin(j*3)*2,1.1,1.5,p.rim+'6a');
}
function fish(g,t,seed,hue,speed=1){
 const p=palette(hue),phase=t*.009+seed,swish=Math.sin(phase)*6,tail=swish*.8;
 // Translucent tail and fins articulate around the body.
 path(g,'M-19 -2Q-30 '+(-5+tail/2)+' -43 '+(-16+tail)+'Q-51 '+(-4+tail)+' -44 '+tail+'Q-50 '+(4+tail)+' -43 '+(15+tail)+'Q-30 '+(6+tail/2)+' -19 3Z',p.mid+'b0');
 line(g,'M-20 0Q-31 '+(tail*.45)+' -43 '+(-13+tail)+'M-30 '+(tail*.45)+'L-43 '+(12+tail),p.rim+'70',1);
 const grad=g.createLinearGradient(0,-15,0,14);grad.addColorStop(0,p.deep);grad.addColorStop(.38,p.fac);grad.addColorStop(.72,p.mid);grad.addColorStop(1,p.deep);
 path(g,'M-25 0Q-20 -9 -9 -13Q7 -18 22 -7Q32 -2 29 4Q19 16 0 14Q-16 11 -25 0Z',grad);
 path(g,'M-8 -11Q4 -26 16 -12L10 -8Z',p.mid+'a0');path(g,'M-5 10Q2 21 11 10L4 8Z',p.fac+'80');
 path(g,'M-22 0 -8 -10 8 -2 -6 4Z',p.rim+'3b');path(g,'M-5 4 8 -2 19 8 5 12Z',p.deep+'52');
 g.save();g.translate(4,3);g.rotate(Math.sin(phase+1)*.35);path(g,'M-2 -2Q-14 4 -5 11Q5 8 3 2Z',p.fac+'a0');g.restore();
 line(g,'M19 -6Q14 0 19 7',p.deep+'b0',1.2);ellipse(g,22,-3,3,2.6,p.eye);ellipse(g,23,-3,1.3,1.7,p.dark);line(g,'M27 4l3 -1',p.deep,1);
}
function bat(g,t,seed,hue){
 const p=palette(hue),flap=Math.sin(t*.009+seed),fold=.48+.52*Math.abs(flap);
 for(const side of [-1,1]){g.save();g.scale(side,1);g.rotate(flap*.23);g.scale(fold,1);
  const grad=g.createLinearGradient(0,-11,40,13);grad.addColorStop(0,p.mid);grad.addColorStop(1,p.deep+'d0');
  path(g,'M3 -4Q12 -17 22 -22L40 -13Q31 -1 34 9Q21 2 15 16Q8 7 3 8Z',grad);line(g,'M4 -3 22 -22 34 9M4 0 22 -5 15 16',p.fac+'8c',1.25);g.restore();}
 ellipse(g,0,1,6,12,p.deep);path(g,'M-6 -5 -6 -16 0 -10 6 -16 6 -5Q0 2 -6 -5Z',p.mid);ellipse(g,-2.7,-6,1.2,1.5,p.rim);ellipse(g,2.7,-6,1.2,1.5,p.rim);
}
// Compatibility for direct renderer previews; animation stays local to its body.
export function caveCreature(g,x,y,s,t,kind=0,hue='#81cfe2',pose={}){
 g.save();g.translate(x,y);g.rotate(pose.angle||0);g.scale(s*(pose.face||1),s);g.globalAlpha*=pose.opacity??1;
 const seed=pose.seed??x*.013;const type=typeof kind==='string'?kind:['moth','lizard','fish'][kind%3];
 if(type==='moth')moth(g,t,seed,hue,pose.moving);else if(type==='lizard')salamander(g,t,seed,hue,pose.moving??1);else if(type==='bat')bat(g,t,seed,hue);else fish(g,t,seed,hue,pose.moving);
 g.restore()
}
// Curved flight, variable speed, climbing and gliding: no horizontal ping-pong.
export function caveFlight(g,x,y,t,seed,hue,kind='moth',scale=.85,range=90){
 const u=t*(kind==='bat'?.00036:.00024)+seed*1.73,ph=u+.17*Math.sin(u*1.9);
 const dx=Math.cos(ph)*range+Math.sin(ph*2)*range*.18,dy=Math.sin(ph)*27+Math.cos(ph*2.4)*11;
 const vx=-Math.sin(ph)*range+Math.cos(ph*2)*range*.36,vy=Math.cos(ph)*27-Math.sin(ph*2.4)*26.4;
 const angle=clamp(vy/Math.max(42,Math.abs(vx)),-.48,.48)*Math.sign(vx||1);
 caveCreature(g,x+dx,y+dy,scale*(.86+.14*Math.sin(ph+seed)),t,kind,hue,{angle,face:vx>=0?1:-1,seed,opacity:.78});
}
// Pause, look, walk, turn and climb around a small rock surface. Motion
// is always bounded by the caller's actual wall/ledge.
export function caveCrawler(g,x,y,t,seed,hue,{wall=false,scale=.8}={}){
 const cycle=fract(t/13500+seed*.173),a=cycle<.22?0:cycle<.84?easing((cycle-.22)/.62)*TAU:TAU;
 const moving=cycle>=.22&&cycle<.84?Math.min(1,(cycle-.22)*12,(.84-cycle)*12):0;
 const dx=Math.cos(a)*30,dy=Math.sin(a)*9,face=-Math.sin(a)>=0?1:-1;
 const turn=Math.atan2(Math.cos(a)*9,-Math.sin(a)*30),angle=wall?turn+Math.PI/2:clamp(turn*(face===1?1:-1),-.20,.20);
 const X=wall?x-dy:x+dx,Y=wall?y+dx:y+dy*.35;
 if(!wall){g.save();g.globalAlpha=.2;ellipse(g,X,Y+13*scale,25*scale,4*scale,'#091327');g.restore()}
 caveCreature(g,X,Y,scale,t,'lizard',hue,{angle,face:wall?1:face,seed,moving,opacity:.93});
}
// A fish's speed changes through a looping 2-D swim route. Tail, body,
// depth, turning and fin movement are separate; surface glow is subdued.
export function caveSwimmer(g,x,y,t,seed,hue,scale=.68,offset=0){
 const u=t*.00031+seed*1.81+offset*.3,ph=u+.16*Math.sin(u*2),rx=94+seed%3*14;
 const xx=x+Math.cos(ph)*rx+offset*24,yy=y+Math.sin(ph)*25+Math.sin(ph*2.4)*10+offset*8;
 const vx=-Math.sin(ph)*rx,vy=Math.cos(ph)*25+Math.cos(ph*2.4)*24;
 const shade=.37+.19*(1+Math.sin(ph+1.7))/2;
 g.save();g.beginPath();g.rect(x-230,302,460,172);g.clip();
 caveCreature(g,xx,yy,scale*(.88+.12*Math.sin(ph+1)),t,'fish',hue,{angle:clamp(vy/Math.max(50,Math.abs(vx)),-.42,.42)*Math.sign(vx||1),face:vx>=0?1:-1,seed:seed+offset,opacity:shade});
 const uBubble=fract(t*.00038+seed*.33+offset);if(uBubble<.75){g.globalAlpha=.18*(1-uBubble);g.strokeStyle='#c9eef0';g.lineWidth=.8;g.beginPath();g.ellipse(xx-9*Math.sign(vx||1),yy-7-uBubble*27,1.8+uBubble,2.1+uBubble,0,0,TAU);g.stroke()}g.restore();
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
