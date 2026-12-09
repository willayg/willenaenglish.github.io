// Yerin's backpack is composited into each original 48px sprite pose once at load.
// Mounts: shoulder/back and lower-back points in each original atlas frame.
window.EXAM_YERIN_BACKPACK={
 build(groups){
 const uniform=[
 [18,17,15,27],[20,16,20,27],[18,17,15,27],[20,17,19,28],
 [19,17,20,29],[18,21,14,29],[23,16,18,25],[24,19,16,25],
 [21,23,17,32],[18,20,13,27],[17,28,11,34],[24,16,24,27],
 [19,18,16,28],[19,25,15,32],[22,18,17,27],[23,17,23,28]];
 const flips=[
 [19,16,17,26],[19,16,17,26],[20,15,16,25],[26,23,17,29],
 [19,24,27,29],[18,29,27,23],[24,17,20,25],[20,22,16,30],
 [19,22,16,31],[20,16,17,26],[19,19,27,26],[26,24,23,15],
 [20,27,28,23],[19,18,15,28],[20,23,17,31],[19,17,20,28],
 [19,17,20,28],[20,22,15,30],[21,17,17,26],[27,23,19,29],
 [18,27,26,23],[20,22,16,30],[20,22,16,30],[19,17,20,28]];
 // Compact, soft-edged school backpack, shaded to match her muted uniform.
 const pix=['...oo....','..oddo...','.odmmo...','odmhhmo..','odmhhmmo.','odmmhmmo.','odmmmmmo.','odmpppmo.','odmpqqmo.','odmpqqmo.','.odmmmmo.','..ooooo..'];
 const palette={o:'#342539',d:'#67405c',m:'#a45b80',h:'#d28fa9',p:'#83486d',q:'#b97598'};
 function compose(base,mount){
  const c=document.createElement('canvas');c.width=c.height=base.width;const a=c.getContext('2d');a.imageSmoothingEnabled=false;const px=base.width/48;a.scale(px,px);
  const [sx,sy,hx,hy]=mount,dx=hx-sx,dy=hy-sy,len=Math.hypot(dx,dy)||1;
  const ux=dx/len,uy=dy/len,rx=uy,ry=-ux;
  // Map the backpack into the torso coordinate system without resampling body art.
  for(let y=0;y<48;y++)for(let x=0;x<48;x++){
   const X=x+.5-sx,Y=y+.5-sy,bx=Math.floor((X*rx+Y*ry+3)*1.08),by=Math.floor(X*ux+Y*uy+1);
   const k=pix[by]?.[bx];if(palette[k]){a.fillStyle=palette[k];a.fillRect(x,y,1,1)}
  }
  a.drawImage(base,0,0,48,48);
  // The shoulder strap is visible over the uniform, never floating outside it.
  const data=base.getContext('2d').getImageData(0,0,base.width,base.height).data;
  for(let j=0;j<8;j++){
   const x=Math.round(sx+rx*(1+j*.4)+ux*(j*.72)),y=Math.round(sy+ry*(1+j*.4)+uy*(j*.72));
   if(x<0||x>=48||y<0||y>=48||data[(Math.min(base.height-1,Math.floor(y*px))*base.width+Math.min(base.width-1,Math.floor(x*px)))*4+3]<110)continue;
   a.fillStyle=j===0?'#d28fa9':'#83486d';a.fillRect(x,y,1,1);
  }
  return c
 }
 const normal=groups.girl.map((f,i)=>compose(f,uniform[i]||uniform[4]));
 const acrobatics=groups.yerinFlips.map((f,i)=>compose(f,flips[i]||uniform[4]));
 const gestures=groups.girlActions.map((f,i)=>compose(f,i>=8&&i<16?uniform[6]:uniform[4]));
 return {girlBag:normal,flipBag:acrobatics,gestureBag:gestures};
 }
};