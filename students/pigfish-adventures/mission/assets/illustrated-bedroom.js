import {createIllustratedAssets,animationFPS,crabFrameCount} from './illustrated-bedroom-art.js?v=20261206-smooth24';
import {selectPigAnimation} from './retro-bedroom.js?v=20261206-bedroom1';
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function ctx(c){const g=c.getContext('2d');if(!g)throw Error('Canvas unavailable');g.imageSmoothingEnabled=true;return g;}
export function installIllustratedBedroom(){
 const stage=document.getElementById('stage'),pig=document.getElementById('pig');
 if(!stage||!pig)return;
 const {images,getPigSheet}=createIllustratedAssets();
 const slots=new Map();let scheduled=false,active=false,moveUntil=0,lastPosition='',lastMood='',moodStart=0,lastPigFrame=-1,lastCrabFrame=-1,lastRoomAt=-Infinity,animationHandle=0,stopped=false;
 function remove(slot){slot.svg.classList.remove('bedroom-illustrated-source');slot.canvas.remove();slots.delete(slot.svg);}
 function reset(){for(const slot of [...slots.values()])remove(slot);lastPigFrame=-1;lastCrabFrame=-1;}
 function mount(svg,id,w,h){
  if(!svg||slots.has(svg))return;
  const c=makeCanvas(w,h);c.className='bedroom-illustrated-art bedroom-illustrated-'+id;c.setAttribute('aria-hidden','true');
  svg.after(c);const slot={svg,canvas:c,g:ctx(c),id};slots.set(svg,slot);
  if(id==='pig'){const first=getPigSheet(selectPigAnimation(pig.classList));slot.g.drawImage(first.sheet,...first.frames[0],0,0,w,h);}
  else if(id==='crab')slot.g.drawImage(images.crab,0,0,400,400,0,0,w,h);
  else slot.g.drawImage(images[id],0,0,w,h);
  svg.classList.add('bedroom-illustrated-source');return slot;
 }
 function scan(){
  scheduled=false;const home=stage.dataset.scene==='home';
  if(!home){if(active){reset();active=false;document.body.classList.remove('bedroom-smooth');}return;}
  if(!active){active=true;document.body.classList.add('bedroom-smooth');lastPigFrame=-1;lastCrabFrame=-1;}
  for(const slot of [...slots.values()])if(!slot.svg.isConnected)remove(slot);
  const q=s=>document.querySelector(s);
  mount(q('#scene > svg'),'room',1600,900);
  if(mount(q('#art > svg'),'pig',400,400))lastPigFrame=-1;
  if(mount(q('#cast .npc[data-id="messenger"] > svg'),'crab',400,400))lastCrabFrame=-1;
  mount(q('#props .object[data-id="door"] > svg'),'door',360,360);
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
  const index=Math.floor((t-moodStart)/interval)%frames.length;
  for(const slot of slots.values()){
   if(!slot.canvas.isConnected)continue;
   if(slot.id==='pig'&&index!==lastPigFrame){
    slot.g.clearRect(0,0,400,400);slot.g.drawImage(sheet,...frames[index],0,0,400,400);lastPigFrame=index;
   }else if(slot.id==='crab'){
    const k=Math.floor(t/1000*crabFrameCount)%crabFrameCount;if(k!==lastCrabFrame){slot.g.clearRect(0,0,400,400);slot.g.drawImage(images.crab,(k%8)*400,Math.floor(k/8)*400,400,400,0,0,400,400);lastCrabFrame=k;}
   }else if(slot.id==='room'&&t-lastRoomAt>=1000/30){animateRoom(slot.g,t);lastRoomAt=t;}
  }
 }
 function loop(){if(stopped)return;tick();animationHandle=requestAnimationFrame(loop);}
 scan();loop();
 const stop=()=>{stopped=true;cancelAnimationFrame(animationHandle);obs.disconnect();reset();document.body.classList.remove('bedroom-smooth');};
 window.addEventListener('pagehide',e=>{if(!e.persisted)stop();},{once:true});
 return {scan,stop};
}
