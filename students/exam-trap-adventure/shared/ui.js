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
global.ExamTrapUI=Object.freeze({mount,renderQuestion,renderAnswers});
})(window);
