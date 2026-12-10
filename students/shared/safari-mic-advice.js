/* Optional Safari advice for voice-enabled Willena lessons. No microphone or auth changes. */
(function(){
 'use strict';
 const ua=navigator.userAgent||'';
 const ipadDesktop=/Macintosh/i.test(ua)&&Number(navigator.maxTouchPoints||0)>1;
 const appleMobile=/iPhone|iPad|iPod/i.test(ua)||ipadDesktop;
 const mac=/Macintosh|Mac OS X/i.test(ua)&&!appleMobile;
 const safari=/Version\/[\d.]+.*Safari\//i.test(ua)&&!/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Chromium|Edg\/|OPR\/|SamsungBrowser|GSA\/|DuckDuckGo|YaBrowser/i.test(ua);
 if(!safari||(!appleMobile&&!mac))return;
 const slot=document.querySelector('[data-willena-safari-mic-advice]');
 if(!slot)return;
 const key='willena:safari-mic-advice-dismissed:v1';
 try{if(sessionStorage.getItem(key)==='1')return}catch(_){}
 const card=document.createElement('aside');
 card.setAttribute('aria-label','마이크 사용 안내');
 card.style.cssText='box-sizing:border-box;max-width:640px;margin:8px auto;padding:10px 12px;border:1px solid #b5d5d8;border-radius:12px;background:#f0faf9;color:#174a4d;font:500 13px/1.5 system-ui,sans-serif;text-align:left;display:flex;align-items:flex-start;gap:8px;';
 const content=document.createElement('div');content.style.cssText='flex:1;min-width:0;';
 const title=document.createElement('strong');title.textContent='🎙️ 말하기 수업은 Chrome을 추천해요!';
 title.style.display='block';
 const body=document.createElement('div');body.textContent='Safari에서 마이크가 잘 작동하지 않으면 Chrome으로 접속해 보세요. Safari에서도 계속 학습할 수 있어요.';
 const link=document.createElement('a');link.href=appleMobile?'https://apps.apple.com/kr/app/google-chrome/id535886823':'https://www.google.com/chrome/';
 link.target='_blank';link.rel='noopener noreferrer';link.textContent=appleMobile?'App Store에서 Chrome 다운로드':'Chrome 다운로드';
 link.style.cssText='display:inline-block;margin-top:5px;color:#176e73;text-decoration:underline;font-weight:700;';
 const dismiss=document.createElement('button');dismiss.type='button';dismiss.textContent='×';dismiss.setAttribute('aria-label','안내 닫기');dismiss.style.cssText='border:0;background:transparent;color:#174a4d;font:700 22px/1 system-ui,sans-serif;padding:3px 6px;cursor:pointer;';
 dismiss.addEventListener('click',()=>{try{sessionStorage.setItem(key,'1')}catch(_){}card.remove();slot.hidden=true;});
 content.append(title,body,link);card.append(content,dismiss);slot.append(card);slot.hidden=false;
})();
