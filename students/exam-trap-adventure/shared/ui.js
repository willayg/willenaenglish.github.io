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
/* Canonical mission opening: one overlay, clock, skip and eased camera progress. */
const OPENING_MS=3800;
function introProgress(now,start){const t=Math.max(0,Math.min(1,(now-start)/OPENING_MS));return {t,s:t*t*(3-2*t)}}
function introPan(target,s,offset){return target+offset*(1-s)}
function busOpeningCamera(cw,ch,ratio,s){const viewHeight=620-170*s,zoom=Math.min(cw/(ratio<1?480:650),ch/viewHeight);return {zoom,x:Math.max(0,620*(1-s)-cw/zoom*.12),y:Math.max(-520,95-ch/zoom)}}
function introMeta(id){const q=global.ExamTrapStory?.stages?.[id]||global.ExamTrapCentral?.stages?.[id];if(!q?.time||!q?.location)throw Error('Missing opening metadata: '+id);return q}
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
 .exam-opening-title button{align-self:flex-end;pointer-events:auto;background:transparent!important;box-shadow:none!important;border:0!important;color:#fff;font:500 13px system-ui,sans-serif;min-height:44px;padding:10px;cursor:pointer}
 `;document.head.append(style)}
 const overlay=document.createElement('div');overlay.className='exam-opening-title';overlay.innerHTML='<div><small></small><strong></strong></div><button type="button">Skip</button>';overlay.querySelector('small').textContent=openingTime(q.time);overlay.querySelector('strong').textContent=q.location;world.append(overlay);app.classList.add('exam-opening');const start=performance.now();let active=true;
 function cancel(){if(!active)return false;active=false;overlay.remove();app.classList.remove('exam-opening');return true}
 function finish(){if(cancel())onDone()}
 overlay.querySelector('button').onclick=finish;
 return {frame:now=>introProgress(now,start),finish,cancel};
}
global.ExamTrapUI=Object.freeze({mount,renderQuestion,renderAnswers,introProgress,introPan,busOpeningCamera,createOpening,openingTime});
})(window);
