// Shared header and crystal-ring renderer used by Bunny Fox phonics adventures.
// The games own progress, navigation, speech and reward rules.
import {icon} from './icons.js?v=3';
const FULLSCREEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" focusable="false" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>';
const CRYSTAL='M0 -4.2L3 -1.8 3 1.8 0 4.2 -3 1.8 -3 -1.8Z';
const HEADPHONES='<g transform="translate(32 32) scale(1.5)" fill="none" stroke="var(--journey-ink)" stroke-width="2" stroke-linecap="round"><path d="M4 14v-2a8 8 0 0 1 16 0v2M18 19h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2h-1zM6 19H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h1z"/></g>';
export function ringMarkup(total,completed){
 const count=Math.max(1,Math.floor(total)||1),done=Math.max(0,Math.min(count,Math.floor(completed)||0));
 const dots=Array.from({length:count},(_,i)=>{const a=i*Math.PI*2/count-Math.PI/2,kind=i<done?'done':i===done?'current':'waiting';
 return '<path class="journey-crystal '+kind+'" d="'+CRYSTAL+'" transform="translate('+(50+39*Math.cos(a))+' '+(50+39*Math.sin(a))+') rotate('+(i*360/count)+')" stroke-width=".6"/>'}).join('');
 return '<svg viewBox="0 0 100 100" focusable="false" aria-hidden="true"><circle class="journey-ring-shell" cx="50" cy="50" r="48"/><circle class="journey-ring-center" cx="50" cy="50" r="29"/>'+dots+HEADPHONES+'</svg>';
}
export function bindJourneyHud({header,home,listenWrap,listen,chapters,utilities,mute,fullscreen,onListen,onStage,onHome,theme='woods'}){
 header.classList.add('journey-hud');header.dataset.journeyTheme=theme;
 home.classList.add('journey-control');listenWrap.classList.add('journey-center');
 listen.classList.add('journey-listen');chapters.classList.add('journey-stages');
 utilities.classList.add('journey-utilities');mute.classList.add('journey-control');
 fullscreen.classList.add('journey-control');home.innerHTML=icon('home');fullscreen.innerHTML=FULLSCREEN;
 if(onHome)home.onclick=onHome;
 listen.onclick=onListen;
 fullscreen.onclick=()=>{try{if(document.fullscreenElement)document.exitFullscreen()?.catch(()=>{});else document.documentElement.requestFullscreen?.()?.catch(()=>{})}catch{}};
 chapters.addEventListener('click',e=>{const b=e.target.closest('[data-stage]');if(b&&chapters.contains(b)){e.preventDefault();onStage?.(Number(b.dataset.stage))}});
 let last='';
 return {update({labels,stage,total,completed}){
 const progress=String(total)+':'+String(completed)+':'+String(stage)+':'+labels.join('|');
 if(progress===last)return;last=progress;
 listen.innerHTML=ringMarkup(total,completed);
 listen.setAttribute('aria-label','Listen again · '+completed+' of '+total+' complete');
 chapters.replaceChildren(...labels.map((title,i)=>{
 const b=document.createElement('button');b.type='button';b.dataset.stage=String(i+1);
 b.className=i<stage?'done':i===stage?'current':'';
 b.setAttribute('aria-label','Stage '+(i+1)+': '+title);if(i===stage)b.setAttribute('aria-current','step');
 b.textContent=String(i+1);return b;
 }));
 }};
}
