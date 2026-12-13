/* Map selection: full-screen animal establishing shot, no text. */
(function(){
 const S=window.ExamTrapStory;if(!S)return;
 const art={y1:'yerin.webp',j1:'jihoon.webp',y2:'danji-squirrel.webp',j2:'market-cat.webp',y3:'station-pigeon.webp',j3:'train-cricket.webp'};
 let busy=false,timers=[],overlay=null,dialog=null;
 const css=document.createElement('style');css.textContent=".route-switch{--accent:#cf477e;border:2px solid var(--accent);border-radius:18px;padding:0;background:#171d2b;color:#fff;width:min(360px,calc(100vw - 32px));max-height:90vh;max-height:90dvh;overflow:auto;box-shadow:0 20px 70px #0009;z-index:1000}\n.route-switch[data-character=\"boy\"]{--accent:#227bd4}\n.route-switch::backdrop{background:#090e1bcc;backdrop-filter:blur(4px)}\n.route-switch-inner{text-align:center}\n.route-switch-portrait{display:block;width:100%;height:clamp(150px,43dvh,330px);object-fit:contain;object-position:center top;background:#171d2b}\n.route-switch-copy{padding:18px 18px 20px}\n.route-switch-copy h2{font:900 clamp(20px,5vw,27px)/1.3 system-ui,sans-serif;margin:0 0 8px;color:#fff}\n.route-switch-copy p{font:500 15px/1.6 system-ui,sans-serif;margin:0 0 18px;color:#d7dfeb;word-break:keep-all}\n.route-switch-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}\n.route-switch-actions button{font:800 14px system-ui,sans-serif;padding:13px 8px;border-radius:9px;cursor:pointer;border:1px solid #657187;min-height:46px}\n.route-switch-actions .route-cancel{background:#272f40;color:#e3e8f0}\n.route-switch-actions .route-continue{background:var(--accent);border-color:var(--accent);color:#fff}\n.route-switch-actions button:focus-visible{outline:3px solid #fff;outline-offset:2px}\n@media(max-height:420px) and (orientation:landscape){.route-switch{width:min(580px,calc(100vw - 32px))}.route-switch-inner{display:grid;grid-template-columns:42% 58%;align-items:center}.route-switch-portrait{height:75dvh}.route-switch-copy{padding:14px}}";document.head.append(css);
 const mission=id=>S.stages[id]||window.ExamTrapCentral?.stages?.[id];
 const artwork=id=>art[id]||mission(id)?.art;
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
 function launch(href,id,trigger,{confirm=true}={}){
   const q=mission(id);if(!q||!artwork(id)||busy)return false;busy=true;
   const state=S.read(),proceed=()=>showSplash(href,id);
   if(confirm&&q.character&&state&&state.first!==q.character)confirmRoute(q,proceed,trigger);else proceed();
   return true;
 }
 window.ExamTrapMapLaunch=Object.freeze({launch});
 for(const a of document.querySelectorAll('.mission')){
  if(!a.classList.contains('et-map-marker'))routeLabel(a,S.fromHref(a.getAttribute('href')));
  a.addEventListener('click',e=>{
   if(e.defaultPrevented||a.classList.contains('story-locked')||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
   const href=a.getAttribute('href'),id=S.fromHref(href);if(!artwork(id))return;
   e.preventDefault();launch(href,id,a);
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
   img.onload=show;img.onerror=go;img.src='../story/art/'+artwork(id);if(img.complete&&img.naturalWidth)show();
   later(()=>{if(!settled)go()},8000);
 }
})();