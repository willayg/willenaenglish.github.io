/* Shared game utilities. Level-specific rules and scene timing remain local. */
(function(global){'use strict';
function shuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function timerText(t){let s=Math.floor(t/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function fitCamera(state,isCinematic,stair,dt,encounter=null){
 const world=state.cv.parentElement;const w=world&&world.clientWidth||800,h=world&&world.clientHeight||450;
 const ratio=isCinematic?800/450:Math.max(.45,Math.min(3.4,w/h));
 const tablet=typeof window.matchMedia==='function'&&window.matchMedia("(min-width: 600px) and (min-height: 460px) and (pointer: coarse), (min-width: 600px) and (min-height: 460px) and (max-aspect-ratio: 3/2)").matches;
 const portrait=tablet?ratio<1.12:typeof window.matchMedia==='function'?window.matchMedia('(orientation: portrait)').matches:ratio<1.12;
 // Pull back in portrait so the player can see approaching enemies and the next landing.
 const portraitHeight=Math.max(stair?580:520,Math.min(650,390/ratio));
 const baseHeight=isCinematic?450:portrait?portraitHeight:stair?455:395;
 const encounterHeight=encounter?Math.min(portrait?900:590,(encounter.span+145)/ratio):0;
 const targetHeight=isCinematic?450:Math.max(baseHeight,encounterHeight);
 const key=(isCinematic?'movie':'game')+':'+w+':'+h;
 const resized=key!==state.viewKey;
 if(resized){state.viewKey=key;state.viewRatio=ratio;state.cameraHeight=isCinematic?450:state.cameraHeight;
  const dw=isCinematic?1200:Math.min(1500,Math.max(600,Math.round(w*1.5)));
  const dh=isCinematic?675:Math.round(dw/ratio);
  // Cap high-DPI backing pixels on tall phones, without changing aspect.
  const shrink=Math.min(1,1440/Math.max(dw,dh));state.cv.width=Math.max(1,Math.round(dw*shrink));state.cv.height=Math.max(1,Math.round(dh*shrink));
 }
 const oldW=state.VW,oldH=state.VH;
 const zoomRate=targetHeight>state.cameraHeight?10:3.7;
 state.cameraHeight=isCinematic?450:state.cameraHeight+(targetHeight-state.cameraHeight)*Math.min(1,dt*zoomRate);
 state.VH=isCinematic?450:state.cameraHeight;state.VW=isCinematic?800:state.VH*state.viewRatio;
 // Keep the same screen anchor through changes of zoom and aspect.
 if(!isCinematic&&!state.cameraSnap){state.camX-=(state.VW-oldW)*.5;state.camY-=(state.VH-oldH)*.76;}
 state.g.setTransform(state.cv.width/state.VW,0,0,state.cv.height/state.VH,0,0);state.g.imageSmoothingEnabled=false;
}
function makeQuestions(bank,kind){return (kind==='be'?shuffle(bank):bank).map(([prompt,correct,...wrong])=>({prompt,correct,options:shuffle(kind==='be'?(prompt.startsWith('___')?['Am','Is','Are']:['am','is','are']):[correct,...wrong])}));}
function accuracy(correct,errors){return Math.round(100*correct/Math.max(1,correct+errors))}
function answerState(container,button,ok){for(const b of container.children)b.disabled=true;button.classList.add(ok?'right':'wrong');}
function retry(container){for(const b of container.children){b.disabled=false;b.classList.remove('wrong')}}
function mountFinish(config){const root=document.getElementById('finish');const add=(tag,text,cls,id)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;if(id)el.id=id;root.append(el);return el};
add('div',config.label,'small');add('h1',config.title);add('p','','','result');if(config.message)add('p',config.message);if(config.reward){const el=add('p','','','rewardResult');el.style.cssText='color:#ffcf92;font-weight:800'}
const again=()=>add('button','PLAY AGAIN','primary','again');
if(!config.reward)again();for(const link of config.links){const a=add('a',link.text);a.setAttribute('href',link.href);a.style.cssText=link.style}if(config.reward)again();}
function finish(result,reward){document.getElementById('quiz').hidden=true;document.getElementById('finish').hidden=false;document.getElementById('result').textContent=result;if(reward!==undefined)document.getElementById('rewardResult').textContent=reward;}
global.ExamTrapCore=Object.freeze({shuffle,timerText,fitCamera,makeQuestions,accuracy,answerState,retry,mountFinish,finish});})(window);