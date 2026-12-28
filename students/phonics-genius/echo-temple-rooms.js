// Isometric rooms use actual world-space wall volumes, never flat screen panels.
// Every room has an entry slit in the west wall and an exit in its north wall.
export const ROOMS=[
 {name:'Jade Courtyard',sky:['#243f49','#688f83','#dbc6a0'],floor:['#83a398','#8da99c','#94afa1','#9ab5a3'],road:['#aebeb2','#b4c4ac','#c5cbb0'],center:['#d5d4b8','#c9cfb4','#bfc9ad'],wall:['#9bb6ad','#6f9589','#527d79'],trim:'#d3d8b9',joint:'#466b654e',gem:'#a6efd1',base:['#719187','#496c69','#5b7f77'],height:2.8,kind:'ruin'},
 {name:'Amber Gardens',sky:['#5b3d51','#b57568','#f0c096'],floor:['#b28c77','#bd9980','#c6a78a','#b79a86'],road:['#d4ad8b','#ddb999','#cfa988'],center:['#e8c6a0','#d9bba1','#e1c09b'],wall:['#d6ab91','#b18476','#8c675e'],trim:'#f0cfaa',joint:'#714d4f55',gem:'#ffccab',base:['#b5967a','#7a5f58','#957567'],height:3.1,kind:'garden'},
 {name:'Moonwater Halls',sky:['#163942','#326b76','#99bfab'],floor:['#6d9c9d','#80aaaa','#80b1ad','#729fa4'],road:['#adcbbe','#bad1bd','#a8c6bf'],center:['#d3e4c9','#c0d4c7','#b8d2c9'],wall:['#8ac0c2','#548e9a','#376c7b'],trim:'#cde6cf',joint:'#35647066',gem:'#97fff1',base:['#73a1a4','#38646f','#54838b'],height:3.25,kind:'water'},
 {name:'Amethyst Sanctuary',sky:['#262440','#5c4168','#aa8199'],floor:['#777491','#817994','#827d97','#8a819b'],road:['#a6a0b1','#b3a8b6','#b7aebd'],center:['#d6c9c6','#cec2c3','#c1b4c1'],wall:['#a498ba','#7d739f','#585675'],trim:'#e1d3c8',joint:'#483f6659',gem:'#f6c6ec',base:['#8e839e','#514c6e','#6a617f'],height:3.65,kind:'crystal'},
 {name:'Sunlit Archive',sky:['#5c536e','#aaa3bc','#e8d4af'],floor:['#a9a4b5','#b5abb9','#aeb0c2','#bdb7c4'],road:['#d9c9ba','#d1c9c8','#c6c5d2'],center:['#efe0bd','#dcd2cb','#d8d1d0'],wall:['#c5bccb','#9e94b0','#7e7899'],trim:'#f3ddb3',joint:'#66557b56',gem:'#ffdba7',base:['#ac9eb7','#706886','#8b829d'],height:3.1,kind:'ruin'},
 {name:'Starlight Observatory',sky:['#20263f','#4e5480','#c7b2dc'],floor:['#777fa2','#8a90ac','#8188a8','#9495b6'],road:['#b4b7cd','#c1bfd0','#b5b1d2'],center:['#e1d9d6','#d6cfe0','#ccc8dd'],wall:['#b4b4d2','#858caf','#5d6895'],trim:'#e5d6bd',joint:'#43516f77',gem:'#c8eaff',base:['#9196b9','#4f577c','#707d9f'],height:3.7,kind:'crystal'},
 {name:'The Living Sanctuary',sky:['#38605f','#8ac2a4','#f8d9ab'],floor:['#83b79d','#98c5a0','#91c1a2','#a2c6a3'],road:['#c5d7af','#d6ddb0','#c7d6af'],center:['#f0e6bc','#e3e3b4','#d8dfb1'],wall:['#a5c9af','#7dada1','#588b83'],trim:'#ebdfb7',joint:'#4f817050',gem:'#fff0a5',base:['#9cbda1','#53877c','#71a28f'],height:1.4,kind:'final'}
];
const pt=(api,x,y,z=0)=>{const p=api.screen(x,y);return [p.x,p.y-z*api.scale*43]};
function face(api,points,color,stroke=null){api.path(points.map(p=>pt(api,...p)),color,stroke)}
function edge(api,points,color,width=1){api.line(points.map(p=>pt(api,...p)),color,width*api.scale)}
export function prism(api,x,y,dx,dy,z0,z1,p){
 const a=[x,y],b=[x+dx,y],c=[x+dx,y+dy],d=[x,y+dy];
 const lift=(p,z)=>[...p,z];
 face(api,[lift(d,z0),lift(c,z0),lift(c,z1),lift(d,z1)],p.wall[1]);
 face(api,[lift(b,z0),lift(c,z0),lift(c,z1),lift(b,z1)],p.wall[2]);
 face(api,[lift(a,z1),lift(b,z1),lift(c,z1),lift(d,z1)],p.wall[0]);
}
// The panels are actual upright wall segments. Thin moulding and alternating joints
// are on the vertical wall face and have the same camera projection.
function blockWall(api,p,axis,start,end,base,height,far=true){
 if(end<=start)return;const fixed=far?-7.14:6.92,thick=far?.36:.23,span=end-start;
 const xy=(u,z)=>axis==='x'?[u,fixed+thick,z]:[fixed+thick,u,z];
 if(axis==='x')prism(api,start,fixed,span,thick,base,height,p);else prism(api,fixed,start,thick,span,base,height,p);
 const side=axis==='x'?p.wall[1]:p.wall[2];const rows=Math.ceil((height-base)/.58);
 for(let k=1;k<rows;k++){const z=base+(height-base)*k/rows;edge(api,[xy(start,z),xy(end,z)],p.joint,1.25)}
 for(let k=0;k<rows;k++){const za=base+(height-base)*k/rows,zb=base+(height-base)*(k+1)/rows;for(let u=start+((k%2)?1.17:.55);u<end-.12;u+=1.45)edge(api,[xy(u,za),xy(u,zb)],p.joint,1)}
 if(axis==='x')prism(api,start-.02,fixed-.04,span+.04,thick+.08,height,height+.13,{wall:[p.trim,side,p.wall[2]]});else prism(api,fixed-.04,start-.02,thick+.08,span+.04,height,height+.13,{wall:[p.trim,p.wall[1],side]});
}
function pilaster(api,p,axis,u,height){const a=axis==='x'?{x:u-.18,y:-6.87}:{x:-6.87,y:u-.18};prism(api,a.x-.07,a.y-.07,.5,.5,0,.22,{wall:[p.trim,p.wall[1],p.wall[2]]});prism(api,a.x,a.y,.35,.35,.22,height,p);prism(api,a.x-.06,a.y-.06,.47,.47,height,height+.14,{wall:[p.trim,p.wall[1],p.wall[2]]})}
function wallDoor(api,p,axis,open,t,entry=false){
 const ht=Math.max(2.5,p.height+.15),fixed=-6.78,half=1.2;
 const xy=(u,z)=>axis==='x'?[u,fixed,z]:[fixed,u,z];
 // Real doorway: the wall is interrupted, with lintel spanning the opening.
 blockWall(api,p,axis,-7.15,-half,0,ht);blockWall(api,p,axis,half,7.15,0,ht);
 if(axis==='x')prism(api,-half,-7.14,half*2,.36,2.12,ht,p);else prism(api,-7.14,-half,.36,half*2,2.12,ht,p);
 for(const k of [-1,1])pilaster(api,p,axis,k*1.28,ht);
 const outline=[xy(-1.18,0),xy(-1.18,1.56),xy(-.72,2.06),xy(0,2.24),xy(.72,2.06),xy(1.18,1.56),xy(1.18,0)];
 const inset=[xy(-.90,0),xy(-.90,1.48),xy(-.52,1.88),xy(0,2.02),xy(.52,1.88),xy(.90,1.48),xy(.90,0)];
 face(api,outline,p.trim);face(api,inset,'#1d3945');
 if(open){const c=pt(api,...xy(0,1.0));api.glow(c[0],c[1],70*api.scale,p.gem+'70');
  const points=[xy(-.83,0),xy(-.83,1.42),xy(-.48,1.82),xy(0,1.95),xy(.48,1.82),xy(.83,1.42),xy(.83,0)];
  const top=pt(api,...xy(0,1.9)),bot=pt(api,...xy(0,0));
  const q=api.g.createLinearGradient(top[0],top[1],bot[0],bot[1]);q.addColorStop(0,p.gem);q.addColorStop(.63,p.wall[2]);q.addColorStop(1,p.gem);
  face(api,points,q);for(let i=0;i<9;i++){const x=Math.sin(t/680+i*2.3)*.63,z=(t/700+i*.23)%1.8,q=pt(api,...xy(x,z));api.oval(q[0],q[1],2*api.scale,1.7*api.scale,'#fff4c2')}
 }else{
  // Closed stone doors sit flush in the carved jamb and have a central seam.
  face(api,[xy(-.83,.05),xy(-.83,1.42),xy(-.47,1.81),xy(0,1.98),xy(0,.05)],p.wall[1]);
  face(api,[xy(0,.05),xy(0,1.98),xy(.47,1.81),xy(.83,1.42),xy(.83,.05)],p.wall[2]);
  edge(api,[xy(0,.04),xy(0,1.86)],'#233f4d',1.6);
  for(let k=-1;k<=1;k+=2){edge(api,[xy(k*.60,.35),xy(k*.30,.74),xy(k*.57,1.19)],p.trim+'86',1.4)}
 }
 const j=pt(api,...xy(0,2.33));api.glow(j[0],j[1],open?29*api.scale:13*api.scale,p.gem+(open?'86':'30'));api.diamond(j[0],j[1],6*api.scale,10*api.scale,open?p.gem:p.wall[0]);
 // step projects into the room; the opening is not a detached arch.
 if(axis==='x')prism(api,-1.02,-6.76,2.04,.45,0,.12,{wall:[p.trim,p.wall[1],p.wall[2]]});
 else prism(api,-6.76,-1.02,.45,2.04,0,.12,{wall:[p.trim,p.wall[1],p.wall[2]]});
}
export function rearWalls(api,p,open,t,final=false){
 wallDoor(api,p,'x',open&&!final,t);wallDoor(api,p,'y',true,t,true);
 for(const u of [-5,-3,3,5]){pilaster(api,p,'x',u,Math.max(2,p.height-.18));pilaster(api,p,'y',u,Math.max(2,p.height-.18))}
}
export function frontWalls(api,p){blockWall(api,p,'x',-7.1,7.1,0,.22,false);blockWall(api,p,'y',-7.1,7.1,0,.22,false)}
export function altar(api,p,q,lit,t){
 const {g,scale:s,block,oval,glow,diamond,line}=api;
 block(q.x,q.y,46*s,26*s,10*s,p.wall[0],p.wall[1],p.wall[2]);
 block(q.x,q.y-10*s,35*s,20*s,9*s,p.trim,p.wall[1],p.wall[2]);
 oval(q.x,q.y-12*s,25*s,12*s,p.wall[2]);oval(q.x,q.y-14*s,20*s,9*s,lit?p.gem:'#315663');
 const qx=q.x,qy=q.y-43*s;glow(qx,qy,(lit?59:28)*s,p.gem+(lit?'a0':'30'));
 diamond(qx,qy+Math.sin(t/600)*3*s,13*s,23*s,lit?p.gem:p.wall[0]);line([[qx,qy-19*s],[qx-4*s,qy],[qx,qy+20*s]],'#fff4d4ba',1.4*s);
 if(lit)for(let i=0;i<9;i++){const a=t/630+i*2.4;oval(qx+Math.cos(a)*33*s,qy+Math.sin(a)*16*s,2*s,2*s,'#fff8c9')}
}
export const DECOR=[[-5.5,-5.5],[-5.5,5.3],[5.5,-5.5],[5.3,5.3],[-3.9,-2.4],[3.9,2.4],[-2.3,4.6],[2.3,-4.6]];
export function roomDecor(api,p,t){
 const coords=DECOR;
 return coords.map(([x,y],i)=>({x,y,draw:q=>{
  const {scale:s,g,block,oval,glow,diamond,line}=api;
  if(p.kind==='ruin'||p.kind==='crystal'){
   const ht=p.kind==='crystal'?(.9+i%3*.25):(.45+i%3*.26);prism(api,x-.25,y-.25,.5,.5,0,.13,{wall:[p.trim,p.wall[1],p.wall[2]]});prism(api,x-.19,y-.19,.38,.38,.13,ht,p);
   if(p.kind==='crystal'){glow(q.x,q.y-ht*43*s-20*s,40*s,p.gem+'65');diamond(q.x,q.y-ht*43*s-17*s,10*s,23*s,p.gem);line([[q.x,q.y-ht*43*s-39*s],[q.x,q.y-ht*43*s-3*s]],'#fff9e1a4',1.5*s)}
   else prism(api,x-.23,y-.23,.46,.46,ht,ht+.14,{wall:[p.trim,p.wall[1],p.wall[2]]})
  }else if(p.kind==='water'){
   block(q.x,q.y,26*s,14*s,7*s,p.trim,p.wall[1],p.wall[2]);oval(q.x,q.y-2*s,20*s,10*s,'#286b79');oval(q.x,q.y-3*s,15*s,7*s,'#68d3d4');for(let k=0;k<4;k++){const a=(t/900+k*.25)%1;g.strokeStyle='#c3ffeb';g.globalAlpha=(1-a)*.7;g.lineWidth=s;g.beginPath();g.ellipse(q.x,q.y-3*s,(3+14*a)*s,(2+6*a)*s,0,0,Math.PI*2);g.stroke();g.globalAlpha=1}line([[q.x,q.y-6*s],[q.x,q.y-25*s+Math.sin(t/350)*2*s]],'#adf9eb',2*s);oval(q.x,q.y-26*s,3*s,4*s,p.gem)
  }else{
   block(q.x,q.y,19*s,11*s,5*s,p.trim,p.wall[1],p.wall[2]);line([[q.x,q.y-3*s],[q.x-4*s,q.y-35*s],[q.x+1*s,q.y-49*s]],'#496f62',4*s);
   const c=['#e6adba','#f2ce93','#a5ddc8'][i%3];oval(q.x-11*s,q.y-45*s,16*s,12*s,p.kind==='final'?c:'#91bf93');oval(q.x+10*s,q.y-41*s,16*s,12*s,p.kind==='final'?p.gem:'#a7cc9b');oval(q.x,q.y-56*s,16*s,14*s,p.kind==='final'?c:'#b8d8aa');glow(q.x,q.y-47*s,30*s,c+'40')
  }
 }}))
}

// Each storey has two wings. Only the connecting doorway is open; stairs are
// actual stacked treads, with their own rise/descent in the same world projection.
export const STAIR_UP={x:-5.2,y:-3.5,endX:-5.2,endY:-6.12,z:1.85};
export const STAIR_DOWN={x:5.2,y:-3.5,endX:5.2,endY:-6.12,z:-1.45};
export function connectingDoor(wing){return wing===0?{x:0,y:-6.65,axis:'x'}:{x:-6.65,y:0,axis:'y'}}
export function towerRear(api,p,wing,t,final=false){
 if(final){rearWalls(api,p,false,t,true);return}
 const axis=wing===0?'x':'y',other=axis==='x'?'y':'x';
 wallDoor(api,p,axis,true,t);blockWall(api,p,other,-7.15,7.15,0,p.height);
 for(const u of [-5,-3,3,5]){pilaster(api,p,axis,u,Math.max(2,p.height-.18));pilaster(api,p,other,u,Math.max(2,p.height-.18))}
}
export function towerStair(api,p,up,t){
 const stair=up?STAIR_UP:STAIR_DOWN,{x,y,endY,z}=stair;
 const width=1.22,depth=(y-endY)/8,base=y-depth*8,trim={wall:[p.trim,p.wall[1],p.wall[2]]};
 if(up){
  // Treads rise toward the rear wall, with a landing and solid side stringers.
  for(let k=7;k>=0;k--){const yy=y-(k+1)*depth,hh=(k+1)*z/8;prism(api,x-width/2,yy,width,depth+.025,0,hh,p);prism(api,x-width/2-.03,yy,width+.06,.05,hh-.035,hh,trim)}
  prism(api,x-width/2-.06,base-.33,width+.12,.34,0,z,trim);
  for(const side of [-1,1]){const xx=x+side*.67;for(let k=0;k<7;k++){const yy=y-k*depth,zz=k*z/8;prism(api,xx-.03,yy-.035,.06,.07,zz,zz+.30,trim)}edge(api,[[xx,y,.31],[xx,endY,z+.31]],p.trim,2.8)}
 }else{
  // A shaded opening descends through the floor; negative-z treads sit in its cutout.
  face(api,[[x-width*.66,y+.12,0],[x+width*.66,y+.12,0],[x+width*.66,base-.15,0],[x-width*.66,base-.15,0]],'#203b4a');
  for(let i=7;i>=0;i--){const yy=y-(i+1)*depth,hh=(i+1)*z/8;prism(api,x-width/2,yy,width,depth+.035,hh-.15,hh,{wall:[p.wall[0],p.wall[2],'#224655']})}
  for(const side of [-1,1]){const xx=x+side*.73;prism(api,xx-.055,base-.1,.11,y-base+.2,0,.20,trim);edge(api,[[xx,y+.12,.45],[xx,base-.1,.45]],p.trim,3)}
 }
 // Little crystals on the landing make the real stair target easy to read.
 const a=pt(api,x,y+.15,.22);api.glow(a[0],a[1],22*api.scale,p.gem+'55');api.diamond(a[0],a[1],5*api.scale,9*api.scale,p.gem)
}
