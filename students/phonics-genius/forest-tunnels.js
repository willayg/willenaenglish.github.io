// Hand-shaped passages at the existing walking surfaces. No new collision
// geometry, hazards or inputs: these are true visual depth changes. The rear
// cavity and front lip are separate vectors. The same front lip is replayed
// into a small actor-size canvas, never over the HUD or unrelated waypoints.
const path=d=>new Path2D(d);
const intersects=(a,l,t,r,b)=>a[0]<=r&&a[2]>=l&&a[1]<=b&&a[3]>=t;
const stroke=(g,p,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p)};
const fill=(g,p,c)=>{g.fillStyle=c;g.fill(p)};
const definitions=[
 // The massive tree foot becomes a natural arch over the ground route.
 {id:0,x:550,owner:2,w:102,h:143,kind:'wood',
  outside:'M-104 13Q-83 -2 -76 -34L-80 -48Q-64 -76 -44 -87L-37 -102Q-17 -112 -10 -138Q13 -127 23 -109Q45 -106 56 -81L67 -76Q81 -54 77 -35Q87 -12 105 12Q69 10 55 8L-72 8Q-89 12 -104 13Z',
  inside:'M-49 4Q-44 -10 -49 -25L-46 -34C-45 -53 -32 -77 -10 -81L-4 -85Q3 -81 11 -81C31 -80 43 -60 47 -32L44 -22Q48 -10 48 4Z',
  grain:['M-89 8Q-66 -18 -67 -43Q-55 -75 -28 -90Q-12 -104 -9 -125','M91 8Q70 -21 68 -46Q52 -77 28 -91','M-68 -1Q-55 -15 -57 -32','M5 -110Q32 -104 40 -91']},
 // A hollow trunk embraces the stone terrace in the screenshot.
 {id:2,x:930,owner:4,w:76,h:123,kind:'wood',
  outside:'M-76 10Q-66 -5 -63 -27L-65 -39Q-55 -64 -34 -78Q-23 -98 -20 -120L-7 -111L10 -121Q23 -104 27 -92Q50 -83 64 -62L61 -50Q70 -26 67 -9L76 10L48 11L-48 11Z',
  inside:'M-43 4Q-41 -12 -43 -24L-40 -32C-38 -55 -27 -76 -5 -79L3 -78C21 -80 37 -60 42 -34L40 -24Q44 -11 43 4Z',
  grain:['M-70 6Q-60 -19 -58 -39Q-51 -61 -33 -76Q-20 -91 -19 -106','M66 6Q59 -22 57 -43Q48 -65 29 -79Q15 -99 12 -108','M-62 -14l11 -5 -5 -15','M61 -35l-8 -6 4 -12']},
 // An arch of ruined masonry, embedded beside the huge living trunk.
 {id:8,x:1320,owner:5,w:75,h:108,kind:'stone',
  outside:'M-73 7L-72 -23L-66 -43L-69 -50L-56 -70L-40 -79L-33 -91L-10 -99L4 -107L23 -96L39 -96L50 -81L65 -67L62 -57L71 -43L73 7Z',
  inside:'M-48 4L-48 -25Q-48 -58 -27 -73Q-5 -91 18 -79Q46 -64 48 -25L48 4Z',
  grain:['M-69 -23L-48 -28','M-68 -49L-42 -47','M-55 -72L-32 -68','M-25 -92L-13 -83','M10 -101L6 -83','M38 -94L25 -76','M61 -67L42 -59','M68 -39L46 -38','M73 -13L48 -16']},
 // A curved root over a high bough: a much lighter, low canopy passage.
 {id:9,x:1886,owner:6,w:78,h:117,kind:'wood',
  outside:'M-75 10Q-68 -14 -64 -35Q-59 -64 -34 -80L-30 -91Q-13 -91 3 -105L19 -117Q30 -101 39 -92Q57 -83 66 -65L64 -53Q77 -23 72 -9L80 9L49 10L-48 10Z',
  inside:'M-46 4Q-43 -12 -46 -22L-42 -34Q-41 -55 -23 -74Q1 -86 15 -78L24 -71Q45 -54 45 -29L42 -18Q48 -10 46 4Z',
  grain:['M-66 5Q-58 -24 -55 -42Q-49 -63 -27 -78Q-7 -88 12 -106','M70 6Q63 -20 59 -42Q47 -68 27 -81','M-60 -32l9 -8 -4 -11','M57 -49l-9 -10']}
];
export function createForestTunnels(P,height,woodGradient){
 const tunnels=definitions.map((o,i)=>{
  const p=P[o.id],y=height(p,o.x),dy=(height(p,o.x+12)-height(p,o.x-12))/24,ang=Math.atan(dy);
  const outer=path(o.outside),inner=path(o.inside),ring=new Path2D(outer);ring.addPath(inner);
  return {...o,y,ang,outer,inner,ring,details:o.grain.map(path),b:[o.x-o.w-12,y-o.h-15,o.x+o.w+15,y+24]};
 });
 function back(g,o){
  g.save();g.translate(o.x,o.y);g.rotate(o.ang);
  // Depth shading remains on the BACK plane, behind Bunny Fox, not a wall.
  const shadow=g.createLinearGradient(0,-o.h,0,7);shadow.addColorStop(0,'#202d49');shadow.addColorStop(.53,'#273d52');shadow.addColorStop(1,'#43646a');
  fill(g,o.inner,shadow);
  g.save();g.clip(o.inner);
  const mist=g.createRadialGradient(-8,-8,1,-8,-8,60);mist.addColorStop(0,'#89bbaf40');mist.addColorStop(1,'#426a6900');
  g.fillStyle=mist;g.fillRect(-60,-90,120,95);
  if(o.kind==='wood'){
   stroke(g,path('M-42 0Q-36 -21 -39 -42Q-33 -67 -15 -75'),'#22384b88',5);
   stroke(g,path('M43 0Q38 -22 35 -45'),'#6c8d8160',3);
  }
  // The distant opening lit from the far side, offset by a few pixels.
  stroke(g,path('M-26 -4Q-32 -29 -13 -52Q3 -67 20 -49Q32 -30 29 -3'),'#6b93853a',3);
  stroke(g,path('M-46 1Q0 -3 47 1'),'#81978888',1.6);
  g.restore();g.restore()
 }
 function front(g,o,stage){
  g.save();g.translate(o.x,o.y);g.rotate(o.ang);
  const wood=o.kind==='wood'?woodGradient(g,o.owner,o.x):null;
  let material=wood;
  if(!wood){material=g.createLinearGradient(-50,-100,50,9);material.addColorStop(0,'#728b84');material.addColorStop(.35,'#506a70');material.addColorStop(1,'#3b5260')}
  g.fillStyle=material;g.fill(o.ring,'evenodd');
  g.save();g.clip(o.ring,'evenodd');
  // Grain and chisel marks fade into the dark recess. Keep the edges
  // asymmetrical; the crown/roots are never additional playable surfaces.
  stroke(g,o.inner,o.kind==='wood'?'#253c4c':'#304657',9);
  stroke(g,o.inner,'#8a9c903d',1.7);
  for(let i=0;i<o.details.length;i++)stroke(g,o.details[i],o.kind==='wood'?(i%2?'#233b4c99':'#839b8a88'):'#2c46578a',i%2?2:2.3);
  if(o.kind==='wood'){
   // Short bark chips, not a large continuous artificial outline.
   fill(g,path('M-61 -55l-7 3 1 12 4-6 4-1Z'),'#79908450');
   fill(g,path('M52 -71l7 5 3 10-7-4Z'),'#263b4b88');
   stroke(g,path('M-47 -84l8-5 2-7M38 -92l6 7 5 2'),'#93a59055',1.4);
  }else{
   fill(g,path('M-41 -84l-13 10 7 2 12-11Z'),'#a1b09d45');
   fill(g,path('M45 -76l11 9 3 8 -9-6Z'),'#273d4d80');
  }
  if(stage){
   const moss=stage===5?'#9ca67c':'#7b9977';
   stroke(g,path('M-69 -17q2-7 6-9M62 -44q-5 -8 -8-11M-31 -93q8 -4 13 -6'),moss,2.2);
  }
  g.restore();g.restore()
 }
 const near=(o,x,y,from,to)=> (from===o.id||to===o.id)&&intersects(o.b,x-28,y-54,x+28,y+3)&&Math.abs(y-height(P[o.id],x))<90;
 return {
  back(g,stage,l,t,r,b){for(const o of tunnels)if(intersects(o.b,l,t,r,b))back(g,o)},
  front(g,stage,l,t,r,b){for(const o of tunnels)if(intersects(o.b,l,t,r,b))front(g,o,stage)},
  near(x,y,from,to){return tunnels.some(o=>near(o,x,y,from,to))},
  actor(g,stage,x,y,from,to){for(const o of tunnels)if(near(o,x,y,from,to))front(g,o,stage)}
 }
}
