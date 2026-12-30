import {HALLS,HALL_BY_ID,PORTALS,CONNECTIONS,hallAt,nearby,walkRoute,walkable} from './observatory-data.js?v=sky1';
import {paintObservatory} from './observatory-art.js?v=sky1';
import {achievementsFor} from './observatory-achievements.js?v=sky1';
import {getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=magic-words1';
import {icon} from './icons.js?v=3';
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const DIRECTION=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'],ANGLES={e:0,se:30,sse:60,s:90,ssw:120,sw:150,w:180,nw:210,nnw:240,n:270,nne:300,ne:330};
const dirFor=(x,y)=>{const a=(Math.atan2(y,x)*180/Math.PI+360)%360;return DIRECTION.reduce((best,d)=>Math.abs(((a-ANGLES[d]+540)%360)-180)<Math.abs(((a-ANGLES[best]+540)%360)-180)?d:best,'e')};
const glyphs={
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15"/></svg>',
 portal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4.5 21V11a7.5 7.5 0 1 1 15 0v10M2 21h20M8 21v-9a4 4 0 1 1 8 0v9"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8v10l-4 3-4-3zM8 5H4v4a4 4 0 0 0 4 4M16 5h4v4a4 4 0 0 1-4 4M12 16v5M8 21h8"/></svg>',
 lesson:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 5C8 3 5 3 2 4v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 1zM12 5v15"/></svg>',
 cross:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>'
};
function safeRead(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
export function mountObservatory(screen,{profile,route,next,passed,play,soundMap,levels,designer}){
 document.body.dataset.observatory='1';const stats=achievementsFor(profile);
 screen.innerHTML='<section class="observatory" aria-label="Starlight Observatory"><canvas id="observatory-map" aria-label="Walk around the observatory"></canvas><div class="hub-labels"></div><div class="hub-welcome"><strong>Starlight Observatory</strong><small>별빛 천문대</small></div><div class="hub-controls"><button type="button" id="hub-map" aria-label="Quick travel map">'+glyphs.map+'<span>Map</span></button><div class="hub-current" aria-live="polite"></div><button type="button" id="hub-portals" aria-label="Portals in this hall">'+glyphs.portal+'<span>Portals</span></button><button type="button" id="hub-trophy" aria-label="Achievements">'+glyphs.trophy+'</button></div><div class="hub-pop" hidden role="dialog" aria-modal="true" aria-labelledby="hub-pop-title"></div><div class="hub-fade"></div></section>';
 const root=screen.querySelector('.observatory'),cv=root.querySelector('canvas'),g=cv.getContext('2d'),labels=root.querySelector('.hub-labels'),current=root.querySelector('.hub-current'),popup=root.querySelector('.hub-pop'),fade=root.querySelector('.hub-fade'),portalBtn=root.querySelector('#hub-portals');
 if(!g){root.innerHTML='<button id="fallback" class="primary">Sound Map</button>';root.querySelector('#fallback').onclick=()=>soundMap();return {cancel(){delete document.body.dataset.observatory}}}
 const saveKey='willena:phonics-observatory-position:v1:'+profile.id,saved=safeRead(saveKey);
 const initial=saved&&Number.isFinite(saved.x)&&Number.isFinite(saved.y)?nearby(saved.x,saved.y):null;
 const actor={x:initial?.x??0,y:initial?.y??2,dir:'se',frame:0};
 const sprite=new Image();sprite.src='./bunny-fox-iso-atlas.webp';
 const fallback=new Image();fallback.src='./bunny-fox.png';
 let w=1,h=1,d=1,s=1,tw=36,th=19,cam={x:0,y:0},last=performance.now(),raf=0,routeQueue=[],arrival=null,walkTarget=null,transition=false,timer=0,active=true,roomId=hallAt(actor.x,actor.y)?.id||'court';
 let savedLabel=null;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const project=(x,y)=>({x:(x-y)*tw,y:(x+y)*th});
 const toScreen=(x,y)=>{let p=project(x,y);return {x:w/2+p.x-cam.x,y:h*.53+p.y-cam.y}};
 const toWorld=(x,y)=>{const a=(x-w/2+cam.x)/tw,b=(y-h*.53+cam.y)/th;return {x:(a+b)/2,y:(b-a)/2}};
 function resize(){w=cv.clientWidth||1;h=cv.clientHeight||1;d=Math.min(devicePixelRatio||1,2);cv.width=Math.ceil(w*d);cv.height=Math.ceil(h*d);s=clamp(Math.min(w,h)/475,.58,1.08);tw=39*s;th=21*s;let q=project(actor.x,actor.y);cam.x=q.x;cam.y=q.y}
 const ro=new ResizeObserver(resize);ro.observe(cv);resize();
 function persist(){try{localStorage.setItem(saveKey,JSON.stringify({x:actor.x,y:actor.y,room:roomId}))}catch{}}
 const path=(points,c,stroke=null,ww=1)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=ww;g.stroke()}};
 const oval=(x,y,rx,ry,c)=>{g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);g.fillStyle=c;g.fill()};
 const line=(pts,c,width=1)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';g.stroke()};
 const diamond=(x,y,rx,ry,color,stroke=null)=>path([[x,y-ry],[x+rx,y],[x,y+ry],[x-rx,y]],color,stroke);
 function glow(x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,Math.max(1,r));a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2)}
 function drawActor(a){const q=toScreen(a.x,a.y);oval(q.x,q.y+1,10*s,4*s,'#263e495f');if(sprite.complete&&sprite.naturalWidth>=6144){
  const sw=256,sh=349,dw=44*s,dh=sh*dw/sw;
  g.drawImage(sprite,(Math.floor(a.frame)%24)*sw,DIRECTION.indexOf(a.dir)*sh,sw,sh,q.x-dw/2,q.y-dh+3*s,dw,dh)
 }else if(fallback.complete&&fallback.naturalWidth){const dw=40*s,dh=dw*fallback.naturalHeight/fallback.naturalWidth;g.drawImage(fallback,q.x-dw/2,q.y-dh,dw,dh)}}
 function api(){return {g,w,h,scale:s,tw,th,camX:cam.x,camY:cam.y,screen:toScreen,path,oval,line,diamond,glow,drawActor}}
 const portalEls=new Map(),doorEls=[];
 for(const p of PORTALS){const b=document.createElement('button');b.type='button';b.className='hub-portal-label';b.dataset.portal=p.id;b.style.setProperty('--portal',p.color);b.textContent=p.title;b.setAttribute('aria-label','Enter '+p.title);if(stats.worldIds.includes(p.id))b.classList.add('cleared');b.onclick=()=>goPortal(p);labels.append(b);portalEls.set(p.id,b)}
 for(const c of CONNECTIONS)for(const reverse of [false,true]){
  const from=HALL_BY_ID[reverse?c.to:c.from],to=HALL_BY_ID[reverse?c.from:c.to],dx=Math.sign(to.x-from.x),dy=Math.sign(to.y-from.y),x=from.x+dx*5,y=from.y+dy*5;
  const b=document.createElement('button');b.type='button';b.className='hub-door-label';b.dataset.door=to.id;b.style.setProperty('--portal',to.tile);b.textContent=to.name;b.setAttribute('aria-label','Walk to '+to.name);b.onclick=()=>walkTo({x:to.x,y:to.y+1});labels.append(b);doorEls.push({from:from.id,to:to.id,x,y,b})
 }
 function labelPosition(el,q,z,allowed){const y=q.y-z*s;const yes=allowed&&q.x>20&&q.x<w-20&&y>12&&y<h-92;el.hidden=!yes;if(yes){el.style.left=q.x+'px';el.style.top=y+'px'}}
 function updateLabels(){
  const here=hallAt(actor.x,actor.y);if(here&&roomId!==here.id){roomId=here.id;updateRoom();persist()}
  for(const p of PORTALS)labelPosition(portalEls.get(p.id),toScreen(p.x,p.y),p.action==='achievements'?115:95,p.room===roomId&&popup.hidden&&!transition);
  for(const door of doorEls)labelPosition(door.b,toScreen(door.x,door.y),door.from===roomId?12:0,door.from===roomId&&popup.hidden&&!transition);
 }
 function updateRoom(){const h=HALL_BY_ID[roomId];if(!h)return;current.innerHTML='<strong>'+h.name+'</strong><small lang="ko">'+h.ko+'</small>';portalBtn.hidden=!h.portals.length;root.dataset.room=roomId;root.style.setProperty('--hub-accent',h.tile);root.querySelector('.hub-welcome').hidden=roomId!=='court'}
 updateRoom();
 function walkTo(point,cb=null){if(transition||!active)return;const path=walkRoute(actor,point);if(!path.length){if(Math.hypot(actor.x-point.x,actor.y-point.y)<.75)cb?.();return}routeQueue=path;walkTarget=point;arrival=cb;closePopup()}
 function frame(t){if(!active)return;const dt=Math.min(.05,(t-last)/1000);last=t;
  if(routeQueue.length){
   const q=routeQueue[0],dx=q.x-actor.x,dy=q.y-actor.y,dist=Math.hypot(dx,dy),vel=(reduced?10:6.7)*dt;
   if(dist<=Math.max(.025,vel)){actor.x=q.x;actor.y=q.y;routeQueue.shift();if(!routeQueue.length){actor.frame=0;walkTarget=null;persist();const cb=arrival;arrival=null;cb?.()}}
   else{actor.x+=dx*vel/dist;actor.y+=dy*vel/dist;const p=project(dx,dy);actor.dir=dirFor(p.x,p.y);actor.frame=(actor.frame+dt*13)%24}
  }
  const q=project(actor.x,actor.y);cam.x+=(q.x-cam.x)*Math.min(1,dt*7.5);cam.y+=(q.y-cam.y)*Math.min(1,dt*7.5);
  g.setTransform(d,0,0,d,0,0);paintObservatory(api(),t,actor,stats);
  if(walkTarget&&routeQueue.length){let m=toScreen(walkTarget.x,walkTarget.y);g.globalAlpha=.65;g.strokeStyle='#fff1b5';g.lineWidth=1.5*s;g.beginPath();g.ellipse(m.x,m.y,8*s,4*s,0,0,TAU);g.stroke();g.globalAlpha=1}
  updateLabels();raf=requestAnimationFrame(frame)
 }
 function closePopup(){popup.hidden=true;popup.replaceChildren()}
 function openPopup(title,body){routeQueue=[];walkTarget=null;arrival=null;popup.hidden=false;popup.innerHTML='<section class="hub-dialog"><header><h2 id="hub-pop-title"></h2><button class="hub-close" aria-label="Close">'+glyphs.cross+'</button></header>'+body+'</section>';popup.querySelector('h2').textContent=title;popup.querySelector('.hub-close').onclick=closePopup}
 function fastTravel(id){
  const h=HALL_BY_ID[id];if(!h||transition)return;closePopup();transition=true;fade.classList.add('dark');
  timer=setTimeout(()=>{if(!active)return;const q=nearby(h.x,h.y+1)||{x:h.x,y:h.y+1};actor.x=q.x;actor.y=q.y;actor.dir='se';actor.frame=0;routeQueue=[];walkTarget=null;
   roomId=h.id;const projected=project(actor.x,actor.y);cam.x=projected.x;cam.y=projected.y;updateRoom();persist();fade.classList.remove('dark');transition=false
  },reduced?60:280)
 }
 function openMap(){
  const rooms=HALLS.slice().sort((a,b)=>a.row-b.row||a.col-b.col);
  const body='<div class="hub-map-grid">'+rooms.map(h=>'<button data-room="'+h.id+'" style="--tile:'+h.tile+'" '+(h.id===roomId?'aria-current="location"':'')+'><b>'+h.name+'</b><small lang="ko">'+h.ko+'</small><span>'+h.portals.filter(p=>stats.worldIds.includes(p.id)).length+(h.portals.some(p=>p.href||p.action?.startsWith("crystal-"))?' / '+h.portals.filter(p=>p.href||p.action?.startsWith("crystal-")).length:'')+'</span></button>').join('')+'</div><p class="hub-tip">Tap a chamber to travel there.</p>';
  openPopup('Observatory Map',body);popup.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>fastTravel(b.dataset.room));
 }
 function openPortals(){
  const h=HALL_BY_ID[roomId],pp=PORTALS.filter(p=>p.room===h.id);const body='<div class="hub-portal-grid">'+pp.map(p=>'<button data-go="'+p.id+'" style="--tile:'+p.color+'"><div class="hub-door-symbol">'+glyphs.portal+'<strong>'+p.glyph+'</strong></div><b>'+p.title+'</b>'+(stats.worldIds.includes(p.id)?'<small>Complete</small>':'')+'</button>').join('')+'</div>';
  openPopup(h.name,body);popup.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const p=PORTALS.find(q=>q.id===b.dataset.go);if(p){closePopup();goPortal(p)}})
 }
 function openAchievements(){
  const data=[['Letters practiced',stats.letters.length+' / 26','Aa'],['Words practiced',stats.words.length,'abc'],['Sound lessons',stats.soundLessons,'sh'],['Lessons mastered',stats.mastery.length,'✓'],['Worlds cleared',stats.worldIds.length+' / '+stats.totalWorlds,'◇'],['Stages cleared',stats.stages.length,'✦']];
  const body='<div class="hub-achievement-grid">'+data.map(([name,num,g])=>'<article><small>'+name+'</small><strong>'+num+'</strong><span aria-hidden="true">'+g+'</span></article>').join('')+'</div><p class="hub-tip">Recorded on this child’s device. Practiced words count once.</p>';
  openPopup('Achievements Wall',body)
 }
 function beginLaunch(p){
  if(transition||!active)return;
  if(p.action==='achievements'){openAchievements();return}
  persist();transition=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;
   if(p.href){location.assign('./'+p.href);return}
   if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);location.assign(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''));return}
   transition=false;fade.classList.remove('dark');
   if(p.action==='next')play(next||route[0],{guided:true,lap:!route.some(u=>!passed(u))});
   else if(p.action==='letters')levels('garden');
   else if(p.action==='words')levels('reef');
   else if(p.action==='sounds')soundMap();
   else if(p.action==='designer')designer();
  },reduced?40:300)
 }
 function goPortal(p){if(!p||transition)return;if(p.action==='achievements'&&Math.hypot(actor.x-p.approach.x,actor.y-p.approach.y)<.9){beginLaunch(p);return}walkTo(p.approach,()=>beginLaunch(p))}
 function portalHit(px,py){const hall=roomId;return PORTALS.filter(p=>p.room===hall).map(p=>{const q=toScreen(p.x,p.y);const dy=py-(q.y-44*s),dx=px-q.x;return {p,dist:Math.hypot(dx/(35*s),dy/(49*s))}}).filter(x=>x.dist<1.12).sort((a,b)=>a.dist-b.dist)[0]?.p}
 cv.addEventListener('pointerdown',ev=>{if(transition||!popup.hidden)return;ev.preventDefault();const box=cv.getBoundingClientRect(),x=ev.clientX-box.left,y=ev.clientY-box.top,p=portalHit(x,y);if(p){goPortal(p);return}const q=toWorld(x,y);if(nearby(q.x,q.y))walkTo(q)});
 root.querySelector('#hub-map').onclick=openMap;portalBtn.onclick=openPortals;root.querySelector('#hub-trophy').onclick=()=>{if(roomId==='achieve')openAchievements();else fastTravel('achieve')};
 function key(ev){if(ev.key==='Escape'&&!popup.hidden){closePopup();return}if(!popup.hidden||transition||document.querySelector('dialog[open]'))return;
 const moves={ArrowUp:[-1,-1],ArrowDown:[1,1],ArrowLeft:[-1,1],ArrowRight:[1,-1]};const move=moves[ev.key];if(!move)return;ev.preventDefault();const from=routeQueue.at(-1)||nearby(actor.x,actor.y);if(!from)return;const dest={x:from.x+move[0],y:from.y+move[1]};if(walkable(dest.x,dest.y))walkTo(dest)}
 document.addEventListener('keydown',key);
 function hide(){if(document.hidden){persist();cancelAnimationFrame(raf);raf=0}else if(active&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
 document.addEventListener('visibilitychange',hide);
 raf=requestAnimationFrame(frame);
 return {cancel(){delete document.body.dataset.observatory;active=false;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect();document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',hide);persist()}};
}
