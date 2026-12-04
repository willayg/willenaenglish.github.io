// Common microphone visual and recording-state controls for Free Talking and Text Master.
const PARTS='<span class="ft-circle-glow" aria-hidden="true"></span><svg class="ft-record-countdown" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><circle class="ft-record-countdown-track" cx="50" cy="50" r="44" pathLength="100"/></svg><span class="ft-circle-mic" aria-hidden="true"><svg viewBox="0 0 48 48" width="72" height="72"><rect x="17" y="5" width="14" height="26" rx="7" fill="currentColor"/><path d="M11 22a13 13 0 0 0 26 0M24 35v8M16 43h16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/></svg></span>';
export function mountSharedSpeechMic(button,{standalone=false}={}){
 if(!button)return null;
 if(!button.querySelector('.ft-circle-mic')){const temp=document.createElement('template');temp.innerHTML=PARTS;button.prepend(temp.content)}
 if(!button.querySelector('.shared-mic-connecting-spinner')){const spinner=document.createElement('span');spinner.className='shared-mic-connecting-spinner';spinner.setAttribute('aria-hidden','true');button.append(spinner)}
 button.classList.add('shared-speech-mic');if(standalone){button.classList.add('shared-speech-mic-standalone');button.dataset.phase='student';}
 if(!document.querySelector('link[data-shared-speech-mic-css]')){const link=document.createElement('link');link.rel='stylesheet';link.href='/students/shared/speech-mic.css?v=20261204-yellow-spinner';link.dataset.sharedSpeechMicCss='1';document.head.append(link)}
 return button;
}
export function setSpeechMicProgress(button,progress){button?.style.setProperty('--ft-record-offset',String(Math.max(0,Math.min(100,Number(progress||0)*100))))}
export function setSpeechMicState(button,{recording=false,starting=false,processing=false}={}){
 if(!button)return;button.dataset.listening=String(recording);button.dataset.aiRecording=String(recording);button.dataset.connecting=String(starting);button.dataset.transcribing=String(processing&&!starting);
 if(button.classList.contains('shared-speech-mic-standalone')){button.disabled=starting||processing;button.setAttribute('aria-pressed',String(recording));button.setAttribute('aria-label',starting?'마이크 연결 중':processing?'음성 확인 중':recording?'녹음 끝내기':'말하기 시작')}
}
