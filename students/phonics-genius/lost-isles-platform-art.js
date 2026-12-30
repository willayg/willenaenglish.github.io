// The original tidal-island botany, carved stone and boat silhouettes, now arranged around actual vertical realm-hunt terraces.
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),R=n=>{const x=Math.sin(n*127.1+74.7)*43758.5453;return x-Math.floor(x)},P=d=>new Path2D(d);
const themes=[
 ['#526d94','#a7ded7','#f5d5b8','#3b827d','#204d65','#4cbab5','#438c73','#d0e2b5','#f0a5a6','#b4fce6'],
 ['#4e879b','#c0e2cc','#f8d4a6','#579984','#285d70','#5ec5ba','#448b68','#d9e8ac','#f0b7a0','#e5fbc1'],
 ['#476784','#9dcecb','#f7c6b2','#437f86','#255363','#4da6ae','#508a88','#bddec4','#e8b2ab','#bdfff0'],
 ['#3e596e','#78aea9','#eac3a7','#527d78','#204f62','#3c999c','#497b72','#b8cbaa','#d3ab85','#f2d595'],
 ['#455779','#accac5','#f5c9c3','#678b95','#295373','#65a9b4','#598d82','#c7ddae','#f1b5bc','#f9d4c2']
];
function mix(a,b,t){return '#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')}
function palette(ch,u){const a=themes[ch],b=themes[Math.max(0,ch-1)];return a.map((v,i)=>mix(v,b[i],u))}
function fill(g,d,c){g.fillStyle=c;g.fill(typeof d==='string'?P(d):d)}
function line(g,d,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(typeof d==='string'?P(d):d)}
function oval(g,x,y,w,h,c,rot=0){g.beginPath();g.ellipse(x,y,w,h,rot,0,TAU);g.fillStyle=c;g.fill()}
function grad(g,x,y,X,Y,colors){const a=g.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a}
function halo(g,x,y,r,c,strength=.5){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c+'aa');a.addColorStop(.4,c+'38');a.addColorStop(1,c+'00');g.save();g.globalAlpha=strength;oval(g,x,y,r,r,a);g.restore()}
function drawFlower(g,x,y,s,c,rotate=0){g.save();g.translate(x,y);g.rotate(rotate);g.scale(s,s);for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);fill(g,'M0 0C-11 -4 -12 -19 -4 -23C8 -29 16 -10 0 0Z',c);line(g,'M0 -2Q-3 -9 0 -17','#fff2e45c',1.1);g.restore()}oval(g,0,0,5,5,'#fbd18e');g.restore()}
function frond(g,x,y,h,dir,p,seed){g.save();g.translate(x,y);g.scale(dir,1);const len=h;
 fill(g,'M0 6C-4 -'+(len*.3)+' 4 -'+(len*.65)+' '+(len*.48)+' -'+len+'Q'+(len*.2)+' -'+(len*.38)+' 5 6Z',p[6]);
 for(let i=0;i<5;i++){const a=i/5,xx=len*.48*a*a,yy=-len*a;fill(g,'M'+xx+' '+yy+'q'+(-len*.23)+' '+(-len*.1)+' '+(-len*.28)+' '+(-len*.23)+'q'+(len*.24)+' 0 '+(len*.28)+' '+(len*.23)+'Z',mix(p[6],p[7],.16+i*.08));fill(g,'M'+xx+' '+yy+'q'+(len*.23)+' '+(-len*.04)+' '+(len*.35)+' '+(-len*.17)+'q'+(-len*.04)+' '+(len*.23)+' '+(-len*.35)+' '+(len*.17)+'Z',mix(p[3],p[7],.2+i*.06))}
 g.restore()
}
function coral(g,x,y,s,p,seed){g.save();g.translate(x,y);g.scale(s,s);const c=[p[8],'#be8f9d','#d9ac9d','#86bcae'][Math.floor(R(seed)*4)],dark=mix(c,p[4],.48);
 fill(g,'M-14 8Q-8 -11 -7 -28L-22 -48Q-27 -57 -20 -61Q-15 -61 -11 -53L-2 -42Q-6 -72 2 -81Q9 -86 12 -77L10 -41Q22 -61 28 -56Q36 -50 24 -39L13 -24Q24 -30 31 -26Q36 -19 22 -11L16 8Z',dark);
 line(g,'M-6 -4Q1 -30 3 -69M6 -21L24 -49M-4 -35L-19 -55',c,6);line(g,'M0 -7Q2 -32 6 -63',mix(c,'#f7d6bf',.35),2);
 g.restore()
}
function leafCluster(g,x,y,w,h,p,seed){g.save();g.translate(x,y);for(let i=0;i<7;i++){let a=(i-3)*.28,rx=w*(.45+R(seed+i)*.30),ry=h*(.65+R(seed+i+15)*.25);g.save();g.rotate(a);fill(g,'M0 0C'+(-rx*.73)+' '+(-ry*.34)+' '+(-rx*.68)+' '+(-ry*.86)+' 0 '+(-ry)+'C'+(rx*.75)+' '+(-ry*.72)+' '+(rx*.62)+' '+(-ry*.27)+' 0 0Z',mix(p[6],p[7],.16+(i%4)*.15));line(g,'M0 0Q2 '+(-ry*.52)+' 0 '+(-ry*.9),p[7]+'65',1);g.restore()}g.restore()}
function rock(g,x,y,w,h,p,seed){g.save();g.translate(x,y);const top=-Math.min(8,w*.035),l=-w/2,r=w/2,edge=p[7],base=p[4],mid=p[3],sh=R(seed)*.15;
 const path='M'+(l+8)+' '+(8+top)+'Q'+(l-7)+' '+(-12+top)+' '+(l+w*.24)+' '+(-12+top)+'L'+(l+w*.37)+' '+(-18+top)+'Q'+(l+w*.51)+' '+(-12+top)+' '+(l+w*.67)+' '+(-17+top)+'L'+(r-7)+' '+(-8+top)+'Q'+(r+5)+' '+(3+top)+' '+(r-2)+' '+(12+top)+'L'+(r-w*.12)+' '+(h*.23)+' '+(r-w*.075)+' '+(h*.40)+' '+(r-w*.14-sh*w)+' '+(h*.75)+' '+(r-w*.30)+' '+(h*.97)+' '+(l+w*.25)+' '+(h+30)+' '+(l+w*.20+sh*w)+' '+(h*.52)+' '+(l+w*.02)+' '+(h*.31)+'Z';
 fill(g,path,grad(g,-w/2,-20,w/2,h,[edge,mid,base]));g.save();g.clip(P(path));
 fill(g,'M'+l+' 0L'+(l+w*.38)+' -14L'+(l+w*.29)+' '+(h*.35)+'L'+(l+w*.43)+' '+h+'L'+l+' '+h+'Z',mix(edge,mid,.40)+'a0');
 fill(g,'M'+(r-w*.22)+' -12L'+r+' -10L'+r+' '+h+'L'+(r-w*.4)+' '+h+'L'+(r-w*.23)+' '+(h*.38)+'Z',mix(base,mid,.17)+'b0');
 for(let j=0;j<4;j++){let xx=l+R(seed+j*7)*w,dy=h*(.15+j*.19);line(g,'M'+xx+' '+dy+'q'+(w*.10)+' '+(-h*.1)+' '+(w*.21)+' '+(-h*.03)+'l'+(w*.16)+' '+(h*.055),mix(base,mid,.50)+'c0',1.5)}
 for(let j=0;j<5;j++){let xx=l+R(seed+32+j)*w*.75,yy=18+j*21;line(g,'M'+xx+' '+yy+'q'+(6+R(j)*13)+' '+(18+j*2)+' '+(R(j+2)*16-7)+' '+(31+j*2),mix(base,mid,.29)+'99',1.9)}
 g.restore();
 fill(g,'M'+(l+8)+' 0Q'+(l+w*.12)+' -20 '+(l+w*.25)+' -15L'+(l+w*.38)+' -20Q'+(l+w*.55)+' -14 '+(l+w*.7)+' -20L'+(r-7)+' -11Q'+r+' 0 '+(r-4)+' 8Q0 16 '+(l+9)+' 8Z',grad(g,0,-18,0,12,[mix(edge,'#fff2cf',.58),edge,mid]));
 line(g,'M'+(l+14)+' -3Q'+(l+w*.36)+' -12 '+(l+w*.48)+' -7T'+(r-11)+' -5',mix(edge,'#fff4d5',.5),1.6);for(let j=0;j<4;j++){const xx=l+12+j*w*.16;line(g,'M'+xx+' 3q9 3 17 1',p[6]+'aa',3+R(seed+j)*3)}
 g.restore()
}
function mangrove(g,x,y,s,p,seed){g.save();g.translate(x,y);g.scale(s,s);
 const bark=mix(p[4],p[8],.34),rim=mix(p[7],p[8],.35);
 const trunk='M-66 23Q-20 4 -23 -34C-33 -55 -51 -68 -60 -97L-54 -99Q-33 -69 -18 -64C-17 -103 -35 -141 -27 -182L-16 -184Q-12 -142 1 -128Q15 -155 41 -172L47 -166Q27 -140 15 -109C17 -86 19 -63 32 -56Q53 -67 76 -98L83 -93Q65 -57 42 -37Q38 -2 76 18L67 23Q37 16 22 0Q11 18 15 32L4 28Q-10 7 -4 -16Q-14 10 -56 26Z';
 fill(g,trunk,grad(g,-55,-80,48,8,[rim,bark,p[4]]));line(g,'M-51 18Q-9 0 -10 -46Q-22 -97 -23 -149M20 -3Q33 -48 14 -88Q12 -122 39 -157',rim+'a0',3);
 for(let i=0;i<4;i++){let xx=-12+i*9;line(g,'M'+xx+' '+(-36-i*21)+'q-9 -12 -2 -21q9 11 4 17',p[4]+'ab',1.8)}
 for(const [xx,yy,w,h] of [[-75,-103,62,38],[-25,-174,80,43],[47,-166,64,40],[80,-98,58,39]]){
  for(let j=0;j<7;j++){const a=R(seed+j+xx),b=R(seed+j+yy),cx=xx+(a-.5)*w,cy=yy+(b-.55)*h;oval(g,cx,cy,14+a*19,10+b*13,mix(p[6],p[7],.17+a*.48),a-.5)}
  for(let j=0;j<3;j++)drawFlower(g,xx+(j-1)*w*.21,yy+(R(seed+j)*17-6),.22+R(seed+j+3)*.11,p[8],R(seed+j)*2)
 }
 g.restore()
}
function ruin(g,x,y,s,p,seed,gate=false){g.save();g.translate(x,y);g.scale(s,s);
 const dark=mix(p[4],p[3],.25),wall=mix(p[3],p[7],.35),rim=mix(p[7],p[8],.42);
 fill(g,'M-92 8L-87 -22L-76 -22L-71 -118L-54 -143L-28 -143L-25 -172L23 -172L23 -146L58 -146L76 -110L81 -20L91 -20L97 8Z',grad(g,-88,-150,92,4,[rim,wall,dark]));
 fill(g,'M-45 3L-44 -83Q-40 -128 0 -134Q40 -130 45 -83L46 3Z',dark);
 fill(g,'M-32 4L-33 -85Q-30 -111 0 -120Q30 -111 33 -85L33 4Z',gate?grad(g,0,-120,0,4,['#77c9b6','#2c8c92','#315167']):mix(p[4],p[3],.15));
 for(let i=0;i<6;i++){const a=-Math.PI+i*Math.PI/5,xx=45*Math.cos(a),yy=-82+45*Math.sin(a);line(g,'M'+xx+' '+yy+'l'+(12*Math.cos(a))+' '+(12*Math.sin(a)),dark,2.6)}
 for(let i=0;i<3;i++){let yy=-22-i*32;line(g,'M-82 '+yy+'L-52 '+yy+'M50 '+yy+'L80 '+yy,mix(dark,wall,.4),2);line(g,'M-79 '+(yy-11)+'q14 -9 24 0M54 '+(yy-11)+'q11 -9 23 0',rim+'55',1.6)}
 fill(g,'M-88 -18L-52 -18L-48 -11L-94 -11Z',rim);fill(g,'M50 -18L88 -18L94 -11L48 -11Z',rim);line(g,'M-26 -156L0 -161L27 -156',rim,3);
 for(let i=0;i<6;i++){const xx=(i<3?-70:70)+(R(seed+i)-.5)*20,yy=-18-R(seed+i+7)*55;frond(g,xx,yy,25+i*2,i%2?1:-1,p,seed+i)}
 if(gate){halo(g,0,-72,80,p[9],.6);line(g,'M-23 -62Q0 -101 23 -62Q0 -23 -23 -62Z',p[9],2.4);oval(g,0,-62,5,5,'#fff0b5')}
 g.restore()
}
function farIsland(g,x,y,w,h,p,s){g.save();g.translate(x,y);fill(g,'M'+(-w*.5)+' 0Q'+(-w*.40)+' '+(-h*.47)+' '+(-w*.31)+' '+(-h*.53)+'L'+(-w*.23)+' '+(-h*.86)+'Q'+(-w*.19)+' '+(-h)+' '+(-w*.1)+' '+(-h*.94)+'L'+(w*.03)+' '+(-h*.69)+' '+(w*.12)+' '+(-h*.82)+'Q'+(w*.19)+' '+(-h*.7)+' '+(w*.25)+' '+(-h*.39)+'Q'+(w*.40)+' '+(-h*.26)+' '+(w*.5)+' 0Z',p);g.restore()}
function fish(g,x,y,s,c,rot){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);fill(g,'M-19 0Q-4 -12 12 -2Q-2 12 -19 0L-29 -8L-27 8Z',c+'a0');oval(g,5,-2,1.7,1.7,'#d2f4e7a0');g.restore()}
function serpent(g,x,y,level,p,t){g.save();g.lineCap='round';for(let i=14;i>=0;i--){const xx=x-i*11,yy=y+Math.sin(t*2-i*.47)*12;const c=yy>level?mix(p[4],p[5],.6):mix(p[9],p[7],.3);oval(g,xx,yy,9-i*.31,7-i*.24,c)}oval(g,x+8,y-3,12,9,y>level?p[5]:p[9]);oval(g,x+13,y-4,2,2,'#193e53');if(y<level&&y>level-15)ripple(g,x,level,40,0,p[9]);g.restore()}
export function ripple(g,x,y,r,age,c='#c4eddb'){g.save();g.globalAlpha=Math.max(0,1-age);g.beginPath();g.ellipse(x,y,r+age*40,(r+age*40)*.24,0,0,TAU);g.strokeStyle=c;g.lineWidth=2;g.stroke();g.restore()}
function boatArt(g,x,y,p,t,type,active,face=1){
 const gl=mix(p[8],p[9],.36);g.save();g.translate(x,y);g.scale(face,1);
 for(let i=0;i<3;i++){let r=55+i*20+Math.sin(t*.006+i)*6;g.beginPath();g.ellipse(-6,22+i*3,r,10+i*2,0,0,TAU);g.strokeStyle=active?'#e4f8df75':'#c3eee451';g.lineWidth=1.7;g.stroke()}
 if(active){line(g,'M-37 21Q-77 12-105 27M-34 25Q-89 28-122 35','#dcfff093',2.2)}
 if(type==='raft'){
  oval(g,0,20,48,16,'#183c5275');
  fill(g,'M-62 -9Q-65 -24 -38 -26Q5 -36 48 -25Q62 -18 60 -8L48 13Q-8 25 -54 10Z',grad(g,0,-30,0,21,[p[7],p[6],p[4]]));
  fill(g,'M-61 -11Q-35 -38 5 -30Q53 -28 61 -9Q24 8 5 -5L-2 8Q-40 8 -61 -11Z',grad(g,-58,-25,58,8,[p[7],p[6],p[3]]));
  line(g,'M-52 -10Q-13 -20 -2 -4M-32 -19L-9 -4M18 -25L6 -4M40 -17L11 -4',p[7]+'a2',1.8);
  drawFlower(g,-43,-17,.44,p[8],t*.0004);drawFlower(g,43,-12,.32,gl,t*.0004)
 }else{
  oval(g,0,18,45,11,'#163f5282');
  fill(g,'M-68 -15Q-46 -4 0 -4Q46 -4 68 -15L49 17Q1 37 -47 17Z',grad(g,0,-14,0,30,['#b99a76','#93765e','#514d5c']));
  fill(g,'M-65 -15Q0 -24 65 -15Q45 3 0 3Q-40 3 -65 -15Z','#cfb48b');
  line(g,'M-61 -10Q0 9 58 -10','#f0d9aa',3);
  line(g,'M-50 6Q0 23 50 6M-39 16Q0 30 38 16','#6a625f',2);
  line(g,'M-39 -15L-40 -74','#736256',3);
  const sway=4*Math.sin(t*.002);
  fill(g,'M-36 -73Q'+(-9+sway)+' -65 13 -27Q-10 -34 -36 -32Z',grad(g,-40,-65,10,-30,['#fff0c1','#dce3cf',p[7]]));
  line(g,'M-36 -73L13 -27M-40 -74L-40 -16','#85776a',1.7);
  fill(g,'M-47 -75Q-26 -80 -25 -71L-40 -67Z',p[8]);
  oval(g,55,-12,4,4,gl)
 }
 g.restore()
}

// A 4700×1100 archipelago with jagged limestone stacks, terraces and
// deliberately distinct silhouettes. Docks connect to real sea voyages. Art is generated only into the shared
// renderer's cached chunks, with animated water/life kept separate.
const WATER=1020,WIDTH=4700;
const CHANNELS=[[610,2020],[2580,4000]];
const roots=[
 {x:288,top:258,w:235,baseA:0,baseB:510,seed:49,palette:0,bend:-42},
 {x:2310,top:185,w:202,baseA:2120,baseB:2480,seed:81,palette:1,bend:28},
 {x:4295,top:202,w:248,baseA:4100,baseB:4700,seed:121,palette:4,bend:-35}
];
const landShore={0:[0,510],7:[2120,2480],14:[4100,4700]};
const DOCKS=[
 {id:0,a:510,b:610,x:565,face:1},
 {id:7,a:2020,b:2120,x:2070,face:-1},
 {id:7,a:2480,b:2580,x:2530,face:1},
 {id:14,a:4000,b:4100,x:4050,face:-1}
];
const tones=(idx,stage)=>{
 const p=themes[idx%themes.length],u=stage/13;
 return [mix(p[0],'#6c8898',u*.31),mix(p[1],'#b9ead0',u*.45),mix(p[2],'#ffdfbd',u*.25),mix(p[3],'#6f9b8b',u*.42),mix(p[4],'#315b68',u*.30),mix(p[5],'#6bd2b9',u*.52),mix('#577d74','#599d6b',u),mix('#a4c3ac','#dbe8b8',u),mix('#c3a7ad','#f6b1ca',u),mix('#b2ded8','#ceffe2',u)]
};
const intersects=(box,l,t,r,b)=>box[2]>=l&&box[0]<=r&&box[3]>=t&&box[1]<=b;
function waveTrace(g,l,r,yy,phase,c,w=1.5){
 const step=52,start=Math.floor(l/step)*step;let d='M'+start+' '+(yy+Math.sin(start*.033+phase)*2.8);
 for(let x=start;x<r+step;x+=step){d+='Q'+(x+step*.5)+' '+(yy+Math.sin((x+step*.5)*.033+phase)*3)+' '+(x+step)+' '+(yy+Math.sin((x+step)*.033+phase)*2.8)}
 line(g,d,c,w)
}
function paintDistant(g,layer,l,t,r,b,stage){
 const p=tones(0,stage);
 if(layer===0){
  const x=1160,y=205;halo(g,x,y,176,'#ffe9ca',.72);oval(g,x,y,39,39,'#fff1d0d9');
  // Fine translucent cloud sweeps, much smaller than the mountains.
  for(let i=-2;i<11;i++){const x=i*280+R(i+22)*120,y=115+R(i+7)*260;if(x+200<l||x-200>r||y<t-30||y>b+35)continue;g.save();g.globalAlpha=.17;for(let j=0;j<3;j++)oval(g,x+j*45,y-Math.sin(j)*7,72+j*13,9+j*2,'#fff1dc');g.restore()}
  const peaks=[[-240,560,650,310],[300,790,560,450],[830,960,760,365],[1360,895,630,490],[1850,900,820,520],[2340,920,700,580],[2850,870,620,390],[3440,900,790,550],[3990,890,670,435],[4620,920,810,530]];
  for(let i=0;i<peaks.length;i++){const [x,y,w,h]=peaks[i];if(x-w/2>r||x+w/2<l)continue;farIsland(g,x,y,w,h,mix('#91b5c0','#a5c6c3',stage*.025),i)}
  return
 }
 if(layer===1){
  const sites=[[-160,750,360,325],[165,800,310,385],[530,845,390,310],[965,850,260,470],[1330,880,380,355],[1680,865,310,460],[2130,850,430,380],[2530,825,300,440],[2825,850,390,360],[3260,830,305,470],[3650,878,380,340],[4100,845,310,470],[4530,835,405,365]];
  for(let i=0;i<sites.length;i++){
   const [x,y,w,h]=sites[i];if(x-w/2>r||x+w/2<l)continue;
   const stone=mix('#5f919e','#7aaca8',stage*.025);farIsland(g,x,y,w,h,stone,i);
   fill(g,'M'+(x-w*.10)+' '+(y-h*.94)+'L'+(x+w*.10)+' '+(y-h*.70)+' '+(x+w*.27)+' '+y+' '+(x+w*.04)+' '+y+'Z',mix('#477c8e','#669a99',stage*.03));
  }
  return
 }
 // This entire parallax basin extends from one side of the world to the
 // other, so there are no tile cut-off edges or misplaced waterlines.
 const horizon=705,sea=grad(g,0,horizon,0,1170,[mix(p[5],p[1],.76),p[5],p[4]]);
 if(b>horizon){g.fillStyle=sea;g.fillRect(l,Math.max(t,horizon),r-l,b-Math.max(t,horizon))}
 const sites=[[-90,758,212,89],[170,789,175,76],[430,750,130,130],[730,828,204,88],[1000,775,167,134],[1290,823,195,82],[1650,774,170,128],[1910,842,230,86],[2200,778,178,132],[2480,827,205,90],[2760,775,160,118],[3100,840,195,84],[3440,785,180,123],[3810,831,220,89],[4170,769,170,119],[4520,832,210,96]];
 for(let i=0;i<sites.length;i++){
  const [x,y,w,h]=sites[i];if(x-w/2-60>r||x+w/2+60<l||y+32<t||y-h-70>b)continue;
  const shore=mix(p[3],p[1],.32);
  oval(g,x,y+5,w*.62,9,p[4]+'40');farIsland(g,x,y,w,h,shore,i);
  line(g,'M'+(x-w*.45)+' '+(y-3)+'Q'+x+' '+(y-h*.10)+' '+(x+w*.44)+' '+(y-1),mix(p[7],shore,.36),2.2);
  for(let j=0;j<3;j++){
   const xx=x+(j-1)*w*.20,yy=y-h*(.40+R(i+j)*.38),hh=16+R(i+j*3)*35;
   line(g,'M'+xx+' '+yy+'Q'+(xx-3)+' '+(yy-hh*.45)+' '+(xx+5)+' '+(yy-hh),p[4]+'b5',3.1);
   oval(g,xx+5,yy-hh,13+j*2,7,mix(p[6],p[7],.30),.24);oval(g,xx+11,yy-hh+6,10,5,shore,-.1)
  }
 }
 for(let i=0;i<16;i++){const y=horizon+12+i*i*1.64;if(y<t-10||y>b+10)continue;const z=122+i*9;for(let x=Math.floor(l/z)*z-i%3*26;x<r+z;x+=z)line(g,'M'+x+' '+y+'q26 -4 56 0t27 -1',i%3?'#e7f9e239':'#fff0c941',1.2+i*.08)}
}
function spineShape(root){
 const {x,top,w,baseA,baseB,bend,seed}=root,mid=(top+1000)/2,topX=x+bend;
 const left=x-w*.56,right=x+w*.52;
 return 'M'+(baseA+20)+' 1005Q'+(left-w*.12)+' 928 '+(left+15)+' 860L'+(left+w*.05)+' '+(mid+90)+'Q'+(left-bend*.14)+' '+(mid-65)+' '+(topX-w*.34)+' '+(top+85)+'Q'+(topX-w*.50)+' '+(top+17)+' '+(topX-w*.26)+' '+(top+7)+'L'+(topX+w*.23)+' '+(top+5)+'Q'+(topX+w*.56)+' '+(top+52)+' '+(topX+w*.37)+' '+(top+115)+'Q'+(right+w*.18)+' '+(mid-70)+' '+(right-10)+' '+(mid+85)+'L'+(right+w*.14)+' 905Q'+(right+w*.20)+' 968 '+(baseB-17)+' 1005Z'
}
function limestone(g,root,p,stage){
 const {x,top,w,bend,seed}=root,d=spineShape(root),bot=1008;
 fill(g,d,grad(g,x-w*.58,top,x+w*.63,bot,[p[7],mix(p[7],p[3],.46),p[3],p[4]]));
 g.save();g.clip(P(d));
 const lx=x-w*.52,rx=x+w*.55,m=(top+1000)/2;
 fill(g,'M'+(x+bend-20)+' '+top+'L'+lx+' '+(top+160)+' '+(lx+w*.12)+' '+(m+20)+' '+(lx-w*.27)+' '+bot+' '+(x-w*.10)+' '+bot+' '+(x-w*.04)+' '+(m+45)+' '+(x+bend+8)+' '+top+'Z',mix(p[7],p[3],.33)+'a0');
 fill(g,'M'+(x+bend+15)+' '+top+'L'+(rx-w*.13)+' '+(top+165)+' '+(rx-w*.20)+' '+m+' '+(rx+w*.28)+' '+bot+' '+(x+w*.08)+' '+bot+' '+(x+w*.16)+' '+(m+70)+'Z',mix(p[4],p[3],.20)+'b8');
 for(let i=0;i<7;i++){const xx=x-w*.48+i*w*.16+(R(seed+i)-.5)*18,yy=top+40+R(seed+i+17)*100;
  const e=xx+w*(R(seed+i+41)-.5)*.40;
  line(g,'M'+xx+' '+yy+'Q'+(xx-17)+' '+(m-60)+' '+(xx+7)+' '+m+'T'+e+' '+bot,mix(p[4],p[3],.32)+'70',1.4+i%3*.7)
 }
 for(let i=0;i<12;i++){
  const yy=top+42+i*(bot-top-68)/12,xx=x-w*.68;
  line(g,'M'+xx+' '+yy+'q'+(w*.25)+' -12 '+(w*.52)+' 2t'+(w*.60)+' 6',p[4]+'55',1.4)
 }
 // Subtle moss veins and mineral inclusions break up the boulder
 // faces. They curve with the rock grain rather than forming a tiled grid.
 for(let j=0;j<12;j++){let yy=top+75+R(seed+j*5)*(1000-top-120),xx=x+(R(seed+j*7)-.5)*w*.75,rx=5+R(seed+j*9)*10,ry=12+R(seed+j*8)*23;oval(g,xx,yy,rx,ry,mix(p[6],p[3],.40)+'4a',.3+R(seed+j));if(stage>5&&j%4===1){oval(g,xx+1,yy-3,2.5,5,p[9]+'b5',.25);halo(g,xx+1,yy-3,23,p[9],.14)}}
 // Sea cave recesses and cracks form natural terraces, not floating blocks.
 if(w>180)for(let i=0;i<2;i++){
  const xx=x+(i?35:-35),yy=top+(bot-top)*(.40+i*.32),ww=w*.18,hh=49+R(i+seed)*25;
  fill(g,'M'+(xx-ww)+' '+(yy+hh)+'Q'+(xx-ww*1.13)+' '+(yy+8)+' '+xx+' '+yy+'Q'+(xx+ww)+' '+(yy+8)+' '+(xx+ww)+' '+(yy+hh)+'Z',mix(p[4],p[3],.15));
  line(g,'M'+(xx-ww)+' '+(yy+hh)+'Q'+(xx-ww*1.1)+' '+(yy+8)+' '+xx+' '+yy,p[7]+'5c',2);
  if(stage>5+i*3)halo(g,xx,yy+hh*.68,35,p[9],.29)
 }
 g.restore();
}
function shoreline(g,p,s,id){
 const a=s.a,b=s.b,w=b-a,y=s.y,mid=(a+b)/2,seed=id*33+7;
 const d='M'+a+' '+y+'L'+b+' '+y+'Q'+(b+9)+' '+(y+24)+' '+(b-8)+' '+(y+50)+'L'+(b-w*.11)+' '+(y+96)+' '+(b-w*.22)+' '+(y+165)+' '+(a+w*.49)+' '+(y+220)+' '+(a+w*.19)+' '+(y+160)+' '+(a+w*.07)+' '+(y+88)+'Q'+(a-12)+' '+(y+32)+' '+a+' '+y+'Z';
 fill(g,d,grad(g,a,y,b,y+175,[p[7],p[3],p[4]]));
 g.save();g.clip(P(d));
 for(let i=0;i<7;i++){const x=a+w*i/7,side=x+w*.09;fill(g,'M'+x+' '+y+'L'+side+' '+(y+15)+' '+(side+w*.07)+' '+(y+73)+' '+(x+w*.12)+' '+(y+158)+' '+(x-w*.03)+' '+(y+190)+'Z',mix(p[3],i%2?p[4]:p[7],.22+R(seed+i)*.16)+'aa')}
 for(let i=0;i<5;i++){let yy=y+25+i*29;line(g,'M'+a+' '+yy+'q'+(w*.30)+' -17 '+(w*.51)+' -1t'+(w*.55)+' 9',p[4]+'75',1.6)}
 g.restore();
 fill(g,'M'+a+' '+y+'L'+b+' '+y+'L'+(b-8)+' '+(y+13)+'Q'+mid+' '+(y+20)+' '+(a+8)+' '+(y+13)+'Z',p[6]);
 line(g,'M'+a+' '+y+'H'+b,mix(p[6],p[7],.51),3.4)
}
function shelf(g,s,id,height,p){
 const root=roots[s.root],w=s.b-s.a,x0=s.a,x1=s.b,mid=(x0+x1)/2,dp=clamp(w*.13,22,53);
 const points=Array.from({length:20},(_,i)=>{const x=x0+i*w/19;return [x,height(s,x)]});
 const top=points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('');
 const ay=height(s,x0),by=height(s,x1),join=clamp(root.x+root.bend*(1-(s.y-root.top)/(1000-root.top)),x0+15,x1-15),jy=height(s,join)+dp+Math.min(38,w*.10);
 const shape=top+'L'+x1+' '+(by+7)+'Q'+(x1-w*.10)+' '+(by+dp*.85)+' '+(join+20)+' '+jy+'L'+(join-18)+' '+(jy+5)+'Q'+(x0+w*.13)+' '+(ay+dp*.72)+' '+x0+' '+(ay+8)+'Z';
 // Rock shelf's supporting buttress is welded into the karst stack.
 const ax=clamp(join,root.x-root.w*.43,root.x+root.w*.43);
 const support='M'+(join-47)+' '+(jy-19)+'Q'+(join-29)+' '+(jy+5)+' '+(join-23)+' '+(jy+22)+'Q'+(ax-27)+' '+(jy+48)+' '+(ax-12)+' '+(jy+79)+'Q'+(ax+1)+' '+(jy+86)+' '+(ax+16)+' '+(jy+69)+'Q'+(ax+10)+' '+(jy+39)+' '+(join+32)+' '+(jy+10)+'L'+(join+43)+' '+(jy-16)+'Z';
 fill(g,support,grad(g,join-42,jy-12,ax+25,jy+79,[mix(p[7],p[3],.37),p[3],mix(p[4],p[3],.48)]));
 line(g,'M'+(join-23)+' '+(jy-5)+'Q'+(ax-17)+' '+(jy+31)+' '+(ax-5)+' '+(jy+67),p[7]+'65',1.6);
 fill(g,shape,grad(g,x0,s.y,x1,s.y+dp,[p[7],mix(p[3],p[7],.46),p[3],p[4]]));
 g.save();g.clip(P(shape));
 fill(g,'M'+(join-16)+' '+(s.y-10)+'L'+(join+17)+' '+(s.y-10)+' '+(join+26)+' '+jy+' '+(join-34)+' '+(jy+15)+'Z',mix(p[7],p[3],.29)+'be');
 for(let j=0;j<5;j++){const x=x0+20+j*(w-40)/4;line(g,'M'+x+' '+(height(s,x)+7)+'q-8 15 10 28l-4 13',p[4]+'8a',1.7)}
 g.restore();
 const edge=points.slice().reverse().map(([x,y],i)=>[x,y+7+4*Math.sin(i*.7)]);
 fill(g,top+'L'+edge.map(q=>q.join(' ')).join('L')+'Z',p[6]);
 line(g,top,mix(p[6],p[7],.49),3);
 // Thin trailing sea vines rooted in the moss follow the shelf's face;
 // irregular lengths soften the terraces without suggesting another ledge.
 for(let j=0;j<(w>220?3:1);j++){
  const xx=x0+24+R(id*29+j*11)*(w-48),yy=height(s,xx)+4,len=18+R(id*41+j*9)*30,lean=(R(id+j+14)-.5)*18;
  line(g,'M'+xx+' '+yy+'Q'+(xx+lean-5)+' '+(yy+len*.42)+' '+(xx+lean)+' '+(yy+len)+'T'+(xx+lean*.7)+' '+(yy+len+8),p[6],2.1);
  for(let k=0;k<3;k++){let u=(k+1)/4,px=xx+lean*u,py=yy+len*u,sign=k%2?1:-1;fill(g,'M'+px+' '+py+'q'+(sign*4)+' -6 '+(sign*11)+' -4q'+(-sign*3)+' 7 '+(-sign*11)+' 4Z',mix(p[6],p[7],.26+k*.12))}
 }
}
function stairsRuin(g,x,y,scale,p,seed,stage){
 g.save();g.translate(x,y);g.scale(scale,scale);
 // Foundation has a stepped stone silhouette, with weathered arch and
 // cracked columns. Art is placed behind the true landing platform.
 fill(g,'M-64 3L-65 -9H-51V-17H-42V-80L-52 -92 -48 -105 -29 -101 -21 -134 20 -137 33 -107 52 -101 55 -87 44 -80V-19H56V-10H65V3Z',grad(g,-60,-140,60,10,[p[7],p[3],p[4]]));
 fill(g,'M-24 -13V-83Q0 -118 24 -83V-13Z',p[4]);
 for(let i=0;i<4;i++){const yy=-25-i*18;line(g,'M-41 '+yy+'h15M25 '+yy+'h16',p[4]+'8c',2)}
 line(g,'M-18 -17V-80Q0 -107 18 -80V-17',stage>6?p[9]:p[7]+'9b',2.3);
 if(stage>5)halo(g,0,-71,57,p[9],.42+stage*.012);
 leafCluster(g,-54,-8,15,30,p,seed);leafCluster(g,57,-10,13,27,p,seed+4);
 g.restore()
}
function plantShelf(g,s,id,height,p,stage){
 const width=s.b-s.a;
 for(let j=0;j<Math.max(2,Math.floor(width/75));j++){
  const x=s.a+18+(width-36)*j/Math.max(1,Math.floor(width/75)-1),y=height(s,x);
  const seed=id*31+j;
  if(R(seed+3)>.27)leafCluster(g,x,y+2,7+R(seed)*12,10+R(seed+11)*27,p,seed)
  if(stage>Math.floor(R(seed+13)*9)&&j%2===0)drawFlower(g,x+4,y-10,.25+R(seed+41)*.16,p[8],seed);
  if(stage>8&&(j+id)%4===1){oval(g,x,y-9,2.5,4.2,p[9]);halo(g,x,y-11,19,p[9],.26)}
 }
}
const groveSites=[
 [1,106,.57],[2,525,.64],[5,130,.64],[7,2440,.48],
 [8,2094,.51],[10,2024,.54],[12,2140,.54],[14,4630,.73],[15,4117,.56],
 [18,4620,.55],[19,4068,.67],[20,585,.33],[21,3995,.31]
];
const ruinSites=[[4,425,.65],[11,2440,.76],[16,4540,.74],[19,4265,.66]];
function dock(g,d,p,stage){
 const {a,b,x,face}=d,y=1000,plant=mix(p[7],p[3],.20);
 // The stone stops at the water's edge; these warm wooden piers are the
 // final stretch of the real walking surface, with posts rooted in water.
 const body='M'+a+' '+y+'L'+b+' '+y+'L'+(b-5)+' '+(y+17)+'L'+(a+4)+' '+(y+17)+'Z';
 for(let pos=a+18;pos<=b-12;pos+=40){
  fill(g,'M'+(pos-5)+' '+(y+2)+'Q'+(pos-9)+' '+(y+31)+' '+(pos-6)+' '+(y+72)+'L'+(pos+5)+' '+(y+73)+'L'+(pos+7)+' '+(y+6)+'Z',mix(p[4],'#957e63',.42));
  line(g,'M'+(pos-2)+' '+(y+14)+'V'+(y+61),'#d0b38a7a',2)
 }
 fill(g,body,grad(g,a,y,b,y+19,['#d1bc92','#987b65','#6b6662']));
 line(g,'M'+a+' '+y+'H'+b,'#f1d6a6',3.1);
 for(let pos=a+15;pos<b-5;pos+=22)line(g,'M'+pos+' '+(y+1)+'l-3 13','#72695eaa',1.8);
 const post=face>0?b-12:a+12;
 fill(g,'M'+(post-5)+' '+(y+5)+'L'+(post-6)+' '+(y-34)+' '+(post+6)+' '+(y-36)+' '+(post+7)+' '+(y+5)+'Z','#8e755e');
 line(g,'M'+(post-2)+' '+(y-30)+'V'+(y+2),'#d2b88c',2.4);
 line(g,'M'+(post-6)+' '+(y-19)+'h14m-13 4h13','#f0d3ad',2.3);
 const light=x-face*28,yy=y-47;
 line(g,'M'+light+' '+y+'v-42q0-8 '+face*12+'-8',plant,3.4);
 fill(g,'M'+(light+face*12-7)+' '+(yy-5)+'L'+(light+face*12+7)+' '+(yy-5)+' '+(light+face*12+8)+' '+(yy+12)+' '+(light+face*12-8)+' '+(yy+12)+'Z',p[4]);
 oval(g,light+face*12,yy+3,4.6,6.4,stage>5?'#f9dda5':p[9]);halo(g,light+face*12,yy+1,28,stage>5?'#ffdfaa':p[9],.31);
}

function paintNear(g,l,t,r,b,stage,platforms,height){
 const p=tones(0,stage),top=785;
 if(b>top){g.fillStyle=grad(g,0,top,0,1230,[mix(p[1],p[5],.55),p[5],p[4]]);g.fillRect(l,Math.max(t,top),r-l,b-Math.max(t,top))}
 // Long lagoon bands keep the near water distinct from the far mountains.
 for(let i=0;i<9;i++){const y=801+i*26;if(y<t-8||y>b+8)continue;const span=155+i*6;for(let x=Math.floor(l/span)*span+i*12-span;x<r+span;x+=span)line(g,'M'+x+' '+y+'q30 -4 55 0t34 0','#e7f8e34b',1.5)}
 for(const root of roots)if(intersects([root.baseA-76,root.top-40,root.baseB+76,1100],l,t,r,b))limestone(g,root,tones(root.palette,stage),stage);
 // Background trees and temple ruins touch the supporting terraces.
 for(const [id,x,z] of groveSites){const s=platforms[id],y=height(s,x);if(intersects([x-100,y-190,x+110,y+35],l,t,r,b))mangrove(g,x,y+8,z,tones(s.root,stage),id*17+41)}
 for(const [id,x,z] of ruinSites){const s=platforms[id],y=height(s,x);if(intersects([x-70,y-140,x+70,y+20],l,t,r,b))stairsRuin(g,x,y+1,z,tones(s.root,stage),id,stage)}
 // Two upper waterfalls have an actual stone source. Water animation is
 // below the path highlights and all orbs in the shared frame.
 for(const [x,y] of [[2589,352],[4652,369]]){
  if(!intersects([x-25,y-27,x+25,y+40],l,t,r,b))continue;
  const a=tones(x===2589?1:4,stage);fill(g,'M'+(x-21)+' '+(y+2)+'Q'+(x-13)+' '+(y-25)+' '+x+' '+(y-24)+'Q'+(x+19)+' '+(y-25)+' '+(x+22)+' '+(y+2)+'Z',a[4]);
  oval(g,x,y+1,21,7,a[5]);line(g,'M'+(x-20)+' '+y+'Q'+x+' '+(y-8)+' '+(x+20)+' '+y,a[9],2)
 }
 // Larger/lower shelves first, all walking edges use exactly height().
 const order=platforms.map((s,id)=>({s,id})).sort((a,b)=>b.s.y-a.s.y);
 for(const {s,id} of order){
  if(s.k==='boat'||s.k==='raft'||!intersects([s.a-35,s.y-60,s.b+35,s.y+235],l,t,r,b))continue;
  const p=tones(roots[s.root].palette,stage);
  if(s.k==='earth'){
   const [a,b]=landShore[id]||[s.a,s.b],land={...s,a,b};
   shoreline(g,p,land,id);plantShelf(g,land,id,height,p,stage)
  }else{shelf(g,s,id,height,p);plantShelf(g,s,id,height,p,stage)}

 }
 for(const d of DOCKS)if(intersects([d.a-22,944,d.b+22,1074],l,t,r,b))dock(g,d,tones(d.id===0?0:d.id===7?1:4,stage),stage);
 // Underwater tint only beneath the sea surface. Ripple highlights are
 // confined to the open channels, not drawn through the rock islands.
 if(b>WATER){g.fillStyle=grad(g,0,WATER,0,1220,[p[5]+'35',p[4]+'9e']);g.fillRect(l,Math.max(t,WATER),r-l,b-Math.max(t,WATER))}
 for(const [a,z] of CHANNELS)if(r>a&&l<z&&b>WATER-10&&t<WATER+18){g.save();g.beginPath();g.rect(a,WATER-12,z-a,34);g.clip();for(let j=0;j<3;j++)waveTrace(g,Math.max(l,a),Math.min(r,z),WATER+j*6,j,p[9]+'9c',1.4);g.restore()}
 if(b>1030)for(let i=Math.floor(l/70)-1;i<Math.ceil(r/70)+1;i++){
  const x=40+i*70,yy=1054+R(i+23)*65;
  if(x<l-62||x>r+62)continue;coral(g,x,yy,.33+R(i+8)*.35,p,i+62);
 }
}
export function createIslesScenery(platforms,height){
 const draw=(g,layer,l,t,r,b,stage)=>{
  if(layer<3)paintDistant(g,layer,l,t,r,b,stage);else paintNear(g,l,t,r,b,stage,platforms,height)
 };
 // Terrain is drawn behind the character and glyphs; no cut-out rectangle
 // or after-pass can hide an orb underneath a decorative mangrove.
 return Object.assign(draw,{coverNear:()=>false,actorForeground:()=>{}})
}
function waterfall(g,x,segments,t,p,stage){
 const phase=t*.001;
 for(const [top,bottom,w] of segments){
  if(bottom<=top)continue;
  const d='M'+(x-w*.46)+' '+top+'Q'+(x-w*.35-4)+' '+((top+bottom)/2)+' '+(x-w*.61)+' '+bottom+'L'+(x+w*.68)+' '+bottom+'Q'+(x+w*.36+2)+' '+((top+bottom)/2)+' '+(x+w*.44)+' '+top+'Z';
  fill(g,d,grad(g,x-w,top,x+w,bottom,[p[9]+'b6',p[5]+'bc',p[9]+'b1']));
  g.save();g.clip(P(d));
  for(let i=0;i<7;i++){const xx=x-w*.35+i*w*.12+Math.sin(phase+i)*1.6;line(g,'M'+xx+' '+(top-8)+'Q'+(xx+3)+' '+((top+bottom)/2)+' '+(xx-2)+' '+(bottom+3),i%2?p[1]+'a9':p[9]+'c9',1.6+i%2*.7)}
  for(let i=0;i<5;i++){let y=top+((phase*91+i*67)%(bottom-top));line(g,'M'+(x-w*.30)+' '+y+'l-2 23',p[9]+'b5',1.8)}
  g.restore();
  for(let i=0;i<4;i++){const r=13+i*4+Math.sin(phase*3+i)*2;oval(g,x+(i-1.5)*w*.16,bottom-4,r,3+i%2,p[9]+'8b')}
 }
}
export function createIslesLife(platforms,height){
 let fired=new Map(),hits=[],clock=0;
 return {
  drawLife(g,stage,t,cx,cy,w,h){
   clock=t;hits=[];const reduced=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches,tt=reduced?0:t,phase=tt*.001;
   const visible=(x,y,pad=80)=>x>=cx-pad&&x<=cx+w+pad&&y>=cy-pad&&y<=cy+h+pad;
   const p=tones(0,stage);
   // Wide water channels contain animated wavelets and small sea birds,
   // deliberately NO physical landing surfaces. The engine owns the
   // moving ferry and draws it through the dedicated world hook.
   for(const [a,b] of CHANNELS){
    if(cx+w<a||cx>b)continue;g.save();g.beginPath();g.rect(a,820,b-a,280);g.clip();
    for(let i=0;i<22;i++){const x=a+((R(i*31+a)*((b-a)+80)+phase*(12+i%4*4))%((b-a)+80))-40,y=WATER-57+R(i+17)*82; if(!visible(x,y,50))continue;line(g,'M'+(x-13)+' '+y+'q13 -3 27 0t17 0',i%3?'#d9f7e66e':'#fff1ce80',1.3)}
    // Seafoam patterns drift apart and dissipate; far gulls have a different
    // speed from the surface, giving an unmistakable parallax sea voyage.
    g.restore();
    for(let i=0;i<5;i++){let x=a+((R(i*17+a)*(b-a)+phase*25)%(b-a)),y=690+R(i+3)*85+Math.sin(phase*.9+i)*11;if(!visible(x,y,30))continue;g.save();g.translate(x,y);const flap=5+Math.sin(phase*6+i)*5;fill(g,'M-18 0Q-9 -'+flap+' 0 0Q10 -'+flap+' 18 0Q8 6 0 2Q-8 6 -18 0Z',p[7]+'b8');g.restore()}
   }
   if(cx<2610&&cx+w>2554)waterfall(g,2589,[[355,660,20],[694,1019,26]],tt,tones(1,stage),stage);
   if(cx<4690&&cx+w>4620)waterfall(g,4652,[[370,678,24],[708,1019,31]],tt,tones(4,stage),stage);
   // Softly sparkling wind and little tide-pool friends. Nothing blocks
   // the child's click on a character or a learning orb.
   for(let i=0;i<19+stage*3;i++){
    const x=(R(i*17+1)*WIDTH+tt*(.006+R(i)*.013))%WIDTH,y=80+(R(i*13+2)*880+Math.sin(tt/1800+i)*20)%880;
    if(!visible(x,y,20))continue;const a=.22+.46*(1+Math.sin(tt/700+i))*.5,c=['#fff0bc','#c4ffe2','#ffc3d8'][i%3];
    if(stage>5&&i%4===0)halo(g,x,y,12,c,a*.44);g.save();g.globalAlpha=a;oval(g,x,y,1.4+R(i)*1.2,1.4+R(i)*1.2,c);g.restore()
   }
   const animalSites=[[1,225],[3,168],[5,325],[8,2220],[10,2240],[12,2325],[15,4385],[17,4170],[19,4215]];
   for(let i=0;i<animalSites.length;i++){
    if(i>Math.floor(stage*.68)+1)continue;
    const [id,xx]=animalSites[i],s=platforms[id],x=xx+Math.sin(phase*.72+i)*20,y=height(s,x)-18-Math.sin(phase*1.65+i)*8;
    if(!visible(x,y,40))continue;
    const age=t-(fired.get(i)??-10000),fly=age>=0&&age<1200?Math.sin(age/1200*Math.PI)*31:0,yy=y-fly,c=['#f7c4c8','#f9dfa0','#b9ffe1'][i%3];
    g.save();g.translate(x,yy);halo(g,0,-8,30,c,stage>5?.33:.14);const flap=.24+.76*Math.abs(Math.sin(phase*7+i));
    for(const side of [-1,1]){g.save();g.scale(flap*side,1);fill(g,'M1 0Q9 -17 20 -14Q26 -2 3 3Q18 7 12 16Q4 18 1 0Z',c+'bb');line(g,'M3 1Q10 -4 17 -10','#fff5dca0',.8);g.restore()}
    oval(g,0,0,3.5,8,p[4]);oval(g,0,-7,4,4,c);g.restore();hits.push({i,x,y:yy})
    if(age>=0&&age<900)for(let j=0;j<9;j++){let a=j*2.399,rad=age*.05;oval(g,x+Math.cos(a)*rad,yy+Math.sin(a)*rad,1.8*(1-age/940),2,c+'c0')}
   }
   for(let i=0;i<6;i++){
    const x=(phase*(12+i*4)+i*419)%(WIDTH+80)-40,y=WATER+24+(i*19)%75+Math.sin(phase*1.8+i)*7;
    if(visible(x,y,40))fish(g,x,y,.50+R(i)*.38,mix(p[4],p[1],.38),Math.sin(phase*2+i)*.20)
   }
   if(stage>=12){const x=3250+450*Math.sin(phase*.36),y=WATER+4+Math.sin(phase*.52)*31;if(visible(x,y,170))serpent(g,x,y,WATER,p,phase)}
  },
  interactLife(x,y){const hit=hits.find(o=>Math.hypot(x-o.x,y-o.y)<22);if(!hit)return false;fired.set(hit.i,clock);return true},
  resetLife(){fired=new Map();hits=[]}
 }
}
export function paintIslesPortal(g,t,stage,ready,word){
 const p=tones(0,stage);g.save();g.translate(300,1000);
 halo(g,0,-87,135,p[9],ready?.77:.27+stage*.018);
 ruin(g,0,0,1.02,p,91,ready||stage>5);
 for(let i=0;i<13;i++){
  const a=t/850+i*2.399,x=Math.cos(a)*22,y=-70+Math.sin(a*1.2)*41;oval(g,x,y,ready?2:1.2,ready?2:1.2,p[9]+'c5')
 }
 if(ready){g.fillStyle='#fff5d9';g.shadowColor=p[9];g.shadowBlur=9;g.font='600 23px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-67);g.shadowBlur=0}
 g.restore()
}

// The shared engine supplies the authoritative position during a ferry ride.
// At rest both shores have a waiting sailboat; once embarked, only that
// moving ferry is rendered while the static piers remain behind.
export function drawIslesFerries(g,stage,t,cx,cy,w,h,state,ferries){
 if(cy+h<925||cy>1085)return;
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)')?.matches,time=reduced?0:t;
 const vessel=(x,dir,active,f)=>{
  if(x<cx-145||x>cx+w+145)return;
  const p=tones(f.id===0?0:4,stage);
  g.save();g.translate(x,1018);g.scale(1.16,1.16);
  boatArt(g,0,0,p,time,'boat',active,dir);g.restore();
  if(active){
   const phase=time*.001;
   // Two spreading lines and white bubbles trail behind the actual deck.
   for(let j=0;j<5;j++){
    const d=42+j*22+Math.sin(phase*2+j)*5,yy=WATER+7+j*2.5,back=x-dir*d;
    line(g,'M'+back+' '+yy+'q'+(-dir*15)+' '+(-7-j*.6)+' '+(-dir*36)+' '+(-4+j*.6),'#e2fff0a0',1.4);
    oval(g,back-dir*7,yy-2,2.4-j*.2,1.7,'#f1ffe4a8')
   }
  }
 };
 for(const f of ferries){
  const moving=state?.active===true&&state.id===f.id;
  if(moving)vessel(state.x,state.direction<0?-1:1,true,f);
  else{vessel(f.ax,1,false,f);vessel(f.bx,-1,false,f)}
 }
}
