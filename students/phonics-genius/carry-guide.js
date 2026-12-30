// One cue at a time on the authored platform graph, never teleporting.
export function carryGuideStep({on,x,y,target,links,enabled=()=>true,height}){
 if(!target)return null;
 if(on===target.id)return {...target,kind:target.kind||'pickup'};
 const queue=[[on,null]],seen=new Set([on]);
 while(queue.length){
  const [id,first]=queue.shift();
  for(const [a,b,ax,bx] of links){
   const step=a===id?{to:b,from:ax,x:bx}:b===id?{to:a,from:bx,x:ax}:null;
   if(!step||seen.has(step.to)||!enabled(step.to))continue;
   const initial=first||step;
   if(step.to===target.id)return {...initial,id:initial.to,y:height(initial.to,initial.x),kind:'jump'};
   seen.add(step.to);queue.push([step.to,initial]);
  }
 }
 return null;
}
// The guide is a separate touch target, never a label pasted over the
// object. Choose the nearest clear spot around it (including at screen edges).
export function carryGuideLayout({sx,sy,W,H,objectRadius=32,obstacles=[]}){
 const size=Math.max(82,Math.min(108,Math.min(W,H)*.13)),r=size*.5;
 const top=Math.min(145,H*.40),left=r+10,right=Math.max(left,W-r-10);
 const bottom=Math.max(top,H-r-13),gap=r+objectRadius+28;
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const directions=[-Math.PI/2,-Math.PI/4,-3*Math.PI/4,0,Math.PI,Math.PI/4,3*Math.PI/4,Math.PI/2];
 const blockers=[{x:sx,y:sy,r:objectRadius},...obstacles];
 let best=null;
 for(const d of directions){
  const px=clamp(sx+Math.cos(d)*gap,left,right),py=clamp(sy+Math.sin(d)*gap,top,bottom);
  const distance=Math.hypot(sx-px,sy-py);
  const overlap=blockers.reduce((cost,o)=>cost+Math.max(0,r+o.r+14-Math.hypot(o.x-px,o.y-py)),0);
  const targetOverlap=Math.max(0,r+objectRadius+18-distance);
  const score=targetOverlap*100+overlap*15+distance+(d===directions[0]?0:3);
  if(!best||score<best.score)best={px,py,score,direction:Math.atan2(sy-py,sx-px),radius:r+4}
 }
 return best;
}
export function createCarryGuide(onChoose,{container=document.body,variant='carry',id='carry-guide'}={}){
 const b=document.createElement('button');b.type='button';b.id=id;b.hidden=true;
 b.dataset.variant=variant;
 const cueLabel=variant==='journey'&&id==='carry-guide'?'다음!':'여기';
 b.innerHTML='<span class="guide-copy" lang="ko">'+cueLabel+'</span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v16h9L20 36 6 21h9z" fill="currentColor" stroke="#a63d80" stroke-width="1.4" stroke-linejoin="round"/></svg>';
 container.append(b);
 const style=document.createElement('style');style.textContent=`
 #carry-guide{--guide-size:clamp(82px,13vmin,108px);position:fixed;z-index:26;translate:-50% -50%;display:grid;place-items:center;width:var(--guide-size);height:var(--guide-size);padding:0;border:2px solid #ffd0ed;border-radius:50%;background:radial-gradient(circle at 50% 42%,#ffb9e373 0%,#ff83cd65 45%,#ed5baa4d 72%,#ff8ccd80 100%);box-shadow:inset 0 0 18px #ffc3ed91,0 0 18px #ff7fcbc9,0 0 38px #ff5ca86e;pointer-events:auto;touch-action:manipulation;color:#fff4fd;cursor:pointer;animation:carry-guide-shine 1.15s ease-in-out infinite alternate}
 #carry-guide[hidden]{display:none!important}#carry-guide:disabled{pointer-events:none;opacity:1}
 #carry-guide .guide-copy{font:700 clamp(24px,4.5vmin,30px)/1 "Noto Sans KR",system-ui,sans-serif;color:#fff7ff;text-shadow:0 1px 5px #752049,0 0 11px #ff8cd7;white-space:nowrap}
 #carry-guide svg{position:absolute;width:28px;height:28px;left:calc(50% + var(--arrow-x,0px));top:calc(50% + var(--arrow-y,44px));translate:-50% -50%;color:#ffd0ee;filter:drop-shadow(0 0 7px #ff89ce);transform:rotate(var(--guide-angle,0deg));pointer-events:none}
 /* The same glowing pink cue, positioned in a moving scene rather than
    fixed to the page. Animate one compositor-friendly ring, not shadows. */
 #carry-guide[data-variant="journey"]{position:absolute;left:0;top:0;translate:none;z-index:6;animation:none;--guide-size:clamp(82px,13vmin,108px);will-change:transform;box-shadow:inset 0 0 18px #ffc3ed91,0 0 18px #ff7fcbc9,0 0 33px #ff5ca865}
 #carry-guide[data-variant="journey"]::before{content:'';position:absolute;inset:-4px;border:1.5px solid #ffd3ee99;border-radius:50%;pointer-events:none;animation:journey-guide-pulse 1.15s ease-in-out infinite alternate}
 @keyframes journey-guide-pulse{from{transform:scale(.96);opacity:.42}to{transform:scale(1.07);opacity:.9}}
 @media(prefers-reduced-motion:reduce){#carry-guide[data-variant="journey"]::before{animation:none!important}}
 @keyframes carry-guide-shine{from{scale:.96;box-shadow:inset 0 0 14px #ffc3ed71,0 0 15px #ff7fcb94,0 0 28px #ff5ca865}to{scale:1.055;box-shadow:inset 0 0 20px #ffc3edb1,0 0 26px #ff7fcbe0,0 0 44px #ff5ca88e}}
 .carry-return{position:fixed!important;z-index:29;right:max(12px,env(safe-area-inset-right));bottom:max(13px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:9px;min-height:55px;padding:9px 17px;border:2px solid #ffeac0!important;border-radius:28px!important;background:linear-gradient(135deg,#fff0b1,#e7b777)!important;color:#294454!important;box-shadow:0 4px #765e4e,0 0 22px #ffdf9a85!important;font:700 clamp(13px,3.6vw,17px) Poppins,sans-serif;pointer-events:auto;touch-action:manipulation;cursor:pointer}
 .carry-return[hidden]{display:none!important}.carry-return:disabled{opacity:.78}.carry-return svg{width:30px;height:30px;flex:0 0 auto}
 .carry-return span{display:block!important;white-space:nowrap}.carry-return.first{animation:carry-return-pulse 1.1s ease-in-out infinite alternate}
 @keyframes carry-return-pulse{to{box-shadow:0 4px #765e4e,0 0 35px #ffe2a7ed!important;transform:scale(1.045)}}
 body.word-hunt header #home,body.block-hunt header #home{display:flex!important;gap:3px;align-items:center;justify-content:center;min-width:64px;width:auto!important;height:44px;padding:5px 9px;border-radius:20px;background:#233c52f4;color:#edf7ff;border:1px solid #b9e8e3;font:600 12px Poppins,sans-serif}
 body.word-hunt header #home svg,body.block-hunt header #home svg{width:21px;height:21px;flex:0 0 auto}
 @media(max-width:400px){.carry-return{min-height:52px;padding:7px 11px}.carry-return svg{width:27px;height:27px}}
 @media(prefers-reduced-motion:reduce){#carry-guide,.carry-return.first{animation:none!important}}
 `;if(id!=='carry-guide')style.textContent=style.textContent.replaceAll('#carry-guide','#'+id);document.head.append(style);
 let step=null;
 b.onclick=()=>{if(step)onChoose(step)};
 const identify=(next,copy,ko,disabled)=>{step=next;if(b.hidden)b.hidden=false;if(b.disabled!==disabled)b.disabled=disabled;if(b.dataset.destination!==String(next.id))b.dataset.destination=next.id;if(b.dataset.action!==next.kind)b.dataset.action=next.kind;if(b.dataset.target!==String(next.x))b.dataset.target=String(next.x);const accessible=copy+' — '+ko;if(b.getAttribute('aria-label')!==accessible)b.setAttribute('aria-label',accessible)};
 function setArrow(direction,radius){const angle=direction*180/Math.PI-90,props={'--guide-angle':angle.toFixed(2)+'deg','--arrow-x':(Math.cos(direction)*radius).toFixed(2)+'px','--arrow-y':(Math.sin(direction)*radius).toFixed(2)+'px'};for(const [k,v] of Object.entries(props))if(b.style.getPropertyValue(k)!==v)b.style.setProperty(k,v)}
 return {hide(){step=null;if(!b.hidden)b.hidden=true},dispose(){step=null;b.remove();style.remove()},showAt({next,x,y,direction,copy,ko=cueLabel,radius=48,disabled=false}){identify(next,copy,ko,disabled);const transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0) translate(-50%,-50%)';if(b.style.transform!==transform)b.style.transform=transform;setArrow(direction,radius)},show({next,sx,sy,W,H,copy,ko,disabled=false,objectRadius,obstacles}){
   identify(next,copy,ko,disabled);
   const {px,py,direction,radius}=carryGuideLayout({sx,sy,W,H,objectRadius,obstacles});
   b.style.left=px+'px';b.style.top=py+'px';setArrow(direction,radius);

 }};
}

