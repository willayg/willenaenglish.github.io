// Painted map terrain. Landscapes are drawn into one continuous world rather
// than miniature tiles. Palette and landmarks mirror each existing adventure.
const P=(d,c,x='')=>'<path d="'+d+'" fill="'+c+'" '+x+'/>';
const L=(d,c,w=2,x='')=>P(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+x);
const E=(x,y,rx,ry,c,op=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" opacity="'+op+'"/>';
const C=(x,y,r,c,op=1)=>E(x,y,r,r,c,op);
const G=(x,y,s,b)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+b+'</g>';
const rnd=n=>{const a=Math.sin(n*127.1+8.7)*43758.5453;return a-Math.floor(a)};
const themes={
 forest:['#a2c2a4','#7faa94','#5b907b','#316a69','#cc9eb5'],
 river:['#e5c899','#cba67c','#b17e67','#7a625e','#76bebe'],
 'short-a':['#d8e2b3','#a6bd8c','#79a484','#54847b','#dba9b5'],
 'short-e':['#d8c2d1','#ae91b0','#95799b','#665c88','#e5b684'],
 'short-i':['#bbdce3','#8bb8cc','#6ea1bb','#527e9a','#d8f0ee'],
 'short-o':['#edc49c','#c78c76','#a66061','#734d61','#ffb77c'],
 'short-u':['#c8cbeb','#9c9bc6','#8584af','#575b92','#e1d6fb'],
 frozen:['#d9eaf0','#b6d6e3','#8eb6cc','#648fa9','#e8f7f2'],
 'long-a':['#222743','#504670','#39365b','#292a4a','#c5a3ee'],
 'long-i':['#213e42','#426e68','#345557','#233940','#a5e4c1'],
 'long-o':['#302a38','#6b464e','#482f40','#271e2b','#f09469'],
 'long-u':['#252c4e','#47688f','#324365','#25324c','#91cce8'],
 bridge:['#dfc394','#c4a278','#a88064','#80695f','#83c6b5'],
 tombs:['#cfb7d4','#ad9bbd','#867caa','#615c89','#fac9ca'],
 'echo-long':['#e1cbad','#bfa693','#a48177','#806b74','#d8b5e1'],
 whisper:['#bad4be','#8fb8a7','#6b9e93','#477774','#d9b7e5'],
 windcliff:['#c3dce0','#96bac5','#77a6b6','#527e99','#d6efdc'],
 alien:['#d4a6ad','#ba879d','#9e6d91','#785979','#f5caab'],
 'echo-review':['#d2c0d8','#b0a1bb','#9085ab','#6c6495','#f1d1a2']
};
function tree(x,y,s,c,d,kind='round'){
 let body=P('M-5 0-4-38 0-47 5-35 5 0Z',d)+L('M0-36-15-46M0-34l15-19',d,5);
 if(kind==='pine')body+=P('M0-88-27-43-19-44-38-11 0-18 35-10 18-44 25-41Z',c)+P('M0-88V-18l35 8-17-34 7 3Z',d,'opacity=".55"');
 else if(kind==='dry')body+=L('M0-35q-4-28-13-48M0-43 17-66 29-79M-10-69-24-76M17-66l-2-18',d,5)+L('M-1-4Q6-27 0-44',d,8);
 else body+=P('M-43-21C-53-39-39-62-20-63Q-18-93 12-86 35-84 35-61 58-61 52-34 41-10-43-21Z',c)+P('M-43-21Q-4-4 51-34 40-12 10-9-20-9-43-21Z',d,'opacity=".35"');
 return G(x,y,s,body);
}
function flower(x,y,s,c){return G(x,y,s,L('M0 0v-21M0-9q-9-7-13-2M0-14q6-10 12-4','#608f74',2.6)+C(0,-23,6,c)+C(-5,-20,4,c)+C(5,-20,4,c)+C(0,-20,2.6,'#ffedb4'))}
function grass(x,y,s,c){return G(x,y,s,L('M0 0q0-9-7-13M2 0q4-13 11-16M1 0v-14',c,2.3))}
function rock(x,y,s,c,d){return G(x,y,s,P('M-47 0-32-38-5-51 33-39 46-3 8 11Z',c)+P('M-5-51 33-39 46-3 8 11 3-18Z',d)+P('M-32-38-5-51 3-18-28-19Z','#ffffff','opacity=".13"'))}
function peak(x,y,s,c,d,snow=false){return G(x,y,s,P('M-105 0-73-43-47-70-23-59 9-145 49-83 86-40 105 0Z',c)+P('M9-145 49-83 86-40 105 0 18 0 29-61Z',d)+(snow?P('M-23-59 9-145 49-83 27-96 16-81 1-102-9-72Z','#e9f4ee'):'')+L('M-69-35-48-58-33-46',d,2.2,'opacity=".42"'))}
function crystal(x,y,s,c,d){return G(x,y,s,P('M-15 0-23-53 0-93 23-53 14 0Z',c)+P('M0-93 8-32 14 0 23-53Z',d)+P('M-23-53 0-93 8-32-15 0Z','#f8ecff','opacity=".32"')+L('M0-93 8-32 14 0','#f4ffff',1.1,'opacity=".6"'))}
function mushroom(x,y,s,c,d){return G(x,y,s,P('M-7 0-9-38H10L7 0Z','#e5cdbd')+E(0,-37,43,11,d)+P('M-45-37Q-40-77 0-82T45-37Q0-20-45-37Z',c)+E(-15,-55,7,5,'#faeacc')+E(16,-49,5,3.5,'#faeacc'))}
function gate(x,y,s,c,d,light,closed=false){
 const shape='M-48 0V-56Q-48-110 0-110T48-56V0H31V-56Q31-90 0-90T-31-56V0Z';
 return G(x,y,s,P('M-68 2 0-19 70 2 0 23Z','#e0d6b3')+P('M-68 2 0 23 70 2V8L0 30-68 8Z','#a9a78f')+G(10,-7,1,P(shape,d))+P('M-33 0V-55Q-33-92 0-92T33-55V0Z',closed?'#778b7d':light)+P(shape,c)+L('M-40 0v-55Q-40-101 0-101T40-55V0','#f4f0d7',2.1,'opacity=".75"')+L('M-48-45h17M31-45h17M-31-90l11 12M31-90l-11 12',d,2)+(!closed?L('M-24-30Q0-46 24-30M-23-52Q0-67 23-52','#f5f3d7',2.4)+C(0,-63,6,'#fff6d0'):C(0,-48,4,'#e9dcaf')));
}
function falls(x,y,s,c='#86cacc'){return G(x,y,s,P('M-31-94Q-16-99 4-94L21-2Q2 9-25 0Z',c)+L('M-20-92q1 24 6 86M-6-89q8 31 12 85M4-88 17-8','#e6ffff',3,'opacity=".78"')+E(-4,3,47,12,'#c8ebe4',.8)+E(-4,7,33,6,'#83c9ca',.85))}
function caveRoof(cx,y,w,c,d){
 const x=cx-w/2;
 return P('M'+x+' 0H'+(cx+w/2)+'V'+(y+16)+'Q'+(cx+w*.32)+' '+(y-20)+' '+(cx+w*.17)+' '+(y+9)+'L'+cx+' '+(y-25)+' '+(cx-w*.19)+' '+(y+24)+'Q'+(cx-w*.33)+' '+(y-14)+' '+x+' '+(y+13)+'Z',c)+P('M'+x+' 0H'+(cx+w/2)+'V'+(y-20)+'L'+(cx+w*.25)+' '+(y-43)+' '+cx+' '+(y-13)+' '+(cx-w*.26)+' '+(y-39)+' '+x+' '+(y-20)+'Z',d);
}
export const REGION_THEMES=themes;
export function regionGeometry(count){
 const H=620,step=470,pad=235,ys=[385,425,360,430,375,432,365],points=Array.from({length:count},(_,i)=>({x:pad+i*step,y:ys[i%ys.length]}));
 return {H,W:pad*2+(count-1)*step,step,points}
}
export function routePoint(points,t){
 const z=Math.max(0,Math.min(t,points.length-1)),i=Math.floor(z),u=z-i,a=points[i],b=points[Math.min(i+1,points.length-1)],q=u*u*(3-2*u);
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*q};
}
function routePath(points){let d='M'+points[0].x+' '+points[0].y;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];d+=' C'+(a.x+(b.x-a.x)/3)+' '+a.y+' '+(a.x+2*(b.x-a.x)/3)+' '+b.y+' '+b.x+' '+b.y}return d}
function blendStops(stops,geo,channel){return stops.map((p,i)=>'<stop offset="'+(geo.points[i].x/geo.W*100).toFixed(2)+'%" stop-color="'+themes[p.id][channel]+'"/>').join('')}
function terrainDistrict(p,pt,i,phase){
 const id=p.id,[sky,mid,ground,dark,accent]=themes[id],x=pt.x,y=pt.y, cave=id.startsWith('long-'), snow=['short-i','short-u','frozen'].includes(id),lava=id==='long-o'||id==='short-o';
 let s='';
 if(phase==='back'){
  if(cave){
   s+=P('M'+(x-205)+' 269Q'+(x-163)+' 170 '+(x-105)+' 219T'+(x+5)+' 188Q'+(x+122)+' 143 '+(x+207)+' 249Q'+(x+170)+' 287 '+(x-205)+' 269Z',mid,'opacity=".65"');
   for(let j=0;j<5;j++){const xx=x-195+j*95,yy=263+(j%3)*22;s+=lava?L('M'+xx+' 116l12 65-14 27 22 51',accent,3.3,'opacity=".78"'):crystal(xx,yy,.72+j%3*.29,accent,mid);}
   if(lava)for(let j=0;j<4;j++)s+=L('M'+(x-150+j*94)+' 286q-28-20 0-45t0-47','#f4d6b1',5,'opacity=".18"');
   if(id==='long-u')s+=falls(x+160,351,1.45,accent);
  }else{
   // Layered ridges share a single horizon but vary by region.
   if(id==='forest'||id==='whisper'||id==='short-a'){
    for(let j=0;j<7;j++)s+=tree(x-215+j*72,285+(j%3)*18,1.13+rnd(i*12+j)*.57,j%3===1?accent:mid,dark);
    s+=P('M'+(x-220)+' 330Q'+(x-110)+' 246 '+x+' 311T'+(x+222)+' 320V365H'+(x-220)+'Z',ground,'opacity=".7"');
   }else if(id==='short-e'||id==='alien'){
    for(let j=0;j<5;j++)s+=mushroom(x-180+j*88,295+(j%2)*23,1.05+rnd(i*19+j)*.42,j%2?accent:mid,dark);
    if(id==='alien')s+=P('M'+(x-160)+' 288q-40-88 0-125t38 126Z',mid)+E(x-160,169,28,20,accent);
   }else if(id==='river'||id==='bridge'){
    s+=peak(x-142,320,1.4,mid,ground)+peak(x+153,312,1.45,mid,ground);
    s+=P('M'+(x-220)+' 307Q'+(x-85)+' 287 '+(x-35)+' 346T'+(x+90)+' 454L'+(x+240)+' 509V585Q'+(x+91)+' 530 '+(x+14)+' 462T'+(x-220)+' 364Z',accent)+L('M'+(x-190)+' 338Q'+(x-65)+' 337 '+(x-4)+' 417T'+(x+180)+' 549','#d2eee1',4,'opacity=".65"');
    if(id==='river')s+=falls(x+112,344,.93,accent);
    else s+=P('M'+(x-95)+' '+(y-26)+'Q'+x+' '+(y+8)+' '+(x+93)+' '+(y-12)+'L'+(x+93)+' '+(y+8)+'Q'+x+' '+(y+32)+' '+(x-95)+' '+(y-4)+'Z','#a68a67')+L('M'+(x-95)+' '+(y-24)+'Q'+x+' '+(y+9)+' '+(x+93)+' '+(y-10),'#e9ce9c',13,'stroke-dasharray="15 3"');
    for(let j=0;j<4;j++)s+=tree(x-198+j*136,324+(j%2)*52,.73,j%2?ground:'#aeb38c',dark,j%3===0?'dry':'round');
   }else if(snow||id==='short-o'||id==='windcliff'){
    s+=peak(x-135,310,1.55,mid,dark,snow)+peak(x+72,328,1.85,mid,ground,snow)+peak(x+210,326,1.14,ground,dark,snow);
    if(id==='short-o')s+=P('M'+(x+80)+' 96L'+(x+68)+' 182 '+(x+93)+' 239 '+(x+71)+' 317 '+(x+97)+' 388L'+(x+116)+' 386 '+(x+95)+' 318 '+(x+116)+' 239 '+(x+89)+' 181Z',accent);
    if(snow)s+=P('M'+(x-235)+' 340Q'+(x-95)+' 290 '+x+' 343T'+(x+240)+' 332V370Q'+(x+30)+' 390 '+(x-235)+' 375Z','#d8eff0');
    if(id==='short-u'){s+=C(x+155,92,25,'#f7efcf')+C(x+168,84,24,sky)}
    if(id==='windcliff')s+=L('M'+(x-168)+' 116q76-46 141-12M'+(x+32)+' 81q82-40 150 0','#e8f5e9',5,'opacity=".7"')+G(x+145,186,1.1,P('M0-26 20-4 0 22-20-4Z','#e7ab9e')+L('M0 22q-13 14 0 23t-3 20','#e8eee1',2.5));
    if(id==='frozen')s+=gate(x,333,.95,'#a4d4e4','#7099b2','#ddf5f4')+tree(x-85,339,.85,mid,dark,'pine')+tree(x+99,341,1.05,mid,dark,'pine');
   }else if(id==='tombs'||id.startsWith('echo')){
    s+=peak(x-148,314,1.32,mid,ground)+peak(x+151,326,1.3,mid,dark);
    const temple=P('M-98 0V-64L0-126 98-64V0Z',mid)+P('M0-126 98-64V0H0Z',dark)+P('M-107-62 0-132 108-62 98-49 0-109-98-49Z',sky)+P('M-38 0V-54Q-38-91 0-91T38-54V0Z',dark)+L('M-79-9v-52M79-9v-52',sky,8);
    s+=G(x,335,id==='tombs'?1.12:1.35,temple);
    if(id==='tombs'){s+=tree(x-144,327,1.1,accent,dark)+tree(x+151,327,1.05,mid,dark);for(let j=0;j<12;j++)s+=C(x-190+(j*47)%380,130+(j*73)%175,2.5,'#fff2cb',.8)}
   }
  }
  if(id.startsWith('short-')){
   const gx=x+136;
   s+=P('M'+(gx-22)+' 301l16 25-25 48 11 55-37 104 54 45 49-6-17-91 21-67-25-63 13-39Z',dark,'opacity=".75"')+
    P('M'+(gx-22)+' 301l16 25-25 48 11 55-37 104 22-12 33-95-9-61 14-38-15-27Z',mid)+
    P('M'+(gx-5)+' 481l-18 52 26 25 23-5-12-66Z',snow?'#b0d8e0':lava?'#ed9b74':'#87b9b0');
  }
 }else{
  // Foreground accents live beside, not on top of, the route.
  for(let j=0;j<5;j++){
   const xx=x-210+j*105,yy=530+(j%3)*27;
   if(cave)s+=lava?rock(xx,yy,.65,mid,dark)+L('M'+(xx-26)+' '+(yy+15)+'l16-6 13 4 10-6',accent,2.4):crystal(xx,yy,.54+rnd(i*33+j)*.44,accent,mid);
   else if(snow)s+=rock(xx,yy,.6,mid,dark)+tree(xx+30,yy+17,.69,sky,mid,'pine');
   else if(id==='river'||id==='bridge'||id==='short-o')s+=rock(xx,yy,.66,mid,dark)+grass(xx+33,yy+9,.9,ground);
   else if(id==='short-e'||id==='alien')s+=mushroom(xx,yy,.58+rnd(j+i)*.23,accent,dark);
   else s+=tree(xx,yy,.65+rnd(i*17+j)*.38,j%3===1?accent:mid,dark)+flower(xx+25,yy+13,.75,accent);
  }
 }
 return s;
}
function paintAlphabet(geo,done){
 const {W,H,points}=geo,F=done.has('forest'),R=done.has('river'),x=points[0].x,z=points[1].x,m=(x+z)/2;
 const gradient=(id,a,b,c)=>'<linearGradient id="'+id+'"><stop stop-color="'+a+'"/><stop offset=".5" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>';
 let s='<defs>'+gradient('abcsky',F?'#87b7b1':'#778d9c','#b6a9a0',R?'#f2d3a4':'#c5a58f')+gradient('abcearth',F?'#416e60':'#465a60','#8a7b68',R?'#bc8d65':'#927664')+'</defs><rect width="'+W+'" height="'+H+'" fill="url(#abcsky)"/>';
 const oak=(xx,yy,k,n,live,far=false)=>{let a=P('M-35 0Q-10-16-10-53L-13-105Q-38-130-52-155L-22-137-10-119Q-5-150-17-183L0-161 8-201 13-148 40-175 28-137 13-119Q4-64 15-24L35 0 10-9-4 0-13-8Z',far?'#657b80':live?'#365d59':'#49575e')+L('M-4-12Q5-65 0-114L-3-153M8-121L29-148M-10-112L-34-137',live?'#83a28a':'#82908b',2);
 if(live)for(let j=0;j<8;j++){let u=-53+j*15,v=-151-30*Math.sin(j*.43)+rnd(n+j)*12;a+=P('M'+(u-27)+' '+v+'q-9-25 15-31q14-22 35-5q27 3 23 25q-10 20-37 15q-23 9-36-4Z',['#477c70','#659e80','#9bb68a','#c89ab1'][j%4]);}return G(xx,yy,k,a)};
 s+=C(z+90,103,52,'#ffe6b5',.48)+P('M0 260Q'+x+' 115 '+m+' 249Q'+(m+90)+' 176 '+z+' 212T'+W+' 181V620H0Z','#9c9e98','opacity=".65"');
 for(let j=0;j<19;j++){let u=x-290+j*32;s+=oak(u,320+rnd(j)*22,.65+rnd(j+1)*.65,j,F,true);}
 const mesa=(u,v,k)=>G(u,v,k,P('M-145 0L-121-46-105-49-94-102-72-111-60-156-21-163 8-154 45-158 61-128 81-124 94-68 126-48 145 0Z','#b38a76')+P('M8-154 45-158 61-128 81-124 94-68 126-48 145 0H38L24-62 35-105Z','#805e58')+L('M-104-49Q-20-39 104-57M-91-98Q-15-84 83-100M-60-137Q0-125 62-137','#e0b497',4,'opacity=".55"'));
 s+=mesa(z+135,325,1.6)+mesa(z-78,333,1.25)+mesa(z+260,360,1.1)+P('M0 332Q'+x+' 292 '+m+' 355T'+W+' 338V620H0Z','url(#abcearth)');
 const bed='M'+(z+110)+' 300Q'+(z+15)+' 337 '+(z+45)+' 407T'+(z-15)+' 500T'+(z+155)+' 650';
 s+=L(bed,'#684f4c',58)+L(bed,R?'#69bfc0':'#b59a7d',42)+L(bed,R?'#b8e5d8':'#d1b394',4,'opacity=".65"');if(R)s+=falls(z+110,305,.75,'#86d4d0');
 for(let j=0;j<9;j++){let u=x-220+j*54,v=510+rnd(j+21)*100;s+=oak(u,v,.45+rnd(j+12)*.35,j+20,F);if(F)s+=flower(u+18,v+5,.7,'#e5b1c5')+grass(u-19,v,.9,'#a7c791');}
 for(let j=0;j<13;j++){let u=m+35+j*43,v=510+rnd(j+8)*105;s+=rock(u,v,.22+rnd(j)*.35,'#c7a080','#805f56');if(R)s+=grass(u+15,v,.9,'#88aa7c')+flower(u-10,v,.48,'#f2c28e');else s+=L('M'+u+' '+v+'l12 4 8-5 13 7','#745d53',1.5);}
 const d=routePath(points);s+=L(d,'#493f3a',23,'opacity=".35"')+L(d,'#c6ae87',16)+L(d,'#e5d2a6',8)+L(d,'#897b65',1.6,'stroke-dasharray="2 12"');return s;
}
export function paintRegion(stops,geo,done){
 if(stops.length===2&&stops[0].id==='forest'&&stops[1].id==='river')return paintAlphabet(geo,done);
 let sky='';for(let i=0;i<stops.length;i++){const p=stops[i];sky+=terrainDistrict(p,geo.points[i],i,'back')}
 let fore='';for(let i=0;i<stops.length;i++)fore+=terrainDistrict(stops[i],geo.points[i],i,'front');
 const d=routePath(geo.points);
 const cave=stops[0].id.startsWith('long-');
 let s='<defs><linearGradient id="region-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+geo.W+'" y2="0">'+blendStops(stops,geo,0)+'</linearGradient><linearGradient id="region-ground" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+geo.W+'" y2="0">'+blendStops(stops,geo,2)+'</linearGradient><linearGradient id="region-hill" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+geo.W+'" y2="0">'+blendStops(stops,geo,1)+'</linearGradient></defs><rect width="'+geo.W+'" height="'+geo.H+'" fill="url(#region-sky)"/>';
 const horizon=(y,a)=>{let d='M0 '+y;for(let x=0;x<geo.W;x+=170)d+='Q'+(x+75)+' '+(y-a+rnd(x)*a)+' '+Math.min(x+170,geo.W)+' '+(y+rnd(x+21)*a*.7);return d+'V620H0Z'};
 s+=P(horizon(217,68),'url(#region-hill)')+P(horizon(336,35),'url(#region-ground)');
 if(cave){
  const end=geo.points[3].x+geo.step*.43;
  const stopsC=stops.slice(0,4);
  const pct=i=>(geo.points[i].x/end*100).toFixed(2)+'%';
  const grad=(name,cs)=>'<linearGradient id="'+name+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="'+end+'" y2="0">'+cs.map((c,i)=>'<stop offset="'+pct(i)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  s+='<defs>'+grad('cave-roof',stopsC.map(p=>themes[p.id][3]))+grad('cave-water',['#534a79','#4b8278','#b36962','#47749a'])+grad('cave-bank',['#39385e','#315759','#66464f','#36476c'])+'</defs>';
  let ceiling='M0 0H'+(end+100)+'L'+end+' 115';
  for(let x=end-60;x>0;x-=90)ceiling+=' L'+x+' '+(85+Math.round(rnd(x)*78));
  ceiling+='L0 130Z';s+=P(ceiling,'url(#cave-roof)');
  let bank='M0 330';for(let x=0;x<end;x+=160)bank+='Q'+(x+80)+' '+(292+rnd(x)*55)+' '+Math.min(x+160,end)+' '+(331+rnd(x+9)*25);
  bank+='Q'+(end+18)+' 390 '+(end-15)+' 469';for(let x=end-160;x>0;x-=160)bank+='Q'+(x+80)+' '+(493+rnd(x+10)*28)+' '+x+' '+(474+rnd(x)*25);bank+='L0 480Z';s+=P(bank,'url(#cave-bank)');
  let water='M0 350';for(let x=0;x<end;x+=160)water+='Q'+(x+80)+' '+(323+rnd(x)*30)+' '+Math.min(x+160,end-9)+' '+(352+rnd(x+9)*20);
  water+='Q'+(end+2)+' 390 '+(end-30)+' 451';for(let x=end-160;x>0;x-=160)water+='Q'+(x+80)+' '+(471+rnd(x+10)*24)+' '+x+' '+(454+rnd(x)*21);water+='L0 459Z';s+=P(water,'url(#cave-water)');
  for(let i=0;i<4;i++){const x=geo.points[i].x;s+=L('M'+(x-158)+' 375q86-17 162 7t134-4',themes[stops[i].id][4],2.8,'opacity=".45"')}
 }
 s+=sky;
 s+=P(horizon(489,27),'url(#region-ground)','opacity=".34"');
 // The child moves along the visible walkway, not through a floating tile.
 s+=L(d,cave?'#718b8b':'#668e7d',38,'opacity=".48"')+L(d,cave?'#b3c0b5':'#e4d1a4',24)+L(d,cave?'#e4e4cc':'#faebc8',13,'opacity=".85"')+L(d,cave?'#777a86':'#a0ac8a',2.4,'stroke-dasharray="1 11"');
 for(let i=0;i<stops.length-1;i++)if(done.has(stops[i].id))s+=L(routePath(geo.points.slice(i,i+2)),'#fff1b0',3.5);
 return s+fore
}
const hubThemes=[
 {c:'#84caa0',stone:'#88ae89',dark:'#416c62',rim:'#cfebbb',label:'ABC'},
 {c:'#f3c897',stone:'#dfaa83',dark:'#9b765a',rim:'#ffebb4',label:'a e i o u'},
 {c:'#b8a1dc',stone:'#ba9ed6',dark:'#735f9e',rim:'#f1d0f0',label:'a–e · ee · oa'},
 {c:'#83cbd4',stone:'#85b6b7',dark:'#4e8290',rim:'#d3f5e3',label:'sh · bl · str'},
 {c:'#e7cb87',stone:'#bdbb9f',dark:'#8b9582',rim:'#f8eabb',label:'···'}
];
export function hubGeometry(w,h){
 const portrait=h>w*1.08,W=portrait?700:1000,H=portrait?Math.max(860,700*h/w):640;
 const pts=portrait?[{x:160,y:H*.24},{x:540,y:H*.24},{x:160,y:H*.55},{x:540,y:H*.55},{x:350,y:H*.82}]:[{x:220,y:470},{x:220,y:238},{x:500,y:150},{x:780,y:238},{x:780,y:470}];
 return {W,H,points:pts,center:{x:W/2,y:portrait?H*.43:390},portrait}
}
export function paintHub(geo){
 const {W,H,points,center}=geo;
 let s='<rect width="'+W+'" height="'+H+'" fill="#bad1a5"/>'+P('M0 0H'+W+'V'+H*.17+'Q'+W*.73+' '+H*.06+' '+W*.49+' '+H*.14+'T0 '+H*.14+'Z','#9cbd9e')+P('M0 '+H*.84+'Q'+W*.2+' '+H*.75+' '+W*.46+' '+H*.88+'T'+W+' '+H*.86+'V'+H+'H0Z','#91b79d')+P('M0 '+H*.45+'q90-33 70 66T0 '+H*.69+'Z','#8bbebd')+P('M'+W+' '+H*.28+'q-92 37-58 88t58 64Z','#8bbebd');
 for(let i=0;i<8;i++){let x=i%2===0?34:W-37,y=100+Math.floor(i/2)*(H-150)/4;s+=tree(x,y,.76+rnd(i)*.25,'#83ad8b','#527c73','pine')+tree(x+(i%2===0?27:-27),y+18,.57,'#a4c18b','#759f81')}
 let roads='';for(const p of points){roads+='M'+center.x+' '+center.y+' Q'+((p.x+center.x)/2)+' '+(p.y*.35+center.y*.65)+' '+p.x+' '+p.y+' '}
 s+=L(roads,'#8cb89a',42)+L(roads,'#e4d3a4',30)+L(roads,'#f3e3b7',19)+E(center.x,center.y,83,48,'#dacc9f')+E(center.x,center.y-1,71,39,'#efdeb7');
 for(let i=0;i<points.length;i++){const p=points[i],t=hubThemes[i],x=p.x,y=p.y,k=geo.portrait?.87:1;let a='';
  if(i===0)a=tree(x-76*k,y-10*k,.85*k,'#8dbd89','#4f7969')+tree(x+75*k,y-12*k,.8*k,'#add098','#6d967a');
  if(i===1)a=tree(x-77*k,y-7*k,.83*k,'#dc9faf','#a96d8b')+tree(x+71*k,y-7*k,.83*k,'#e5b591','#a37a72');
  if(i===2)a=crystal(x-70*k,y-8*k,.9*k,'#c0b4eb','#8377be')+crystal(x+68*k,y-10*k,1*k,'#b3d8e6','#799eba');
  if(i===3)a=peak(x-76*k,y,.46*k,'#8caeb7','#718b98')+peak(x+79*k,y,.5*k,'#93b3ad','#608b94');
  if(i===4)a=tree(x-72*k,y,.6*k,'#b7c79e','#82a08d')+tree(x+72*k,y,.64*k,'#b7c79e','#82a08d');
  s+=a+gate(x,y,1.14*k,t.stone,t.dark,t.c,i===4)+flower(x-65*k,y+18*k,.9*k,i%2?'#efd29e':'#edb4c0')+flower(x+62*k,y+17*k,.9*k,'#f0b0c4');
 }
 return s
}
