/* Shared district map components. Coordinates, artwork and progression adapters belong to districts. */
(function(g){'use strict';
const NS='http://www.w3.org/2000/svg',colors=Object.freeze({'예린':'#cf477e','지훈':'#227bd4'});
function el(tag,attrs={},parent){const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(parent)parent.append(n);return n}
function txt(parent,attrs,value){const t=el('text',attrs,parent);t.textContent=value;return t}
function marker(root,{x,y,name,who,scale=1,status='open',lines,ariaLabel}){
 root.classList.add('mission','et-map-marker');root.setAttribute('data-route',who);
 if(ariaLabel)root.setAttribute('aria-label',ariaLabel);
 const old=root.querySelector('.label');if(old)old.remove();
 const b=el('g',{class:'label',transform:scale===1?'translate('+x+' '+y+')':'translate('+x+' '+y+') scale('+scale+')'},root);
 el('circle',{class:'badge-outer',r:54},b);el('circle',{class:'sign',r:47},b);
 const lock=el('g',{class:'badge-lock',transform:'translate(0 -17)','aria-hidden':'true'},b);
 el('path',{d:'M-6-2v-5a6 6 0 0 1 12 0v5',fill:'none',stroke:'currentColor','stroke-width':3.5},lock);
 el('rect',{x:-11,y:-3,width:22,height:17,rx:3,fill:'currentColor'},lock);
 el('path',{d:'M0 3v5',stroke:'#626a70','stroke-width':2.5,'stroke-linecap':'round'},lock);
 const title=txt(b,{x:0,y:0,'text-anchor':'middle','dominant-baseline':'central',class:'mission-title'},'');
 const arr=lines||[name];if(arr.length>1){for(let i=0;i<arr.length;i++){const t=el('tspan',{x:0,dy:i===0?-9:18},title);t.textContent=arr[i]}}else title.textContent=name;
 txt(b,{x:0,y:-24,'text-anchor':'middle',class:'status-mark'},'✓');
 const tag=el('g',{class:'route-name-tag','aria-hidden':'true'},b);el('rect',{x:-32,y:-65,width:64,height:23,rx:11.5},tag);txt(tag,{x:0,y:-53.5,'text-anchor':'middle','dominant-baseline':'central'},who);
 root.dataset.mapX=x;root.dataset.mapY=y;setStatus(root,status);return root
}
function setStatus(root,status){for(const v of ['open','next','done','locked'])root.classList.toggle('story-'+v,v===status);const title=root.querySelector('.mission-title');if(title)title.setAttribute('y',status==='locked'?13:status==='done'?9:0);}
function exit(root,{x,y,name,caption='',direction='right',scale=1,open=true}){
 root.classList.add('journey-exit','et-map-exit');root.classList.toggle('is-open',open);root.querySelector('g')?.remove();
 const b=el('g',{transform:'translate('+x+' '+y+') scale('+scale+')'},root);el('circle',{r:57,fill:'#26343e',opacity:.6},b);el('circle',{class:'exit-ring',r:51},b);
 el('path',{class:'exit-icon',d:direction==='left'?'M19-15 H-19 M-10-24 L-19-15 -10-6':'M-19-15 H19 M10-24 L19-15 10-6'},b);txt(b,{class:'exit-title',y:17},name);if(caption)txt(b,{class:'exit-caption',y:77},caption);return root
}
function route(parent,{d,who,id,cleared=true}){el('path',{class:'journey-link-shadow',d},parent);return el('path',{class:'journey-link'+(cleared?' is-cleared':''),d,style:'--link:'+colors[who],...(id?{id}:{})},parent)}
function progress(node,done,total,suffix=''){if(node)node.textContent=done+' / '+total+' 완료'+suffix}
function controls(parent){parent.replaceChildren();for(const [id,label,symbol] of [['minus','Zoom out','−'],['plus','Zoom in','+'],['fit','Fit map','⛶']]){const b=document.createElement('button');b.type='button';b.id=id;b.className='et-map-control';b.setAttribute('aria-label',label);b.textContent=symbol;parent.append(b)}}
function camera({svg,vp,W,H,initialWidth,initialCenter,maxWidth=3600,fitInitially=false}){
 let width=0,fitMode=false,drag=null,suppressClick=0;
 const min=()=>Math.min(vp.clientWidth,vp.clientHeight*W/H);
 function setWidth(n){width=Math.round(n);svg.style.width=width+'px';svg.style.height='auto'}
 function center(x,y){vp.scrollLeft=x/W*width-vp.clientWidth/2;vp.scrollTop=y/W*width-vp.clientHeight/2}
 function fit(){fitMode=true;setWidth(min());vp.scrollLeft=0;vp.scrollTop=0}
 function zoom(f){const old=width||min(),cx=(vp.scrollLeft+vp.clientWidth/2)/old,cy=(vp.scrollTop+vp.clientHeight/2)/(old*H/W);fitMode=false;setWidth(Math.max(min(),Math.min(maxWidth,old*f)));center(cx*W,cy*H)}
 if(fitInitially)fit();else{setWidth(initialWidth?initialWidth(vp):min());if(initialCenter)center(...initialCenter)}
 document.getElementById('plus').onclick=()=>zoom(1.22);document.getElementById('minus').onclick=()=>zoom(1/1.22);document.getElementById('fit').onclick=fit;
 g.addEventListener('resize',()=>{if(fitMode)fit()});
 vp.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:vp.scrollLeft,top:vp.scrollTop,moved:false}});
 g.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5&&!drag.moved){drag.moved=true;vp.classList.add('dragging');vp.setPointerCapture(e.pointerId)}if(drag.moved){vp.scrollLeft=drag.left-dx;vp.scrollTop=drag.top-dy;e.preventDefault()}},{passive:false});
 function release(e){if(!drag||e.pointerId!==drag.id)return;if(drag.moved)suppressClick=performance.now()+350;drag=null;vp.classList.remove('dragging')}
 g.addEventListener('pointerup',release);g.addEventListener('pointercancel',release);
 vp.addEventListener('click',e=>{if(performance.now()<suppressClick){e.preventDefault();e.stopPropagation()}},true);
 vp.addEventListener('keydown',e=>{if(e.target!==vp)return;const delta={ArrowLeft:[-90,0],ArrowRight:[90,0],ArrowUp:[0,-90],ArrowDown:[0,90]}[e.key];if(delta){e.preventDefault();vp.scrollBy(...delta)}});
 vp.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(e.deltaY<0?1.12:1/1.12)}},{passive:false});
 return {center,fit,zoom}
}
g.ExamTrapMapUI=Object.freeze({colors,el,marker,setStatus,exit,route,progress,controls,camera});
})(window);