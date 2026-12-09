// Yerin Pass 2 — pose-locked 2x artwork treatment.
 // Reuse the approved HD uniform as a texture reference. Retain every original
 // 48px pose, transparent silhouette, pivot, contact point and animation index.
window.EXAM_YERIN_PASS2=(()=>{
 const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
 const px=(d,w,x,y)=>x<0||y<0||x>=w||y>=w?[0,0,0,0]:Array.from(d.subarray((y*w+x)*4,(y*w+x)*4+4));
 const luminance=(r,g,b)=>(r*3+g*5+b*2)/10;
 const kind=(p,mode)=>{
  const [r,g,b,a]=p;if(a<110)return 0;
  if(mode==='pajamas'&&r>110&&b>=g-7&&r-g>=12&&r-b<75)return 6;
  if(r>160&&g>105&&r-g>=12&&r-b>=25&&g>=b+4)return 1; // skin
  if(r>=205&&g>=177&&b>=145&&r-g<47)return 2; // cream trim
  if(r>g+45&&g<100&&r>b+42)return 3; // red ribbon / accents
  if(r>g+13&&g>=b+3&&r-b>=18&&r<183)return 4; // brown hair / warm shades
  return 5; // plum/navy clothing and ink
 };
 const pal={
  1:[[125,73,63],[192,119,94],[237,171,128],[255,211,173]],
  2:[[130,100,99],[184,149,137],[228,198,178],[253,230,207]],
  3:[[64,29,44],[108,41,59],[165,62,78],[211,111,113]],
  4:[[42,26,32],[84,45,43],[133,76,60],[191,120,83]],
  5:[[28,23,38],[52,39,61],[82,61,88],[130,100,124]],
  6:[[72,42,65],[143,77,108],[213,139,162],[253,203,208]]
 };
 function colour(p,k){
  const v=luminance(...p),a=pal[k]||pal[5];
  const q=k===1?(v-90)/50:k===2?(v-100)/48:k===3?(v-40)/37:k===4?(v-25)/44:k===6?(v-65)/50:(v-15)/39;
  const t=Math.max(0,Math.min(2.999,q)),i=Math.floor(t),f=t-i;
  return a[i].map((x,j)=>x+(a[i+1][j]-x)*f);
 }
 function read(cv){return cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data}
 function transform(x,y,w,r){if(r===1)return [y,w-1-x];if(r===2)return [w-1-x,w-1-y];if(r===3)return [w-1-y,x];return [x,y]}
 // Small exemplar dictionary: actual subpixel patterns from the new school uniform.
 // Select by material and neighboring silhouette, including rotated reference poses.
 function buildReference(original,approved){
  const banks=Array.from({length:7},()=>[]);const offsets=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
  for(let n=0;n<Math.min(14,original.length,approved.length);n++){
   if(!original[n]||approved[n]?.width!==96)continue;
   const low=read(original[n]),high=read(approved[n]);
   for(let r=0;r<4;r++)for(let y=1;y<47;y++)for(let x=1;x<47;x++){
    const at=(u,v)=>{const [X,Y]=transform(u,v,48,r);return px(low,48,X,Y)};
    const p=at(x,y),k=kind(p,'uniform');if(!k)continue;
    const patch=[];let valid=true;
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){const [X,Y]=transform(x*2+i,y*2+j,96,r),v=px(high,96,X,Y);if(v[3]<180||kind(v,'uniform')!==k)valid=false;patch.push(v)}
    if(!valid)continue;
    const sig=offsets.map(([dx,dy])=>kind(at(x+dx,y+dy),'uniform'));
    let mask=0;for(let i=0;i<4;i++)if(sig[i]===0)mask|=1<<i;
    const avg=[0,1,2].map(j=>patch.reduce((a,v)=>a+v[j],0)/4);
    banks[k].push({sig,mask,v:luminance(...p),patch,avg});
   }
  }
  return {banks,offsets};
 }
 function remasterData(src,w,mode='uniform',ref=null){
  const W=w*2,out=new Uint8ClampedArray(W*W*4);
  const get=(x,y)=>px(src,w,x,y);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const p=get(x,y),k=kind(p,mode);if(!k)continue;
   const base=colour(p,k);
   const n=[get(x-1,y),get(x+1,y),get(x,y-1),get(x,y+1)];
   const same=n.map(v=>kind(v,mode)===k),v=luminance(...p);
   let example=null;
   if(ref&&k!==6){
    const sig=ref.offsets.map(([dx,dy])=>kind(get(x+dx,y+dy),mode));
    let mask=0;for(let i=0;i<4;i++)if(!sig[i])mask|=1<<i;
    const bank=ref.banks[k]||[];let best=Infinity;
    // Deterministic bounded search: keep startup work small on phones.
    const step=Math.max(1,Math.floor(bank.length/220));
    for(let j=(x*7+y*13)%step;j<bank.length;j+=step){
     const b=bank[j];if(b.mask!==mask)continue;
     let score=Math.abs(v-b.v)/11;for(let i=0;i<8;i++)if(sig[i]!==b.sig[i])score+=i<4?3:1;
     if(score<best){best=score;example=b;if(score===0)break}
    }
    if(best>10)example=null;
   }
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
    const u=(y*2+j)*W+x*2+i,o=u*4;
    // Fine edge shading follows the original silhouette; never move a limb.
    const edgeX=same[i?1:0],edgeY=same[j?3:2];
    let shade=(i===0&&j===0?4:i===1&&j===1?-4:0);
    if(!edgeX&&!edgeY)shade-=7;
    const near=n[i?1:0],vert=n[j?3:2];
    if(edgeX)shade+=(luminance(...near)-v)*.07;
    if(edgeY)shade+=(luminance(...vert)-v)*.07;
    for(let z=0;z<3;z++){
     const detail=example?(example.patch[j*2+i][z]-example.avg[z])*.75:0;
     const matched=example&&mode==='uniform'&&example.avg[z]>0?base[z]*.65+example.avg[z]*.35:base[z];
     out[o+z]=clamp(matched+shade+detail);
    }
    out[o+3]=p[3]>=110?255:0;
   }
  }
  return out;
 }
 function remaster(cv,mode='uniform',ref=null){
  if(cv.width!==48||cv.height!==48)return cv;
  const out=document.createElement('canvas');out.width=out.height=96;const g=out.getContext('2d'),im=g.createImageData(96,96);
  im.data.set(remasterData(read(cv),48,mode,ref));g.putImageData(im,0,0);return out;
 }
 return {buildReference,remaster,remasterData};
})();
