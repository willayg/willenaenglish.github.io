/* Exact generated concept sheet — review only. No gameplay assets are replaced. */
window.EXAM_CBD_REVIEW={
 specs:[
 ['cbdReviewOld','Elderly man',[85,22,360,415]],
 ['cbdReviewMother','Mother and baby in stroller',[480,15,895,420]],
 ['cbdReviewDriver','Bus driver',[990,5,1220,416]],
 ['cbdReviewJimin','Jimin / 지민',[1380,12,1625,416]],
 ['cbdReviewOfficeMan','Office worker with coffee',[92,450,350,858]],
 ['cbdReviewOfficeWoman','Office woman',[485,445,800,858]],
 ['cbdReviewCommuter','Commuter with phone and headphones',[900,445,1165,860]],
 ['cbdReviewRider','Delivery rider and moped',[1270,445,1715,860]]
 ],
 async build(){
 const im=await new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=()=>no(Error('CBD concept artwork failed to load'));a.src=new URL('cbd-concept-sheet.png?v=1',location.href).href});
 if(im.naturalWidth!==1774||im.naturalHeight!==887)throw Error('Unexpected CBD concept sheet dimensions');
 const art={},sequences={},animationFPS={};
 for(const [id,label,[x0,y0,x1,y1]] of this.specs){
  const w=x1-x0,h=y1-y0,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,x0,y0,w,h,0,0,w,h);
  // Remove only edge-connected charcoal backdrop; preserve dark outline and internal shading.
  const d=g.getImageData(0,0,w,h),p=d.data,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let start=0,end=0;
  function push(i){if(i<0||i>=seen.length||seen[i])return;seen[i]=1;const j=i*4,r=p[j],b=p[j+1],v=p[j+2],hi=Math.max(r,b,v),lo=Math.min(r,b,v);if(hi<58&&hi-lo<16){queue[end++]=i;p[j+3]=0}}
  for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
  while(start<end){const i=queue[start++];if(i%w)push(i-1);if(i%w<w-1)push(i+1);push(i-w);push(i+w)}
  let l=w,r=-1,t=h,b=-1;for(let i=0;i<w*h;i++)if(p[i*4+3]){const x=i%w,y=Math.floor(i/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
  if(r<l||b<t)throw Error('Empty CBD concept crop '+id);g.putImageData(d,0,0);
  const bw=r-l+1,bh=b-t+1,size=160,k=Math.min((size-8)/bw,(size-8)/bh),dw=Math.round(bw*k),dh=Math.round(bh*k);
  const out=document.createElement('canvas');out.width=out.height=size;const q=out.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(c,l,t,bw,bh,Math.round((size-dw)/2),size-5-dh,dw,dh);
  art[id]=[out];sequences[id]={concept:[0]};animationFPS[id]={concept:1};
 }
 return {ready:true,metadata(){return {assets:Object.keys(art),sequences,animationFPS,width:160,height:160,top:-160,checkpoints:[],routes:[]}},getFrames(id){return art[id]||[]}}
 }
};