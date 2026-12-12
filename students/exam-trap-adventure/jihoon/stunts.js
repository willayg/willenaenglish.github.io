// Dedicated 48x48 articulated Jihoon stunt poses. Keep the approved head artwork;
// redraw each limb, torso and backpack for the specific pose rather than rotating a stock sprite.
window.EXAM_JIHOON_STUNTS={
 fps:{kipUp:10,somersault:12,wallRun:10,highKick:9,catchSoup:6,catchBag:8,shoeJump:9,heroLand:7},
 animations:{kipUp:[0,1,2,3,4,5,6],somersault:[6,7,8,9,10,11,12,6],wallRun:[13,14,15,14,13,14],highKick:[6,16,17,17,18,6],catchSoup:[19,20,21,20,19,22,6],catchBag:[6,23,24,25,6],shoeJump:[6,26,27,28,6],heroLand:[29,30,6]},
 build(base,pajama=false,bag=false){
 const hd=base[0]?.width===96,px=hd?2:1;
 const C=pajama?{ink:'#303746',jacket:'#5785a1',light:'#9bbfcf',shade:'#456478',pants:'#6b9aaf',pL:'#9bc3d1',shoe:'#ded0bd',trim:'#e4dfce',tie:'#87969e'}:{ink:'#292735',jacket:'#35445d',light:'#586c88',shade:'#283548',pants:'#5c5864',pL:'#827d89',shoe:'#eee4d0',trim:'#e3d5bd',tie:'#327bc0'};
 // joint coordinates: head, shoulders, hips, far elbow/hand, near elbow/hand,
 // far knee/foot, near knee/foot, head angle. Independent body poses.
 const P=[
 [[12,31],[19,31],[27,32],[17,35],[14,37],[21,36],[25,36],[33,34],[40,35],[33,30],[40,30],-1.35],
 [[13,33],[18,30],[25,24],[15,36],[10,39],[20,35],[15,39],[27,14],[33,17],[32,25],[37,17],-1.2],
 [[19,33],[22,27],[25,19],[16,32],[13,39],[27,33],[29,39],[32,12],[36,8],[20,11],[17,8],2.7],
 [[26,19],[22,23],[19,30],[18,24],[13,21],[25,28],[30,32],[27,34],[33,39],[18,37],[20,43],.7],
 [[27,20],[23,25],[21,32],[18,27],[15,32],[29,30],[33,33],[29,35],[30,43],[17,37],[17,43],.25],
 [[25,14],[24,22],[24,31],[20,25],[19,31],[29,25],[31,28],[22,37],[19,43],[27,37],[29,43],0],
 [[24,13],[24,21],[24,31],[20,26],[20,30],[28,25],[28,30],[21,37],[20,43],[27,37],[28,43],0],
 [[28,15],[24,22],[20,30],[18,22],[14,18],[29,25],[33,21],[15,34],[10,37],[24,34],[30,30],.5],
 [[31,23],[24,24],[16,23],[23,19],[25,15],[24,29],[29,31],[12,28],[14,34],[17,18],[23,15],1.55],
 [[24,34],[23,27],[23,19],[16,28],[13,32],[30,28],[34,31],[16,15],[20,9],[30,15],[29,9],3.05],
 [[14,25],[21,24],[28,23],[19,30],[14,32],[20,18],[14,15],[30,15],[24,12],[33,26],[29,32],-1.55],
 [[18,16],[23,22],[29,29],[23,17],[28,14],[18,26],[14,30],[23,35],[19,40],[32,34],[35,39],-.65],
 [[26,20],[23,26],[21,32],[19,27],[15,31],[29,28],[33,31],[17,37],[17,43],[29,36],[30,43],.22],
 [[24,10],[22,18],[19,28],[18,21],[15,27],[26,18],[30,13],[27,29],[34,28],[17,36],[10,40],.28],
 [[26,11],[24,19],[21,28],[20,15],[24,10],[29,23],[33,28],[16,31],[9,31],[29,31],[35,26],.25],
 [[24,10],[23,18],[20,28],[17,22],[14,27],[27,16],[33,11],[28,25],[35,20],[15,35],[10,40],.30],
 [[24,14],[23,22],[23,31],[17,24],[13,27],[28,25],[33,22],[20,37],[20,43],[30,30],[34,24],0],
 [[20,14],[21,22],[23,31],[15,24],[11,22],[27,24],[32,26],[20,37],[19,43],[32,25],[40,20],-.22],
 [[23,15],[23,23],[24,31],[17,24],[14,26],[29,23],[33,21],[21,37],[20,43],[30,34],[34,39],0],
 [[22,13],[23,22],[24,31],[19,26],[17,30],[28,24],[32,20],[21,37],[20,43],[27,37],[28,43],-.25],
 [[22,12],[23,22],[24,31],[19,26],[16,29],[28,21],[34,16],[21,37],[20,43],[27,37],[28,43],-.50],
 [[22,11],[23,22],[24,31],[18,25],[15,30],[28,19],[32,14],[21,37],[20,43],[27,37],[28,43],-.63],
 [[24,13],[24,22],[24,31],[20,26],[20,30],[29,25],[34,28],[21,37],[20,43],[27,37],[28,43],0],
 [[24,15],[23,23],[23,31],[19,20],[15,16],[28,18],[32,13],[21,37],[20,43],[28,36],[31,42],0],
 [[24,15],[24,23],[24,31],[18,18],[15,11],[30,18],[33,11],[21,37],[20,43],[27,37],[28,43],0],
 [[24,13],[24,21],[24,31],[18,24],[19,29],[30,24],[29,29],[21,37],[20,43],[27,37],[28,43],0],
 [[24,16],[24,24],[24,31],[19,23],[16,20],[29,23],[32,20],[18,35],[17,42],[30,35],[31,42],0],
 [[24,13],[24,21],[24,29],[18,22],[15,17],[30,22],[33,17],[18,34],[18,39],[30,34],[30,39],0],
 [[24,19],[24,26],[24,32],[18,28],[15,30],[30,28],[33,30],[18,36],[18,43],[30,36],[30,43],0],
 [[25,23],[24,29],[22,33],[17,32],[11,40],[30,31],[36,34],[16,36],[10,42],[28,36],[34,43],.14],
 [[25,19],[24,26],[23,32],[18,29],[15,34],[30,28],[33,31],[17,37],[15,43],[29,37],[31,43],.1]
 ];
 function render(j,textured=false){
 const [h,s,b,fe,fh,ne,nh,fk,ff,nk,nf,ang]=j,cv=document.createElement('canvas');cv.width=cv.height=48*px;const a=cv.getContext('2d');a.imageSmoothingEnabled=false;a.scale(px,px);
 const R=(x,y,w,h,c)=>{a.fillStyle=c;a.fillRect(Math.round(x),Math.round(y),w,h)};
 function line(A,B,w,c){if(hd){a.strokeStyle=c;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(A[0],A[1]);a.lineTo(B[0],B[1]);a.stroke();return}const n=Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),1);for(let i=0;i<=n;i++)R(A[0]+(B[0]-A[0])*i/n-Math.floor(w/2),A[1]+(B[1]-A[1])*i/n-Math.floor(w/2),w,w,c)}
 function cloth(A,B,w,kind){if(textured!==true||!hd||pajama)return;const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy);if(len<1)return;const crop=kind==='pants'?[43,64,7,16]:[43,38,7,17];a.save();a.translate(A[0],A[1]);a.rotate(Math.atan2(dy,dx)-Math.PI/2);a.beginPath();a.rect(-w/2,0,w,len);a.clip();a.globalAlpha=.58;a.drawImage(base[0],...crop,-w/2,0,w,len);a.restore()}
 function leg(k,f,far){line(b,k,6,C.ink);line(k,f,5,C.ink);line(b,k,4,far?C.shade:C.pants);line(k,f,3,far?C.pants:C.pL);cloth(b,k,4,'pants');cloth(k,f,3,'pants');R(f[0]-2,f[1]-1,6,3,C.ink);R(f[0]-1,f[1]-1,5,2,C.shoe)}
 function arm(e,d,far){line(s,e,4,C.ink);line(e,d,3,C.ink);line(s,e,3,far?C.shade:C.light);line(e,d,2,far?C.shade:C.jacket);cloth(s,e,3,'jacket');cloth(e,d,2,'jacket');R(d[0]-1,d[1]-1,3,3,'#c69a86');R(d[0],d[1]-1,2,1,'#ead0b6')}
 leg(fk,ff,true);arm(fe,fh,true);
 const len=Math.hypot(b[0]-s[0],b[1]-s[1])||1,ux=(b[0]-s[0])/len,uy=(b[1]-s[1])/len,rx=uy,ry=-ux;
 if(bag){const u=[s[0]-rx*4+ux*2,s[1]-ry*4+uy*2],v=[u[0]+ux*8,u[1]+uy*8];line(u,v,7,C.ink);line(u,v,5,'#51546a');line([u[0]-rx,u[1]-ry],[v[0]-rx,v[1]-ry],2,'#777b89')}
 leg(nk,nf,false);line(s,b,8,C.ink);line(s,b,6,C.jacket);cloth(s,b,5,'jacket');line([s[0]-rx*2,s[1]-ry*2],[b[0]-rx*2,b[1]-ry*2],2,C.shade);line([s[0]+rx*2,s[1]+ry*2],[b[0]+rx*2,b[1]+ry*2],1,C.trim);
 if(!pajama){line([s[0]+rx,s[1]+ry],[s[0]+rx+ux*6,s[1]+ry+uy*6],2.5,'#eee0cd');line([s[0]+rx,s[1]+ry],[s[0]+rx+ux*6,s[1]+ry+uy*6],1.3,C.tie);if(hd){R(s[0]+ux*5-rx*.8,s[1]+uy*5-ry*.8,.8,.8,'#c8a16b');R(s[0]+ux*7-rx*.8,s[1]+uy*7-ry*.8,.8,.8,'#c8a16b')}}
 arm(ne,nh,false);
 a.save();a.translate(h[0],h[1]);a.rotate(ang);if(hd&&!pajama)a.drawImage(base[0],32,13,32,30,-8,-7,16,15);else a.drawImage(base[0],16*px,7*px,16*px,13*px,-8,-6,16,13);a.restore();return cv
 }
 // Generate two articulated in-between poses per transition, preserving the original keyframes.
 const frames=P.map(p=>render(p));
 for(const pairs of Object.values(window.EXAM_JIHOON_STUNTS.transitions)){
  for(const [from,to,idx] of pairs){
   const a=P[from],b=P[to];for(let j=1;j<=2;j++){
    const t=j/3,pose=a.map((v,k)=>{if(Array.isArray(v))return v.map((n,i)=>n+(b[k][i]-n)*t);let delta=b[k]-v;while(delta>Math.PI)delta-=2*Math.PI;while(delta<-Math.PI)delta+=2*Math.PI;return v+delta*t});
    frames[idx+j-1]=render(pose);
   }
  }
 }
 // A real forward tuck: pose in body-local space, then rotate the entire
 // articulated figure around its centre of mass. Limbs and shoes rotate together.
 const stand=P[6],land=P[12];
 const tuck=[[24,17],[22,24],[18,30],[26,26],[29,29],[28,25],[31,27],[28,23],[28,32],[31,25],[31,34],.18];
 const blend=(a,b,t)=>a.map((v,i)=>Array.isArray(v)?v.map((n,k)=>n+(b[i][k]-n)*t):v+(b[i]-v)*t);
 const clamp=t=>Math.max(0,Math.min(1,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const flipFrames=window.EXAM_JIHOON_STUNTS.animations.somersault;
 for(let i=0;i<flipFrames.length;i++){
  const t=i/(flipFrames.length-1);
  const pose=t<.24?blend(stand,tuck,ease(t/.24)):t<.72?tuck:blend(tuck,land,ease((t-.72)/.28));
  const angle=2*Math.PI*ease((t-.07)/.86);
  const body=render(pose),cv=document.createElement('canvas');cv.width=cv.height=48*px;
  const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
  if(hd&&!pajama&&base.length>=20){
   if(t<.12)ctx.drawImage(base[t<.06?10:11],0,0);
   else if(t>.87)ctx.drawImage(base[t<.95?13:0],0,0);
   else {const q=(t-.12)/.75;ctx.translate(48,55);ctx.rotate(2*Math.PI*q);ctx.drawImage(base[12],-48,-62)}
  }else{ctx.translate(24*px,26*px);ctx.rotate(angle);ctx.drawImage(body,-24*px,-26*px)}
  frames[flipFrames[i]]=cv;
 }
 // Kip-up: rock onto the shoulders, tuck both knees, drive both feet
 // together, then land in a balanced crouch. No independently spinning legs.
 const kipKeys=[
  [0,[[10,32],[17,34],[27,35],[19,37],[15,40],[21,37],[25,40],[33,36],[40,37],[34,33],[41,34],-1.42]],
  [.18,[[13,34],[19,33],[26,27],[17,37],[12,41],[21,37],[17,41],[32,21],[37,27],[31,19],[36,25],-1.02]],
  [.34,[[15,35],[20,32],[23,22],[17,36],[12,42],[23,36],[19,42],[26,14],[32,19],[28,15],[34,20],-.48]],
  [.54,[[21,25],[23,27],[23,19],[17,31],[12,35],[27,31],[31,34],[30,19],[37,23],[31,22],[37,26],.10]],
  [.70,[[25,20],[23,25],[20,32],[18,26],[15,31],[29,27],[33,31],[24,36],[30,41],[28,35],[33,42],.35]],
  [.82,[[25,21],[23,27],[21,33],[18,28],[16,33],[29,29],[33,32],[17,37],[18,43],[29,37],[31,43],.20]],
  [1,stand]
 ];
 const kipFrames=window.EXAM_JIHOON_STUNTS.animations.kipUp;
 for(let i=0;i<kipFrames.length;i++){
  const t=i/(kipFrames.length-1);let j=1;while(j<kipKeys.length-1&&t>kipKeys[j][0])j++;
  const [lo,a]=kipKeys[j-1],[hi,b]=kipKeys[j];
  frames[kipFrames[i]]=render(blend(a,b,ease((t-lo)/(hi-lo))));
 }
 // Head-first comic dive: reach ahead, extend the body, trail the feet.
 // Keep the silhouette stretched until the doorway hides the last of the feet.
 const diveKeys=[
  [0,[[25,14],[23,22],[20,31],[26,26],[32,24],[19,25],[15,29],[17,37],[13,43],[25,36],[28,43],.18]],
  [.19,[[29,15],[23,22],[17,28],[30,21],[36,17],[29,23],[36,20],[13,33],[8,39],[21,34],[19,41],.52]],
  [.40,[[32,21],[25,24],[16,27],[33,21],[42,19],[32,25],[42,24],[10,29],[4,31],[11,25],[5,26],1.16]],
  [.67,[[32,24],[25,25],[16,24],[33,24],[43,24],[32,27],[42,28],[10,24],[4,22],[10,27],[5,28],1.53]],
  [1,[[32,27],[25,25],[16,22],[33,27],[42,30],[32,29],[41,33],[10,21],[4,19],[10,23],[5,24],1.77]]
 ];
 const diveIds=window.EXAM_JIHOON_STUNTS.animations.bathDive;
 for(let i=0;i<diveIds.length;i++){const t=i/(diveIds.length-1);let j=1;while(j<diveKeys.length-1&&t>diveKeys[j][0])j++;const [lo,a]=diveKeys[j-1],[hi,b]=diveKeys[j];frames[diveIds[i]]=render(blend(a,b,ease((t-lo)/(hi-lo))))}
 if(hd&&!pajama&&base.length>=20){const land=window.EXAM_JIHOON_STUNTS.animations.heroLand;for(let i=0;i<land.length;i++)frames[land[i]]=base[i<land.length*.35?4:i<land.length*.68?13:0];const hop=window.EXAM_JIHOON_STUNTS.animations.shoeJump;for(let i=0;i<hop.length;i++){const t=i/(hop.length-1);frames[hop[i]]=base[t<.18?10:t<.42?11:t<.72?12:t<.9?13:0]}}
 // Moving-car balance: low centre of gravity, both feet planted, arms fighting the wind.
 const braceKeys=[
  [[26,20],[24,27],[22,34],[17,24],[10,21],[31,27],[39,23],[16,37],[12,43],[30,37],[35,43],.12],
  [[29,22],[26,29],[23,35],[18,27],[10,30],[33,26],[40,19],[17,38],[12,43],[30,38],[35,43],.22],
  [[24,18],[23,26],[22,33],[16,22],[8,18],[31,25],[39,27],[16,36],[12,43],[29,36],[35,43],-.05],
  [[21,20],[22,27],[23,34],[14,27],[7,30],[30,22],[37,17],[17,37],[12,43],[30,37],[35,43],-.15]
 ];
 const braceIds=window.EXAM_JIHOON_STUNTS.animations.carBrace;
 for(let i=0;i<braceIds.length;i++){const t=i/braceIds.length*braceKeys.length,j=Math.floor(t);frames[braceIds[i]]=render(blend(braceKeys[j],braceKeys[(j+1)%braceKeys.length],ease(t-j)))}
 // Jumping roundhouse: counter-wind, chamber the knee, rotate the hips,
 // snap the kicking leg out, retract, and recover. Fixed pose-space ground.
 const roundhouseKeys=[
 [0,[[25,15],[24,22],[23,31],[18,26],[15,30],[29,23],[34,19],[17,37],[13,43],[28,36],[31,43],.02]],
 [.14,[[21,20],[22,26],[24,33],[15,25],[8,22],[29,25],[32,31],[18,37],[13,43],[29,38],[33,43],-.24]],
 [.30,[[23,15],[23,23],[21,31],[16,22],[9,18],[29,20],[35,16],[16,34],[9,40],[29,26],[23,24],-.12]],
 [.44,[[23,14],[22,22],[22,30],[15,20],[8,23],[29,27],[32,32],[16,35],[12,40],[31,23],[30,29],.06]],
 [.56,[[20,16],[21,23],[23,29],[13,24],[7,29],[25,27],[28,32],[17,35],[12,41],[33,24],[43,20],-.16]],
 [.65,[[19,16],[20,23],[23,30],[14,27],[9,30],[26,24],[32,21],[17,36],[12,41],[33,25],[41,22],-.20]],
 [.78,[[24,16],[23,23],[21,31],[17,24],[13,29],[29,22],[35,18],[15,35],[10,40],[29,29],[28,35],.13]],
 [.90,[[27,15],[24,22],[21,30],[19,24],[16,28],[30,20],[36,16],[16,36],[12,42],[27,35],[30,42],.2]],
 [1,[[27,14],[24,21],[21,30],[19,25],[16,29],[30,19],[36,15],[16,36],[13,42],[28,35],[31,41],.13]]
 ];
 const kickIds=window.EXAM_JIHOON_STUNTS.animations.roundhouse;
 for(let i=0;i<kickIds.length;i++){const t=i/(kickIds.length-1);let j=1;while(j<roundhouseKeys.length-1&&t>roundhouseKeys[j][0])j++;const [lo,a]=roundhouseKeys[j-1],[hi,b]=roundhouseKeys[j];frames[kickIds[i]]=render(blend(a,b,ease((t-lo)/(hi-lo))))}
 // Flying tornado kick: articulated joints in body-local 3D, projected into
 // the side-on sprite. This turns around the vertical axis, not a front flip.
 const tornadoKeys=[
 // t, yaw, head, shoulders, hips, far knee/foot, near knee/foot, far elbow/hand, near elbow/hand
 [0,0, [1,15,0],[0,22,0],[-1,31,0],[-7,37,-3],[-10,43,-3],[4,37,3],[7,43,3],[-5,26,-5],[-9,29,-5],[5,25,5],[10,22,5]],
 [.12,-.30,[-3,20,0],[-2,26,0],[0,33,0],[-5,38,-3],[-10,43,-3],[6,38,3],[9,43,3],[-8,25,-6],[-14,22,-5],[5,28,6],[8,31,4]],
 [.25,-1.15,[0,14,0],[-1,22,0],[-2,30,0],[-7,35,-3],[-11,40,-3],[7,24,3],[4,30,3],[-5,22,-5],[-9,17,-5],[5,23,6],[9,17,5]],
 [.40,-2.85,[0,13,0],[-1,21,0],[-2,29,0],[-5,34,-3],[-8,39,-3],[9,24,3],[5,28,3],[-4,24,-6],[-1,27,-5],[5,24,6],[8,20,3]],
 [.54,-4.45,[0,14,0],[-1,22,0],[-1,29,0],[-6,34,-3],[-9,39,-3],[10,23,3],[8,29,3],[-4,23,-5],[-1,27,-4],[5,25,6],[9,23,5]],
 [.63,-5.65,[-3,15,0],[-2,22,0],[0,29,0],[-6,35,-3],[-10,40,-3],[11,23,3],[12,25,3],[-6,25,-6],[-11,28,-5],[4,27,5],[8,29,4]],
 [.70,-6.2831853,[-5,16,0],[-4,23,0],[-1,29,0],[-7,35,-3],[-12,41,-3],[9,24,3],[19,20,3],[-9,24,-6],[-14,29,-5],[3,28,5],[8,30,4]],
 [.77,-6.38,[-4,16,0],[-3,23,0],[0,30,0],[-6,35,-3],[-10,41,-3],[9,25,3],[16,23,3],[-8,25,-6],[-13,29,-5],[4,26,5],[10,24,4]],
 [.88,-6.44,[1,15,0],[0,23,0],[-3,30,0],[-9,36,-3],[-12,41,-3],[6,29,3],[4,35,3],[-6,25,-6],[-10,29,-5],[7,22,5],[12,17,4]],
 [1,-6.2831853,[3,14,0],[0,21,0],[-3,30,0],[-8,36,-3],[-11,42,-3],[4,35,3],[7,41,3],[-5,25,-5],[-8,29,-5],[7,19,5],[13,15,4]]
 ];
 function tornadoPose(t){let j=1;while(j<tornadoKeys.length-1&&t>tornadoKeys[j][0])j++;const [lo,...a]=tornadoKeys[j-1],[hi,...b]=tornadoKeys[j];const v=clamp((t-lo)/(hi-lo)),p=blend(a,b,ease(v));p[0]=a[0]+(b[0]-a[0])*v;return p}
 // Use Jihoon's actual atlas pixels for every view of the spin. The head
 // is never substituted with a separately drawn face or a different hair silhouette.
 const headSource=document.createElement('canvas');headSource.width=32;headSource.height=30;
 const hs=headSource.getContext('2d',{willReadFrequently:true});hs.imageSmoothingEnabled=false;
 hs.drawImage(base[0],16*px,Math.round(6.5*px),16*px,15*px,0,0,32,30);
 const headData=hs.getImageData(0,0,32,30),hairSamples=[];
 for(let y=2;y<13;y++)for(let x=3;x<27;x++){const i=(y*32+x)*4,r=headData.data[i],g=headData.data[i+1],b=headData.data[i+2];if(headData.data[i+3]>220&&r<155&&r>g-8&&g>b-12)hairSamples.push([r,g,b])}
 const rearHead=document.createElement('canvas');rearHead.width=32;rearHead.height=30;
 const rearCtx=rearHead.getContext('2d'),rearData=rearCtx.createImageData(32,30);rearData.data.set(headData.data);
 // Turn the same hair into the rear view by replacing only the visible
 // facial region with actual hair pixels. Preserve the outline and neck.
 if(hairSamples.length)for(let y=10;y<26;y++)for(let x=2;x<31;x++){
  const i=(y*32+x)*4,rr=rearData.data[i],gg=rearData.data[i+1],bb=rearData.data[i+2];
  if(rearData.data[i+3]>80&&rr>95&&rr>gg+7&&gg>bb+4&&x>10){const q=hairSamples[(x*11+y*17)%hairSamples.length];rearData.data[i]=q[0];rearData.data[i+1]=q[1];rearData.data[i+2]=q[2]}
 }
 rearCtx.putImageData(rearData,0,0);
 function renderTornado(p,t){
  const [yaw,h,s,b,fk,ff,nk,nf,fe,fh,ne,nh]=p,cv=document.createElement('canvas');cv.width=cv.height=48*px;const a=cv.getContext('2d');a.scale(px,px);a.imageSmoothingEnabled=false;
  const co=Math.cos(yaw),si=Math.sin(yaw),front=si>.20,backView=si<-.20;
  const project=([x,y,z])=>[24+x*co-z*si,y,x*si+z*co];
  const limb=(A,B,D,w,col,tip,shoe=false)=>{const q=project(A),r=project(B),v=project(D);return {depth:(q[2]+r[2]+v[2])/3,draw(){stroke(q,r,w+2,C.ink);stroke(r,v,w+1,C.ink);stroke(q,r,w,col);stroke(r,v,w-1,col);fabric(q,r,w,shoe?'pants':'jacket');fabric(r,v,w-1,shoe?'pants':'jacket');a.fillStyle=tip;const x=Math.round(v[0]),y=Math.round(v[1]);if(shoe){stroke(r,v,Math.max(2,w-1),col);a.fillStyle=C.ink;a.fillRect(x-2,y-2,5,4);a.fillStyle=tip;a.fillRect(x-1,y-1,4,2)}else a.fillRect(x-1,y-1,3,3)}}};
  function stroke(A,B,w,col){a.strokeStyle=col;a.lineWidth=w;a.lineCap='round';a.beginPath();a.moveTo(A[0],A[1]);a.lineTo(B[0],B[1]);a.stroke()}
  function fabric(A,B,w,kind){
   const dx=B[0]-A[0],dy=B[1]-A[1],len=Math.hypot(dx,dy);if(len<.8)return;
   const crop=kind==='pants'?[43,64,7,17]:[43,38,7,17];
   a.save();a.translate(A[0],A[1]);a.rotate(Math.atan2(dy,dx)-Math.PI/2);a.beginPath();a.rect(-w/2,0,w,len);a.clip();
   a.globalAlpha=.65;a.drawImage(base[0],crop[0]*px/2,crop[1]*px/2,crop[2]*px/2,crop[3]*px/2,-w/2,0,w,len);a.restore()
  }
  const parts=[limb([b[0],b[1],-3],fk,ff,4,C.shade,C.shoe,true),limb([b[0],b[1],3],nk,nf,4,C.pants,C.shoe,true),limb([s[0],s[1],-5],fe,fh,3,C.shade,'#d9b39b'),limb([s[0],s[1],5],ne,nh,3,C.light,'#e6c5ac')].sort((x,y)=>x.depth-y.depth);
  const shoulder=project(s),hip=project(b),head=project(h),torsoDepth=(shoulder[2]+hip[2])/2;
  function poly(pts,color){a.fillStyle=color;a.beginPath();pts.forEach((p,i)=>i?a.lineTo(p[0],p[1]):a.moveTo(p[0],p[1]));a.closePath();a.fill()}
  const P=(x,y,z)=>project([x,y,z]);
  function pack(){
   if(!bag)return;
   // The broad panel faces the camera only during the back-facing quarter.
   const top=s[1]+1,bot=b[1]+1,w=5.5;
   const corners=[P(s[0]-5,top,-w),P(s[0]-5,top,w),P(b[0]-5,bot,w),P(b[0]-5,bot,-w)];
   if(Math.abs(si)>.35){poly(corners,C.ink);const inset=[P(s[0]-5,top+1,-4.4),P(s[0]-5,top+1,4.4),P(b[0]-5,bot-1,4.4),P(b[0]-5,bot-1,-4.4)];poly(inset,'#3c526e');stroke(P(s[0]-5,top+3,-4),P(s[0]-5,top+3,4),1.4,'#718aa1');stroke(P(b[0]-5,bot-3,-3),P(b[0]-5,bot-3,3),2,'#293e56')}
   else {const u=P(s[0]-5,top,0),v=P(b[0]-5,bot,0);stroke(u,v,8,C.ink);stroke(u,v,6,'#3c526e');stroke([u[0]-1,u[1]],[v[0]-1,v[1]],1.5,'#647e98')}
  }
  parts.filter(q=>q.depth<torsoDepth).forEach(q=>q.draw());if(!backView)pack();
  // A turning torso has visible broad shoulders in front/back views and
  // a narrow profile at 0 and 180 degrees. It is not a rotating flat sprite.
  const side=backView?-1:1,face=(offset,y,w)=>P(offset,y,w);
  const shell=[face(s[0]+side*2,s[1]-2,-5.8),face(s[0]+side*2,s[1]-2,5.8),face(b[0]+side*2,b[1]+2,3.7),face(b[0]+side*2,b[1]+2,-3.7)];
  stroke(shoulder,hip,Math.abs(si)*4+8,C.ink);stroke(shoulder,hip,Math.abs(si)*4+6,C.jacket);fabric(shoulder,hip,Math.abs(si)*4+5,'jacket');
  if(Math.abs(si)>.25){poly(shell,C.ink);poly([face(s[0]+side*2,s[1]-1,-4.8),face(s[0]+side*2,s[1]-1,4.8),face(b[0]+side*2,b[1]+1,2.8),face(b[0]+side*2,b[1]+1,-2.8)],C.jacket)}
  if(!backView){
   if(front){const collar=face(s[0]+2,s[1],0);poly([face(s[0]+2,s[1]-1,-3),face(s[0]+2,s[1]+3,0),face(s[0]+2,s[1]-1,3)],C.trim);stroke(collar,face(b[0]+2,b[1]-2,0),1.5,C.tie);if(bag)for(const z of [-4,4])stroke(face(s[0]+2,s[1],z),face(b[0]+2,b[1]-1,z*.7),1.7,'#65748a')}
   else {const x=shoulder[0]+co*2;stroke([x,shoulder[1]],[hip[0]+co,hip[1]-2],2,C.trim);stroke([x,shoulder[1]+2],[hip[0]+co,hip[1]-4],1,C.tie)}
  }else pack();
  parts.filter(q=>q.depth>=torsoDepth).forEach(q=>q.draw());
  // Keep the exact approved hair, eyes, face and scale throughout the
  // turn. The rear texture is derived from this same head, not drawn anew.
  a.save();a.translate(head[0],head[1]);
  const width=16+Math.abs(si)*.7,faceMix=clamp((-si-.15)/.55);
  // A continuous horizontal projection avoids a hard left/right sprite swap
  // at the quarter turn. At rear view the same hair silhouette hides the face.
  const drawHead=(im,flip,alpha)=>{if(alpha<=.001)return;a.save();a.globalAlpha=alpha;a.scale(flip?-1:1,1);a.drawImage(im,-width/2,-7.5,width,15);a.restore()};
  // Front/rear views retain the approved three-quarter artwork, with only a
  // short blend through the turn rather than an invented frontal face.
  const flip=co<0;
  drawHead(headSource,flip,1-faceMix);
  if(faceMix>.001)drawHead(rearHead,flip,faceMix);
  a.restore();return cv
 }
 const tornadoIds=window.EXAM_JIHOON_STUNTS.animations.tornadoKick;
 for(let i=0;i<tornadoIds.length;i++){const t=i/(tornadoIds.length-1);frames[tornadoIds[i]]=renderTornado(tornadoPose(t),t)}
 // A two-handed roof-edge vault. Both hands share a fixed pivot in world
 // space. Each pose keeps the original head and textured school uniform.
 // Transit card: feet stay planted, near hand brings a visible card up from
 // his waist, holds it against the reader, then withdraws. No striking pose.
 const tapKeys=[
 [0,[[24,13],[24,21],[24,31],[20,26],[19,30],[28,25],[28,30],[21,37],[20,43],[27,37],[28,43],0]],
 [.18,[[24,13],[24,21],[24,31],[20,26],[19,30],[28,28],[25,30],[21,37],[20,43],[27,37],[28,43],0]],
 [.32,[[25,13],[24,21],[24,31],[20,26],[19,30],[29,28],[34,24],[21,37],[20,43],[27,37],[28,43],.04]],
 [.45,[[25,13],[24,21],[24,31],[20,26],[19,30],[31,25],[40,19],[21,37],[20,43],[27,37],[28,43],.04]],
 [.66,[[25,13],[24,21],[24,31],[20,26],[19,30],[31,25],[40,19],[21,37],[20,43],[27,37],[28,43],.04]],
 [.82,[[24,13],[24,21],[24,31],[20,26],[19,30],[29,27],[33,25],[21,37],[20,43],[27,37],[28,43],0]],
 [1,[[24,13],[24,21],[24,31],[20,26],[19,30],[28,25],[28,30],[21,37],[20,43],[27,37],[28,43],0]]
 ];
 const tapIds=window.EXAM_JIHOON_STUNTS.animations.cardTap;
 for(let i=0;i<tapIds.length;i++){
  const t=i/(tapIds.length-1);let j=1;while(j<tapKeys.length-1&&t>tapKeys[j][0])j++;
  const [lo,A]=tapKeys[j-1],[hi,B]=tapKeys[j],pose=blend(A,B,ease((t-lo)/(hi-lo))),cv=render(pose,true);
  if(t>=.12&&t<=.88){const c=cv.getContext('2d'),hand=pose[6];c.save();c.scale(px,px);c.translate(Math.round(hand[0]+2),Math.round(hand[1]));c.fillStyle='#263b46';c.fillRect(-2,-2,5,4);c.fillStyle='#b8dce0';c.fillRect(-1,-1,3,2);c.fillStyle='#d4b15f';c.fillRect(0,-1,1,1);c.restore()}
  frames[tapIds[i]]=cv;
 }
 const swing=window.EXAM_JIHOON_STUNTS.busSwing;
 for(let i=0;i<swing.poses.length;i++)frames[window.EXAM_JIHOON_STUNTS.animations.busSwing[i]]=render(swing.poses[i],true);
 return frames
 }
};

// Expand the original sequences without changing their duration. Each new frame is a separately rendered pose.
(()=>{const a=window.EXAM_JIHOON_STUNTS;a.transitions={};let next=31;for(const [name,seq] of Object.entries(a.animations)){const expanded=[];a.transitions[name]=[];if(name==='somersault'||name==='kipUp'){const count=name==='somersault'?32:24;a.animations[name]=Array.from({length:count},()=>next++);a.fps[name]=count;continue;}for(let i=0;i<seq.length-1;i++){expanded.push(seq[i]);if(seq[i]!==seq[i+1]){a.transitions[name].push([seq[i],seq[i+1],next]);expanded.push(next,next+1);next+=2}else expanded.push(seq[i],seq[i]);}expanded.push(seq[seq.length-1]);a.animations[name]=expanded;a.fps[name]*=3;}a.animations.bathDive=Array.from({length:24},()=>next++);a.fps.bathDive=36;a.animations.carBrace=Array.from({length:12},()=>next++);a.fps.carBrace=12;a.animations.roundhouse=Array.from({length:40},()=>next++);a.fps.roundhouse=20;a.animations.tornadoKick=Array.from({length:60},()=>next++);a.fps.tornadoKick=18;
 const keys=[
 // fraction, head, shoulder, hip, far elbow/hand, near elbow/hand, far knee/foot, near knee/foot, head tilt.
 [0,[[22,17],[22,24],[18,32],[27,30],[31,40],[28,32],[33,40],[13,35],[16,40],[22,35],[26,40],.14]],
 [.17,[[27,16],[26,23],[18,27],[29,30],[32,35],[30,29],[34,35],[10,24],[5,28],[16,32],[9,35],.48]],
 [.34,[[32,17],[28,21],[21,24],[30,23],[26,12],[34,23],[28,12],[15,30],[7,28],[18,33],[11,37],.62]],
 [.52,[[31,20],[27,25],[23,31],[22,17],[19,6],[29,17],[21,6],[16,34],[10,37],[25,37],[19,42],.27]],
 [.72,[[24,20],[25,25],[28,32],[20,15],[20,6],[28,16],[22,6],[23,36],[20,42],[34,35],[37,40],-.13]],
 [.88,[[24,18],[24,25],[26,31],[20,15],[20,5],[27,14],[22,5],[29,35],[28,42],[35,32],[38,37],-.18]],
 [1,[[24,17],[24,24],[24,31],[20,14],[20,5],[27,14],[22,5],[22,36],[20,42],[30,35],[32,42],-.05]]
 ];
 const count=36,poses=[],anchors=[];
 for(let i=0;i<count;i++){const t=i/(count-1);let j=1;while(j<keys.length-1&&t>keys[j][0])j++;const [lo,A]=keys[j-1],[hi,B]=keys[j];let u=(t-lo)/(hi-lo);u=u*u*(3-2*u);const p=A.map((v,k)=>Array.isArray(v)?v.map((n,l)=>n+(B[k][l]-n)*u):v+(B[k]-v)*u);
  // Anchor exactly between the two hands. Feet are used for the camera and release.
  poses.push(p);anchors.push({hand:[(p[4][0]+p[6][0])/2,(p[4][1]+p[6][1])/2],foot:[(p[8][0]+p[10][0])/2,Math.max(p[8][1],p[10][1])+2]});
 }
 a.animations.busSwing=Array.from({length:count},()=>next++);a.fps.busSwing=24;a.busSwing={poses,anchors};
 a.animations.cardTap=Array.from({length:24},()=>next++);a.fps.cardTap=20;
})();
