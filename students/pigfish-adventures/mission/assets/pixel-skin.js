// Optional rendering skin. The mission engine continues to own every action and world state.
// Render actual game vectors at a fixed pixel resolution; do not redraw the Pigfish mascot.
const SVG_NS='http://www.w3.org/2000/svg';
export const PIXEL_WORLD={width:320,height:180};
const q5=n=>Math.round(Math.round(n*31/255)*255/31);
export function palettePixels(data,opaque=false){
 for(let i=0;i<data.length;i+=4){
  if(!opaque&&data[i+3]<115){data[i]=data[i+1]=data[i+2]=data[i+3]=0;continue;}
  if(!opaque)data[i+3]=255;
  for(let k=0;k<3;k++)data[i+k]=q5(data[i+k]);
 }
 return data;
}
function canvas(w,h){const el=document.createElement('canvas');el.width=w;el.height=h;return el;}
function context(c){const ctx=c.getContext('2d',{willReadFrequently:true});ctx.imageSmoothingEnabled=false;return ctx;}
function cloneSvg(source,w,h){
 const root=new DOMParser().parseFromString(source,'image/svg+xml').documentElement;
 if(root.localName!=='svg'||root.querySelector('parsererror'))throw Error('Invalid sprite');
 root.setAttribute('xmlns',SVG_NS);root.setAttribute('width',String(w));root.setAttribute('height',String(h));
 root.removeAttribute('class');
 return root;
}
function show(root,selector,visible){root.querySelectorAll(selector).forEach(n=>n.setAttribute('display',visible?'inline':'none'));}
function pose(root,mood,frame){
 // All forms preserve the canonical paths, snout, eyes and body proportions.
 const sways=[-9,-3,6,11,6,-3];
 const turn=(selector,angle,x,y)=>root.querySelectorAll(selector).forEach(n=>n.setAttribute('transform','rotate('+angle+' '+x+' '+y+')'));
 const sleeping=mood==='sleep',talk=mood==='talk'||mood==='shocked';
 show(root,'.pf-sleep-eyes',sleeping);show(root,'.pf-eyes',!sleeping);
 show(root,'.pf-rest-mouth',!talk);show(root,'.pf-talk-mouth',talk);
 if(!sleeping){
  turn('.pf-tail',sways[frame%6],765,550);
  turn('.pf-front-fin',sways[(frame+2)%6]*.8,550,590);
 }
 if(mood==='wink'||(!sleeping&&mood==='idle'&&frame===5)){
  const eyes=root.querySelector('.pf-eyes');
  if(eyes)eyes.querySelectorAll('ellipse,circle').forEach((e,i)=>{if(mood==='wink'&&i<3)return;const cy=Number(e.getAttribute('cy')||400);const old=e.getAttribute('transform')||'';e.setAttribute('transform','translate(0 '+cy+') scale(1 .12) translate(0 '+(-cy)+') '+old);});
 }
 if(mood==='sad')root.querySelector('.pf-eyes')?.setAttribute('opacity','.65');
 if(mood==='shocked')root.querySelector('.pf-eyes')?.setAttribute('transform','translate(0 -45) scale(1 1.12)');
}
function spriteMood(pig){
 const c=pig.classList;
 if(c.contains('sleep'))return 'sleep';
 if(c.contains('wink'))return 'wink';
 if(c.contains('shocked'))return 'shocked';
 if(c.contains('sad')||c.contains('dead'))return 'sad';
 if(['mouth','sing','munch','laugh'].some(k=>c.contains(k)))return 'talk';
 return 'idle';
}
function loadImage(xml){
 return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Could not rasterize SVG'));img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml);});
}
function classify(svg){
 const p=svg.parentElement;
 if(p.id==='scene')return {type:'scene',w:320,h:180};
 if(p.id==='art')return {type:'pig',w:80,h:80};
 if(p.classList.contains('bed-cover'))return {type:'cover',w:320,h:180};
 if(p.id==='costume')return {type:'costume',w:80,h:80};
 if(p.classList.contains('npc')||p.classList.contains('finale-guest'))return {type:'actor',w:96,h:96};
 if(p.classList.contains('item'))return {type:'item',w:24,h:24};
 if(p.classList.contains('object'))return {type:'object',w:p.dataset.id==='door'?72:64,h:p.dataset.id==='door'?72:64};
 if(p.classList.contains('received-gift')||p.classList.contains('finale-gift')||p.classList.contains('poo'))return {type:'object',w:40,h:40};
 return null;
}
// Subtle SNES-style pixel accents, restricted to the background layer.
function decorate(ctx,w,h,scene){
 let seed=({home:301,kelp:513,ship:623,cave:129,palace:811})[scene]||217;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const d=ctx.getImageData(0,0,w,h).data;
 for(let i=0;i<235;i++){
  const x=Math.floor(rand()*(w-4))+2,y=Math.floor(rand()*(h-4))+2;
  const k=(y*w+x)*4,r=d[k],g=d[k+1],b=d[k+2];
  if(!(b>r+8||g>r+8)||Math.min(r,g,b)>180)continue;
  // Quiet ordered clusters only on broad, cool background areas.
  const k2=(y*w+x+1)*4,k3=((y+1)*w+x)*4;
  if([k2,k3].some(j=>Math.abs(d[j]-r)+Math.abs(d[j+1]-g)+Math.abs(d[j+2]-b)>12))continue;
  const light=i%3!==0,offset=light?13:-12;
  ctx.fillStyle='rgb('+[r,g,b].map(v=>q5(Math.max(0,Math.min(255,v+offset)))).join(',')+')';
  ctx.fillRect(x,y,1+(i%5===0?1:0),1);
 }
}
function ambient(ctx,t,scene){
 // Real pixel silhouettes and tiny bubbles, behind all game actors/objects.
 if(!['kelp','ship','palace'].includes(scene))return;
 const y=21+Math.round(Math.sin(t/1700)*2),x=335-Math.floor((t/95)%360);
 ctx.fillStyle='#84b6bd';for(let i=0;i<3;i++){const a=x+i*15,b=y+(i%2)*6;ctx.fillRect(a,b,7,3);ctx.fillRect(a+2,b-1,4,5);ctx.fillRect(a+7,b-1,2,5);}
 for(let i=0;i<5;i++){const bx=[8,23,294,309,316][i],by=142-((Math.floor(t/180)+i*19)%121);ctx.fillStyle='#a4cdd6';ctx.fillRect(bx,by,2,1);ctx.fillRect(bx-1,by+1,1,2);ctx.fillRect(bx+2,by+1,1,2);ctx.fillRect(bx,by+3,2,1);}
}
export function installPixelSkin(){
 const stage=document.getElementById('stage'),pig=document.getElementById('pig');
 if(!stage||!pig)return;
 const cache=new Map(),slots=new WeakMap(),pending=new Set();
 let activePig=null,activeScene=null,scheduled=false;
 document.body.classList.add('pixel-mode');
 function getAsset(source,kind,mood='idle',frame=0,scene=''){
  const key=[kind.type,kind.w,kind.h,mood,frame,scene,source].join('|');
  if(cache.has(key))return cache.get(key);
  const result=(async()=>{
   const root=cloneSvg(source,kind.w,kind.h);
   if(kind.type==='pig')pose(root,mood,frame);
   if(kind.type==='scene')root.querySelectorAll('.ambient-fish-motion').forEach(n=>n.remove());
   const img=await loadImage(new XMLSerializer().serializeToString(root));
   const c=canvas(kind.w,kind.h),ctx=context(c);
   ctx.drawImage(img,0,0,c.width,c.height);
   const d=ctx.getImageData(0,0,c.width,c.height);palettePixels(d.data,kind.type==='scene');ctx.putImageData(d,0,0);
   if(kind.type==='scene')decorate(ctx,c.width,c.height,scene);
   return c;
  })();
  cache.set(key,result);
  result.catch(()=>cache.delete(key));if(cache.size>180)cache.delete(cache.keys().next().value);
  return result;
 }
 function draw(slot,img){
  if(!slot.svg.isConnected||!slot.canvas.isConnected)return;
  const ctx=context(slot.canvas);ctx.clearRect(0,0,slot.canvas.width,slot.canvas.height);ctx.drawImage(img,0,0);
  slot.svg.classList.add('retro-source');slot.canvas.hidden=false;
 }
 function mount(svg){
  if(slots.has(svg))return;
  const kind=classify(svg);if(!kind)return;
  const source=new XMLSerializer().serializeToString(svg),c=canvas(kind.w,kind.h);
  c.className='retro-raster retro-'+kind.type;c.hidden=true;c.setAttribute('aria-hidden','true');
  // Keep original SVG in the DOM for semantic and animation hooks. Only its paint is replaced.
  svg.after(c);
  const slot={svg,canvas:c,kind,source,scene:stage.dataset.scene||'',last:null,loading:false,frameKey:''};slots.set(svg,slot);
  if(kind.type==='pig')activePig=slot;
  else if(kind.type==='scene')activeScene=slot;
  getAsset(source,kind,kind.type==='pig'?spriteMood(pig):'idle',0,slot.scene).then(img=>{slot.last=img;draw(slot,img);}).catch(()=>{c.remove();slots.delete(svg);});
 }
 function scan(){
  scheduled=false;
  const nodes=document.querySelectorAll('#scene > svg,#art > svg,#costume > svg,#props .object > svg,#cast .npc > svg,#bag .item > svg,#fx .bed-cover > svg,#fx .poo > svg,.finale-guest > svg,.received-gift > svg,.finale-gift > svg');
  nodes.forEach(mount);
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan);}}
 const obs=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains('retro-raster'))))schedule();});
 obs.observe(stage,{childList:true,subtree:true});const bag=document.getElementById('bag');if(bag)obs.observe(bag,{childList:true,subtree:true});
 function tick(){
  const time=performance.now(),slot=activePig;
  if(slot?.svg.isConnected&&!slot.loading){
   const mood=spriteMood(pig),frame=mood==='sleep'?0:Math.floor(time/115)%6,key=mood+':'+frame;
   if(key!==slot.frameKey){slot.frameKey=key;slot.loading=true;getAsset(slot.source,slot.kind,mood,frame,slot.scene).then(img=>{slot.last=img;draw(slot,img);}).catch(()=>{slot.frameKey='';}).finally(()=>slot.loading=false);}
  }
  const world=activeScene;if(world?.svg.isConnected&&world.last){draw(world,world.last);ambient(context(world.canvas),time,world.scene);}
 }
 scan();const timer=setInterval(tick,110);
 window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(timer);obs.disconnect();}},{once:true});
 return {scan,stop(){clearInterval(timer);obs.disconnect();}};
}
