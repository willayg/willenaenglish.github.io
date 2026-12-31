// One ordered adventure route, shared by the tree, direct page entry and stage controls.
import {readPractice} from './achievement-ledger.js?v=account1';
export const ORDER=Object.freeze(['forest','river','short-a','short-e','short-i','short-o','short-u','frozen','long-a','long-i','long-o','long-u','bridge','tombs','echo-long','whisper','windcliff','alien','echo-review','lost-isles','roaring','dunes','sky']);
export const PREVIEW_CODE='bf-orchard-29p7m4k2';
const PREVIEW_SESSION='willena:phonics-test-session:v1';
export function testMode(){
 const q=new URLSearchParams(location.search);
 try{if(q.get('student')==='1'){sessionStorage.removeItem(PREVIEW_SESSION);return false}if(q.get('test')===PREVIEW_CODE){sessionStorage.setItem(PREVIEW_SESSION,PREVIEW_CODE);return true}const ref=document.referrer?new URL(document.referrer):null;if(ref&&ref.origin===location.origin&&ref.pathname.startsWith('/students/phonics-genius')&&sessionStorage.getItem(PREVIEW_SESSION)===PREVIEW_CODE)return true;sessionStorage.removeItem(PREVIEW_SESSION);return false}catch{return q.get('test')===PREVIEW_CODE}
}
export const isTest=()=>globalThis.__phonicsAccount?.preview===true;
export const MIN_PASS_STARS=3;
export function passedRealms(done=readPractice().worlds){
 const a=globalThis.__phonicsAccount;
 if(!a?.reward_eligible||a.preview)return done instanceof Set?[...done]:done;
 const j=globalThis.__phonicsJourney;
 if(j?.accountId===a.id&&j.minStars===MIN_PASS_STARS)return j.worlds;
 // Only a previous server-confirmed pass may be used if the connection fails.
 try{const saved=JSON.parse(localStorage.getItem('willena:phonics-passes:v1:'+a.id));if(saved?.minStars===MIN_PASS_STARS&&Array.isArray(saved.worlds))return saved.worlds}catch{}
 return [];
}
export function isRealmOpen(realm,done=readPractice().worlds,preview=isTest()){
 done=passedRealms(done);
 const i=ORDER.indexOf(realm);
 return i>=0&&(preview||ORDER.slice(0,i).every(r=>done instanceof Set?done.has(r):done.includes(r)));
}
export function stageOpen(realm,n,progress=readPractice(),preview=isTest()){
 if(!Number.isInteger(n)||n<1||n>5)return false;
 return preview||progress.worlds.includes(realm)||Array.from({length:n-1},(_,i)=>realm+':'+(i+1)).every(k=>progress.stages.includes(k));
}
export function firstIncompleteStage(realm,max=5,progress=readPractice()){if(isTest())return 1;for(let n=1;n<=max;n++){if(!progress.stages.includes(realm+':'+n))return n}return 1}
export function entryRealm(url){
 const p=url.pathname.split('/').filter(Boolean).pop()?.replace(/\.html$/,'')||'',q=url.searchParams;
 if(p==='phonics-genius'||p==='index')return null;
 if(p==='short-a')return 'short-'+(/[aeiou]/.test(q.get('v')||'')&&q.get('v')?.length===1?q.get('v'):'a');
 if(p==='crystal-lake')return 'long-'+(['a','i','o','u'].includes(q.get('vowel'))?q.get('vowel'):'a');
 if(p==='echo-temple')return q.get('route')==='review'?'echo-review':'echo-long';
 return ({'sound-awakening':'forest','forgotten-river':'river','frozen-awakening':'frozen','twin-vowel-islands':'bridge','fairy-light-tombs':'tombs','lost-isles':'lost-isles','whispering-woods':'whisper','windcliff-peaks':'windcliff','alien-sporelands':'alien','roaring-canyons':'roaring','shifting-dunes':'dunes','sky-kingdom':'sky'})[p]||'prototype';
}
export function guardEntry(){
 if(isTest())return true;
 const url=new URL(location.href), realm=entryRealm(url);
 if(!realm)return true;
 if(!isRealmOpen(realm)){location.replace('/students/phonics-genius/?temple=1&locked=1');return false}
 const q=url.searchParams,progress=readPractice();
 if(q.get('garden')==='1'&&!['long-a','long-i','long-o','long-u'].every(r=>progress.worlds.includes(r))){q.delete('garden')}
 if(q.get('explore')==='1'&&!progress.worlds.includes(realm))q.delete('explore');
 for(const k of ['qa','traceqa','ending','bridgeTest','words','letters','lock'])q.delete(k);
 if(realm==='lost-isles')q.delete('stage');
 if(q.has('stage')){
  const n=Number(q.get('stage'));
  const separate=['whisper','windcliff','echo-long','echo-review'].includes(realm);
  if(!stageOpen(realm,n,progress)||separate&&!progress.worlds.includes(realm)&&!progress.stages.includes(realm+':'+n))q.delete('stage');
 }
 if(url.href!==location.href){location.replace(url.href);return false}
 return true;
}
export function installStageGate(){
 if(isTest())return;
 const realm=entryRealm(new URL(location.href));if(!realm||realm==='prototype')return;
 const selector='.journey-stages button[data-stage], #wind-chapters button[data-stage], #stage-meter button[data-stage-jump], #meter button[data-stage]';
 const stage=b=>Number(b.dataset.stage||b.dataset.stageJump);
 const separate=['whisper','windcliff','echo-long','echo-review'].includes(realm);
 const allowed=b=>{const n=stage(b),progress=readPractice();return stageOpen(realm,n,progress)&&( !separate||progress.worlds.includes(realm)||progress.stages.includes(realm+':'+n))};
 function paint(){for(const b of document.querySelectorAll(selector)){const locked=!allowed(b),current=b.classList.contains('current')||b.getAttribute('aria-current')==='step';b.classList.toggle('phonics-stage-locked',locked&&!current);if(locked)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled')}}
 document.addEventListener('click',e=>{const b=e.target.closest?.(selector);if(b&&!allowed(b)){e.preventDefault();e.stopImmediatePropagation()}},true);
 const style=document.createElement('style');style.textContent='.phonics-stage-locked{opacity:.37!important;cursor:not-allowed!important;filter:saturate(.45)!important}';document.head.append(style);
 const observer=new MutationObserver(paint);
 // Only watch the tiny stage strips, not the animated game scene.
 for(const root of document.querySelectorAll('#stages,#stage-meter,#wind-chapters,#echo-stages,#meter'))observer.observe(root,{childList:true,subtree:true});
 paint();window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
}
