import {STOPS,ALL_STOPS,GARDEN_GROUPS,chapterFor,firstUncleared} from './garden-data.js?v=1';
import {gardenIcons as icons} from './garden.js?v=3';
import {achievementsFor} from './observatory-achievements.js?v=1';
import {getJourney,stageHref,allRealmsDone} from './long-a-data.js?v=magic-words1';
import {miniatureRealm} from './startrail-art.js?v=1';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dirs=['n','nne','ne','e','se','sse','s','ssw','sw','w','nw','nnw'];
const angles=[270,300,330,0,30,60,90,120,150,180,210,240];
function direction(dx,dy){let a=(Math.atan2(dy,dx)*180/Math.PI+360)%360;return angles.reduce((best,b,i)=>Math.abs((a-b+540)%360-180)<Math.abs((a-angles[best]+540)%360-180)?i:best,3)}
export function trailGeometry(w,h,n){
 const portrait=w<h*1.03,step=portrait?clamp(h*.29,136,225):clamp(w*.24,170,275),orb=portrait?clamp(w*.38,108,172):clamp(h*.44,106,186);
 const cross=portrait?w:h,main=portrait?h:w,edge=clamp(main*.26,orb*.78,main*.45);
 const pattern=[.28,.69,.42,.77,.32,.62,.25,.55];
 const pts=Array.from({length:n},(_,i)=>{const c=clamp(cross*pattern[i%pattern.length],orb*.54+9,cross-orb*.54-9);return portrait?{x:c,y:edge+i*step}:{x:edge+i*step,y:clamp(cross*(.49+.17*Math.sin(i*1.68+.5)),orb*.52+14,cross-orb*.52-24)}});
 const extent=Math.max(main,edge*2+step*(n-1));
 return {portrait,pts,step,orb,extent,main};
}
// The same cubic path drives the visible trail and Bunny Fox's run.
export function trailPoint(geo,t){
 const a=geo.pts[Math.floor(clamp(t,0,geo.pts.length-1))],b=geo.pts[Math.min(geo.pts.length-1,Math.floor(t)+1)],q=clamp(t-Math.floor(t),0,1),s=q*q*(3-2*q);
 return geo.portrait?{x:a.x+(b.x-a.x)*s,y:a.y+(b.y-a.y)*q}:{x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*s}
}
function pathD(geo,a,b){
 let d='M'+geo.pts[a].x+' '+geo.pts[a].y;
 for(let i=a+1;i<=b;i++){const p=geo.pts[i-1],q=geo.pts[i];if(geo.portrait)d+=' C'+p.x+' '+(p.y+(q.y-p.y)/3)+' '+q.x+' '+(p.y+2*(q.y-p.y)/3)+' '+q.x+' '+q.y;else d+=' C'+(p.x+(q.x-p.x)/3)+' '+p.y+' '+(p.x+2*(q.x-p.x)/3)+' '+q.y+' '+q.x+' '+q.y}
 return d
}
export function mountStarTrail(screen,{profile,route,next,passed,play,soundMap,levels,designer}){
 document.body.dataset.phonicsTrail='1';
 const stats=achievementsFor(profile),done=new Set(stats.worldIds),recommended=done.size===STOPS.length?STOPS.length:firstUncleared(stats);
 const saveKey='willena:phonics-startrail:v1:'+profile.id;
 let saved=null;try{saved=localStorage.getItem(saveKey)}catch{}
 let selected=saved!==null&&/^\d+$/.test(saved)?clamp(Number(saved),0,ALL_STOPS.length-1):recommended;
 screen.innerHTML='<section class="garden-journey startrail" aria-label="Journey of Sounds"><div class="startrail-horizon"></div><div class="startrail-top"><div><span>THE SOUND TRAIL</span><strong></strong><small></small></div><span class="startrail-progress"></span></div><div class="startrail-viewport"><div class="startrail-track"><svg class="startrail-path" aria-hidden="true"></svg><div class="startrail-stops"></div><div class="startrail-fox" aria-hidden="true"><div></div></div></div></div><div class="garden-step"><button type="button" id="garden-prev" aria-label="Previous world">'+icons.left+'</button><button type="button" id="garden-enter"></button><button type="button" id="garden-next" aria-label="Next world">'+icons.right+'</button></div><nav class="garden-nav"><button id="garden-route" aria-label="Journey map">'+icons.map+'<span>Journey</span></button><button id="garden-practice" aria-label="Practice library">'+icons.book+'<span>Practice</span></button><button id="garden-achievements" aria-label="Achievements">'+icons.trophy+'<span>Achievements</span></button></nav><div class="garden-pop" hidden role="dialog" aria-modal="true" aria-label="Journey menu"></div><div class="garden-fade"></div></section>';
 const root=screen.querySelector('.startrail'),view=root.querySelector('.startrail-viewport'),track=root.querySelector('.startrail-track'),stops=root.querySelector('.startrail-stops'),svg=root.querySelector('.startrail-path'),fox=root.querySelector('.startrail-fox'),sprite=fox.firstElementChild,top=root.querySelector('.startrail-top'),enter=root.querySelector('#garden-enter'),pop=root.querySelector('.garden-pop'),fade=root.querySelector('.garden-fade');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=selected,target=selected,geo=null,camera=0,frame=0,dir=3,active=true,leaving=false,raf=0,timer=0,arrival=null,drag=null,last=performance.now();
 const atlas=new Image();atlas.onload=()=>sprite.classList.add('atlas');atlas.src='./bunny-fox-iso-atlas.webp';
 const nodes=ALL_STOPS.map(p=>{const b=document.createElement('button');b.type='button';b.className='startrail-node';b.dataset.world=p.id;b.style.setProperty('--glow',p.color);b.setAttribute('aria-label','Visit '+p.title);b.innerHTML='<span class="startrail-world">'+miniatureRealm(p)+'</span><span class="startrail-number">'+(p.id==='wall'?icons.trophy:p.index+1)+'</span><span class="startrail-label">'+p.title+'</span>'+(done.has(p.id)?'<span class="startrail-done" aria-label="Cleared">✓</span>':'');b.classList.toggle('cleared',done.has(p.id));b.onclick=()=>{if(drag?.moved)return;select(p.index)};stops.append(b);return b});
 function persist(){try{localStorage.setItem(saveKey,String(selected))}catch{}}
 function cameraAt(p){const pt=trailPoint(geo,p);return clamp((geo.portrait?pt.y:pt.x)-geo.main*.5,0,Math.max(0,geo.extent-geo.main))}
 function fit(){
  const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;geo=trailGeometry(w,h,ALL_STOPS.length);const tw=geo.portrait?w:geo.extent,th=geo.portrait?geo.extent:h;
  track.style.width=tw+'px';track.style.height=th+'px';svg.setAttribute('viewBox','0 0 '+tw+' '+th);
  let stars='';for(let i=0;i<Math.min(450,Math.ceil(tw*th/4100));i++){let x=(i*137.51+17)%tw,y=(i*i*19.73+i*57.7+13)%th;stars+='<circle cx="'+x+'" cy="'+y+'" r="'+(i%17===0?1.6:.5+i%3*.2)+'" fill="'+(i%7===0?'#ffe1b0':'#b3ddef')+'" opacity="'+(.14+i%5*.1)+'"/>'}
  svg.innerHTML=stars+'<path class="trail-shadow" d="'+pathD(geo,0,nodes.length-1)+'"/><path class="trail-dots" d="'+pathD(geo,0,nodes.length-1)+'"/>'+STOPS.map((p,i)=>done.has(p.id)&&i<nodes.length-1?'<path class="trail-done" d="'+pathD(geo,i,i+1)+'"/>':'').join('');
  nodes.forEach((b,i)=>{const p=geo.pts[i];b.style.left=p.x+'px';b.style.top=p.y+'px';b.style.setProperty('--orb',geo.orb+'px')});
  camera=cameraAt(pos);render();
 }
 function update(){
  const p=ALL_STOPS[selected],chapter=chapterFor(selected);top.querySelector('strong').textContent=p.id==='wall'?'Achievements':chapter.name;top.querySelector('small').textContent=p.id==='wall'?'나의 성취':chapter.ko;
  top.querySelector('.startrail-progress').innerHTML=icons.trophy+'<b>'+done.size+' / '+STOPS.length+'</b>';
  enter.innerHTML='<span><small>'+(p.id==='wall'?'Your progress':(p.index+1)+' / '+STOPS.length+(done.has(p.id)?' · Cleared':selected===recommended?' · Next adventure':''))+'</small><b>'+p.title+'</b></span>'+icons.play;
  enter.setAttribute('aria-label',p.id==='wall'?'Open achievements':'Play '+p.title);
  root.style.setProperty('--accent',p.color);root.querySelector('#garden-prev').disabled=selected===0;root.querySelector('#garden-next').disabled=selected===nodes.length-1;
  nodes.forEach((n,i)=>{n.classList.toggle('current',i===selected);n.setAttribute('aria-current',i===selected?'step':'false')});persist()
 }
 function render(){
  if(!geo)return;track.style.transform=geo.portrait?'translate3d(0,'+(-camera)+'px,0)':'translate3d('+(-camera)+'px,0,0)';
  let p=trailPoint(geo,pos);fox.style.left=p.x+'px';fox.style.top=p.y+'px';fox.style.setProperty('--fox-x',(-Math.floor(frame)*39)+'px');fox.style.setProperty('--fox-y',(-dir*53.17)+'px');fox.classList.toggle('running',Math.abs(pos-target)>.001);
 }
 function animate(t){
  if(!active)return;const dt=clamp((t-last)/1000,0,.06);last=t;
  if(geo){
   const delta=target-pos;
   if(Math.abs(delta)>.001){const old=trailPoint(geo,pos);pos+=Math.sign(delta)*Math.min(Math.abs(delta),dt*(Math.abs(delta)>3?3.8:1.5));const p=trailPoint(geo,pos);dir=direction(p.x-old.x,p.y-old.y);frame=(frame+dt*17)%24}
   else{pos=target;frame=0;if(arrival){const cb=arrival;arrival=null;cb()}}
   camera+=(cameraAt(pos)-camera)*Math.min(1,dt*9);render();
  }
  raf=requestAnimationFrame(animate)
 }
 function close(){pop.hidden=true}
 function select(i,callback=null,fast=false){if(leaving||!active)return;selected=clamp(i,0,nodes.length-1);target=selected;arrival=callback;close();update();if(fast||reduced){pos=target;frame=0;if(geo)camera=cameraAt(pos);render();if(arrival){const cb=arrival;arrival=null;cb()}}}
 function open(title,body){pop.innerHTML='<header><h2>'+title+'</h2><button class="garden-close" aria-label="Close">'+icons.close+'</button></header>'+body;pop.hidden=false;pop.querySelector('.garden-close').onclick=close}
 function openRoute(){open('Journey of Sounds','<div class="garden-route-list">'+GARDEN_GROUPS.map((ch,i)=>'<div class="garden-route-row"><strong>'+ch.name+'<small>'+ch.ko+'</small></strong><div>'+STOPS.filter(p=>p.region===i).map(p=>'<button data-index="'+p.index+'" aria-label="'+p.title+'" class="'+(done.has(p.id)?'done ':'')+(p.index===selected?'here':'')+'" style="--gate:'+p.color+'">'+(p.index+1)+'</button>').join('')+'</div></div>').join('')+'</div><button id="garden-continue" class="garden-wide">Next adventure</button><div class="startrail-alternates"><a href="?islands=1">Stone circles</a><a href="?garden=1">Trail garden</a><a href="?observatory=1">Observatory</a></div>');pop.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>select(Number(b.dataset.index),null,true));pop.querySelector('#garden-continue').onclick=()=>select(recommended,null,true)}
 function openPractice(){open('Practice','<div class="garden-practice-grid"><button data-mode="next">Next lesson</button><button data-mode="letters">Letters</button><button data-mode="words">Words</button><button data-mode="sounds">Sound map</button><button data-mode="designer">Me Designer</button></div>');pop.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{const a=b.dataset.mode;close();if(a==='next')play(next||route[0],{guided:true,lap:!route.some(u=>!passed(u))});else if(a==='letters')levels('garden');else if(a==='words')levels('reef');else if(a==='sounds')soundMap();else if(a==='designer')designer()})}
 function openWall(){const counts=[['Letters practiced',stats.letters.length+' / 26'],['Words practiced',stats.words.length],['Sound lessons',stats.soundLessons],['Lessons mastered',stats.mastery.length],['Worlds cleared',done.size+' / '+STOPS.length],['Stages cleared',stats.stages.length]];open('Achievements','<div class="garden-achievement-grid">'+counts.map(([k,v])=>'<article><strong>'+v+'</strong><span>'+k+'</span></article>').join('')+'</div>')}
 function launch(){const p=ALL_STOPS[selected];select(selected,()=>{if(p.id==='wall'){openWall();return}leaving=true;fade.classList.add('dark');timer=setTimeout(()=>{if(!active)return;try{sessionStorage.setItem('willena:phonics-home','startrail')}catch{}if(p.href)location.assign('./'+p.href);else if(p.action?.startsWith('crystal-')){const v=p.action.slice(-1);location.assign(stageHref(getJourney(v).stage,false,v)+(allRealmsDone()?'&garden=1':''))}},reduced?0:250)})}
 root.querySelector('#garden-prev').onclick=()=>select(selected-1);root.querySelector('#garden-next').onclick=()=>select(selected+1);enter.onclick=launch;root.querySelector('#garden-route').onclick=openRoute;root.querySelector('#garden-practice').onclick=openPractice;root.querySelector('#garden-achievements').onclick=()=>select(nodes.length-1,openWall,true);
 view.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,moved:false}});view.addEventListener('pointermove',e=>{if(!drag)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>25)drag.moved=true});view.addEventListener('pointercancel',()=>{drag=null});view.addEventListener('pointerup',e=>{if(!drag)return;const d=drag;if(d.moved&&geo){const delta=geo.portrait?e.clientY-d.y:e.clientX-d.x;if(Math.abs(delta)>25)select(selected+(delta<0?1:-1))}setTimeout(()=>{if(drag===d)drag=null},80)});
 function key(e){if(e.key==='Escape'){close();return}if(!pop.hidden||document.querySelector('dialog[open]')||leaving)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();select(selected+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))}}
 document.addEventListener('keydown',key);
 const ro=new ResizeObserver(fit);ro.observe(view);update();fit();raf=requestAnimationFrame(animate);
 return {cancel(){active=false;delete document.body.dataset.phonicsTrail;cancelAnimationFrame(raf);clearTimeout(timer);ro.disconnect();document.removeEventListener('keydown',key);persist()}};
}
