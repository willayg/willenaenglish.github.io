/* Shared seated bus/train passenger poses from approved standing sprite art.
   Head and torso retain source pixels; legs and hand/prop contact are articulated. */
window.ExamTrapPassengerPoses={
 build(source,kind){
  if(!source)return {frames:[],seq:[]};
  const frames=[],colors={phone:['#5c4d54','#b59c8b'],watch:['#34404b','#aaa7a0'],music:['#647069','#a5a89c'],book:['#424254','#b6aaa0'],stop:['#524b50','#b4a192']}[kind]||['#4f4654','#aa9890'];
  const size=source.width;
  for(let i=0;i<16;i++){
   const t=i/15,pulse=Math.sin(Math.PI*t),cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');c.scale(2,2);c.imageSmoothingEnabled=false;
   const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};
   function line(A,B,w,k){const dx=B[0]-A[0],dy=B[1]-A[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dy)*2));for(let j=0;j<=n;j++)R(A[0]+dx*j/n-w/2,A[1]+dy*j/n-w/2,w,w,k)}
   // Seat hip at y24; planted feet at y43.
   const hip=[20,26],farK=[29,31],farF=[31,43],nearK=[34,31],nearF=[38,43];
   for(const [k,f,far] of [[farK,farF,true],[nearK,nearF,false]]){line(hip,k,6,'#342e38');line(k,f,5,'#342e38');line(hip,k,4,colors[0]);line(k,f,3,far?'#645c61':colors[0]);R(f[0]-2,f[1]-1,6,3,'#302c35');R(f[0],f[1]-1,4,1,colors[1])}
   // The original 48px illustrated upper half is scaled in-place.
   c.drawImage(source,0,0,size,Math.round(size*.58),0,3,48,26);
   const hand=kind==='stop'?[32+9*pulse,23-14*pulse]:kind==='watch'?[32,25-3*pulse]:kind==='book'?[34,29]:[32,24+2*pulse];
   line([23,20],[26,25],5,'#3f3743');line([26,25],hand,3,colors[0]);R(hand[0]-1,hand[1]-1,3,3,'#d8aa91');
   if(kind==='phone'){R(hand[0],hand[1]-6,5,9,'#282f39');R(hand[0]+1,hand[1]-5,3,6,'#91bcc5');R(hand[0]+1,hand[1]-3+Math.round(pulse),2,1,'#e1e9d9')}
   if(kind==='watch'){R(hand[0]-1,hand[1]-2,3,4,'#bcb5a4');R(hand[0],hand[1]-1,1,2,'#354f5b')}
   if(kind==='book'){R(27,24,14,9,'#997c69');R(28,24,12,7,'#e4dfc9');R(34,24,1,7,'#a6a192');if(pulse>.7)R(34,22,4,5,'#faf0d9');for(let j=0;j<3;j++)R(29,26+j,3,1,'#a2a89d')}
   if(kind==='music'){R(17,11,3,6,'#343b43');R(23,11,3,6,'#343b43');line([18,11],[20,7],2,'#343b43');line([20,7],[24,11],2,'#343b43')}
   frames.push(cv)
  }
  return {frames,seq:frames.map((_,i)=>i)}
 }
};