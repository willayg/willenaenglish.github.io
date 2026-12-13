/* One question component for all Exam Trap levels. Level callbacks own gameplay. */
(function(global){
'use strict';
const byId=id=>document.getElementById(id);
function mount(root=byId('quiz')){
 if(!root)throw new TypeError('Missing question panel');
 if(root.classList.contains('exam-question-panel'))return root;
 root.className='panel exam-question-panel';
 root.innerHTML='<h2 id="question" class="exam-question-text"></h2><div class="answers" id="answers"></div><p id="feedback" aria-live="polite"></p>';
 return root;
}
function renderAnswers(container,values,onAnswer){
 if(!container||typeof onAnswer!=='function')throw new TypeError('Invalid answer component');
 container.replaceChildren();
 for(const value of values){
  const button=document.createElement('button');
  button.type='button';button.textContent=value;
  global.ExamTrapEnglish?.option(button,value);
  button.onclick=()=>onAnswer(button,value);
  container.append(button);
 }
 global.ExamTrapEnglish?.finish(container);
}
function renderQuestion(prompt,values,onAnswer){
 mount();
 const question=byId('question'),feedback=byId('feedback');
 question.textContent=prompt;
 global.ExamTrapEnglish?.begin(question,prompt);
 feedback.className='';feedback.textContent='';
 renderAnswers(byId('answers'),values,onAnswer);
}
function setAnswersEnabled(enabled,container=byId('answers')){if(!container)return;for(const button of container.querySelectorAll('button'))button.disabled=!enabled;container.setAttribute('aria-disabled',String(!enabled))}
/* One persistent Skip button per mission world. Phases lease the callback. */
const skipControls=new WeakMap();
function claimSkip(onSkip,{label='Skip'}={}){
 const app=byId('app'),world=app?.querySelector('.world');if(!world)throw Error('Missing skip world');
 if(typeof onSkip!=='function')throw TypeError('Missing skip action');
 if(!byId('exam-skip-style')){const style=document.createElement('style');style.id='exam-skip-style';style.textContent=`
 .world>.exam-text-skip{position:absolute!important;z-index:21!important;right:12px!important;bottom:12px!important;top:auto!important;left:auto!important;min-height:44px;min-width:44px;padding:10px 16px!important;border:0!important;border-radius:0!important;background:transparent!important;box-shadow:none!important;color:#fff!important;font:600 14px system-ui,sans-serif!important;text-shadow:0 1px 4px #111,0 1px 8px #111;cursor:pointer;touch-action:manipulation;pointer-events:auto}
 .world>.exam-text-skip[hidden]{display:none!important}
 .world>.exam-text-skip:focus-visible{outline:2px solid #fff;outline-offset:2px}
 `;document.head.append(style)}
 let control=skipControls.get(world);
 if(!control){const button=document.createElement('button');button.type='button';button.id='exam-skip';button.className='exam-text-skip';button.hidden=true;world.append(button);control={button,owner:null};skipControls.set(world,control)}
 const owner={};control.owner=owner;const button=control.button;button.textContent='Skip';button.setAttribute('aria-label',label);button.hidden=false;
 const release=()=>{if(control.owner!==owner)return false;control.owner=null;button.hidden=true;button.onclick=null;return true};
 button.onclick=()=>{if(release())onSkip()};return release;
}
/* Canonical mission opening: one overlay, clock, skip and eased camera progress. */
const OPENING_MS=3800;
function introProgress(now,start){const t=Math.max(0,Math.min(1,(now-start)/OPENING_MS));return {t,s:t*t*(3-2*t)}}
function introPan(target,s,offset){return target+offset*(1-s)}
function busOpeningCamera(cw,ch,ratio,s){const viewHeight=620-170*s,zoom=Math.min(cw/(ratio<1?480:650),ch/viewHeight);return {zoom,x:Math.max(0,620*(1-s)-cw/zoom*.12),y:Math.max(-520,95-ch/zoom)}}
function introMeta(id){const q=global.ExamTrapStory?.stages?.[id]||global.ExamTrapCentral?.stages?.[id]||global.ExamTrapCentral?.previewStages?.[id];if(!q?.time||!q?.location)throw Error('Missing opening metadata: '+id);return q}
function openingTime(value){const [h,m]=value.split(':').map(Number);return String(h%12||12).padStart(2,'0')+':'+String(m).padStart(2,'0')+' '+(h<12?'AM':'PM')}
function createOpening(id,onDone){
 const q=introMeta(id),app=byId('app'),world=app.querySelector('.world');if(!world)throw Error('Missing opening world');
 if(!byId('exam-opening-style')){const style=document.createElement('style');style.id='exam-opening-style';style.textContent=`
 #app.exam-opening{height:100vh!important;height:100dvh!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;gap:0!important;display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;overflow:hidden!important}
 #app.exam-opening>header,#app.exam-opening #quiz,#app.exam-opening .progress,#app.exam-opening .bar,#app.exam-opening .route,#app.exam-opening #gameHud,#app.exam-opening #call{display:none!important}
 #app.exam-opening #playfield,#app.exam-opening #stage{grid-column:1!important;grid-row:1!important;min-width:0!important;min-height:0!important;display:grid!important;grid-template-rows:minmax(0,1fr)!important;gap:0!important}
 #app.exam-opening .world{position:relative!important;min-width:0!important;min-height:0!important;overflow:hidden!important;border:0!important;border-radius:0!important;background:#111b21}
 #app.exam-opening .world canvas{position:absolute;inset:0;width:100%;height:100%;aspect-ratio:auto;object-fit:contain;display:block}
 .exam-opening-title{position:absolute;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:space-between;padding:clamp(14px,4vw,42px);pointer-events:none;background:linear-gradient(0deg,#111a21aa,transparent 40%)}
 .exam-opening-title strong{display:block;font:950 clamp(25px,6vw,50px)/1.12 system-ui,sans-serif;letter-spacing:-.06em;color:#fff5d9}
 .exam-opening-title small{font:800 clamp(11px,1.8vw,16px)/1.4 system-ui,sans-serif;letter-spacing:.15em;color:#f3d9a1}
 `;document.head.append(style)}
 const overlay=document.createElement('div');overlay.className='exam-opening-title';overlay.innerHTML='<div><small></small><strong></strong></div>';overlay.querySelector('small').textContent=openingTime(q.time);overlay.querySelector('strong').textContent=q.location;world.append(overlay);app.classList.add('exam-opening');const start=performance.now();let active=true,releaseSkip=()=>{};
 function cancel(){if(!active)return false;active=false;releaseSkip();overlay.remove();app.classList.remove('exam-opening');return true}
 function finish(){if(cancel())onDone()}
 releaseSkip=claimSkip(finish,{label:'Skip opening'});
 return {frame:now=>introProgress(now,start),finish,cancel};
}
// Canonical canvas bubble. Scene owns speaker position; UI owns wrapping and drawing.
function speechBubble(c,x,y,message,opts={}){
 const size=opts.fontSize||14,pad=10,gap=size+5,bounds=opts.bounds,limit=Math.max(30,Math.min(opts.maxWidth||320,bounds?bounds.width-10:Infinity));
 const clamp=(n,a,b)=>Math.max(a,Math.min(Math.max(a,b),n));
 c.save();try{c.globalAlpha*=opts.alpha??1;c.font='bold '+size+'px system-ui,sans-serif';
 const lines=[];for(const source of Array.isArray(message)?message:[String(message||'')]){
 let line='';for(const word of String(source).split(/\s+/)){const next=line?line+' '+word:word;if(c.measureText(next).width<=limit-2*pad){line=next;continue}if(line)lines.push(line);line='';for(const ch of Array.from(word)){if(line&&c.measureText(line+ch).width>limit-2*pad){lines.push(line);line=''}line+=ch}}if(line)lines.push(line)}
 if(!lines.length)return;
 const w=Math.min(limit,Math.max(60,...lines.map(s=>c.measureText(s).width+2*pad))),h=lines.length*gap+2*pad-4;
 let left=x-w/2,top=y-h-8;
 if(bounds){left=clamp(left,bounds.x+5,bounds.x+bounds.width-w-5);top=clamp(top,bounds.y+5,bounds.y+bounds.height-h-12)}
 const tail=clamp(x,left+10,left+w-10),rr=5;
 c.fillStyle='#fff0d6';c.strokeStyle='#51404b';c.lineWidth=1.5;
 c.beginPath();c.moveTo(left+rr,top);c.lineTo(left+w-rr,top);c.quadraticCurveTo(left+w,top,left+w,top+rr);c.lineTo(left+w,top+h-rr);c.quadraticCurveTo(left+w,top+h,left+w-rr,top+h);c.lineTo(tail+6,top+h);c.lineTo(tail,top+h+8);c.lineTo(tail-6,top+h);c.lineTo(left+rr,top+h);c.quadraticCurveTo(left,top+h,left,top+h-rr);c.lineTo(left,top+rr);c.quadraticCurveTo(left,top,left+rr,top);c.closePath();c.fill();c.stroke();
 c.fillStyle='#3e3944';c.textAlign='center';c.textBaseline='middle';lines.forEach((s,i)=>c.fillText(s,left+w/2,top+pad+size/2-2+i*gap,w-2*pad));
 return {left,top,width:w,height:h,lines};
 }finally{c.restore()}
}
global.ExamTrapUI=Object.freeze({speechBubble,mount,renderQuestion,renderAnswers,setAnswersEnabled,introProgress,introPan,busOpeningCamera,createOpening,openingTime,claimSkip});
})(window);
