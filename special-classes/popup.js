(() => {
 const endpoint='https://fiieuiktlsivwfgyivai.supabase.co/functions/v1/special-class-registration?action=catalog&year=2027&season=winter';
 const dismissed='willena-special-2027-winter-dismissed';
 const style=document.createElement('style');
 style.textContent=`
 #willena-winter-popup{box-sizing:border-box;position:fixed;inset:0;margin:auto;width:min(420px,calc(100% - 30px));max-height:calc(100dvh - 36px);overflow:auto;border:1px solid #dcd3c5;border-radius:20px;padding:28px 25px 22px;background:#f8f5ee;color:#45423e;font:400 15px/1.65 "Noto Sans KR","Apple SD Gothic Neo",sans-serif;box-shadow:0 18px 80px #29222435}
 #willena-winter-popup::backdrop{background:#302b365e}
 #willena-winter-popup *{box-sizing:border-box}#willena-winter-popup .winter-close{position:absolute;right:10px;top:10px;background:none;border:0;padding:4px 10px;color:#615d55;font-size:26px;line-height:1;cursor:pointer}
 #willena-winter-popup .winter-logo{display:block;width:128px;height:46px;object-fit:contain;margin:0 auto 16px}
 #willena-winter-popup .winter-kicker{font-size:11px;letter-spacing:.12em;color:#68745e;font-weight:700;text-align:center;margin:0 0 9px}
 #willena-winter-popup h2{font-size:clamp(24px,6.5vw,31px);font-weight:800;color:#a34d4b;letter-spacing:-.055em;line-height:1.3;text-align:center;margin:0 0 12px;word-break:keep-all}
 #willena-winter-popup .winter-copy{text-align:center;font-size:14px;margin:8px 0 19px;color:#45423e;word-break:keep-all}
 #willena-winter-popup .winter-list{list-style:none;padding:14px 0;margin:0;border-top:1px solid #dcd3c5;border-bottom:1px solid #dcd3c5;display:grid;gap:9px}
 #willena-winter-popup .winter-list li{display:flex;align-items:baseline;gap:9px;justify-content:space-between;font-size:13px;color:#48443d}
 #willena-winter-popup .winter-list b{font-size:14px;font-weight:700;letter-spacing:-.02em;min-width:0;overflow-wrap:anywhere}
 #willena-winter-popup .winter-list span{font-size:11px;color:#586650;white-space:normal;text-align:right;word-break:keep-all;flex:0 0 auto;max-width:42%}
 #willena-winter-popup .winter-dates{font-size:12px;margin:16px 0;color:#5c584e;line-height:1.9}
 #willena-winter-popup .winter-apply{display:block;text-align:center;background:#a34d4b;color:white;border-radius:9px;padding:13px 15px;font-weight:750;font-size:16px;text-decoration:none}
 #willena-winter-popup .winter-note{font-size:11px;text-align:center;margin:10px 0 0;color:#676156}
 #willena-winter-shortcut{position:fixed;right:16px;bottom:18px;z-index:95;background:#a34d4b;color:#fff;font:700 13px/1.4 "Noto Sans KR",sans-serif;text-decoration:none;padding:12px 16px;border-radius:9px;box-shadow:0 3px 12px #45423e25}
 #willena-winter-popup button:focus-visible,#willena-winter-popup a:focus-visible,#willena-winter-shortcut:focus-visible{outline:3px solid #68745e;outline-offset:3px}
 `;
 async function init(){
  let result;try{const r=await fetch(endpoint,{cache:'no-store',credentials:'omit'});result=await r.json();if(!r.ok||!result.success||!result.programs.some(x=>x.is_open))return;}catch{return;}
  if(document.getElementById('willena-winter-popup'))return;
  document.head.append(style);
  const shortcut=document.createElement('a');shortcut.id='willena-winter-shortcut';shortcut.href='/special-classes/';shortcut.textContent='겨울방학 특강 신청';document.body.append(shortcut);
  let skip=new URLSearchParams(location.search).get('special')==='complete';try{skip=skip||sessionStorage.getItem(dismissed)==='1';}catch{}
  if(skip)return;
  const dialog=document.createElement('dialog');dialog.id='willena-winter-popup';dialog.setAttribute('aria-labelledby','winter-title');
  dialog.innerHTML=`<button type="button" class="winter-close" aria-label="팝업 닫기">×</button><img class="winter-logo" src="/Assets/Images/color-logo.png" alt="Willena English"><p class="winter-kicker">WILLENA · WINTER 2027</p><h2 id="winter-title">2027 겨울방학 특강<br>신청 안내</h2><p class="winter-copy">영어로 배우고, 만들고, 경험하는 특별한 겨울!<br>우리 아이에게 맞는 특강을 선택해 주세요.</p>
  <ul class="winter-list"><li><b>English Art Studio</b><span>영어 미술 스튜디오</span></li><li><b>Young Scientists</b><span>어린 과학자반</span></li><li><b>Cook &amp; Speak</b><span>요리하며 말해요</span></li><li><b>Grammar Boost</b><span>문법 부스터반</span></li><li><b>TOEFL Primary &amp; Junior</b><span>국제영어인증시험</span></li></ul>
  <div class="winter-dates">주 2회 · 8차시 &nbsp; | &nbsp; 1월 12일(화) 개강<br>주 3회 · 17차시 &nbsp; | &nbsp; 1월 11일(월) 개강</div>
  <a class="winter-apply" href="/special-classes/">특강 신청하기</a><p class="winter-note">윌레나 재원생 대상 · 과정별 신청</p>`;
  document.body.append(dialog);
  dialog.querySelector('.winter-close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{try{sessionStorage.setItem(dismissed,'1')}catch{}});
  const admission=document.querySelector('#march-invitation[open]');if(admission)admission.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))dialog.showModal()},{once:true});else if(!document.querySelector('dialog[open]'))dialog.showModal();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();