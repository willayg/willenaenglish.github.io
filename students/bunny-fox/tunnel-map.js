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
export async function renderTunnelMap(el,{uid,book,units,preferred,onUnit,staff=true}){
 const picker=el.querySelector('select'),grid=el.querySelector('.tunnel-route'),copy=el.querySelector('.tunnel-info');
 picker.hidden=true;picker.closest('label').hidden=true;copy.hidden=true;
 grid.replaceChildren();const ordered=[...units].sort((a,b)=>Number(a.unit_number)-Number(b.unit_number));
 const progress=staff?null:await (await import('./spelling-rewards.js?v=2')).loadCombinedProgress(uid,book.id);const spelling=staff?readSpellingClears(uid,book.id):progress.spelling;
 let unlocked=true;
 for(const [i,u] of ordered.entries()){
  const [key,title,tint,icon]=TUNNELS[i%TUNNELS.length],unit=String(u.id);
  const complete=(staff?Object.hasOwn(readTunnelClears(uid,book.id,unit),key):Object.hasOwn(progress.quiz,unit)),available=unlocked||complete;
  const a=document.createElement(available?'a':'button');a.className='tunnel-node';a.style.setProperty('--vein',tint);
  if(available){const href=new URL('./caves/',location.href);href.search=new URLSearchParams({book:String(book.id),unit,tunnel:key}).toString();a.href=href.href;}else{a.disabled=true;a.classList.add('tunnel-locked')}
  a.setAttribute('aria-label',title+' · Unit '+u.unit_number+(complete?' · Cleared':available?'':' · Locked'));
  const badge=document.createElement('span');badge.className='tunnel-emblem';badge.innerHTML=available?svgIcon(icon):'<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="14" width="16" height="13" rx="3"/><path d="M11 14V9a5 5 0 0 1 10 0v5"/></svg>';
  const label=document.createElement('span');label.className='tunnel-label';const sub=document.createElement('small');sub.textContent='UNIT '+u.unit_number+(complete?' · CLEARED':'');const name=document.createElement('strong');name.textContent=title;label.append(sub,name);a.append(badge,label);grid.append(a);
  const theme=spellingThemeForUnitIndex(i),spellDone=Object.hasOwn(spelling,unit),spellAvailable=(unlocked&&complete)||spellDone;
  const b=document.createElement(spellAvailable?'a':'button');b.className='tunnel-node';b.style.setProperty('--vein',theme.tint);
  if(spellAvailable){const url=new URL('./spelling/',location.href);url.search=new URLSearchParams({book:book.id,unit,level:theme.id});b.href=url.href;}else{b.disabled=true;b.classList.add('tunnel-locked');}
  const emblem=document.createElement('span');emblem.className='tunnel-emblem';emblem.textContent=spellDone?'✓':spellAvailable?'Aa':'🔒';
  const label2=document.createElement('span');label2.className='tunnel-label';const sub2=document.createElement('small');sub2.textContent='UNIT '+u.unit_number+' · SPELLING'+(spellDone?' · CLEARED':'');const name2=document.createElement('strong');name2.textContent=theme.title;label2.append(sub2,name2);b.append(emblem,label2);grid.append(b);unlocked=unlocked&&complete&&spellDone;
 }
 if(!ordered.length){copy.hidden=false;copy.textContent='No vocabulary units available.'}
}
