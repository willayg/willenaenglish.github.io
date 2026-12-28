// Two authored visual worlds sharing Frozen Portal's tested navigation graph.
// Nothing here changes jumping, selection, carry-back, save or progression.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
const {platforms,links,height,locations}=frozenWorld;
const W=2300, TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,t)=>a+(b-a)*t;
const paletteMix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const path=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(d))};
const el=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const glow=(g,x,y,r,c,p=.4)=>{const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(.13,c+'70');grad.addColorStop(1,c+'00');g.save();g.globalAlpha=p;g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const TOMB={id:'tombs',top:'#12152f',mid:'#363451',bottom:'#6c557a',topEnd:'#272143',midEnd:'#63577f',bottomEnd:'#ae7b86',far:['#282944','#393450','#53465e'],stone:'#63516f',dark:'#342a48',light:'#bb9ca9',rim:'#d6bdb5',gold:'#ffd98e',gems:['#ffd98e','#a6f1df','#eec1ef','#ffb4be'],growth:['The silent tombs','First flame','Lanterns awake','Golden threads','Runes shine','Hall of sparks','Fairy song','Rose lights','Living carvings','Moonflowers','Dancing lights','Star chambers','Golden vault','Tombs illuminated!']};
const ALIEN={id:'alien',top:'#221c39',mid:'#533753',bottom:'#a05a51',topEnd:'#36284d',midEnd:'#a95565',bottomEnd:'#ffad79',far:['#48314e','#6d4057','#97574e'],stone:'#925365',dark:'#4e2d48',light:'#db9a85',rim:'#f2b09c',gold:'#d4ffbc',gems:['#e4ffac','#75f1d5','#ffcd84','#eab7ff'],growth:['The silent sporelands','A pulse','Pods flicker','Tendrils wake','First spores','Amber glow','Living bridges','Strange blossoms','Spore dance','Lantern creatures','Coral rings','The sky blooms','The colony sings','Sporelands awake!']};
const shelf=(p)=>{let a=[];for(let i=0;i<=12;i++){const x=mix(p.a,p.b,i/12);a.push([x,height(p,x)])}return a};
const surfaces=platforms.map(shelf);
function head(g,x,y,w,h,c){path(g,'M'+(x-w)+' '+y+'L'+(x-w)+' '+(y-h*.64)+'Q'+x+' '+(y-h*1.36)+' '+(x+w)+' '+(y-h*.64)+'L'+(x+w)+' '+y+'Z',c)}
function far(g,p,l,t,r,b,layer,stage){
 const k=stage/13,alien=p.id==='alien';
 if(layer===0){const x=alien?1760:1110,y=alien?92:110;glow(g,x,y,210,alien?'#ffb286':'#dccfff',.28);el(g,x,y,alien?78:62,alien?78:62,alien?'#ffbc9e':'#d6c8e7');if(alien){g.save();g.translate(x,y);g.rotate(-.22);g.strokeStyle='#ffc6ae8a';g.lineWidth=6;g.beginPath();g.ellipse(0,0,146,21,0,0,TAU);g.stroke();g.restore()}else{el(g,x-25,y-16,53,53,'#383451')}
  for(let i=0;i<55;i++){const xx=rand(i*7+1)*3300-300,yy=rand(i*9+9)*600-100;if(xx<l||xx>r||yy<t||yy>b)continue;el(g,xx,yy,1+rand(i)*1.6,1+rand(i)*1.6,p.gems[i%4]+'90')}return}
 // Far scenery uses its own coherent repeating silhouettes; foreground geometry remains exact.
 for(let i=-1;i<9;i++){
  const x=i*390+rand(i*13+layer)*110, base=1120,h=390+rand(i*19+layer)*550,top=base-h,ww=100+rand(i*16+layer)*125;
  if(x+ww<l-80||x-ww>r+80)continue;
  if(alien){
   const c=p.far[layer],tip=x+Math.sin(i*7)*55;
   path(g,'M'+(x-ww)+' '+base+'Q'+(x-ww*.18)+' '+(top+160)+' '+(tip-18)+' '+(top-20)+'Q'+(tip+62)+' '+(top+65)+' '+(x+ww*.26)+' '+(top+160)+'Q'+(x+ww*.42)+' '+(base-90)+' '+(x+ww)+' '+base+'Z',c);
   // Three distinct distant species: tilted parasols, split-horn crowns and
   // oval bladder pods. Their stalks meet the caps instead of floating.
   const cap=p.far[Math.min(2,layer+1)],a=ww*.75;
   if(i%3===0){
    path(g,'M'+(tip-a)+' '+(top+58)+'Q'+(tip-a*.82)+' '+(top-52)+' '+(tip+8)+' '+(top-36)+'Q'+(tip+a*.93)+' '+(top-10)+' '+(tip+a)+' '+(top+47)+'Q'+tip+' '+(top+97)+' '+(tip-a)+' '+(top+58)+'Z',cap);
    line(g,'M'+(tip-a*.68)+' '+(top+53)+'Q'+tip+' '+(top+76)+' '+(tip+a*.66)+' '+(top+49),p.light+'22',4);
   }else if(i%3===1){
    path(g,'M'+(tip-35)+' '+(top+83)+'Q'+(tip-106)+' '+(top+27)+' '+(tip-88)+' '+(top-56)+'Q'+(tip-50)+' '+(top+1)+' '+tip+' '+(top+23)+'Q'+(tip+58)+' '+(top-2)+' '+(tip+98)+' '+(top-66)+'Q'+(tip+113)+' '+(top+28)+' '+(tip+38)+' '+(top+85)+'Z',cap);
   }else{
    path(g,'M'+(tip-40)+' '+(top+79)+'C'+(tip-126)+' '+(top+35)+' '+(tip-89)+' '+(top-76)+' '+(tip+8)+' '+(top-60)+'C'+(tip+102)+' '+(top-42)+' '+(tip+119)+' '+(top+47)+' '+(tip+27)+' '+(top+79)+'Z',cap);
    el(g,tip+10,top+12,25,40,p.light+'24');
   }
  }else{
   const c=p.far[layer],h2=h*.72;
   path(g,'M'+(x-ww)+' '+base+'V'+(top+200)+'H'+(x-ww*.68)+'V'+(top+100)+'H'+(x-ww*.4)+'V'+(top+20)+'L'+x+' '+top+'L'+(x+ww*.45)+' '+(top+35)+'V'+(top+145)+'H'+(x+ww*.8)+'V'+(top+210)+'H'+(x+ww)+'V'+base+'Z',c);
   head(g,x,base-100,ww*.47,h2*.72,p.top+'a0');line(g,'M'+(x-ww*.51)+' '+(base-100)+'V'+(base-100-h2*.51)+'Q'+x+' '+(base-100-h2)+' '+(x+ww*.51)+' '+(base-100-h2*.51)+'V'+(base-100),p.light+'24',5)
  }
 }
}
function tombPier(g,p,top,x,w,id,stage){
 const y=1008,half=w/2;
 path(g,'M'+(x-half-15)+' '+y+'V'+(top+30)+'L'+(x-half)+' '+(top+11)+'H'+(x+half)+'L'+(x+half+12)+' '+(top+30)+'V'+y+'Z',p.dark);
 path(g,'M'+(x-half)+' '+y+'V'+(top+22)+'H'+(x+half*.38)+'V'+y+'Z',p.stone);
 path(g,'M'+(x+half*.38)+' '+(top+22)+'L'+(x+half+11)+' '+(top+31)+'V'+y+'H'+(x+half*.38)+'Z','#443752');
 line(g,'M'+(x-half+7)+' '+(top+32)+'V'+y,p.light+'75',3);
 for(let yy=top+70;yy<y;yy+=84){line(g,'M'+(x-half)+' '+yy+'H'+(x+half*.35),p.dark+'bd',2);if(yy+33<y)line(g,'M'+(x-3)+' '+(yy+1)+'v34',p.dark+'85',1.5)}
 // Carved stone collars, broken joints and shallow niches.
 const baseY=994;
 path(g,'M'+(x-half-13)+' '+baseY+'h'+(w+26)+'v14h-'+(w+26)+'Z','#44364f');
 path(g,'M'+(x-half-9)+' '+(baseY-10)+'h'+(w+18)+'v10h-'+(w+18)+'Z',p.light+'77');
 const capY=top+24;
 path(g,'M'+(x-half-12)+' '+capY+'h'+(w+24)+'l-7 12h-'+(w+10)+'Z',p.light+'ad');
 line(g,'M'+(x-half-7)+' '+(capY+13)+'h'+(w+14),p.dark,2);
 for(let j=0;j<3;j++){let yy=top+154+j*151+rand(id*7+j)*26;if(yy>936)continue;line(g,'M'+(x-half+5)+' '+yy+'l8 13 -3 9 9 7',p.dark+'bd',1.5)}
 if(top<850){
  const gy=top+88,c=p.gems[id%4],lit=stage>=id%9;
  head(g,x-4,gy+48,11,60,p.dark);head(g,x-4,gy+43,7,47,lit?c+'a0':'#756a85');
  if(lit){glow(g,x-4,gy+18,45,c,.31+stage*.014);line(g,'M'+(x-4)+' '+(gy-8)+'V'+(gy+38),c+'9b',1.6)}
 }
}
function alienPier(g,p,top,x,w,id,stage){
 const y=1040,b=w*.62,bend=(id%2?1:-1)*(20+rand(id+9)*52);
 const d='M'+(x-b*1.5)+' '+y+'Q'+(x-b*.5+bend)+' '+(y-110)+' '+(x-b*.62+bend)+' '+(top+120)+'Q'+(x-b)+' '+(top+40)+' '+(x-w*.7)+' '+top+'L'+(x+w*.7)+' '+top+'Q'+(x+b*1.1)+' '+(top+80)+' '+(x+b*.5+bend)+' '+(top+145)+'Q'+(x+b*1.1+bend)+' '+(y-65)+' '+(x+b*1.8)+' '+y+'Z';
 const grad=g.createLinearGradient(x-b,0,x+b,0);grad.addColorStop(0,p.dark);grad.addColorStop(.4,p.stone);grad.addColorStop(.75,'#9e6275');grad.addColorStop(1,p.dark);path(g,d,grad);
 line(g,'M'+(x-b*.45)+' '+(y-8)+'Q'+(x+bend-b*.5)+' '+(top+170)+' '+(x-b*.4)+' '+(top+36),p.light+'85',3.5);
 // Individual root toes and fluted membranes give the trunk a living base.
 for(const side of [-1,1]){
  const rootX=x+side*(b*2+18+rand(id)*16);
  path(g,'M'+(x+side*b*.32)+' 940Q'+(x+side*b*.52)+' 978 '+rootX+' 1000L'+(x+side*b*.85)+' 1006 '+(x+side*b*.18)+' 1000Z',p.stone);
  line(g,'M'+(x+side*b*.40)+' 951Q'+(x+side*b*.74)+' 981 '+rootX+' 1000',p.light+'70',2.4);
 }
 const length=1000-top;
 for(let i=0;i<3;i++){const f=.16+i*.23,yy=top+length*f,xx=x+bend*Math.sin(Math.PI*f)*.65+Math.sin(id+i)*b*.13;
  if(yy>940)continue; const c=p.gems[(id+i)%4],lit=stage>i*3+id%4;
  path(g,'M'+(xx-7)+' '+yy+'Q'+(xx-16)+' '+(yy-18)+' '+xx+' '+(yy-30)+'Q'+(xx+13)+' '+(yy-19)+' '+(xx+6)+' '+yy+'Z',p.dark+'b0');
  if(lit){el(g,xx,yy-15,4.5,10,c+'a0');glow(g,xx,yy-15,31,c,.27)}
 }
 if(stage>0)for(let i=0;i<Math.min(4,1+Math.floor(stage/3));i++){const py=top+50+i*110;if(py>980)break;const xx=x+bend*.45+Math.sin(i*2+id)*b*.6;el(g,xx,py,5,16,p.gems[(id+i)%4]+'aa')}
}
function surfaceArt(g,p,id,stage){
 const a=surfaces[id],s=platforms[id],alien=p.id==='alien',len=s.b-s.a,deep=clamp(len*.13,25,74);
 const start='M'+a.map(q=>q.join(' ')).join('L');
 const bottom=a.slice().reverse().map(([x,y],i)=>[x,y+deep*(.58+.34*Math.sin(i/12*Math.PI))]);
 const outline=start+'L'+bottom.map(q=>q.join(' ')).join('L')+'Z';
 path(g,outline,p.dark);
 const face=g.createLinearGradient(0,s.y-20,0,s.y+deep);face.addColorStop(0,p.light);face.addColorStop(.18,p.stone);face.addColorStop(1,p.dark);
 path(g,start+'L'+a.slice().reverse().map(([x,y])=>[x,y+deep*.53].join(' ')).join('L')+'Z',face);
 line(g,start,p.rim,3.8);
 // Edge facets match the exact surface; never create nonwalkable false platforms.
 if(!alien){for(let j=s.a+35;j<s.b-20;j+=54){const yy=height(s,j);line(g,'M'+j+' '+(yy+2)+'l-4 '+(deep*.40),p.dark+'aa',2);line(g,'M'+(j+2)+' '+(yy+3)+'l-4 '+(deep*.32),p.light+'65',1)}
  const cx=(s.a+s.b)/2,yy=height(s,cx);path(g,'M'+(cx-16)+' '+(yy+12)+'h32l-8 '+(deep*.5)+'h-16Z',p.light+'a0');
  const c=p.gems[id%4];if(len>180){line(g,'M'+(cx-8)+' '+(yy+15)+'l8 6 8 -6',p.dark,1.4);if(stage>id%9){el(g,cx,yy+21,3,3,c);glow(g,cx,yy+20,25,c,.55)}}
  for(let j=0;j<Math.floor(len/80);j++){const x=s.a+26+j*78,yy=height(s,x)+deep*.33;line(g,'M'+x+' '+yy+'l9 3 5 -2',p.light+'66',1.2)}
 
 }else{
  line(g,start,p.light+'70',1);
  // Folded scallop-like membranes from the existing lip to the stem rather
  // than identical boxes, with curved radial ribs on the underside.
  for(let j=0;j<Math.floor(len/70);j++){const xx=s.a+30+j*70,yy=height(s,xx)+deep*.4;path(g,'M'+(xx-20)+' '+yy+'Q'+xx+' '+(yy+deep*.86)+' '+(xx+21)+' '+yy+'Q'+xx+' '+(yy+deep*.32)+' '+(xx-20)+' '+yy+'Z',p.light+'55')}
 
  for(let j=0;j<Math.max(2,Math.floor(len/45));j++){const x=s.a+18+j*42;if(x>s.b-10)break;const yy=height(s,x)+deep*.42;line(g,'M'+x+' '+yy+'q8 10 4 '+(deep*.42),p.light+'75',2.5)}
 }
 // These jeweled edge inlays grow in number as each word is restored.
 for(let j=0;j<Math.floor(stage/3);j++){const x=s.a+len*(j+1)/5,y=height(s,x)+13;el(g,x,y,4,4,p.gems[(id+j)%4]);glow(g,x,y,23,p.gems[(id+j)%4],.4)}
}
function botanical(g,p,x,y,id,stage,t=0){
 const alien=p.id==='alien',s=.55+rand(id*7)*.9,height=(alien?65:45)*s,dir=id%2?1:-1;
 g.save();g.translate(x,y);g.scale(dir,1);
 if(alien){
  line(g,'M0 0Q-9 '+(-height*.52)+' 9 '+(-height),p.dark,8*s);line(g,'M0 0Q-9 '+(-height*.52)+' 9 '+(-height),p.light,2.8*s);
  const c=p.gems[id%4],yy=-height;
  if(id%3===1){
   // Bell-shaped alien lantern with a ribbed translucent membrane.
   path(g,'M9 '+yy+'Q'+(-22*s)+' '+(yy-12*s)+' '+(-12*s)+' '+(yy-36*s)+'Q'+(8*s)+' '+(yy-46*s)+' '+(29*s)+' '+(yy-34*s)+'Q'+(38*s)+' '+(yy-9*s)+' 9 '+yy+'Z',p.stone);
   path(g,'M'+(-5*s)+' '+(yy-31*s)+'Q'+(9*s)+' '+(yy-42*s)+' '+(23*s)+' '+(yy-31*s)+'L'+(27*s)+' '+(yy-10*s)+'Q9 '+(yy-1*s)+' '+(-9*s)+' '+(yy-10*s)+'Z',stage?c+'aa':p.dark);
   for(let j=-1;j<=1;j++){line(g,'M'+(9+j*6*s)+' '+(yy-6*s)+'q'+j*6*s+' '+(11*s)+' '+j*8*s+' '+(20*s),p.light+'b0',1.5*s)}
   if(stage)glow(g,9,yy-19*s,42*s,c,.42);g.restore();return
  }
  if(id%3===2){
   // Fan-shaped coral analogue.
   for(let j=-2;j<=2;j++){const xx=j*10*s,hy=yy-Math.abs(j)*7*s;
    line(g,'M0 0Q'+xx*.3+' '+(hy*.65)+' '+xx+' '+hy,p.stone,5*s);
    el(g,xx,hy,4.5*s,9*s,stage?c+'a0':p.dark);
   }
   if(stage)glow(g,0,yy,36*s,c,.34);g.restore();return
  }
  path(g,'M9 '+yy+'q-'+(18*s)+' '+(-7*s)+' -'+(13*s)+' '+(-22*s)+'q'+(16*s)+' '+(-24*s)+' '+(32*s)+' -'+(9*s)+'q'+(8*s)+' '+(19*s)+' -'+(19*s)+' '+(31*s)+'Z',p.stone);
  path(g,'M9 '+yy+'q-'+(8*s)+' '+(-9*s)+' -'+(5*s)+' '+(-18*s)+'q'+(11*s)+' '+(-14*s)+' '+(18*s)+' -'+(5*s)+'q4 '+(13*s)+' -'+(13*s)+' '+(23*s)+'Z',stage?c+'b0':p.dark);
  if(stage)glow(g,9,yy-12*s,28*s,c,.43);
 }else{
  line(g,'M0 0Q-6 '+(-height*.4)+' 8 '+(-height),p.light+'a0',2.5*s);
  for(let j=0;j<3;j++){const yy=-height*.22*(j+1);path(g,'M2 '+yy+'q'+(-21*s)+' '+(-17*s)+' '+(-24*s)+' -'+(7*s)+'q6 '+(13*s)+' '+(24*s)+' '+(7*s)+'Z',stage>=5?'#748c98':'#544d6b')}
  if(stage||id%4===0){const c=p.gems[id%4];const yy=-height;for(let j=0;j<5;j++){const a=j*TAU/5;el(g,8+Math.cos(a)*5*s,yy+Math.sin(a)*5*s,3.4*s,5*s,c+'bb')}el(g,8,yy,3.5*s,3.5*s,'#fff1be');glow(g,8,yy,39*s,c,.52)}
 }
 g.restore()
}
const supports=platforms.slice(1).map((s,i)=>({id:i+1,x:s.a+(s.b-s.a)*(.3+rand(i*4)*.4),w:clamp((s.b-s.a)*.21,23,96)}));
function createScenery(p){
 return ()=>Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer<3){far(g,p,l,t,r,b,layer,stage);return}
  const alien=p.id==='alien',k=stage/13;
  // Terrain and foundations are continuous beneath all platforms.
  const grd=g.createLinearGradient(0,985,0,1120);grd.addColorStop(0,p.stone);grd.addColorStop(.28,p.dark);grd.addColorStop(1,p.top);g.fillStyle=grd;g.fillRect(l,1000,r-l,300);line(g,'M'+l+' 1000H'+r,p.rim,4);
  for(let i=Math.floor(l/105)-1;i<=Math.ceil(r/105);i++){
    const x=i*105+20;if(x<0||x>W)continue;
    if(!alien){line(g,'M'+x+' 1004l-23 36 12 38',p.light+'45',2);line(g,'M'+(x-44)+' 1042h88',p.dark+'a0',2)}
    else{line(g,'M'+x+' 1003q-15 22 6 42t-8 49',p.light+'48',2);el(g,x+10,1022,8,3,p.dark)}
  }
  // Three monumental stone vaults are built into the same foundation plane.
  if(!alien)for(const [x,ww,h] of [[540,145,480],[1100,190,680],[1880,150,545]]){
   if(x+ww+30<l||x-ww-30>r)continue;
   head(g,x,1000,ww,h,'#51435e');head(g,x,997,ww-11,h-19,'#2d2947');
   const top=1000-h*.64;line(g,'M'+(x-ww+5)+' 998V'+top+'Q'+x+' '+(1000-h*1.35)+' '+(x+ww-5)+' '+top+'V998','#b299a05e',5);
   for(const side of [-1,1]){const xx=x+side*(ww-27);g.fillStyle='#675573';g.fillRect(xx-8,top+18,16,978-top);line(g,'M'+xx+' '+(top+24)+'V990','#b89eac60',2);}
   const glowY=1000-h*.70;
   // Hand-carved hanging moon lanterns, gold ribs, stained glass colour.
   const c=p.gems[Math.round(x)%4];line(g,'M'+x+' '+(glowY-53)+'v33','#d7bfaf90',2);
   path(g,'M'+(x-13)+' '+(glowY-18)+'L'+x+' '+(glowY-27)+' '+(x+13)+' '+(glowY-18)+' '+(x+10)+' '+(glowY+14)+' '+x+' '+(glowY+21)+' '+(x-10)+' '+(glowY+14)+'Z','#a68b9d');
   path(g,'M'+(x-8)+' '+(glowY-15)+'L'+x+' '+(glowY-20)+' '+(x+8)+' '+(glowY-15)+' '+(x+6)+' '+(glowY+12)+' '+x+' '+(glowY+16)+' '+(x-6)+' '+(glowY+12)+'Z',c);
   glow(g,x,glowY,100,c,.36+stage*.035);
   // Radial carvings around the chamber opening read as masonry, not ledges.
   for(let j=0;j<7;j++){const u=(j+1)/8,xx=x+(u-.5)*2*ww,yy=top-h*.33*(1-Math.pow((u-.5)*2,2));line(g,'M'+xx+' '+(yy-7)+'l'+((u-.5)*10)+' 14','#d1b5af58',1.8)}
 
  }
  // Two distinctive foundation systems: sandstone vault shafts vs living stalks.
  const order=supports.slice().sort((a,b)=>platforms[a.id].y-platforms[b.id].y);
  for(const q of order){if(q.x+q.w*2<l||q.x-q.w*2>r)continue;const top=height(platforms[q.id],q.x);if(alien)alienPier(g,p,top,q.x,q.w,q.id,stage);else tombPier(g,p,top,q.x,q.w,q.id,stage)}
  // Stone slabs overlap columns; alien shelves are formed directly from their stems.
  for(let id=1;id<platforms.length;id++){const s=platforms[id];if(s.b<l-10||s.a>r+10)continue;surfaceArt(g,p,id,stage)}
  // Authored permanent lantern and growth sites. Portal approach kept clear.
  for(let i=0;i<20;i++){const x=65+i*116+rand(i*5)*25;if(Math.abs(x-300)<120||x<l-55||x>r+55)continue;botanical(g,p,x,999,i,stage)}
  for(let id=1;id<platforms.length;id++){const s=platforms[id],x=s.a+22;if(s.b-s.a<90||x<l-40||x>r+40)continue;botanical(g,p,x,height(s,x),id+23,stage)}
  // Deliberate built-in lantern hooks and chains, with no false walkable ledges.
  // More permanent magical filaments on the tombs, anchored to the underside
  // of their own ledge. Every newly restored word lights additional strands.
  if(!alien)for(let id=1;id<platforms.length;id++){
   const s=platforms[id],len=s.b-s.a;if(len<180||s.b<l-50||s.a>r+50)continue;
   const start=s.a+30,end=s.b-26,sy=height(s,start)+20,ey=height(s,end)+20;
   line(g,'M'+start+' '+sy+'Q'+((start+end)/2)+' '+(Math.max(sy,ey)+48)+' '+end+' '+ey,'#c4a4b550',1.5);
   for(let j=0;j<6;j++){const u=(j+1)/7,xx=mix(start,end,u),yy=(1-u)*(1-u)*sy+2*(1-u)*u*(Math.max(sy,ey)+48)+u*u*ey,c=p.gems[(id+j)%4],lit=j<1+Math.ceil(stage/3)||id%5===0;
    el(g,xx,yy+3,2.8,4.2,lit?c:'#756477');if(lit)glow(g,xx,yy+4,19,c,.54)}
  }
  if(!alien)for(let id=1;id<platforms.length;id++){
   const s=platforms[id],x=s.b-36,y=height(s,x)+26;if(x<l-60||x>r+60||s.b-s.a<150)continue;
   const c=p.gems[id%4],lit=id%5===0||stage>=1+(id%7);line(g,'M'+x+' '+y+'v31',p.light+'aa',1.5);
   path(g,'M'+(x-8)+' '+(y+33)+'h16l-2 17h-12Z',p.dark);path(g,'M'+(x-5)+' '+(y+35)+'h10l-2 12h-6Z',lit?c:'#756477');
   if(lit)glow(g,x,y+41,38,c,.55);
  }
 },{coverNear:()=>false,actorForeground:()=>{}});
}
function living(p){
 let hits=[],actions=new Map(),clock=0;
 return {
 drawLife(g,stage,t,cx,cy,w,h){clock=t;hits=[];const visible=(x,y)=>x>=cx-60&&x<=cx+w+60&&y>=cy-60&&y<=cy+h+60;
  const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches,tt=reduced?0:t;
  for(let i=0;i<20+stage*5;i++){
   const x=(rand(i*17+1)*W+tt*(.009+rand(i)*.026))%W,y=90+(rand(i*13+4)*950+Math.sin(tt/1800+i)*22)%950;if(!visible(x,y))continue;
   const c=p.gems[i%4],a=.27+.45*(1+Math.sin(tt/550+i))*0.5;glow(g,x,y,9+stage*.6,c,a*.6);el(g,x,y,1.2+rand(i)*2,1.2+rand(i)*2,c+'b0');
  }
  for(let i=0;i<Math.min(7,Math.floor(stage/2)+2);i++){
   const pos=[510,830,1170,1480,1820,2040,2200][i],y=985-Math.abs(Math.sin(tt/1300+i))*32,x=pos+Math.sin(tt/2200+i)*28;if(!visible(x,y))continue;
   const age=tt-(actions.get(i)??-10000),hop=age>=0&&age<950?Math.sin(age/950*Math.PI)*44:0,yy=y-hop,c=p.gems[i%4];g.save();g.translate(x,yy);
   if(p.id==='alien'){
    // Small jelly-like alien: buoyant pulsating membrane and independent legs.
    const pulse=1+.11*Math.sin(tt/220+i);g.scale(pulse,1/pulse);glow(g,0,-14,42,c,.25);
    for(let j=-1;j<=1;j++)line(g,'M'+(j*6)+' -9q'+(j*12+Math.sin(tt/120+j)*5)+' 10 '+(j*3)+' 18',c+'b0',2.7);
    if(i%3===0){path(g,'M-15 -9Q-19 -29 0 -36Q18 -28 15 -9Q0 1-15 -9Z',p.dark);path(g,'M-13 -11Q-15 -28 0 -33Q15 -26 13 -11Q0 -4-13 -11Z',c+'c0');el(g,-5,-21,2.6,3.4,p.dark);el(g,5,-21,2.6,3.4,p.dark);}
    else if(i%3===1){for(const side of [-1,1]){g.save();g.scale(side*(.65+.35*Math.abs(Math.sin(tt/160))),1);path(g,'M0 -15Q14 -37 27 -24Q22 -8 0 -9Z',c+'80');g.restore()}el(g,0,-17,8,14,c+'cc');el(g,0,-25,3.8,5,p.dark);el(g,1,-27,1.4,1.4,'#fff4d0')}
    else{path(g,'M-11 -8Q-17 -23 -4 -28L-9 -37 0 -32 9 -37 4 -28Q17 -23 11 -8Z',c+'c0');el(g,-4,-19,2.3,2.3,p.dark);el(g,4,-19,2.3,2.3,p.dark);el(g,0,-13,2,1,p.dark)}
 
   }else{
    // Delicate fairy lights have a body and independently beating wings.
    glow(g,0,-12,37,c,.40);const flap=Math.max(.18,Math.abs(Math.sin(tt/105+i)));
    for(const side of [-1,1]){g.save();g.scale(side*flap,1);path(g,'M1 -11Q4 -30 17 -29Q25 -17 7 -8Q19 -1 10 6Q2 7 1 -11Z',c+'aa');g.restore()}
    el(g,0,-10,4.5,9,c);el(g,0,-21,4.5,4.5,'#ffedc8');
   }
   g.restore();hits.push({i,x,y:yy-16});
  }
 },
 interactLife(x,y){const a=hits.find(h=>Math.hypot(h.x-x,h.y-y)<28);if(!a)return false;actions.set(a.i,clock);return true},
 resetLife(){hits=[];actions.clear()}
 };
}
function portal(p){
 return (g,t,stage,ready,word)=>{
 g.save();g.translate(300,1000);
 const c=p.gems[stage%4],alien=p.id==='alien';
 glow(g,0,-80,145,c,ready?.78:.38+stage*.025);
 if(alien){
  path(g,'M-79 3Q-67 -37 -59 -98Q-64 -153 -21 -174Q0 -191 22 -174Q62 -151 59 -98Q64 -34 79 3Z',p.dark);
  path(g,'M-69 0Q-54 -46 -48 -105Q-47 -155 0 -172Q47 -155 48 -105Q54 -46 69 0Z',p.stone);
  for(const side of [-1,1])line(g,'M'+side*57+' -6Q'+side*33+' -46 '+side*43+' -96Q'+side*55+' -140 0 -169',p.light,5)
 }else{
  head(g,0,0,68,173,p.dark);head(g,0,-5,59,168,p.stone);
  for(const side of [-1,1]){path(g,'M'+side*53+' -6L'+side*71+' -6 '+side*63+' -112 '+side*49+' -130Z',p.light);line(g,'M'+side*53+' -15V-106',p.dark,3);el(g,side*56,-124,7,11,p.gems[side<0?0:1])}
  path(g,'M-13 -148L0 -170 13 -148 0 -132Z',p.gold)
 }
 const grd=g.createLinearGradient(0,-145,0,-10);grd.addColorStop(0,c+(ready?'ee':'70'));grd.addColorStop(.55,p.dark);grd.addColorStop(1,p.top);head(g,0,-9,37,137,grd);
 g.strokeStyle=c;g.lineWidth=ready?3:1.4;g.beginPath();g.ellipse(0,-76,29,53,0,0,TAU);g.stroke();
 for(let i=0;i<15;i++){const a=t/1000+i*2.399;el(g,Math.cos(a)*26,-77+Math.sin(a*1.2)*44,ready?2.3:1.3,ready?2.3:1.3,p.gems[i%4]+'bb')}
 if(ready){g.fillStyle='#ffffff';g.font='600 23px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-65)}
 g.restore()
 };
}
function missionGrowth(p){return stage=>'<g class="mission-growth">'+Array.from({length:stage},(_,i)=>{const a=Math.PI*(.08+i/Math.max(1,stage-1)*.84),x=180+Math.cos(a)*142,y=175+Math.sin(a)*91,c=p.gems[i%4];return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'"><circle cx="'+x+'" cy="'+y+'" r="12" fill="'+c+'" opacity=".14"/><path transform="translate('+x+' '+y+')" d="M0 -8L5 -1 0 8 -5 -1Z" fill="'+c+'"/></g>'}).join('')+'</g>'}
function createWorld(p){return {platforms,links,height,locations,growth:p.growth,skyTop:p.top,skyMiddle:p.mid,sky:Array.from({length:14},(_,i)=>paletteMix(p.bottom,p.bottomEnd,i/13)),skyTopStages:Array.from({length:14},(_,i)=>paletteMix(p.top,p.topEnd,i/13)),skyMiddleStages:Array.from({length:14},(_,i)=>paletteMix(p.mid,p.midEnd,i/13)),createScenery:createScenery(p),...living(p),missionGrowth:missionGrowth(p),drawPortal:portal(p)}}
export const tombWorld=createWorld(TOMB);
export const alienWorld=createWorld(ALIEN);
// A fixed, non-overlapping layout for each requested word. All learning and
// random course selection live in the shared engine/course module.
const sites=[[0,160],[1,410],[12,300],[7,295],[2,835],[6,790],[14,1010],[5,1190],[8,1250],[3,1290],[4,1640],[9,1760],[11,1660],[10,2000],[16,2200],[0,2050]];
export function huntWordOrbs(word,index,height,platforms){
 const decoys=['a','e','i','o','u','b','d','p','t','r','m','g','n','s','h','c','k','f','l','w'].filter(c=>!word.includes(c));
 const offset=(index*5)%sites.length;
 // Spread targets and distractors, while guaranteeing valid and unique locations.
 return [...word,...decoys.slice(index%6,index%6+4)].map((letter,i)=>{const [id,x]=sites[(offset+i*3)%sites.length];return {letter,id,x,y:height(platforms[id],x)-44,slot:i}})
}
export const TOMB_INTRO=[{en:'The ancient tombs have gone dark.',ko:'고대 무덤의 불빛이 사라졌어요.',from:[300,850],to:[840,470],ms:3200},{en:'Find the letters. Bring the words back to the gate.',ko:'글자를 찾아 단어를 문으로 가져오세요.',from:[1290,440],to:[300,880],ms:3800}];
export const TOMB_END=[{en:'The fairy lights are dancing again!',ko:'요정의 불빛이 다시 춤춰요!',from:[1780,420],to:[650,730],ms:4200}];
export const ALIEN_INTRO=[{en:'On a strange world, the giant spores are asleep.',ko:'신기한 행성의 거대한 포자들이 잠들었어요.',from:[1460,340],to:[1940,650],ms:3300},{en:'Find the letters. Bring the words back to the gate.',ko:'글자를 찾아 단어를 문으로 가져오세요.',from:[970,650],to:[300,880],ms:3800}];
export const ALIEN_END=[{en:'The strange world is alive again!',ko:'신기한 행성이 다시 살아났어요!',from:[310,850],to:[1320,420],ms:4200}];
