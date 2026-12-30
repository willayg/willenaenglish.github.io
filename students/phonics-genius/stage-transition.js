import {navigationEpoch,stageRoute} from './phonics-navigation.js?v=nav1';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function showStageSplash(stage,titleText,{reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,swap=null}={}){
 document.body.classList.add('stage-transition');
 const el=document.createElement('div');
 el.style.cssText='position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;pointer-events:none;background:radial-gradient(ellipse,#102a48aa,transparent 85%);opacity:1';
 const title=document.createElement('div');
 title.style.cssText='text-align:center;color:#fff3bc;text-shadow:0 3px 8px #10263c;font-weight:800;padding:1em 1.5em;background:linear-gradient(90deg,transparent,#153653ed 18%,#153653ed 82%,transparent);width:min(100%,720px);border-block:1px solid #ffe6a866';
 const label=document.createElement('div');label.textContent='STAGE '+stage;label.style.cssText='font-size:clamp(12px,3vmin,20px);letter-spacing:.25em;margin-bottom:.35em';
 const name=document.createElement('div');name.textContent=titleText;name.style.fontSize='clamp(26px,7vmin,60px)';
 title.append(label,name);el.append(title);document.body.append(el);
 try{if(swap){el.style.background='#102238';await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));await swap();el.style.transition='background 380ms';el.style.background='radial-gradient(ellipse,#102a48aa,transparent 85%)'}await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));await sleep(reduced?350:950);if(!reduced){el.style.transition='opacity 300ms';el.style.opacity='0';await sleep(320)}}finally{el.remove();document.body.classList.remove('stage-transition')}
}

export async function navigateStage(url){const epoch=navigationEpoch();const el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#102238;opacity:0;pointer-events:auto;transition:opacity 280ms';document.body.append(el);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));el.style.opacity='1';await sleep(310);if(epoch===navigationEpoch())stageRoute(url);else el.remove()}
