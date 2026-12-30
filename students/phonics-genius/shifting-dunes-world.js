// Shifting Dunes — an authored, free-roaming sand-sea world.
// The stable frozen-forest traversal graph is retained; sandstone surfaces
// use exactly the same collision height and are joined to load-bearing ruins.
import {frozenWorld} from './frozen-world.js?v=alpine-sculpt1';
import {huntWordOrbs} from './word-hunt-worlds.js?v=4';
const {platforms:basePlatforms,links:baseLinks,height,locations}=frozenWorld;
// Sky shrine is higher than the jump envelope in either direction. A
// reciprocal, unlockable kite ride is its only traversal edge.
const HIGH_ID=19,HIGH_Y=-465;
const platforms=[...basePlatforms,{a:1110,b:1520,y:HIGH_Y,k:'stone',kiteOnly:true}];
const lifts=Object.freeze([{id:0,a:11,b:HIGH_ID,ax:1700,bx:1330,kind:'kite',unlockWords:2}]);
const links=[...baseLinks,[11,HIGH_ID,1700,1330]];
function wordOrbs(units,index,pointHeight=height,P=platforms){
 const parts=Array.isArray(units)?units:[...units];
 const sites=huntWordOrbs(parts.map(u=>u[0]).join(''),index,pointHeight,P);
 if(index===2||index===7){const slot=parts.findIndex(u=>u.length>1),n=slot>=0?slot:Math.min(1,parts.length-1);if(sites[n])sites[n]={...sites[n],id:HIGH_ID,x:1250,y:pointHeight(P[HIGH_ID],1250)-44}}
 return sites;
}
const W=2300,H=1120,TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const rand=i=>{const n=Math.sin(i*127.1+311.7)*43758.5453;return n-Math.floor(n)};
const mix=(a,b,t)=>a+(b-a)*t;
const rgb=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(mix(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
const fill=(g,d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))};
const line=(g,d,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(new Path2D(d))};
const ellipse=(g,x,y,rx,ry,c,rotation=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,TAU);g.fill()};
const poly=p=>'M'+p.map(x=>x.join(' ')).join('L')+'Z';
const grad=(g,x,y,x2,y2,s)=>{const c=g.createLinearGradient(x,y,x2,y2);s.forEach(([a,v])=>c.addColorStop(a,v));return c};
const glow=(g,x,y,r,col,a)=>{g.save();g.globalAlpha=a;let q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(.12,col+'a0');q.addColorStop(.45,col+'2d');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()};
const visible=(x,w,l,r)=>x+w>=l&&x-w<=r;
const palette={
 shade:'#49354f',deep:'#2f2c45',sand:'#ac786f',ochre:'#d3a17b',gold:'#f2d6a9',pink:'#e9acac',
 teal:'#8fbdad',mint:'#bff4c7',blue:'#b1e3e0',rose:'#f8bcca'
};
const duneGold='#f1cd91',gem=['#fee5a7','#c0f6d9','#f5b6cc','#a7e5f3'];
const stages=Array.from({length:14},(_,i)=>i/13);
const growth=['The still dunes','First wind','Sand begins to sing','Sleeping gates','Ancient marks','Copper leaves','Desert blossoms','Wind chimes','Sand sprites','Ruins aglow','Caravan lights','The dunes dance','A silver dawn','The dunes awakened!'];
function sky(g,l,t,r,b,stage){
 const q=stage/13,x=1310,y=208;
 // Atmospheric double sun and a delicate arc, not a flat sticker.
 glow(g,x,y,340,'#f5bf9b',.11+.22*q);glow(g,x,y,180,'#f8d8a4',.28+.15*q);
 ellipse(g,x,y,86,86,rgb('#d5a3a0','#f3d3ab',q));
 const disc=grad(g,x,y-90,x,y+99,[[0,'#fcebc6'],[.58,'#f2b694'],[1,'#d78f9f']]);ellipse(g,x,y,85,85,disc);
 g.save();g.clip(new Path2D('M'+(x+86)+' '+y+'A86 86 0 1 0 '+(x-86)+' '+y+'A86 86 0 1 0 '+(x+86)+' '+y));
 for(let i=0;i<8;i++){let yy=y+12+i*11;line(g,'M'+(x-92)+' '+yy+'h184','#7b526f24',2+i*.7)}g.restore();
 ellipse(g,790,47,28,28,'#e9c0b078');ellipse(g,779,40,24,24,rgb('#463a61','#68507a',q));
 for(let i=0;i<105;i++){
  let x=rand(73+i*3)*W,y=rand(51+i*7)*950-360;
  if(x<l-5||x>r+5||y<t-5||y>b+5)continue;
  let rr=rand(i+8)*1.6+.6;ellipse(g,x,y,rr,rr,'#fce3c777');
 }
}
function duneSilhouette(g,l,r,layer,stage){
 const q=stage/13,sets=layer===1?[[-280,920,560],[550,1200,730],[1500,1100,460],[2310,920,670]]:
 [[-60,730,740],[630,710,430],[1200,680,675],[1850,800,500],[2500,850,700]];
 const base=H+25;
 for(let i=0;i<sets.length;i++){
  let [x,w,yy]=sets[i],lft=x-w*.73,rgt=x+w*.75;
  if(rgt<l-150||lft>r+150)continue;
  const a=layer===1?rgb('#977c98','#cfb2b1',q):rgb('#a17886','#d5a494',q);
  const z=layer===1?rgb('#78617f','#aa8c9b',q):rgb('#79566f','#a87683',q);
  const ridge='M'+lft+' '+base+'Q'+(lft+w*.13)+' '+(yy+160)+' '+(x-w*.12)+' '+(yy+28)+'Q'+(x+w*.04)+' '+(yy-48)+' '+(x+w*.25)+' '+(yy+50)+'Q'+(rgt-w*.08)+' '+(yy+150)+' '+rgt+' '+base+'Z';
  fill(g,ridge,grad(g,0,yy,0,base,[[0,a],[1,z]]));
  g.save();g.clip(new Path2D(ridge));
  // Each dune's lee face rolls down from a continuous crest to its base.
  fill(g,'M'+(x-w*.1)+' '+(yy+18)+'Q'+(x+w*.03)+' '+(yy-40)+' '+(x+w*.25)+' '+(yy+50)+'Q'+(rgt-w*.05)+' '+(yy+172)+' '+rgt+' '+base+'H'+(x-w*.17)+'Q'+(x+w*.18)+' '+(yy+170)+' '+(x-w*.1)+' '+(yy+18)+'Z',z+'bc');
  for(let j=0;j<5;j++){let h=yy+60+j*64;line(g,'M'+(lft-10)+' '+(h+90)+'Q'+(x-w*.14)+' '+(h-20)+' '+(x+w*.06)+' '+(h+32)+'T'+(rgt+10)+' '+(h+70),(layer===1?'#f8c7c3':'#f8c199')+'29',1.4+j*.4)}
  g.restore();
 }
 if(layer===1){
  for(let i=0;i<6;i++){
   const x=180+i*380,s=0.4+rand(i*13)*.6,y=base-55,h=420*s,w=75*s;
   if(!visible(x,w+30,l,r))continue;
   // Remote monoliths fade into the dunes, not playable ledges.
   fill(g,poly([[x-w,y],[x-w*.72,y-h*.65],[x-w*.32,y-h],[x+w*.25,y-h+8],[x+w*.62,y-h*.59],[x+w,y]]),'#6e516c58');
   fill(g,poly([[x-w,y],[x-w*.72,y-h*.65],[x-w*.32,y-h],[x-w*.15,y-h*.48],[x-w*.35,y]]),'#daa5a353');
  }
 }
}
function sandHills(g,l,r,stage){
 const q=stage/13;
 for(let i=0;i<8;i++){
  const x=i*350-65,w=275+rand(i+13)*130,y=1010-Math.floor(rand(i*7)*230);
  if(!visible(x,w,l,r))continue;
  const d='M'+(x-w)+' 1060Q'+(x-w*.4)+' '+(y+110)+' '+x+' '+y+'Q'+(x+w*.5)+' '+(y+65)+' '+(x+w)+' 1060Z';
  fill(g,d,grad(g,x,y,x,1080,[[0,rgb('#ad7d86','#d2aa94',q)],[1,'#6a4967']]));
  line(g,'M'+(x-w*.55)+' '+(y+70)+'Q'+(x-w*.13)+' '+(y-14)+' '+(x+w*.25)+' '+(y+24),'#f3c9a640',3);
 }
}
function buriedTemple(g,x,base,w,h,i,stage){
 const top=base-h,face=rgb('#826575','#b08c81',stage/13),depth=w*.22;
 // Broad stepped structures merge into slopes of sand; their angular dark
 // apertures are deliberately different from walkable surfaces.
 const steps=poly([[x-w,base],[x-w*.93,top+h*.63],[x-w*.76,top+h*.63],[x-w*.66,top+h*.34],[x-w*.44,top+h*.34],[x-w*.38,top+h*.13],[x-w*.15,top+h*.13],[x-w*.09,top],[x+w*.12,top],[x+w*.26,top+h*.13],[x+w*.46,top+h*.13],[x+w*.55,top+h*.34],[x+w*.76,top+h*.34],[x+w*.83,top+h*.63],[x+w,top+h*.63],[x+w,base]]);
 g.save();g.translate(depth,8);fill(g,steps,'#5d4562');g.restore();
 fill(g,steps,grad(g,x-w,top,x+w,base,[[0,'#a37e81'],[.52,face],[1,'#694d67']]));
 g.save();g.clip(new Path2D(steps));
 for(let j=0;j<6;j++)line(g,'M'+(x-w)+' '+(top+45+j*h/6)+'h'+w*2,'#e4b69a3c',2);
 for(let j=-1;j<=1;j++){const xx=x+j*w*.48,hh=h*(j===0?.4:.22),yy=base-h*.12;
  fill(g,'M'+(xx-19)+' '+yy+'V'+(yy-hh*.7)+'Q'+xx+' '+(yy-hh-23)+' '+(xx+19)+' '+(yy-hh*.7)+'V'+yy+'Z','#503d58');
  if(stage>2+i){const cy=yy-hh*.55;ellipse(g,xx,cy,4,9,gem[i%4]+'cd');glow(g,xx,cy,35,gem[i%4],.27)}
 }
 g.restore();
 // A reclining dune partially buries the temple base.
 fill(g,'M'+(x-w*1.18)+' '+base+'Q'+(x-w*.64)+' '+(base-h*.19)+' '+(x+w*.15)+' '+(base-h*.10)+'T'+(x+w*1.28)+' '+base+'Z',rgb('#ac7880','#cb9c83',stage/13));
}
function baseFor(p,x,id,top){
 let yy=1000;
 for(const [j,q] of platforms.entries()){
  if(j===id||x<q.a+10||x>q.b-10)continue;
  const y=height(q,x);if(y>top+45&&y<yy)yy=y;
 }
 return yy;
}
function windRock(g,x,top,bottom,w,id,stage){
 if(bottom-top<30)return;
 // Eroded sandstone fingers expand into a heavy base and narrow toward
 // their overhanging shelf. Two alternating windward faces avoid a forest
 // of identical columns without changing the traversal graph.
 const h=bottom-top,dir=id%2?-1:1,yy=top+Math.min(50,h*.13),m=x+dir*w*.24;
 const d='M'+(x-w*.38)+' '+(top+9)+'Q'+(x-w*.51)+' '+(top+h*.19)+' '+(x-w*.31)+' '+(top+h*.42)+'Q'+(x-w*.72)+' '+(top+h*.69)+' '+(x-w*1.05)+' '+bottom+'L'+(x+w*.78)+' '+bottom+'Q'+(x+w*.62)+' '+(top+h*.70)+' '+(x+w*.32)+' '+(top+h*.44)+'Q'+(x+w*.58)+' '+(yy+40)+' '+(x+w*.38)+' '+(top+8)+'Z';
 fill(g,d,grad(g,x-w,top,x+w,bottom,[[0,'#cba085'],[.34,'#a67679'],[.69,'#906578'],[1,'#78556c']]));
 g.save();g.clip(new Path2D(d));
 fill(g,'M'+(m-w*.12)+' '+top+'Q'+(x+w*.3)+' '+(top+h*.4)+' '+(x+w*.09)+' '+(top+h*.6)+'Q'+(x+w*.3)+' '+(top+h*.8)+' '+(x+w*.5)+' '+bottom+'H'+(x+w*1.15)+'V'+top+'Z','#79556c86');
 for(let j=1;j<=Math.floor(h/43);j++){
  let y=top+j*43,shift=Math.sin(j*.82+id)*12;
  line(g,'M'+(x-w*1.1)+' '+(y+shift*.6)+'Q'+(x-w*.35)+' '+(y-12+shift)+' '+(x+w*.15)+' '+(y+8)+'T'+(x+w*1.1)+' '+(y+13),'#edbd9148',2.7);
  line(g,'M'+(x-w*1.1)+' '+(y+5+shift*.6)+'Q'+(x-w*.35)+' '+(y-7+shift)+' '+(x+w*.15)+' '+(y+13)+'T'+(x+w*1.1)+' '+(y+18),'#6c4c6551',1.2)
 }
 g.restore();
 if(stage>id%10+2&&h>90){
  const yy=top+h*.32,c=gem[id%4];fill(g,poly([[x-7,yy-6],[x+2,yy-15],[x+9,yy-4],[x+2,yy+9]]),c+'ac');glow(g,x,yy,28,c,.32)
 }
}
function support(g,x,top,bottom,w,id,stage){
 if(bottom-top<30)return;const f=w*.59,lean=(id%2?1:-1)*w*.13,a=x-w*.5,b=x+w*.5;
 const d=poly([[a,top+7],[b,top+7],[x+f+lean,bottom],[x-f+lean,bottom]]);
 fill(g,d,grad(g,a,top,b,bottom,[[0,'#c19180'],[.25,'#9d6e75'],[.75,'#78556c'],[1,'#684962']]));
 fill(g,poly([[x+13,top+10],[b,top+7],[x+f+lean,bottom],[x+f*.38+lean,bottom]]),'#68475f');
 g.save();g.clip(new Path2D(d));
 const layers=Math.ceil((bottom-top)/57);
 for(let i=1;i<layers;i++){let yy=top+i*57;line(g,'M'+(a-15)+' '+yy+'q'+(w*.30)+' -4 '+w*1.4+' 2','#ebbe9a49',2.5);line(g,'M'+(a-15)+' '+(yy+4)+'h'+w*1.4,'#5c405558',1.6)}
 g.restore();
 fill(g,poly([[x-f+lean-11,bottom],[x-f+lean,bottom-11],[x+f+lean,bottom-11],[x+f+lean+13,bottom]]),'#b6897e');
 if(w>38&&bottom-top>125){
  const yy=top+(bottom-top)*.50,c=gem[id%4];
  fill(g,'M'+(x-10)+' '+(yy+15)+'V'+(yy-13)+'Q'+x+' '+(yy-26)+' '+(x+10)+' '+(yy-13)+'V'+(yy+15)+'Z','#523e58');
  if(stage>id%10){fill(g,poly([[x,yy-14],[x+4,yy],[x,yy+9],[x-4,yy]]),c+'df');glow(g,x,yy,42,c,.25)}
 }
}
function mesaShelf(g,p,id,stage){
 const len=p.b-p.a,depth=clamp(len*.11,20,62),pts=Array.from({length:21},(_,i)=>{let x=mix(p.a,p.b,i/20);return [x,height(p,x)]});
 const top='M'+pts.map(q=>q.join(' ')).join('L'),bottom=pts.slice().reverse().map(([x,y],i)=>[x,y+depth*(.5+.55*Math.sin(i*Math.PI/20))]);
 const face=top+'L'+bottom.map(q=>q.join(' ')).join('L')+'Z';
 const yy=(height(p,p.a)+height(p,p.b))*.5;
 fill(g,face,grad(g,0,yy-14,0,yy+depth,[[0,'#e4b795'],[.2,'#c59680'],[.62,'#a37370'],[1,'#725469']]));
 g.save();g.clip(new Path2D(face));for(let i=1;i<4;i++){let delta=depth*(i*.19+.08);line(g,'M'+pts.map(([x,y])=>x+' '+(y+delta+Math.sin(x*.033+i)*2.4)).join('L'),i===1?'#f0c3a485':'#694b655e',i===1?2:1.6)}
 for(let j=0;j<len/75;j++){let x=p.a+j*73+28,y=height(p,x);line(g,'M'+x+' '+(y+10)+'l-5 7 8 8 -7 14','#704f6059',1.2)}
 g.restore();
 const rim=pts.slice().reverse().map(([x,y],i)=>[x,y+2.6+Math.sin(i*1.8)*.6]);
 fill(g,top+'L'+rim.map(a=>a.join(' ')).join('L')+'Z',rgb('#e7c2a1','#ffdea1',stage/13));
 // Windswept sediment marks sit inside the collision surface, not above it.
 for(let j=0;j<Math.floor(len/61);j++){
  let xx=p.a+16+j*61,y=height(p,xx)+5;line(g,'M'+xx+' '+y+'q12 5 30 1','#f6d3a77d',1.2)
 }
}
function sandFloor(g,l,r,stage){
 const q=stage/13;
 g.fillStyle=grad(g,0,999,0,1138,[[0,rgb('#d5a183','#efc396',q)],[.08,rgb('#b98983','#cda17c',q)],[.54,'#9e6f74'],[1,'#624764']]);
 g.fillRect(l,1000,r-l,190);line(g,'M'+l+' 1000H'+r,rgb('#e7bb92','#ffdfab',q),2);
 for(let i=Math.floor(l/98)-1;i<Math.ceil(r/98)+1;i++){
  const x=i*98+5;for(let j=0;j<3;j++){
   const y=1011+j*36+rand(i*11+j)*10;
   line(g,'M'+(x-36)+' '+y+'q45 -7 92 4','#f0be8c43',1.9);
  }
  ellipse(g,x+23,1016+rand(i)*50,9+rand(i+2)*12,2.3,'#7e58675d');
 }
}
function grass(g,x,y,scale,id,stage){
 const q=clamp((stage-id%8)/5,0,1),color=rgb('#967d79','#7da99b',q),tip=rgb('#c5ada0','#b7e2be',q);
 g.save();g.translate(x,y);g.scale(scale,scale);
 // Angular succulent rosette, with a low profile beneath letter hit areas.
 for(let j=-2;j<=2;j++){const a=j*13,hh=18+10*(1-Math.abs(j)/3)+q*7;
  fill(g,'M0 1Q'+(a*.12)+' '+(-hh*.58)+' '+a+' '+(-hh)+'Q'+(a*.94+5)+' '+(-hh*.44)+' 0 1Z',j<0?color:tip);
 }
 if(q>.5){
  const c=gem[id%4];for(const side of [-1,1]){const xx=side*7,yy=-32-q*12;
   line(g,'M0 -5Q'+(side*11)+' -22 '+xx+' '+yy,color,1.4);
   fill(g,'M'+(xx-7)+' '+yy+'Q'+xx+' '+(yy-12)+' '+(xx+7)+' '+yy+'Q'+xx+' '+(yy+5)+' '+(xx-7)+' '+yy+'Z',c);
  }
 }
 g.restore();
}
function windTree(g,x,y,id,stage){
 const q=clamp((stage-2-id%4)/6,0,1),h=42+q*27,c=gem[id%4];
 g.save();g.translate(x,y);const sign=id%2?-1:1;g.scale(sign,1);
 // Bizarre desert flora: re-curved stems, long wind combed leaves, and
 // pendulous translucent blossoms. They are part of the landscape.
 fill(g,'M-6 0Q-2 -22 5 -37Q13 -50 5 -62Q28 -50 19 -31Q9 -15 8 0Z',rgb('#86706f','#8ca795',q));
 for(let j=0;j<4;j++){
  const yy=-12-j*11,xx=5+j*2,w=18+j*6;
  fill(g,'M'+xx+' '+yy+'Q'+(xx+w*.7)+' '+(yy-25)+' '+(xx+w)+' '+(yy-12)+'Q'+(xx+w*.6)+' '+(yy+3)+' '+xx+' '+yy+'Z',rgb('#9e8376','#a7ca9f',q*.9));
  if(q>.25+j*.1){
   glow(g,xx+w*.82,yy-14,19,c,q*.18);
   fill(g,'M'+(xx+w*.82-4)+' '+(yy-12)+'q2 -9 8 -4q4 7 -3 13Z',c+'c8');
  }
 }
 g.restore();
}
const grove=[67,476,560,1032,1240,1453,1810,2050,2280];
const winds=[{x:735,y:1000,h:143},{x:1580,y:1000,h:165},{x:2110,y:1000,h:122}];
function windSculpture(g,a,id,stage){
 const {x,y,h}=a,c=gem[id%4];
 // Narrow stone spindle, roots anchored in sand; the wind sails above
 // this spindle are animated separately and unlock with word deposits.
 fill(g,poly([[x-23,y],[x-9,y-18],[x-7,y-h*.82],[x,y-h],[x+9,y-h*.75],[x+10,y-14],[x+22,y]]),'#7f5a71');
 fill(g,poly([[x-23,y],[x-9,y-18],[x-7,y-h*.82],[x,y-h],[x+2,y-14],[x-2,y]]),'#c79c88');
 if(stage>1+id*3){ellipse(g,x,y-h,5,7,c);glow(g,x,y-h,51,c,.33)}
}
// Wisps at multiple depths help the kite's altitude read as a real journey
// through atmospheric layers. The brightest cloud edges sit behind the shrine.
function highClouds(g,l,t,r,b,layer,stage){
 const q=stage/13,alpha=layer===1?'28':'38',baseColor=rgb('#d8b7c1','#f1d5ba',q)+alpha;
 for(let i=0;i<7;i++){
  const x=-260+i*448+(layer===1?140:0),y=-290+rand(711+i*14+layer)*330,w=180+rand(76+i)*180;
  if(!visible(x,w,l,r)||y<t-120||y>b+100)continue;
  const d='M'+(x-w)+' '+(y+22)+'Q'+(x-w*.52)+' '+(y-3)+' '+(x-w*.30)+' '+(y+2)+'Q'+(x-w*.13)+' '+(y-34)+' '+(x+w*.12)+' '+(y-5)+'Q'+(x+w*.41)+' '+(y-18)+' '+(x+w*.59)+' '+(y+5)+'Q'+(x+w*.86)+' '+(y+4)+' '+(x+w)+' '+(y+20)+'Q'+x+' '+(y+34)+' '+(x-w)+' '+(y+22)+'Z';
  fill(g,d,baseColor);
  line(g,'M'+(x-w*.8)+' '+(y+20)+'Q'+(x-w*.18)+' '+(y+8)+' '+(x+w*.31)+' '+(y+16),'#ffdfc442',2);
 }
}
function skyShrine(g,stage,l,t,r,b){
 const p=platforms[HIGH_ID],y=HIGH_Y,x=(p.a+p.b)/2,ready=stage>=2;
 if(p.b<l-80||p.a>r+80||y<-700&&y<t-230||y+250<t||y-205>b)return;
 // A wind-hewn island of layered strata gently narrows beneath its real
 // landing surface. A luminous spiral suspends it rather than a tall column.
 const d='M1110 '+y+'L1520 '+y+'Q1516 '+(y+45)+' 1471 '+(y+69)+'Q1440 '+(y+98)+' 1398 '+(y+109)+'Q1379 '+(y+142)+' 1333 '+(y+163)+'Q1281 '+(y+151)+' 1261 '+(y+124)+'Q1184 '+(y+108)+' 1179 '+(y+84)+'Q1124 '+(y+64)+' 1110 '+y+'Z';
 glow(g,x,y+89,178,'#d8d9b5',ready?.22:.07);
 fill(g,d,grad(g,0,y,0,y+165,[[0,'#d7af8e'],[.30,'#b17d80'],[.72,'#94728c'],[1,'#684f70']]));
 g.save();g.clip(new Path2D(d));
 fill(g,'M1350 '+y+'Q1418 '+(y+62)+' 1370 '+(y+162)+'H1540V'+y+'Z','#71546e72');
 for(let i=1;i<7;i++){
  const yy=y+i*25;
  line(g,'M1100 '+(yy-10)+'Q1230 '+(yy+25)+' 1360 '+(yy+2)+'T1540 '+(yy-5),i%2?'#f4c9a173':'#70526e60',i%2?2.8:1.6);
 }
 for(let i=0;i<6;i++){
  const xx=1205+i*43,yy=y+62+Math.sin(i*2)*16;
  fill(g,poly([[xx,yy-12],[xx+6,yy],[xx,yy+15],[xx-7,yy]]),ready?gem[i%4]+'91':'#96798b');
 }
 g.restore();
 // Keep the walkable top actual height; shallow carved stone cap.
 fill(g,'M1110 '+y+'H1520L1511 '+(y+9)+'Q1320 '+(y+17)+' 1119 '+(y+8)+'Z','#e8c59c');
 line(g,'M1110 '+y+'H1520',ready?'#fff0bb':'#e4c8a2',3);
 const side=[{xx:1160,h:102},{xx:1470,h:119}];
 for(let i=0;i<side.length;i++){
  const a=side[i],z=a.xx,h=a.h,cs=gem[i+1];
  // Carved tapered steles are grounded in the shrine and frame the letter.
  fill(g,poly([[z-22,y],[z-15,y-h*.72],[z-9,y-h],[z+10,y-h],[z+18,y-h*.74],[z+22,y]]),'#876379');
  fill(g,poly([[z-22,y],[z-15,y-h*.72],[z-9,y-h],[z+3,y-h],[z+6,y]]),'#ca9d89');
  fill(g,poly([[z,y-h+16],[z+7,y-h+30],[z,y-h+44],[z-7,y-h+30]]),ready?cs:'#b09091');
  if(ready)glow(g,z,y-h+29,52,cs,.32);
  line(g,'M'+(z-13)+' '+(y-17)+'h26','#f1caa791',3);
  for(let j=1;j<=2;j++)line(g,'M'+(z-8)+' '+(y-20-j*18)+'q8 -7 16 0','#d4b8a774',1.8);
 }
 // The old wind sanctuary's crescent crown, hollow rather than a solid
 // door; the player can run across the full, unobstructed ledge.
 g.save();g.translate(x-12,y-90);
 line(g,'M-104 11Q-81 -59 -37 -103Q0 -130 38 -103Q83 -60 104 11','#936f86',11);
 line(g,'M-104 8Q-79 -60 -37 -107Q0 -134 38 -107Q80 -63 104 8','#e6c29e',5.5);
 for(let j=-2;j<=2;j++){
  const xx=j*30,yy=-117+Math.abs(j)*16;
  fill(g,poly([[xx,yy-5],[xx+4,yy+2],[xx,yy+9],[xx-4,yy+2]]),ready?'#c2f0d3':'#c0a5a5');
 }
 if(ready){glow(g,0,-63,75,'#b8e8d7',.22)}
 fill(g,poly([[0,-88],[10,-66],[0,-39],[-10,-66]]),ready?'#ddf2c1':'#b49da7');
 g.restore();
 grass(g,1133,y,.88,18,stage);grass(g,1492,y,1,20,stage);
}
function createScenery(){
 return Object.assign(function(g,layer,l,t,r,b,stage=0){
  if(layer===0){sky(g,l,t,r,b,stage);return}
  if(layer<=2){duneSilhouette(g,l,r,layer,stage);highClouds(g,l,t,r,b,layer,stage);return}
  sandHills(g,l,r,stage);
  for(const [i,s] of [[98,118,278],[785,165,350],[1478,190,390],[2240,125,244]].entries())if(visible(s[0],s[1]*1.4,l,r))buriedTemple(g,s[0],1000,s[1],s[2],i,stage);
  // Both ends of each terrace are integrated with its lower neighbour.
  for(const [id,p] of platforms.entries()){
   if(id===0||id===HIGH_ID||p.a>r+80||p.b<l-80)continue;
   const len=p.b-p.a,natural=[1,2,4,6,8,10,12,13,15,16,17,18].includes(id),positions=natural?[.5]:len>280?[.24,.78]:[.5];
   for(const k of positions){
    const x=mix(p.a,p.b,k),top=height(p,x);
    const bw=baseFor(p,x,id,top);if(natural)windRock(g,x,top,bw,clamp(len*.34,36,118),id,stage);else support(g,x,top,bw,clamp(len*(positions.length===1?.34:.12),23,65),id,stage);
   }
  }
  sandFloor(g,l,r,stage);
  for(const [id,p] of platforms.entries())if(id&&id!==HIGH_ID&&p.a<=r+45&&p.b>=l-45)mesaShelf(g,p,id,stage);
  for(const [id,x] of grove.entries())if(visible(x,65,l,r)){
   if(id%3===0)windTree(g,x,999,id,stage);else grass(g,x,999,.8+rand(id)*.5,id,stage);grass(g,x+14,999,.55,id+4,stage);
  }
  for(const [id,p] of platforms.entries())if(id&&id!==HIGH_ID&&p.b-p.a>200){
   const x=p.b-36;if(visible(x,44,l,r))grass(g,x,height(p,x),.62,id+12,stage)
  }
  for(const [id,a] of winds.entries())if(visible(a.x,80,l,r))windSculpture(g,a,id,stage);
  skyShrine(g,stage,l,t,r,b);
 },{coverNear:()=>false,actorForeground:()=>{}});
}
let hits=[],actions=new Map(),clock=0;
function sandRay(g,x,y,t,c,age){
 const tap=age>=0&&age<1150?Math.sin(age/1150*Math.PI):0;
 g.save();g.translate(x,y-tap*36);g.rotate(Math.sin(t/500)*.11);const flap=.55+.4*Math.sin(t/160);
 // A wind ray: fins fold independently while the long tail sails behind.
 glow(g,0,-1,24,c,.22+tap*.25);
 for(const s of [-1,1]){
  g.save();g.scale(s,flap);
  fill(g,'M1 0Q4 -8 18 -12Q31 -15 27 -6Q21 6 4 7Z',c+'cf');
  line(g,'M3 -2Q12 -5 22 -7','#ffeed28f',1);
  g.restore();
 }
 fill(g,'M-8 0Q-6 -9 4 -7Q13 -3 7 3Q1 9 -7 4Z','#ad8d84');
 ellipse(g,5,-3,2.2,2.2,'#40384f');ellipse(g,5.5,-3.7,.6,.6,'#fff3d3');
 line(g,'M-6 2Q-17 9 -23 '+(Math.sin(t/180)*5+4)+'T-39 4',c+'aa',1.7);
 g.restore();
}
function desertBeetle(g,x,y,t,c,age,flip){
 const tap=age>=0&&age<1000?Math.sin(age/1000*Math.PI):0;
 g.save();g.translate(x,y-tap*15);g.scale(flip,1);const step=Math.sin(t/90)*3;
 for(let j=0;j<3;j++)for(let s of [-1,1])line(g,'M'+(-10+j*7)+' -7q'+(s*4+step)+' 8 '+s*6+' 7','#634e60',1.9);
 fill(g,'M-15 -7Q-18 -21 -2 -23Q13 -20 14 -7Q5 2-15 -7Z','#7c6672');
 fill(g,'M-13 -8Q-15 -19 -2 -21Q11 -19 12 -8Q4 -1-13 -8Z',c+'b8');
 line(g,'M-4 -21q8 6 6 16','#f9e5a6a0',1.2);
 ellipse(g,13,-10,5,5,'#ac9a8c');ellipse(g,15,-11,1.5,1.8,'#45374d');ellipse(g,15.4,-11.6,.5,.5,'#fffccd');
 line(g,'M14 -14q2 -4 5 -5','#8a7774',1.1);g.restore();
}
// A living glider-kite. The feet-level wooden sling is drawn beneath the
// Bunny Fox sprite, and two sagging ropes attach it to the canopy. Fluttering
// linen tails and wind ribbons make the lift read differently from a jump.
function drawKite(g,x,y,t,{active=false,direction=1,progress=0,unlocked=true}={}){
 const clock=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:t;
 const sway=Math.sin(clock/530)*(active?9:5),bob=active?Math.sin(clock/390)*2.6:Math.sin(clock/430)*4;
 const lift=active?127+Math.sin(Math.PI*progress)*25:113+bob,lean=active?direction*(9+Math.sin(clock/550)*4):sway;
 const ky=-lift;
 g.save();g.translate(x,y);
 if(unlocked){
  glow(g,lean,ky,85,'#d7eec1',.14+(active?.15:.03));glow(g,0,-5,45,'#f7ddac',active?.16:.27);
  if(active)for(let j=0;j<6;j++){
   const drift=(progress*90+j*31)%110,yy=(direction>0?1:-1)*(16+j*19)+Math.sin(clock/350+j)*5,dx=-55+(j%2)*12;
   g.globalAlpha=(1-drift/130)*.38;line(g,'M'+(dx-drift*.3)+' '+(yy+10)+'Q'+(-16)+' '+(yy-16)+' '+(50+drift*.35)+' '+yy,j%2?'#d3f2ca':'#f2d0a3',2+j*.14);
  }
  g.globalAlpha=1;
 }
 // A tiny bronze-and-wood saddle rests at dock level until boarded;
 // no collision change is implied by the art beyond the engine lift edge.
 fill(g,'M-29 -6Q-24 1 0 4Q24 1 29 -6L27 -10H-27Z','#72566e');
 fill(g,'M-27 -10Q0 -7 27 -10L22 -5Q0 -2 -22 -5Z','#e8bf91');
 line(g,'M-25 -7Q0 -4 25 -7','#ffeece',1.2);
 const rope=unlocked?'#f1d9ae':'#ae8e8a';
 for(const side of [-1,1]){
  const qx=lean+side*33;
  line(g,'M'+side*24+' -6Q'+(side*34+lean*.4)+' '+(-lift*.49)+' '+qx+' '+(ky+8),rope,2.0);
  line(g,'M'+side*24+' -6Q'+(side*20+lean*.51)+' '+(-lift*.46)+' '+(lean+side*13)+' '+(ky+33),rope+'c0',1.1);
 }
 g.save();g.translate(lean,ky);g.rotate((lean*.003)+Math.sin(clock/710)*.035);
 const ivory=unlocked?'#f8e1af':'#bca596',green=unlocked?'#83c5ba':'#8e9295',rose=unlocked?'#d6a3b0':'#a18e9c';
 // A diamond-shaped sail with Morrowind-like wing bends, stitched facets,
 // and a tiny golden spindle, held by curved spars rather than a circle.
 const tip=Math.sin(clock/200)*3;
 fill(g,'M0 -51Q22 -31 65 '+(-4-tip)+'Q44 4 29 23L0 40L-29 23Q-44 4 -65 '+(-4+tip)+'Q-22 -31 0 -51Z','#77586f');
 fill(g,'M0 -48Q21 -29 60 '+(-4-tip)+'Q37 1 28 21L0 36Z',green);
 fill(g,'M0 -48L0 36L-28 21Q-37 1 -60 '+(-4+tip)+'Q-21 -29 0 -48Z',ivory);
 fill(g,'M0 -48Q20 -26 59 '+(-4-tip)+'L13 4Z','#b7e3cb');
 fill(g,'M0 -48Q-20 -26 -59 '+(-4+tip)+'L-13 4Z','#fceecd');
 fill(g,'M-60 -4Q-37 2 -28 21L0 36L-13 4Z',rose);
 fill(g,'M60 -4Q37 2 28 21L0 36L13 4Z','#b4c4ba');
 line(g,'M-59 '+(-4+tip)+'Q0 7 59 '+(-4-tip),'#fff5d9b5',2);
 line(g,'M0 -47L0 35','#a37b82',2.2);
 line(g,'M-27 21L0 5 27 21','#f7dfb6',1.4);
 fill(g,poly([[0,-11],[8,5],[0,18],[-8,5]]),'#f6df9f');
 if(unlocked)glow(g,0,4,38,'#f7e9bb',.42);
 // Independent silk pennants whip behind each wing and trailing keel.
 for(const side of [-1,1]){
  g.save();g.scale(side,1);let a=Math.sin(clock/150+side*2)*9,b=Math.cos(clock/230+side)*12;
  fill(g,'M47 3Q'+(66+a)+' 17 '+(56+b)+' 31Q'+(48+b)+' 49 '+(68+a)+' 58Q'+(55+b)+' 48 '+(52+b)+' 29Q'+(59+a)+' 17 42 5Z',side===1?'#e7b2b8':'#b9dbbd');
  g.restore()
 }
 line(g,'M0 34Q'+(Math.sin(clock/270)*16)+' 47 '+(Math.sin(clock/190)*10)+' 62','#e5cfaa',2.5);
 g.restore();
 g.restore();
}
function drawLifts(g,stage,t,cx,cy,w,h,state={}){
 const m=120,vis=(x,y)=>x>=cx-m&&x<=cx+w+m&&y>=cy-m&&y<=cy+h+240;
 const opened=!!state.unlocked;
 if(state.active&&state.id===0){if(vis(state.x,state.y))drawKite(g,state.x,state.y,t,{active:true,direction:state.direction,progress:state.progress,unlocked:true});return}
 const l=lifts[0],a=height(platforms[l.a],l.ax),b=height(platforms[l.b],l.bx);
 if(vis(l.ax,a))drawKite(g,l.ax,a,t,{unlocked:opened});
 if(opened&&vis(l.bx,b))drawKite(g,l.bx,b,t+571,{unlocked:true});
}
function drawLife(g,stage,t,cx,cy,w,h){
 clock=t;hits=[];const tt=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches?0:t;
 const vis=(x,y,m=70)=>x>=cx-m&&x<=cx+w+m&&y>=cy-m&&y<=cy+h+m;
 // Dust follows the sinuous wind streams at all ages. As the world comes
 // alive the dust itself becomes pale golden firefly-like particles.
 for(let i=0;i<54;i++){
  let x=(tt*(.009+rand(i+6)*.035)+rand(i*17+5)*W)%W,y=(rand(i*13+6)*1040)+Math.sin(tt/1300+i)*9;
  if(!vis(x,y,18))continue;
  g.globalAlpha=.13+.25*rand(i+23)+stage*.012;
  let c=stage>7?gem[i%4]:'#f5cfaf';line(g,'M'+x+' '+y+'q8 -3 '+(12+rand(i)*10)+' 0',c,1.1+rand(i));
 }
 g.globalAlpha=1;
 for(const [i,a] of winds.entries()){
  if(!vis(a.x,a.y-a.h,80))continue;
  const c=gem[i%4],cy=a.y-a.h,pulse=.8+.2*Math.sin(tt/290+i),active=stage>1+i*3;
  // Folded metal petals catch wind and spin. The once-dormant central
  // aperture glows more brightly after each restored word.
  g.save();g.translate(a.x,cy);g.rotate(tt*.0016*(active?1:.30)+i);
  for(let j=0;j<3;j++){
   g.save();g.rotate(j*TAU/3);
   fill(g,'M0 -2Q9 -25 32 -32L49 -24Q32 -17 3 4Z','#734e69');
   fill(g,'M3 -3Q12 -23 35 -28L45 -24Q28 -16 4 2Z',active?rgb('#c6aa96',c,.67):'#b89687');
   line(g,'M5 -2Q19 -19 37 -26','#fff0d58a',1);g.restore();
  }
  ellipse(g,0,0,5.5,5.5,active?c:'#d7c1a0');g.restore();
  if(active)glow(g,a.x,cy,64,c,.22*pulse);
  if(stage>6){
   const q=tt*.025%90,yy=cy+60-q;g.globalAlpha=(1-q/90)*.4;
   line(g,'M'+(a.x-80)+' '+yy+'q80 -40 160 -8',c,2);g.globalAlpha=1;
  }
 }
 const beetles=[{x:578,y:1000},{x:1330,y:1000},{x:2020,y:1000}];
 for(const [i,a] of beetles.entries()){
  if(stage<2+i)continue;
  const x=a.x+Math.sin(tt/1470+i)*38,age=clock-(actions.get('b'+i)??-1e9);
  if(!vis(x,a.y))continue;
  desertBeetle(g,x,a.y,tt,gem[(i+1)%4],age,Math.cos(tt/1470+i)>0?1:-1);hits.push({id:'b'+i,x,y:a.y-14});
 }
 if(stage>4)for(let i=0;i<Math.min(5,Math.floor(stage/2));i++){
  const x=270+i*426+Math.sin(tt/2400+i)*105,y=440+Math.cos(tt/1360+i)*110+i%2*88;
  if(!vis(x,y))continue;const age=clock-(actions.get('r'+i)??-1e9);
  sandRay(g,x,y,tt+i*170,gem[i%4],age);hits.push({id:'r'+i,x,y});
 }
}
function interactLife(x,y){const hit=hits.find(h=>Math.hypot(x-h.x,y-h.y)<29);if(!hit)return false;actions.set(hit.id,clock);return true}
function resetLife(){hits=[];actions.clear()}
function missionGrowth(stage){
 return '<g class="mission-growth" aria-hidden="true">'+Array.from({length:Math.min(13,stage)},(_,i)=>{
  const a=Math.PI*(.12+.76*i/12),x=180+Math.cos(a)*143,y=175+Math.sin(a)*86,c=gem[i%4];
  return '<g class="'+(i===stage-1?'forest-growth-fresh':'')+'" transform="translate('+x+' '+y+') rotate('+(-30+i*5)+')"><path d="M0 2q13 -3 17 -14q-16 -2 -17 14Z" fill="'+c+'" opacity=".85"/><path d="M0 2Q3 -7 13 -11" fill="none" stroke="#815f75" stroke-width=".8"/><circle cx="0" cy="-3" r="8" fill="'+c+'" opacity=".1"/></g>'
 }).join('')+'</g>';
}
function drawPortal(g,t,stage,ready,word){
 const c=gem[Math.floor(stage/3)%4],pulse=.86+.14*Math.sin(t/630);
 g.save();g.translate(300,1000);glow(g,0,-89,170,c,(ready?.60:.22+stage*.015)*pulse);
 // The Wind Gate is a sand-worn circular wheel on a grounded plinth,
 // with the glowing mechanism recessed into the masonry.
 fill(g,'M-87 0L-78 -18 -68 -18 -64 -46 -56 -59Q-86 -137 -34 -170Q0 -191 35 -170Q86 -137 56 -59L64 -46 68 -18 78 -18 87 0Z','#68495f');
 fill(g,'M-78 -4L-69 -16 -64 -16 -58 -49Q-78 -136 -30 -165Q0 -183 30 -165Q78 -136 58 -49L64 -16 69 -16 78 -4Z',grad(g,-70,-90,70,-90,[[0,'#e8bb92'],[.4,'#d3a17e'],[.65,'#ad7b79'],[1,'#856178']]));
 ellipse(g,0,-94,60,67,'#6d4f6a');ellipse(g,0,-94,48,55,'#211f37');
 for(let i=0;i<12;i++){
  const a=i*TAU/12,xx=Math.cos(a)*54,yy=-94+Math.sin(a)*61;g.save();g.translate(xx,yy);g.rotate(a+Math.PI/2);
  fill(g,poly([[0,-7],[4,-2],[3,4],[-3,4],[-4,-2]]),stage>i||ready?gem[i%4]:'#71566a');line(g,'M0 -7L4 -2 3 4','#f9dfb55e',.9);g.restore();
 }
 g.save();let aperture=new Path2D();aperture.ellipse(0,-94,46,53,0,0,TAU);g.clip(aperture);
 let portal=grad(g,0,-145,0,-43,[[0,ready?c+'bd':'#7f648979'],[.4,'#54445e'],[1,'#24233b']]);g.fillStyle=portal;g.fillRect(-49,-149,98,109);
 for(let i=0;i<6;i++){
  const y=-150+(t*.035+i*20)%112;g.globalAlpha=.12+stage*.015+(ready?.2:0);line(g,'M-48 '+y+'Q-12 '+(y-18)+' 0 '+y+'T48 '+(y-1),c,3.8);
 }g.globalAlpha=1;
 g.restore();
 if(ready){g.fillStyle='#fff6dc';g.shadowColor=c;g.shadowBlur=9;g.font='600 22px Poppins,sans-serif';g.textAlign='center';g.fillText(word,0,-87);g.shadowBlur=0}
 fill(g,poly([[-83,0],[-75,-11],[75,-11],[83,0]]),'#d1a18a');line(g,'M-70 -9h140','#ffe2bc',2);
 g.restore()
}
export const duneWorld={platforms,links,height,locations,lifts,wordOrbs,drawLifts,minY:-690,growth,skyTop:'#443955',skyMiddle:'#a66c82',
 sky:stages.map(t=>rgb('#aa8290','#ffd09d',t)),
 skyTopStages:stages.map(t=>rgb('#393451','#5d4a76',t)),
 skyMiddleStages:stages.map(t=>rgb('#956b87','#c990a3',t)),
 createScenery,drawLife,interactLife,resetLife,missionGrowth,drawPortal
};
// Realm-specific story captions pair with the shared Turtle King spoken
// instruction. Recorded word prompts continue to drive the hunt.
export const DUNE_INTRO=[
 {en:'The wind has stopped in the shifting dunes. Find the lost words to awaken the wind gate.',ko:'모래 언덕의 바람이 멈췄어요. 잃어버린 단어를 찾아 바람의 문을 깨워 주세요.',from:[350,840],to:[1150,530],ms:5200},
 {en:'Find the letters, build the words, and bring them to the living gate.',ko:'글자를 찾아 단어를 만들고 살아 있는 문으로 가져오세요.',from:[1250,620],to:[300,890],ms:5300,audio:'https://get-audio-urls.willena.workers.dev/audio/game_voice_pigfish_adventures_4320a08df4e87de0247cd9b9589fda22e57dedf7.mp3'}
];
export const DUNE_END=[
 {en:'The wind is singing again! The sleeping desert is alive with magic.',ko:'다시 바람이 노래해요! 잠들었던 사막에 마법이 피어났어요.',from:[310,850],to:[1330,-420],ms:4800}
];


