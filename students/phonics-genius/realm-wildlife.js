// Lightweight articulated wildlife. All coordinates are local world pixels;
// no collision bodies, new raster textures, animation timers or game state.
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const tone=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const path=(g,d,c,outline=null,w=1)=>{const p=new Path2D(d);g.fillStyle=c;g.fill(p);if(outline){g.strokeStyle=outline;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(p)}};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const ellipse=(g,x,y,rx,ry,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,a,0,TAU);g.fill()};
const gradient=(g,x,y,X,Y,c)=>{let q=g.createLinearGradient(x,y,X,Y);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q};
// Travel a short beat of real walking, pause and look around, and walk back.
// The step phase comes from distance travelled, not a free-running foot wiggle.
export function wildlifePatrol(t,i,range,period=5500){
 const u=((t+i*913)%period)/period,walk=.34;
 let pos,face,travel,turn;
 if(u<walk){const p=smooth(u/walk);pos=mix(-range,range,p);face=1;travel=p*range*2;turn=smooth(u/.045)}
 else if(u<.5){pos=range;face=1;travel=range*2;turn=1-smooth((u-.43)/.07)}
 else if(u<.5+walk){const p=smooth((u-.5)/walk);pos=mix(range,-range,p);face=-1;travel=p*range*2;turn=smooth((u-.5)/.045)}
 else{pos=-range;face=-1;travel=range*2;turn=1-smooth((u-.93)/.07)}
 // narrowing around the turn reads as turning toward the viewer, never mirrored mid-stride
 const speed=u<walk?Math.sin(Math.PI*u/walk):u>=.5&&u<.5+walk?Math.sin(Math.PI*(u-.5)/walk):0;
 return {offset:pos,face,turn:.53+.47*turn,speed,gait:travel/14*TAU};
}
function eye(g,x,y,t,seed,s=1){
 const blink=(t+seed*1373)%4200<105;
 ellipse(g,x,y,2.9*s,2.9*s,'#563d46');
 if(blink){line(g,'M'+(x-2*s)+' '+y+'h'+4*s,'#e4bd90',s);return}
 ellipse(g,x+.5*s,y-.2*s,1.35*s,1.9*s,'#242f3b');
 ellipse(g,x+1*s,y-1.1*s,.75*s,.65*s,'#fff4d7');
}
function leg(g,hx,hy,gait,front,dark,light,far,speed){
 // Float the travelling foot during its recovery stroke; plant during contact.
 const swing=Math.sin(gait),lift=Math.max(0,Math.cos(gait))*3.8*speed;
 const footX=hx+(front?5:-6)+swing*5*speed,footY=-lift-(far?1.1:0);
 const kneeX=hx+(front?-4:5)+swing*2, kneeY=hy+6;
 line(g,'M'+hx+' '+hy+'Q'+kneeX+' '+kneeY+' '+footX+' '+footY,dark,3.9);
 line(g,'M'+hx+' '+hy+'Q'+kneeX+' '+kneeY+' '+footX+' '+footY,light,2.45);
 for(let j=-1;j<=1;j++){let end=footX+(front?3:-3)+j*1.5;line(g,'M'+footX+' '+footY+'L'+end+' '+(footY+j*.85),dark,1.4)}
}
// Gecko: tapered tail, curved body, two articulated pairs of feet with toes,
// individual dorsal scales, throat, little nostril, and an occasional blink.
export function paintGecko(g,x,y,groundY,t,i,m,excited=0,slope=0){
 const colors=[['#aa725b','#e2ab76','#f4d8ac'],['#687f73','#a8b98a','#e3d3a0'],['#9d6d75','#c69a87','#efd0a1']];
 const [dark,mid,light]=colors[i%3],edge='#5d4450',bob=Math.sin(m.gait*2)*.85*m.speed;
 g.save();g.translate(x,groundY);ellipse(g,0,1,22,2.5,'#4e364b29');g.restore();
 g.save();g.translate(x,y);g.rotate(Math.atan(slope));g.scale(m.face*m.turn,1);
 const tail1=-10+Math.sin(t/228+i)*3,tail2=-7+Math.sin(t/318+i-.8)*6;
 path(g,'M-15 -13C-24 -11 -27 '+(tail1+1)+' -33 '+tail1+'Q-43 '+(tail2+2)+' -52 '+tail2+'Q-43 '+(tail2-3)+' -34 '+(tail1-2)+'Q-22 -16 -14 -17Z',gradient(g,-50,-17,-13,-8,[dark,mid,dark]),edge,.85);
 line(g,'M-47 '+tail2+'Q-34 '+tail1+' -20 -15',light+'95',.9);
 g.save();g.translate(0,bob);
 leg(g,-12,-11,m.gait+Math.PI,false,edge,dark,true,m.speed);
 leg(g,10,-12,m.gait,true,edge,dark,true,m.speed);
 const body='M-18 -12Q-17 -20 -6 -22Q5 -24 12 -18Q17 -16 20 -12Q14 -7 5 -6Q-9 -5 -17 -9Z';
 path(g,body,gradient(g,0,-23,0,-5,[light,mid,dark]),edge,1.1);
 path(g,'M-15 -10Q-4 -7 9 -8L17 -12Q13 -4 0 -5Q-10 -5 -15 -10Z',light+'a6');
 // irregular, understated skin markings curve along the dorsal ridge
 for(let j=0;j<5;j++){let xx=-13+j*5,yy=-19+Math.abs(j-2)*.75;
  path(g,'M'+(xx-2)+' '+(yy-2)+'q4 -2 5 1l-2 4q-4 0 -3 -3Z',dark+'aa');
  ellipse(g,xx+1,yy+3,1.1,.65,light+'a5');
 }
 leg(g,-11,-10,m.gait,false,edge,mid,false,m.speed);
 leg(g,11,-11,m.gait+Math.PI,true,edge,mid,false,m.speed);
 g.save();g.translate(0,-excited*3+Math.sin(t/650+i)*.55*(1-m.speed));
 path(g,'M6 -17Q12 -24 18 -24Q25 -24 29 -18L31 -14Q28 -10 20 -10L12 -11Z',gradient(g,0,-25,0,-9,[light,mid,dark]),edge,1.05);
 path(g,'M14 -12Q23 -10 29 -15L30 -13Q25 -9 18 -10Z',light);
 line(g,'M20 -12Q25 -12 29 -14',edge,.75);
 eye(g,21,-19,t,i,.89);ellipse(g,28,-17,.7,.65,edge);g.restore();g.restore();g.restore();
}
export function paintBeetle(g,x,y,groundY,t,i,c,m,react=0){
 const ink='#594450',shell=tone(c,'#795466',.35),shade=tone(shell,ink,.5),rim=tone(c,'#fff3cf',.42);
 g.save();g.translate(x,groundY);ellipse(g,-1,1,15,2.0,'#503b492e');g.restore();
 g.save();g.translate(x,y);g.scale(m.face*m.turn,1);
 const legs=far=>{for(let j=0;j<3;j++){let q=m.gait+(j%2?Math.PI:0)+(far?Math.PI:0),hx=-10+j*9,fx=hx+(j-1)*4+Math.sin(q)*3.8*m.speed, fy=-Math.max(0,Math.cos(q))*3*m.speed-(far?1:0);line(g,'M'+hx+' -10L'+(hx-2+(j-1)*3)+' -5L'+fx+' '+fy,ink,2);line(g,'M'+hx+' -10L'+(hx-2+(j-1)*3)+' -5',far?shade:shell,1)}};
 legs(true);
 path(g,'M-17 -10Q-18 -24 -5 -27Q9 -27 14 -17Q17 -7 9 -6Q-10 -3 -17 -10Z',gradient(g,0,-27,0,-6,[rim,shell,shade]),ink,1);
 path(g,'M-14 -16Q-13 -24 -5 -24Q3 -24 10 -19Q4 -14 -12 -11Z',rim+'63');
 line(g,'M-7 -26Q0 -21 2 -9',shade,1.45);
 for(let j=0;j<4;j++){ellipse(g,-12+j*6,-18+Math.sin(j)*2,1.7,2.1,shade+'9c',-.2);ellipse(g,-11+j*6,-19+Math.sin(j)*2,.7,.9,rim)}
 legs(false);
 path(g,'M9 -18Q17 -21 21 -14Q23 -9 16 -7L11 -10Z',gradient(g,0,-20,0,-7,[shell,shade]),ink,.85);eye(g,17,-14,t,i,.62);
 for(let j=0;j<2;j++){const v=Math.sin(t/185+j*1.4+i)*2+react*3;line(g,'M18 -17Q'+(21+j*3)+' '+(-23+v)+' '+(25+j*2)+' '+(-22-j*4+v),ink,.9);ellipse(g,25+j*2,-22-j*4+v,1.1,1.1,rim)}
 g.restore();
}
// Flight changes pace: broad glides alternate with softer wingbeats rather
// than scaling the whole creature. Near/far wings have separate silhouettes.
export function paintGlider(g,x,y,t,i,c,face=1,scale=1,react=0,ray=false){
 const dark=tone(c,'#564457',.63),bright=tone(c,'#fff5d2',.58),mid=tone(c,'#a48a99',.2);
 const f=t/1000+i*.72, burst=.25+.75*Math.pow(Math.max(0,Math.sin(f*1.25)),2), flap=Math.sin(f*(ray?6.2:8.2))*burst;
 g.save();g.translate(x,y);g.scale(face*scale,scale);g.rotate(Math.sin(f*1.1)*.12+react*.17);
 // Tail and far wing are layered behind a shaped head and belly.
 const tail=Math.sin(f*4-.7)*4;
 if(ray)line(g,'M-11 1Q-24 '+(tail+5)+' -31 '+tail+'T-45 '+(tail-3),dark,1.8);
 else path(g,'M-10 -1L-25 '+(-4+tail*.24)+'L-21 1L-27 '+(5+tail*.25)+'L-10 5Z',dark);
 g.save();g.rotate(-.17-flap*.36);
 path(g,'M-3 -1Q-18 -9 -28 '+(-14-flap*7)+'Q-25 -22 -10 '+(-14-flap*5)+'Q2 -12 5 -4Z',tone(c,dark,.30),dark,.6);
 line(g,'M-3 -4Q-17 '+(-11-flap*4)+' -25 '+(-15-flap*7),bright+'9c',.8);g.restore();
 path(g,'M-14 1Q-11 -8 1 -8Q12 -11 18 -4L21 -2L18 2Q10 8 -2 7Q-11 6 -14 1Z',gradient(g,0,-10,0,8,[bright,mid,dark]),dark,.65);
 g.save();g.rotate(.18+flap*.52);
 const tip=ray?30:34;
 path(g,'M0 -5Q-8 -8 -17 -'+(16+flap*5)+'Q-'+tip+' -'+(20+flap*4)+' -'+(tip-2)+' -'+(9+flap*3)+'Q-21 1 -12 9L-7 5L-3 7Q4 2 0 -5Z',gradient(g,-14,-20,-1,8,[bright,c,mid]),dark,.7);
 line(g,'M0 -4Q-13 -10 -'+(tip-5)+' -'+(13+flap*5),dark+'8c',.9);
 if(ray){for(let j=0;j<3;j++)ellipse(g,-12-j*4,-9-j*2,1.25,1.05,bright)}
 else for(let j=0;j<3;j++)line(g,'M'+(-11-j*4)+' '+(2-j*2)+'l-5 -5',dark+'8c',.7);
 g.restore();if(!ray)path(g,'M17 -3L25 -1L19 1Z',bright,dark,.55);
 eye(g,13,-4,t,i,.56);g.restore();
}
export function paintFlutter(g,x,y,t,i,c,react=0){
 const f=t*.001+i,wing=.22+.78*Math.pow(Math.abs(Math.cos(f*6.2)),.7),dark=tone(c,'#45536a',.55),bright=tone(c,'#fff8cf',.60);
 g.save();g.translate(x,y);g.rotate(Math.sin(f*1.2)*.25+react*.15);
 for(const side of [-1,1]){
  g.save();g.scale(wing*side,1);g.rotate(side*.10);
  path(g,'M0 1Q3 -19 19 -17Q31 -12 18 0Q14 4 6 4Q22 6 17 15Q11 22 4 12Z',gradient(g,0,0,20,-10,[dark,c,bright]),dark,.7);
  path(g,'M3 0Q7 -12 16 -13Q21 -8 10 0Z',bright+'94');
  line(g,'M3 1Q11 -4 17 -11M4 4Q11 8 14 13',dark+'b0',.7);
  ellipse(g,16,-9,2.0,2.5,bright);ellipse(g,12,11,1.5,1.8,dark+'a6');g.restore()
 }
 path(g,'M-2 -9Q0 -12 2 -9L3 6L0 11L-3 6Z',dark);ellipse(g,0,-8,3,3,dark);
 line(g,'M-1 -10Q-4 -16 -7 -15M1 -10Q4 -16 7 -15',dark,1);ellipse(g,-7,-15,1,1,bright);ellipse(g,7,-15,1,1,bright);
 g.restore();
}
export function paintFish(g,x,y,t,i,c,rot=0,s=1){
 const q=t*.001+i,tail=Math.sin(q*8)*5,dark=tone(c,'#315365',.4),light=tone(c,'#d4f5d8',.5);
 g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.globalAlpha*=.73;
 path(g,'M-13 0L-27 '+(-9+tail)+'Q-23 0 -27 '+(9+tail)+'Z',dark);
 path(g,'M-16 -1Q-4 -14 10 -7Q17 -3 17 0Q14 7 4 9Q-9 8 -16 -1Z',gradient(g,0,-10,0,10,[light,c,dark]),dark,.7);
 path(g,'M-3 -8Q-7 -14 -10 -13L4 -9Z',dark);path(g,'M-1 1Q-7 8 -11 5L-6 -1Z',light+'a8');
 line(g,'M7 -6Q2 0 7 6',dark,.8);ellipse(g,11,-3,2,2,'#365365');ellipse(g,11.5,-3.5,.7,.7,light);g.restore();
}
// A continuous tapered swimming body: render the underwater part through
// a separate clipped pass, muted and dimmed instead of drawing bead segments.
export function paintSerpent(g,x,y,level,p,t,face=1){
 const points=[];for(let i=0;i<=24;i++){const u=i/24,xx=x-face*u*152,yy=y+Math.sin(t*2-u*7.4)*9*u;points.push({x:xx,y:yy,w:mix(9,.9,u)})}
 const top=points.map(q=>q.x+' '+(q.y-q.w)),bottom=points.slice().reverse().map(q=>q.x+' '+(q.y+q.w));
 const shape='M'+top.join('L')+'L'+bottom.join('L')+'Z';
 const dark=tone(p[4],p[5],.35),mid=tone(p[9],p[7],.3);
 for(const underwater of [true,false]){
  g.save();g.beginPath();g.rect(x-175,underwater?level:level-120,350,underwater?120:120);g.clip();if(underwater)g.globalAlpha*=.43;
  path(g,shape,gradient(g,x,y-12,x,y+12,[mid,p[5],dark]),dark,1.2);
  for(let j=2;j<22;j+=3){const q=points[j];line(g,'M'+q.x+' '+(q.y-q.w*.84)+'l'+(-face*4)+' '+(q.w*1.45),mid+'a0',1)}
  g.save();g.translate(x,y);g.scale(face,1);
  path(g,'M-8 -7Q1 -13 10 -9Q20 -6 21 1Q14 9 2 9L-8 6Z',gradient(g,0,-12,0,9,[mid,p[5],dark]),dark,1);
  path(g,'M0 5Q11 6 20 1Q16 9 6 9Z',mid+'aa');eye(g,12,-4,t*1000,3,.75);ellipse(g,18,-.5,.8,.6,dark);g.restore();g.restore()
 }
 if(Math.abs(y-level)<13){g.save();for(let j=0;j<2;j++){const age=(t*.7+j*.5)%1;g.globalAlpha=(1-age)*.45;g.strokeStyle=p[9];g.lineWidth=1.2;g.beginPath();g.ellipse(x-face*5,level+1,17+age*26,2+age*5,0,0,TAU);g.stroke()}g.restore()}
}
