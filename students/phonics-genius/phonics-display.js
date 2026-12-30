// Shared, user-initiated fullscreen and scoped PWA registration for Phonics Genius.
const scope='/students/phonics-genius/';
const enterPath='M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5';
const exitPath='M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5';
const root=document.documentElement;
const appMode=matchMedia('(display-mode: fullscreen)');
const active=()=>Boolean(document.fullscreenElement||document.webkitFullscreenElement);
let registerOnce=false;
export function registerPhonicsApp(){
 if(registerOnce||!location.pathname.startsWith(scope)||!isSecureContext)return;
 registerOnce=true;
 if('serviceWorker' in navigator&&!document.querySelector('script[data-scope="'+scope+'"]')){
  navigator.serviceWorker.register(scope+'app-sw.js',{scope}).catch(e=>console.warn('Phonics Genius install setup:',e));
 }
}
export function bindPhonicsFullscreen(button){
 if(!button||button.dataset.phonicsFullscreen)return ()=>{};
 button.dataset.phonicsFullscreen='1';
 if(!document.getElementById('phonics-display-style')){
  const sheet=document.createElement('style');sheet.id='phonics-display-style';sheet.textContent='[data-phonics-fullscreen][hidden]{display:none!important}';document.head.append(sheet)
 }
 const enter=root.requestFullscreen||root.webkitRequestFullscreen;
 const leave=document.exitFullscreen||document.webkitExitFullscreen;
 let busy=false;
 function refresh(){
  const on=active(),installedFullscreen=appMode.matches&&!on;
  button.hidden=!(enter&&leave&&(document.fullscreenEnabled!==false||document.webkitFullscreenEnabled===true))||installedFullscreen;
  const label=on?'Exit fullscreen':'Enter fullscreen';
  button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(on));
  root.classList.toggle('game-fullscreen',on||installedFullscreen);
  button.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(on?exitPath:enterPath)+'"/></svg>';
 }
 async function toggle(event){
  event.preventDefault();event.stopImmediatePropagation();
  if(busy||button.hidden)return;busy=true;
  try{if(active())await leave.call(document);else if(root.requestFullscreen)await root.requestFullscreen({navigationUI:'hide'});else await enter.call(root)}
  catch{button.title='Fullscreen is unavailable in this browser'}
  finally{busy=false;refresh()}
 }
 // Capture replaces existing per-engine onclick handlers without double toggling.
 button.addEventListener('click',toggle,true);
 document.addEventListener('fullscreenchange',refresh);
 document.addEventListener('webkitfullscreenchange',refresh);
 appMode.addEventListener?.('change',refresh);
 window.addEventListener('pageshow',refresh);
 refresh();
 return ()=>{button.removeEventListener('click',toggle,true);document.removeEventListener('fullscreenchange',refresh);document.removeEventListener('webkitfullscreenchange',refresh);appMode.removeEventListener?.('change',refresh);window.removeEventListener('pageshow',refresh);delete button.dataset.phonicsFullscreen}
}
export function bindRealmFullscreen(){
 for(const button of document.querySelectorAll('#fullscreen,#forest-fullscreen,#wind-fullscreen,#echo-fullscreen')) bindPhonicsFullscreen(button);
}
