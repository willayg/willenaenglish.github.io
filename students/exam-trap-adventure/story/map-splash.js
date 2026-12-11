/* Map selection: full-screen animal establishing shot, no text. */
(function(){
 const S=window.ExamTrapStory;if(!S)return;
 const art={y1:'yerin.webp',j1:'jihoon.webp',y2:'danji-squirrel.webp',j2:'market-cat.webp',y3:'station-pigeon.webp',j3:'train-cricket.webp'};
 let busy=false,timers=[],overlay=null,dialog=null;
 const portraits={girl:'yerin-select-v2.webp',boy:'jihoon-select-v2.webp'};
 function reset(){timers.forEach(clearTimeout);timers=[];overlay?.remove();overlay=null;if(dialog?.open)dialog.close();dialog?.remove();dialog=null;busy=false;}
 function later(fn,ms){timers.push(setTimeout(fn,ms))}
 window.addEventListener('pageshow',reset);
 const svgNS='http://www.w3.org/2000/svg';
 function routeLabel(a,id){
   const q=S.stages[id],g=a.querySelector('.label'),ring=g?.querySelector('.badge-outer');
   if(!q||!ring)return;
   const x=Number(ring.getAttribute('cx')),y=Number(ring.getAttribute('cy'))-54;
   if(!Number.isFinite(x)||!Number.isFinite(y))return;
   const tag=document.createElementNS(svgNS,'g');tag.setAttribute('class','route-name-tag');tag.setAttribute('aria-hidden','true');
   const rect=document.createElementNS(svgNS,'rect');for(const [k,v] of Object.entries({x:x-32,y:y-11,width:64,height:23,rx:11.5}))rect.setAttribute(k,v);
   const name=document.createElementNS(svgNS,'text');name.setAttribute('x',x);name.setAttribute('y',y+.5);name.setAttribute('text-anchor','middle');name.setAttribute('dominant-baseline','central');name.textContent=q.who;
   tag.append(rect,name);g.append(tag);
   a.setAttribute('aria-label',q.who+' · '+(a.getAttribute('aria-label')||q.name));
 }
 function confirmRoute(q,proceed,trigger){
   dialog=document.createElement('dialog');dialog.className='route-switch';dialog.dataset.character=q.character;
   dialog.setAttribute('aria-labelledby','route-switch-title');dialog.setAttribute('aria-describedby','route-switch-description');
   dialog.innerHTML='<div class="route-switch-inner"><img class="route-switch-portrait" alt=""><div class="route-switch-copy"><h2 id="route-switch-title"></h2><p id="route-switch-description"></p><div class="route-switch-actions"><button type="button" class="route-cancel">지도 돌아가기</button><button type="button" class="route-continue">계속하기 →</button></div></div></div>';
   dialog.querySelector('img').src='../story/art/'+portraits[q.character];dialog.querySelector('img').alt=q.who;
   dialog.querySelector('h2').textContent=q.who+'의 미션이에요!';
   dialog.querySelector('p').textContent='이번 미션은 '+q.who+'으로 플레이해요. 계속할까요?';
   document.body.append(dialog);
   const d=dialog;let accepted=false;
   function close(){if(d.open)d.close();else{d.remove();dialog=null;busy=false;trigger.focus();}}
   d.querySelector('.route-cancel').onclick=close;
   d.querySelector('.route-continue').onclick=()=>{accepted=true;d.close();d.remove();dialog=null;proceed();};
   d.addEventListener('close',()=>{d.remove();if(dialog===d)dialog=null;if(!accepted){busy=false;trigger.focus();}},{once:true});
   d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
   if(typeof d.showModal==='function'){d.showModal();d.querySelector('.route-cancel').focus();}
   else{const ok=window.confirm(q.who+'의 미션이에요! 계속할까요?');d.remove();dialog=null;if(ok)proceed();else{busy=false;trigger.focus();}}
 }
 for(const a of document.querySelectorAll('.mission')){
  routeLabel(a,S.fromHref(a.getAttribute('href')));
  a.addEventListener('click',e=>{
   if(e.defaultPrevented||a.classList.contains('story-locked')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
   const href=a.getAttribute('href'),id=S.fromHref(href);if(!art[id])return;
   e.preventDefault();if(busy)return;busy=true;
   const q=S.stages[id],state=S.read();
   const proceed=()=>showSplash(href,id);
   if(state&&q&&state.first!==q.character)confirmRoute(q,proceed,a);else proceed();
  });
 }
 function showSplash(href,id){
   const u=new URL(href,location.href);u.searchParams.set('map','1');
   overlay=document.createElement('div');overlay.setAttribute('aria-hidden','true');
   overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#000;overflow:hidden;touch-action:none';
   const img=new Image();img.alt='';img.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-height:100dvh;object-fit:contain;object-position:center;display:block;opacity:0;transition:opacity .45s ease';
   overlay.append(img);document.body.append(overlay);
   let settled=false,leaving=false;
   function go(){if(leaving)return;leaving=true;location.assign(u.href)}
   function show(){if(settled||leaving)return;settled=true;requestAnimationFrame(()=>{img.style.opacity='1'});later(()=>{img.style.opacity='0';later(go,480)},3200)}
   img.onload=show;img.onerror=go;img.src='../story/art/'+art[id];if(img.complete&&img.naturalWidth)show();
   later(()=>{if(!settled)go()},8000);
 }
})();