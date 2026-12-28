// Shared perspective for the Phonics Genius map markers. These are miniature
// places, not circular icons. Each is a small cutaway terrain model.
const palettes={
 forest:['#234b58','#79b6a0','#b6d9aa','#f7b5ba'],river:['#a46467','#d6ac7a','#ffe0ad','#74d4cb'],
 'short-a':['#477b6a','#93c797','#e3efad','#ffb0a0'],'short-e':['#6b527b','#b18bc1','#f4d6ed','#f6b77c'],
 'short-i':['#315d7e','#86bccc','#e8f8f8','#9bdbf7'],'short-o':['#773e4e','#cb826d','#f9c99b','#fbc17b'],
 'short-u':['#4b4b81','#9193c6','#e2dafb','#e1c3fb'],frozen:['#426f90','#8ec2dc','#effaff','#b6d9f8'],
 'long-a':['#51447d','#9a86ca','#e5bcfb','#bb82f3'],'long-i':['#315c61','#64bc9d','#c1fbe0','#79edc1'],
 'long-o':['#653d4c','#ac665f','#ffbf99','#ff8f77'],'long-u':['#344b88','#639ac9','#a6d7ff','#83caff'],
 bridge:['#aa7659','#dcb77e','#f8e2b1','#a3db9b'],tombs:['#594781','#a47bc1','#ffd4e5','#ffaebf'],
 'echo-long':['#806661','#bf997d','#ffe2ad','#cabae8'],whisper:['#3b5e6d','#7da899','#bfe3c8','#e7baf1'],
 windcliff:['#416b85','#79b8cc','#dcf8ea','#b4ece7'],alien:['#74496d','#b87998','#ffd6b0','#e7b3ed'],
 'echo-review':['#645875','#aa99bf','#f7dab2','#f5c77b'],wall:['#6a6a72','#bea27f','#ffe4b3','#f8ca75']
};

const p=(x,y,z=0)=>[105+(x-y)*.89,43+(x+y)*.405-z];
const path=(d,fill,extra='')=>'<path d="'+d+'" fill="'+fill+'" '+extra+'/>';
const poly=(pts,fill,extra='')=>path('M'+pts.map(v=>v.map(n=>Math.round(n*10)/10).join(' ')).join('L')+'Z',fill,extra);
const face=(pts,c,extra='')=>poly(pts.map(v=>p(...v)),c,extra);
const ln=(pts,c,w=1,extra='')=>path('M'+pts.map(v=>p(...v).map(n=>Math.round(n*10)/10).join(' ')).join('L'),'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra);
const ellipse=(x,y,rx,ry,c,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+a+'"/>';
const circle=(x,y,r,c,a=1)=>ellipse(x,y,r,r,c,a);
const shade=(c,n)=>{const v=c.replace('#','');return '#'+[0,2,4].map(i=>Math.min(255,Math.max(0,parseInt(v.slice(i,i+2),16)+n)).toString(16).padStart(2,'0')).join('')};
function slab(x,y,w,d,z,h,c,edge){
 const a=[x,y,z],b=[x+w,y,z],f=[x+w,y+d,z],e=[x,y+d,z];
 return face([b,f,[f[0],f[1],z-h],[b[0],b[1],z-h]],shade(edge,-17))+face([f,e,[e[0],e[1],z-h],[f[0],f[1],z-h]],edge)+face([a,b,f,e],c);
}
function rock(x,y,w,d,h,c,edge,snow=false){
 const peak=[x+w*.42,y+d*.36,h],shoulder=[x+w*.75,y+d*.53,h*.55],a=[x,y,0],b=[x+w,y,0],f=[x+w,y+d,0],e=[x,y+d,0];
 return face([a,peak,e],shade(c,15))+face([a,b,peak],shade(c,2))+face([b,shoulder,peak],edge)+face([b,f,shoulder],shade(edge,-9))+face([peak,shoulder,f,e],c)+(snow?face([peak,[x+w*.26,y+d*.52,h*.66],[x+w*.37,y+d*.6,h*.61],[x+w*.53,y+d*.58,h*.66],shoulder], '#e8f5f0'):'');
}
function gem(x,y,h,w,c,d){
 const v0=[x-w,y,0],v1=[x,y-w,0],v2=[x+w,y,0],v3=[x,y+w,0],t0=[x-w*.8,y,h*.64],t1=[x,y-w*.8,h*.64],t2=[x+w*.8,y,h*.64],t3=[x,y+w*.8,h*.64],tip=[x,y,h];
 return face([v0,t0,t3,v3],shade(c,17))+face([v3,t3,t2,v2],d)+face([v1,t1,t0,v0],c)+face([t0,t1,tip],shade(c,25))+face([t1,t2,tip],c)+face([t2,t3,tip],shade(d,13))+face([t3,t0,tip],shade(c,35))+ln([tip,t3,v3], '#efffff',.8,'opacity=".6"')
}
function tree(x,y,h,c,d,pine=false){
 let [bx,by]=p(x,y),[tx,ty]=p(x,y,h*.57),r=h*.35;
 let s=ellipse(bx+4,by+1,r*.65,r*.22,'#193e42',.26)+face([[x-2,y-2,0],[x+2,y-2,0],[x+2,y+2,0],[x,y+1,h*.66]],'#987c67')+face([[x+2,y-2,0],[x+2,y+2,0],[x,y+1,h*.66]],'#634c57');
 if(pine){for(let i=0;i<3;i++){let yy=ty+h*.28-i*h*.22,rr=r*(1-i*.2);s+=poly([[tx-rr,yy],[tx,yy-h*.49],[tx+rr,yy],[tx,yy+rr*.34]],c)+poly([[tx,yy-h*.49],[tx+rr,yy],[tx,yy+rr*.34]],d)}return s;}
 s+=path('M'+(tx-r)+' '+(ty+6)+'C'+(tx-r*1.4)+' '+(ty-r*.3)+' '+(tx-r*.84)+' '+(ty-r*1.15)+' '+(tx-r*.35)+' '+(ty-r*.95)+'Q'+tx+' '+(ty-r*1.8)+' '+(tx+r*.5)+' '+(ty-r)+'Q'+(tx+r*1.5)+' '+(ty-r*.48)+' '+(tx+r)+' '+(ty+7)+'Q'+tx+' '+(ty+r*.54)+' '+(tx-r)+' '+(ty+6)+'Z',c);
 s+=path('M'+(tx-r*.75)+' '+(ty+4)+'Q'+tx+' '+(ty+r*.32)+' '+(tx+r)+' '+(ty-1)+'Q'+(tx+r*.5)+' '+(ty+r*.7)+' '+(tx-r*.75)+' '+(ty+4)+'Z',d,'opacity=".55"');
 s+=ellipse(tx-r*.29,ty-r*.65,r*.43,r*.21,'#fff0d7',.18);
 return s
}
function mushroom(x,y,h,c,d){
 const [bx,by]=p(x,y),[tx,ty]=p(x,y,h*.67),r=h*.57;
 return ellipse(bx+3,by+2,r*.68,r*.22,'#203341',.3)+path('M'+(bx-3)+' '+by+'L'+(tx-4)+' '+ty+'H'+(tx+5)+'L'+(bx+3)+' '+by+'Z','#e7cbba')+ellipse(tx,ty,r,r*.29,d)+path('M'+(tx-r)+' '+ty+'Q'+(tx-r*.8)+' '+(ty-h*.47)+' '+tx+' '+(ty-h*.44)+'T'+(tx+r)+' '+ty+'Q'+tx+' '+(ty+r*.2)+' '+(tx-r)+' '+ty+'Z',c)+ellipse(tx-r*.31,ty-h*.2,r*.15,r*.1,'#fff7d7',.8)+ellipse(tx+r*.3,ty-h*.15,r*.09,r*.07,'#fff7d7',.7)
}
function arch(x,y,w,h,c,d,depth=8){
 // Face parallel to the x axis, with true depth behind each pier.
 const A=p(x,y),B=p(x+w,y),R=p(x+w,y-depth),T=p(x+w,y,h),TR=p(x+w,y-depth,h),TL=p(x,y,h),TBL=p(x,y-depth,h);
 return face([[x+w,y,0],[x+w,y-depth,0],[x+w,y-depth,h*.74],[x+w,y,h*.74]],d)+face([[x,y,0],[x,y-depth,0],[x,y-depth,h*.74],[x,y,h*.74]],shade(d,8))+
 face([[x,y,h*.73],[x+w*.15,y,h],[x+w*.85,y,h],[x+w,y,h*.73],[x+w,y-depth,h*.73],[x+w*.85,y-depth,h],[x+w*.15,y-depth,h]],shade(c,10))+
 face([[x,y,0],[x,y,h*.73],[x+w*.15,y,h],[x+w*.85,y,h],[x+w,y,h*.73],[x+w,y,0],[x+w*.76,y,0],[x+w*.76,y,h*.62],[x+w*.64,y,h*.77],[x+w*.36,y,h*.77],[x+w*.24,y,h*.62],[x+w*.24,y,0]],c)+
 ln([[x+w*.24,y,h*.62],[x+w*.36,y,h*.77],[x+w*.64,y,h*.77],[x+w*.76,y,h*.62]],shade(c,27),1.2)+
 ln([[x,y,h*.34],[x+w*.24,y,h*.34]],d)+ln([[x+w*.76,y,h*.34],[x+w,y,h*.34]],d)
}
function falls(x,y,z,w,c){
 let a=p(x,y,z),b=p(x+w,y,z),f=p(x+w,y,0),e=p(x,y,0);
 return poly([a,b,f,e],c)+ln([[x+w*.2,y,z],[x+w*.26,y,0]],'#e9ffff',1.4)+ln([[x+w*.75,y,z],[x+w*.7,y,0]],'#f6ffff',1.2,'opacity=".72"')+ellipse((e[0]+f[0])/2,(e[1]+f[1])/2,9,3,'#d9f5f1',.8)
}
const water=(x,y,w,d,c)=>face([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],c);
function ripples(x,y,w,c){return ln([[x,y],[x+w*.32,y-1.2],[x+w*.62,y+.4],[x+w,y]],c,1,'opacity=".72"')}
function terrain(id,d,m,l,a){
 const snow=['short-i','frozen','short-u'].includes(id),lava=['long-o','short-o'].includes(id),crystal=id.startsWith('long-')&&!lava;
 let grass=snow?'#b4dceb':lava?shade(m,-29):crystal?shade(m,-26):shade(m,-6);
 let edge=shade(d,7),s=slab(0,0,100,100,0,12,grass,edge);
 // Angled rock strata and a gently varied ground, not an outline or badge.
 s+=face([[0,0],[22,0],[52,100],[0,100]],shade(grass,12),'opacity=".35"')+face([[68,0],[100,0],[100,100],[81,100]],shade(grass,-12),'opacity=".32"');
 s+=ln([[0,100,-5],[33,100,-4],[55,100,-7],[100,100,-5]],shade(edge,-13),1.5)+ln([[100,0,-5],[100,43,-8],[100,100,-6]],shade(edge,-24),1.2);
 const items=[];const add=(x,y,str)=>items.push([x+y,str]);
 const R=(x,y,w,dd,h,c=m,e=d,snowed=snow)=>add(x+w*.5,y+dd*.5,rock(x,y,w,dd,h,c,e,snowed));
 const T=(x,y,h,c=l,e=d,pine=false)=>add(x,y,tree(x,y,h,c,e,pine));
 const G=(x,y,h,w,c=a,e=d)=>add(x,y,gem(x,y,h,w,c,e));
 const M=(x,y,h,c=l,e=d)=>add(x,y,mushroom(x,y,h,c,e));
 const A=(x,y,w,h,c=l,e=d)=>add(x+w*.5,y,arch(x,y,w,h,c,e));
 if(['forest','whisper','short-a'].includes(id)){
  s+=face([[12,38],[26,35],[48,55],[65,60],[88,80],[88,91],[70,89],[54,74],[34,62]],shade(l,-6));
  R(3,2,42,37,39,m,d,false);T(25,16,58,id==='forest'?'#75ad9f':l,d);T(72,17,48,m,d);T(48,42,67,id==='short-a'?'#e4a0a9':id==='whisper'?'#c1a8d9':l,d);T(18,69,43,m,d);T(78,58,49,id==='forest'?'#cf98b4':a,d);T(85,83,29,m,d);G(53,81,12,5,a,d);
 } else if(id==='river'||id==='bridge'){
  s+=face([[8,0],[30,0],[45,24],[52,46],[79,72],[87,100],[66,100],[60,78],[35,52],[25,29]],'#65b8ba');
  for(let j=0;j<4;j++)s+=ripples(35+j*10,40+j*14,12,'#d4f9ec');
  R(1,19,25,51,37,'#d4ac80','#9d6c63',false);R(67,5,28,60,42,'#c99a74','#9d6c63',false);
  if(id==='river'){add(42,28,slab(10,10,28,18,22,22,'#d7ae83','#9e7965')+falls(15,28,22,16,'#7ed5d0'));}
  else{for(let i=0;i<6;i++)add(24+i*9,56,slab(22+i*9,48,8,14,15-Math.sin(i/5*Math.PI)*5,6,'#e3c89e','#9f835f'));s+=ln([[20,49,12],[43,49,5],[67,49,12]],'#829c65',2.1)}
  T(18,85,27,'#9fba87','#87695c');T(85,74,31,'#a8bd81','#87695c');
 } else if(id==='short-e'||id==='alien'){
  R(9,6,49,24,30,m,d,false);M(26,26,45,a,d);M(69,31,56,l,d);M(43,67,64,id==='alien'?'#dcaa91':a,d);M(80,80,29,m,d);M(19,83,26,l,d);if(id==='alien'){G(56,15,25,7,a,d);G(87,48,36,9,l,d)}
 } else if(snow){
  s+=water(11,66,78,22,'#8acbdf')+ripples(19,76,30,'#eaf8fa')+ripples(54,82,27,'#eaf8fa');
  R(3,0,52,33,65,'#a5c9d6','#7194ad',true);R(48,9,48,39,47,'#9dc0d3','#5d7d9d',true);
  if(id==='frozen'){A(45,61,36,49,'#d3ebee','#7299b1');T(24,55,41,'#b2d7d9','#507f90',true);T(80,89,33,'#b2d7d9','#507f90',true)}
  else{G(24,77,39,9,l,d);G(79,67,37,10,a,d);G(47,90,19,5,a,d);if(id==='short-u'){const [x,y]=p(68,25,64);add(58,25,path('M'+x+' '+(y-12)+'a13 13 0 1 0 13 18Q'+(x-4)+' '+(y+5)+' '+x+' '+(y-12)+'Z','#fff3bb'))}}
 } else if(lava){
  s+=face([[43,0],[60,0],[52,38],[70,57],[62,76],[83,100],[59,100],[39,69],[48,55],[33,36]],'#f69766')+ln([[52,0],[42,37],[59,56],[51,70],[72,100]],'#ffe2a0',2.6);
  R(2,2,40,57,49,m,d,false);R(62,0,36,48,50,m,d,false);R(48,72,37,20,24,m,d,false);
  if(id==='long-o'){A(24,56,27,44,'#d9907e',d);G(13,88,23,7,'#fca482','#af5555')}else{R(19,55,20,22,24,m,d,false);G(84,38,18,6,'#ffbb73',d)}
 } else if(crystal){
  s+=water(12,43,78,42,shade(a,-23))+ripples(20,59,32,l)+ripples(55,77,27,l);
  R(1,0,48,36,53,shade(m,-20),d,false);R(59,2,39,39,46,shade(m,-13),d,false);
  G(16,25,60,12,a,d);G(28,45,37,8,l,d);G(81,39,62,11,l,d);G(89,61,34,7,a,d);G(23,82,35,8,a,d);G(71,89,26,6,l,d);
  if(id==='long-u')add(57,47,slab(50,22,25,25,26,26,m,d)+falls(54,47,26,16,'#a4daef'));
  else A(47,53,30,40,l,d);
 } else if(id==='windcliff'){
  R(3,3,47,42,61,l,d,false);R(49,31,48,41,44,m,d,false);R(2,60,28,37,24,m,d,false);
  add(55,48,slab(33,24,48,36,34,6,'#aad8ce','#527e91'));
  const [x,y]=p(77,40,66);add(77,40,poly([[x,y-19],[x+13,y-4],[x,y+17],[x-13,y-4]],'#edbc9d')+poly([[x,y-19],[x+13,y-4],[x,y+17]],'#bd8fa6')+path('M'+x+' '+(y+17)+'q-15 8 0 17t-5 14','none','stroke="#ebf8ec" stroke-width="1.5"'));
  G(26,86,21,8,a,d);
 } else if(id==='tombs'){
  R(7,2,51,32,42,m,d,false);A(33,56,42,53,l,d);T(18,48,35,'#d6a3c3',d);T(82,77,45,'#bda1d4',d);G(17,82,29,8,a,d);G(67,22,38,8,l,d);for(let i=0;i<7;i++){const [x,y]=p(12+i*11,77-(i*19)%61,20+i%3*9);add(i*11,90,circle(x,y,1.7,'#fffac5',.9))}
 } else {
  // Temples and the achievement monument have real stepped masonry.
  add(44,48,slab(18,18,65,64,7,7,shade(m,12),d)+slab(27,27,47,46,16,9,l,m));
  A(31,65,37,58,l,d);G(14,80,26,8,a,d);G(82,54,33,8,a,d);
  if(id==='wall'){const [x,y]=p(50,65,66);add(50,65,poly([[x,y-11],[x+3,y-2],[x+12,y-1],[x+5,y+5],[x+8,y+13],[x,y+9],[x-8,y+13],[x-5,y+5],[x-12,y-1],[x-3,y-2]],'#ffe9a5'))}
  else{add(37,45,slab(16,17,21,23,31,16,m,d));add(78,36,slab(65,23,19,25,40,31,l,m))}
 }
 items.sort((a,b)=>a[0]-b[0]);return s+items.map(i=>i[1]).join('')
}
export function miniatureRealm(p){
 const [d,m,l,a]=palettes[p.id]||palettes.forest;
 return '<svg viewBox="0 -7 210 158" aria-hidden="true">'+ellipse(106,135,91,10,'#06141f',.35)+terrain(p.id,d,m,l,a)+'</svg>';
}
