// Intent-based prefetch of static JavaScript only; never execute a module or fetch an API.
export function bindStaffStaticPrefetch(root,resolve){
 if(!root||!document.createElement('link').relList?.supports?.('prefetch'))return;
 const seen=new Set();let timer=null,queued=null,inFlight=false;
 const cancel=()=>{clearTimeout(timer);queued=null};
 const permitted=()=>!document.hidden&&!navigator.connection?.saveData&&!/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType||'');
 function prepare(event){
  const target=event.target.closest?.('button[data-view],button[data-operations-toggle],button[data-operations-view]');
  if(!target||!root.contains(target)||target.disabled||target.hidden||target.closest('[hidden]'))return;
  const href=resolve(target);if(!href||seen.has(href)||seen.size>=2||inFlight||!permitted()||queued===target)return;
  cancel();queued=target;
  timer=setTimeout(()=>{
   queued=null;if(!permitted()||!target.isConnected||target.closest('[hidden]')||inFlight||seen.has(href)||seen.size>=2)return;
   const url=new URL(href,location.origin);
   if(url.origin!==location.origin||!url.pathname.startsWith('/Teachers/')||!url.pathname.endsWith('.js'))return;
   seen.add(href);inFlight=true;
   const link=document.createElement('link');link.rel='prefetch';link.as='script';link.href=url.href;
   const done=()=>{inFlight=false};link.addEventListener('load',done,{once:true});link.addEventListener('error',done,{once:true});
   document.head.appendChild(link);
   setTimeout(done,8000);
  },180);
 }
 root.addEventListener('pointerover',prepare);root.addEventListener('focusin',prepare);
 root.addEventListener('pointerout',event=>{if(queued&&!queued.contains(event.relatedTarget))cancel()});
 root.addEventListener('focusout',event=>{if(queued&&!queued.contains(event.relatedTarget))cancel()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
}
