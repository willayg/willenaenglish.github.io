import {STOPS,ALL_STOPS,GARDEN_GROUPS,chapterFor,firstUncleared} from './garden-data.js?v=sky1';
import {paintGarden,GAP,END,pathY,portalPosition} from './garden-art.js?v=sky1';
import {achievementsFor} from './observatory-achievements.js?v=sky1';
import {getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=magic-words1';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const gardenIcons={
 left:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
 right:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>',
 map:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3h8v10l-4 4-4-4zM8 5H4v4q0 4 4 4M16 5h4v4q0 4-4 4M12 17v4M8 21h8"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 5C8 3 5 3 2 4v14c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-6-1-10 1zM12 5v15"/></svg>',
 close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12m0-12L6 18"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l14 8-14 8z"/></svg>'
};
const icons=gardenIcons;
const directions=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'];
const safeRead=k=>{try{return localStorage.getItem(k)}catch{return null}};
export function mountGarden(screen,{profile,route,next,passed,play,soundMap,levels,designer}){
 document.body.dataset.phonicsGarden='1';
 const stats=achievementsFor(profile),done=new Set(stats.worldIds);
 const recommendation=done.size===STOPS.length?STOPS.length:firstUncleared(stats);
 const key='willena:phonics-garden-position:v1:'+profile.id;
 const saved=safeRead(key);let selected=saved!==null&&/^\d+$/.test(saved)?clamp(Number(saved),0,ALL_STOPS.length-1):recommendation;
 screen.innerHTML='<section class="garden-journey" aria-label="Bunny Fox’s Garden"><canvas aria-label="Explore the winding garden trail"></canvas><div class="garden-haze"></div><div class="garden-heading"><span>THE GARDEN OF SOUNDS</span><strong></strong><small></small></div><div class="garden-portals"></div><div class="garden-step"><button type="button" id="garden-prev" aria-label="Previous world">'+icons.left+'</button><button type="button" id="garden-enter"></button><button type="button" id="garden-next" aria-label="Next world">'+icons.right+'</button></div><nav class="garden-nav"><button id="garden-route" aria-label="Journey map">'+icons.map+'<span>Journey</span></button><button id="garden-practice" aria-label="Practice library">'+icons.book+'<span>Practice</span></button><button id="garden-achievements" aria-label="Achievements">'+icons.trophy+'<span>Achievements</span></button></nav><div class="garden-pop" hidden role="dialog" aria-modal="true" aria-label="Garden menu"></div><div class="garden-fade"></div></section>';
 const root=screen.querySelector('.garden-journey'),cv=root.querySelector('canvas'),g=cv.getContext('2d'),labels=root.querySelector('.garden-portals'),head=root.querySelector('.garden-heading'),enter=root.querySelector('#garden-enter'),popup=root.querySelector('.garden-pop'),fade=root.querySelector('.garden-fade');
 if(!g){root.innerHTML='<a href="?observatory=1">Open observatory</a>';return {cancel(){delete document.body.dataset.phonicsGarden}}}
 const atlas=new Image();atlas.src='./bunny-fox-iso-atlas.webp';const fallback=new Image();fallback.src='./bunny-fox.png';
 let logicalW=1,logicalH=1,s=1,pixel=1,cam=selected*GAP,actor=selected*GAP-65,dir='e',walkFrame=0,goal=actor,active=true,raf=0,timer=0,leaving=false,onArrival=null,last=performance.now(),drag=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fit(){const w=cv.clientWidth||1,h=cv.clientHeight||1;pixel=Math.min(devicePixelRatio||1,2);s=clamp(Math.min(w/345,h/490),.48,1.42);logicalW=w/s;logicalH=h/s;cv.width=Math.ceil(w*pixel);cv.height=Math.ceil(h*pixel)}
 const ro=new ResizeObserver(fit);ro.observe(cv);fit();
 const ui=ALL_STOPS.map(p=>{let b=document.createElement('button');b.type='button';b.className='garden-gate';b.setAttribute('aria-label','Enter '+p.title);b.dataset.world=p.id;b.style.setProperty('--gate',p.color);b.innerHTML='<b>'+(p.id==='wall'?icons.trophy:p.index+1)+'</b><span>'+p.title+'</span>';if(done.has(p.id))b.classList.add('cleared');b.onclick=()=>launch(p.index);labels.append(b);return b});
 function persist(){try{localStorage.setItem(key,String(selected))}catch{}}
 function update(){const p=ALL_STOPS[selected],chapter=chapterFor(selected);head.querySelector('strong').textContent=chapter.name;head.querySelector('small').textContent=chapter.ko;root.style.setProperty('--accent',p.color);enter.innerHTML='<span><small>'+(p.id==='wall'?'Your progress':(p.index+1)+' / '+STOPS.length+(done.has(p.id)?' · Cleared':selected===recommendation?' · Next adventure':''))+'</small><b>'+p.title+'</b></span>'+icons.play;enter.setAttribute('aria-label',p.id==='wall'?'Open achievements':'Play '+p.title);root.querySelector('#garden-prev').disabled=selected===0;root.querySelector('#garden-next').disabled=selected===ALL_STOPS.length-1;for(let j=0;j<ui.length;j++)ui[j].classList.toggle('current',j===selected);persist()}
 function select(i,callback=null,fast=false){if(leaving||!active)return;selected=clamp(i,0,ALL_STOPS.length-1);goal=selected*GAP-65;onArrival=callback;closePopup();update();if(fast||reduced||Math.abs(actor-goal)>GAP*2.5){actor=goal;cam=selected*GAP;walkFrame=0;if(onArrival){let cb=onArrival;onArrival=null;cb()}}}
 function frame(time){if(!active)return;const dt=clamp((time-last)/1000,0,.05);last=time;
 const distance=goal-actor;if(Math.abs(distance)>.5){dir=distance>0?'e':'w';actor+=Math.sign(distance)*Math.min(Math.abs(distance),dt*400);walkFrame=(walkFrame+dt*16)%24}else{actor=goal;walkFrame=0;if(onArrival){const cb=onArrival;onArrival=null;cb()}}
 cam+=(selected*GAP-cam)*Math.min(1,dt*8);g.setTransform(pixel*s,0,0,pixel*s,0,0);
 paintGarden(g,logicalW,logicalH,cam,reduced?0:time,selected,done);
 const ax=logicalW/2+actor-cam,ay=pathY(actor,logicalH)+3,aw=43;g.fillStyle='#375b4d55';g.beginPath();g.ellipse(ax,ay+1,10,3,0,0,Math.PI*2);g.fill();
 if(atlas.complete&&atlas.naturalWidth>=6144){const sw=256,sh=349,ah=aw*sh/sw;g.drawImage(atlas,Math.floor(walkFrame)*sw,directions.indexOf(dir)*sh,sw,sh,ax-aw/2,ay-ah,aw,ah)}else if(fallback.complete&&fallback.naturalWidth){let ah=aw*fallback.naturalHeight/fallback.naturalWidth;g.drawImage(fallback,ax-aw/2,ay-ah,aw,ah)}
 for(let i=0;i<ui.length;i++){let p=portalPosition(i,logicalH),x=(logicalW/2+p.x-cam)*s,y=(p.y-127)*s,b=ui[i];let visible=x>68&&x<cv.clientWidth-68&&popup.hidden&&!leaving;b.hidden=!visible;if(visible){b.style.left=x+'px';b.style.top=y+'px'}}
 raf=requestAnimationFrame(frame)}
 function openPopup(title,body){popup.innerHTML='<header><h2>'+title+'</h2><button class="garden-close" aria-label="Close">'+icons.close+'</button></header>'+body;popup.hidden=false;popup.querySelector('.garden-close').onclick=closePopup}
 function closePopup(){popup.hidden=true}
 function openRoute(){let body='<div class="garden-route-list">'+GARDEN_GROUPS.map((ch,i)=>'<div class="garden-route-row"><strong>'+ch.name+'<small>'+ch.ko+'</small></strong><div>'+STOPS.filter(p=>p.region===i).map(p=>'<button data-index="'+p.index+'" aria-label="'+(p.index+1)+'. '+p.title+'" class="'+(done.has(p.id)?'done ':'')+(p.index===selected?'here':'')+'" style="--gate:'+p.color+'">'+(p.index+1)+'</button>').join('')+'</div></div>').join('')+'</div><button id="garden-continue" class="garden-wide">Go to next adventure</button><a class="garden-alternate" href="?islands=1">Stone Circle Garden</a><a class="garden-alternate" href="?observatory=1">Visit the observatory</a>';openPopup('The journey',body);popup.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>select(Number(b.dataset.index),null,true));popup.querySelector('#garden-continue').onclick=()=>select(recommendation,null,true)}
 function openPractice(){openPopup('Practice garden','<div class="garden-practice-grid"><button data-mode="next">Next lesson</button><button data-mode="letters">Letters</button><button data-mode="words">Words</button><button data-mode="sounds">Sound map</button><button data-mode="designer">Me Designer</button></div>');popup.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{let a=b.dataset.mode;closePopup();if(a==='next')play(next||route[0],{guided:true,lap:!route.some(u=>!passed(u))});if(a==='letters')levels('garden');if(a==='words')levels('reef');if(a==='sounds')soundMap();if(a==='designer')designer()})}
 function openWall(){const counts=[['Letters practiced',stats.letters.length+' / 26'],['Words practiced',stats.words.length],['Sound lessons',stats.soundLessons],['Lessons mastered',stats.mastery.length],['Worlds cleared',done.size+' / '+STOPS.length],['Stages cleared',stats.stages.length]];openPopup('Achievements Garden','<div class="garden-achievement-grid">'+counts.map(([k,v])=>'<article><strong>'+v+'</strong><span>'+k+'</span></article>').join('')+'</div><p>Each word counts once. Progress belongs to this child.</p>')}
 function launch(i){if(leaving||!active)return;const p=ALL_STOPS[i];select(i,()=>{if(p.id==='wall'){openWall();return}goal=i*GAP;onArrival=()=>{leaving=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;try{sessionStorage.setItem('willena:phonics-home','garden')}catch{}if(p.href)location.assign('./'+p.href);else if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);location.assign(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''))}},reduced?10:290)}})}
 root.querySelector('#garden-prev').onclick=()=>select(selected-1);root.querySelector('#garden-next').onclick=()=>select(selected+1);enter.onclick=()=>launch(selected);root.querySelector('#garden-route').onclick=openRoute;root.querySelector('#garden-practice').onclick=openPractice;root.querySelector('#garden-achievements').onclick=()=>select(ALL_STOPS.length-1,openWall,true);
 cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId)});
 cv.addEventListener('pointercancel',()=>{drag=null});cv.addEventListener('pointerup',e=>{if(!drag||leaving||!popup.hidden){drag=null;return}let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag=null;if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.1){select(selected+(dx<0?1:-1));return}
 const box=cv.getBoundingClientRect(),x=(e.clientX-box.left)/s+cam-logicalW/2,y=(e.clientY-box.top)/s,i=Math.round(x/GAP),p=ALL_STOPS[i];if(p&&Math.abs(i*GAP-x)<68&&y>pathY(i*GAP,logicalH)-161&&y<pathY(i*GAP,logicalH)+10)launch(i);
 else if(Math.abs(x-selected*GAP)>100)select(clamp(i,0,ALL_STOPS.length-1))});
 function keyHandler(e){if(e.key==='Escape'){closePopup();return}if(!popup.hidden||document.querySelector('dialog[open]')||leaving)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(selected+(e.key==='ArrowRight'?1:-1))}}
 document.addEventListener('keydown',keyHandler);
 function visibility(){if(document.hidden){cancelAnimationFrame(raf);raf=0}else if(active&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}}document.addEventListener('visibilitychange',visibility);
 update();raf=requestAnimationFrame(frame);
 return {cancel(){active=false;delete document.body.dataset.phonicsGarden;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect();document.removeEventListener('keydown',keyHandler);document.removeEventListener('visibilitychange',visibility);persist()}};
}
