// Native pixel bedroom prototype. Separate from the vector and SVG-raster skins.
// Baked indexed assets are decoded once; gameplay only selects sheet frames and draws them.
import {palette,art,pigFrames} from './retro-bedroom-art.js?v=1';
export function decodeIndexed(asset,palette){
 const bytes=atob(asset.rle),d=new Uint8ClampedArray(asset.w*asset.h*4);
 const colors=palette.map((s,i)=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16),i===0?0:255]);
 let p=0;
 if(bytes.length%2)throw Error('Invalid pixel asset');
 for(let k=0;k<bytes.length;k+=2){
  const n=bytes.charCodeAt(k),c=colors[bytes.charCodeAt(k+1)];
  if(!n||!c||p+n*4>d.length)throw Error('Invalid pixel run');
  for(let j=0;j<n;j++){d.set(c,p);p+=4;}
 }
 if(p!==d.length)throw Error('Incomplete pixel asset');
 return d;
}
export function selectPigAnimation(classes,moving=false){
 const has=k=>classes.contains(k);
 if(has('sleep'))return 'sleep';
 if(has('wink'))return 'wink';
 if(has('shocked')||has('scared'))return 'shocked';
 if(has('sad')||has('dead')||has('cry'))return 'sad';
 if(has('angry'))return 'angry';
 if(has('munch')||has('strain'))return 'munch';
 if(['mouth','sing','laugh','burp','sneeze'].some(has))return 'talk';
 if(moving||['dance','spin','hop','jump','flip','shake'].some(has))return 'swim';
 return 'idle';
}
function makeCanvas(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function ctx(c){const g=c.getContext('2d');if(!g)throw Error('Canvas is unavailable');g.imageSmoothingEnabled=false;return g;}
function bake(asset){const c=makeCanvas(asset.w,asset.h),g=ctx(c);g.putImageData(new ImageData(decodeIndexed(asset,palette),asset.w,asset.h),0,0);return c;}
export function installRetroBedroom(){
 const stage=document.getElementById('stage'),pig=document.getElementById('pig');
 if(!stage||!pig)return;
 const images=Object.fromEntries(Object.entries(art).map(([id,a])=>[id,bake(a)]));
 const slots=new Map();let scheduled=false,active=false,moveUntil=0,lastPosition='',lastMood='',moodStart=0,lastPigFrame=-1,lastCrabFrame=-1;
 function remove(slot){slot.svg.classList.remove('bedroom-native-source');slot.canvas.remove();slots.delete(slot.svg);}
 function reset(){for(const slot of [...slots.values()])remove(slot);lastPigFrame=-1;lastCrabFrame=-1;}
 function mount(svg,id,w,h){
  if(!svg||slots.has(svg))return;
  const c=makeCanvas(w,h);c.className='bedroom-native-art bedroom-native-'+id;c.setAttribute('aria-hidden','true');
  svg.after(c);const slot={svg,canvas:c,g:ctx(c),id};slots.set(svg,slot);
  if(id==='pig')slot.g.drawImage(images.pig,...pigFrames.sleep[0],0,0,w,h);
  else if(id==='crab')slot.g.drawImage(images.crab,0,0,80,80,0,0,w,h);
  else slot.g.drawImage(images[id],0,0,w,h);
  svg.classList.add('bedroom-native-source');return slot;
 }
 function scan(){
  scheduled=false;const home=stage.dataset.scene==='home';
  if(!home){if(active){reset();active=false;document.body.classList.remove('bedroom-retro');}return;}
  if(!active){active=true;document.body.classList.add('bedroom-retro');lastPigFrame=-1;lastCrabFrame=-1;}
  for(const slot of [...slots.values()])if(!slot.svg.isConnected)remove(slot);
  const q=s=>document.querySelector(s);
  mount(q('#scene > svg'),'room',320,180);
  if(mount(q('#art > svg'),'pig',80,80))lastPigFrame=-1;
  if(mount(q('#cast .npc[data-id="messenger"] > svg'),'crab',80,80))lastCrabFrame=-1;
  mount(q('#props .object[data-id="door"] > svg'),'door',72,72);
  mount(q('#props .object[data-id="letter"] > svg'),'letter',32,32);
  mount(q('#fx .bed-cover > svg'),'cover',320,180);
  for(const item of document.querySelectorAll('#bag .item'))if(item.textContent.trim()==='letter')mount(item.querySelector('svg'),'letter',32,32);
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan);}}
 const obs=new MutationObserver(records=>{
  if(records.some(r=>r.type==='attributes'||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains('bedroom-native-art'))))schedule();
 });
 obs.observe(stage,{childList:true,subtree:true,attributes:true,attributeFilter:['data-scene']});
 const bag=document.getElementById('bag');if(bag)obs.observe(bag,{childList:true,subtree:true});
 function animateRoom(g,t){
  // A little school of fish visible only through the circular porthole.
  g.drawImage(images.room,0,0);
  const x=105-Math.floor((t/140)%74);
  for(let i=0;i<3;i++){
   const px=x+i*10,py=37+i%2*7;
   if((px-73)**2+(py-46)**2>23**2)continue;
   g.fillStyle='#215a78';g.fillRect(px-3,py,6,3);g.fillRect(px-1,py-1,3,5);g.fillRect(px+3,py-1,2,5);
  }
  // Two small pixel bubbles float upward in the window.
  for(let i=0;i<2;i++){
   const bx=61+i*23,by=65-Math.floor((t/260+i*19)%35);
   if((bx-73)**2+(by-46)**2>26**2)continue;
   g.fillStyle='#8bd3d5';g.fillRect(bx,by,2,1);g.fillRect(bx-1,by+1,1,2);g.fillRect(bx+2,by+1,1,2);g.fillRect(bx,by+3,2,1);
  }
 }
 function tick(){
  if(!active||document.hidden)return;
  const t=performance.now(),p=pig.style.left+'|'+pig.style.top;
  if(p!==lastPosition){if(lastPosition)moveUntil=t+850;lastPosition=p;}
  const mood=selectPigAnimation(pig.classList,t<moveUntil);
  if(mood!==lastMood){lastMood=mood;moodStart=t;lastPigFrame=-1;}
  const frames=pigFrames[mood]||pigFrames.idle,interval=mood==='sleep'?420:mood==='idle'?240:125;
  const index=Math.floor((t-moodStart)/interval)%frames.length;
  for(const slot of slots.values()){
   if(!slot.canvas.isConnected)continue;
   if(slot.id==='pig'&&index!==lastPigFrame){
    slot.g.clearRect(0,0,80,80);slot.g.drawImage(images.pig,...frames[index],0,0,80,80);lastPigFrame=index;
   }else if(slot.id==='crab'){
    const k=Math.floor(t/250)%4;if(k!==lastCrabFrame){slot.g.clearRect(0,0,80,80);slot.g.drawImage(images.crab,k*80,0,80,80,0,0,80,80);lastCrabFrame=k;}
   }else if(slot.id==='room')animateRoom(slot.g,t);
  }
 }
 scan();tick();const timer=setInterval(tick,100);
 const stop=()=>{clearInterval(timer);obs.disconnect();reset();document.body.classList.remove('bedroom-retro');};
 window.addEventListener('pagehide',e=>{if(!e.persisted)stop();},{once:true});
 return {scan,stop};
}
