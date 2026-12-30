// Water, limestone and island flora share one depth system. Author static
// tiles in local world coordinates, cache only neighbouring islands.
import {STEP,TOTAL,chapterOf,base} from './lost-isles-data.js?v=1';
import {ISLES,GAPS,shoreY,padAt,bob,shrineX} from './lost-isles-roam-world.js?v=roam1';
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
function island(g,x,y,w,h,p,seed,kind){
 rock(g,x,y,w,h,p,seed);
 const l=x-w*.46,r=x+w*.46;
 for(let i=0;i<5;i++){let xx=l+(r-l)*i/4,ss=.34+R(seed+i)*.45;leafCluster(g,xx,y-6,23*ss,44*ss,p,seed+i);if(i%2===1)drawFlower(g,xx+5,y-17,ss*.37,p[8],i)}
 if(kind==='mangrove')mangrove(g,x-20,y-11,.65+R(seed)*.22,p,seed);
 else if(kind==='ruin')ruin(g,x+10,y-6,.78+R(seed)*.2,p,seed,true);
 else if(kind==='reef'){coral(g,x-35,y+8,.72,p,seed);coral(g,x+31,y+10,.48,p,seed+12)}
 else if(kind==='garden'){mangrove(g,x-55,y-12,.7,p,seed);ruin(g,x+80,y-12,.62,p,seed,true)}
}
const tileCache=new Map();
// A row owns islands that can overhang both ends. Render the full silhouette
// into a padded transparent tile and keep neighbouring overhangs visible.
const TILE_BLEED=220,TILE_TOP=380,TILE_BOTTOM=280;
function tile(row){
 if(tileCache.has(row)){const v=tileCache.get(row);tileCache.delete(row);tileCache.set(row,v);return v}
 const c=document.createElement('canvas');c.width=STEP+TILE_BLEED*2;c.height=TILE_TOP+TILE_BOTTOM;const g=c.getContext('2d'),p=themes[chapterOf(row)],s=row*12+54;g.translate(TILE_BLEED,TILE_TOP);
 // Main platform roots are below the tide; never paste bare scenery onto the screen.
 const mainKind=row===TOTAL?'garden':row%5===0?'ruin':row%3===1?'mangrove':'reef';
 island(g,85,-80,244+R(s)*36,255,p,s,mainKind==='ruin'?'mangrove':mainKind);
 // Each round has a unique silhouette, spectacular scenery behind it, and
 // one consistent safe shore. The temple sits farther into the background.
 if(chapterOf(row)===1) {island(g,540,-5,210,230,p,s+4,'mangrove');coral(g,655,5,.95,p,s+10)}
 if(chapterOf(row)===2){island(g,430,35,112,185,p,s+4,'reef');island(g,750,12,150,175,p,s+9,'reef')}
 if(chapterOf(row)===3) {island(g,480,-45,435,220,p,s+1,'reef');ruin(g,588,-50,1.25,p,s,true)}
 if(chapterOf(row)===4) {island(g,560,-8,390,230,p,s+2,'garden');}
 if(chapterOf(row)===0){island(g,705,-7,185,234,p,s+8,row%2?'mangrove':'reef');if(row===2)ruin(g,715,-14,1.0,p,s,true)}
 for(let j=0;j<6;j++){let xx=120+j*130+R(s+j)*62;coral(g,xx,60+R(s+j+28)*75,.46+R(s+j+34)*.60,p,s+j)}
 tileCache.set(row,c);while(tileCache.size>7)tileCache.delete(tileCache.keys().next().value);return c
}
function farIsland(g,x,y,w,h,p,s){g.save();g.translate(x,y);fill(g,'M'+(-w*.5)+' 0Q'+(-w*.40)+' '+(-h*.47)+' '+(-w*.31)+' '+(-h*.53)+'L'+(-w*.23)+' '+(-h*.86)+'Q'+(-w*.19)+' '+(-h)+' '+(-w*.1)+' '+(-h*.94)+'L'+(w*.03)+' '+(-h*.69)+' '+(w*.12)+' '+(-h*.82)+'Q'+(w*.19)+' '+(-h*.7)+' '+(w*.25)+' '+(-h*.39)+'Q'+(w*.40)+' '+(-h*.26)+' '+(w*.5)+' 0Z',p);g.restore()}
export function paintWorld(g,{W,H,camera,water,time,row,tide=0,chapter,blend=0,choices=[],actor,selected,mode,energy=0,garden=false,rise=1}){
 const p=palette(chapter,blend),horizon=water-150;
 g.fillStyle=grad(g,0,0,0,H,[p[0],p[1],p[2],p[5],p[4]]);g.fillRect(0,0,W,H);
 const sx=W*.72,sy=Math.max(65,horizon*.48);halo(g,sx,sy,Math.min(230,W*.33),'#ffe0ac',.6);oval(g,sx,sy,36,36,'#ffebc6cf');
 for(let i=0;i<7;i++){const x=((i*233+Math.sin(i)*125-camera*.035)%(W+420)+W+420)%(W+420)-210,y=Math.max(30,horizon*(.24+R(i+81)*.48));g.save();g.globalAlpha=.17+R(i)*.12;for(let j=0;j<3;j++)oval(g,x+j*38,y-Math.sin(j)*7,65+j*17,9+j*2,'#f7ead8');g.restore()}
 for(let z=0;z<2;z++){const step=z?530:390,offset=camera*(z?.22:.095),first=Math.floor((offset-step)/step),last=Math.ceil((offset+W+step)/step);
 for(let i=first;i<=last;i++){const x=i*step-offset+R(i+41)*130,w=step*(.70+R(i+17)*.57),h=90+R(i+7)*(z?155:85);farIsland(g,x,horizon+z*20,w,h*(H>900?1.45:1.03),mix(p[0],p[1],z?.38:.65),i)}}
 // Sea is a full basin, not a foreground sticker.
 g.fillStyle=grad(g,0,horizon,0,H,[mix(p[5],p[1],.82),p[5],p[4]]);g.fillRect(0,horizon,W,H-horizon);
 g.save();g.globalAlpha=.22;for(let i=0;i<13;i++){let y=horizon+11+i*i*.84;const offset=(time*.012+i*97)%240;for(let x=-240+offset;x<W+240;x+=240){line(g,'M'+x+' '+y+'q26 -3 54 0t48 0',i%3===0?'#f9e8cb':'#d0f1de',1+i*.14)}}g.restore();
 // A submerged limestone ridge grounds the islands; no isolated floating rock bottoms.
 let shelfY=water+140;
 let seabed='M-20 '+(shelfY+32);for(let x=-20;x<W+80;x+=70)seabed+='Q'+(x+35)+' '+(shelfY+Math.sin((camera+x)*.011)*29)+' '+(x+70)+' '+(shelfY+Math.sin((camera+x+70)*.008)*17);fill(g,seabed+'V'+H+'H-20Z',grad(g,0,shelfY,0,H,[mix(p[4],p[3],.48),p[4]]));
 // Refracted sunlight in the water, softly tapering underneath the surface.
 g.save();g.globalAlpha=.075;for(let i=0;i<6;i++){const x=(i*220-camera*.13)%(W+260)-65;fill(g,'M'+x+' '+horizon+'L'+(x+50)+' '+horizon+'L'+(x-78)+' '+H+'L'+(x-168)+' '+H+'Z','#f6ffda')}g.restore();
 // Stable shores before and after the player. World tiles never pop in on answer.
 const start=Math.max(0,Math.floor((camera-TILE_BLEED)/STEP)),end=Math.min(TOTAL,Math.ceil((camera+W+TILE_BLEED)/STEP));
 for(let i=start;i<=end;i++)g.drawImage(tile(i),base(i)-camera-TILE_BLEED,water-TILE_TOP);
 const level=water+12+tide*35;
 for(const c of choices){if(c.alpha<=.01)continue;g.save();g.globalAlpha=c.alpha;drawChoice(g,c,p,time,chapter,level);g.restore()}
 // Actual transparent water over submerged rock, with caustic contours and fish silhouettes.
 g.fillStyle=grad(g,0,level,0,H,[p[5]+'45',p[4]+'a0']);g.fillRect(0,level,W,H-level);let foreground='M-20 '+(water+190);for(let x=-20;x<W+80;x+=58)foreground+='Q'+(x+29)+' '+(water+180+Math.sin((camera+x)*.016)*23)+' '+(x+58)+' '+(water+202+Math.sin((camera+x)*.012)*15);fill(g,foreground+'V'+H+'H-20Z',grad(g,0,water+178,0,H,[p[4]+'96',p[4]]));
 const phase=time*.001;for(let i=0;i<6;i++){const yy=level+35+((i*31)%Math.max(70,H-level-30)),xx=((i*223+phase*(22+i*2))%(W+160))-80;fish(g,xx,yy, .55+R(i)*.45,mix(p[4],p[1],.38),Math.sin(phase*2+i)*.22)}
 // Each correct answer lowers the small local wave plane and the newly
 // revealed shoreline takes colour rather than teleporting.
 g.save();g.globalAlpha=.58;
 for(let i=0;i<3;i++){const yy=level+i*7;let d='M-20 '+yy;for(let x=-20;x<W+40;x+=45)d+='Q'+(x+23)+' '+(yy+Math.sin(x*.023+phase*1.7+i)*4)+' '+(x+45)+' '+yy;line(g,d,i===0?'#e2f7db':'#a2e0d1',1.5-i*.24)}
 g.restore();

 if(chapter===1&&row<TOTAL){const x=base(row)+85-camera,y=water-80;shrine(g,x,y,p,energy,time,mode==='carry')}
 if(chapter===3&&row<TOTAL){const x=base(row)+420-camera,y=water-139;oval(g,x,y+32,151,11,'#214f5660');for(let i=0;i<3;i++){const a=i*TAU/3;oval(g,x+Math.sin(a)*80,y+35,7,3,p[9]+'a0')}}
 if(garden){const x=base(TOTAL)+280-camera,y=water-90+(1-rise)*265;g.save();g.beginPath();g.rect(0,0,W,level);g.clip();island(g,x,y,530,250,p,83,'garden');for(let i=0;i<5;i++){const xx=x-150+i*75;drawFlower(g,xx,y-25-(i%2)*15,.75+R(i)*.30,['#efa4bb','#edcc82','#b0efd5'][i%3],phase*.12+i);halo(g,xx,y-34,34,p[9],.55)}
  // A serpent rises from and submerges beneath the same water plane.
  g.restore();const snakeX=x+210*Math.sin(phase*.35),snakeY=level+9+Math.sin(phase*.55)*36;
  serpent(g,snakeX,snakeY,level,p,phase);
 }
 // foreground shoreline and softly moving reeds only at screen edge
 for(let i=0;i<5;i++){const xx=(i*67-((camera*.9)%67))-40;if(xx<60)frond(g,xx,H+12,88+R(i)*40,1,p,55+i)}
}
function fish(g,x,y,s,c,rot){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);fill(g,'M-19 0Q-4 -12 12 -2Q-2 12 -19 0L-29 -8L-27 8Z',c+'a0');oval(g,5,-2,1.7,1.7,'#d2f4e7a0');g.restore()}
function serpent(g,x,y,level,p,t){g.save();g.lineCap='round';for(let i=14;i>=0;i--){const xx=x-i*11,yy=y+Math.sin(t*2-i*.47)*12;const c=yy>level?mix(p[4],p[5],.6):mix(p[9],p[7],.3);oval(g,xx,yy,9-i*.31,7-i*.24,c)}oval(g,x+8,y-3,12,9,y>level?p[5]:p[9]);oval(g,x+13,y-4,2,2,'#193e53');if(y<level&&y>level-15)ripple(g,x,level,40,0,p[9]);g.restore()}
export function ripple(g,x,y,r,age,c='#c4eddb'){g.save();g.globalAlpha=Math.max(0,1-age);g.beginPath();g.ellipse(x,y,r+age*40,(r+age*40)*.24,0,0,TAU);g.strokeStyle=c;g.lineWidth=2;g.stroke();g.restore()}
function etched(g,value,x,y,size,color,dark){g.save();g.textAlign='center';g.textBaseline='middle';g.font='700 '+size+'px Poppins, sans-serif';g.fillStyle=dark;g.fillText(value,x+.7,y+1.6);g.fillStyle=color;g.fillText(value,x,y);g.restore()}
function drawChoice(g,c,p,t,ch,level){
 const {x,y,value,scale=1,state}=c;g.translate(x,y);g.scale(scale,scale);
 const light=state==='right',wrong=state==='wrong';const glow=light?'#fff3b0':wrong?'#f2909e':p[9];
 if(ch===2){
  // Thick curled lily pads, visible underside, veins carved by light.
  ripple(g,0,7,58,.12,p[7]+'99');line(g,'M-100 9q18 -5 28 1m-35 10q18 -4 31 0',p[9]+'77',1.9);
  oval(g,0,6,79,18,p[4]+'88');
  fill(g,'M-79 -7C-77 -27 -37 -37 4 -37C39 -35 77 -24 79 -7Q76 17 24 24Q-51 27 -79 -7Z',grad(g,0,-28,0,27,[p[6],p[4]]));
  fill(g,'M-79 -7C-76 -27 -37 -38 5 -37C39 -35 77 -24 79 -7Q70 8 23 13L9 0L-1 14Q-52 17 -79 -7Z',grad(g,-65,-30,64,13,[p[7],p[6],p[3]]));
  for(let i=0;i<6;i++){let a=(i-2.5)*.57;line(g,'M2 -3Q'+(Math.sin(a)*37)+' '+(-8+Math.cos(a)*2)+' '+(Math.sin(a)*66)+' '+(-Math.cos(a)*28),p[7]+'9a',1.9)}
  if(light)halo(g,0,-6,80,glow,.72);
  etched(g,value,0,-11,Math.min(37,135/Math.max(2,value.length)*1.25),light?'#fff6be':'#f2f9d7',p[4]);return
 }
 if(ch===3){
  rock(g,0,40,133,Math.max(170,level-y+175),p,c.i+83);oval(g,0,0,68,53,p[4]);oval(g,0,-6,66,49,grad(g,-50,-40,50,50,[p[7],p[3],p[4]]));
  oval(g,0,-6,51,35,mix(p[4],p[3],.48));line(g,'M-48 -4Q0 -42 48 -4Q0 32 -48 -4Z',glow+'8d',2);
  for(let i=0;i<8;i++){const a=i*TAU/8;oval(g,Math.cos(a)*56,-6+Math.sin(a)*40,2.5,2.5,glow)}
  if(light)halo(g,0,-7,75,glow,.8);
  etched(g,value,0,-10,Math.min(36,118/Math.max(2,value.length)),light?'#fff5bf':'#f7f1cc',p[4]);return
 }
 if(ch===1){
  rock(g,0,17,150,Math.max(170,level-y+215),p,Math.round(c.i*31+state.length));
  fill(g,'M-57 -10L-48 -33Q-28 -40 -1 -35L44 -32L58 -11L47 16L-42 20Z',grad(g,-48,-30,55,20,[p[7],p[6],p[4]]));
  fill(g,'M-47 -27L40 -26L50 -12L38 8L-34 11L-48 -4Z',mix(p[3],p[7],.46));
  line(g,'M-45 -22L-30 -29M29 8L42 3',p[7],1.6);
  if(light)halo(g,0,-11,80,glow,.8);
  etched(g,value,0,-8,31,light?'#fff6bd':'#fff2cf',p[4]);return
 }
 // Naturally connected limestone spires. Glyph is engraved in the pale cap;
 // cap height matches the landing contact point.
 rock(g,0,-10,ch===4?166:154,Math.max(200,level-y+220),p,c.i+61);
 fill(g,'M-62 -18Q-54 -32 -33 -34Q10 -40 42 -32L59 -22L56 -8Q18 2 -52 -7Z',grad(g,-60,-35,60,-7,[mix(p[7],'#fff0cd',.32),p[7],p[6]]));
 if(light||wrong)halo(g,0,-14,87,glow,.74);
 etched(g,value,0,-15,Math.min(37,143/Math.max(2,value.length)*1.15),wrong?'#ffe6ef':light?'#fffce6':mix(p[4],'#102e3b',.28),light?'#b88b43':p[7]); 
}
function shrine(g,x,y,p,energy,t,active){g.save();g.translate(x,y);let rim=energy>0?p[9]:p[7];fill(g,'M-53 0L-62 -16L-46 -42L-36 -82Q0 -107 36 -82L46 -42L62 -16L53 0Z',grad(g,-55,-100,55,5,[p[7],p[3],p[4]]));oval(g,0,-54,27,22,p[4]);line(g,'M-23 -53Q0 -77 23 -53Q0 -29 -23 -53Z',rim,3);oval(g,0,-54,7,7,energy>0?'#fff2ad':p[5]);if(active)halo(g,0,-54,86,p[9],.5+.18*Math.sin(t*.005));g.restore()}
export function effects(g,{particles,time,water,actor,phase=0}){for(const p of particles){let age=(time-p.start)/p.life;if(age>1||age<0)continue;g.save();g.globalAlpha=(1-age)**.7;let x=p.x+p.vx*age,y=p.y+p.vy*age+32*age*age;if(p.kind==='ring'){ripple(g,p.x,p.y,p.size,age,p.color);g.restore();continue}if(p.kind==='petal'){drawFlower(g,x,y,p.size/22,p.color,age*4);g.restore();continue}oval(g,x,y,p.size*(1-age*.3),p.size*.58,p.color,age);g.restore()}}
export function clueSvg(word){
 const common='fill="none" stroke="#e5f9dc" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"';
 const paths={
 night:'<circle cx="48" cy="46" r="31" fill="#304464"/><path d="M56 18Q34 42 61 64Q23 65 25 42Q27 19 56 18Z" fill="#ffe3a3"/><path d="M66 24v8m-4-4h8M72 54v8m-4-4h8" stroke="#fff0ce" stroke-width="2"/>',
 light:'<path d="M35 62C35 51 22 50 23 33Q25 12 48 12Q71 12 73 33C74 50 61 51 61 62Z" fill="#ffdc90" stroke="#dca46b" stroke-width="3"/><path d="M36 64h24v7H36zm7 9h10v7H43z" fill="#b4c8c3"/><path d="M48 3v5M18 16l7 6M78 16l-7 6" stroke="#ffe5a0" stroke-width="3"/>',
 pie:'<path d="M12 48L22 73Q48 86 73 73L84 48Z" fill="#cb8655"/><ellipse cx="48" cy="48" rx="36" ry="17" fill="#f6cd92" stroke="#dea971" stroke-width="3"/><path d="M23 44l44 12M33 34l43 18M22 55l43-20M38 62l40-20" stroke="#aa6948" stroke-width="3"/>',
 tie:'<path d="M40 13h16l6 11-8 12 9 40-15 12-15-12 9-40-8-12Z" fill="#d591a9" stroke="#f2bfd0" stroke-width="3"/><path d="M42 39l13 9M39 52l18 12" stroke="#785986" stroke-width="5"/>',
 blue:'<path d="M48 9Q69 39 75 55Q83 82 48 86Q13 82 21 55Q27 39 48 9Z" fill="#69b8f4" stroke="#a8e7ff" stroke-width="3"/><path d="M33 58q-3 9 5 14" stroke="#d9f6ff" stroke-width="5" fill="none"/>',
 glue:'<path d="M36 14h24l-3 17H39Z" fill="#f2c58b"/><path d="M30 31h36l5 49H25Z" fill="#f1eee0" stroke="#a7cdbb" stroke-width="3"/><rect x="31" y="46" width="34" height="23" rx="3" fill="#79afc3"/><path d="M44 50l5 8-5 6-5-6Z" fill="#fff0c6"/>',
 chew:'<path d="M17 43Q48 22 79 43Q48 82 17 43Z" fill="#cd8790" stroke="#eec0ba" stroke-width="3"/><path d="M25 43Q48 34 71 43Q48 57 25 43Z" fill="#fff2d8"/><path d="M32 49Q48 65 64 49" stroke="#a9516d" stroke-width="3" fill="none"/>',
 stew:'<path d="M14 48Q18 80 48 80Q78 80 82 48Z" fill="#bd9f93" stroke="#e9d4c2" stroke-width="3"/><ellipse cx="48" cy="48" rx="34" ry="11" fill="#d98d54"/><path d="M34 35q-10-11 0-20M50 35q-10-11 0-20M66 35q-10-11 0-20" stroke="#e6f8d9" stroke-width="3" fill="none"/>',
 book:'<path d="M12 22Q30 15 48 27Q66 15 84 22V73Q65 66 48 79Q31 66 12 73Z" fill="#eed9ae" stroke="#aabdac" stroke-width="3"/><path d="M48 27V79M20 35q12-3 21 4M20 45q12-3 21 4M55 39q12-8 20-4M55 49q12-8 20-4" stroke="#8b927d" stroke-width="2.5" fill="none"/>',
 foot:'<path d="M37 80Q22 72 28 59L38 37Q35 15 46 17Q55 18 53 31Q55 14 62 18Q68 21 61 37Q69 20 76 26Q80 30 68 45Q75 34 81 39Q83 43 71 55L58 75Q50 89 37 80Z" fill="#e9ad91" stroke="#f2d2b9" stroke-width="3"/>',
 wood:'<path d="M17 29L64 13L81 34L35 65Z" fill="#bd9b72"/><path d="M35 65L81 34V49L35 80L17 60V29Z" fill="#876b58"/><path d="M23 35L69 19M28 45L75 29" stroke="#e6c39b" stroke-width="2.3"/><ellipse cx="26" cy="53" rx="7" ry="12" fill="none" stroke="#b99a73" stroke-width="2"/>',
 moon:'<circle cx="48" cy="48" r="35" fill="#ffedb7" stroke="#fcebd1" stroke-width="2"/><circle cx="33" cy="34" r="8" fill="#e7c98c"/><circle cx="60" cy="55" r="11" fill="#e9cc92"/><circle cx="34" cy="66" r="4" fill="#e2c187"/>',
 pool:'<path d="M12 51Q22 32 48 34Q78 32 84 51L77 72Q49 89 19 72Z" fill="#bfc9b4"/><ellipse cx="48" cy="53" rx="31" ry="17" fill="#61c5cb"/><path d="M25 51q12-6 24 0t20 0M33 60q9-4 18 0" stroke="#c5f7dc" fill="none" stroke-width="2.7"/>',
 spoon:'<path d="M48 15Q67 15 66 34Q64 49 52 50L55 78Q48 91 41 78L44 50Q32 48 30 34Q29 15 48 15Z" fill="#bbdee2" stroke="#edf5e3" stroke-width="3"/><path d="M39 29q0 10 7 13" stroke="#84b6c4" fill="none" stroke-width="3"/>'
 };
 return '<svg viewBox="0 0 96 96" aria-hidden="true">'+(paths[word]||'<path d="M48 9L79 48L48 87L17 48Z" fill="#9dcec8"/><path '+common+' d="M36 48h24"/>')+'</svg>'
}
export function starSvg(lit){return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="m30 4 8 17 18 3-13 13 3 19-16-9-16 9 3-19L4 24l18-3Z" fill="'+(lit?'#fce4a6':'#566977')+'" stroke="'+(lit?'#fff4d1':'#8ca39f')+'" stroke-width="2"/><path d="m30 8 4 16 15 3-15 2-4 16-4-16-15-2 15-3Z" fill="'+(lit?'#fff5d0':'#667b83')+'" opacity=".7"/></svg>'}

// Reuse the same island botany and rock material for the Living Tree's portal.
export function paintIslesChamber(g,x,y,live){
 const p=themes[live?4:0];rock(g,x,y,310,190,p,97);mangrove(g,x-146,y+9,.93,p,89);mangrove(g,x+148,y+5,.79,p,98);
 for(let i=0;i<5;i++){const xx=x+(i-2)*68;coral(g,xx,y+23,.43,p,100+i);if(live)drawFlower(g,xx,y-15,.36+R(i)*.18,p[8],i)}
}



// Free-roaming archipelago: every coastline is baked once. A shared surface
// function is also used by movement, boats, glyphs and pointer hitboxes.
const coastCache=new Map(),COAST_TOP=314,COAST_BLEED=65,COAST_BOTTOM=298;
function coastTile(s){
 if(coastCache.has(s.id)){const tile=coastCache.get(s.id);coastCache.delete(s.id);coastCache.set(s.id,tile);return tile}
 const w=s.b-s.a,c=document.createElement('canvas');c.width=w+2*COAST_BLEED;c.height=COAST_TOP+COAST_BOTTOM;
 const g=c.getContext('2d'),p=themes[s.ch];g.translate(COAST_BLEED,COAST_TOP);
 const y=x=>shoreY(s,s.a+x,0);
 let top='M0 '+y(0);for(let x=24;x<w;x+=24)top+='L'+x+' '+y(x);top+='L'+w+' '+y(w);
 const body=top+'Q'+(w+12)+' -4 '+(w-4)+' 30L'+(w*.91)+' 93 '+(w*.80)+' 162 '+(w*.63)+' 210 '+(w*.45)+' 250 '+(w*.19)+' 218 '+(w*.05)+' 111Q-5 55 0 '+y(0)+'Z';
 fill(g,body,grad(g,0,-105,w*.75,230,[p[7],p[3],p[4]]));
 g.save();g.clip(P(body));
 for(let i=0;i<9;i++){
  const xx=w*(i/8),dy=R(s.seed+i)*52,h=145+R(s.seed+i+21)*80;
  fill(g,'M'+(xx-31)+' -130L'+(xx+20)+' -90L'+(xx+50)+' '+(dy+30)+' '+(xx+6)+' '+h+' '+(xx-34)+' '+(h+30)+' '+(xx-13)+' '+(dy+10)+'Z',mix(p[3],i%3===0?p[7]:p[4],.18+R(s.seed+i+10)*.29)+'96');
  let seam='M'+(xx-40)+' '+(dy+16)+'q40 -14 71 8t53 11';line(g,seam,p[4]+'62',1.6)
 }
 for(let i=0;i<6;i++){let yy=25+i*27;let d='M-30 '+yy;for(let x=0;x<w+40;x+=44)d+='L'+x+' '+(yy+Math.sin(x*.018+i*.9+s.seed)*10+R(i+s.seed)*5);line(g,d,mix(p[3],p[4],.46)+'84',2)}
 g.restore();
 let rim=top;for(let x=w;x>=0;x-=20)rim+='L'+x+' '+(y(x)+13+Math.sin(x*.045)*4);rim+='Z';
 fill(g,rim,p[6]);line(g,top,mix(p[7],p[6],.29),4);
 for(let i=0;i<16;i++){const x=22+i*(w-44)/15;if(i%4!==2)leafCluster(g,x,y(x)+5,4+R(s.seed+i)*12,9+R(s.seed+i+20)*30,p,s.seed+i)}
 // Architecture sits ON the same traversable ground, rather than stickers
 // pasted to the sky. Silhouettes differ per island and per chapter.
 const L=w*.27,Rt=w*.79;
 if(s.kind==='ruin'){ruin(g,L,y(L)+3,1.08,p,s.seed,true);ruin(g,Rt,y(Rt)+6,.59,p,s.seed+4,false)}
 else if(s.kind==='reef'){coral(g,L,y(L)+8,1.2,p,s.seed);coral(g,Rt,y(Rt)+4,.87,p,s.seed+3);mangrove(g,w*.52,y(w*.52)+4,.66,p,s.seed+9)}
 else{mangrove(g,L,y(L)+7,.98,p,s.seed);mangrove(g,Rt,y(Rt)+6,.72,p,s.seed+3);if(s.kind==='garden')ruin(g,w*.52,y(w*.52)+4,.74,p,s.seed+9,true)}
 for(let i=0;i<6;i++){const x=35+i*(w-70)/5;coral(g,x,35+R(s.seed+i)*85,.5+R(s.seed+i+6)*.38,p,s.seed+i)}
 const v={c};coastCache.set(s.id,v);while(coastCache.size>7)coastCache.delete(coastCache.keys().next().value);return v
}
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
function roamGlyph(g,c,p,t){
 const {x,y,value,state,alpha=1}=c;g.save();g.globalAlpha=alpha;g.translate(x,y);
 const ok=state==='right',bad=state==='wrong',color=ok?'#ffeec0':bad?'#fca6b8':p[9];
 // Each orb floats like a small piece of sea glass, not a stepping stone.
 halo(g,0,-4,49,color,ok?.95:.42);
 const w=Math.max(48,Math.min(94,36+value.length*11)),h=42;
 oval(g,0,2,w*.53,h*.54,'#24495e4d');
 fill(g,'M'+(-w*.48)+' 2Q'+(-w*.55)+' -23 0 -25Q'+(w*.55)+' -23 '+(w*.48)+' 2Q'+(w*.42)+' 24 0 24Q'+(-w*.43)+' 24 '+(-w*.48)+' 2Z',grad(g,-w*.3,-20,w*.25,22,[bad?'#f5b8c8':ok?'#ffefbb':'#cff4e7',bad?'#925a77':ok?'#ae9260':'#4c9398','#24495a']));
 line(g,'M'+(-w*.42)+' -5Q0 -29 '+(w*.42)+' -5',color+'aa',1.7);
 oval(g,-w*.22,-11,w*.15,3,'#fff3d875',-.38);
 const font=Math.min(30,w/(value.length||1)*1.44);
 etched(g,value,0,1,font,'#ffffe7','#23495c');g.restore()
}
export function paintRoamingIsles(g,{W,H,camera,water,time,row,chapter,blend=0,choices=[],actor,mode,energy=0,garden=false,rise=1,boat=null,ferries={}}){
 const p=palette(chapter,blend),horizon=water-(H>900?265:151),phase=time*.001;
 g.fillStyle=grad(g,0,0,0,H,[p[0],p[1],p[2],p[5],p[4]]);g.fillRect(0,0,W,H);
 const sunX=W*.73,sunY=Math.max(65,horizon*.44);
 halo(g,sunX,sunY,Math.min(W*.35,210),'#ffe3b8',.62);oval(g,sunX,sunY,30,30,'#ffedc5d9');
 for(let i=0;i<6;i++){const x=((i*310-camera*.04+phase*2)%(W+430)+W+430)%(W+430)-215,y=horizon*(.20+R(i+17)*.34);g.save();g.globalAlpha=.15;for(let j=0;j<3;j++)oval(g,x+j*43,y+Math.sin(i+j)*7,73+j*9,10+j*2,'#f9eadc');g.restore()}
 for(let z=0;z<3;z++){const step=390+z*125,off=camera*(.08+z*.08),lo=Math.floor(off/step)-1,hi=Math.ceil((off+W)/step)+1;for(let i=lo;i<=hi;i++){let x=i*step-off+90*R(i+67),w=step*(.77+R(i+17)*.32);farIsland(g,x,horizon+z*19,w,(80+R(i+7)*(z?165:90))*(H>900?1.35:1),mix(p[0],p[1],.72-z*.15),i)}}
 g.fillStyle=grad(g,0,horizon,0,H,[mix(p[5],p[1],.82),p[5],p[4]]);g.fillRect(0,horizon,W,H-horizon);
 // Further island silhouettes sit inside the lagoon, with their own
 // reflections and distant wind-bent flora. Layer parallax gives a sense
 // that this archipelago extends well beyond the playable shores.
 const drift=camera*.34,farBase=Math.floor(drift/590)-2;
 for(let i=farBase;i<=farBase+5;i++){
  const xx=i*590-drift+R(i+19)*140,yy=horizon+42+R(i+3)*45,w=154+R(i+9)*105,h=32+R(i+41)*53;
  const base=mix(p[3],p[1],.36),crest=mix(p[6],p[7],.48);
  oval(g,xx,yy+4,w*.54,7,p[5]+'96');
  fill(g,'M'+(xx-w*.5)+' '+yy+'Q'+(xx-w*.3)+' '+(yy-h*.21)+' '+(xx-w*.19)+' '+(yy-h*.85)+'Q'+(xx-w*.03)+' '+(yy-h)+' '+(xx+w*.15)+' '+(yy-h*.58)+'Q'+(xx+w*.31)+' '+(yy-10)+' '+(xx+w*.5)+' '+yy+'Q'+xx+' '+(yy+15)+' '+(xx-w*.5)+' '+yy+'Z',base);
  line(g,'M'+(xx-w*.47)+' '+(yy-1)+'Q'+(xx-w*.26)+' '+(yy-h*.26)+' '+(xx-w*.19)+' '+(yy-h*.81)+'Q'+xx+' '+(yy-h*.91)+' '+(xx+w*.15)+' '+(yy-h*.52)+'Q'+(xx+w*.25)+' '+(yy-10)+' '+(xx+w*.47)+' '+(yy-1),crest+'a5',3);
  for(let j=0;j<3;j++){const tx=xx+(j-1)*36,ty=yy-h*(.55+R(i+j)*.38);line(g,'M'+tx+' '+ty+'q-4 -20 8 -36',mix(p[4],p[3],.5),3.6);oval(g,tx+9,ty-36,16,7,crest,-.14);oval(g,tx+1,ty-30,12,6,base,.25)}
  line(g,'M'+(xx-w*.45)+' '+(yy+12)+'q42 2 85 0t65 0',p[1]+'73',1.5)
 }
 // Slender shoals of winged fish drift overhead; they lend life without
 // distracting from the large, ground-level learning orbs.
 for(let i=0;i<4;i++){let xx=((phase*19+i*210-camera*.18)%(W+180)+W+180)%(W+180)-90,yy=horizon*.58+Math.sin(phase*.75+i)*24+R(i)*55;g.save();g.translate(xx,yy);g.globalAlpha=.39;let flap=9+Math.sin(phase*4+i)*6;fill(g,'M-16 1Q-8 -'+flap+' 0 -2Q10 -'+flap+' 17 1Q7 7 0 3Q-7 7 -16 1Z',p[3]);g.restore()}
 for(let i=0;i<11;i++){let y=horizon+8+i*i*1.35;const span=145+i*10,off=((camera*.36-phase*(11+i*3)+i*83)%span+span)%span;g.save();g.globalAlpha=.20;for(let x=-span+off;x<W+span;x+=span)line(g,'M'+x+' '+y+'q32 -5 62 0t24 0',i%3?'#e0f7d9':'#fff0d2',1+i*.13);g.restore()}
 let seabed='M-20 '+(water+164);for(let x=-20;x<W+80;x+=60)seabed+='Q'+(x+30)+' '+(water+146+Math.sin((camera+x)*.011)*25)+' '+(x+60)+' '+(water+173+Math.sin((camera+x)*.013)*18);fill(g,seabed+'V'+H+'H-20Z',grad(g,0,water+145,0,H,[p[3],p[4]]));
 for(const isle of ISLES){if(isle.b+COAST_BLEED<camera||isle.a-COAST_BLEED>camera+W)continue;const tile=coastTile(isle);g.drawImage(tile.c,isle.a-camera-COAST_BLEED,water-COAST_TOP);
  const growth=mode==='garden'?1:clamp((row-isle.ch*6)/6,0,1);
  for(let i=0;i<12;i++){const x=isle.a+37+i*(isle.b-isle.a-74)/11-camera,yy=shoreY(isle,x+camera,water);if(growth>(i%6)/7){drawFlower(g,x,yy-7,.29+R(i+isle.seed)*.17,p[8],i+phase*.08);if(growth>.5&&i%4===0)halo(g,x,yy-12,22,p[9],.28)}}
 }
 g.fillStyle=grad(g,0,water,0,H,[p[5]+'30',p[4]+'8c']);g.fillRect(0,water,W,Math.max(0,H-water));
 for(let i=0;i<6;i++){let x=((i*238+phase*(17+i*3)-camera*.24)%(W+180)+W+180)%(W+180)-90,y=water+30+(i*29)%Math.max(70,H-water-40);fish(g,x,y,.45+R(i)*.35,mix(p[4],p[1],.4),Math.sin(phase*2+i)*.18)}
 // Never paint the waterline through the faces of dry land. Each inlet
 // owns its own contour; the rock continues beneath the transparent sea.
 for(const gap of GAPS){if(gap.b<camera-30||gap.a>camera+W+30)continue;
  for(let i=0;i<3;i++){let y=water+i*6,a=gap.a-camera+5,b=gap.b-camera-5,d='M'+a+' '+y;for(let x=a;x<b;x+=24)d+='Q'+Math.min(b,x+12)+' '+(y+Math.sin((camera+x)*.025+phase*1.8+i)*3)+' '+Math.min(b,x+24)+' '+y;line(g,d,i===0?'#e2f7db9c':'#a2e0d168',1.5)}
 }
 // Deep sea foreground silhouettes frame the lower view; they are always
 // beneath the gameplay plane and can never cover Fox or a glyph.
 for(let i=0;i<8;i++){const span=124,off=((camera*1.1)%span+span)%span,x=i*span-off-35,y=H+9;g.save();g.globalAlpha=.33+R(i)*.2;frond(g,x,y,51+R(i+83)*79,i%2===0?1:-1,p,i+39);if(i%3===1)coral(g,x+28,y,.6+R(i+7)*.23,p,i+51);g.restore()}
 for(const gap of GAPS){if(gap.b<camera-100||gap.a>camera+W+100)continue;
  const moving=boat?.id===gap.id,moored=ferries[gap.id]??(gap.id%2===0?gap.a+54:gap.b-54),mid=padAt(gap);
  if(gap.type==='raft'){
   // One broad petal serves as the mid-channel rest stop. Do not paint a
   // second silhouette directly underneath it as the ferry approaches.
   if(!moving||Math.abs(boat.x-mid)>112)boatArt(g,mid-camera,water-23+bob(time,gap.id),themes[gap.ch],time,'raft',false);
   if(Math.abs(moored-mid)<112||moving)continue
  }
  if(moving)continue;boatArt(g,moored-camera,water-23+bob(time,gap.id),themes[gap.ch],time,gap.type,false,gap.id%2?1:-1)
 }
 if(chapter===1&&row<TOTAL){const x=shrineX(chapter);if(x>camera-90&&x<camera+W+90){const island=ISLES.find(s=>x>=s.a&&x<=s.b);shrine(g,x-camera,shoreY(island,x,water)+5,p,energy,time,mode==='carry')}}
 if(garden){const isle=ISLES[14];for(let i=0;i<9;i++){const x=isle.a+60+i*65,y=shoreY(isle,x,water)-12;drawFlower(g,x-camera,y,.72+R(i)*.22,['#efa4bb','#edcc82','#b0efd5'][i%3],phase*.09+i);halo(g,x-camera,y-5,36,p[9],.46)}serpent(g,(isle.a+isle.b)*.5-camera+180*Math.sin(phase*.42),water+10+Math.sin(phase*.61)*34,water,p,phase)}
 if(boat)boatArt(g,boat.x-camera,water-23+bob(time,boat.id),themes[boat.ch],time,boat.type,true,boat.face);
 for(const c of choices)if(c.x>-100&&c.x<W+100)roamGlyph(g,c,p,time);
 // Small free-floating creatures respond to progress and water travel.
 for(let i=0;i<12;i++){let x=((i*151-camera*.72+phase*(7+i%3))%(W+80)+W+80)%(W+80)-40,y=horizon+44+R(i+101)*Math.max(55,water-horizon-45)+Math.sin(phase*1.7+i)*12;const q=.3+.4*(1+Math.sin(phase*2+i))*.5;g.save();g.globalAlpha=q;oval(g,x,y,1.4,1.4,p[9]);g.restore()}
}
