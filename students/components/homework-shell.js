/* Homework remains the parent page. All actual practice and progress stays in its owning app. */
(function(root){
'use strict';
const UUID=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const APP={'/students/vocab-study/':'word','/students/sentence-genius/':'sentence','/students/grammar-books/':'grammar','/students/writing-genius/':'writing','/students/free-talking-genius/':'talking'};
const GAME={'/students/bunny-fox/caves/':'word','/students/bunny-fox/spelling/':'word','/students/bunny-fox/':'sentence'};
const TITLES={word:'Word Genius',sentence:'Sentence Genius',grammar:'Grammar Genius',writing:'Writing Genius',talking:'Free Talking Genius'};
const BACK={word:'#vocabWordTestBack,#vocabBookBack,#vocabSessionHome,#vocabStudyClose,#vocabDone,#vocabSpellingTestDone,#vocabSpellingDone,#vocabSpeakingDone,#vocabFocusedHomeworkToolbar button',sentence:'#bookBack,#sessionBack,#sessionHome,#sentenceFinishBack,#sgFocusedHomeworkToolbar button',grammar:'#grammarBookBack,#grammarRoundBack,#grammarSessionHome,#grammarResultBack,#grammarResultHome,#grammarHomeworkIdentity button'};
const key=u=>u.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
function classify(url,origin,assignment,app){
 if(url.origin!==origin)return 'exit';
 const path=key(url),id=url.searchParams.get('pilot_homework');
 if(id!==assignment)return 'exit';
 if(APP[path]===app)return 'app';
 if(GAME[path]===app&&UUID.test(url.searchParams.get('book')||'')&&UUID.test(url.searchParams.get('unit')||'')&&!url.hash)return 'game';
 return 'exit';
}
let active=null;
function destroy(){
 const s=active;if(!s)return;active=null;s.stage.remove();s.hub.inert=false;
 document.documentElement.classList.remove('willena-homework-exercise');s.hub.focus?.({preventScroll:true});
}
async function back({alreadyExited=false}={}){
 const s=active;if(!s||s.closing)return;
 s.closing=true;s.back.disabled=true;s.back.textContent='저장 확인 중…';
 if(!alreadyExited){
  let timer;
  try{
   const w=s.frame.contentWindow,flush=w?.WillenaHomeworkFlush||w?.WillenaClassworkFlushWriting;
   if(typeof flush==='function'){
    const result=await Promise.race([Promise.resolve(flush()),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('saving')),8000)})]);
    if(result===false)throw Error('saving');
   }
  }catch(_){if(active===s){s.closing=false;s.back.disabled=false;s.back.textContent='← 숙제 · 다시 시도'}return}
  finally{clearTimeout(timer)}
 }
 if(active!==s)return;
 const callback=s.onReturn;destroy();
 try{await callback?.()}catch(e){console.warn('[Homework return] refresh failed',e)}
}
function open(path,hub,onReturn){
 if(active)return true;
 const u=new URL(path,location.origin),app=APP[key(u)],assignment=u.searchParams.get('pilot_homework');
 if(u.origin!==location.origin||!app||!UUID.test(assignment||'')||!hub)return false;
 const stage=document.createElement('section');stage.id='willenaHomeworkExercise';stage.setAttribute('aria-label','숙제 활동');
 const bar=document.createElement('header');bar.className='hw-exercise-bar';
 const button=document.createElement('button');button.type='button';button.textContent='← 숙제로 돌아가기';
 const name=document.createElement('strong');name.textContent=TITLES[app];bar.append(button,name);
 const frame=document.createElement('iframe');frame.title=TITLES[app];frame.allow='microphone; autoplay; fullscreen';frame.setAttribute('allowfullscreen','');frame.setAttribute('sandbox','allow-same-origin allow-scripts allow-forms allow-modals');
 stage.append(bar,frame);const s={stage,frame,back:button,hub,onReturn,app,assignment,closing:false,last:null};active=s;
 button.onclick=()=>void back();hub.inert=true;document.documentElement.classList.add('willena-homework-exercise');
 frame.addEventListener('load',()=>{
  if(active!==s)return;
  try{
   const url=new URL(frame.contentWindow.location.href);if(url.protocol==='about:')return;
   const type=classify(url,location.origin,assignment,app);
   if(type==='exit'||s.last==='game'&&type==='app'){void back({alreadyExited:true});return}
   s.last=type;
   const doc=frame.contentDocument;
   // Only stop explicit exit controls, not question, reward, retry or practice actions.
   if(type==='app'&&BACK[app]){
    const relabel=()=>doc.querySelectorAll(BACK[app]).forEach(el=>{if(el.id==='bookBack'||el.id==='vocabWordTestBack'||el.id==='grammarBookBack'||el.closest('#sgFocusedHomeworkToolbar,#vocabFocusedHomeworkToolbar,#grammarHomeworkIdentity')||el.id==='vocabDone'||el.id==='vocabSpellingTestDone'||el.id==='vocabSpellingDone'||el.id==='vocabSpeakingDone'||el.id==='sentenceFinishBack'||el.id==='grammarResultBack'){if(el.textContent!=='숙제로 돌아가기')el.textContent='숙제로 돌아가기';}else if(el.getAttribute('aria-label')?.includes('홈'))el.setAttribute('aria-label','숙제로 돌아가기');});
    relabel();const mo=new MutationObserver(relabel);mo.observe(doc.body,{childList:true,subtree:true});
    doc.addEventListener('click',event=>{
     const control=event.target?.closest?.(BACK[app]);if(!control)return;
     event.preventDefault();event.stopImmediatePropagation();void back();
    },true);
   }
   if(type==='game'){
    const rename=()=>{const b=doc.getElementById('nextLevel');if(b&&!b.hidden&&/Genius\s*[→>]/.test(b.textContent))b.textContent='숙제로 돌아가기 →'};
    rename();new MutationObserver(rename).observe(doc.body,{childList:true,subtree:true});
   }
  }catch(_){void back({alreadyExited:true})}
 });
 frame.src=u.pathname+u.search;document.body.append(stage);
 return true;
}
root.WillenaHomeworkShell={open,back,destroy,active:()=>!!active,classify};
})(typeof window==='undefined'?globalThis:window);
