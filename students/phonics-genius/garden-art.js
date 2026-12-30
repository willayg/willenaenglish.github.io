// A continuous side-on landscape; all geometry is drawn in world-space.
import {ALL_STOPS,chapterFor} from './garden-data.js?v=sky1';
export const GAP=258,END=(ALL_STOPS.length-1)*GAP;
const t=Math.PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const pathY=(x,h)=>h*.70+16*Math.sin(x/375)+9*Math.sin(x/122+1.2);
const rnd=n=>{let v=Math.sin(n*126.117+15.91)*43758.5453;return v-Math.floor(v)};
export const portalPosition=(index,h)=>{let x=index*GAP;return {x,y:pathY(x,h)-31}};
export function paintGarden(g,w,h,cam,now,current,done){
 const ox=w/2-cam,xx=x=>x+ox;
 const left=cam-w/2,right=cam+w/2;
 const a=chapterFor(Math.floor(cam/GAP)),b=chapterFor(Math.ceil(cam/GAP));const blend=clamp(cam/GAP-Math.floor(cam/GAP),0,1);const mix=(x,y)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-blend)+parseInt(y.slice(i,i+2),16)*blend).toString(16).padStart(2,'0')).join('');const chapter={sky:mix(a.sky,b.sky),hill:mix(a.hill,b.hill),ground:mix(a.ground,b.ground)};
 const color=(c,a)=>c+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
 const ellipse=(x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,Math.max(.05,rx),Math.max(.05,ry),0,0,t);g.fillStyle=c;g.fill()};
 const line=(points,c,width=1)=>{g.beginPath();for(let i=0;i<points.length;i++){let [x,y]=points[i];i?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke()};
 const shape=(p,c,stroke,sw=1)=>{g.fillStyle=c;g.fill(p);if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke(p)}};
 const path=(body,c,stroke,sw)=>{let p=new Path2D(body);shape(p,c,stroke,sw)};
 const grad=(x,y,x1,y1,stops)=>{let p=g.createLinearGradient(x,y,x1,y1);for(let [k,c] of stops)p.addColorStop(k,c);return p};
 function cloud(x,y,k){g.save();g.translate(x,y);g.scale(k,k);path('M-63 10 Q-71 -5 -46 -11 Q-46 -30 -23 -27 Q-7 -48 15 -31 Q34 -43 47 -21 Q70 -20 66 0 Q81 7 62 12 Z','#fffbeeaa');g.restore()}
 g.fillStyle=grad(0,0,0,h,[[0,chapter.sky],[.56,'#f7e9cf'],[1,'#c4d9ab']]);g.fillRect(0,0,w,h);
 ellipse(w*.77,h*.18,46,46,'#fffae3a0');ellipse(w*.77,h*.18,35,35,'#fff8dc');
 for(let i=Math.floor((cam*.16-w)/310);i<Math.ceil((cam*.16+w*2)/310);i++)cloud(i*310-cam*.16+w/2, h*(.16+rnd(i+1)*.17),.65+rnd(i+13)*.67);
 function hillside(base,col,amp,par,offset){g.beginPath();g.moveTo(-30,h);for(let x=-30;x<=w+30;x+=9){let u=(x+cam*par+offset);let y=base+Math.sin(u/180)*amp+Math.sin(u/87)*amp*.27;g.lineTo(x,y)}g.lineTo(w+40,h);g.closePath();g.fillStyle=col;g.fill()}
 hillside(h*.43,color(chapter.hill,.55),36,.17,200);hillside(h*.51,chapter.hill,35,.34,50);hillside(h*.61,chapter.ground,22,.60,110);
 function tree(x,y,k,style,seed){
  g.save();g.translate(x,y);g.scale(k,k);
  const leaf=style==='blossom'?['#c88598','#dfaba6','#edb9b3']:style==='wind'?['#4b9096','#77bac0','#9fccc5']:style==='wood'?['#407d75','#619f87','#91c19b']:['#578d72','#76af85','#a8c89c'];
  let lean=(rnd(seed)*2-1)*11;g.scale(.85+rnd(seed+55)*.25,.87+rnd(seed+78)*.27);if(style==='wood'&&Math.abs(seed)%5===2){path('M-7 5 -3 -94 5 -94 8 5Z','#827866');path('M0 -125 -30 -84 -18 -84 -41 -57 -23 -59 -48 -36 Q0 -21 48 -36 L23 -59 41 -57 18 -84 30 -84Z','#467f78');path('M0 -121 -1 -30 Q25 -27 47 -36 L23 -59 41 -57 18 -84 30 -84Z','#7cb395');g.restore();return}
  path('M-7 5 C-11 -20 -4 -45 '+(lean-7)+' -88 L'+(lean+3)+' -88 C'+(lean+4)+' -50 7 -29 12 5 Q2 11 -7 5Z','#7c7666');
  line([[-1,-43],[-25,-62],[-37,-73]],'#8e7b69',5);line([[4,-38],[24,-63],[33,-67]],'#8e7b69',4);
  path('M-55 -63 C-62 -87 -37 -107 -19 -104 C-3 -129 25 -122 34 -106 C58 -110 72 -87 57 -64 C70 -38 34 -38 15 -45 C-9 -28 -42 -42 -55 -63Z',leaf[0]);
  path('M-46 -77 C-47 -93 -29 -105 -13 -101 C-2 -117 19 -115 28 -99 C49 -104 59 -86 47 -74 C59 -53 30 -50 10 -60 C-17 -43 -39 -54 -46 -77Z',leaf[1]);
  path('M-34 -86 C-32 -101 -18 -105 -7 -101 C7 -115 25 -100 29 -95 Q48 -95 45 -81 Q18 -61 -3 -75 Q-24 -68 -34 -86Z',leaf[2]);
  if(style==='blossom')for(let j=0;j<9;j++){let a=rnd(seed+j*17)*t,r=15+rnd(j+seed)*25;ellipse(Math.cos(a)*r, -88+Math.sin(a)*r*.6,3,2,'#f8dfc3')}
  g.restore()
 }
 function rock(x,y,k,c='#809a98'){g.save();g.translate(x,y);g.scale(k,k);path('M-22 0 L-32 -14 -18 -32 9 -38 28 -17 30 0 Z',c);path('M-18 -32 9 -38 19 -24 -6 -18 -26 -14Z','#c5d1ba88');g.restore()}
 function crystal(x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);path('M-15 3 -20 -32 0 -65 20 -34 15 3Z',c);path('M0 -65 5 -32 4 3 -15 3 -20 -32Z',color('#ffffff',.25));path('M0 -65 20 -34 15 3 4 3 5 -32Z',color('#203b6a',.24));g.restore()}
 function mushroom(x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);path('M-7 3 -4 -31 5 -35 8 3 Q0 8 -7 3Z','#b3aa97');path('M-30 -30 Q-28 -60 1 -65 Q32 -61 36 -31 Q7 -13 -30 -30Z',c);path('M-25 -33 Q1 -21 29 -33 Q2 -15 -25 -33Z','#e5c6a3');ellipse(-13,-48,5,3,'#f9d9c6aa');ellipse(9,-55,7,4,'#f9d9c6bb');g.restore()}
 function foliage(x,y,k,seed){g.save();g.translate(x,y);g.scale(k,k);for(let i=0;i<5;i++){let a=(-2+i)*.37,l=10+rnd(seed+i)*16;let dx=Math.sin(a)*l,dy=-Math.cos(a)*l;path('M0 2 Q'+(dx-6)+' '+(dy*.5)+' '+dx+' '+dy+' Q'+(dx+6)+' '+(dy*.6)+' 0 2Z',i%2?'#7db299':'#467e70')};g.restore()}
 function flower(x,y,k,c){g.save();g.translate(x,y);g.scale(k,k);line([[0,5],[0,-12]],'#4e8978',1.2);for(let j=0;j<5;j++){let a=j*t/5;ellipse(Math.cos(a)*4,-13+Math.sin(a)*4,2.9,2.5,c)}ellipse(0,-13,2,2,'#ffdfa0');g.restore()}
 // Trees in the middle distance create an open, non-isometric landscape.
 for(let i=Math.floor((left-200)/132);i<=Math.ceil((right+200)/132);i++){
  let x=i*132+(rnd(i)*36-18),u=xx(x)+cam*.60+110,y=h*.61+Math.sin(u/180)*22+Math.sin(u/87)*22*.27+5,region=chapterFor(Math.round(x/GAP));
  if(region.kind==='crystal'&&i%3===0)crystal(xx(x),y,1+rnd(i+3)*.5,region.accent);
  else if(region.kind==='wind'&&i%4===2)mushroom(xx(x),y,.75+rnd(i+4)*.5,'#8cb4ba');
  else tree(xx(x),y,.52+rnd(i+11)*.65,region.kind==='blossom'?'blossom':region.kind==='wind'?'wind':'wood',i)
 }
 // Broad continuous grassy bank with an uninterrupted winding trail.
 const bank=(delta,c)=>{g.beginPath();g.moveTo(-5,h);for(let x=-5;x<=w+7;x+=5)g.lineTo(x,pathY(x-ox,h)+delta);g.lineTo(w+10,h);g.closePath();g.fillStyle=c;g.fill()};
 bank(-42,grad(0,h*.60,0,h,[[0,'#a9c69b'],[1,'#689a80']]));bank(-17,'#d9cc9e');bank(-11,'#eee0b8');bank(16,'#c7b686');bank(22,'#8fb88c');bank(31,grad(0,h*.78,0,h,[[0,'#92b990'],[1,'#5d947f']]));
 for(let i=Math.floor((left-150)/30);i<=Math.ceil((right+150)/30);i++){
  let x=i*30+8*rnd(i+4),d=rnd(i+55),y=pathY(x,h);
  if(i%4===0)rock(xx(x),y-26,.2+d*.17,'#95ab91');
  if(i%3===0)foliage(xx(x),y+32+d*28,.5+d*.6,i);
  if(i%5===0)flower(xx(x),y+25+d*36,.7+d*.55,['#f2b1bb','#ffe0a0','#efebd8','#b9c7e4'][Math.abs(i)%4]);
  if(i%6===0)ellipse(xx(x),y+3,1.4+d*2,1,'#b9a87d70')
 }
 // Occasional garden beds and distant theme objects, integrated with the terrain.
 for(let i=Math.max(0,Math.floor((left-200)/GAP));i<=Math.min(ALL_STOPS.length-1,Math.ceil((right+200)/GAP));i++){
  let p=ALL_STOPS[i],x=p.index*GAP-GAP*.51,y=pathY(x,h)-32,k=p.kind,c=p.color;
  if(k==='sand'){rock(xx(x)-15,y,.93,'#c79d70');rock(xx(x)+20,y,.6,'#dcbd8c');foliage(xx(x)+35,y+4,.8,i)}
  else if(['ice','amethyst','jade','ruby','sapphire'].includes(k)){crystal(xx(x)-20,y,.8,c);crystal(xx(x)+3,y,1.25,c);crystal(xx(x)+23,y,.55,c)}
  else if(k==='alien'||k==='mushroom'){mushroom(xx(x)-17,y,1.12,k==='alien'?'#ad969e':'#c88483');mushroom(xx(x)+22,y,.6,k==='alien'?'#a2b8a8':'#dbac9c')}
  else if(k==='wind'){rock(xx(x),y,1.1,'#a0b7ba');line([[xx(x)+18,y],[xx(x)+18,y-75]],'#849c98',3);path('M'+(xx(x)+18)+' '+(y-72)+' q40 -13 57 6 q-28 6 -57 13Z','#dec1bc')}
  else {tree(xx(x),y, .79, k==='fairy'||k==='orchard'?'blossom':'wood',i+200);flower(xx(x)+30,y+2,1.1,'#f5d9a5');foliage(xx(x)-25,y+3,.8,i)}
 }
 function portal(p){
  let {x,y}=portalPosition(p.index,h),sx=xx(x),kind=p.kind,c=p.color,isDone=done.has(p.id),active=p.index===current;
  g.save();g.translate(sx,y);
  ellipse(0,4,66,12,'#335d5240');ellipse(0,1,56,9,'#d5d0a8');ellipse(0,-2,48,8,'#e4d7ae');
  if(kind==='wall'){
   path('M-68 0 -68 -70 Q-64 -94 -38 -99 L38 -99 Q63 -94 68 -70 L68 0Z','#b6a887','#e6d4aa',2);
   path('M-54 -9 -54 -64 Q-51 -81 -34 -85 L34 -85 Q50 -81 54 -64 L54 -9Z','#657e71','#e8d7ae',2);
   for(let j=0;j<3;j++){ellipse(-30+j*30,-48,12,15,'#e9cd83');path('M'+(-30+j*30)+' -58 l4 8 9 1 -7 6 2 8 -8 -4 -8 4 2 -8 -7 -6 9 -1 Z','#fff6d3')}
  }else{
   const frame=kind==='wood'||kind==='orchard'?'#8c8270':kind==='sand'||kind==='ember'?'#c69b72':kind==='fairy'||kind==='mushroom'?'#ac8e90':kind==='wind'?'#9eacaa':'#8297a0';
   const outer=new Path2D('M-53 0 L-53 -66 C-53 -103 -26 -122 0 -122 C27 -122 53 -103 53 -66 L53 0 L37 0 L37 -65 C37 -91 21 -106 0 -106 C-21 -106 -37 -91 -37 -65 L-37 0Z');
   const opening=new Path2D('M-37 0 L-37 -65 C-37 -91 -21 -106 0 -106 C21 -106 37 -91 37 -65 L37 0Z');
   shape(opening,grad(0,-112,0,5,[[0,'#344f66'],[.4,c],[1,'#f5e9c9']]));
   g.save();g.clip(opening);
   const swirl=g.createRadialGradient(0,-52,1,0,-52,65);swirl.addColorStop(0,'#fff8ddbb');swirl.addColorStop(.55,color(c,.45));swirl.addColorStop(1,'#224a6666');g.fillStyle=swirl;g.fillRect(-40,-110,80,113);
   for(let j=0;j<10;j++){let a=j*t/10+now*.00034,r=9+j*3;ellipse(Math.cos(a)*r,-52+Math.sin(a)*r*1.3,1.5+j%2,2,'#ffffe8b0')}
   g.restore();
   shape(outer,grad(-50,-70,54,-20,[[0,frame],[.44,c],[.53,'#e5d6be'],[1,frame]]),'#647d7850',1);
   line([[-47,-2],[-47,-67],[-42,-90],[-30,-107]],'#fff2d477',2);
   line([[47,-2],[47,-63],[41,-84]],'#59756b88',2);
   if(['amethyst','jade','ruby','sapphire','ice'].includes(kind)){crystal(-47,-4,.47,c);crystal(47,-4,.65,c);crystal(0,-113,.36,c)}
   else if(kind==='wood'||kind==='orchard'||kind==='fairy'){for(let j=0;j<9;j++){let a=Math.PI+(j/8)*Math.PI;let qx=Math.cos(a)*51,qy=-65+Math.sin(a)*55;ellipse(qx,qy,5,8,j%2?'#8fc199':'#659d85');if(j%2)ellipse(qx,qy-3,3.2,3,'#edc1b7')}}
   else if(kind==='alien'){mushroom(-54,-3,.46,'#b194af');mushroom(50,-4,.55,'#9faebd')}
   else {for(let j=0;j<5;j++){let a=Math.PI+j*Math.PI/4;ellipse(Math.cos(a)*48,-65+Math.sin(a)*54,3,4,'#e5e1bf')}}
   // One luminous inset, not a floating sticker.
   ellipse(0,-50,21,18,'#244d6359');g.fillStyle='#fff8df';g.textAlign='center';g.textBaseline='middle';g.font='600 18px Poppins, sans-serif';g.fillText(p.glyph,0,-49);
  }
  if(active||isDone){const a=g.createRadialGradient(0,-2,2,0,-2,59);a.addColorStop(0,color(c,.65));a.addColorStop(1,color(c,0));g.fillStyle=a;g.fillRect(-60,-31,120,44)}
  if(isDone){ellipse(52,-108,11,11,'#437b66');line([[47,-108],[51,-104],[57,-113]],'#fff6d7',2.5)}
  g.restore()
 }
 for(let p of ALL_STOPS)if(p.index*GAP>left-100&&p.index*GAP<right+100)portal(p);
 // Gentle foreground depth, no occlusion of the route or portal labels.
 for(let i=Math.floor((left-30)/92);i<=Math.ceil((right+30)/92);i++){
  let x=i*92+9,y=pathY(x,h)+65+rnd(i+6)*25;
  if(y<h+30){foliage(xx(x),y,1.28+rnd(i)*.42,i+70);if(i%3!==0)flower(xx(x)+14,y,1.2,['#f3ccd1','#fbe5bc','#adcce2'][Math.abs(i)%3])}
 }
}
