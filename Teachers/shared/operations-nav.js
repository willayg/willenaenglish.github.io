
const key='willena.operations.view';
const allowed=v=>['day','week','month','absences','arrangements','brief','settings'].includes(v);
const section=v=>['day','week','month'].includes(v)?'day':v;
const mobileLayout=()=>window.matchMedia('(max-width: 700px)').matches;
export function mountOperationsNav({frame,layout,expandSidebar,open}){
 const group=document.querySelector('[data-operations-group]'),toggle=group?.querySelector('[data-operations-toggle]'),sub=group?.querySelector('.operations-subnav'),mobile=document.querySelector('[data-operations-mobile]');
 let access=0,active=false,expanded=false,selected='day',requested=null,seq=0,ready=false;
 const mobileMenu=mobile?sub.cloneNode(true):null;if(mobileMenu){mobileMenu.id='operationsMobileSubnav';mobileMenu.classList.add('operations-mobile-subnav');mobileMenu.hidden=true;document.body.append(mobileMenu)}
 const allItems=()=>[...sub.querySelectorAll('[data-operations-view]'),...(mobileMenu?mobileMenu.querySelectorAll('[data-operations-view]'):[])];
 try{const old=localStorage.getItem(key);if(allowed(old))selected=old}catch{}
 function setExpanded(value){expanded=value;sub.hidden=!value;if(mobileMenu)mobileMenu.hidden=!value||!mobileLayout();toggle.setAttribute('aria-expanded',String(value));group.classList.toggle('expanded',value);if(value&&!mobileLayout())expandSidebar()}
 function paint(){group.classList.toggle('active',active);toggle.classList.toggle('active',active);mobile?.classList.toggle('active',active);for(const b of allItems()){const on=active&&section(selected)===b.dataset.operationsView;b.classList.toggle('active',on);if(on)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}}
 function send(){if(ready&&requested)frame.contentWindow?.postMessage({type:'willena:operations:navigate',view:requested},location.origin)}
 function save(v){selected=v;try{localStorage.setItem(key,v)}catch{}paint()}
 async function navigate(v){if(!access||!allowed(v))return;const n=++seq;const ok=await open();if(ok===false||n!==seq)return;setExpanded(true);save(v);requested=v;if(!frame.getAttribute('src')){const url=new URL(frame.dataset.src,location.origin);url.searchParams.set('view',v);frame.src=url.href}else send()}
 frame.addEventListener('load',()=>{ready=true;send()});
 window.matchMedia('(max-width: 700px)').addEventListener('change',()=>{if(expanded)setExpanded(true)});
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.type!=='willena:operations:state'||!allowed(e.data.view))return;ready=true;if(!active)return;if(requested&&e.data.view!==requested){if(e.data.busy){requested=null;save(e.data.view);return}send();return}save(e.data.view);requested=null;const n=Number(e.data.pending);if(Number.isSafeInteger(n)&&n>=0)for(const count of [sub.querySelector('.operations-count'),mobileMenu?.querySelector('.operations-count')])if(count){count.textContent=String(n);count.hidden=!n}});
 toggle.onclick=()=>{if(!access)return;if(expanded)setExpanded(false);else setExpanded(true)};
 mobile&&(mobile.onclick=()=>{if(!access)return;setExpanded(!expanded)});
 allItems().forEach(b=>b.onclick=async()=>{await navigate(b.dataset.operationsView==='day'&&section(selected)==='day'?selected:b.dataset.operationsView);if(mobileLayout())setExpanded(false)});
 return {setAccess(v){access=Number(v)||0;group.hidden=access<1;if(mobile)mobile.hidden=access<1;if(!access)setExpanded(false)},setActive(v){active=v;if(!v){requested=null;setExpanded(false)}paint()},openLast(){return navigate(selected)}};
}
