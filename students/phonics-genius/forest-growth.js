// Botanical artwork for Sleeping Forest. Growth is a collection of anchored
// vector plants, never scattered screen-space ellipses. It is rendered into
// the same cached world tiles as the wood and stone underneath it.
const PI=Math.PI,TAU=PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const random=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453123;return x-Math.floor(x)};
const pick=(a,n)=>a[Math.floor(random(n)*a.length)];
const within=(o,l,t,r,b)=>o.x+o.radius>=l&&o.x-o.radius<=r&&o.y+o.radius>=t&&o.y-o.radius<=b;
const greens=['#668c71','#779d76','#8bb584','#a3bd82','#617f6d'];
const lightGreens=['#9fbb83','#b1c994','#93b27d'];
const autumn=['#d9798c','#ed9b65','#eeb4bd','#b85e76','#c78969','#8bb584'];
const bloomColors=['#f6c4dc','#dca6aa','#f1bba9','#e3dbb3','#b8cccf'];
const path=d=>new Path2D(d);
function drawPath(g,d,fill){g.fillStyle=fill;g.fill(path(d))}
function stroke(g,d,color,width){g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke(path(d))}
// Colour is introduced by individual leaves, not a sudden recolour of every tree.
function palette(stage,seed){
 const warm=[0,0,0,0,0,0,0,0,0,0,0,.27,.60,.88][stage]||0;
 return pick(random(seed+112)<warm?autumn:greens,seed)
}
// Curved, asymmetrical pointed leaves with a central vein. The base is the
// exact endpoint of its petiole. Never draw an unattached leaf.
function leaf(g,x,y,angle,length,width,stage,seed,veins=true){
 const col=palette(stage,seed);
 g.save();g.translate(x,y);g.rotate(angle);
 const bend=(random(seed+4)-.5)*length*.28;
 const outline=path(`M0 0 C${-width*.9} ${-length*.27} ${-width*.86+bend} ${-length*.68} ${bend} ${-length} Q${width*.95+bend} ${-length*.63} ${width*.67} ${-length*.32} Q${width*.22} ${-length*.12} 0 0Z`);
 g.fillStyle=col;g.fill(outline);
 // One low-contrast, shaded facet provides depth without a glossy highlight.
 g.fillStyle='#304b5b25';g.fill(path(`M0 0 Q${width*.67} ${-length*.31} ${bend} ${-length} Q${width*.95+bend} ${-length*.63} ${width*.67} ${-length*.32} Q${width*.22} ${-length*.12} 0 0Z`));
 if(veins&&length>=10)stroke(g,`M0 0Q${bend*.12} ${-length*.44} ${bend} ${-length*.87}`,stage>=11?'#785d6577':'#cad4a76b',Math.max(.65,length*.05));
 g.restore();
}
function petalFlower(g,x,y,size,seed,open){
 g.save();g.translate(x,y);g.rotate(random(seed)*.9-.45);
 const color=pick(bloomColors,seed);
 if(!open){
  // A folded bud and two little calyx blades grow from the stem.
  drawPath(g,`M0 2Q${-size*.65} ${-size*.24} ${-size*.35} ${-size*.85} Q0 ${-size*1.15} ${size*.35} ${-size*.85} Q${size*.7} ${-size*.24} 0 2Z`,color);
  drawPath(g,`M0 2Q${-size*.65} ${-size*.08} ${-size*.6} ${-size*.48}L0 0L${size*.54} ${-size*.47}Q${size*.52} 0 0 2Z`,'#6d957b');
 }else{
  // Petals share a center and overlap. No perfect circle "confetti".
  for(let i=0;i<5;i++){g.save();g.rotate(i*TAU/5);drawPath(g,`M0 1C${-size*.53} ${-size*.22} ${-size*.6} ${-size*.77} ${-size*.31} ${-size*.98}Q0 ${-size*1.14} ${size*.36} ${-size*.91}C${size*.66} ${-size*.55} ${size*.46} ${-size*.14} 0 1Z`,color);g.restore()}
  g.beginPath();g.arc(0,0,size*.23,0,TAU);g.fillStyle='#e5cba0';g.fill();g.beginPath();g.arc(-size*.06,-size*.06,size*.08,0,TAU);g.fillStyle='#f2e4c0';g.fill();
 }
 g.restore();
}
// A leafy stem with a curving main axis. Petioles grow from nodes along it,
// not from independent random positions. Stage 3+ keeps those same plants.
function shoot(g,x,y,ang,len,seed,stage,{flower=false,small=false}={}){
 const strength=.62+stage*.035+(stage>=10?.08:0);
 const L=len*strength,bend=(random(seed+8)-.5)*L*.64;
 const at=u=>({x:bend*u*u,y:-L*u});
 g.save();g.translate(x,y);g.rotate(ang);
 stroke(g,`M0 0Q0 ${-L*.52} ${bend} ${-L}`,'#567362',small?1.25:Math.max(1.4,L*.038));
 const count=stage<5?3:stage<7?4:stage<10?6:stage<13?7:8;
 for(let i=0;i<count;i++){
  const u=.20+i*.10+(random(seed+i+3)-.5)*.025,p=at(u),side=(i+(seed%2))%2?1:-1;
  const size=L*(small?.24:.34)*(1-u*.24)*(.86+random(seed+10+i)*.38);
  const bx=p.x+side*size*.18,by=p.y-size*.06;
  stroke(g,`M${p.x} ${p.y}Q${p.x+side*size*.09} ${p.y-1} ${bx} ${by}`,'#647f68',small?.8:1.1);
  leaf(g,bx,by,side*(.83+random(seed+20+i)*.76),size*(stage>=11?1.14:1),size*(.23+random(seed+31+i)*.08),stage,seed*3+i);
 }
 const tip=at(1);
 if(flower&&stage>=8)petalFlower(g,tip.x,tip.y,small?4.5:clamp(len*.13,5,11)*(stage>=13?1.24:1),seed+14,stage>=9);
 else leaf(g,tip.x,tip.y,Math.atan2(bend,L)*.6,L*.22,L*.075,stage,seed+40);
 g.restore();
}
// Low grass and fern fans hug the underlying walking surface. Hand-shaped
// blades are grouped into tiny tufts, so the edge is not one green fence.
function tuft(g,x,y,scale,seed,stage){
 g.save();g.translate(x,y+1);g.scale(scale,scale);
 const count=4+Math.floor(random(seed)*3);
 for(let i=0;i<count;i++){
  const dir=(i-(count-1)/2)*4,h=7+random(seed+i*5)*13,bend=dir*(.9+random(seed+i+20)*.3),base=(i-(count-1)/2)*1.05;
  drawPath(g,`M${base-1.2} 0 Q${bend*.23} ${-h*.58} ${bend} ${-h} Q${bend*.58+2.8} ${-h*.31} ${base+1.4} 0Z`,pick(i%3===0?lightGreens:greens,seed+i));
 }
 if(stage>=3&&random(seed+6)>.43){
  for(let j=0;j<3;j++){const ang=(j-1)*.58+(random(seed+j)-.5)*.24;shoot(g,0,0,ang,15+random(seed+j*7)*8,seed+j*17,stage,{small:true,flower:j===1&&random(seed+15)>.36})}
 }
 g.restore();
}
function fern(g,o,stage){
 // Three curved fronds branch from a single point in the soil.
 for(let k=0;k<3;k++)shoot(g,o.x,o.y+1,(k-1)*.70+(random(o.seed+k)-.5)*.3,o.len*(.77+random(o.seed+k*9)*.36),o.seed+k*19,stage,{small:true,flower:k===1&&o.flower});
}
// Sites corresponding to the *authored* twig tips in forest-scenery.js.
// The first coordinate is a real woody endpoint, not the center of a cloud.
// Secondary branches grow from the same point and overlap the original wood.
const canopySites=[
 [51,303,-.72,61],[76,297,-.27,50],[201,266,-.82,72],[249,280,.20,49],
 [413,114,-.94,76],[459,91,-.25,73],[661,268,.62,68],
 [619,393,-.66,54],[828,-35,-.85,75],[875,-17,.20,59],
 [1053,206,.82,84],[1294,-36,-.72,76],[1340,-47,.18,64],
 [1566,238,.75,81],[1857,59,-.82,76],[1914,80,-.08,65],
 [2078,277,.72,78],[2117,445,-.78,59]
];
// Ground clusters are arranged around actual roots and rubble, with clear
// spaces between. Exact Y=1000 is the unchanged collision surface.
// Real points on the curved silhouettes, between each woody tip and trunk.
// The secondary foliage makes growth follow the length of a bough, rather
// than appear as a bouquet stuck at its tip.
const twigNodes=[
 [94,384,-.8,35],[72,348,-1.12,39],[277,373,-.8,42],[244,330,-1.18,44],
 [496,190,-.95,46],[466,157,-.67,48],[611,373,.75,48],[639,330,.93,42],
 [674,458,-.72,36],[647,423,-1.07,38],[881,91,-.78,50],[850,33,-1.03,44],
 [984,315,.76,53],[1024,273,.92,47],[1362,57,-.67,48],[1321,8,-1.15,48],
 [1497,363,.81,45],[1539,312,1.06,50],[1922,185,-.61,45],[1890,136,-.95,42],
 [2032,381,.84,46],[2062,342,1.13,43],[2174,532,-.69,38],[2145,485,-1.12,38]
];
const rootBeds=[34,64,86,137,158,186,244,267,297,337,351,402,454,485,517,565,598,646,676,719,748,789,829,859,902,938,982,1015,1068,1103,1150,1196,1240,1290,1332,1369,1417,1467,1503,1530,1575,1615,1664,1705,1738,1786,1831,1858,1893,1933,1979,2024,2070,2110,2148,2191,2240,2281];
export function createForestGrowth(P,height,limbs,ruins,organicItems){
 const ground=[],surface=[],canopy=[],vines=[];
 for(let i=0;i<rootBeds.length;i++){
  const x=rootBeds[i],seed=97+i*31;
  ground.push({x,y:1000,scale:.52+random(seed)*.60,seed,radius:34});
  if(i%3===0)ground.push({x:x+11,y:1000,scale:.39+random(seed+6)*.42,seed:seed+11,radius:28});
  if(i%4===1)ground.push({x:x+8,y:1000,len:24+random(seed+1)*11,seed:seed+5,radius:49,fern:true,flower:i%3===1});
 }
 for(const [id,d] of Object.entries(limbs)){
  const p=P[id],span=p.b-p.a,seed=702+Number(id)*131;
  // Sparse moss/grass in small colonies aligned to the real top profile.
  const positions=span>300?[.13,.29,.61,.83]:span>150?[.21,.69]:[.36];
  positions.forEach((u,i)=>{const xx=p.a+span*(u+(random(seed+i)-.5)*.06);surface.push({x:xx,y:height(p,xx),scale:.45+random(seed+i*7)*.47,seed:seed+17*i,radius:35})});
  // Small woody shoots grow from the free ends, angled AWAY from the path.
  // A broad branch can support a second tiny plant near its tip.
  const join=clamp((d.join-p.a)/span,0,1),tips=join>.70?[.07]:join<.3?[.93]:[.07,.93];
  tips.forEach((u,i)=>{
   const xx=p.a+span*u,dir=u<.5?-1:1,y=height(p,xx)+2;
   surface.push({x:xx,y,seed:seed+i*47,radius:70,shoot:true,ang:dir*(.8+random(seed+i)*.30),len:span>260?43:28,flower:(Number(id)+i)%2===0});
  });
 }
 for(const [id,o] of Object.entries(ruins)){
  const p=P[id],seed=1800+Number(id)*101;
  // Vegetation emerges from the masonry seam and from the floor at the pier.
  for(const u of [.06,.89]){const x=p.a+(p.b-p.a)*u;surface.push({x,y:p.y,seed:seed+Math.round(u*100),scale:.58,radius:32})}
  const [L,, ,R]=o.legs;
  vines.push({x:L+12,y:o.base,top:p.y+16,side:1,seed,radius:o.base-p.y+50});
  if(Number(id)===4||Number(id)===8||Number(id)===10)vines.push({x:R-10,y:o.base,top:p.y+37,side:-1,seed:seed+19,radius:o.base-p.y+50});
 }
 canopySites.forEach(([x,y,ang,len],i)=>canopy.push({x,y,ang,len,seed:4101+i*43,radius:len*2.0+35,fromStage:4}));
 twigNodes.forEach(([x,y,ang,len],i)=>canopy.push({x,y,ang,len,seed:6101+i*53,radius:len*2.0+35,fromStage:5,secondary:true}));
 // Drooping shoots emerge from the actual curved underside of long boughs.
 // The branch is painted in front of their bases, just as real bark would
 // partially hide the start of a hanging plant.
 for(const o of organicItems){
  if(o.span<220)continue;
  const positions=o.d.join>o.p.a+o.span*.6?[.22,.43]:[.60,.80];
  positions.forEach((u,i)=>{const x=o.p.a+o.span*u,y=o.top(u)+o.depth(u)-3,seed=8100+o.id*163+i*41;canopy.push({x,y,ang:PI+(i%2?-.35:.48),len:34+random(seed)*14,seed,radius:90,fromStage:7,secondary:true,hanging:true})});
 }
 function drawVine(g,o,stage){
  const f=[0,0,0,0,0,0,.42,.58,.72,.83,.93,1,1,1][stage]||0,H=(o.y-o.top)*f;
  if(H<1)return;
  const pos=u=>({x:o.x+o.side*(14*Math.sin(u*H/49)+8*Math.sin(u*H/87)),y:o.y-H*u});
  const stem=new Path2D();for(let i=0;i<=Math.ceil(H/6);i++){const p=pos(i/Math.ceil(H/6));if(i===0)stem.moveTo(p.x,p.y);else stem.lineTo(p.x,p.y)}
  g.strokeStyle='#577763';g.lineWidth=2.6;g.lineCap='round';g.stroke(stem);
  for(let i=0,n=Math.floor(H/22);i<n;i++){const u=(i+.6)/(n+.3),p=pos(u),side=(i%2?1:-1),l=13+random(o.seed+i)*9,bx=p.x+side*4,by=p.y-3;
   stroke(g,`M${p.x} ${p.y}L${bx} ${by}`,'#698c71',1.1);
   leaf(g,bx,by,side*(1.05+random(o.seed+i)*.52),l,l*.29,stage,o.seed+i);
   if(stage>=7&&i%3===0){const xx=p.x-side*3,yy=p.y-5;stroke(g,`M${p.x} ${p.y}L${xx} ${yy}`,'#698c71',.9);leaf(g,xx,yy,-side*.92,l*.68,l*.23,stage,o.seed+i+40)}
   if(stage>=8&&i%5===2){const q=pos(Math.min(1,u+.015));stroke(g,`M${q.x} ${q.y}q${side*4} -8 ${side*9} -9`,'#698c71',1.1);petalFlower(g,q.x+side*9,q.y-9,5,o.seed+i+23,stage>=9)}
  }
 }
 return {
  // Vines in the masonry layer are covered naturally by roots and trunks.
  stone(g,stage,l,t,r,b){if(stage<6)return;for(const o of vines)if(o.x+45>=l&&o.x-45<=r&&o.y>=t&&o.top<=b)drawVine(g,o,stage)},
  // Leaves on pre-existing twigs paint behind the playable branches. Multiple
  // shots fork from a common woody attachment and read as a small canopy.
  canopy(g,stage,l,t,r,b){if(stage<4)return;for(const o of canopy){if(stage<o.fromStage||!within(o,l,t,r,b))continue;
   const count=o.secondary?(stage<7?1:stage<10?2:stage<13?3:4):(stage<5?1:stage<7?2:stage<10?3:stage<12?4:stage<13?5:6);
   for(let j=0;j<count;j++){
    const spread=[0,-.46,.46,-.92,.92,-1.25][j],ang=o.ang+spread,len=o.len*(.62+random(o.seed+j)*.43);
    shoot(g,o.x,o.y,ang,len,o.seed+j*29,stage,{flower:(o.hanging?j===0:j%3===1)});
   }
  }},
  surface(g,stage,l,t,r,b){if(!stage)return;
   for(const o of [...ground,...surface]){if(!within(o,l,t,r,b))continue;
    if(o.shoot){if(stage>=5)shoot(g,o.x,o.y,o.ang,o.len,o.seed,stage,{flower:o.flower})}
    else if(o.fern){if(stage>=3)fern(g,o,stage)}
    else {
     // Moss clings to the actual collision contour. At stage two grasses
     // push through it; later flowers grow in the same clumps.
     const w=7+random(o.seed)*13, x=o.x,y=o.y;
     drawPath(g,`M${x-w} ${y+1}q${w*.36} -3 ${w*.62} -2 q${w*.42} -5 ${w*.75} -1 q${w*.4} -2 ${w*.63} 3 q${-w} 4 ${-2*w} 0Z`,pick(['#6f8670','#647c69','#81947b'],o.seed));
     if(stage>=2)tuft(g,x,y,o.scale,o.seed,stage);
     if(stage>=9&&random(o.seed+47)>.54)shoot(g,x,y,random(o.seed+2)*.56-.28,18+random(o.seed+13)*13,o.seed+47,stage,{small:true,flower:true});
    }
   }
  }
 };
}
// Local-space canopy accents for distant trees. They use the same twig
// endpoints but are intentionally low-contrast and substantially smaller.
const distantSites=[[[ -103,-527,-.65],[104,-617,.65]], [[-57,-651,-.50],[143,-469,.84]], [[-111,-496,-.70],[119,-714,.70]]];
export function distantGrowth(g,index,layer,stage,seed){
 if(stage<4)return;
 g.save();g.globalAlpha*=layer===0?.25:layer===1?.36:.46;
 for(const [x,y,ang] of distantSites[index]){
  const n=stage>=12?(layer===0?3:4):stage>=10?3:stage>=7?2:1;
  for(let j=0;j<n;j++)shoot(g,x,y,ang+(j-1)*.44,32+layer*6,seed+j*17,stage,{small:true});
 }
 g.restore();
}

// Small rooted shoots on the new foreground boughs, using the same stage
// palette and exact stem attachment method as the rest of the forest.
export function foregroundSprig(g,x,y,ang,len,stage,seed){
 if(stage>=5)shoot(g,x,y,ang,len,seed,stage,{small:true,flower:seed%3===1});
}

// The portal chambers use the same rooted botanical art as Sleeping Forest.
export {petalFlower as forestFlower,tuft as forestTuft,shoot as forestShoot};
