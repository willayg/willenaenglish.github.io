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
export function createCarryGuide(onChoose){
 const b=document.createElement('button');b.type='button';b.id='carry-guide';b.hidden=true;
 b.innerHTML='<span class="guide-copy"><strong></strong><small lang="ko"></small></span><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5h10v16h9L20 36 6 21h9z" fill="currentColor" stroke="#123c4b" stroke-width="1.4" stroke-linejoin="round"/></svg>';
 document.body.append(b);
 const style=document.createElement('style');style.textContent=`
 #carry-guide{position:fixed;z-index:26;translate:-50% -50%;display:flex;flex-direction:column;align-items:center;gap:2px;background:transparent;border:0;padding:0;box-shadow:none;pointer-events:auto;touch-action:manipulation;color:#fff4b7;cursor:pointer}
 #carry-guide[hidden]{display:none!important}#carry-guide:disabled{pointer-events:none;opacity:1}
 #carry-guide .guide-copy{min-width:94px;white-space:nowrap;display:grid;gap:1px;padding:5px 9px;border:1.5px solid #fbe6a0;border-radius:13px;background:#183b50f5;color:#fff4cb;box-shadow:0 0 15px #ffd99280;font:600 13px Poppins,sans-serif;line-height:1.25;text-align:center}
 #carry-guide small{font:500 11px system-ui,sans-serif;color:#e6f7ee}
 #carry-guide svg{width:43px;height:43px;filter:drop-shadow(0 0 7px #ffdc7f);transform:rotate(var(--guide-angle,0deg));animation:carry-guide-shine 1s ease-in-out infinite alternate}
 @keyframes carry-guide-shine{from{opacity:.75;scale:.92}to{opacity:1;scale:1.07}}
 .carry-return{position:fixed!important;z-index:29;right:max(12px,env(safe-area-inset-right));bottom:max(13px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:9px;min-height:55px;padding:9px 17px;border:2px solid #ffeac0!important;border-radius:28px!important;background:linear-gradient(135deg,#fff0b1,#e7b777)!important;color:#294454!important;box-shadow:0 4px #765e4e,0 0 22px #ffdf9a85!important;font:700 clamp(13px,3.6vw,17px) Poppins,sans-serif;pointer-events:auto;touch-action:manipulation;cursor:pointer}
 .carry-return[hidden]{display:none!important}.carry-return:disabled{opacity:.78}.carry-return svg{width:30px;height:30px;flex:0 0 auto}
 .carry-return span{display:block!important;white-space:nowrap}.carry-return.first{animation:carry-return-pulse 1.1s ease-in-out infinite alternate}
 @keyframes carry-return-pulse{to{box-shadow:0 4px #765e4e,0 0 35px #ffe2a7ed!important;transform:scale(1.045)}}
 body.word-hunt header #home,body.block-hunt header #home{display:flex!important;gap:3px;align-items:center;justify-content:center;min-width:64px;width:auto!important;height:44px;padding:5px 9px;border-radius:20px;background:#233c52f4;color:#edf7ff;border:1px solid #b9e8e3;font:600 12px Poppins,sans-serif}
 body.word-hunt header #home svg,body.block-hunt header #home svg{width:21px;height:21px;flex:0 0 auto}
 @media(max-width:400px){.carry-return{min-height:52px;padding:7px 11px}.carry-return svg{width:27px;height:27px}}
 @media(prefers-reduced-motion:reduce){#carry-guide svg,.carry-return.first{animation:none!important}}
 `;document.head.append(style);
 let step=null;
 b.onclick=()=>{if(step)onChoose(step)};
 return {hide(){step=null;b.hidden=true},show({next,sx,sy,W,H,copy,ko,disabled=false}){
   step=next;b.hidden=false;b.disabled=disabled;b.dataset.action=next.kind;b.dataset.destination=next.id;b.dataset.target=String(next.x);
   const top=Math.min(145,H*.40),visible=sx>=58&&sx<=W-58&&sy>=top+67&&sy<=H-40;
   const px=Math.max(64,Math.min(W-64,sx)),py=Math.max(top,Math.min(H-105,visible?sy-67:sy));
   const angle=visible?0:Math.atan2(sy-py,sx-px)*180/Math.PI-90;
   b.style.left=px+'px';b.style.top=py+'px';b.style.setProperty('--guide-angle',angle+'deg');
   const title=b.querySelector('strong'),sub=b.querySelector('small');if(title.textContent!==copy)title.textContent=copy;if(sub.textContent!==ko)sub.textContent=ko;
   b.setAttribute('aria-label',copy+' — '+ko);
 }};
}
