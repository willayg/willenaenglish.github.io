(function(){
 if(!document.documentElement.classList.contains('pf-student'))return;
 const $=id=>document.getElementById(id);
 const actions=document.querySelector('.opening-actions');
 const mode=document.createElement('div');mode.className='pf-input-mode';mode.setAttribute('role','group');mode.setAttribute('aria-label','How to play');
 const voice=document.createElement('button'),type=document.createElement('button');
 voice.type=type.type='button';voice.textContent='🎙 Voice';type.textContent='⌨ Typing';mode.append(voice,type);actions.after(mode);
 function setInput(m){actions.dataset.input=m;voice.setAttribute('aria-pressed',String(m==='voice'));type.setAttribute('aria-pressed',String(m==='typing'))}
 voice.onclick=()=>setInput('voice');type.onclick=()=>setInput('typing');setInput('voice');
 const home=document.createElement('a');home.href='/students/dashboard.html';home.className='pf-home';home.textContent='← Student dashboard';mode.after(home);
 const close=document.createElement('button');close.type='button';close.className='pf-close-settings';close.textContent='Back to adventure';close.onclick=()=>{$('gameSettings').open=false;$('gameSettings').hidden=true;$('quickMenu').setAttribute('aria-expanded','false');};$('gameSettings').append(close);
 const mq=matchMedia('(orientation: landscape) and (min-width:700px)'),world=document.querySelector('.world-column'),aside=document.querySelector('.play-column'),controls=document.querySelector('.primary-adventure-controls');
 function arrange(){if(mq.matches){if(controls.parentNode!==aside)aside.prepend(controls)}else if(controls.parentNode!==world)world.append(controls)}
 arrange();if(mq.addEventListener)mq.addEventListener('change',arrange);else mq.addListener(arrange);
 const start=$('menuStart'),cont=$('menuContinue'),typing=$('menuType'),typingCont=$('menuContinueType');
 function labels(){const has=!cont.hidden;const label=has?'New adventure':'Start adventure';if(start.querySelector('span').textContent!==label)start.querySelector('span').textContent=label;if(typing.querySelector('span').textContent!==label)typing.querySelector('span').textContent=label;const resume=cont.textContent.includes('exploring')?'Continue exploring':'Continue adventure';if(cont.textContent!==resume)cont.textContent=resume;if(typingCont.textContent!==resume)typingCont.textContent=resume}
 new MutationObserver(labels).observe(cont,{attributes:true,attributeFilter:['hidden'],childList:true,subtree:true,characterData:true});labels();
})();