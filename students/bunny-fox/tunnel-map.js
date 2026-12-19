import {spellingThemeForUnitIndex} from './spelling-levels.js?v=1';
import {readSpellingClears} from './spelling-map.js?v=combined-1';
import {TUNNELS,readTunnelClears} from './tunnel-study.js?v=combined-1';
const icons={
 crag:'<path d="m3 22 7-13 5 7 4-11 10 17M7 22h19"/>',
 magma:'<path d="m8 14 8-9 8 9M5 25q4-5 9 0t12 0M8 19q4-4 8 0t8 0"/>',
 crystal:'<path d="m16 2 7 8-7 17-7-17 7-8Zm0 0v25M9 10h14"/>',
 ice:'<path d="M16 3v24M6 9l20 12M6 21 26 9M12 6l4 4 4-4m-8 18 4-4 4 4"/>',
 fungal:'<path d="M4 17c0-7 6-12 12-12s12 5 12 12H4Zm9 0-1 9h8l-1-9M12 12h.1M21 13h.1"/>',
 ruins:'<path d="M4 9h24L16 4 4 9Zm2 15h20m-17-3V12m7 9V12m7 9V12"/>',
 water:'<path d="M3 10q5-5 10 0t10 0l5-2M3 17q5-5 10 0t10 0l5-2M3 24q5-5 10 0t10 0l5-2"/>',
 bone:'<path d="M9 14a7 7 0 0 1 14 0c0 4-2 5-3 6v4h-8v-4c-1-1-3-2-3-6Zm4 2h.1m6 0h.1M16 22v2"/>',
 clock:'<path d="M16 5a10 10 0 1 0 .1 0ZM16 9v7l5 3M16 2v3m13 11h-3M16 26v3M3 16h3"/>',
 rift:'<path d="M19 4c-10-4-19 6-14 14 5 8 20 7 23-2 2-7-8-11-13-6-5 6 3 13 7 7m-3 12 4-4"/>'
};
function svgIcon(icon){return '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>';}
function miniature(key,tint,quiz){
 const p=(d,f)=>'<path d="'+d+'" fill="'+f+'"/>';
 const tree=(x,y)=>'<path d="M'+x+' '+y+'l-13 25h10v12h6v-12h10Z" fill="'+tint+'"/>';
 const mountain=p('M25 85 75 22 102 60 140 12 196 85Z',tint)+p('M75 22 102 60 85 51 75 57 62 42ZM140 12 166 48 145 40 130 48 120 39Z','#e9f6ef');
 const arch=p('M65 86V57Q65 25 105 25T145 57V86H126V57Q126 43 105 43T84 57V86Z',tint)+p('M84 86V57Q84 43 105 43T126 57V86Z','#101a30');
 const crystal=[45,80,120,160].map((x,i)=>p('M'+x+' 83l-10 -27 10 -'+(18+i%2*13)+' 12 20 -4 34Z',tint)).join('');
 const city=[48,82,116,150].map((x,i)=>'<rect x="'+x+'" y="'+(42-i%2*20)+'" width="24" height="'+(43+i%2*20)+'" rx="2" fill="'+tint+'"/><path d="M'+(x+6)+' 57h12m-12 9h12" stroke="#233047" stroke-width="3"/>').join('');
 let scene=mountain;
 if(/magma|fire/.test(key))scene=p('M28 85 85 25 125 25 185 85Z','#784c51')+p('M85 25 99 42 91 57 119 85H140L110 48 125 25Z',tint)+p('M86 18 100 5 114 18Z','#ffcb85');
 else if(/jungle|fungal|spore/.test(key))scene=[38,65,94,135,169].map((x,i)=>tree(x,24+i%3*9)).join('')+p('M30 85Q100 55 185 85Z','#477b70');
 else if(/crystal|ice|fracture/.test(key))scene=crystal+ (key==='ice'?mountain:'');
 else if(/water/.test(key))scene=arch+'<path d="M20 64q20-9 40 0t40 0t40 0t40 0M20 76q20-9 40 0t40 0t40 0t40 0" fill="none" stroke="#a6e8ed" opacity=".65"/>';
 else if(/clock|kingdom|ruins/.test(key))scene=city+(key==='clock'?'<circle cx="94" cy="35" r="10" fill="#25334a" stroke="'+tint+'" stroke-width="3"/><path d="M94 28v8l5 3" stroke="white" fill="none"/>':'');
 else if(/bone/.test(key))scene=arch+'<path d="M40 79q0-40 30-40m100 40q0-40-30-40" stroke="#e4d4c6" stroke-width="7" fill="none"/>';
 else if(/rift/.test(key))scene=p('M30 46 65 29 95 46 65 65ZM120 24 145 8 175 24 145 43ZM105 76 150 55 185 76 150 94Z',tint);
 else if(/desert/.test(key))scene=p('M12 85Q60 16 112 85Q150 35 198 85Z',tint)+p('M125 75 151 32 178 75Z','#f5d29c');
 else if(quiz)scene=mountain+arch;
 const details=Array.from({length:9},(_,i)=>{const x=24+(i*37)%160,y=88+(i*7)%10;return '<path d="M'+x+' '+y+'l5 -3 7 2 -5 3Z" fill="'+tint+'" opacity=".28"/>'}).join('');
 let motion='';
 if(/magma|fire/.test(key))motion='<path class="mini-lava" d="M103 33l-5 15 10 16 12 19" fill="none" stroke="#ffde9c" stroke-width="3" stroke-linecap="round" stroke-dasharray="5 9"/><g class="mini-drift" fill="#ffc39a" opacity=".55"><circle cx="93" cy="15" r="3"/><circle cx="108" cy="8" r="2"/></g>';
 else if(/crystal|ice|fracture/.test(key))motion='<g class="mini-glimmer" fill="#e8ffff"><path d="M80 23v14m-7-7h14M151 40v10m-5-5h10" stroke="#e8ffff" stroke-width="2"/><circle cx="48" cy="48" r="2"/></g>';
 else if(/water/.test(key))motion='<g class="mini-bubbles" fill="none" stroke="#c4ffff" opacity=".7"><circle cx="45" cy="62" r="3"/><circle cx="51" cy="48" r="2"/><circle cx="165" cy="55" r="4"/></g><path class="mini-lava" d="M145 45v37" stroke="#b4ffff" stroke-width="3" stroke-dasharray="4 8"/>';
 else if(/clock/.test(key))motion='<g class="mini-gear" style="transform-origin:164px 35px"><circle cx="164" cy="35" r="10" fill="#24364a" stroke="'+tint+'" stroke-width="4" stroke-dasharray="5 3"/><path d="M164 28v14m-7-7h14" stroke="'+tint+'" stroke-width="2"/></g>';
 else if(/fungal|spore|jungle/.test(key))motion='<g class="mini-glimmer" fill="'+tint+'"><circle cx="48" cy="40" r="2"/><circle cx="116" cy="22" r="2"/><circle cx="161" cy="48" r="3"/></g>';
 else motion='<g class="mini-drift" fill="#e7f5fa" opacity=".45"><path d="M18 28q6-10 13-3 8-8 17 3ZM145 17q8-11 16-3 9-7 17 3Z"/></g>';
 scene+=details+motion;
 return '<svg viewBox="0 0 210 120" aria-hidden="true"><ellipse cx="105" cy="105" rx="85" ry="10" fill="#080e20" opacity=".45"/>'+p('M12 85 105 61 198 85 105 113Z','#35445b')+p('M12 85 105 101 198 85 105 116Z','#1c293f')+scene+'</svg>';
}
export async function renderTunnelMap(el,{uid,book,units,preferred,onUnit,staff=true}){
 const picker=el.querySelector('select'),grid=el.querySelector('.tunnel-route'),copy=el.querySelector('.tunnel-info');
 picker.hidden=true;picker.closest('label').hidden=true;copy.hidden=true;
 grid.replaceChildren();grid.classList.add('expedition-route');if(!document.getElementById('expedition-style')){const st=document.createElement('style');st.id='expedition-style';st.textContent=".tunnel-route.expedition-route{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:24px 12px!important;padding:42px 12px 65px!important;background:radial-gradient(ellipse at 50% 20%,#34435b55,transparent 70%)!important}.expedition-route:before,.expedition-route:after{display:none!important}.expedition-route .tunnel-node{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;position:relative!important;min-height:155px!important;height:auto!important;padding:0 4px 12px!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;text-align:center!important}.expedition-route .tunnel-node:before,.expedition-route .tunnel-node:after{display:none!important}.expedition-route .mini-world{width:min(100%,220px);display:block;filter:drop-shadow(0 8px 9px #0005)}.mini-world svg{width:100%;display:block}.expedition-route .tunnel-emblem{position:absolute!important;top:5px;right:8%;width:30px!important;height:30px!important;background:#17263c!important;font-size:14px!important}.expedition-route .tunnel-label{display:block!important;text-align:center!important;max-width:100%}.expedition-route .tunnel-label strong{font-size:clamp(13px,2.5vw,19px)!important;white-space:normal!important}.expedition-route .tunnel-label small{font-size:10px!important}.expedition-route .tunnel-locked .mini-world{filter:grayscale(.7) brightness(.55)}.expedition-route .tunnel-node:not(.tunnel-locked):hover .mini-world{transform:translateY(-4px)}.expedition-route .tunnel-node:nth-child(odd) .mini-world:after{content:'';position:absolute;left:92%;top:55%;width:18%;border-top:2px dashed #8496ae77}.expedition-route .mini-world{position:relative}.expedition-route .tunnel-node[data-cleared] .tunnel-emblem{color:#ffe5a0!important;border-color:#ffe5a0!important}.expedition-route .tunnel-node[data-current] .mini-world{filter:drop-shadow(0 0 12px var(--vein))}";document.head.append(st);}const ordered=[...units].sort((a,b)=>Number(a.unit_number)-Number(b.unit_number));
 const progress=staff?null:await (await import('./spelling-rewards.js?v=3')).loadCombinedProgress(uid,book.id);const spelling=staff?readSpellingClears(uid,book.id):progress.spelling;
 let unlocked=true;
 for(const [i,u] of ordered.entries()){
  const [key,title,tint,icon]=TUNNELS[i%TUNNELS.length],unit=String(u.id);
  const complete=(staff?Object.hasOwn(readTunnelClears(uid,book.id,unit),key):Object.hasOwn(progress.quiz,unit)),available=unlocked||complete;
  const a=document.createElement(available?'a':'button');a.className='tunnel-node';a.style.setProperty('--vein',tint);
  if(available){const href=new URL('./caves/',location.href);href.search=new URLSearchParams({book:String(book.id),unit,tunnel:key}).toString();a.href=href.href;}else{a.disabled=true;a.classList.add('tunnel-locked')}
  a.setAttribute('aria-label',title+' · Unit '+u.unit_number+(complete?' · Cleared':available?'':' · Locked'));
  const badge=document.createElement('span');badge.className='tunnel-emblem';badge.innerHTML=available?svgIcon(icon):'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="14" width="16" height="13" rx="3"/><path d="M11 14V9a5 5 0 0 1 10 0v5"/></svg>';
  const label=document.createElement('span');label.className='tunnel-label';const sub=document.createElement('small');sub.textContent='UNIT '+u.unit_number+(complete?' · CLEARED':'');const name=document.createElement('strong');name.textContent=title;label.append(sub,name);const art=document.createElement('span');art.className='mini-world';art.innerHTML=miniature(key,tint,true);if(complete){a.dataset.cleared='';badge.textContent='★';}else if(available)a.dataset.current='';a.append(art,badge,label);grid.append(a);
  const theme=spellingThemeForUnitIndex(i),spellDone=Object.hasOwn(spelling,unit),spellAvailable=(unlocked&&complete)||spellDone;
  const b=document.createElement(spellAvailable?'a':'button');b.className='tunnel-node';b.style.setProperty('--vein',theme.tint);
  if(spellAvailable){const url=new URL('./spelling/',location.href);url.search=new URLSearchParams({book:book.id,unit,level:theme.id});b.href=url.href;}else{b.disabled=true;b.classList.add('tunnel-locked');}
  const emblem=document.createElement('span');emblem.className='tunnel-emblem';emblem.textContent=spellDone?'✓':spellAvailable?'Aa':'🔒';
  const label2=document.createElement('span');label2.className='tunnel-label';const sub2=document.createElement('small');sub2.textContent='UNIT '+u.unit_number+' · SPELLING'+(spellDone?' · CLEARED':'');const name2=document.createElement('strong');name2.textContent=theme.title;label2.append(sub2,name2);const art2=document.createElement('span');art2.className='mini-world';art2.innerHTML=miniature(theme.key,theme.tint,false);if(spellDone){b.dataset.cleared='';emblem.textContent='★';}else if(spellAvailable)b.dataset.current='';b.append(art2,emblem,label2);grid.append(b);unlocked=unlocked&&complete&&spellDone;
 }
 if(ordered.length){const routeStyle=document.getElementById('expedition-style');if(!routeStyle.textContent.includes('expedition-winding'))routeStyle.textContent+=` .expedition-route.expedition-winding{row-gap:38px!important;position:relative}.expedition-winding .tunnel-node:nth-child(4n+3){grid-column:2;grid-row:var(--route-row)}.expedition-winding .tunnel-node:nth-child(4n+4){grid-column:1;grid-row:var(--route-row)}.expedition-winding .tunnel-node:nth-child(4n+3) .mini-world:after{left:auto;right:92%}.expedition-winding .tunnel-node:nth-child(4n+2) .mini-world:after,.expedition-winding .tunnel-node:nth-child(4n+4) .mini-world:after{content:'';position:absolute;top:100%;left:50%;height:70px;width:0;border:0;border-left:2px dashed #8496ae77;z-index:-1}.expedition-winding .tunnel-node:last-child .mini-world:after{display:none}.expedition-winding .tunnel-node[data-current] .tunnel-label small{color:#b6ffe5!important}`;if(!routeStyle.textContent.includes('mini-lava'))routeStyle.textContent+=` .mini-lava{animation:miniFlow 2s linear infinite}.mini-drift{animation:miniDrift 5s ease-in-out infinite alternate}.mini-glimmer{animation:miniGlow 2.8s ease-in-out infinite alternate}.mini-bubbles{animation:miniBubble 3s ease-in-out infinite}.mini-gear{animation:miniGear 9s linear infinite}.tunnel-locked .mini-world *{animation-play-state:paused!important}@keyframes miniFlow{to{stroke-dashoffset:-28}}@keyframes miniDrift{to{transform:translate(8px,-4px)}}@keyframes miniGlow{from{opacity:.25}to{opacity:1}}@keyframes miniBubble{0%{transform:translateY(4px);opacity:.2}70%{opacity:.8}100%{transform:translateY(-12px);opacity:0}}@keyframes miniGear{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.mini-world *{animation:none!important}}`;grid.classList.add('expedition-winding');[...grid.children].forEach((node,i)=>{node.style.setProperty('--route-row',String(Math.floor(i/2)+1));node.style.gridRow=String(Math.floor(i/2)+1);});const current=grid.querySelector('[data-current]');if(current)requestAnimationFrame(()=>{if(current.isConnected)current.scrollIntoView({block:'center',behavior:'auto'});});}if(!ordered.length){copy.hidden=false;copy.textContent='No vocabulary units available.'}
}
