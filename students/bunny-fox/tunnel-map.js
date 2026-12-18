import {TUNNELS,readTunnelClears} from './tunnel-study.js?v=20261219-pilot';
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
export function renderTunnelMap(el,{uid,book,units,preferred,onUnit}){
 const picker=el.querySelector('select'), grid=el.querySelector('.tunnel-route'), copy=el.querySelector('.tunnel-info');
 el.querySelector('.tunnel-book').textContent=book.title||'Your textbook';
 picker.replaceChildren();for(const unit of units){const o=document.createElement('option');o.value=String(unit.id);o.textContent='Unit '+unit.unit_number+(unit.title?' · '+unit.title:'');picker.append(o)}
 if(units.some(u=>String(u.id)===String(preferred)))picker.value=String(preferred);
 function update(){
  grid.replaceChildren();const unit=picker.value, clears=readTunnelClears(uid,book.id,unit);
  copy.textContent=units.length?'Choose a tunnel to practise this unit’s words.':'No vocabulary units are available for this textbook.';
  if(!units.length)return;
  onUnit?.(unit);
  for(const [i,[key,title,tint,icon]] of TUNNELS.entries()){
   const href=new URL('./caves/',location.href);href.search=new URLSearchParams({book:String(book.id),unit,tunnel:key}).toString();
   const a=document.createElement('a');a.className='tunnel-node';a.href=href.href;a.style.setProperty('--vein',tint);
   const complete=Object.hasOwn(clears,key);a.setAttribute('aria-label',title+(complete?' · Cleared':''));
   const badge=document.createElement('span');badge.className='tunnel-emblem';badge.innerHTML=svgIcon(icon);
   const label=document.createElement('span');label.className='tunnel-label';const sub=document.createElement('small');sub.textContent=String(i+1).padStart(2,'0')+(complete?' · CLEARED':'');const name=document.createElement('strong');name.textContent=title;label.append(sub,name);
   a.append(badge,label);grid.append(a);
  }
 }
 picker.onchange=update;update();
}
