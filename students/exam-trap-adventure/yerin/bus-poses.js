/* Yerin's shared 16-bit character poses. Original head/hair pixels and
   uniform palette; each frame is articulated, with fixed contact anchors. */
window.EXAM_YERIN_BUS_POSES={
 build(base){
  const source=base[4]||base[0],frames=[],sequences={},anchors=[],fps={};
  if(!source)throw Error('Yerin source sprite missing');
  // head, shoulder, hip, far elbow/hand, near elbow/hand, far knee/foot, near knee/foot, head tilt
  const idle=[[25,14],[24,22],[24,30],[20,26],[19,31],[29,26],[29,31],[22,36],[21,43],[27,36],[28,43],0];
  const sit=[[23,16],[22,24],[22,26],[24,27],[31,29],[28,26],[34,27],[32,31],[35,43],[34,32],[39,43],.12];
  const read=[[23,17],[22,24],[22,26],[26,27],[31,29],[29,25],[34,28],[32,31],[35,43],[34,32],[39,43],.22];
  const up=[[25,18],[24,25],[23,33],[18,17],[19,5],[30,17],[23,5],[18,38],[15,43],[30,36],[33,41],-.1];
  const swing=[[25,17],[25,24],[29,31],[19,16],[20,5],[30,15],[23,5],[36,34],[39,38],[34,39],[38,43],.13];
  const brace=[[25,19],[24,26],[23,32],[15,24],[8,20],[32,24],[40,19],[16,36],[12,43],[30,36],[35,43],.05];
  const crouch=[[24,24],[24,30],[22,35],[18,34],[15,41],[29,34],[35,40],[16,39],[12,43],[30,39],[36,43],.10];
  const reach=[[27,24],[24,30],[22,35],[18,34],[15,40],[32,34],[38,42],[16,39],[12,43],[30,39],[36,43],.13];
  const carry=[[25,14],[24,22],[24,30],[28,25],[33,27],[29,25],[35,27],[22,36],[21,43],[27,36],[28,43],0];
  const windup=[[23,17],[23,24],[23,31],[17,25],[12,29],[20,20],[12,18],[18,37],[14,43],[28,37],[33,43],-.2];
  const release=[[28,15],[25,23],[23,31],[20,27],[17,32],[33,19],[43,15],[20,37],[15,43],[30,36],[34,43],.25];
  const watch=[[25,16],[24,22],[24,30],[20,24],[30,24],[29,23],[31,23],[22,36],[21,43],[27,36],[28,43],.22];
  const blend=(a,b,t)=>a.map((v,i)=>Array.isArray(v)?v.map((n,k)=>n+(b[i][k]-n)*t):v+(b[i]-v)*t);
  function render(p,prop){
   const [h,s,b,fe,fh,ne,nh,fk,ff,nk,nf,angle]=p,cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.imageSmoothingEnabled=false;c.scale(2,2);
   const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
   function line(A,B,w,k){const dx=B[0]-A[0],dy=B[1]-A[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)*2));for(let i=0;i<=n;i++)R(A[0]+dx*i/n-w/2,A[1]+dy*i/n-w/2,w,w,k)}
   function leg(k,f,far){line(b,k,5,'#342b39');line(b,k,3,far?'#a87775':'#dab19e');line(k,f,4,'#382d40');line(k,f,2,far?'#8f6667':'#bd8f83');R(f[0]-2,f[1]-2,5,3,'#eee0d2');R(f[0]-2,f[1],6,2,'#5b3949')}
   function arm(e,d,far){line(s,e,5,'#38293a');line(s,e,3,far?'#49334c':'#66506b');line(e,d,3,'#4b374f');R(d[0]-1,d[1]-1,3,3,'#dba993');R(d[0],d[1]-1,2,1,'#f0cdb1')}
   leg(fk,ff,true);arm(fe,fh,true);leg(nk,nf,false);
   // Dark skirt with original jacket's muted plum palette.
   c.fillStyle='#392b3e';c.beginPath();c.moveTo(b[0]-4,b[1]-2);c.lineTo(b[0]+4,b[1]-2);c.lineTo(b[0]+7,b[1]+7);c.lineTo(b[0]-7,b[1]+7);c.closePath();c.fill();
   for(let i=-4;i<=4;i+=3)line([b[0]+i,b[1]],[b[0]+i*1.25,b[1]+5],1,'#615066');
   line([s[0]-5,s[1]+2],[b[0]-5,b[1]-3],7,'#342539');line([s[0]-5,s[1]+2],[b[0]-5,b[1]-3],5,'#925979');
   line(s,b,8,'#302638');line(s,b,6,'#51405c');line([s[0]+2,s[1]],[b[0]+2,b[1]-1],2,'#877080');line([s[0]+2,s[1]],[s[0]+3,s[1]+4],1,'#edc9b7');
   arm(ne,nh,false);
   // Preserve the exact source face and hair, including its original shading.
   c.save();c.translate(h[0],h[1]);c.rotate(angle);c.drawImage(source,24,10,44,34,-11,-8.5,22,17);c.restore();
   if(prop==='book'){R(nh[0]-5,nh[1]-3,10,5,'#8a5263');R(nh[0]-4,nh[1]-3,8,4,'#efe3c5');R(nh[0],nh[1]-3,1,4,'#a9a293')}
   if(prop==='watch'){R(fh[0]-1,fh[1]-1,3,3,'#403a4c');R(fh[0],fh[1],1,1,'#c4e3d8')}
   return cv
  }
  function add(name,keys,count,prop,rate=12){sequences[name]=[];fps[name]=rate;for(let i=0;i<count;i++){const t=i/(count-1);let j=1;while(j<keys.length-1&&t>keys[j][0])j++;const [lo,a]=keys[j-1],[hi,b]=keys[j],q=(t-lo)/(hi-lo),p=blend(a,b,q*q*(3-2*q));sequences[name].push(frames.length);frames.push(render(p,prop));anchors.push({hand:[(p[4][0]+p[6][0])/2,(p[4][1]+p[6][1])/2],near:p[6],foot:[24,45]})}}
  // An actual crossing-leg walk cycle rather than a slowed run sprite.
  const stepA=[[25,14],[24,22],[24,30],[22,26],[25,31],[28,27],[25,31],[18,36],[15,43],[31,36],[34,43],0];
  const passA=[[25,13],[24,21],[24,29],[22,26],[23,30],[28,25],[29,30],[24,35],[28,42],[24,36],[23,43],0];
  const stepB=[[25,14],[24,22],[24,30],[20,26],[17,31],[30,26],[33,31],[31,36],[34,43],[18,36],[15,43],0];
  const passB=[[25,13],[24,21],[24,29],[22,26],[23,30],[28,25],[29,30],[24,36],[23,43],[24,35],[28,42],0];
  add('walk',[[0,stepA],[.25,passA],[.5,stepB],[.75,passB],[1,stepA]],16,undefined,12);
  add('stand',[[0,sit],[1,idle]],12);
  add('sit',[[0,idle],[1,sit]],12);add('study',[[0,read],[.5,sit],[1,read]],18,'book',8);
  add('climb',[[0,crouch],[.38,up],[.72,swing],[1,brace]],24);add('swing',[[0,up],[.5,swing],[1,up]],24);
  add('balance',[[0,brace],[.5,blend(brace,idle,.22)],[1,brace]],16);add('duck',[[0,brace],[.5,crouch],[1,brace]],16);
  add('pickup',[[0,brace],[.5,reach],[1,carry]],20);add('carry',[[0,carry],[1,carry]],2);
  add('throw',[[0,carry],[.35,windup],[.55,release],[1,brace]],24);
  add('watch',[[0,idle],[.3,watch],[.75,watch],[1,idle]],18,'watch',12);
  return {frames,sequences,anchors,fps}
 }
};