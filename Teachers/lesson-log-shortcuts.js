(function(){
'use strict';
const icons={
 resources:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h5a3 3 0 0 1 3 3v13a4 4 0 0 0-3-2H4zM20 5h-5a3 3 0 0 0-3 3v13a4 4 0 0 1 3-2h5z"/><path d="M7 9h2M15 9h2M7 12h2M15 12h2"/></svg>',
 live:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m13 2-9 12h7l-1 8 10-12h-8z"/></svg>',
 arrow:'<svg class="ll-shortcut-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>'
};
const clean=s=>String(s||'').replace(/\s+/g,' ').trim();
function buildCard(el,kind,title,subtitle){
 const sym=document.createElement('span');sym.className='ll-shortcut-symbol';sym.innerHTML=icons[kind];
 const copy=document.createElement('span');copy.className='ll-shortcut-copy';
 const b=document.createElement('b');b.textContent=title;const small=document.createElement('small');small.textContent=subtitle;copy.append(b,small);
 const tail=document.createElement('span');tail.innerHTML=icons.arrow;
 el.classList.add('ll-shortcut');if(kind==='live')el.classList.add('ll-shortcut-live');
 el.replaceChildren(sym,copy,tail.firstElementChild);
}
function className(root,link){
 const excluded=/^(?:previous lesson|today[’']?s lesson|classwork|homework|lesson log|resources|teacher resources|general|notes|history|completed|all classes)$/i;
 // Prefer a heading in the class panel, above the existing resource shortcut.
 const headings=[...root.querySelectorAll('h1,h2,h3,h4,[role="heading"]')].filter(h=>h.compareDocumentPosition(link)&Node.DOCUMENT_POSITION_FOLLOWING);
 for(const h of headings.reverse()){
  const name=clean(h.textContent);
  if(!name||excluded.test(name)||name.length>60||/\b(?:line|lesson|homework|resources)\b/i.test(name))continue;
  const parent=h.parentElement;
  const context=clean(parent?.textContent);
  if(/\b(?:[A-Za-z]+\s+Line)\s*[·•-]?\s*\d{1,2}:\d{2}/i.test(context))return name;
 }
 // The selected timetable tab contains a class name and a scheduled time.
 const active=[...root.querySelectorAll('button[aria-selected="true"],button[aria-pressed="true"],button.active,[role="tab"][aria-selected="true"],button.is-active')];
 for(const el of active){
  const raw=clean(el.textContent);
  const match=raw.match(/^(.+?)\s*\d{1,2}:\d{2}(?:\s*[·•])?$/);
  if(match&&!excluded.test(clean(match[1])))return clean(match[1]);
 }
 // Use the nearest preceding non-section heading if no timetable metadata is exposed.
 for(const h of headings){
  const name=clean(h.textContent);
  if(name&&!excluded.test(name)&&name.length<=60&&!/\b(?:line|lesson|homework|resources)\b/i.test(name))return name;
 }
 return '';
}
function bookName(link){
 try{return new URL(link.href,location.href).searchParams.get('book')||'Selected textbook'}catch{return 'Selected textbook'}
}
function openLive(ev,link,name){
 if(ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;
 const nav=[...document.querySelectorAll('[data-view="genius-live"]')].find(el=>!el.hidden&&el.getClientRects().length);
 const frame=document.getElementById('geniusLiveFrame');
 if(!nav||!frame)return;
 ev.preventDefault();nav.click();
 const quiz=document.querySelector('[data-genius-game="quiz"]');
 if(quiz&&quiz.getAttribute('aria-pressed')!=='true')quiz.click();
 const url=new URL('/Teachers/tools/genius-live/',location.origin);url.searchParams.set('embedded','1');url.searchParams.set('class',name);
 const target=url.pathname+url.search;
 if(frame.getAttribute('src')!==target)frame.setAttribute('src',target);
 const newTab=document.getElementById('geniusGameNewTab');if(newTab)newTab.href=link.href;
}
function update(root){
 const links=[...root.querySelectorAll('a[href]')].filter(a=>{try{const u=new URL(a.href,location.href);return u.origin===location.origin&&/\/Teachers\/resources(?:\/|$)/i.test(u.pathname)&&(/teacher\s+resources/i.test(a.textContent)||a.classList.contains('ll-shortcut'))}catch{return false}});
 for(const a of links){
  const name=className(root,a);
  let row=a.closest('.ll-shortcut-grid');
  if(!row){
   row=document.createElement('div');row.className='ll-shortcut-grid';a.before(row);row.append(a);
   buildCard(a,'resources','Teacher resources',bookName(a));
  }else{
   const sub=a.querySelector('.ll-shortcut-copy small');const book=bookName(a);if(sub&&sub.textContent!==book)sub.textContent=book;
  }
  let live=row.querySelector('.ll-shortcut-live');
  if(!name){if(live)live.remove();continue}
  if(!live){
   live=document.createElement('a');live.className='ll-shortcut-live';buildCard(live,'live','Genius Live',name);row.append(live);
   live.addEventListener('click',ev=>openLive(ev,live,live.dataset.className));
  }
  if(live.dataset.className!==name){
   live.dataset.className=name;const u=new URL('/Teachers/tools/genius-live/',location.origin);u.searchParams.set('class',name);live.href=u.pathname+u.search;live.setAttribute('aria-label','Open Genius Live for '+name);
   live.querySelector('.ll-shortcut-copy small').textContent=name;
  }
 }
}
function init(){
 const root=document.getElementById('lessonLogRoot');if(!root)return;
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update(root)})};
 new MutationObserver(schedule).observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['href','class','aria-selected','aria-pressed']});schedule();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
