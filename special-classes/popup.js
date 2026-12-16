(() => {
 const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/special-class-registration?action=catalog&year=2027&season=winter';
 const dismissed='willena-special-2027-winter-dismissed';
 const style=document.createElement('style');
 style.textContent=`
 #willena-winter-popup{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(480px,calc(100% - 30px));max-height:calc(100dvh - 36px);overflow:auto;border:1px solid #dcd3c5;border-radius:20px;padding:28px 25px 22px;background:#f8f5ee;color:#45423e;font:400 19.5px/1.65 "Noto Sans KR","Apple SD Gothic Neo",sans-serif;box-shadow:0 18px 80px #29222435}
 #willena-winter-popup::backdrop{background:#302b365e}
 #willena-winter-popup *{box-sizing:border-box}#willena-winter-popup .winter-close{position:absolute;right:10px;top:10px;background:none;border:0;padding:4px 10px;color:#615d55;font-size:26px;line-height:1;cursor:pointer}
 #willena-winter-popup .winter-logo{display:block;width:190px;height:74px;object-fit:cover;object-position:center;background:transparent;margin:0 auto 12px}
 #willena-winter-popup h2{font-size:clamp(31.2px,8.45vw,40.3px);font-weight:800;color:#a34d4b;letter-spacing:-.055em;line-height:1.3;text-align:center;margin:0 0 12px;word-break:keep-all}
 #willena-winter-popup .winter-copy{text-align:center;font-size:18.2px;margin:8px 0 19px;color:#45423e;word-break:keep-all}
 #willena-winter-popup .winter-list{list-style:none;padding:14px 0;margin:0;border-top:1px solid #dcd3c5;border-bottom:1px solid #dcd3c5;display:grid;gap:9px}
 #willena-winter-popup .winter-list li{display:flex;align-items:baseline;gap:9px;justify-content:space-between;font-size:16.9px;color:#48443d}
 #willena-winter-popup .winter-list b{font-size:18.2px;font-weight:700;letter-spacing:-.02em;min-width:0;overflow-wrap:anywhere}
 #willena-winter-popup .winter-list span{font-size:14.3px;color:#586650;white-space:normal;text-align:right;word-break:keep-all;flex:0 0 auto;max-width:42%}
 #willena-winter-popup .winter-dates{font-size:15.6px;margin:16px 0;color:#5c584e;line-height:1.9}
 #willena-winter-popup .winter-apply{display:block;text-align:center;background:#a34d4b;color:white;border-radius:9px;padding:13px 15px;font-weight:750;font-size:20.8px;text-decoration:none}
 #willena-winter-popup .winter-note{font-size:14.3px;text-align:center;margin:10px 0 0;color:#676156}
 #willena-winter-shortcut{position:fixed;right:16px;bottom:18px;z-index:95;background:#a34d4b;color:#fff;font:700 13px/1.4 "Noto Sans KR",sans-serif;text-decoration:none;padding:12px 16px;border-radius:9px;box-shadow:0 3px 12px #45423e25}
 #willena-winter-popup .winter-copy span{display:block;white-space:nowrap;line-height:1.55}
 @media(max-width:600px){
  #willena-winter-popup{width:calc(100% - 24px);max-width:440px;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);padding:18px 16px 14px;border-radius:16px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;line-height:1.4}
  #willena-winter-popup .winter-close{right:5px;top:5px}
  #willena-winter-popup .winter-logo{width:166px;height:64px;margin:0 auto 6px}
  #willena-winter-popup h2{font-size:clamp(23px,6.5vw,29px);line-height:1.22;margin:0 0 9px}
  #willena-winter-popup .winter-copy{font-size:clamp(10px,3.55vw,15px);letter-spacing:-.025em;margin:0 0 12px}
  #willena-winter-popup .winter-list{padding:10px 0;gap:7px}
  #willena-winter-popup .winter-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:center;line-height:1.35}
  #willena-winter-popup .winter-list b{font-size:clamp(13px,3.7vw,16px);overflow-wrap:normal;word-break:normal}
  #willena-winter-popup .winter-list span{font-size:clamp(10px,3.1vw,13px);max-width:none;white-space:nowrap;letter-spacing:-.025em}
  #willena-winter-popup .winter-dates{font-size:clamp(11px,3.45vw,14px);line-height:1.65;margin:11px 0;letter-spacing:-.025em}
  #willena-winter-popup .winter-apply{font-size:17px;padding:10px 12px;line-height:1.35}
  #willena-winter-popup .winter-note{font-size:11px;margin:7px 0 0}
 }
 @media(max-width:600px) and (max-height:550px){
  #willena-winter-popup{padding-top:12px;padding-bottom:10px}
  #willena-winter-popup .winter-logo{height:48px;width:145px;margin-bottom:3px}
  #willena-winter-popup h2{font-size:22px;margin-bottom:6px}
  #willena-winter-popup .winter-copy{margin-bottom:7px}
  #willena-winter-popup .winter-list{gap:5px;padding:7px 0}
  #willena-winter-popup .winter-dates{margin:7px 0}
 }
 #willena-winter-popup button:focus-visible,#willena-winter-popup a:focus-visible,#willena-winter-shortcut:focus-visible{outline:3px solid #68745e;outline-offset:3px}
 #willena-winter-popup{inset:auto clamp(10px,2vw,28px) clamp(10px,3vh,30px) auto;margin:0;width:min(480px,calc(50vw - 32px));max-height:calc(100dvh - 40px);z-index:1002;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain}
 body.willena-winter-popup-open #willena-winter-shortcut{display:none}
 @media(min-width:761px) and (max-width:1080px){
  #willena-winter-popup{padding:18px 16px}
  #willena-winter-popup h2{font-size:29px}
  #willena-winter-popup .winter-copy{font-size:clamp(11px,1.55vw,15px);letter-spacing:-.035em}
  #willena-winter-popup .winter-list b{font-size:15px}
  #willena-winter-popup .winter-list span{font-size:12px}
  #willena-winter-popup .winter-dates{font-size:13px}
 }
 @media(max-width:760px){
  #willena-winter-popup{inset:auto 10px calc(env(safe-area-inset-bottom,0px) + 8px) auto;width:min(440px,calc(100vw - 20px));max-height:calc(100dvh - 20px);padding:18px 16px 14px;line-height:1.4}
  body.willena-admission-popup-open.willena-winter-popup-open #willena-winter-popup{max-height:calc(48dvh - env(safe-area-inset-bottom,0px) - 10px)}
  #willena-winter-popup .winter-logo{width:166px;height:64px;margin:0 auto 6px}
  #willena-winter-popup h2{font-size:clamp(23px,6.5vw,29px);line-height:1.22;margin:0 0 9px}
  #willena-winter-popup .winter-copy{font-size:clamp(10px,3.55vw,15px);letter-spacing:-.025em;margin:0 0 12px}
  #willena-winter-popup .winter-list{padding:10px 0;gap:7px}
  #willena-winter-popup .winter-list li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:7px;align-items:center;line-height:1.35}
  #willena-winter-popup .winter-list b{font-size:clamp(13px,3.7vw,16px);overflow-wrap:normal;word-break:normal}
  #willena-winter-popup .winter-list span{font-size:clamp(10px,3.1vw,13px);max-width:none;white-space:nowrap;letter-spacing:-.025em}
  #willena-winter-popup .winter-dates{font-size:clamp(11px,3.45vw,14px);line-height:1.65;margin:11px 0;letter-spacing:-.025em}
  #willena-winter-popup .winter-apply{font-size:17px;padding:10px 12px;line-height:1.35}
  body.willena-admission-popup-open.willena-winter-popup-open #willena-winter-popup{padding:10px 14px}
  body.willena-admission-popup-open.willena-winter-popup-open #willena-winter-popup .winter-logo{height:38px;width:128px;margin-bottom:3px}
  body.willena-admission-popup-open.willena-winter-popup-open #willena-winter-popup h2{font-size:21px;margin-bottom:5px}
  body.willena-admission-popup-open.willena-winter-popup-open #willena-winter-popup .winter-copy{margin-bottom:7px}
 }

 /* Compact, readable announcement: dates side by side; no internal scroll at normal viewport sizes. */
 body dialog#willena-winter-popup[open]{padding:16px 22px 16px;line-height:1.35}
 body dialog#willena-winter-popup[open] .winter-logo{width:166px;height:54px;margin:0 auto 5px}
 body dialog#willena-winter-popup[open] h2{font-size:clamp(25px,5.5vw,34px);line-height:1.16;margin:0 0 7px}
 body dialog#willena-winter-popup[open] .winter-copy{font-size:16px;line-height:1.4;margin:0 0 10px}
 body dialog#willena-winter-popup[open] .winter-copy span{line-height:1.4;white-space:normal}
 body dialog#willena-winter-popup[open] .winter-list{padding:8px 0;gap:5px}
 body dialog#willena-winter-popup[open] .winter-list li{line-height:1.35;align-items:center}
 body dialog#willena-winter-popup[open] .winter-dates{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:9px 0;line-height:1.35;text-align:center;font-size:14px}
 body dialog#willena-winter-popup[open] .winter-dates div+div{border-left:1px solid #dcd3c5}
 body dialog#willena-winter-popup[open] .winter-dates b,body dialog#willena-winter-popup[open] .winter-dates span{display:block}
 body dialog#willena-winter-popup[open] .winter-apply{font-size:19px;line-height:1.3;padding:10px 12px}
 @media(max-width:760px){
  body dialog#willena-winter-popup[open],body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open]{padding:12px 12px 13px}
  body dialog#willena-winter-popup[open] .winter-logo,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] .winter-logo{width:145px;height:46px;margin:0 auto 4px}
  body dialog#willena-winter-popup[open] h2,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] h2{font-size:clamp(23px,6.5vw,29px);line-height:1.15;margin:0 0 6px}
  body dialog#willena-winter-popup[open] .winter-copy,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] .winter-copy{font-size:clamp(12px,3.55vw,15px);margin:0 0 8px}
  body dialog#willena-winter-popup[open] .winter-list{padding:7px 0;gap:4px}
  body dialog#willena-winter-popup[open] .winter-list li{gap:6px;line-height:1.3}
  body dialog#willena-winter-popup[open] .winter-list span{white-space:normal}
  body dialog#willena-winter-popup[open] .winter-dates{font-size:clamp(11px,3.3vw,13px);gap:5px;margin:7px 0}
  body dialog#willena-winter-popup[open] .winter-apply{font-size:17px;padding:9px 10px}
 }
 @media(max-height:540px){
  body dialog#willena-winter-popup[open],body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open]{padding-top:9px;padding-bottom:9px}
  body dialog#willena-winter-popup[open] .winter-logo,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] .winter-logo{height:36px;width:130px;margin-bottom:3px}
  body dialog#willena-winter-popup[open] h2,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] h2{font-size:23px;line-height:1.12;margin-bottom:5px}
  body dialog#willena-winter-popup[open] .winter-copy,body.willena-admission-popup-open.willena-winter-popup-open dialog#willena-winter-popup[open] .winter-copy{font-size:13px;margin-bottom:5px}
  body dialog#willena-winter-popup[open] .winter-list{gap:3px;padding:5px 0}
  body dialog#willena-winter-popup[open] .winter-list b{font-size:clamp(13px,3.7vw,16px)}
  body dialog#willena-winter-popup[open] .winter-list span{font-size:12px}
  body dialog#willena-winter-popup[open] .winter-dates{margin:5px 0}
  body dialog#willena-winter-popup[open] .winter-apply{padding:8px 10px;font-size:17px}
 }
 `;
 async function init(){
  let result;try{const r=await fetch(endpoint,{cache:'no-store',credentials:'omit'});result=await r.json();if(!r.ok||!result.success||!result.programs.some(x=>x.is_open))return;}catch{return;}
  if(document.getElementById('willena-winter-popup'))return;
  document.head.append(style);
  const shortcut=document.createElement('a');shortcut.id='willena-winter-shortcut';shortcut.href='/special-classes/';shortcut.textContent='겨울방학 특강 신청';document.body.append(shortcut);
  let skip=new URLSearchParams(location.search).get('special')==='complete';try{skip=skip||sessionStorage.getItem(dismissed)==='1';}catch{}
  if(skip&&new URLSearchParams(location.search).get('popup-preview')!=='orientation')return;
  const dialog=document.createElement('dialog');dialog.id='willena-winter-popup';dialog.setAttribute('aria-labelledby','winter-title');
  dialog.innerHTML=`<button type="button" class="winter-close" aria-label="팝업 닫기">×</button><img class="winter-logo" src="/Assets/Images/color-logo1.png" alt="Willena English"><h2 id="winter-title">2027 겨울방학 특강<br>추가 신청 안내</h2><p class="winter-copy"><span>겨울방학 특강 추가 신청을 안내드립니다.</span><span>많은 관심과 신청 부탁드립니다.</span><span><strong>추가 신청 기한: 12월 18일(금)까지</strong></span></p>
  <ul class="winter-list"><li><b>English Art Studio</b><span>영어 미술</span></li><li><b>Young Scientists</b><span>어린 과학자반</span></li><li><b>Cook &amp; Speak</b><span>요리하며 말해요</span></li><li><b>Grammar Boost</b><span>문법 부스터반</span></li><li><b>TOEFL Primary &amp; Junior</b><span>국제영어인증시험</span></li></ul>
  <div class="winter-dates"><div><b>주 2회 · 8차시</b><span>1월 12일(화) 개강</span></div><div><b>주 3회 · 17차시</b><span>1월 11일(월) 개강</span></div></div>
  <a class="winter-apply" href="/special-classes/">특강 추가 신청하기</a>`;
  document.body.append(dialog);
  dialog.querySelector('.winter-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{try{sessionStorage.setItem(dismissed,'1')}catch{}});
  document.body.classList.add('willena-winter-popup-open');
 dialog.addEventListener('close',()=>document.body.classList.remove('willena-winter-popup-open'));
 dialog.show();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();