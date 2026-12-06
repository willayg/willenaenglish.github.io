// Approved character illustration, extracted into four transparent PNG textures.
// All poses are generated from these pixels, not a redrawn silhouette.
const N=144, TAU=Math.PI*2;
const textures=new Map();
const landmarks={
 pirate:{mouth:[106,83,17,10],eyes:[[112,60,8,8,'#7896ab']],limbs:[[20,100,34,32,1,1],[61,101,16,24,-.5,.5],[95,112,15,17,.5,.5]]},
 messenger:{mouth:[73,78,13,10],eyes:[[53,40,9,9,'#ec6036'],[85,38,9,9,'#ec6036']],limbs:[[19,66,30,32,-1,1],[127,62,28,31,1,1],[29,111,24,17,1,.7],[102,110,24,18,-1,.7]]},
 octopus:{mouth:[86,75,12,8],eyes:[[75,60,8,8,'#b494c1'],[99,57,8,8,'#b494c1']],limbs:[[18,98,24,19,-1,1],[43,104,22,19,.8,1],[70,108,22,18,-.6,1],[99,105,23,20,1,1],[125,93,24,20,-.7,1]]},
 king:{mouth:[47,66,10,7],eyes:[[39,43,5,6,'#a0b365'],[55,49,7,7,'#a0b365']],limbs:[[39,101,15,15,-.5,1],[77,105,24,17,1,.8],[110,105,24,15,-1,.8],[125,91,19,20,.7,.5]]}
};
const scratch=document.createElement('canvas');scratch.width=scratch.height=N;
const ctx=scratch.getContext('2d',{willReadFrequently:true});
function weights(cx,cy,rx,ry){
 const a=new Float32Array(N*N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const q=(x-cx)**2/rx**2+(y-cy)**2/ry**2;
  a[y*N+x]=q<1?(1-q)**2:0;
 }
 return a;
}
await Promise.allSettled(Object.keys(landmarks).map(async id=>{
 const im=new Image();im.src=new URL('./approved-cast/'+id+'.png',import.meta.url).href;await im.decode();
 const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,N,N);
 const l=landmarks[id],pixels=g.getImageData(0,0,N,N).data;
 textures.set(id,{im,pixels,mouth:weights(...l.mouth),limbs:l.limbs.map(v=>({weight:weights(...v.slice(0,4)),x:v[4],y:v[5]})),face:weights(l.mouth[0],l.mouth[1]-12,26,29)});
}));
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
// Alpha-aware bilinear resampling. Transparent cutouts stay clean under deformation.
function sample(src,out,j,x,y){
 if(x<0||y<0||x>N-1||y>N-1){out[j+3]=0;return;}
 const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
 const p=(iy*N+ix)*4,q=(iy*N+Math.min(ix+1,N-1))*4,r=(Math.min(iy+1,N-1)*N+ix)*4,s=(Math.min(iy+1,N-1)*N+Math.min(ix+1,N-1))*4;
 const a=(1-fx)*(1-fy)*src[p+3],b=fx*(1-fy)*src[q+3],c=(1-fx)*fy*src[r+3],d=fx*fy*src[s+3],sum=a+b+c+d;
 out[j+3]=sum;if(sum<.5){out[j]=out[j+1]=out[j+2]=0;return;}
 for(let k=0;k<3;k++)out[j+k]=(a*src[p+k]+b*src[q+k]+c*src[r+k]+d*src[s+k])/sum;
}
function ellipse(g,x,y,rx,ry,color){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=color;g.fill();
}
function closedEyes(g,id,amount){
 if(amount<.15)return;g.save();g.globalAlpha=amount;
 for(const [x,y,rx,ry,col] of landmarks[id].eyes){
  // Only the eye interior changes. The original outline, glasses and stalks remain.
  ellipse(g,x,y,rx,ry,col);
  g.beginPath();g.moveTo(x-rx*.86,y);g.quadraticCurveTo(x,y+ry*.7,x+rx*.86,y);g.strokeStyle='#27232d';g.lineWidth=1.7;g.lineCap='round';g.stroke();
 }
 g.restore();
}
function sock(g,im){
 // The second sock is sampled directly from the original illustration.
 g.save();g.translate(-28,-8);g.beginPath();g.moveTo(90,102);g.lineTo(109,105);g.lineTo(101,112);g.lineTo(107,116);g.lineTo(103,123);g.lineTo(84,122);g.lineTo(80,117);g.closePath();g.clip();g.drawImage(im,0,0);g.restore();
}
export function drawReferenceFrame(g,id,mode,frame,n,variant){
 const a=textures.get(id);if(!a)return false;
 const t=frame/n*TAU,phase=Math.sin(t),walking=mode==='walk',swim=mode==='swim',cheer=mode==='cheer',sleep=mode==='sleep',wake=mode==='wake';
 const active=swim||walking||cheer,amplitude=active?3.5:sleep?.55:1.1;
 const mouth=mode==='talk'?Math.sin(t*2)*3.3:mode==='surprised'?2.5:mode==='sad'?-1.5:mode==='angry'?-1.0:0;
 const blink=mode==='blink'?Math.max(0,Math.sin(t)):mode==='idle'&&frame>=n-5?Math.sin((frame-n+5)/5*Math.PI):sleep?1:wake?Math.max(0,1-frame/(n*.45)):0;
 const output=ctx.createImageData(N,N),d=output.data,l=landmarks[id];
 const motions=a.limbs.map((v,i)=>Math.sin(t+(i%2)*Math.PI+i*.4)*amplitude);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=y*N+x;let dx=0,dy=0;
  for(let k=0;k<a.limbs.length;k++){const limb=a.limbs[k],w=limb.weight[i]*motions[k];dx+=w*limb.x;dy+=w*limb.y;}
  const my=(y-l.mouth[1])/l.mouth[3];
  dy+=mouth*a.mouth[i]*my;
  if(mode==='sad')dy+=a.face[i]*1.4;
  sample(a.pixels,d,i*4,x-dx,y-dy);
 }
 ctx.putImageData(output,0,0);
 if(id==='pirate'&&variant==='friend')sock(ctx,a.im);
 closedEyes(ctx,id,blink);
 if(id==='octopus'&&sleep){ctx.font='bold 9px system-ui';ctx.fillStyle='#d8c4e7';ctx.fillText('z',106,31+phase*2);ctx.font='bold 7px system-ui';ctx.fillText('z',115,23+phase*2);}
 // Same transparent 320px frame contract as the original cast renderer.
 g.save();g.translate(160,160+(cheer?-Math.abs(phase)*6:0)+(wake?-Math.sin(t/2)*8:0));
 g.rotate((cheer?.05:swim?.035:0)*phase);
 g.scale(1+(sleep?.009:.006)*phase,1-(sleep?.012:.007)*phase);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(scratch,-147,-147,294,294);g.restore();return true;
}
