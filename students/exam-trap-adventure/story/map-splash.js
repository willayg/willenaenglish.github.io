/* Map selection: full-screen animal establishing shot, no text. */
(function(){
 const S=window.ExamTrapStory;if(!S)return;
 const art={y1:'yerin.webp',j1:'jihoon.webp',y2:'danji-squirrel.webp',j2:'market-cat.webp',y3:'station-pigeon.webp',j3:'train-cricket.webp'};
 let busy=false,timers=[],overlay=null;
 function reset(){timers.forEach(clearTimeout);timers=[];overlay?.remove();overlay=null;busy=false;}
 function later(fn,ms){timers.push(setTimeout(fn,ms))}
 window.addEventListener('pageshow',reset);
 for(const a of document.querySelectorAll('.mission')){
  a.addEventListener('click',e=>{
   if(e.defaultPrevented||a.classList.contains('story-locked')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
   const href=a.getAttribute('href'),id=S.fromHref(href);if(!art[id])return;
   e.preventDefault();if(busy)return;busy=true;
   const u=new URL(href,location.href);u.searchParams.set('map','1');
   overlay=document.createElement('div');overlay.setAttribute('aria-hidden','true');
   overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#000;overflow:hidden;touch-action:none';
   const img=new Image();img.alt='';img.style.cssText='width:100%;height:100%;object-fit:cover;object-position:center;display:block;opacity:0;transition:opacity .45s ease';
   overlay.append(img);document.body.append(overlay);
   let settled=false,leaving=false;
   function go(){if(leaving)return;leaving=true;location.assign(u.href)}
   function show(){if(settled||leaving)return;settled=true;requestAnimationFrame(()=>{img.style.opacity='1'});later(()=>{img.style.opacity='0';later(go,480)},3200)}
   img.onload=show;img.onerror=go;img.src='../story/art/'+art[id];if(img.complete&&img.naturalWidth)show();
   later(()=>{if(!settled)go()},8000);
  });
 }
})();