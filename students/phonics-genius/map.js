import {islands} from './islands.js?v=5';
import {mascot} from './art.js?v=3';
import {icon} from './icons.js?v=3';
import {sceneFor} from './course.js?v=phoneme-clarity-dog-20261226';

export function mapView(screen,{route,next,lap,passed,play,soundMap,levels,avatar}){
 const target=next||route[0];
 const island=(id,key,title,hero,meta)=>`
  <button id="${id}" class="destination">
   <svg viewBox="0 0 210 120" class="diorama" aria-hidden="true">${islands[key]}</svg>
   <span class="traveller">${hero}</span>
   <span class="placard">${title}<small>${meta}</small></span>
  </button>`;
 const count=scene=>{
  const list=route.filter(u=>sceneFor(u)===scene);
  return icon('star')+list.filter(passed).length+' / '+list.length;
 };
 const trail=shape=>`<svg class="flight ${shape}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
  <path d="${shape==='wide'?'M17 54C25 86 32 22 50 30S72 87 83 54':'M30 16C15 44 79 21 71 50S13 50 30 83'}" fill="none" stroke="#fff7c4" stroke-width="6" stroke-linecap="round" stroke-dasharray="1 15" vector-effect="non-scaling-stroke"/></svg>`;
 screen.innerHTML=`<section class="atlas" aria-label="Adventure map">
 <div class="archipelago">${trail('wide')}${trail('tall')}
 ${island('adventure','kingdom',target.kind==='review'?'Challenge':'Lesson',avatar,icon('play')+(next?target.text:'Play again'))}
 ${island('letters','jungle','Sound map',mascot('garden'),'A–Z · 96')}
 ${island('words','sunken','Words',mascot('reef'),count('reef'))}
 </div>
 <nav class="steps" aria-label="Journey stops"></nav>
 </section>`;
 const start=u=>play(u,{guided:true,lap});
 screen.querySelector('#adventure').onclick=()=>start(target);
 screen.querySelector('#letters').onclick=()=>soundMap();
 screen.querySelector('#words').onclick=()=>levels('reef');
 const nav=screen.querySelector('.steps');
 let page;
 function draw(index){
  focus=index;
  const size=nav.clientWidth<370?3:5;
  page=Math.floor(index/size)*size;
  const slice=route.slice(page,page+size);
  nav.innerHTML=`<button aria-label="Previous stops" ${page===0?'disabled':''}>${icon('prev')}</button>
   ${slice.map(u=>`<button class="stop ${sceneFor(u)} ${passed(u)?'done':''}" data-stop="${route.indexOf(u)}" aria-label="${u.text}" ${u===target?'aria-current="step"':''}>
   ${u.kind==='review'?icon(u.scene==='reef'?'gem':'star'):u.text}${passed(u)?'<i>'+icon('tick')+'</i>':''}</button>`).join('')}
   <button aria-label="Next stops" ${page+size>=route.length?'disabled':''}>${icon('next')}</button>`;
  nav.firstElementChild.onclick=()=>draw(page-size);
  nav.lastElementChild.onclick=()=>draw(page+size);
  nav.querySelectorAll('.stop').forEach((b,i)=>b.onclick=()=>start(slice[i]));
 }
 let focus=route.indexOf(target);
 draw(focus);
 let narrow=nav.clientWidth<370;
 const observer=new ResizeObserver(()=>{
  if(narrow!==(nav.clientWidth<370)){
   narrow=!narrow;
   draw(focus);
  }
 });
 observer.observe(nav);
 return {cancel:()=>observer.disconnect()};
}
