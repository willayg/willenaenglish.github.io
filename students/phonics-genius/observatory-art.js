import {prism} from './echo-temple-rooms.js?v=2';
import {HALLS,HALL_BY_ID,FLOOR,PORTALS,CONNECTIONS} from './observatory-data.js?v=sky1';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=i=>{const x=Math.sin(i*127.1+19.73)*43758.5453;return x-Math.floor(x)};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const at=(api,x,y,z=0)=>{const p=api.screen(x,y);return [p.x,p.y-z*42*api.scale]};
const face=(api,points,c,s)=>api.path(points.map(p=>at(api,...p)),c,s);
const edge=(api,points,c,w=1)=>api.line(points.map(p=>at(api,...p)),c,w*api.scale);
const oval=(api,x,y,z,rx,ry,c)=>{const q=at(api,x,y,z);api.oval(q[0],q[1],rx*api.scale,ry*api.scale,c)};
const glow=(api,x,y,z,r,c)=>{const q=at(api,x,y,z);api.glow(q[0],q[1],r*api.scale,c)};
function palette(h){return {wall:[mix('#d9d2c4',h.tile,.30),mix('#8c9aab',h.tile,.25),mix('#67798e',h.tile,.21)],trim:mix('#e8d7bc',h.tile,.30),accent:h.tile}}
const paletteBy=Object.fromEntries(HALLS.map(h=>[h.id,palette(h)]));
function visible(api,x,y,margin=160){const q=api.screen(x,y);return q.x>=-margin&&q.x<=api.w+margin&&q.y>=-margin&&q.y<=api.h+margin}
function stars(api,t){
 const {g,w,h}=api,v=g.createLinearGradient(0,0,0,h);v.addColorStop(0,'#18243d');v.addColorStop(.58,'#32485d');v.addColorStop(1,'#526675');g.fillStyle=v;g.fillRect(0,0,w,h);
 const a=g.createRadialGradient(w*.52,h*.2,10,w*.52,h*.2,Math.max(w,h)*.84);a.addColorStop(0,'#99acc333');a.addColorStop(1,'#7186a100');g.fillStyle=a;g.fillRect(0,0,w,h);
 for(let i=0;i<52;i++){const x=(rand(i*13)*w+api.camX*.12)%w,y=(rand(i*7)*h+api.camY*.08)%h;api.oval((x+w)%w,(y+h)%h,.7+rand(i)*1.1,.7+rand(i)*1.1,'#dfe1cb'+(i%4===0?'a0':'45'))}
 // Thin mist between islands, not baked sprites or fake walkable geometry.
 for(let i=0;i<5;i++){const x=(rand(i*43+1)*w+api.camX*.08)%w,y=h*(.54+i*.13);api.oval((x+w)%w,y,140*api.scale,19*api.scale,'#b6d0d20d')}
}
function floor(api,tile){
 const {x,y,room}=tile,h=HALL_BY_ID[room];const q=api.screen(x,y),{tw,th}=api;
 const p=h?paletteBy[h.id]:{wall:['#c6bcac','#8e9299','#697888'],trim:'#d9d1bc'};
 const base=h?mix('#a5afb2',h.tile,.42):'#c2b9b1',k=rand(x*39+y*125);
 const nearCenter=h&&(Math.abs(x-h.x)<=1&&Math.abs(y-h.y)<=1),road=h&&(Math.abs(x-h.x)<=1||Math.abs(y-h.y)<=1);
 const color=nearCenter?mix(base,'#e8d7b0',.45):road?mix(base,'#d9d4cb',.26):mix(base,k>.5?'#d9ded5':'#748896',k>.5?.08:.06);
 // Extruded sides only on exposed tiles, continuous bridge floors.
 if(!FLOOR.has((x+1)+','+y)||!FLOOR.has(x+','+(y+1))){
  if(!FLOOR.has((x+1)+','+y))face(api,[[x+.5,y-.5,0],[x+.5,y+.5,0],[x+.5,y+.5,-.48],[x+.5,y-.5,-.48]],p.wall[2]);
  if(!FLOOR.has(x+','+(y+1)))face(api,[[x-.5,y+.5,0],[x+.5,y+.5,0],[x+.5,y+.5,-.48],[x-.5,y+.5,-.48]],p.wall[1]);
 }
 api.diamond(q.x,q.y,tw+.58,th+.43,color,'#425b6540');
 if(road&&((x+y)%3===0))api.line([[q.x-tw*.52,q.y],[q.x,q.y+th*.52],[q.x+tw*.52,q.y]],'#ffffff32',1);
}
function roomMosaic(api,h,done){
 const p=paletteBy[h.id],r=h.kind==='court'?2.75:1.87,c=h.tile;
 for(let i=0;i<2;i++){const z=r-i*.23;edge(api,[[h.x-z,h.y,0],[h.x,h.y-z,0],[h.x+z,h.y,0],[h.x,h.y+z,0],[h.x-z,h.y,0]],i?p.trim:mix(p.wall[2],c,.25),i?1.7:2.5)}
 const q=api.screen(h.x,h.y);
 if(h.kind==='court'){for(let i=0;i<8;i++){const a=TAU*i/8;api.line([[q.x+Math.cos(a)*11*api.scale,q.y+Math.sin(a)*6*api.scale],[q.x+Math.cos(a)*52*api.scale,q.y+Math.sin(a)*28*api.scale]],p.wall[2]+'a0',1.6*api.scale)}}
 if(done)glow(api,h.x,h.y,0,50,c+'48')
}
function hasNeighbor(h,axis,sign){return HALLS.some(k=>k.col===h.col+(axis==='y'?sign:0)&&k.row===h.row+(axis==='x'?sign:0))}
function wallObject(api,h,axis,sign,u1,u2,tall,door=false){
 const p=paletteBy[h.id],fixed=sign*5.5,thick=.25,height=tall?2.05:.20;
 const x=axis==='x'?h.x+u1:h.x+fixed-(sign===1?thick:0),y=axis==='x'?h.y+fixed-(sign===1?thick:0):h.y+u1;
 prism(api,x,y,axis==='x'?u2-u1:thick,axis==='x'?thick:u2-u1,0,height,p);
 prism(api,x-.015,y-.015,(axis==='x'?u2-u1:thick)+.03,(axis==='x'?thick:u2-u1)+.03,height,height+.10,{wall:[p.trim,p.wall[1],p.wall[2]]});
 if(tall){
  const side=sign===-1?fixed+.26:fixed-.01;
  const xy=(u,z)=>axis==='x'?[h.x+u,h.y+side,z]:[h.x+side,h.y+u,z];
  for(let z=.52;z<height;z+=.52)edge(api,[xy(u1,z),xy(u2,z)],p.wall[2]+'4d',.8);
  for(let u=u1+.7;u<u2-.1;u+=1.4){edge(api,[xy(u,.05),xy(u,.52)],p.wall[2]+'45',.8);edge(api,[xy(u+.5,.53),xy(u+.5,1.04)],p.wall[2]+'45',.8)}
 }
}
function roomWalls(api,h,front){
 for(const axis of ['x','y'])for(const sign of [-1,1]){
  if(front!==(sign===1))continue;
  const open=hasNeighbor(h,axis,sign),tall=sign===-1;
  const ranges=open?[[-5.55,-1.58],[1.58,5.55]]:[[-5.55,5.55]];
  for(const [u1,u2] of ranges)wallObject(api,h,axis,sign,u1,u2,tall);
  if(open&&tall){
   const p=paletteBy[h.id],fixed=sign*5.5;
   // A true connecting doorway: 3-tile floor passage with lintel overhead.
   const x=axis==='x'?h.x-1.60:h.x+fixed,y=axis==='x'?h.y+fixed:h.y-1.60;
   prism(api,x,y,axis==='x'?3.2:.26,axis==='x'?.26:3.2,1.85,2.16,p);
   for(const u of [-1.67,1.41]){
    const xx=axis==='x'?h.x+u:h.x+fixed,yy=axis==='x'?h.y+fixed:h.y+u;
    prism(api,xx,yy,.27,.27,0,2.17,{wall:[p.trim,p.wall[1],p.wall[2]]});
   }
  }
 }
}
function portalRim(api,p,t,complete){
 const hall=HALL_BY_ID[p.room],pal=paletteBy[p.room],s=api.scale,col=p.color,x=p.x,y=p.y;
 // Shared prism geometry provides a genuine spatial base and two stone
 // jambs. The portal plane sits between them and faces the player.
 prism(api,x-.78,y-.35,1.56,.78,0,.18,pal);
 prism(api,x-.70,y-.22,.28,.39,.18,1.46,pal);
 prism(api,x+.42,y-.22,.28,.39,.18,1.46,pal);
 const outer=[[-.70,.18],[-.70,1.34],[-.51,1.77],[0,2.00],[.51,1.77],[.70,1.34],[.70,.18]];
 const inner=[[-.48,.19],[-.48,1.29],[-.30,1.57],[0,1.72],[.30,1.57],[.48,1.29],[.48,.19]];
 const toWorld=(d,z)=>[x+d,y+.15,z];
 if(p.action==='achievements'){
  achievementWall(api,p,complete);return
 }
 face(api,outer.map(([d,z])=>toWorld(d,z)),pal.trim,pal.wall[2]);
 face(api,inner.map(([d,z])=>toWorld(d,z)),'#233b51');
 const points=inner.map(([d,z])=>at(api,...toWorld(d,z))),lo=at(api,x,y+.15,.25),hi=at(api,x,y+.15,1.72),g=api.g;
 const grad=g.createLinearGradient(hi[0],hi[1],lo[0],lo[1]);grad.addColorStop(0,mix(col,'#ffffff',.38));grad.addColorStop(.32,col);grad.addColorStop(1,mix(col,'#1d3157',.72));
 api.path(points,grad);
 g.save();g.beginPath();points.forEach(([xx,yy],j)=>j?g.lineTo(xx,yy):g.moveTo(xx,yy));g.closePath();g.clip();
 for(let i=0;i<4;i++){const z=.30+(t/1900+i*.36)%1.27;edge(api,[[x-.51,y+.15,z],[x-.12,y+.15,z+.14],[x+.16,y+.15,z-.08],[x+.52,y+.15,z+.10]],'#ffffff40',2)}
 for(let i=0;i<8;i++){const xx=x+Math.sin(t/600+i*2.25)*.39,zz=.25+((t/1800+i*.19)%1.2);oval(api,xx,y+.15,zz,1.6,1.6,'#fff9d8bb')}
 g.restore();
 const q=at(api,x,y+.15,1.01);api.glow(q[0],q[1],(39+Math.sin(t/450)*3)*s,col+(complete?'9a':'59'));
 g.save();g.font='700 '+Math.round(20*s)+'px Poppins,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#23334d';g.fillText(p.glyph,q[0],q[1]);g.restore();
 const crest=at(api,x,y+.15,2.05);api.diamond(crest[0],crest[1],6*s,9*s,complete?'#fff1a2':col,pal.wall[2]);
 if(complete)api.glow(crest[0],crest[1],25*s,'#ffe3a19a');
}
function achievementWall(api,p,stats){
 const h=HALL_BY_ID[p.room],pal=paletteBy[p.room],x=p.x,y=p.y,s=api.scale,g=api.g;
 prism(api,x-2.0,y-.30,4,.42,0,2.38,pal);prism(api,x-2.14,y-.34,4.28,.5,2.38,2.55,{wall:[pal.trim,pal.wall[1],pal.wall[2]]});
 for(let i=0;i<4;i++){
  const xx=x-1.45+i*.97,top=at(api,xx,y+.14,1.76),num=[stats.letters.length,stats.words.length,stats.worldIds.length,stats.stages.length][i],c=['#b4e8cc','#bea8ee','#ffe2a4','#a7d6f3'][i];
  const corners=[[xx-.35,y+.15,.52],[xx+.35,y+.15,.52],[xx+.35,y+.15,1.49],[xx,y+.15,1.73],[xx-.35,y+.15,1.49]];face(api,corners,c,pal.wall[2]);api.diamond(top[0],top[1],4*s,6*s,'#fff6d9');
  const q=at(api,xx,y+.15,1.03);g.save();g.font='700 '+Math.round(23*s)+'px Poppins,system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#43516a';g.fillText(String(num),q[0],q[1]);g.restore()
 }
}
function cornerObject(api,h,x,y,i,t,active){
 const p=paletteBy[h.id],s=api.scale,c=h.tile;
 prism(api,x-.30,y-.30,.6,.6,0,.16,{wall:[p.trim,p.wall[1],p.wall[2]]});
 if(h.kind==='garden'){
  prism(api,x-.23,y-.23,.46,.46,.16,.42,p);
  edge(api,[[x,y,.42],[x+.05,y,.91],[x-.06,y,1.22]],'#537f74',3);
  for(let j=0;j<3;j++){const xx=x+Math.cos(j*2.4)*.20,yy=y+Math.sin(j*2.4)*.22;oval(api,xx,yy,1.06+j*.07,15,11,active?['#edd2a6','#a9d8b6','#eac6dc'][j]:'#89b3a1')}
 }else if(h.kind==='water'){
  prism(api,x-.26,y-.26,.52,.52,.16,.35,p);
  oval(api,x,y,.37,15,9,'#4a879e');oval(api,x,y,.39,10,5,'#b1e0e8');
  const q=at(api,x,y,.42),r=(t/850+i*.23)%1;api.oval(q[0],q[1],(3+r*12)*s,(2+r*6)*s,'#d4f5ef33')
 }else if(h.kind==='library'){
  prism(api,x-.27,y-.23,.54,.46,.16,.96,p);prism(api,x-.30,y-.26,.6,.52,.96,1.06,{wall:[p.trim,p.wall[1],p.wall[2]]});
  for(let j=0;j<3;j++)face(api,[[x-.2+j*.13,y+.24,.30+j*.05],[x-.10+j*.13,y+.24,.30+j*.05],[x-.10+j*.13,y+.24,.80],[x-.2+j*.13,y+.24,.80]],['#9cbbcd','#e6c48e','#b5a9d3'][j]);
 }else{
  prism(api,x-.20,y-.20,.4,.4,.16,.60,p);const q=at(api,x,y,.95+Math.sin(t/730+i)*.04);api.glow(q[0],q[1],29*s,c+(active?'aa':'45'));api.diamond(q[0],q[1],10*s,19*s,c,p.wall[2]);
 }
}
function instrument(api,t,stats){
 const p=paletteBy.court,s=api.scale,g=api.g;
 prism(api,-.92,-.92,1.84,1.84,0,.23,p);prism(api,-.63,-.63,1.26,1.26,.23,.51,{wall:[p.trim,p.wall[1],p.wall[2]]});
 const q=at(api,0,0,1.20);api.glow(q[0],q[1],85*s,'#f6dc9e60');
 g.save();g.translate(q[0],q[1]);g.rotate(-Math.PI/6);g.strokeStyle='#efcb91';g.lineWidth=3*s;g.beginPath();g.ellipse(0,0,35*s,18*s,0,0,TAU);g.stroke();g.restore();
 g.save();g.translate(q[0],q[1]);g.rotate(Math.PI/3);g.strokeStyle='#fadfb0';g.lineWidth=2.5*s;g.beginPath();g.ellipse(0,0,32*s,13*s,0,0,TAU);g.stroke();g.restore();
 api.diamond(q[0],q[1],11*s,21*s,'#f9e7ba','#d1a975');
 for(let i=0;i<Math.max(3,Math.min(12,stats.worldIds.length+3));i++){const a=t/1800+i*2.39;api.oval(q[0]+Math.cos(a)*35*s,q[1]+Math.sin(a)*17*s,2.3*s,2.3*s,'#fff4d0')}
}
export function paintObservatory(api,t,actor,stats){
 stars(api,t);
 const tiles=[...FLOOR.values()].filter(tile=>visible(api,tile.x,tile.y,api.tw*2)).sort((a,b)=>a.x+a.y-b.x-b.y);
 for(const tile of tiles)floor(api,tile);
 const halls=HALLS.filter(h=>visible(api,h.x,h.y,api.tw*13+100));
 for(const h of halls){roomMosaic(api,h,stats.worldIds.some(id=>h.portals.some(p=>p.id===id)));roomWalls(api,h,false)}
 const objects=[];
 for(const h of halls){for(const [i,[dx,dy]] of [[-4,-4],[4,-4],[-4,4],[4,4]].entries()){
  const x=h.x+dx,y=h.y+dy;if(visible(api,x,y))objects.push({x,y,draw:()=>cornerObject(api,h,x,y,i,t,stats.worldIds.length>i)})
 }}
 for(const p of PORTALS)if(visible(api,p.x,p.y,125))objects.push({x:p.x,y:p.y,draw:()=>portalRim(api,p,t,p.action==='achievements'?stats:stats.worldIds.includes(p.id))});
 if(visible(api,0,0))objects.push({x:0,y:0,draw:()=>instrument(api,t,stats)});
 objects.push({x:actor.x,y:actor.y,draw:()=>api.drawActor(actor)});
 objects.sort((a,b)=>a.x+a.y-b.x-b.y).forEach(q=>q.draw());
 for(const h of halls)roomWalls(api,h,true);
}
