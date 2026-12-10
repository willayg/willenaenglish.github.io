import { marchDeadline, marchIsOpen } from './period.js';

if (marchIsOpen() && new URLSearchParams(location.search).get('admission') !== 'complete') {
  const dialog = document.createElement('dialog');
  dialog.id = 'march-invitation';
  dialog.setAttribute('aria-labelledby', 'march-title');
  dialog.innerHTML = `<div class="march-envelope"><div class="march-card">
<button type="button" class="march-close" aria-label="팝업 닫기">×</button>
<div class="march-kicker"><img class="wordmark" src="/admissions/march-2027/willena-wordmark.png" width="68" height="17" alt="Willena"> · 2027 ADMISSION</div>
<h2 id="march-title" tabindex="-1">2027년 3월 신규반<br>입학 추가 신청 안내</h2>
<p>오랜 시간 윌레나를 기다려 주셔서<br>진심으로 감사드립니다.</p>
<p class="march-deadline"><span>추가 신청 기간</span> 12월 14일(월)까지</p>
<a class="march-apply" href="/admissions/march-2027/">2027년 3월 입학 추가 신청 <span aria-hidden="true">›</span></a>
<p class="march-note">입학 문의 031-8042-2203</p>
<p class="march-waitlist-note">이번 추가 신청은 올해 2027학년도 대기 명단에<br>등록해 주신 가정에 한해 진행됩니다.<br>신규등록 기간 문의는 별도 문의 부탁드립니다.</p>
</div><div class="march-fold" aria-hidden="true"></div><div class="march-seal" aria-hidden="true">W</div></div>`;
  document.body.append(dialog);
  document.body.classList.add('willena-admission-popup-open');
  dialog.addEventListener('close', () => document.body.classList.remove('willena-admission-popup-open'));
  dialog.querySelector('.march-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.show();
  const expire = () => { if (dialog.open && !marchIsOpen()) dialog.close(); };
  window.setTimeout(expire, Math.max(0, marchDeadline - Date.now()));
  window.addEventListener('pageshow', expire);
}
