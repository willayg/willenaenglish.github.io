// Pigfish Letter Hunt: a standalone child-safe adaptation of Royal Delivery's
// ocean.js touch-to-aim, damped swimming, mirrored Pigfish art, and jewel
// collision. Original ocean scenery from royal-delivery/index.html, jewel and
// giant kelp SVG artwork from royal-delivery/ocean.js. No royal quest sessions,
// assignments, student data or other production state are read or modified.
import { PIGFISH_ART } from '/students/free-talking-genius/character-art.js';

const OCEAN = "<svg class=\"pg-swim-scenery\" viewBox=\"0 0 800 450\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\"><defs><linearGradient id=\"pgSwimSea\" x2=\"0\" y2=\"1\"><stop stop-color=\"#4aa8b6\"/><stop offset=\"1\" stop-color=\"#17415a\"/></linearGradient><linearGradient id=\"pgSwimFloor\" x2=\"0\" y2=\"1\"><stop stop-color=\"#84aea1\"/><stop offset=\"1\" stop-color=\"#477c7c\"/></linearGradient></defs><rect width=\"800\" height=\"450\" fill=\"url(#pgSwimSea)\"/><g fill=\"#cbf5e5\" opacity=\".09\"><path d=\"M20 0h45l170 450H130zM255 0h40l160 450h-75zM560 0h35l150 450h-65z\"/></g><g fill=\"#29677b\" opacity=\".45\"><path d=\"M0 340V200Q55 120 110 200V340H85V210Q55 164 25 210V340zM170 340V150h28v190zM680 340V175h34v165zM720 340V215h31v125z\"/></g><path d=\"M0 358Q100 331 200 361T400 355T600 360T800 346V450H0Z\" fill=\"url(#pgSwimFloor)\" stroke=\"#366d78\" stroke-width=\"3\"/><g stroke=\"#326e69\" stroke-width=\"3\" fill=\"#589b82\"><path d=\"M45 389Q12 340 23 282Q48 319 51 371Q58 309 82 297Q93 348 65 389Z\"/><path d=\"M700 388Q671 330 688 283Q711 317 713 370Q724 315 744 302Q754 348 727 391Z\"/></g><g stroke=\"#e79aab\" stroke-width=\"10\" stroke-linecap=\"round\" fill=\"none\"><path d=\"M125 388V323M125 354Q100 349 98 325M125 364Q150 353 152 330\"/><path d=\"M774 394V346M774 371Q751 366 753 348\"/></g><g fill=\"#91b7ab\" stroke=\"#537f82\" stroke-width=\"3\"><path d=\"M202 400q18-38 46 0zM380 409q27-43 58 0zM640 416q17-28 38 0z\"/></g><g class=\"bubble\" fill=\"none\" stroke=\"#d7f8f4\" opacity=\".5\" stroke-width=\"2\"><circle cx=\"63\" cy=\"182\" r=\"7\"/><circle cx=\"91\" cy=\"150\" r=\"4\"/><circle cx=\"454\" cy=\"110\" r=\"6\"/><circle cx=\"730\" cy=\"230\" r=\"8\"/></g></svg>";
const JEWEL = "<svg viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M12 5H36L46 18L24 44L2 18Z\" fill=\"#63e9f3\" stroke=\"#e6ffff\" stroke-width=\"1.5\"/><path d=\"M12 5L17 18L24 44L2 18Z\" fill=\"#2596c4\"/><path d=\"M36 5L31 18L24 44L46 18Z\" fill=\"#167da9\"/><path d=\"M12 5H36L31 18H17Z\" fill=\"#c6ffff\"/><path d=\"M17 18H31L24 44Z\" fill=\"#72d9ed\"/><path d=\"M2 18H46M12 5L17 18M36 5L31 18\" fill=\"none\" stroke=\"#e6ffff\" stroke-opacity=\".7\"/></svg>";
const KELP = "<g><path fill=\"#286d70\" d=\"M48 100C22 80 74 58 40 32C19 15 48 8 44 0C83 22 44 42 70 63C90 81 56 90 58 100Z\"/><path fill=\"#42958a\" d=\"M48 100C6 80 37 57 12 36C43 40 53 61 35 80Z\"/><path fill=\"#62ad94\" d=\"M55 100C88 77 52 58 92 30C68 65 99 80 55 100Z\"/><path fill=\"none\" stroke=\"#9ac7a3\" stroke-width=\"1.2\" d=\"M53 98C28 78 78 60 48 32Q36 15 48 5\"/></g>";
const CSS = `
.pg-swim{width:100%;max-width:1120px;margin:0 auto;display:grid;gap:10px;color:#15374b;font:inherit;min-width:0;}
.pg-swim .pg-swim-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;min-width:0}
.pg-swim .pg-swim-title{display:flex;flex-direction:column;gap:3px;min-width:0}
.pg-swim .pg-swim-title h2{font-size:clamp(20px,4.5vw,30px);line-height:1.16;margin:0}
.pg-swim .pg-swim-title p{font-size:clamp(12px,2.8vw,15px);font-weight:650;margin:0;color:#31576e}
.pg-swim .pg-swim-listen{min-height:58px;min-width:120px;padding:8px 16px;display:flex;align-items:center;justify-content:center;gap:9px;border:0;border-radius:18px;background:#00677c;color:white;box-shadow:0 4px 0 #004a63;font-weight:800;font-size:18px;cursor:pointer;touch-action:manipulation}
.pg-swim .pg-swim-listen:hover{background:#087c91}
.pg-swim .pg-swim-listen svg{width:34px;height:34px;flex-shrink:0}
.pg-swim .pg-swim-listen.listening svg{animation:pgSwimPulse .75s ease-in-out infinite alternate}
.pg-swim .pg-swim-meter{display:flex;align-items:center;gap:7px;font-weight:850;color:#255167;}
.pg-swim .pg-swim-pips{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.pg-swim .pg-swim-pip{width:clamp(13px,3.2vw,23px);height:clamp(13px,3.2vw,23px);border:2px solid #7fb2bd;border-radius:50%;background:#f0feff;transition:background .25s,border-color .25s,transform .25s}
.pg-swim .pg-swim-pip.done{background:#ffcf54;border-color:#ac7219;transform:scale(1.08)}
.pg-swim .pg-swim-stage{position:relative;isolation:isolate;overflow:hidden;width:100%;height:clamp(315px,59dvh,680px);border-radius:24px;border:3px solid #74b9cc;background:linear-gradient(#66bad0,#1b4968);touch-action:none;user-select:none}
.pg-swim .pg-swim-stage:focus-visible,.pg-swim button:focus-visible{outline:4px solid #f39d44;outline-offset:3px;}
.pg-swim .pg-swim-scenery{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.pg-swim .pg-swim-kelp{position:absolute;bottom:-5%;height:37%;width:16%;transform-origin:center bottom;pointer-events:none;opacity:.8;animation:pgSwimKelp 4s ease-in-out infinite alternate}
.pg-swim .pg-swim-kelp:nth-child(odd){animation-direction:alternate-reverse}
.pg-swim .pg-swim-rays{position:absolute;inset:0;pointer-events:none;background:linear-gradient(69deg,transparent 9%,#c3f9ef26 9%,#c3f9ef08 19%,transparent 19%,transparent 36%,#c3f9ef20 36%,#c3f9ef08 47%,transparent 47%,transparent 67%,#c3f9ef24 67%,#c3f9ef07 78%,transparent 78%);animation:pgSwimRay 7s ease-in-out infinite alternate}
.pg-swim .pg-swim-bubble{position:absolute;bottom:3%;width:13px;height:13px;border:2px solid #d8f9fa9c;border-radius:50%;pointer-events:none;animation:pgSwimRise 10s linear infinite;animation-delay:var(--delay)}
.pg-swim .pg-swim-mark{width:25px;height:25px;border:2px solid #e3ffffb0;border-radius:50%;position:absolute;transform:translate(-50%,-50%);pointer-events:none;z-index:2}
.pg-swim .pg-swim-orb{position:absolute;z-index:4;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);height:clamp(70px,12vw,102px);width:clamp(70px,12vw,102px);padding:0;border:0;border-radius:50%;cursor:pointer;background:#cdf8ff16;touch-action:manipulation;color:#0d4058;filter:drop-shadow(0 0 10px #72edff80);}
.pg-swim .pg-swim-orb svg{width:96%;height:96%;pointer-events:none;}
.pg-swim .pg-swim-orb span{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-size:clamp(34px,7vw,49px);font-weight:900;line-height:1;text-shadow:0 1px 0 #d4fcff;pointer-events:none}
.pg-swim .pg-swim-orb:hover,.pg-swim .pg-swim-orb:focus-visible{filter:drop-shadow(0 0 10px #fff);background:#e5fbff2e}
.pg-swim .pg-swim-orb.miss{animation:pgSwimWiggle .5s ease}
.pg-swim .pg-swim-orb.collected{pointer-events:none;animation:pgSwimCollect .6s ease forwards}
.pg-swim .pg-swim-actor{position:absolute;z-index:6;width:clamp(82px,15vw,128px);height:clamp(82px,15vw,128px);transform:translate(-50%,-50%);pointer-events:none;filter:drop-shadow(0 5px 9px #103a5965);}
.pg-swim .pg-swim-face,.pg-swim .pg-swim-art,.pg-swim .pg-swim-art svg{width:100%;height:100%;display:block}
.pg-swim .pg-swim-art svg{overflow:visible}
.pg-swim .pg-swim-art .pf-talk-mouth{display:none}
.pg-swim .pg-swim-art .pf-float{animation:pgSwimBob 2s ease-in-out infinite}
.pg-swim .pg-swim-art .pf-tail{transform-origin:765px 550px;animation:pgSwimTail .45s ease-in-out infinite alternate}
.pg-swim .pg-swim-art .pf-front-fin{transform-origin:550px 590px;animation:pgSwimTail .65s ease-in-out infinite alternate-reverse}
.pg-swim .pg-swim-actor.moving .pf-tail{animation-duration:.22s}
.pg-swim .pg-swim-feedback{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:9;white-space:nowrap;max-width:95%;min-height:30px;padding:9px 17px;border-radius:999px;color:white;background:#102e44dd;font-weight:800;text-align:center;font-size:clamp(12px,3.3vw,16px);pointer-events:none}
.pg-swim .pg-swim-feedback.good{background:#1e6e4a}.pg-swim .pg-swim-feedback.try{background:#286080}
.pg-swim .pg-swim-avatar{display:inline-flex;width:33px;height:33px;align-items:center;justify-content:center;flex-shrink:0}
.pg-swim .pg-swim-avatar svg{width:100%;height:100%;display:block}
.pg-swim .pg-swim-star{position:absolute;z-index:8;pointer-events:none;color:#ffe682;font-size:35px;line-height:1;transform:translate(-50%,-50%);animation:pgSwimStar .72s ease-out forwards}
@keyframes pgSwimPulse{to{transform:scale(1.13)}}
@keyframes pgSwimKelp{from{transform:skewX(-5deg) rotate(-3deg)}to{transform:skewX(7deg) rotate(3deg)}}
@keyframes pgSwimRay{from{opacity:.62;transform:translateX(-3%) scale(1.1)}to{opacity:.95;transform:translateX(3%) scale(1.1)}}
@keyframes pgSwimRise{0%{transform:translateY(0);opacity:0}15%{opacity:.5}95%{opacity:.5}100%{transform:translate(27px,-610px);opacity:0}}
@keyframes pgSwimBob{0%,100%{transform:translateY(-14px)}50%{transform:translateY(14px)}}
@keyframes pgSwimTail{from{transform:rotate(-9deg)}to{transform:rotate(9deg)}}
@keyframes pgSwimWiggle{25%{transform:translate(-56%,-50%) rotate(-6deg)}75%{transform:translate(-44%,-50%) rotate(6deg)}}
@keyframes pgSwimCollect{to{transform:translate(-50%,-85%) scale(1.5);opacity:0}}
@keyframes pgSwimStar{to{transform:translate(-50%,-120%) scale(1.8);opacity:0}}
@media(max-height:560px) and (orientation:landscape){.pg-swim{gap:5px}.pg-swim .pg-swim-top h2{font-size:20px}.pg-swim .pg-swim-title p{display:none}.pg-swim .pg-swim-listen{min-height:44px;min-width:108px;font-size:16px;padding:5px 10px}.pg-swim .pg-swim-listen svg{width:27px;height:27px}.pg-swim .pg-swim-stage{height:clamp(205px,55dvh,310px)}.pg-swim .pg-swim-orb{width:65px;height:65px}.pg-swim .pg-swim-orb span{font-size:34px}.pg-swim .pg-swim-actor{width:76px;height:76px}}
@media(prefers-reduced-motion:reduce){.pg-swim *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const normLetter=l=>String(l??'').toLowerCase().replace(/[^a-z]/g,'').slice(0,1);

export function mountSwim(root,ctx){
 const letters=[...new Set((ctx.letters||['s','a','t','p']).map(normLetter).filter(Boolean))];
 if(!letters.length)letters.push('s','a','t','p');
 const rounds=[...shuffle(letters),...shuffle(letters)];
 // Avoid the same prompt twice in a row when crossing the two cycles.
 const mid=letters.length;if(mid>1&&rounds[mid]===rounds[mid-1]){[rounds[mid],rounds[mid+1]]=[rounds[mid+1],rounds[mid]];}
 const wrap=document.createElement('section');wrap.className='pg-swim';
 wrap.innerHTML=`<style>${CSS}</style><div class="pg-swim-top"><div class="pg-swim-title"><h2>Pigfish Letter Hunt</h2><p>Listen, then swim to the right jewel!</p></div><button class="pg-swim-listen" type="button" aria-label="Listen to the letter sound"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" stroke="none" d="M3 11h6l8-6v22l-8-6H3z"/><path d="M21 11q6 5 0 10m3-14q10 9 0 18"/></svg><span>Listen</span></button></div><div class="pg-swim-meter" aria-label="Jewel collection progress"><span class="pg-swim-avatar" aria-hidden="true"></span><span>💎 <span class="pg-swim-count">0 / ${rounds.length}</span></span><div class="pg-swim-pips" aria-hidden="true"></div></div><div class="pg-swim-stage" tabindex="0" role="region" aria-label="Underwater letter hunt. Tap the water or a letter jewel to swim there. Arrow keys move Pigfish.">${OCEAN}<div class="pg-swim-rays" aria-hidden="true"></div><div class="pg-swim-mark" hidden></div><div class="pg-swim-actor" aria-hidden="true"><div class="pg-swim-face"><div class="pg-swim-art">${PIGFISH_ART}</div></div></div><div class="pg-swim-feedback" role="status" aria-live="polite">🔊 Listen, then swim!</div></div>`;
 root.append(wrap);
 const get=s=>wrap.querySelector(s), stage=get('.pg-swim-stage'), actor=get('.pg-swim-actor'), face=get('.pg-swim-face'), marker=get('.pg-swim-mark'),feedback=get('.pg-swim-feedback'), listen=get('.pg-swim-listen'), pips=get('.pg-swim-pips'), count=get('.pg-swim-count');
 try{if(ctx.profile?.avatar&&ctx.renderAvatar)get('.pg-swim-avatar').innerHTML=ctx.renderAvatar(ctx.profile.avatar)||'';}catch{}
 for(let i=0;i<rounds.length;i++){const el=document.createElement('span');el.className='pg-swim-pip';pips.append(el);}
 // Reuse existing Royal Delivery's giant kelp artwork, scaled into a reef
 // where all four jewels remain visible to small children.
 for(const [left,height] of [[-3,39],[9,26],[76,29],[89,40]]){const el=document.createElement('div');el.className='pg-swim-kelp';el.style.left=left+'%';el.style.height=height+'%';el.innerHTML='<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">'+KELP+'</svg>';stage.prepend(el);el.style.zIndex='1';}
 for(let i=0;i<7;i++){const b=document.createElement('span');b.className='pg-swim-bubble';b.style.left=(9+i*13)+'%';b.style.setProperty('--delay',(-i*1.7)+'s');stage.append(b);}
 let round=0, items=[],x=.5,y=.72,vx=0,vy=0,faceDir=-1,tilt=0,last=0,raf=0,target=null,disposed=false,roundBusy=false,finished=false,audioBusy=false,pendingPrompt=false,activePointer=null;
 const keys=new Set(), timers=new Set(), listeners=[];
 const on=(obj,event,fn,options)=>{obj.addEventListener(event,fn,options);listeners.push(()=>obj.removeEventListener(event,fn,options));};
 const later=(fn,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(!disposed)fn();},ms);timers.add(id);return id;};
 function note(message,cls=''){feedback.textContent=message;feedback.className='pg-swim-feedback'+(cls?' '+cls:'');}
 function setMark(value){marker.hidden=!value;if(value){marker.style.left=(value.x*100)+'%';marker.style.top=(value.y*100)+'%';}}
 async function prompt(intro=false){
  if(disposed||finished)return;
  if(audioBusy){pendingPrompt=true;return;}
  audioBusy=true;const current=round;listen.classList.add('listening');listen.setAttribute('aria-busy','true');
  try{if(intro&&ctx.say)await ctx.say('Listen to the sound. Swim to the letter that makes that sound!');if(!disposed&&!finished&&current===round)await ctx.play(rounds[round]);}
  catch{if(!disposed&&!finished)note('🔊 Tap Listen to hear it again.');}
  finally{audioBusy=false;listen.classList.remove('listening');listen.removeAttribute('aria-busy');if(pendingPrompt&&!disposed&&!finished){pendingPrompt=false;prompt();}}
 }
 function displayChoices(){
  for(const item of items)item.el.remove();items=[];target=null;setMark(null);vx=vy=0;x=.5;y=.76;
  const w=Math.max(stage.clientWidth,1),h=Math.max(stage.clientHeight,1);
  // Four choices with large touch targets; vary arrangement each time.
  const n=Math.min(4,letters.length);
  const choices=shuffle([rounds[round],...shuffle(letters.filter(l=>l!==rounds[round])).slice(0,n-1)]);
  const slots=shuffle(n===1?[[.5,.38]]:n===2?[[.26,.37],[.74,.37]]:n===3?[[.25,.29],[.75,.29],[.5,.58]]:[[.24,.25],[.76,.25],[.24,.59],[.76,.59]]);
  const upper=round<mid;
  choices.forEach((letter,i)=>{
   const [cx,cy]=slots[i],el=document.createElement('button');el.type='button';el.className='pg-swim-orb';el.dataset.letter=letter;el.setAttribute('aria-label','Swim to '+(upper?letter.toUpperCase():letter));el.style.left=(cx*100)+'%';el.style.top=(cy*100)+'%';el.innerHTML=JEWEL+'<span></span>';el.lastElementChild.textContent=upper?letter.toUpperCase():letter;
   const item={letter,x:cx,y:cy,el,touching:false};items.push(item);stage.append(el);
  });
  actor.style.left=(x*100)+'%';actor.style.top=(y*100)+'%';roundBusy=false;note('🔊 Listen, then swim!');
 }
 function aimAt(e){
  if(roundBusy||finished)return;
  const jewel=e.target.closest?.('.pg-swim-orb');
  if(jewel&&stage.contains(jewel)){const item=items.find(i=>i.el===jewel);if(item){target={x:item.x,y:item.y};setMark(target);return;}}
  const r=stage.getBoundingClientRect();if(!r.width||!r.height)return;
  target={x:clamp((e.clientX-r.left)/r.width,.08,.92),y:clamp((e.clientY-r.top)/r.height,.10,.84)};
  setMark(target);
 }
 on(listen,'click',()=>prompt());
 on(stage,'pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;activePointer=e.pointerId;aimAt(e);});
 on(stage,'pointermove',e=>{if(e.pointerId===activePointer&&e.buttons===1&&!e.target.closest?.('.pg-swim-orb'))aimAt(e);});
 on(window,'pointerup',e=>{if(e.pointerId===activePointer)activePointer=null;});
 on(window,'pointercancel',e=>{if(e.pointerId===activePointer)activePointer=null;});
 on(stage,'click',e=>{if(e.detail!==0||roundBusy||finished)return;const jewel=e.target.closest?.('.pg-swim-orb');const item=items.find(i=>i.el===jewel);if(item){target={x:item.x,y:item.y};setMark(target);}});
 const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
 on(stage,'keydown',e=>{if(!dirs[e.key]||roundBusy||finished)return;e.preventDefault();keys.add(e.key);target=null;setMark(null);});
 on(window,'keyup',e=>keys.delete(e.key));on(window,'blur',()=>{keys.clear();activePointer=null;});
 function starBurst(item){
  const s=document.createElement('span');s.className='pg-swim-star';s.textContent='✦';s.style.left=(item.x*100)+'%';s.style.top=(item.y*100)+'%';stage.append(s);later(()=>s.remove(),770);
 }
 function collide(item){
  if(roundBusy||finished)return;
  target=null;setMark(null);vx=vy=0;keys.clear();
  if(item.letter!==rounds[round]){
   note('💙 Try another jewel.','try');item.el.classList.remove('miss');void item.el.offsetWidth;item.el.classList.add('miss');
   prompt();return;
  }
  roundBusy=true;item.el.classList.add('collected');item.el.disabled=true;starBurst(item);
  const done=round+1;count.textContent=done+' / '+rounds.length;pips.children[round]?.classList.add('done');
  note('⭐ You found it!','good');
  if(done===rounds.length){finished=true;pendingPrompt=false;note('🏆 All jewels found!','good');later(()=>ctx.complete(),850);return;}
  later(()=>{round=done;displayChoices();prompt();},700);
 }
 function tick(t){
  if(disposed)return;
  const dt=last?Math.min(.04,(t-last)/1000):0;last=t;
  const w=stage.clientWidth,h=stage.clientHeight;
  if(w>0&&h>0){
   if(!roundBusy&&!finished){
    let dx=0,dy=0;for(const k of keys){const d=dirs[k];if(d){dx+=d[0];dy+=d[1];}}
    if(dx||dy){const len=Math.hypot(dx,dy);dx/=len;dy/=len;}
    else if(target){const deltaX=(target.x-x)*w,deltaY=(target.y-y)*h,d=Math.hypot(deltaX,deltaY);if(d<10){x=target.x;y=target.y;target=null;setMark(null);vx=vy=0;}else{dx=deltaX/d;dy=deltaY/d;}}
    // Royal Delivery's exponential steering and velocity damping, adapted
    // from 4800x3200 coordinates to a responsive child-sized swimming field.
    const pace=clamp(Math.max(w,h)*.65,240,440),smooth=1-Math.exp(-7*dt);
    vx+=(dx*pace-vx)*smooth;vy+=(dy*pace-vy)*smooth;
    x=clamp(x+vx*dt/w,.08,.92);y=clamp(y+vy*dt/h,.10,.84);
    if(Math.abs(vx)>12)faceDir=vx>0?-1:1;
    const speed=Math.hypot(vx,vy),desired=speed>24?clamp(Math.atan2(vy,Math.abs(vx))*180/Math.PI*(-faceDir),-32,32):0;tilt+=(desired-tilt)*(1-Math.exp(-9*dt));
    actor.classList.toggle('moving',speed>18);
    face.style.transform='rotate('+tilt+'deg) scaleX('+faceDir+')';
    actor.style.left=(x*100)+'%';actor.style.top=(y*100)+'%';
    for(const item of items){const radius=clamp(item.el.offsetWidth*.34,20,32),inside=Math.hypot((x-item.x)*w,(y-item.y)*h)<radius,entered=inside&&!item.touching;item.touching=inside;if(entered){collide(item);break;}}
   }else{actor.classList.remove('moving');}
  }
  raf=requestAnimationFrame(tick);
 }
 displayChoices();raf=requestAnimationFrame(tick);void prompt(true);
 return ()=>{disposed=true;cancelAnimationFrame(raf);keys.clear();for(const id of timers)clearTimeout(id);timers.clear();for(const off of listeners)off();wrap.remove();};
}

