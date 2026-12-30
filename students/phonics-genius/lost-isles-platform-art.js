// The original tidal-island botany, carved stone and boat silhouettes, now arranged around actual vertical realm-hunt terraces.
import {paintFlutter,paintFish,paintGlider,paintSerpent} from './realm-wildlife.js?v=1';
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
function drawFlower(g,x,y,s,c,rotate=0){
 g.save();g.translate(x,y);g.rotate(rotate);g.scale(s,s);
 const dark=mix(c,'#986777',.38),rim=mix(c,'#fff0d0',.46),petal=grad(g,0,-25,0,3,[rim,c,dark]);
 for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);g.scale(1+(i%2)*.08,1-i*.016);
  fill(g,'M0 1C-11 -4 -13 -16 -7 -22Q-3 -27 2 -23Q13 -23 13 -13Q10 -4 0 1Z',petal);
  line(g,'M0 -2Q-2 -9 0 -17',rim+'c5',1.2);g.restore()}
 oval(g,0,0,5.7,5.4,dark);oval(g,-.3,-.6,4.9,4.5,'#f6cf88');
 for(let i=0;i<5;i++){let a=i*TAU/5;oval(g,Math.cos(a)*2.3,Math.sin(a)*2.3,.91,.91,'#fff1b7')}
 g.restore()
}
// Small contoured leaf with a folded highlight and a fine midrib. The
// silhouette is not a solid oval, so the crown feels drawn rather than stamped.
function botanicalLeaf(g,x,y,len,w,angle,base,edge,seed=0){
 g.save();g.translate(x,y);g.rotate(angle);
 const curl=(R(seed+17)-.5)*len*.22,leaf='M0 0C'+(-w*.94)+' '+(-len*.26)+' '+(-w*.85)+' '+(-len*.81)+' '+curl+' '+(-len)+'C'+(w*.83+curl)+' '+(-len*.78)+' '+(w*.94)+' '+(-len*.29)+' 0 0Z';
 fill(g,leaf,base);
 fill(g,'M0 0Q'+(-w*.13)+' '+(-len*.51)+' '+curl+' '+(-len)+'Q'+(-w*.88)+' '+(-len*.8)+' '+(-w*.60)+' '+(-len*.34)+'Q'+(-w*.4)+' '+(-len*.13)+' 0 0Z',edge+'68');
 line(g,'M0 -1Q'+(-w*.13)+' '+(-len*.51)+' '+curl+' '+(-len*.94),edge+'b0',Math.max(.55,len*.028));
 if(len>24)for(let j=1;j<3;j++){let q=j/4,xx=curl*q;line(g,'M'+xx+' '+(-len*q)+'l'+(w*.42*(1-q*.30))+' '+(-len*.10),edge+'55',.55)}
 g.restore();
}
function frond(g,x,y,h,dir,p,seed){
 g.save();g.translate(x,y);g.scale(dir,1);
 const stem=mix(p[6],p[4],.35),tipX=h*.40;line(g,'M0 4Q-3 '+(-h*.55)+' '+tipX+' '+(-h),stem,Math.max(1.5,h*.045));
 for(let i=0;i<4;i++){const u=(i+1)/5,xx=tipX*u*u,yy=-h*u,size=h*(.35-.19*u);
  botanicalLeaf(g,xx,yy,size,size*.20,-.70-u*.56,mix(p[6],p[3],.23),mix(p[7],p[6],.3),seed+i);
  botanicalLeaf(g,xx,yy,size*.94,size*.18,.96-u*.25,mix(p[6],p[7],.22),p[7],seed+i+9)}
 botanicalLeaf(g,tipX*.72,-h*.77,h*.29,h*.052,.42,p[6],p[7],seed);
 g.restore();
}
// Reef colony species: branching staghorn, scalloped sea fans, fluted tube
// sponges and cup corals. The geometry is deterministic and tile-cached.
function reefBranch(g,x,y,angle,ln,r,depth,c,lit,ink,seed){
 const ex=x+Math.sin(angle)*ln,ey=y-Math.cos(angle)*ln,midX=x+Math.sin(angle+.17)*ln*.55,midY=y+Math.sin(-Math.PI/2+angle+.17)*ln*.55;
 const rr=r*.52,px=Math.cos(angle),py=Math.sin(angle),shape='M'+(x-px*r)+' '+(y-py*r)+'Q'+(midX-px*r*.86)+' '+(midY-py*r*.86)+' '+(ex-px*rr)+' '+(ey-py*rr)+'Q'+(ex+Math.sin(angle)*rr)+' '+(ey-Math.cos(angle)*rr)+' '+(ex+px*rr)+' '+(ey+py*rr)+'Q'+(midX+px*r*.67)+' '+(midY+py*r*.67)+' '+(x+px*r)+' '+(y+py*r)+'Z';
 fill(g,shape,grad(g,x-px*r,y-py*r,x+px*r,y+py*r,[lit,c,ink]));
 line(g,'M'+(x-px*r*.33)+' '+(y-py*r*.33)+'Q'+(midX-px*r*.34)+' '+(midY-py*r*.34)+' '+(ex-px*rr*.25)+' '+(ey-py*rr*.25),lit+'9c',Math.max(.85,r*.27));
 if(depth>0){
  const next=ln*(.65+R(seed+9)*.12),fork=next*.80;
  reefBranch(g,ex,ey,angle-.37-R(seed+1)*.38,next,rr,depth-1,c,lit,ink,seed+19);
  reefBranch(g,ex,ey,angle+.34+R(seed+3)*.40,next*.86,rr*.9,depth-1,c,lit,ink,seed+43);
  if(depth>1)reefBranch(g,midX,midY,angle+(seed%2?-.78:.84),fork,r*.46,depth-1,c,lit,ink,seed+81);
 }else{oval(g,ex,ey,rr*.90,rr*.72,lit,angle);oval(g,ex-.35,ey-.4,rr*.25,rr*.25,'#ffead4b0')}
}
function fanCoral(g,c,lit,ink,seed){
 const r=37+R(seed)*7;
 const d='M0 4C-9 -16 -34 -33 -'+r+' -54Q-'+(r+2)+' -68 -'+(r-9)+' -73Q-25 -84 -16 -78Q-9 -88 2 -84Q15 -89 22 -78Q'+(r-7)+' -82 '+(r-3)+' -69Q'+(r+7)+' -67 '+r+' -54C24 -32 10 -11 0 4Z';
 fill(g,d,grad(g,-r,-79,r,0,[lit,c,ink]));g.save();g.clip(P(d));
 for(let i=0;i<9;i++){const a=(i-4)*.20,ex=Math.sin(a)*67,ey=-Math.cos(a)*84;line(g,'M0 0Q'+(ex*.40)+' -36 '+ex+' '+ey,ink+'a0',1.6);line(g,'M-0.7 0Q'+(ex*.40-1)+' -36 '+(ex-1)+' '+ey,lit+'94',.65)}
 for(let j=1;j<9;j++){const yy=-j*9+(R(seed+j*11)-.5)*4;line(g,'M-52 '+(yy-6)+'Q-25 '+(yy+R(seed+j*7)*6)+' -2 '+(yy+3)+'T52 '+(yy-5),ink+'80',.85);for(let k=0;k<3;k++){const xx=(k-1)*17+R(seed+j*k+12)*8;line(g,'M'+xx+' '+yy+'q2 -6 7 -8',lit+'7f',.7)}}
 for(let i=0;i<23;i++){let xx=(R(seed+i*5)-.5)*88,yy=-5-R(seed+i*7)*78;oval(g,xx,yy,1.1,1.1,lit+'ae')}
 g.restore();line(g,d,ink+'c0',1.25);
}
function tubeCoral(g,c,lit,ink,seed){
 for(let j=0;j<5;j++){const cx=(j-2)*12+(R(seed+j)-.5)*5,h=27+R(seed+10+j)*45,rx=5.3+R(seed+j*4)*3.6,lean=(R(seed+j*9)-.5)*12;
  const sh='M'+(cx-rx*.72)+' 1Q'+(cx-rx)+' '+(-h*.48)+' '+(cx+lean-rx)+' '+(-h)+'Q'+(cx+lean)+' '+(-h-6)+' '+(cx+lean+rx)+' '+(-h)+'Q'+(cx+rx*.88)+' '+(-h*.45)+' '+(cx+rx*.72)+' 1Z';
  fill(g,sh,grad(g,cx-rx,0,cx+rx,-h,[ink,c,lit]));oval(g,cx+lean,-h,rx,rx*.42,lit);oval(g,cx+lean,-h-.5,rx*.68,rx*.25,ink);
  for(let k=0;k<3;k++){const dx=(k-1)*rx*.48;line(g,'M'+(cx+dx)+' -4Q'+(cx+dx+lean*.5)+' '+(-h*.52)+' '+(cx+lean+dx)+' '+(-h+5),lit+'8a',.9)}
  for(let k=0;k<6;k++)oval(g,cx+(R(seed+j*17+k)-.5)*rx, -5-R(seed+k*13+j)*h*.78,.8,1.2,ink+'8b')
 }
}
function cupCoral(g,c,lit,ink,seed){
 for(let j=0;j<4;j++){const cx=(j-1.5)*18,h=18+R(seed+j*9)*27,rx=11+R(seed+j*11)*6;
  fill(g,'M'+(cx-4)+' 3Q'+(cx-9)+' '+(-h*.6)+' '+(cx-rx)+' '+(-h)+'Q'+cx+' '+(-h-6)+' '+(cx+rx)+' '+(-h)+'Q'+(cx+8)+' '+(-h*.55)+' '+(cx+4)+' 3Z',grad(g,cx-rx,-h,cx+rx,0,[lit,c,ink]));
  oval(g,cx,-h,rx,rx*.44,lit);oval(g,cx,-h,rx*.79,rx*.26,ink);
  for(let k=0;k<8;k++){let a=k*TAU/8;oval(g,cx+Math.cos(a)*rx*.88,-h+Math.sin(a)*rx*.35,1.8,1.7,lit)}
  line(g,'M'+(cx-rx*.65)+' '+(-h+2)+'Q'+(cx-4)+' '+(-h*.45)+' '+(cx-2)+' 0',lit+'9e',1.1)
 }
}
function paintCoral(g,x,y,s,p,seed){
 g.save();g.translate(x,y);g.scale(s,s);
 const colors=['#f8b39e','#d79cba','#eac08a','#89c8b7','#bdadd7'],c=mix(colors[Math.floor(R(seed)*colors.length)],p[5],.15),lit=mix(c,'#fff1cc',.48),ink=mix(c,p[4],.50),type=((seed%4)+4)%4;
 oval(g,0,4,21,4,p[4]+'42');fill(g,'M-24 4Q-19 -3 -11 -3Q-4 -9 5 -5Q19 -4 26 3L15 8H-17Z',grad(g,-18,-4,24,8,[mix(p[7],p[3],.56),p[3],p[4]]));
 if(type===0){reefBranch(g,0,3,-.07,28,8.5,2,c,lit,ink,seed);reefBranch(g,-7,2,-.66,22,5.5,1,c,lit,ink,seed+91)}
 else if(type===1)fanCoral(g,c,lit,ink,seed);
 else if(type===2)tubeCoral(g,c,lit,ink,seed);
 else cupCoral(g,c,lit,ink,seed);
 for(let j=0;j<5;j++){let xx=(R(seed+41+j)-.5)*49,yy=4+R(seed+j*11)*3;oval(g,xx,yy,1.3+R(seed+j)*1.4,.8,p[7]+'ad')}
 g.restore();
}
function leafCluster(g,x,y,w,h,p,seed){
 g.save();g.translate(x,y);const n=4+Math.floor(R(seed+1)*4),base=mix(p[6],p[4],.22),edge=mix(p[7],p[6],.50);
 for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.35+(R(seed+i*3)-.5)*.13,len=h*(.63+R(seed+i*17)*.47),ww=w*(.28+R(seed+i*7)*.18);botanicalLeaf(g,(i%2?1:-1)*R(seed+i)*2,0,len,ww,a,mix(base,p[6],i/n),edge,seed+i)}
 for(let i=0;i<3;i++)botanicalLeaf(g,(i-1)*2,2,h*(.38+R(seed+i+11)*.18),w*.31,(i-1)*.62,p[6],p[7],seed+i+710);
 g.restore()
}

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
function mangroveCrown(g,x,y,w,h,p,seed,stage,tilt=0){
 g.save();g.translate(x,y);g.rotate(tilt);
 const green=mix(p[6],'#246b68',.23),shade=mix(p[4],green,.55),light=mix(p[7],green,.44),gold=mix(light,'#fff0bc',.35);
 // Soft asymmetric lobes connected into a single crown, with a separate
 // ridge of leaf silhouettes instead of repeated flat circles.
 const n=13,points=[];for(let i=0;i<n;i++){let a=i*TAU/n,rr=.83+R(seed+i*5)*.24;points.push([Math.cos(a)*w*.58*rr,Math.sin(a)*h*.57*rr])}
 const d='M'+points[0].join(' ')+points.map((a,i)=>{const b=points[(i+1)%n],q=[(a[0]+b[0])*.53,(a[1]+b[1])*.60];return 'Q'+a.join(' ')+' '+q.join(' ')}).join('')+'Z';
 fill(g,d,grad(g,-w*.35,-h*.6,w*.4,h*.5,[light,green,shade]));
 g.save();g.clip(P(d));fill(g,'M'+(-w*.65)+' '+(-h*.38)+'Q'+(-w*.05)+' '+(-h*.72)+' '+(w*.53)+' '+(-h*.16)+'Q'+(w*.2)+' '+(h*.15)+' '+(-w*.46)+' '+(h*.18)+'Z',light+'84');g.restore();
 for(let j=0;j<12;j++){
  const a=R(seed+j*11)*TAU,r=.25+R(seed+j*13)*.67,xx=Math.cos(a)*w*.52*r,yy=Math.sin(a)*h*.46*r;
  const len=9+R(seed+j*7)*10,ang=a+Math.PI/2+(R(seed+j)-.5)*.8;
  botanicalLeaf(g,xx,yy,len,3.3+R(seed+j*31)*2.5,ang,mix(green,light,.21+R(seed+j*4)*.46),j%5===0?gold:light,seed+j);
 }
 // Tiny terminal buds peek through the canopy as the island wakes.
 const flowers=stage>8?5:stage>3?3:1;
 for(let j=0;j<flowers;j++){const xx=(R(seed+j*11+90)-.5)*w*.76,yy=(R(seed+j*8+72)-.5)*h*.65,ss=.18+R(seed+j*44)*.11;
  drawFlower(g,xx,yy,ss,j%3===0?mix(p[8],'#ffde9e',.28):p[8],R(seed+j*8)*TAU)}
 g.restore();
}
function paintMangrove(g,x,y,s,p,seed,stage=0){
 g.save();g.translate(x,y);g.scale(s,s);g.rotate((R(seed+39)-.5)*.16);
 if(seed%2)g.scale(-1,1);
 const bark=mix(p[4],'#77695f',.50),shadow=mix(p[4],bark,.47),rim=mix(p[7],'#b59b73',.43),grain=mix(rim,bark,.38);
 // Jagged root buttresses merge into a winding trunk rising to independently
 // supported, wind-bent crowns. The base touches the real ledge.
 const trunk='M-79 12Q-36 0 -31 -38C-46 -57 -63 -67 -76 -84L-72 -95Q-46 -66 -28 -64Q-20 -85 -22 -109C-40 -124 -51 -143 -62 -157L-55 -164Q-29 -143 -13 -128C-10 -154 -24 -177 -18 -192L-6 -196Q2 -171 8 -148Q29 -172 43 -181L50 -173Q29 -154 18 -125C12 -104 17 -86 28 -72Q51 -83 66 -105L73 -99Q60 -71 41 -55Q27 -36 40 -15Q54 4 80 9L68 15Q42 13 22 1L15 5L8 22L-1 20Q-9 7 -14 2Q-33 16 -65 19Z';
 fill(g,trunk,grad(g,-58,-55,56,8,[rim,bark,shadow]));g.save();g.clip(P(trunk));
 fill(g,'M-68 13Q-26 -8 -19 -43Q-35 -84 -22 -116Q-5 -140 -15 -193L-6 -195Q-1 -173 1 -140Q-12 -101 -8 -68Q-2 -11 -30 20Z',grain+'98');
 fill(g,'M27 5Q14 -29 24 -56Q38 -75 66 -105L74 -98Q51 -60 35 -48Q28 -17 61 16Z',shadow+'95');
 for(const [d,c,w] of [
 ['M-65 13Q-28 -1 -24 -36Q-32 -64 -34 -72Q-9 -84 -12 -122Q-18 -154 -17 -187',grain,2.8],
 ['M-44 12Q-15 -12 -14 -35Q-17 -60 -13 -80Q-4 -99 -5 -129Q3 -162 -6 -188',rim,1.5],
 ['M0 19Q-2 -6 5 -27Q15 -49 11 -70Q4 -102 16 -125Q31 -160 43 -172',shadow,3.4],
 ['M25 2Q13 -26 29 -47Q35 -58 42 -65Q58 -80 65 -97',rim,1.9],
 ['M-28 -66Q-55 -75 -71 -91',rim,2],
 ['M-15 -129Q-45 -144 -54 -159',grain,2.3]])line(g,d,c+'b5',w);
 for(let j=0;j<6;j++){let xx=-16+R(seed+j*17)*30,yy=-23-j*20;line(g,'M'+xx+' '+yy+'q-6 -10 -1 -17q6 6 1 17',shadow+'76',1.1)}
 g.restore();
 for(const [cx,cy,ww,hh,k] of [[-68,-92,68,44,0],[-56,-156,67,46,1],[-13,-184,83,49,2],[42,-174,76,46,3],[70,-101,71,43,4]]){
  // Crowns taper toward branch tips, with a few leaf shoots/aerial roots.
  const xx=cx+(R(seed+k*29)-.5)*12,yy=cy+(R(seed+k*17)-.5)*9;
  mangroveCrown(g,xx,yy,ww*(.86+R(seed+k)*.22),hh,p,seed+k*67,stage,(R(seed+k*33)-.5)*.24);
  if(k%2===0){let hx=xx+ww*.18,hy=yy+hh*.37,rootLen=18+R(seed+k*11)*20;line(g,'M'+hx+' '+hy+'q-7 '+(rootLen*.6)+' -2 '+rootLen,grain+'aa',1.5);botanicalLeaf(g,hx-2,hy+rootLen,11,2.8,2.7,p[6],p[7],seed+k)}
 }
 // Older surface boughs have a few small trailing leaves and exposed roots.
 for(let j=0;j<3;j++){const xx=-35+j*31,dir=j%2?1:-1;frond(g,xx,5,18+R(seed+j*5)*13,dir,p,seed+j*71)}
 g.restore()
}

// Cache individual botanical silhouettes as well as the existing terrain
// chunks. A plant is redrawn only when its growth band changes, so moving
// across a tile seam or gaining another letter doesn't rebuild its leaves.
const TREE_SPRITES=new Map(),REEF_SPRITES=new Map();
const growthBand=stage=>stage<4?0:stage<9?7:13;
function botanicalSprite(cache,key,box,limit,render){
 let c=cache.get(key);if(c){cache.delete(key);cache.set(key,c);return c}
 const scale=1.35;
 c=document.createElement('canvas');c.width=Math.ceil(box.w*scale);c.height=Math.ceil(box.h*scale);
 const g=c.getContext('2d');if(!g)return null;g.setTransform(scale,0,0,scale,-box.x*scale,-box.y*scale);render(g);
 cache.set(key,c);while(cache.size>limit){const [k,img]=cache.entries().next().value;cache.delete(k);img.width=img.height=1}return c
}
const treeBox={x:-145,y:-245,w:290,h:285},reefBox={x:-54,y:-104,w:108,h:120};
function mangrove(g,x,y,s,p,seed,stage=0){
 const q=growthBand(stage),key=seed+':'+q+':'+p[6];
 const c=botanicalSprite(TREE_SPRITES,key,treeBox,12,ctx=>paintMangrove(ctx,0,0,1,p,seed,q));
 if(c)g.drawImage(c,x+treeBox.x*s,y+treeBox.y*s,treeBox.w*s,treeBox.h*s);else paintMangrove(g,x,y,s,p,seed,q)
}
function coral(g,x,y,s,p,seed){
 const key=seed+':'+p[5]+':'+p[8],c=botanicalSprite(REEF_SPRITES,key,reefBox,36,ctx=>paintCoral(ctx,0,0,1,p,seed));
 if(c)g.drawImage(c,x+reefBox.x*s,y+reefBox.y*s,reefBox.w*s,reefBox.h*s);else paintCoral(g,x,y,s,p,seed)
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
 for(let i=0;i<14;i++){
  const yy=top+40+i*(bot-top-62)/14+(R(seed+i*71)-.5)*14,xx=x-w*.63+R(seed+i*9)*w*.25,span=w*(.36+R(seed+i*13)*.58);
  line(g,'M'+xx+' '+yy+'q'+(span*.23)+' '+(-8-R(seed+i)*6)+' '+(span*.53)+' '+(2+R(seed+i*7)*3)+'t'+(span*.47)+' '+(R(seed+i*5)*8-4),p[4]+'50',1.25);
  if(i%3===0)line(g,'M'+(xx+span*.04)+' '+(yy-2)+'q'+(span*.25)+' -8 '+(span*.54)+' 1',p[7]+'3c',1.1);
 }
 // Localized moss fans follow the wet cracks and stone crests.
 for(let i=0;i<10;i++){
  const xx=x+(R(seed+i*23)-.5)*w*.81,yy=top+45+R(seed+i*29)*(bot-top-80),rr=5+R(seed+i*11)*13;
  for(let j=0;j<3;j++)oval(g,xx+(j-1)*rr*.56,yy+R(seed+i+j)*7,rr*(.6+R(seed+j*9)*.3),rr*.40,mix(p[6],p[3],.48)+'45',-.25+R(seed+j)*.5)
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
 for(const [id,x,z] of groveSites){const s=platforms[id],y=height(s,x);if(intersects([x-112,y-218,x+125,y+38],l,t,r,b))mangrove(g,x,y+8,z,tones(s.root,growthBand(stage)),id*17+41,stage)}
 for(const [id,x,z] of ruinSites){const s=platforms[id],y=height(s,x);if(intersects([x-70,y-140,x+70,y+20],l,t,r,b))stairsRuin(g,x,y+1,z,tones(s.root,stage),id,stage)}
 // Waterfall sources and shelf pools are drawn together by the continuous animated water pass.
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
 if(b>WATER){g.save();g.beginPath();g.rect(l-120,WATER,r-l+240,Math.max(0,b-WATER+120));g.clip();
  // Reef patches nestle at irregular depths on a softly scalloped seabed.
  // Their roots/rocks extend below the camera edge and their tips remain underwater.
  for(let i=Math.floor(l/116)-2;i<Math.ceil(r/116)+2;i++){
   const center=i*116+33+R(i+913)*49,base=1085+R(i+23)*30;
   if(center<l-115||center>r+115)continue;
   const patch=tones(Math.max(0,Math.min(themes.length-1,Math.floor(center/1050))),stage);
   oval(g,center,base-3,44+R(i+72)*18,7+R(i+90)*4,patch[4]+'30');
   for(let j=0;j<3;j++){let xx=center+(j-1)*22+R(i*11+j)*10,yy=base+R(i*13+j)*11;oval(g,xx,yy,10+R(i+j*81)*9,4+R(i*3+j)*5,mix(patch[4],patch[3],.42+j*.1)+'ba')}
   const count=stage>8?3:stage>2?2:1;
   for(let j=0;j<count;j++){
    const xx=center+(j-(count-1)/2)*29+(R(i*19+j*4)-.5)*16,yy=base+R(i*11+j*23)*14;
    coral(g,xx,yy,(.55+R(i*7+j*13)*.27)*(.88+stage*.009),tones(Math.max(0,Math.min(themes.length-1,Math.floor(center/1050))),growthBand(stage)),i*71+j*23+62);
   }
   for(let j=0;j<2;j++){let xx=center+(j?41:-36),yy=base+3,hh=15+R(i*7+j*12)*20;frond(g,xx,yy,hh,j?1:-1,patch,i*37+j)}
  }
  // Underwater color integrates the reef in the lagoon, with brighter tops
  // and cooler muted bases rather than pasted-on shapes.
  g.fillStyle=grad(g,0,WATER,0,1150,[p[5]+'0c',p[4]+'28',p[4]+'55']);g.fillRect(l,WATER,r-l,Math.max(0,b-WATER));g.restore()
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
// Derive both waterfall stages from the actual traversable surfaces. The
// middle pool spills over the shelf lip: there is no detached lower strip.
function islesFalls(platforms,height){
 return [[2589,11,9,1,20,25],[4652,18,16,4,24,30]].map(([x,upper,middle,palette,w1,w2])=>{
  const top=height(platforms[upper],x),impact=height(platforms[middle],x),edge=platforms[middle].b,lip=height(platforms[middle],edge);
  return {x,upper,middle,palette,w1,w2,top,impact,edge,lip,lowerX:edge+3};
 });
}
function waterfallStream(g,x,top,bottom,w,t,p){
 if(bottom<=top)return;
 const phase=t*.001,mid=(top+bottom)*.5,sway=Math.sin(phase*2+x*.11)*1.6;
 const d='M'+(x-w*.51)+' '+(top-2)+'Q'+(x-w*.37+sway)+' '+mid+' '+(x-w*.55)+' '+bottom+'Q'+x+' '+(bottom+4)+' '+(x+w*.61)+' '+bottom+'Q'+(x+w*.34+sway)+' '+mid+' '+(x+w*.50)+' '+(top-2)+'Z';
 fill(g,d,grad(g,x-w,top,x+w,bottom,[p[9]+'c0',p[5]+'b7','#ddfff1bd']));
 g.save();g.clip(P(d));
 // Slender translucent strands descend at slightly different velocities.
 for(let i=0;i<9;i++){
  const xx=x-w*.43+i*w*.102,dx=Math.sin(phase*2+i*.9)*1.5;
  line(g,'M'+xx+' '+(top-3)+'Q'+(xx+dx)+' '+mid+' '+(xx+dx*.45)+' '+(bottom+3),i%3===0?'#f2fff0db':i%3===1?p[1]+'b1':p[9]+'a6',i%3===0?1.15:1.65);
 }
 for(let j=0;j<8;j++){
  const u=(phase*(.50+j%3*.18)+j*.143)%1,yy=top+u*(bottom-top),xx=x-w*.37+w*.74*R(j*17+x),len=9+u*18;
  line(g,'M'+xx+' '+yy+'q'+(Math.sin(phase+j)*1.2)+' '+(len*.5)+' 0 '+len,'#f2fff0a6',.75+j%3*.35)
 }
 g.restore();
}
function waterfallFoam(g,x,y,w,t,p,sea=false){
 const q=t*.001;g.save();
 // Impact foam remains attached to the wet shelf or to the sea surface.
 oval(g,x,y-1,w*.64,sea?5:3.8,p[5]+'bb');
 for(let j=0;j<3;j++){
  const u=(q*.74+j*.333)%1,rr=w*(.20+u*.58),yy=y-(sea?0:.5);
  g.globalAlpha=(1-u)*.72;g.strokeStyle='#eafff5';g.lineWidth=1.1;
  g.beginPath();g.ellipse(x,yy,rr,rr*(sea?.22:.15),0,0,TAU);g.stroke()
 }
 g.globalAlpha=1;
 for(let j=0;j<12;j++){
  const u=(q*(1.05+(j%3)*.11)+j*.087)%1,side=j%2?1:-1,xx=x+side*(3+u*w*.62)*(0.45+R(j+x)*.55),yy=y-3-Math.sin(u*Math.PI)*(6+R(j*3+x)*13);
  g.globalAlpha=(1-u)*.78;oval(g,xx,yy,.9+R(j+x)*1.35,1.0+R(j*5)*.85,'#effff7');
 }
 g.restore()
}
function drawIslesFall(g,f,t,p){
 // Lower cascade begins at the wet ledge's *actual* outer lip, not below
 // its rock underside. Its center is just outside the collision terrain.
 waterfallStream(g,f.lowerX,f.lip-2,WATER+2,f.w2,t,p);
 // Upper cascade begins at the source pool and ends at the landing surface.
 waterfallStream(g,f.x,f.top+1,f.impact-1,f.w1,t,p);
 oval(g,f.x,f.top,15,3.7,p[5]+'cf');line(g,'M'+(f.x-13)+' '+f.top+'Q'+f.x+' '+(f.top-5)+' '+(f.x+13)+' '+f.top,'#ebfff1dd',1.55);
 const y=f.impact,z=f.lip,x=f.x,e=f.lowerX,mid=(x+e)*.5;
 // A shallow runnel connects the plunge point to the lip even on slopes.
 const runnel='M'+(x-f.w1*.65)+' '+(y-1)+'Q'+x+' '+(y-7)+' '+(x+f.w1*.45)+' '+(y-4)+'Q'+mid+' '+(z-4)+' '+(e+f.w2*.53)+' '+(z-2)+'L'+(e+f.w2*.56)+' '+(z+5)+'Q'+mid+' '+(z+5)+' '+(x+f.w1*.25)+' '+(y+5)+'Q'+x+' '+(y+6)+' '+(x-f.w1*.65)+' '+(y+1)+'Z';
 fill(g,runnel,grad(g,x,y-5,e,z+5,['#e3fff1c7',p[5]+'c6',p[9]+'b5']));
 line(g,'M'+(x-12)+' '+(y-1)+'Q'+mid+' '+(y-4)+' '+(e+f.w2*.41)+' '+(z+1),'#eafff0be',1.5);
 waterfallFoam(g,x,y,f.w1*1.25,t,p);
 waterfallFoam(g,e,z,f.w2*.75,t+173,p);
 waterfallFoam(g,e,WATER,f.w2*1.54,t,p,true)
}
function islesWaterContact(falls,x,y,on){
 let intensity=0;
 for(const f of falls){
  const bodyTop=y-49,foot=y;
  const upper=foot>=f.top&&bodyTop<=f.impact,lower=foot>=f.lip&&bodyTop<=WATER+2;
  if(upper)intensity=Math.max(intensity,clamp(1-Math.abs(x-f.x)/(f.w1*.55+24),0,1));
  if(lower)intensity=Math.max(intensity,clamp(1-Math.abs(x-f.lowerX)/(f.w2*.55+24),0,1));
  if(on===f.middle&&x>=f.x-f.w1*.88-8&&x<=f.edge&&Math.abs(y-f.impact)<19)intensity=Math.max(intensity,.70);
 }return intensity
}
// Draw on a little foreground canvas anchored to Bunny Fox's feet. No
// full-screen overlay or physics change, and no particles persist offscreen.
function paintWaterOnFox(g,t,wet,face,reduced=false){
 const power=clamp(wet,0,1),phase=t*.001;
 g.save();g.globalAlpha=power*.6;
 oval(g,-2,-2,17+power*7,3.4,'#b6ffec77');
 g.globalAlpha=power*.84;
 const n=reduced?7:18;
 for(let i=0;i<n;i++){
  const u=reduced?(i+.5)/n:(phase*(1.5+R(i+92)*.7)+i*.173)%1,side=i%2?1:-1;
  const hitY=-45+R(i*19+13)*35,xx=side*(8+u*(15+R(i*7)*15)),yy=hitY+u*13-Math.sin(u*Math.PI)*(5+R(i*11)*9);
  g.globalAlpha=(1-u)*(.45+power*.5);
  line(g,'M'+xx+' '+yy+'l'+(side*(1.3+u*1.8))+' '+(2.5+u*3),'#eafff7',.9+R(i*7)*.65);
  oval(g,xx,yy,.8+R(i+4)*1.15,1.0+R(i+21)*.8,'#d1fff1');
 }
 // Small glints/drops at the feet and over both ears make the contact legible.
 g.globalAlpha=power*.86;
 for(let i=0;i<5;i++){let u=reduced?.38:((phase*1.45+i*.21)%1),side=i%2?1:-1;
  let xx=side*(6+u*19),yy=-3-Math.sin(Math.PI*u)*(7+(i%3)*4);oval(g,xx,yy,1.2,1.5,'#f2fff5')}
 g.restore();
}

export function createIslesLife(platforms,height){
 let fired=new Map(),hits=[],clock=0;
 const falls=islesFalls(platforms,height);
 return {
  waterContact:(x,y,on)=>islesWaterContact(falls,x,y,on),
  drawActorWaterSplash:paintWaterOnFox,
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
    for(let i=0;i<5;i++){let x=a+((R(i*17+a)*(b-a)+phase*25)%(b-a)),y=690+R(i+3)*85+Math.sin(phase*.9+i)*11;if(!visible(x,y,30))continue;paintGlider(g,x,y,tt,i,p[7],1,.58)}
   }
   for(const f of falls)if(cx<f.lowerX+70&&cx+w>f.x-65&&cy+h>f.top-15&&cy<WATER+35)drawIslesFall(g,f,tt,tones(f.palette,stage));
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
    halo(g,x,yy-8,30,c,stage>5?.23:.10);paintFlutter(g,x,yy,tt,i,c,fly/31);hits.push({i,x,y:yy})
    if(age>=0&&age<900)for(let j=0;j<9;j++){let a=j*2.399,rad=age*.05;oval(g,x+Math.cos(a)*rad,yy+Math.sin(a)*rad,1.8*(1-age/940),2,c+'c0')}
   }
   for(let i=0;i<6;i++){
    const x=(phase*(12+i*4)+i*419)%(WIDTH+80)-40,y=WATER+24+(i*19)%75+Math.sin(phase*1.8+i)*7;
    if(visible(x,y,40))paintFish(g,x,y,tt,i,mix(p[4],p[1],.38),Math.sin(phase*2+i)*.12,.50+R(i)*.38)
   }
   if(stage>=12){const x=3250+450*Math.sin(phase*.36),y=WATER+4+Math.sin(phase*.52)*31;if(visible(x,y,170))paintSerpent(g,x,y,WATER,p,phase,Math.cos(phase*.36)>0?1:-1)}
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
