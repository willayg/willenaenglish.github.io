import {ISLANDS,BRIDGES,PORTAL_STOPS,bpoints} from './island-garden-data.js?v=sky1';
const TAU=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rnd=n=>{let z=Math.sin(n*27.191+19.73)*43758.5453;return z-Math.floor(z)};
const cAlpha=(c,a)=>c+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
const P=(g,body,c,stroke=null,width=1)=>{const p=new Path2D(body);g.fillStyle=c;g.fill(p);if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}};
const ellipse=(g,x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fillStyle=c;g.fill()};
const line=(g,pts,c,w=1)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.lineWidth=w;g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.stroke()};
const qcurve=(g,a,m,b,c,w)=>{g.beginPath();g.moveTo(a.x,a.y);g.quadraticCurveTo(m.x,m.y,b.x,b.y);g.strokeStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.stroke()};
const gradient=(g,x,y,x2,y2,stops)=>{const a=g.createLinearGradient(x,y,x2,y2);for(const [n,c] of stops)a.addColorStop(n,c);return a};
const glow=(g,x,y,r,c)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,cAlpha(c,.58));v.addColorStop(1,cAlpha(c,0));g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)};
function islandShape(r,frac=1,offset=0){
 const points=[];for(let i=0;i<36;i++){let a=i*TAU/36,k=1+.052*Math.sin(a*3+r.id)+.031*Math.sin(a*7+r.id*1.37);points.push({x:r.x+Math.cos(a)*r.rx*frac*k,y:r.y+Math.sin(a)*r.ry*frac*k+offset})}
 const p=new Path2D();for(let i=0;i<points.length;i++){let a=points[i],b=points[(i+1)%points.length],m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};i===0?p.moveTo(m.x,m.y):p.quadraticCurveTo(a.x,a.y,m.x,m.y)}p.quadraticCurveTo(points[0].x,points[0].y,(points[0].x+points[1].x)/2,(points[0].y+points[1].y)/2);p.closePath();return p
}
function drawWater(g,box,now){
 g.fillStyle=gradient(g,box.left,box.top,box.right,box.bottom,[[0,'#a7d8d3'],[.42,'#81c4c3'],[1,'#5eaaa9']]);g.fillRect(box.left,box.top,box.right-box.left,box.bottom-box.top);
 for(let yi=Math.floor((box.top-35)/38);yi<=Math.ceil(box.bottom/38);yi++)for(let xi=Math.floor((box.left-60)/81);xi<=Math.ceil(box.right/81);xi++){
  let seed=xi*17+yi*121,x=xi*81+(rnd(seed)-.5)*48,y=yi*38+(rnd(seed+7)-.5)*25+1.4*Math.sin(now*.001+seed),w=14+rnd(seed+3)*31;
  g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x,y-2,x+w/2,y);g.strokeStyle=seed%5===0?'#e9f4dba5':'#d8ede750';g.lineWidth=1.1;g.stroke();
 }
}
function islandWater(g,r,now){
 const p=islandShape(r,1.1,10);g.strokeStyle='#d7ecce88';g.lineWidth=2;g.stroke(p);
 const p2=islandShape(r,1.16,13);g.strokeStyle='#c7e7dc55';g.lineWidth=2;g.stroke(p2);
 ellipse(g,r.x,r.y+29,r.rx*1.08,r.ry*.99,'#3e8e9365');
 for(let j=0;j<12;j++){let a=rnd(r.id*123+j+71)*TAU,jitter=1.14+rnd(j+42)*.14,x=r.x+Math.cos(a)*r.rx*jitter,y=r.y+Math.sin(a)*r.ry*jitter+12;if(BRIDGES.some(b=>Math.hypot(b.a.x-x,b.a.y-y)<48||Math.hypot(b.b.x-x,b.b.y-y)<48))continue;let k=5+rnd(j+r.id)*5;ellipse(g,x,y,k,3.4,'#548b7a95');ellipse(g,x-1,y-1,k*.85,2.35,'#94bc86');line(g,[{x:x-1,y:y-1},{x:x+k*.6,y:y-3}],'#619a7a',.6);if(j%4===0){ellipse(g,x,y-4,2.8,3.3,'#e8acbc');ellipse(g,x+2,y-3,2.7,2,'#f3d9d6')}}
}
function drawBridge(g,b){
 const pts=bpoints(b);const offset=(oy)=>pts.map(p=>({x:p.x,y:p.y+oy}));const {a,m,b:z}=b;
 line(g,offset(18),'#356f7780',b.width+13);line(g,offset(10),'#7c8d8e',b.width+5);
 qcurve(g,a,m,z,'#aba69a',b.width+9);qcurve(g,a,m,z,'#e6d7bc',b.width+3);qcurve(g,a,m,z,'#f5e7ce',b.width-3);
 // Fine masonry joints aligned across the deck. Short rail edges read as stone,
 // not walls or raised obstacles: a clear uninterrupted traversable bridge.
 for(let i=1;i<pts.length-1;i+=2){let p=pts[i],v={x:pts[i+1].x-pts[i-1].x,y:pts[i+1].y-pts[i-1].y},n=Math.hypot(v.x,v.y);line(g,[{x:p.x-v.y/n*13,y:p.y+v.x/n*13},{x:p.x+v.y/n*13,y:p.y-v.x/n*13}],'#b6ad9966',1)}
 for(const sign of [-1,1]){let side=pts.map((p,i)=>{let a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy);return{x:p.x-dy/l*sign*17,y:p.y+dx/l*sign*17}});line(g,side,'#b1a491',2.5);line(g,side.map(p=>({...p,y:p.y-3})),'#f3e4c9',2)}
}
function lawn(g,r){
 let under=islandShape(r,1,25),top=islandShape(r,1,0);g.fillStyle='#829d8f';g.fill(under);
 // Rock faces along the visible rim, joined with one continuous cliff edge.
 for(let i=0;i<19;i++){let a=i*Math.PI/19,b=(i+1)*Math.PI/19;let k=1+.052*Math.sin(a*3+r.id)+.031*Math.sin(a*7+r.id*1.37),l=1+.052*Math.sin(b*3+r.id)+.031*Math.sin(b*7+r.id*1.37);let x=r.x+Math.cos(a)*r.rx*k,y=r.y+Math.sin(a)*r.ry*k,x2=r.x+Math.cos(b)*r.rx*l,y2=r.y+Math.sin(b)*r.ry*l;P(g,'M'+x+' '+y+' L'+x2+' '+y2+' L'+x2+' '+(y2+22+rnd(i+r.id)*4)+' L'+x+' '+(y+25)+'Z',i%3===0?'#6d9991':i%3===1?'#87a49a':'#9bada0')}
 g.fillStyle=gradient(g,r.x,r.y-r.ry,r.x,r.y+r.ry,[[0,r.light],[.55,r.green],[1,'#91b396']]);g.fill(top);g.strokeStyle='#b1cba0';g.lineWidth=2;g.stroke(top);
 g.save();g.clip(top);
 const inside=islandShape(r,.93,-1);g.strokeStyle='#f1f1c566';g.lineWidth=2;g.stroke(inside);
 // A ring of pale limestone paving and short spokes to every bridge.
 ellipse(g,r.x,r.y,r.rx*.52,r.ry*.42,'#b4bf9870');g.beginPath();g.ellipse(r.x,r.y,r.rx*.60,r.ry*.53,0,0,TAU);g.strokeStyle='#d6caa5';g.lineWidth=22;g.stroke();g.strokeStyle='#ede2bf';g.lineWidth=17;g.stroke();
 // Central paved open court: no collision obstacle. It doubles as a compass.
 ellipse(g,r.x,r.y,36,25,'#e2d3ad');ellipse(g,r.x,r.y,30,20,'#efe1bb');g.beginPath();g.ellipse(r.x,r.y,23,15,0,0,TAU);g.strokeStyle='#bcae8766';g.lineWidth=1;g.stroke();
 for(let i=0;i<8;i++){let a=i*TAU/8,x=r.x+Math.cos(a)*20,y=r.y+Math.sin(a)*12;line(g,[{x:r.x,y:r.y},{x,y}],'#bcae8766',.9)}
 for(const p of r.stops){let a={x:r.x,y:r.y},end=p.approach,m={x:(a.x+end.x)*.5+(end.y-a.y)*.06,y:(a.y+end.y)*.5};qcurve(g,a,m,end,'#dfd0a9',18);qcurve(g,a,m,end,'#efe4c2',13)}
 for(const b of BRIDGES.filter(b=>b.from===r.id||b.to===r.id)){let edge=b.from===r.id?b.a:b.b,mid={x:(edge.x+r.x)*.5,y:(edge.y+r.y)*.5+(edge.x-r.x)*.04};qcurve(g,{x:r.x,y:r.y},mid,edge,'#d3c19e',31);qcurve(g,{x:r.x,y:r.y},mid,edge,'#eddfbc',25)}
 // Sparse grass, flecks and low plant silhouettes far from the paths.
 for(let j=0;j<78;j++){let a=rnd(r.id*1000+j)*TAU,rad=.74+rnd(j+33+r.id)*.19,x=r.x+Math.cos(a)*r.rx*rad,y=r.y+Math.sin(a)*r.ry*rad;let near=r.stops.some(p=>Math.hypot(p.x-x,p.y-y)<37)||BRIDGES.some(b=>Math.hypot((b.from===r.id?b.a.x:b.b.x)-x,(b.from===r.id?b.a.y:b.b.y)-y)<28);if(!near){ellipse(g,x,y,1+rnd(j)*2,1,'#648e7470')}}
 g.restore()
}
function stone(g,x,y,k,accent,seed){
 g.save();g.translate(x,y);g.scale(k,k);ellipse(g,3,4,15,5,'#63877859');
 let off=(rnd(seed)-.5)*6,W=11+rnd(seed+8)*4,H=39+rnd(seed+3)*16;
 P(g,'M'+(-W)+' 1 L'+(-W+off)+' '+(-H+5)+' L'+(off+2)+' '+(-H)+' L'+(W+2)+' '+(-H+7)+' L'+(W+4)+' 0Z','#a2a8aa');
 P(g,'M'+(-W)+' 1 L'+(-W+off)+' '+(-H+5)+' L'+(off+2)+' '+(-H)+' L'+(off+1)+' -1Z','#d5d0c0');
 P(g,'M'+(off+1)+' -1 L'+(off+2)+' '+(-H)+' L'+(W+2)+' '+(-H+7)+' L'+(W+4)+' 0Z','#8c9f9a');
 ellipse(g,off-2,-H*.54,3.6,5,cAlpha(accent,.55));line(g,[{x:off-2,y:-H*.42},{x:off-2,y:-H*.25}],'#7a95918a',1.2);g.restore()
}
function flora(g,x,y,k,kind,seed){
 g.save();g.translate(x,y);g.scale(k,k);ellipse(g,1,1,18,5,'#497c6260');
 const pink=kind==='blossom'||(kind==='grove'&&seed%3===0),cypress=kind==='wind'||seed%5===1;
 if(cypress){P(g,'M-3 3 -2 -39 3 -39 5 3Z','#8a8370');P(g,'M0 -71 C-12 -66 -20 -45 -16 -20 C-11 -4 12 -5 17 -20 C21 -45 10 -67 0 -71Z','#578f81');P(g,'M0 -67 C-6 -45 -4 -19 5 -11 C15 -14 15 -41 0 -67Z','#83ad8b')}
 else{P(g,'M-7 0 C-10 -13 -4 -29 -7 -45 L-1 -46 Q1 -24 11 0 Q2 5 -7 0Z','#8e7e68');line(g,[{x:-1,y:-17},{x:-17,y:-35},{x:-25,y:-42}],'#8e7e68',3.5);line(g,[{x:3,y:-22},{x:24,y:-38}],'#8e7e68',4);
  let shades=pink?['#cc8695','#e6abb1','#f2c3bd']:['#548d77','#79a882','#acc99a'];P(g,'M-40 -37 C-50 -55 -30 -73 -15 -70 C-6 -92 18 -85 27 -72 C48 -69 52 -51 39 -40 C47 -22 24 -17 11 -27 C-9 -12 -34 -21 -40 -37Z',shades[0]);P(g,'M-34 -44 C-38 -60 -21 -70 -8 -65 C1 -83 20 -74 27 -61 Q44 -58 35 -44 Q38 -30 12 -36 Q-14 -23 -34 -44Z',shades[1]);P(g,'M-22 -54 C-24 -67 -7 -66 2 -72 C15 -77 26 -61 26 -53 Q4 -40 -22 -54Z',shades[2]);if(pink)for(let j=0;j<7;j++)ellipse(g,(rnd(seed+j*11)-.5)*45,-55+(rnd(seed+j+16)-.5)*29,2.2,1.8,'#fff1ceb0')
 }
 g.restore()
}
function flowerbed(g,x,y,k,seed,c){g.save();g.translate(x,y);g.scale(k,k);ellipse(g,0,0,17,7,'#62967b75');for(let j=0;j<8;j++){let x=(rnd(j+seed)-.5)*27,y=(rnd(j+seed+23)-.5)*9;line(g,[{x,y:y+3},{x:x-1,y:y-5}],'#4a8a70',1);let r=2.4+rnd(j+5)*1.3;for(let k=0;k<4;k++){let a=k*Math.PI/2;ellipse(g,x+Math.cos(a)*r,y-6+Math.sin(a)*r*.8,r*.7,r*.65,c)}ellipse(g,x,y-6,1.25,1.1,'#fce7a2')}g.restore()}
function gem(g,x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);P(g,'M-7 1 -13 -26 0 -47 15 -24 10 1Z',c);P(g,'M-7 1 -13 -26 0 -47 1 1Z','#ffffff50');P(g,'M0 -47 15 -24 10 1 1 1Z','#244d7633');g.restore()}
function portal(g,p,now,done,chosen){
 g.save();g.translate(p.x,p.y);let kind=p.kind,c=p.color,isWall=kind==='wall';
 ellipse(g,3,4,isWall?78:44,13,'#4b7d6865');
 ellipse(g,0,3,isWall?71:40,10,'#b5b398');ellipse(g,0,-1,isWall?66:36,8,'#e5d6b1');
 if(isWall){
  P(g,'M-72 0 -72 -65 -57 -76 -45 -57 45 -57 57 -76 72 -65 72 0Z','#a9a99c');
  P(g,'M-65 -3 -65 -56 -55 -63 -43 -48 43 -48 55 -63 65 -56 65 -3Z','#e2d2af');
  P(g,'M-36 -3 -36 -65 Q-36 -88 0 -91 Q36 -88 36 -65 L36 -3Z','#b3b89e','#f0e4bf',3);
  ellipse(g,0,-52,24,25,'#f0deae');P(g,'M0 -69 C-12 -64 -13 -52 -5 -46 L0 -37 5 -46 Q17 -61 0 -69Z','#87a990');line(g,[{x:0,y:-64},{x:0,y:-36}],'#cfdeae',1.5);
  for(let a of [-48,48]){ellipse(g,a,-27,10,12,'#b1b49a');ellipse(g,a,-27,7,9,'#e8c689')}
  for(let i=0;i<3;i++){let y=i*3;P(g,'M-74 '+y+' L74 '+y+' L77 '+(y+3)+' L-77 '+(y+3)+'Z',i%2?'#c4b493':'#efe1bc')}
  flowerbed(g,-47,2,.8,44,'#e4a8b2');flowerbed(g,47,2,.8,45,'#e4a8b2');
 }else{
  const trilithon=kind==='sand'||kind==='ember'||kind==='temple',sharp=['ice','amethyst','ruby','sapphire','moon'].includes(kind);
  const frame=kind==='sand'?'#b68155':kind==='ember'?'#a65e61':kind==='temple'?'#a39f8f':kind==='wood'||kind==='orchard'?'#929b87':kind==='jade'?'#68a58c':kind==='alien'?'#87a9a2':kind==='mushroom'?'#b18f9b':'#9da5bb';
  let outer=trilithon?'M-34 0 -34 -65 -42 -65 -44 -78 -31 -88 31 -88 44 -78 42 -65 34 -65 34 0Z':sharp?'M-38 0 -43 -38 -34 -67 0 -98 34 -67 43 -38 38 0Z':'M-39 0 L-41 -43 Q-42 -74 -14 -84 Q0 -96 14 -84 Q42 -74 41 -43 L39 0Z';
  let opening=trilithon?'M-23 0 -23 -62 23 -62 23 0Z':sharp?'M-24 0 -25 -36 -17 -59 0 -77 17 -59 25 -36 24 0Z':'M-24 0 -26 -39 Q-27 -62 0 -75 Q27 -62 26 -39 L24 0Z';
  P(g,outer,gradient(g,-46,-70,46,-10,[[0,frame],[.35,c],[.53,'#dddac7'],[1,frame]]),'#657e7d88',1.5);
  let pth=new Path2D(opening);g.fillStyle=gradient(g,0,-81,0,0,[[0,'#385667'],[.45,c],[1,'#fff0cb']]);g.fill(pth);g.save();g.clip(pth);glow(g,0,-37,42,c);for(let j=0;j<8;j++){let a=j*TAU/8+now*.00024,r=7+j*2;ellipse(g,Math.cos(a)*r,-34+Math.sin(a)*r*1.2,1.3,1.6,'#fffce4a0')}g.restore();
  if(trilithon){P(g,'M-44 -78 -31 -88 31 -88 44 -78 36 -73 -36 -73Z','#e6c9a6a8');line(g,[{x:-29,y:-60},{x:-29,y:-6}],'#f6e2c688',1.8);line(g,[{x:31,y:-63},{x:31,y:-5}],'#596f6888',1.2);P(g,'M-5 -81 0 -86 5 -81 0 -76Z',c)}
  if(sharp||kind==='jade'){gem(g,-37,-1,.5,c);gem(g,38,1,.62,c);gem(g,0,-87,.24,c)}
  if(kind==='wood'||kind==='orchard'||kind==='fairy'){for(let j=0;j<10;j++){let a=Math.PI+j*Math.PI/9,x=Math.cos(a)*39,y=-43+Math.sin(a)*45;ellipse(g,x,y,4.4,6.1,j%2?'#7fae8b':'#649e83');if(j%2)ellipse(g,x,y-1,2.8,2.5,kind==='fairy'?'#ffd1de':'#eac5cb')}}
  if(kind==='alien'){for(let dir of [-1,1]){ellipse(g,dir*36,-22,8,13,'#8eb7b5');ellipse(g,dir*36,-36,11,13,'#c7a9c7');ellipse(g,dir*36-2,-40,4,5,'#eee0c9')}}
  if(kind==='mushroom'){P(g,'M-44 -62 Q-27 -98 0 -98 Q27 -98 44 -62 Q0 -51 -44 -62Z','#bf8f9b');for(let j=0;j<3;j++)ellipse(g,-19+j*20,-74+(j%2)*-8,4.5,3,'#eec5b3')}
  if(kind==='wind'){for(let j=0;j<3;j++){g.beginPath();g.ellipse(0,-40+j*6,43+j*2,12+j*2,-.27,Math.PI*.15,Math.PI*1.2);g.strokeStyle='#e6f7e0af';g.lineWidth=1.8;g.stroke()}}
  // Icon floats within the portal, its number is carved at ground level.
  ellipse(g,0,-34,15,12,'#35576757');g.font='600 14px Poppins,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff7dc';g.fillText(p.glyph,0,-34);
  ellipse(g,0,7,10,7,done?'#528e73':'#d5c5a2');g.fillStyle=done?'#fff7dc':'#536c60';g.font='700 10px Poppins,system-ui';g.fillText(String(p.index+1),0,7)
 }
 if(chosen){g.strokeStyle=cAlpha(c,.94);g.lineWidth=2;g.beginPath();g.ellipse(0,2,isWall?73:44,isWall?13:12,0,0,TAU);g.stroke();glow(g,0,0,45,c)}
 if(done&&!isWall){ellipse(g,33,-75,8,8,'#5b9675');line(g,[{x:29,y:-75},{x:32,y:-72},{x:37,y:-79}],'#fff9db',1.8)}
 g.restore()
}
function decor(r){
 const list=[],avoid=(x,y)=>r.stops.some(p=>Math.hypot(p.x-x,p.y-y)<53)||BRIDGES.some(b=>{let q=b.from===r.id?b.a:b.to===r.id?b.b:null;return q&&Math.hypot(q.x-x,q.y-y)<38});
 for(let j=0;j<11;j++){let a=j*TAU/11+r.id*.18,rad=.86,x=r.x+Math.cos(a)*r.rx*rad,y=r.y+Math.sin(a)*r.ry*rad;if(avoid(x,y))continue;list.push({type:'stone',x,y,k:.58+rnd(j+r.id*29)*.28,seed:r.id*101+j})}
 for(let j=0;j<8;j++){let a=(j+.45)*TAU/8+r.id*.4,x=r.x+Math.cos(a)*r.rx*.84,y=r.y+Math.sin(a)*r.ry*.86;if(avoid(x,y))continue;list.push({type:'flora',x,y,k:.53+rnd(j+r.id*12)*.40,seed:r.id*91+j})}
 for(let j=0;j<12;j++){let a=j*TAU/12+r.id*.23,x=r.x+Math.cos(a)*r.rx*.77,y=r.y+Math.sin(a)*r.ry*.76;if(avoid(x,y))continue;list.push({type:'flowers',x,y,k:.56+rnd(j+r.id*41)*.38,seed:r.id*51+j})}
 return list
}
const decorations=new Map(ISLANDS.map(r=>[r.id,decor(r)]));
export function renderIslands(g,box,now,actor,drawActor,done,selected){
 drawWater(g,box,now);
 let visible=ISLANDS.filter(r=>r.x+r.rx+90>box.left&&r.x-r.rx-90<box.right&&r.y+r.ry+90>box.top&&r.y-r.ry-110<box.bottom);
 for(const r of visible)islandWater(g,r,now);
 for(const b of BRIDGES){if(Math.max(b.a.x,b.b.x)+50<box.left||Math.min(b.a.x,b.b.x)-50>box.right||Math.max(b.a.y,b.b.y)+50<box.top||Math.min(b.a.y,b.b.y)-50>box.bottom)continue;drawBridge(g,b)}
 for(const r of [...visible].sort((a,b)=>a.y-b.y))lawn(g,r);
 let objects=[];for(let r of visible){objects.push(...decorations.get(r.id).map(d=>({...d,r})),...r.stops.map(p=>({...p,type:'gate',r})))}objects.push({...actor,type:'actor'});
 objects.sort((a,b)=>a.y-b.y);
 for(let o of objects){if(o.type==='actor'){drawActor(g,o);continue}if(o.type==='gate'){portal(g,o,now,done.has(o.id),o.index===selected);continue}
  if(o.type==='stone')stone(g,o.x,o.y,o.k,o.r.accent,o.seed);
  if(o.type==='flora')flora(g,o.x,o.y,o.k,o.r.kind,o.seed);
  if(o.type==='flowers')flowerbed(g,o.x,o.y,o.k,o.seed,[o.r.accent,'#f2d7a3','#eab4c0'][o.seed%3])
 }
}
