/* Willena Students PWA: one shared install controller for login, dashboard and Settings. */
(() => {
  const telemetry = document.currentScript?.dataset.telemetryApp === 'willena'
    ? import('/students/pwa/pwa-telemetry.js?v=2').then(m => m.startPwaTelemetry({appKey:'willena',scope:'/students/'})).catch(() => null)
    : Promise.resolve(null);
  const track = event => { void telemetry.then(t => t?.record(event)); };
  let installPrompt = null;
  let installedThisPage = false;
  let prompting = false;
  const displayMode = matchMedia('(display-mode: standalone)');
  const installed = () => installedThisPage || displayMode.matches || navigator.standalone === true;
  const android = () => navigator.userAgentData?.platform === 'Android' || /Android/i.test(navigator.userAgent);
  const INSTALL_SEEN = 'willena:pwa-installed-android-v1';
  const REMINDER_SEEN = 'willena:pwa-reminder-android-v1';
  const REMINDER_GAP = 5 * 24 * 60 * 60 * 1000;
  function rememberInstall() {
    if (!android()) return;
    try { localStorage.setItem(INSTALL_SEEN, '1'); } catch (_) {}
    const reminder = document.getElementById('androidInstallReminder');
    if (reminder?.open) reminder.close();
  }
  const samsung = () => /SamsungBrowser/i.test(navigator.userAgent);
  const ios = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const update = () => {
    const section = document.getElementById('installAppSettings');
    const button = document.getElementById('installWillenaApp');
    if (section) section.hidden = installed();
    if (button) {
      button.textContent = samsung() ? 'Install with Chrome' : installPrompt ? 'Install App' : ios() ? 'How to Install' : 'Install App';
      button.disabled = prompting;
    }
    document.querySelectorAll('[data-willena-install-banner]').forEach(el => { el.hidden = installed(); });
    document.querySelectorAll('[data-willena-install]').forEach(el => {
      el.disabled = prompting;
      const label = el.querySelector('[data-install-label]');
      if (label) label.textContent = samsung() ? 'Chrome에서 설치' : ios() ? '홈 화면에 추가' : '앱 설치';
    });
  };
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    update();
  });
  window.addEventListener('appinstalled', () => {
    if (!displayMode.matches && navigator.standalone !== true) track('installed');
    installedThisPage = true;
    rememberInstall();
    installPrompt = null;
    update();
  });
  displayMode.addEventListener?.('change', update);
  async function requestInstall(fromReminder = false) {
    if (installed() || prompting) return;
    if (samsung()) {
      alert('삼성 인터넷에서는 설치 문제가 발생할 수 있습니다.\n1. Google Chrome에서 윌레나 학생 앱을 열어 주세요.\n2. 앱 설치 버튼 또는 Chrome 메뉴의 홈 화면에 추가를 선택하세요.\n3. 설치를 확인하세요.\nGoogle Play Protect 경고를 무시하지 마세요.');
      return;
    }
    if (installPrompt) {
      const prompt = installPrompt;
      installPrompt = null;
      prompting = true;
      update();
      try {
        await prompt.prompt();
        if (fromReminder !== true) track('prompt_shown');
        const choice = await prompt.userChoice;
        if (choice?.outcome === 'accepted') { track('prompt_accepted'); installedThisPage = true; rememberInstall(); }
        else if (choice?.outcome === 'dismissed') track('prompt_dismissed');
      } catch (error) {
        console.warn('Willena PWA prompt unavailable', error);
        alert('브라우저 메뉴에서 앱 설치 또는 홈 화면에 추가를 선택해 주세요.');
      } finally {
        prompting = false;
        update();
      }
      return;
    }
    if (ios()) {
      alert('윌레나 학생 앱 설치\n1. Safari에서 이 페이지를 열어 주세요.\n2. 공유 버튼을 누르세요.\n3. 홈 화면에 추가를 선택하세요.\n4. 추가를 누르세요.');
    } else {
      alert('Chrome 또는 Edge 브라우저에서 이 페이지를 열어 주세요.\n메뉴(⋮)에서 앱 설치 또는 홈 화면에 추가를 선택하세요.\nPC에서는 주소창의 설치 아이콘을 확인하세요.');
    }
  }
  function startAndroidReminder() {
    if(window.WillenaDashboardStartup)return; // Dashboard uses its existing non-blocking install banner.
    const modal = document.getElementById('androidInstallReminder');
    if (!modal || typeof modal.showModal !== 'function' || !android()) return;
    const root = document.documentElement;
    let timer, checks = 0, shown = false, forwarded = false, leaving = false;
    const seenRecently = () => {
      try {
        const last = Number(localStorage.getItem(REMINDER_SEEN));
        return localStorage.getItem(INSTALL_SEEN) === '1' ||
          (Number.isFinite(last) && last > 0 && Date.now() - last < REMINDER_GAP);
      } catch (_) { return true; }
    };
    if (installed()) { rememberInstall(); return; }
    if (seenRecently()) return;
    const allowedNow = () => !shown && !installed() && document.visibilityState === 'visible' &&
      root.classList.contains('ab-home-pilot') &&
      ['map', 'apps'].includes(root.dataset.abDashboardView) &&
      !root.classList.contains('ab-homework-screen') &&
      !document.querySelector('.lu-neon-portal, dialog[open]') &&
      !Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]')).some(el => el.getClientRects().length > 0);
    function show() {
      if (!allowedNow() || seenRecently()) return;
      try {
        // Reserve the next five days first. If storage is blocked, don't nag.
        localStorage.setItem(REMINDER_SEEN, String(Date.now()));
        modal.showModal();
        shown = true;
        track('prompt_shown');
      } catch (_) {}
    }
    function attempt() {
      if (shown || installed() || seenRecently()) return;
      if (allowedNow()) {
        if (navigator.locks?.request) {
          navigator.locks.request(REMINDER_SEEN, show).catch(() => show());
        } else show();
      } else if (++checks < 14) timer = setTimeout(attempt, 1500);
    }
    function resume() {
      clearTimeout(timer);
      checks = 0;
      timer = setTimeout(attempt, 2400);
    }
    modal.addEventListener('close', () => { if (!forwarded && !leaving && !installed()) track('prompt_dismissed'); });
    modal.querySelector('[data-reminder-later]').addEventListener('click', () => modal.close());
    modal.querySelector('[data-reminder-install]').addEventListener('click', () => {
      forwarded = !!installPrompt && !samsung();
      modal.close();
      void requestInstall(true);
    });
    displayMode.addEventListener?.('change', () => { if (installed()) rememberInstall(); });
    document.addEventListener('visibilitychange', resume);
    window.addEventListener('pageshow', () => { leaving = false; resume(); });
    window.addEventListener('auth:changed', resume);
    window.addEventListener('pagehide', () => { leaving = true; clearTimeout(timer); if (modal.open) modal.close(); });
    resume();
  }
  function init() {
    update();
    startAndroidReminder();
    document.querySelectorAll('[data-willena-install], #installWillenaApp').forEach(button => {
      button.addEventListener('click', requestInstall);
    });
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('/students/sw.js', { scope: '/students/' })
        .catch(error => console.warn('Willena PWA registration failed', error));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
