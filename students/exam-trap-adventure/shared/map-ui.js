/* Shared district map components. Coordinates, artwork and progression adapters belong to districts. */
(function(g){'use strict';
const NS='http://www.w3.org/2000/svg',colors=Object.freeze({'예린':'#cf477e','지훈':'#227bd4'});
function el(tag,attrs={},parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n}
function txt(parent,attrs,value){const t=el('text',attrs,parent);t.textContent=value;return t}
// Draw a rotating accent outside the stationary, readable mission badge.
function nextRing(parent,r){return el('circle',{class:'et-next-ring',r,pathLength:100,'aria-hidden':'true','pointer-events':'none'},parent)}
function marker(root,{x,y,name,who,scale=1,status='open',lines,ariaLabel}){
 root.classList.add('mission','et-map-marker');root.setAttribute('data-route',who);
 if(ariaLabel)root.setAttribute('aria-label',ariaLabel);
 const old=root.querySelector('.label');if(old)old.remove();
 const b=el('g',{class:'label',transform:scale===1?'translate('+x+' '+y+')':'translate('+x+' '+y+') scale('+scale+')'},root);
 el('circle',{class:'badge-outer',r:54},b);el('circle',{class:'sign',r:47},b);nextRing(b,59);
 const lock=el('g',{class:'badge-lock',transform:'translate(0 -17)','aria-hidden':'true'},b);
 el('path',{d:'M-6-2v-5a6 6 0 0 1 12 0v5',fill:'none',stroke:'currentColor','stroke-width':3.5},lock);
 el('rect',{x:-11,y:-3,width:22,height:17,rx:3,fill:'currentColor'},lock);
 el('path',{d:'M0 3v5',stroke:'#626a70','stroke-width':2.5,'stroke-linecap':'round'},lock);
 const title=txt(b,{x:0,y:0,'text-anchor':'middle','dominant-baseline':'central',class:'mission-title'},'');
 const arr=lines||[name];if(arr.length>1){for(let i=0;i<arr.length;i++){const t=el('tspan',{x:0,dy:i===0?-9:18},title);t.textContent=arr[i]}}else title.textContent=name;
 const tag=el('g',{class:'route-name-tag','aria-hidden':'true'},b);el('rect',{x:-32,y:-65,width:64,height:23,rx:11.5},tag);txt(tag,{x:0,y:-53.5,'text-anchor':'middle','dominant-baseline':'central'},who);
 root.dataset.mapX=x;root.dataset.mapY=y;setStatus(root,status);return root
}
function setStatus(root,status){for(const v of ['open','next','done','locked'])root.classList.toggle('story-'+v,v===status);const title=root.querySelector('.mission-title');if(title)title.setAttribute('y',status==='locked'?13:0);}
function exit(root,{x,y,name,caption='',direction='right',scale=1,open=true,recommended=false}){
 root.classList.add('journey-exit','et-map-exit');root.classList.toggle('is-open',open);root.querySelector('g')?.remove();
 const b=el('g',{transform:'translate('+x+' '+y+') scale('+scale+')'},root);el('circle',{r:57,fill:'#26343e',opacity:.6},b);el('circle',{class:'exit-ring',r:51},b);nextRing(b,59);setRecommended(root,recommended);
 if(direction)el('path',{class:'exit-icon',d:direction==='left'?'M19-15 H-19 M-10-24 L-19-15 -10-6':'M-19-15 H19 M10-24 L19-15 10-6'},b);txt(b,direction?{class:'exit-title',y:17}:{class:'exit-title',y:0,'dominant-baseline':'central'},name);if(caption)txt(b,{class:'exit-caption',y:77},caption);return root
}
function setRecommended(root,on){root.classList.toggle('is-recommended',!!on)}
function route(parent,{d,who,id,cleared=true}){el('path',{class:'journey-link-shadow',d},parent);return el('path',{class:'journey-link'+(cleared?' is-cleared':''),d,style:'--link:'+colors[who],...(id?{id}:{})},parent)}
function progress(node,done,total,suffix=''){if(node)node.textContent=done+' / '+total+' 완료'+suffix}
function controls(parent){parent.replaceChildren();for(const [id,label,symbol] of [['minus','Zoom out','−'],['plus','Zoom in','+'],['fit','Fit map','⛶']]){const b=document.createElement('button');b.type='button';b.id=id;b.className='et-map-control';b.setAttribute('aria-label',label);b.textContent=symbol;parent.append(b)}}
function camera({svg,vp,W,H,initialWidth,initialCenter,maxWidth=3600,fitInitially=false,pinchEnabled=false,initialScale=.85}){
 let width=0,fitMode=false,gesture=null,suppressClick=0,pinchFrame=0,panFrame=0;
 let moving=false,resumeSvg=false,idleTimer=0;
 const pointers=new Map(),nativePan=!pinchEnabled;
 // Let the browser scroll the large SVG on touch; keep manual mouse/pen dragging.
 vp.style.touchAction=nativePan?'pan-x pan-y':'none';
 vp.style.overscrollBehavior='contain';
 vp.addEventListener('dragstart',e=>e.preventDefault());
 function pauseMapPaint(){
  clearTimeout(idleTimer);
  if(moving)return;
  moving=true;vp.classList.add('et-map-moving');
  try{if(svg.pauseAnimations&&svg.animationsPaused?.()!==true){svg.pauseAnimations();resumeSvg=true}}catch(_){}
 }
 function resumeAfterScroll(){
  clearTimeout(idleTimer);idleTimer=setTimeout(()=>{
   moving=false;vp.classList.remove('et-map-moving');
   if(resumeSvg){try{svg.unpauseAnimations?.()}catch(_){}resumeSvg=false}
  },140);
 }
 if(nativePan)vp.addEventListener('scroll',()=>{if(moving)resumeAfterScroll()},{passive:true});
 function drawPan(){
  panFrame=0;const p=gesture;if(p?.kind!=='pan'||!p.moved)return;
  vp.scrollLeft=p.targetLeft;vp.scrollTop=p.targetTop;
 }
 function flushPan(){if(panFrame){g.cancelAnimationFrame(panFrame);drawPan()}}

 const min=()=>Math.max(1,Math.min(vp.clientWidth,vp.clientHeight*W/H));
 const clamp=n=>Math.max(min(),Math.min(Math.max(maxWidth,min()),n));
 function setWidth(n){width=Math.round(clamp(n));svg.style.width=width+'px';svg.style.height='auto'}
 function worldAt(x,y){const r=svg.getBoundingClientRect();return [(x-r.left)*W/Math.max(1,r.width),(y-r.top)*H/Math.max(1,r.height)]}
 function anchor(x,y,wx,wy){const r=svg.getBoundingClientRect();vp.scrollLeft+=r.left+wx*r.width/W-x;vp.scrollTop+=r.top+wy*r.height/H-y}
 function midpoint(){const r=vp.getBoundingClientRect();return [r.left+vp.clientWidth/2,r.top+vp.clientHeight/2]}
 function center(x,y){anchor(...midpoint(),x,y)}
 function fit(){fitMode=true;setWidth(min());vp.scrollLeft=0;vp.scrollTop=0}
 function zoom(f,x,y){if(x==null||y==null)[x,y]=midpoint();const w=worldAt(x,y);fitMode=false;setWidth(width*f);anchor(x,y,...w)}
 function open(){if(fitInitially){fit();return}setWidth((initialWidth?initialWidth(vp):Math.max(vp.clientWidth,vp.clientHeight*W/H)*1.25)*initialScale);center(...(initialCenter||[W/2,H/2]))}
 open();
 document.getElementById('plus').onclick=()=>zoom(1.22);document.getElementById('minus').onclick=()=>zoom(1/1.22);document.getElementById('fit').onclick=fit;
 g.addEventListener('resize',()=>{if(fitMode)fit()});
 function pair(){const [a,b]=pointers.values();return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}}
 function capture(id){try{vp.setPointerCapture(id)}catch(_){}}
 // Pinch previews use one compositor transform per animation frame, with no SVG layout resize.
 function beginPinch(){
  const q=pair(),r=svg.getBoundingClientRect();
  gesture={kind:'pinch',distance:q.d,width,world:worldAt(q.x,q.y),left:r.left,top:r.top,rectWidth:r.width,rectHeight:r.height,minWidth:min(),latest:q};
  fitMode=false;suppressClick=performance.now()+400;vp.classList.add('dragging','et-map-pinching');
  svg.style.transformOrigin='0 0';svg.style.willChange='transform';
  try{if(svg.pauseAnimations){gesture.wasPaused=svg.animationsPaused?.()===true;if(!gesture.wasPaused)svg.pauseAnimations()}}catch(_){}
  for(const id of pointers.keys())capture(id)
 }
 function targetWidth(p){return Math.max(p.minWidth,Math.min(Math.max(maxWidth,p.minWidth),p.width*p.latest.d/p.distance))}
 function drawPinch(){
  pinchFrame=0;const p=gesture;if(p?.kind!=='pinch')return;
  const q=p.latest,k=targetWidth(p)/p.width;
  const dx=q.x-p.left-p.world[0]*p.rectWidth/W*k,dy=q.y-p.top-p.world[1]*p.rectHeight/H*k;
  svg.style.transform='translate3d('+dx+'px,'+dy+'px,0) scale('+k+')';
 }
 function finishPinch(p){
  if(pinchFrame){g.cancelAnimationFrame(pinchFrame);pinchFrame=0}
  const q=p.latest,n=targetWidth(p);
  svg.style.transform='';svg.style.transformOrigin='';svg.style.willChange='';
  setWidth(n);anchor(q.x,q.y,...p.world);
  vp.classList.remove('et-map-pinching');
  try{if(svg.unpauseAnimations&&!p.wasPaused)svg.unpauseAnimations()}catch(_){}
 }
 vp.addEventListener('pointerdown',e=>{
  if(nativePan&&e.pointerType==='touch'){pauseMapPaint();return}
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(pointers.size>=2)return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===2){flushPan();if(pinchEnabled){beginPinch()}else{gesture={kind:'blocked'};suppressClick=performance.now()+400;vp.classList.remove('dragging');for(const id of pointers.keys())capture(id)}return}
  gesture={kind:'pan',id:e.pointerId,x:e.clientX,y:e.clientY,left:vp.scrollLeft,top:vp.scrollTop,moved:false};
 });
 g.addEventListener('pointermove',e=>{
  if(!pointers.has(e.pointerId))return;
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(gesture?.kind==='pinch'&&pointers.size===2){
   gesture.latest=pair();if(!pinchFrame)pinchFrame=g.requestAnimationFrame(drawPinch);suppressClick=performance.now()+400;e.preventDefault();return
  }
  if(gesture?.kind!=='pan'||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(Math.hypot(dx,dy)>5&&!gesture.moved){gesture.moved=true;fitMode=false;vp.classList.add('dragging');if(nativePan)pauseMapPaint();capture(e.pointerId)}
  if(gesture.moved){
   gesture.targetLeft=gesture.left-dx;gesture.targetTop=gesture.top-dy;
   if(!panFrame)panFrame=g.requestAnimationFrame(drawPan);
   suppressClick=performance.now()+400;if(!nativePan)e.preventDefault()
  }
 },{passive:nativePan});
 function release(e){
  if(nativePan&&e.pointerType==='touch'){if(moving)resumeAfterScroll();return}
  if(!pointers.has(e.pointerId))return;
  flushPan();if(nativePan&&moving)resumeAfterScroll();
  const moved=gesture?.kind==='pinch'||gesture?.kind==='blocked'||gesture?.moved;
  if(gesture?.kind==='pinch')finishPinch(gesture);
  pointers.delete(e.pointerId);
  if(moved)suppressClick=performance.now()+400;
  if(pointers.size===1){if(gesture?.kind==='blocked')return;const [id,q]=pointers.entries().next().value;gesture={kind:'pan',id,x:q.x,y:q.y,left:vp.scrollLeft,top:vp.scrollTop,moved:true};return}
  gesture=null;vp.classList.remove('dragging')
 }
 g.addEventListener('pointerup',release);g.addEventListener('pointercancel',release);
 g.addEventListener('blur',()=>{flushPan();if(gesture?.kind==='pinch')finishPinch(gesture);gesture=null;pointers.clear();vp.classList.remove('dragging');if(moving)resumeAfterScroll()});
 vp.addEventListener('click',e=>{if(performance.now()<suppressClick){e.preventDefault();e.stopImmediatePropagation()}},true);
 vp.addEventListener('keydown',e=>{if(e.target!==vp)return;const delta={ArrowLeft:[-90,0],ArrowRight:[90,0],ArrowUp:[0,-90],ArrowDown:[0,90]}[e.key];if(delta){e.preventDefault();vp.scrollBy(...delta)}});
 vp.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();if(pinchEnabled)zoom(e.deltaY<0?1.12:1/1.12,e.clientX,e.clientY)}},{passive:false});
 return {center,fit,zoom}
}
g.ExamTrapMapUI=Object.freeze({colors,el,marker,setStatus,exit,setRecommended,route,progress,controls,camera});
})(window);