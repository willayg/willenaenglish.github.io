// Shared sprite finishing. Operates on transparent per-frame canvases; does not change pose geometry.
window.EXAM_SPRITE_POLISH=(()=>{
 const clamp=x=>Math.max(0,Math.min(255,Math.round(x)));
 function matte(r,g,b){return Math.min(r,g,b)>=175&&Math.max(r,g,b)-Math.min(r,g,b)<=42&&r>=b-8&&g>=b-8}
 function cleanPixels(src,w,h){
  const out=new Uint8ClampedArray(src);
  const neighbors=(x,y,r)=>{const a=[];for(let yy=y-r;yy<=y+r;yy++)for(let xx=x-r;xx<=x+r;xx++){if(xx===x&&yy===y)continue;if(xx>=0&&xx<w&&yy>=0&&yy<h)a.push((yy*w+xx)*4);else a.push(-1)}return a};
  const opaque=i=>i>=0&&src[i+3]>=160;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,alpha=src[i+3];if(!alpha)continue;
   const ns=neighbors(x,y,1),count=ns.filter(opaque).length;
   const edge=count<8,r=src[i],g=src[i+1],b=src[i+2];
   if(alpha<96){out[i+3]=0;continue}
   if(!edge)continue;
   if(matte(r,g,b)){
    // Remove isolated pale matte pixels. For connected edge pixels, extend the
    // closest existing dark outline rather than eroding a legitimate white shirt or shoe.
    const candidates=ns.filter(j=>opaque(j)&&!matte(src[j],src[j+1],src[j+2])&&Math.max(src[j],src[j+1],src[j+2])<165);
    if(count<=3||(!candidates.length&&alpha<220)){out[i+3]=0;continue}
    if(candidates.length){candidates.sort((a,b)=>(src[a]+src[a+1]+src[a+2])-(src[b]+src[b+1]+src[b+2]));const j=candidates[Math.floor((candidates.length-1)*.35)];out[i]=src[j];out[i+1]=src[j+1];out[i+2]=src[j+2];out[i+3]=255;continue}
   }
   if(alpha<255){out[i+3]=255}
  }
  return out;
 }
 function apply(cv,fn){const ctx=cv.getContext('2d'),im=ctx.getImageData(0,0,cv.width,cv.height);im.data.set(fn(im.data,cv.width,cv.height));ctx.putImageData(im,0,0);return cv}
 function clean(cv){return apply(cv,cleanPixels)}
 function yerinPixels(src,w,h,mode='uniform'){
  const out=new Uint8ClampedArray(src);
  for(let i=0;i<src.length;i+=4){
   if(!src[i+3])continue;
   const r=src[i],g=src[i+1],b=src[i+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b),v=(r+g+b)/3;
   // Preserve ink and the original warm skin/face palette. Saturation and contrast
   // are applied to fabric and hair independently, without relocating any pixels.
   if(hi<40){out[i]=clamp(r*.92+2);out[i+1]=clamp(g*.94+2);out[i+2]=clamp(b+5);continue}
   if(r>=145&&r-g>=15&&g-b>=5&&r-b>=27){out[i]=clamp(r+5);out[i+1]=clamp(g+3);out[i+2]=clamp(b+1);continue}
   if(mode==='pajamas'){
    if(r>b&&b>=g-10&&r-g>=12&&hi>=78){out[i]=clamp(r+15);out[i+1]=clamp(g-5);out[i+2]=clamp(b+12);continue}
   }else{
    if(hi<165&&r>=g&&b>=g-13&&r-g>=6&&r-b<=29&&v>=52){
     // Muted mauve/brown blazer and skirt become a deeper wine-plum school palette.
     out[i]=clamp(v*1.10+18);out[i+1]=clamp(v*.76+3);out[i+2]=clamp(v*.94+19);continue
    }
    if(hi<155&&hi-lo<27&&v>=42){out[i]=clamp(v*.91+3);out[i+1]=clamp(v*.99+6);out[i+2]=clamp(v*1.17+13);continue}
   }
   if(r>g+7&&g>b+2&&hi<170){out[i]=clamp(r+11);out[i+1]=clamp(g+3);out[i+2]=clamp(b-1);continue}
   if(lo>158&&hi-lo<32){out[i]=clamp(r+6);out[i+1]=clamp(g+4);out[i+2]=clamp(b+2);continue}
   const avg=(r+g+b)/3;out[i]=clamp(avg+(r-avg)*1.18);out[i+1]=clamp(avg+(g-avg)*1.18);out[i+2]=clamp(avg+(b-avg)*1.18);
  }
  return out
 }
 function yerin(cv,mode='uniform'){return apply(cv,(src,w,h)=>yerinPixels(src,w,h,mode))}
 return {clean,cleanPixels,yerin,yerinPixels}
})();
