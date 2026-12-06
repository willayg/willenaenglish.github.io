import {getCastSheet,paintFrame,castNames,FPS,SIZE} from './cast-sprites.js?v=cast14';
// All NPC scenes use the same atlases as the animation viewer. SVG remains a fallback.
export function installCastSprites(stage){
 if(!stage)return null;
 const slots=new Map();let speaking='',wake=false,raf=0,stopped=false,dirty=true;
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
 function identify(el){return el.dataset.id||el.dataset.castId;}
 function scan(){dirty=false;for(const [el,s] of slots)if(!el.isConnected){slots.delete(el);s.canvas.remove();}
 for(const el of stage.querySelectorAll('.npc[data-id],.finale-guest[data-cast-id]')){const id=identify(el);if(!castNames[id]||slots.has(el))continue;const source=el.querySelector(':scope > svg');if(!source)continue;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;canvas.className='cast-sprite';canvas.style.cssText='display:block;width:100%;height:100%;object-fit:contain;pointer-events:none';canvas.setAttribute('aria-hidden','true');if(id==='pirate'||id==='messenger'||id==='octopus')canvas.style.transform='scaleX(-1)';const slot={id,canvas,source,mode:'',frame:-1,start:0,atlas:null,variant:''};try{const m=modeFor(el,id);slot.atlas=getCastSheet(id,m,variantFor(el));paintFrame(canvas,slot.atlas,0);source.style.display='none';el.append(canvas);slots.set(el,slot);}catch(e){console.warn('Cast sprite fallback',id,e);source.style.display='';canvas.remove();}
 }}
 function variantFor(el){return identify(el)==='pirate'&&stage.dataset.pirateFriend==='true'?'friend':'';}
 function modeFor(el,id){if(id==='octopus'&&wake)return 'wake';if(el.classList.contains('royal-cheer')||el.classList.contains('finale-guest'))return 'cheer';if(speaking===id)return 'talk';if(el.classList.contains('react-shake'))return 'surprised';if(id==='octopus'&&el.classList.contains('react-look'))return 'think';if(id==='octopus'&&el.classList.contains('react-follow'))return 'point';if(id==='octopus'&&el.classList.contains('react-pose'))return 'wave';if(el.classList.contains('react-angry'))return 'angry';if(id==='messenger'&&(el.classList.contains('react-walk')||el.classList.contains('react-follow')||el.classList.contains('react-escape')))return 'walk';if(id!=='messenger'&&el.classList.contains('react-swim'))return 'swim';if(el.classList.contains('react-droop')||el.classList.contains('react-sad'))return 'sad';if(el.classList.contains('react-dance')||el.classList.contains('react-hop'))return 'cheer';if(id==='octopus'&&stage.dataset.scene==='cave')return 'sleep';return 'idle';}
 function tick(t){if(stopped)return;if(dirty)scan();if(!document.hidden)for(const [el,s] of slots){const mode=modeFor(el,s.id),variant=variantFor(el);if(s.mode!==mode||s.variant!==variant){s.mode=mode;s.variant=variant;s.start=t;s.frame=-1;s.atlas=getCastSheet(s.id,mode,variant);}const f=reduced?0:(mode==='wake'?Math.min(s.atlas.frames.length-1,Math.floor((t-s.start)*FPS/1000)):Math.floor((t-s.start)*FPS/1000)%s.atlas.frames.length);if(f!==s.frame){paintFrame(s.canvas,s.atlas,f);s.frame=f;}}raf=requestAnimationFrame(tick);}
 const obs=new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.classList?.contains('cast-sprite'))))dirty=true;});obs.observe(stage,{childList:true,subtree:true});scan();raf=requestAnimationFrame(tick);
 function stop(){stopped=true;cancelAnimationFrame(raf);obs.disconnect();for(const s of slots.values()){s.source.style.display='';s.canvas.remove();}slots.clear();}
 window.addEventListener('pagehide',e=>{if(!e.persisted)stop();},{once:true});
 return {speak(id){speaking=id||'';},wake(value){wake=!!value;},stop};
}
