// An ancient autonomous sandstone lift and the separate island it reaches.
// All geometry is drawn in the shared world's coordinates. The elevator's
// deck is always at the exact supplied Fox-foot position, including motion.
const PI=Math.PI,T=PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rand=i=>{const a=Math.sin(i*127.1+311.7)*43758.5453;return a-Math.floor(a)};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const oval=(g,x,y,rx,ry,c,rot=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,0,T);g.fillStyle=c;g.fill()};
const grad=(g,x,y,x2,y2,stops)=>{const q=g.createLinearGradient(x,y,x2,y2);for(const [v,c] of stops)q.addColorStop(v,c);return q};
function halo(g,x,y,r,c,p=.45){g.save();g.globalAlpha=p;const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(.24,c+'72');a.addColorStop(1,c+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function crystal(g,x,y,scale,c='#a8eee1',dir=1){g.save();g.translate(x,y);g.scale(scale*dir,scale);fill(g,'M-14 0L-20 -26 -7 -63 12 -42 19 -9 10 5Z','#638f97');fill(g,'M-14 0L-7 -63 4 -41 9 3Z',c);fill(g,'M4 -41L12 -42 19 -9 9 3Z','#5d9eaa');fill(g,'M-7 -63L-14 -25 4 -41Z','#e1fff1');line(g,'M-6 -59L-11 -10',c+'b8',1.4);g.restore()}
function flower(g,x,y,scale,c){g.save();g.translate(x,y);g.scale(scale,scale);for(let i=0;i<5;i++){const a=i*T/5;oval(g,Math.cos(a)*6,Math.sin(a)*6,5.5,3.5,c,a)}oval(g,0,0,3.3,3.1,'#ffe5a9');g.restore()}
function desertPlant(g,x,y,scale,seed,stage){g.save();g.translate(x,y);g.scale(scale,scale);const c=mix('#938a70','#78ab82',.35+stage*.045),light=mix('#d0af89','#cbe7b0',.6);
 for(let i=0;i<7;i++){const a=(i-3)*.33,h=26+rand(seed+i)*23;g.save();g.rotate(a);fill(g,'M0 0Q-13 '+(-h*.44)+' 0 '+(-h)+'Q14 '+(-h*.40)+' 0 0Z',i%2?c:mix(c,light,.29));line(g,'M0 -2Q2 '+(-h*.52)+' 0 '+(-h*.89),light+'8e',1.1);g.restore()}
 if(stage>5&&seed%2===0){line(g,'M0 -6Q2 -29 1 -54',light,1.5);flower(g,1,-56,.8,'#eeb6a3')}g.restore()
}
function rune(g,x,y,scale,glow,form=0){
 g.save();g.translate(x,y);g.scale(scale,scale);
 const paths=['M-8 0L0 -10 8 0 0 10Z M-4 0H4 M0 -5V5','M-8 -7L0 1 8 -7 M0 1V12 M-5 7H5','M-8 -5Q0 -12 8 -5L0 10Z M-4 -1H4','M-8 8L0 -9 8 8 M-5 3H5 M0 -8V-12'];
 line(g,paths[form%paths.length],'#62465e',2.7);
 line(g,paths[form%paths.length],glow,1.4);
 g.restore()
}
// Independent high rock. The left docking lip is narrow: the elevator sits
// NEXT TO the island at arrival, not in the middle of its solid body. Its
// generous flat terrace and exact walk plane belong to platform19.
export function paintFloatingMesa(g,p,stage){
 const a=p.a,b=p.b,y=p.y,x=(a+b)/2,u=clamp(stage/13,0,1),c=mix('#d49676','#e5b989',u*.65),dark='#68485e',jade='#a5f0dc';
 g.save();g.translate(x,y);
 const L=a-x,R=b-x,baseL=L+69;
 // A single ancient rock torn free from the canyon. A thin weathered lip
 // joins the side dock, but the bulk is a strongly faceted floating mass.
 const d='M'+baseL+' 0H'+R+'Q'+(R+8)+' 22 '+(R-14)+' 45L'+(R-46)+' 93 '+(R-80)+' 111 '+(R-121)+' 156 '+(R-174)+' 188 38 237 -28 262 -84 224 -103 183 -158 143 -184 96 -208 57Q'+(baseL-17)+' 27 '+baseL+' 0Z';
 fill(g,d,grad(g,baseL,-15,R,220,[[0,c],[.26,'#cb896e'],[.54,'#a56866'],[.78,'#8b5260'],[1,dark]]));
 g.save();g.clip(new Path2D(d));
 // Natural jagged faces, all shades in the same rock palette.
 fill(g,'M-170 -10L-99 0 -111 55 -78 111 -100 170 -28 262 -85 224 -146 174 -184 112 -230 78Z','#e2b0848a');
 fill(g,'M-105 -8L-42 0 -22 62 -43 110 4 181 -28 262 -80 210 -58 156 -106 93Z','#bc8069');
 fill(g,'M24 -8L85 0 63 70 94 123 38 237 -28 262 4 181 -43 110 18 70Z','#8e5663bb');
 fill(g,'M106 -9L175 0 150 74 185 102 115 172 38 237 94 123 63 70Z','#b97e69a0');
 fill(g,'M186 -8L230 0 209 46 178 101 115 172 140 84Z','#7949579d');
 for(let i=0;i<11;i++){const yy=16+i*23+Math.sin(i*1.3)*5;line(g,'M-250 '+yy+'Q-162 '+(yy+17)+' -88 '+(yy-2)+'T80 '+(yy+4)+'T272 '+(yy-9),i%3?'#734b575b':'#efc29587',i%3?2.1:3.3)}
 for(let i=0;i<8;i++){const xx=-164+i*44+rand(i+1)*20,yy=28+rand(i+5)*58;line(g,'M'+xx+' '+yy+'l-8 28 10 22 -4 23','#70495888',1.6)}
 g.restore();
 // Side dock lip is distinct from both the lift and the bulk of the island.
 const lip='M'+L+' 0L-132 0 -117 15Q-147 37 -185 34L'+(L+14)+' 15Z';
 fill(g,lip,grad(g,L,-4,-118,35,[[0,'#e9c396'],[.52,'#c58d75'],[1,'#805060']]));
 line(g,'M'+L+' 0H'+R,'#f2ca96',4.4);
 line(g,'M'+(L+5)+' 5H'+(R-7),'#f9dfae',1.3);
 // Small springs and ochre ledges crown the rock, leaving the learning
 // orb's entire right section and the left docking area unobstructed.
 fill(g,'M-139 0Q-97 -13 -53 -8Q-17 -6 0 -1Q-29 8 -91 5Z',mix('#ab906f','#7eaa8b',u*.76));
 oval(g,-64,-1,43,5,'#7bb9b2');oval(g,-62,-2,34,3,'#c2e8d6');line(g,'M-86 -4Q-62 -8 -37 -4','#f4ffe1a7',1.2);
 for(const [xx,ss,n] of [[-152,.75,2],[-24,.86,3],[58,.65,6],[222,.64,7],[245,.47,8],[-109,.42,9]])desertPlant(g,xx,-1,ss,n,stage);
 // Crystalline inclusions are embedded in the island, not little floating
 // points that might be confused for letter orbs.
 for(const [xx,yy,s,dir] of [[-162,95,.40,-1],[-75,190,.56,-1],[28,224,.75,1],[110,165,.48,1],[196,78,.42,1]]){
  g.save();g.translate(xx,yy);g.rotate((xx<0?-1:1)*.48+PI);crystal(g,0,0,s,jade,dir);g.restore()
 }
 if(stage>=2){for(const [xx,yy] of [[-108,57],[48,161],[163,88]])halo(g,xx,yy,37,jade,.16+u*.16)}
 // An abandoned resonator monument, offset from the landing and phonics
 // orb, remains grounded on the high island and rewards the climb.
 g.save();g.translate(91,0);
 fill(g,'M-47 0V-12H-38L-34 -75 -26 -95 -16 -119 0 -132 15 -119 30 -91 35 -70 39 -12H48V0Z',grad(g,-45,-128,45,0,[[0,'#eac08f'],[.42,'#b87c68'],[1,'#80515f']]));
 fill(g,'M-18 -5V-72Q0 -101 18 -72V-5Z','#59475d');
 fill(g,'M-12 -6V-70Q0 -91 12 -70V-6Z',mix('#7d7581','#72b9ad',.45+u*.35));
 line(g,'M-28 -8L-26 -72Q-21 -101 0 -123Q22 -101 26 -72L29 -8','#f6d7a5',2);
 for(let j=0;j<3;j++){line(g,'M-34 '+(-18-j*20)+'h12M22 '+(-18-j*20)+'h12','#80535e',1.8);rune(g,0,-24-j*22,.58,stage>1?jade:'#a27e74',j)}
 if(stage>1)halo(g,0,-59,63,jade,.26+u*.18);
 fill(g,'M-52 0H52L41 -8H-41Z','#d7a77e');g.restore();
 // Far light trails under the island give it weight in the sky without a
 // painted shadow in empty air. They are subtle and never collision ledges.
 for(let j=0;j<3;j++){const yy=285+j*14;line(g,'M'+(-90+j*16)+' '+yy+'Q-10 '+(yy+8)+' '+(93-j*17)+' '+(yy-5),'#eed7b63c',1.8-j*.3)}
 g.restore()
}
// Dark etched sockets announce the dormant lift before it awakens. They are
// flush with both real walking surfaces; no extra traversable platform.
export function paintLiftDock(g,x,y,t,unlocked,upper){
 g.save();g.translate(x,y);
 const c=unlocked?'#b5f9e4':'#bf9881',pulse=.74+.26*Math.sin(t*.003);
 oval(g,0,-.6,68,8,'#704c5d98');
 oval(g,0,-1.6,61,5,'#d4a882');
 g.save();g.strokeStyle=unlocked?'#d0ffe5':'#967261';g.lineWidth=1.6;g.beginPath();g.ellipse(0,-2,47,4,0,0,T);g.stroke();g.restore();
 for(const s of [-1,1]){const xx=s*59;fill(g,'M'+(xx-5)+' -1Q'+(xx-8)+' -10 '+(xx-4)+' -18L'+(xx+4)+' -18Q'+(xx+8)+' -10 '+(xx+5)+' -1Z','#8b6266');oval(g,xx,-18,4,2,unlocked?c:'#c39a7b');if(unlocked)halo(g,xx,-18,18,c,.33*pulse)}
 if(unlocked){halo(g,0,7,85,c,.28*pulse);line(g,'M-56 8Q0 15 56 8',c+'a0',2)}
 if(!upper){for(let i=0;i<3;i++){const xx=-27+i*27;rune(g,xx,12,.68,unlocked?c:'#a57b69',i)}}
 g.restore()
}
export function paintLiftStone(g,x,y,t,active,direction=1,progress=0,stage=3){
 g.save();g.translate(x,y);
 const c='#b5f7df',phase=t*.001,pulse=.74+.26*Math.sin(phase*3.1);
 if(active){
  // Wisps and dust follow the direction of motion. The underside glows,
  // but no screen-filling beam distracts from the view out of the canyon.
  const trail=direction>=0?1:-1;
  halo(g,0,37,110,c,.37*pulse);
  for(let i=0;i<18;i++){const age=(phase*.67+i*.073)%1,rr=18+age*57,a=i*2.399+phase*.65,xx=Math.cos(a)*rr,yy=18+trail*(age*92)+Math.sin(a)*7;
   g.save();g.globalAlpha=(1-age)*.78;oval(g,xx,yy,1.3+rand(i)*2.1,1.1+rand(i+9)*1.4,i%3?c:'#ffdf9d');g.restore()
  }
  for(let i=0;i<3;i++){const r=30+i*12+Math.sin(phase*2+i)*3,yy=41+i*13;g.save();g.globalAlpha=.45-i*.10;g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();g.ellipse(0,yy,r,r*.20,0,0,T);g.stroke();g.restore()}
 }
 // Sturdy tapered rock. Top deck is exactly y=0, with a small front bevel.
 const d='M-71 0Q-56 -7 -27 -5Q0 -8 28 -5Q56 -5 71 0L66 19 51 32 30 49 4 64 -23 52 -45 36 -62 21Z';
 fill(g,d,grad(g,-60,-3,60,62,[[0,'#edc594'],[.27,'#c98b71'],[.60,'#a36966'],[1,'#6c485e']]));
 fill(g,'M-60 11L-29 14 -21 37 4 64 -23 52 -45 36Z','#dfab806e');
 fill(g,'M22 12L62 10 51 32 30 49 4 64 21 37Z','#744e60ac');
 line(g,'M-64 14Q0 35 64 13','#784d5c9d',2.4);
 line(g,'M-52 29Q-12 43 34 35','#f0c19380',1.6);
 fill(g,'M-68 -1Q-39 -10 0 -7Q39 -10 68 -1Q29 9 0 8Q-29 9 -68 -1Z','#e3b890');
 line(g,'M-66 -1Q0 -10 66 -1','#fff1b9',2.2);
 line(g,'M-56 2Q0 13 56 2',c+'c5',1.8);
 for(let i=0;i<3;i++){const xx=-31+i*31,yy=21+i%2*4;rune(g,xx,yy,.75,c+'e5',i+1);if(active||stage>=2)halo(g,xx,yy,19,c,(active?.52:.28)*pulse)}
 // Glowing core at the lower tip and two embedded crystals.
 for(const side of [-1,1]){g.save();g.translate(side*39,32);g.rotate(side*.42+PI);crystal(g,0,0,.33,c,side);g.restore()}
 fill(g,'M-11 45L0 65 12 44 0 38Z',c);halo(g,0,50,30,c,(active?.65:.27)*pulse);
 g.restore()
}
export function paintSkyLife(g,stage,t,cx,cy,w,h){
 const p=t*.001,visible=(x,y)=>x>cx-80&&x<cx+w+80&&y>cy-90&&y<cy+h+90;
 for(let i=0;i<30;i++){
  const x=780+((rand(i*29+1)*1200+p*(9+i%3*4))%1200),y=-680+rand(i*11+9)*850+Math.sin(p*1.4+i)*10;
  if(!visible(x,y))continue;g.save();g.globalAlpha=.2+.34*(1+Math.sin(p*2+i))*.5;oval(g,x,y,1.1+rand(i)*1.4,1.3,i%3?'#ffe6bb':'#b9f4e4');g.restore()
 }
 // High wind currents bend around the island. These trails and tiny birds
 // are far in the sky; no hard horizontal edges look like landing shelves.
 for(let i=0;i<5;i++){
  const x=(rand(i*9+72)*2300+p*(18+i*2))%2300,y=-590+i*127+Math.sin(p*.8+i)*14;if(!visible(x,y))continue;
  line(g,'M'+(x-45)+' '+y+'Q'+x+' '+(y-12)+' '+(x+54)+' '+(y-1),'#f6ddc943',1.6);
  const flap=5+Math.sin(p*5+i)*6;fill(g,'M'+(x-13)+' '+y+'Q'+(x-5)+' '+(y-flap)+' '+x+' '+(y+1)+'Q'+(x+5)+' '+(y-flap)+' '+(x+14)+' '+y+'Q'+(x+7)+' '+(y+4)+' '+x+' '+(y+3)+'Q'+(x-6)+' '+(y+4)+' '+(x-13)+' '+y+'Z','#f2d5be95')
 }
}
