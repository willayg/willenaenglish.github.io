import {createIllustratedAssets,animationFPS,crabFrameCount,drawFlatAmbient} from './illustrated-bedroom-art.js?v=cast11';
import {selectPigAnimation} from './retro-bedroom.js?v=20261206-bedroom1';
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ctx(c){const g=c.getContext('2d');if(!g)throw Error('Canvas unavailable');g.imageSmoothingEnabled=true;return g;}

// The production painting is stored in the repository. Extract only the moving
// pieces; retain its full-resolution brushwork, including the bed's front lip.
export function separatePainting(img){
 const W=1648,H=928,w=1600,h=900;
 const room=makeCanvas(w,h),cover=makeCanvas(w,h),door=makeCanvas(410,410);
 const rg=ctx(room),cg=ctx(cover),dg=ctx(door);
 const panel={x:1343,y:425,rx:200,ry:204};
 // Clip and crop the exact painted door. The doorway behind it is a dark
 // recessed aperture; the frame and step remain part of the base painting.
 dg.save();dg.scale(410/(panel.rx*2),410/(panel.ry*2));dg.translate(-panel.x+panel.rx,-panel.y+panel.ry);
 dg.beginPath();dg.ellipse(panel.x,panel.y,panel.rx,panel.ry,0,0,Math.PI*2);dg.clip();dg.drawImage(img,0,0,W,H);dg.restore();
 rg.save();rg.scale(w/W,h/H);rg.drawImage(img,0,0,W,H);rg.beginPath();rg.ellipse(panel.x,panel.y,panel.rx,panel.ry,0,0,Math.PI*2);rg.clip();
 const depth=rg.createRadialGradient(panel.x-35,panel.y-55,30,panel.x,panel.y,220);
 depth.addColorStop(0,'#245b78');depth.addColorStop(.7,'#193b5d');depth.addColorStop(1,'#11243b');
 rg.fillStyle=depth;rg.fillRect(panel.x-panel.rx,panel.y-panel.ry,panel.rx*2,panel.ry*2);rg.restore();
 // Mask just the blanket and shell front, never the pillow or shell headboard.
 // The original painting is sampled at its exact location, so no seams appear.
 cg.save();cg.scale(w/W,h/H);
 cg.beginPath();cg.moveTo(60,648);cg.bezierCurveTo(92,606,151,577,228,568);
 cg.bezierCurveTo(332,557,483,557,558,582);cg.bezierCurveTo(616,603,644,640,661,676);
 cg.lineTo(659,797);cg.lineTo(58,797);cg.closePath();cg.clip();cg.drawImage(img,0,0,W,H);cg.restore();
 return {room,cover,door};
}
async function loadPainting(){
 const {painting}=await import('./bedroom-painted-image.js?v=20261206-painted1');
 const img=new Image();img.src=painting;await img.decode();return separatePainting(img);
}

export async function installIllustratedBedroom({allScenes=false}={}){
 const stage=document.getElementById('stage'),pig=document.getElementById('pig');
 if(!stage||!pig)return;
 const roomMode=new URLSearchParams(location.search).get('room');
 const flat=roomMode!=='classic'&&roomMode!=='painted';
 const cove=flat&&roomMode!=='living1';
 const {images,getPigSheet}=createIllustratedAssets({flat,cove});
 let painted=false;if(roomMode==='painted'){try{Object.assign(images,await loadPainting());painted=true;}catch(error){console.error('Painted room unavailable',error);document.getElementById('retroNotice').textContent='Painted artwork unavailable · using classic illustration';}}
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 const slots=new Map();let scheduled=false,active=false,moveUntil=0,lastPosition='',lastMood='',moodStart=0,lastPigFrame=-1,lastCrabFrame=-1,lastRoomAt=-Infinity,animationHandle=0,stopped=false;
 function remove(slot){slot.svg.classList.remove('bedroom-illustrated-source');slot.canvas.remove();slot.ambient?.remove();slots.delete(slot.svg);}
 function reset(){for(const slot of [...slots.values()])remove(slot);lastPigFrame=-1;lastCrabFrame=-1;}
 function mount(svg,id,w,h){
  if(!svg||slots.has(svg))return;
  const c=makeCanvas(w,h);c.className='bedroom-illustrated-art bedroom-illustrated-'+id;c.setAttribute('aria-hidden','true');
  svg.after(c);const slot={svg,canvas:c,g:ctx(c),id};slots.set(svg,slot);
  if(id==='pig'){const first=getPigSheet(selectPigAnimation(pig.classList));slot.g.drawImage(first.sheet,...first.frames[0],0,0,w,h);}
  else if(id==='crab')slot.g.drawImage(images.crab,0,0,400,400,0,0,w,h);
  else slot.g.drawImage(images[id],0,0,w,h);
  if(id==='room'&&flat){const layer=makeCanvas(800,450);layer.className='bedroom-illustrated-art bedroom-ambient';layer.setAttribute('aria-hidden','true');Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});c.after(layer);slot.ambient=layer;slot.ambientG=ctx(layer);drawFlatAmbient(slot.ambientG,reducedMotion?0:performance.now(),cove);}
  svg.classList.add('bedroom-illustrated-source');return slot;
 }
 function scan(){
  scheduled=false;const home=stage.dataset.scene==='home';
  if(!home){document.body.classList.remove('bedroom-smooth','bedroom-painted','bedroom-cove');if(!allScenes){if(active){reset();active=false;}return;}for(const slot of [...slots.values()])if(slot.id!=='pig'||!slot.svg.isConnected)remove(slot);active=true;if(mount(document.querySelector('#art > svg'),'pig',400,400))lastPigFrame=-1;return;}
  if(!active){active=true;lastPigFrame=-1;lastCrabFrame=-1;}document.body.classList.add('bedroom-smooth');if(painted)document.body.classList.add('bedroom-painted');if(cove)document.body.classList.add('bedroom-cove');
  for(const slot of [...slots.values()])if(!slot.svg.isConnected)remove(slot);
  const q=s=>document.querySelector(s);
  mount(q('#scene > svg'),'room',1600,900);
  if(mount(q('#art > svg'),'pig',400,400))lastPigFrame=-1;
  // Supporting cast is now rendered by the shared cast sprite renderer.
  mount(q('#props .object[data-id="door"] > svg'),'door',painted?410:360,painted?410:360);
  mount(q('#props .object[data-id="letter"] > svg'),'letter',160,160);
  mount(q('#fx .bed-cover > svg'),'cover',1600,900);
  for(const item of document.querySelectorAll('#bag .item'))if(item.textContent.trim()==='letter')mount(item.querySelector('svg'),'letter',160,160);
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan);}}
 const obs=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains('bedroom-illustrated-art'))))schedule();
 });
 obs.observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['data-scene']});
 const bag=document.getElementById('bag');if(bag)obs.observe(bag,{childList:true,subtree:true});
 function animateRoom(g,t){
  if(painted){g.drawImage(images.room,156,56,424,270,156,56,424,270);g.save();g.scale(1600/1648,900/928);g.beginPath();g.ellipse(378,220,207,175,0,0,Math.PI*2);g.clip();g.beginPath();g.rect(156,58,445,248);g.clip();const x=600-(t/22)%455;for(let i=0;i<3;i++){const px=x+i*41,py=144+i%2*32+Math.sin(t/850+i)*4;g.globalAlpha=.44;g.fillStyle='#21768f';g.beginPath();g.ellipse(px,py,12,6,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(px+9,py);g.lineTo(px+20,py-7);g.lineTo(px+20,py+7);g.closePath();g.fill();}g.restore();return;}
  // Only repaint the moving porthole, rather than copying the full HD room every frame.
  g.drawImage(images.room,198,64,336,336,198,64,336,336);
  g.save();g.scale(2,2);g.beginPath();g.arc(183,115,81,0,Math.PI*2);g.clip();
  const x=284-(t/60)%218;
  for(let i=0;i<3;i++){
   const px=x+i*24,py=104+(i%2)*17+Math.sin(t/700+i)*3;
   g.fillStyle='#246a91';g.beginPath();g.ellipse(px,py,8,4,0,0,Math.PI*2);g.fill();
   g.beginPath();g.moveTo(px+5,py);g.lineTo(px+13,py-5);g.lineTo(px+13,py+5);g.closePath();g.fill();
  }
  for(let i=0;i<3;i++){const bx=135+i*38,by=186-(t/48+i*43)%140;g.globalAlpha=.55;g.strokeStyle='#c0ece7';g.lineWidth=1.3;g.beginPath();g.arc(bx,by,2+i%2,0,Math.PI*2);g.stroke();}
  g.restore();
 }
 function tick(){
  if(!active||document.hidden)return;
  const t=performance.now(),p=pig.style.left+'|'+pig.style.top;
  if(p!==lastPosition){if(lastPosition)moveUntil=t+850;lastPosition=p;}
  const mood=selectPigAnimation(pig.classList,t<moveUntil);
  if(mood!==lastMood){lastMood=mood;moodStart=t;lastPigFrame=-1;}
  const {sheet,frames}=getPigSheet(mood),interval=1000/animationFPS;
  const index=reducedMotion&&allScenes?0:Math.floor((t-moodStart)/interval)%frames.length;
  for(const slot of slots.values()){
   if(!slot.canvas.isConnected)continue;
   if(slot.id==='pig'&&index!==lastPigFrame){
    slot.g.clearRect(0,0,400,400);slot.g.drawImage(sheet,...frames[index],0,0,400,400);lastPigFrame=index;
   }else if(slot.id==='crab'){
    const k=Math.floor(t/1000*crabFrameCount)%crabFrameCount;if(k!==lastCrabFrame){slot.g.clearRect(0,0,400,400);slot.g.drawImage(images.crab,(k%8)*400,Math.floor(k/8)*400,400,400,0,0,400,400);lastCrabFrame=k;}
   }else if(slot.id==='room'&&t-lastRoomAt>=1000/30){if(flat){if(!reducedMotion)drawFlatAmbient(slot.ambientG,t,cove);}else animateRoom(slot.g,t);lastRoomAt=t;}
  }
 }
 function loop(){if(stopped)return;tick();animationHandle=requestAnimationFrame(loop);}
 scan();loop();
 const stop=()=>{stopped=true;cancelAnimationFrame(animationHandle);obs.disconnect();reset();document.body.classList.remove('bedroom-smooth','bedroom-painted','bedroom-cove');};
 window.addEventListener('pagehide',e=>{if(!e.persisted)stop();},{once:true});
 return {scan,stop};
}
