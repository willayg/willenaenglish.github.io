import {ISLANDS,PORTAL_STOPS,islandAt,closestIsland,nearestStop,routeBetween,recommend} from './island-garden-data.js?v=sky1';
import {renderIslands} from './island-garden-art.js?v=sky1';
import {GARDEN_GROUPS,STOPS} from './garden-data.js?v=sky1';
import {achievementsFor} from './observatory-achievements.js?v=sky1';
import {getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=magic-words1';
import {gardenIcons as icons} from './garden.js?v=sky1';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),safe=k=>{try{return localStorage.getItem(k)}catch{return null}};
const dirs=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'],angles={e:0,se:30,sse:60,s:90,ssw:120,sw:150,w:180,nw:210,nnw:240,n:270,nne:300,ne:330};
function direction(x,y){let a=(Math.atan2(y,x)*180/Math.PI+360)%360;return dirs.reduce((best,d)=>Math.abs(((a-angles[d]+540)%360)-180)<Math.abs(((a-angles[best]+540)%360)-180)?d:best,'e')}
export function mountIslandGarden(screen,{profile,route,next,passed,play,soundMap,levels,designer}){
 document.body.dataset.phonicsGarden='1';
 const stats=achievementsFor(profile),done=new Set(stats.worldIds),recommended=recommend(stats);
 const saveKey='willena:phonics-island-position:v1:'+profile.id,saved=safe(saveKey);
 let selected=saved!==null&&/^\d+$/.test(saved)?clamp(Number(saved),0,PORTAL_STOPS.length-1):recommended;
 const initial=PORTAL_STOPS[selected],startIsland=ISLANDS[initial.region];
 screen.innerHTML='<section class="garden-journey island-journey" aria-label="Stone Circle Garden"><canvas aria-label="Walk among the garden islands"></canvas><div class="garden-heading"><span>GARDEN OF SOUNDS</span><strong></strong><small></small></div><div class="garden-portals island-portals"></div><div class="garden-step"><button type="button" id="garden-prev" aria-label="Previous world">'+icons.left+'</button><button type="button" id="garden-enter"></button><button type="button" id="garden-next" aria-label="Next world">'+icons.right+'</button></div><nav class="garden-nav"><button id="garden-route" aria-label="Journey map">'+icons.map+'<span>Journey</span></button><button id="garden-practice" aria-label="Practice library">'+icons.book+'<span>Practice</span></button><button id="garden-achievements" aria-label="Achievements">'+icons.trophy+'<span>Achievements</span></button></nav><div class="garden-pop" hidden role="dialog" aria-modal="true" aria-label="Garden menu"></div><div class="garden-fade"></div></section>';
 const root=screen.querySelector('.island-journey'),cv=root.querySelector('canvas'),g=cv.getContext('2d'),labels=root.querySelector('.island-portals'),heading=root.querySelector('.garden-heading'),enter=root.querySelector('#garden-enter'),popup=root.querySelector('.garden-pop'),fade=root.querySelector('.garden-fade');
 if(!g){root.innerHTML='<a href="?garden=1">Open the trail garden</a>';return {cancel(){delete document.body.dataset.phonicsGarden}}}
 const atlas=new Image();atlas.src='./bunny-fox-iso-atlas.webp';const fallback=new Image();fallback.src='./bunny-fox.png';
 const actor={x:initial.approach.x-10,y:initial.approach.y+12,dir:'ne',frame:0};
 let cam={x:startIsland.x,y:startIsland.y},s=1,pixel=1,w=1,h=1,queue=[],onArrival=null,currentRegion=initial.region,active=true,leaving=false,raf=0,timer=0,last=performance.now(),drag=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function scaleFor(r){return clamp(Math.min(w/(r.rx*2+84),h/(r.ry*2+145)),.42,1.38)}
 function fit(){w=cv.clientWidth||1;h=cv.clientHeight||1;pixel=Math.min(devicePixelRatio||1,2);cv.width=Math.ceil(w*pixel);cv.height=Math.ceil(h*pixel);s=scaleFor(ISLANDS[currentRegion]);}
 const ro=new ResizeObserver(fit);ro.observe(cv);fit();
 const ui=PORTAL_STOPS.map(p=>{let b=document.createElement('button');b.type='button';b.className='island-gate';b.dataset.world=p.id;b.setAttribute('aria-label','Enter '+p.title);b.style.setProperty('--gate',p.color);b.innerHTML='<span>'+p.title+'</span>';if(done.has(p.id))b.classList.add('cleared');b.onclick=()=>launch(p.index);labels.append(b);return b});
 function persist(){try{localStorage.setItem(saveKey,String(selected))}catch{}}
 function update(){const p=PORTAL_STOPS[selected],r=ISLANDS[p.region];heading.querySelector('strong').textContent=r.name;heading.querySelector('small').textContent=r.ko;enter.innerHTML='<span><small>'+(p.id==='wall'?'Your progress':(p.index+1)+' / '+STOPS.length+(done.has(p.id)?' · Cleared':selected===recommended?' · Next adventure':''))+'</small><b>'+p.title+'</b></span>'+icons.play;enter.setAttribute('aria-label',p.id==='wall'?'Open achievements':'Play '+p.title);root.querySelector('#garden-prev').disabled=selected===0;root.querySelector('#garden-next').disabled=selected===PORTAL_STOPS.length-1;for(let j=0;j<ui.length;j++)ui[j].classList.toggle('current',j===selected);persist()}
 function closePopup(){popup.hidden=true}
 function moveTo(point,to,callback=null,fast=false){
  if(leaving||!active)return;closePopup();onArrival=callback;currentRegion=to;
  if(fast||reduced){actor.x=point.x;actor.y=point.y;cam={x:ISLANDS[to].x,y:ISLANDS[to].y};s=scaleFor(ISLANDS[to]);queue=[];return}
  let from=islandAt(actor.x,actor.y)?.id??closestIsland(actor.x,actor.y).id;queue=routeBetween(actor,from,point,to)
 }
 function select(i,callback=null,fast=false){if(leaving||!active)return;selected=clamp(i,0,PORTAL_STOPS.length-1);let p=PORTAL_STOPS[selected];update();moveTo(p.approach,p.region,callback,fast)}
 function drawActor(g,a){const aw=46,sh=349,sw=256,ah=aw*sh/sw;g.fillStyle='#345d545b';g.beginPath();g.ellipse(a.x,a.y+1,9,3.8,0,0,Math.PI*2);g.fill();
  if(atlas.complete&&atlas.naturalWidth>=6144)g.drawImage(atlas,Math.floor(a.frame)*sw,dirs.indexOf(a.dir)*sh,sw,sh,a.x-aw/2,a.y-ah+2,aw,ah);
  else if(fallback.complete&&fallback.naturalWidth){let fh=aw*fallback.naturalHeight/fallback.naturalWidth;g.drawImage(fallback,a.x-aw/2,a.y-fh,aw,fh)}
 }
 function frame(t){if(!active)return;let dt=clamp((t-last)/1000,0,.055);last=t;
  let left=dt*330;
  while(queue.length&&left>0){let q=queue[0],dx=q.x-actor.x,dy=q.y-actor.y,d=Math.hypot(dx,dy);if(d<.1||left>=d){actor.x=q.x;actor.y=q.y;queue.shift();left-=d}else{actor.x+=dx/d*left;actor.y+=dy/d*left;actor.dir=direction(dx,dy);actor.frame=(actor.frame+dt*14)%24;left=0}}
  if(!queue.length){actor.frame=0;if(onArrival){let cb=onArrival;onArrival=null;cb()}}
  let r=ISLANDS[currentRegion],here=islandAt(actor.x,actor.y),moving=queue.length&&here?.id!==r.id;
  let target=moving?{x:actor.x,y:actor.y}:r,zoom=scaleFor(moving?ISLANDS[here?.id??closestIsland(actor.x,actor.y).id]:r),a=Math.min(1,dt*6);cam.x+=(target.x-cam.x)*a;cam.y+=(target.y-cam.y)*a;s+=(zoom-s)*Math.min(1,dt*4);
  g.setTransform(pixel*s,0,0,pixel*s,pixel*(w*.5-cam.x*s),pixel*(h*.53-cam.y*s));let box={left:cam.x-w*.5/s,right:cam.x+w*.5/s,top:cam.y-h*.53/s,bottom:cam.y+h*.47/s};
  renderIslands(g,box,reduced?0:t,actor,drawActor,done,selected);
  for(let i=0;i<ui.length;i++){let p=PORTAL_STOPS[i],x=w*.5+(p.x-cam.x)*s,y=h*.53+(p.y-cam.y)*s,b=ui[i],visible=x>18&&x<w-18&&y>58&&y<h-7&&popup.hidden&&!leaving;b.hidden=!visible;if(visible){b.style.left=x+'px';b.style.top=y+'px';b.style.width=Math.max(44,(p.id==='wall'?150:78)*s)+'px';b.style.height=Math.max(44,(p.id==='wall'?90:84)*s)+'px';b.style.zIndex=String(Math.floor((p.y-box.top)*s)+2);b.classList.toggle('same-region',p.region===currentRegion)}}
  raf=requestAnimationFrame(frame)
 }
 function openPopup(title,body){popup.innerHTML='<header><h2>'+title+'</h2><button class="garden-close" aria-label="Close">'+icons.close+'</button></header>'+body;popup.hidden=false;popup.querySelector('.garden-close').onclick=closePopup}
 function openRoute(){let body='<div class="garden-route-list">'+GARDEN_GROUPS.map((ch,i)=>'<div class="garden-route-row"><strong>'+ch.name+'<small>'+ch.ko+'</small></strong><div>'+PORTAL_STOPS.filter(p=>p.region===i).map(p=>'<button data-index="'+p.index+'" aria-label="'+(p.index+1)+'. '+p.title+'" class="'+(done.has(p.id)?'done ':'')+(p.index===selected?'here':'')+'" style="--gate:'+p.color+'">'+(p.index+1)+'</button>').join('')+'</div></div>').join('')+'</div><button id="garden-continue" class="garden-wide">Next adventure</button><div class="garden-alternates"><a class="garden-alternate" href="?garden=1">Trail garden</a><a class="garden-alternate" href="?observatory=1">Observatory</a></div>';openPopup('The journey',body);popup.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>select(Number(b.dataset.index),null,true));popup.querySelector('#garden-continue').onclick=()=>select(recommended,null,true)}
 function openPractice(){openPopup('Practice garden','<div class="garden-practice-grid"><button data-mode="next">Next lesson</button><button data-mode="letters">Letters</button><button data-mode="words">Words</button><button data-mode="sounds">Sound map</button><button data-mode="designer">Me Designer</button></div>');popup.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{let a=b.dataset.mode;closePopup();if(a==='next')play(next||route[0],{guided:true,lap:!route.some(u=>!passed(u))});if(a==='letters')levels('garden');if(a==='words')levels('reef');if(a==='sounds')soundMap();if(a==='designer')designer()})}
 function openWall(){const counts=[['Letters practiced',stats.letters.length+' / 26'],['Words practiced',stats.words.length],['Sound lessons',stats.soundLessons],['Lessons mastered',stats.mastery.length],['Worlds cleared',done.size+' / '+STOPS.length],['Stages cleared',stats.stages.length]];openPopup('Achievements Garden','<div class="garden-achievement-grid">'+counts.map(([k,v])=>'<article><strong>'+v+'</strong><span>'+k+'</span></article>').join('')+'</div><p>Each word counts once. Progress belongs to this child.</p>')}
 function launch(i){const p=PORTAL_STOPS[i];if(leaving||!active||!p)return;select(i,()=>{if(p.id==='wall'){openWall();return}moveTo({x:p.x,y:p.y},p.region,()=>{leaving=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;try{sessionStorage.setItem('willena:phonics-home','islands')}catch{}if(p.href)location.assign('./'+p.href);else if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);location.assign(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''))}},reduced?10:290)})})}
 root.querySelector('#garden-prev').onclick=()=>select(selected-1);root.querySelector('#garden-next').onclick=()=>select(selected+1);enter.onclick=()=>launch(selected);root.querySelector('#garden-route').onclick=openRoute;root.querySelector('#garden-practice').onclick=openPractice;root.querySelector('#garden-achievements').onclick=()=>select(PORTAL_STOPS.length-1,openWall,true);
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId)});
 cv.addEventListener('pointercancel',()=>{drag=null});cv.addEventListener('pointerup',e=>{if(!drag||leaving||!popup.hidden){drag=null;return}let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.1){let j=clamp(currentRegion+(dx<0?1:-1),0,ISLANDS.length-1);select(ISLANDS[j].stops[0].index,null,true);return}let rect=cv.getBoundingClientRect(),p={x:cam.x+(e.clientX-rect.left-w*.5)/s,y:cam.y+(e.clientY-rect.top-h*.53)/s},r=islandAt(p.x,p.y);if(r){selected=nearestStop(r.id,p.x,p.y).index;update();moveTo(p,r.id)}});
 function keyHandler(e){if(e.key==='Escape'){closePopup();return}if(!popup.hidden||document.querySelector('dialog[open]')||leaving)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1))}}
 document.addEventListener('keydown',keyHandler);function visibility(){if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(active&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}}document.addEventListener('visibilitychange',visibility);
 update();raf=requestAnimationFrame(frame);
 return {cancel(){active=false;delete document.body.dataset.phonicsGarden;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect();document.removeEventListener('keydown',keyHandler);document.removeEventListener('visibilitychange',visibility);persist()}}
}
