/* Rotating cover art, selected once per entry and reused throughout the
   account boot and game navigation. No timers, no preloads for unchosen art. */
(function(){
 'use strict';
 if(globalThis.__phonicsOpening)return;
 const assets=[
  {name:'tree-dusk',file:'phonics-open-tree-dusk.webp',sky:'#414064',ground:'#244456'},
  {name:'journey-gorges',file:'phonics-open-journey-gorges.webp',sky:'#414064',ground:'#284557'},
  {name:'first-sound',file:'phonics-open-first-sound.webp',sky:'#23334c',ground:'#203e51'}
 ];
 const key='willena:phonics-opening-next:v2',current='willena:phonics-opening-current:v2',retain='willena:phonics-opening-retry:v2';
 const read=(which,k)=>{try{return globalThis[which].getItem(k)}catch{return null}};
 const write=(which,k,v)=>{try{globalThis[which].setItem(k,String(v))}catch{}};
 const remove=(which,k)=>{try{globalThis[which].removeItem(k)}catch{}};
 const slot=v=>v!==null&&/^[012]$/.test(v)?Number(v):-1;
 let internal=false;
 try{const r=new URL(document.referrer);internal=r.origin===location.origin&&(r.pathname.startsWith('/students/phonics-genius/')||r.pathname==='/students/phonics-genius'||/^\/students\/signin(?:\.html)?\/?$/.test(r.pathname))}catch{}
 const hub=/^\/students\/phonics-genius(?:\/index\.html)?\/?$/.test(location.pathname);
 const navigation=globalThis.performance?.getEntriesByType?.('navigation')?.[0]?.type;
 const preserveRetry=read('sessionStorage',retain)==='1';remove('sessionStorage',retain);
 const prior=slot(read('sessionStorage',current));
 const warm=hub&&(navigation==='reload'||navigation==='back_forward'||internal)&&Date.now()-Number(read('sessionStorage','willena:phonics-hub-ready:v1')||0)<1800000&&!preserveRetry;
 const sameLaunch=preserveRetry||warm||navigation==='back_forward'||(internal&&!(hub&&navigation==='reload'));
 let index;
 if(sameLaunch&&prior>=0){index=prior}
 else{
  const next=slot(read('localStorage',key));
  index=next>=0?next:prior>=0?(prior+1)%assets.length:0;
  write('localStorage',key,(index+1)%assets.length);
  write('sessionStorage',current,index)
 }
 const selected=assets[index];
 const media=globalThis.matchMedia?.('(min-aspect-ratio: 11/10)');
 let url=null,link=null;
 const root=document.documentElement;
 root.dataset.phonicsOpening=selected.name;if(warm)root.classList.add('pg-warm-opening');
 root.style.setProperty('--pg-opening-sky',selected.sky);
 root.style.setProperty('--pg-opening-ground',selected.ground);
 function refresh(){
  const wide=media?media.matches:globalThis.innerWidth/globalThis.innerHeight>=1.1;
  const file=wide?selected.file.replace('.webp','-wide.webp'):selected.file;
  const next='/students/phonics-genius/'+file;
  if(next===url)return;
  url=next;
  root.dataset.phonicsOpeningLayout=wide?'wide':'portrait';
  root.style.setProperty('--pg-opening-art','url("'+url+'")');
  if(!link){link=document.createElement('link');link.rel='preload';link.as='image';link.setAttribute('fetchpriority','high');link.setAttribute('data-phonics-opening-preload','');link.href=url;document.head.append(link)}
  else link.href=url;
 }
 if(!warm)refresh();else setTimeout(()=>{if(document.querySelector('[data-phonics-loading]:not(.pg-boot-leaving)')){refresh();root.classList.remove('pg-warm-opening')}},850);
 const reflow=()=>{if(document.querySelector('[data-phonics-loading]'))refresh()};
 if(media?.addEventListener)media.addEventListener('change',reflow);else media?.addListener?.(reflow);
 globalThis.__phonicsOpening=Object.freeze({name:selected.name,index,warm,markReady:()=>write('sessionStorage','willena:phonics-hub-ready:v1',Date.now()),get url(){return url},refresh,retainForRetry:()=>write('sessionStorage',retain,'1')});
})();
