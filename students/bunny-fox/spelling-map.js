import {spellingThemeForUnitIndex} from './spelling-levels.js?v=1';
const key=(uid,book)=>'willena:spelling:combined:v1:'+uid+':'+book;
export function readSpellingClears(uid,book){try{return JSON.parse(localStorage.getItem(key(uid,book))||'{}')||{}}catch{return {}}}
export function saveSpellingClear(session,errors){const k=key(session.id,session.book.id),p=readSpellingClears(session.id,session.book.id);p[session.unit.id]=Math.min(errors,p[session.unit.id]??errors);try{localStorage.setItem(k,JSON.stringify(p))}catch{}}
export async function renderSpellingMap(el,{uid,book,units,staff=true}){
 const grid=el.querySelector('.tunnel-route'),info=el.querySelector('.tunnel-info');
 grid.replaceChildren();const clears=staff?readSpellingClears(uid,book.id):await (await import('./spelling-rewards.js?v=1')).loadSpellingProgress(uid,book.id);
 let unlocked=true;
 [...units].sort((a,b)=>Number(a.unit_number)-Number(b.unit_number)).forEach((u,i)=>{
 const theme=spellingThemeForUnitIndex(i),complete=Object.hasOwn(clears,u.id),available=unlocked||complete;
 const node=document.createElement(available?'a':'button');node.className='tunnel-node';node.style.setProperty('--vein',theme.tint);
 if(available){const url=new URL('./spelling/',location.href);url.search=new URLSearchParams({book:book.id,unit:u.id,level:theme.id});node.href=url.href;}else{node.disabled=true;node.classList.add('tunnel-locked');}
 const badge=document.createElement('span');badge.className='tunnel-emblem';badge.textContent=complete?'✓':available?'Aa':'🔒';
 const label=document.createElement('span');label.className='tunnel-label';const sub=document.createElement('small');sub.textContent='UNIT '+u.unit_number+(complete?' · CLEARED':'');const title=document.createElement('strong');title.textContent=theme.title;label.append(sub,title);node.append(badge,label);grid.append(node);unlocked=unlocked&&complete;
 });
 info.textContent=units.length?(staff?'Staff preview · ':'')+'Complete each unit to unlock the next.':'No units available.';
}
