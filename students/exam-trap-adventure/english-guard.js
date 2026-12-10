/* Exam Trap English guard: preserve authored question/choice text and original click handlers. */
(function(){
  'use strict';
  const doc=document, root=doc.documentElement;
  const protectedText=new Map();
  let answers=null, options=[], scheduled=false, warning=null;
  const translated=()=>/\btranslated-(?:ltr|rtl)\b/.test(root.className||'')||!!(root.lang&&!/^en(?:-|$)/i.test(root.lang));
  function mark(node){
    if(!node)return;
    if(node.getAttribute('lang')!=='en')node.setAttribute('lang','en');
    if(node.getAttribute('translate')!=='no')node.setAttribute('translate','no');
    if(!node.classList.contains('notranslate'))node.classList.add('notranslate');
  }
  function warn(){
    const question=doc.getElementById('question');
    if(!question||!question.parentNode)return;
    if(!warning||!warning.isConnected){
      warning=doc.createElement('p');
      warning.id='exam-trap-english-warning';
      warning.setAttribute('role','status');
      warning.setAttribute('lang','ko');
      warning.setAttribute('translate','no');
      warning.className='notranslate';
      warning.style.cssText='margin:0 0 8px;padding:7px 9px;border:1px solid #d5a75c;border-radius:6px;background:#382d24;color:#ffe4ad;font-size:12px;line-height:1.4;';
      warning.textContent='영어 학습 게임입니다. 브라우저의 자동 번역을 꺼 주세요. 영어 문제를 복원했습니다.';
      question.parentNode.insertBefore(warning,question);
    }
  }
  function restore(){
    let changed=false;
    if(translated()){warn();if(root.lang!=='en')root.lang='en';}
    if(root.getAttribute('translate')!=='no')root.setAttribute('translate','no');
    if(!root.classList.contains('notranslate'))root.classList.add('notranslate');
    for(const [node,original] of protectedText){
      mark(node);
      if(node.textContent!==original){node.textContent=original;changed=true;}
    }
    if(answers&&options.length){
      mark(answers);
      const children=Array.from(answers.children);
      if(children.length!==options.length||children.some((node,i)=>node!==options[i])){
        answers.replaceChildren(...options);
        changed=true;
      }
    }
    if(changed)warn();
    return changed;
  }
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    requestAnimationFrame(()=>{scheduled=false;restore();});
  }
  const observer=new MutationObserver(schedule);
  const rootObserver=new MutationObserver(schedule);
  rootObserver.observe(root,{attributes:true,attributeFilter:['lang','class','translate']});
  function capture(event){
    // A translated label must not accidentally submit an answer.
    if(restore()){event.preventDefault();event.stopImmediatePropagation();}
  }
  function protect(node,text){
    if(!node)return;
    const original=String(text);
    protectedText.set(node,original);
    mark(node);
    if(node.textContent!==original)node.textContent=original;
    observer.observe(node,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['lang','translate','class']});
  }
  window.ExamTrapEnglish={
    begin(node,text){
      observer.disconnect();
      if(answers)answers.removeEventListener('click',capture,true);
      protectedText.clear();answers=null;options=[];
      protect(node,text);
    },
    option(node,text){protect(node,text);options.push(node);},
    finish(container){
      answers=container;
      if(!answers)return;
      mark(answers);
      observer.observe(answers,{childList:true,attributes:true,attributeFilter:['lang','translate','class']});
      answers.addEventListener('click',capture,true);
      restore();
    },
    // Future English spoken prompts can opt in without touching Korean NPC audio.
    englishUtterance(text){
      if(typeof SpeechSynthesisUtterance!=='function')return null;
      const utterance=new SpeechSynthesisUtterance(String(text));
      utterance.lang='en-US';
      const voices=window.speechSynthesis?.getVoices?.()||[];
      const voice=voices.find(v=>/^en-US$/i.test(v.lang))||voices.find(v=>/^en(?:-|$)/i.test(v.lang));
      if(voice)utterance.voice=voice;
      return utterance;
    }
  };
})();