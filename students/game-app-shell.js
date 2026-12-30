(() => {
  'use strict';
  const {scope, appName, page, installReminder} = document.currentScript.dataset;
  const telemetryKey = document.currentScript.dataset.telemetryApp;
  const telemetry = telemetryKey
    ? import('/students/pwa/pwa-telemetry.js?v=2').then(m => m.startPwaTelemetry({appKey:telemetryKey,scope})).catch(() => null)
    : Promise.resolve(null);
  const track = event => { void telemetry.then(tracker => tracker?.record(event)); };
  const root = document.documentElement;
  root.dataset.gamePage = page;
  const buttons = [...document.querySelectorAll('[data-game-fullscreen]')];
  const installs = [...document.querySelectorAll('[data-game-install]')];
  const standalone = window.matchMedia('(display-mode: standalone)');
  const appFullscreen = window.matchMedia('(display-mode: fullscreen)');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(navigator.userAgent);
  // Chromium-based browsers and embedded webviews often advertise Chrome as well.
  // A real Chrome tab is preferable for installation; do not redirect automatically.
  const ua = navigator.userAgent;
  const chrome = /\bChrome\//.test(ua) && !/SamsungBrowser|EdgA?\/|OPR\/|YaBrowser|Vivaldi|MiuiBrowser|HuaweiBrowser|UCBrowser|DuckDuckGo|Firefox|\bwv\b|Version\/4\.0|KAKAOTALK|NAVER|Instagram|FBAN|FBAV|Line\/|Snapchat|MicroMessenger|TikTok|GSA\//i.test(ua)
    && (!navigator.userAgentData?.brands?.length || navigator.userAgentData.brands.some(b => b.brand === 'Google Chrome'));
  const chromeHandoff = android && !chrome && location.protocol === 'https:';
  function installPageUrl() {
    const url = new URL(location.href);
    url.hash = '';
    return url.href;
  }
  function chromeIntentUrl() {
    const url = installPageUrl();
    return 'intent://' + url.slice('https://'.length) + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(url) + ';end';
  }
  const inApp = () => standalone.matches || (appFullscreen.matches && !document.fullscreenElement && !document.webkitFullscreenElement) || navigator.standalone === true;
  const active = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const canFullscreen = () => document.fullscreenEnabled === true || document.webkitFullscreenEnabled === true;
  const exitShape = 'M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5';
  const enterShape = 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5';
  let fullscreenBusy = false;
  function refreshFull() {
    const on = active();
    root.classList.toggle('game-fullscreen', on || (inApp() && appFullscreen.matches));
    for (const button of buttons) {
      button.hidden = !canFullscreen() || (inApp() && appFullscreen.matches);
      const label = on ? 'Exit fullscreen' : 'Enter fullscreen';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(on));
      button.querySelector('path')?.setAttribute('d', on ? exitShape : enterShape);
    }
  }
  for (const button of buttons) button.addEventListener('click', async () => {
    if (fullscreenBusy) return;
    fullscreenBusy = true;
    try {
      if (active()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } catch { /* The browser can deny fullscreen for an embedded or inactive tab. */ }
    finally { fullscreenBusy = false; refreshFull(); }
  });
  for (const event of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(event, refreshFull);
  let promptEvent = null;
  let justInstalled = false;
  const reminderEnabled = (page === 'worlds' || installReminder === '1') && installs.length > 0;
  const reminderKey = 'willena:game-install-reminder:' + scope;
  const installedKey = 'willena:game-installed:' + scope;
  const fiveDays = 5 * 24 * 60 * 60 * 1000;
  let reminderShown = false, installDialog = null, installBusy = false;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const remove = key => { try { localStorage.removeItem(key); } catch {} };
  const knownInstalled = () => justInstalled || inApp() || (reminderEnabled && read(installedKey) === '1' && !promptEvent);
  function rememberInstalled() {
    justInstalled = true;
    if (reminderEnabled) write(installedKey, '1');
    if (installDialog?.open) installDialog.close();
  }
  function refreshInstall() {
    if (inApp() && reminderEnabled) rememberInstalled();
    for (const button of installs) button.hidden = knownInstalled() || (!reminderEnabled && !apple && !promptEvent && !chromeHandoff);
  }
  addEventListener('beforeinstallprompt', event => {
    if (!installs.length || inApp()) return;
    event.preventDefault();
    promptEvent = event;
    justInstalled = false;
    if (reminderEnabled) remove(installedKey);
    refreshInstall();
  });
  addEventListener('appinstalled', () => { if (!inApp()) track('installed'); promptEvent = null; rememberInstalled(); refreshInstall(); });
  for (const media of [standalone, appFullscreen]) media.addEventListener?.('change', () => { refreshFull(); refreshInstall(); });
  function snooze() {
    if (reminderEnabled) write(reminderKey, String(Date.now()));
  }
  function helpText() {
    if (apple) return 'Safari에서 공유 → 홈 화면에 추가를 누르세요. ‘웹 앱으로 열기’가 보이면 켜 둔 상태로 추가를 누르세요.';
    if (chromeHandoff) return 'Chrome에서 이 페이지를 연 다음 메뉴(⋮) → 앱 설치 또는 홈 화면에 추가를 선택하세요. Chrome이 열리지 않으면 링크를 복사해 Chrome에 붙여넣어 주세요.';
    if (android) return '브라우저 메뉴(⋮ 또는 ☰)에서 앱 설치 또는 홈 화면에 추가를 선택하세요.';
    return '브라우저 주소 표시줄의 설치 아이콘 또는 메뉴에서 앱 설치를 선택하세요. 설치 메뉴가 없다면 Chrome 또는 Edge에서 이 페이지를 열어 주세요.';
  }
  function showInstallDialog(reminder = false) {
    if (knownInstalled() || installDialog?.open || installBusy) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'game-app-dialog';
    dialog.setAttribute('aria-label', appName + ' 앱 설치');
    const heading = document.createElement('h2');
    heading.textContent = appName + ' 앱 설치';
    const desc = document.createElement('p');
    desc.textContent = chromeHandoff ? helpText() : reminder ? '홈 화면에 앱을 설치하고 언제든지 바로 게임을 시작하세요!' : helpText();
    const close = document.createElement('button');
    close.className = 'game-app-button game-app-install';
    close.type = 'button';
    close.textContent = reminder ? '나중에' : '닫기';
    close.addEventListener('click', () => dialog.close());
    let forwardToNative = false;
    dialog.addEventListener('close', () => {
      if (!forwardToNative && !justInstalled) track('prompt_dismissed');
      snooze();
      if (installDialog === dialog) installDialog = null;
      dialog.remove();
    }, {once:true});
    dialog.append(heading, desc);
    if (chromeHandoff) {
      const chromeLink = document.createElement('a');
      chromeLink.className = 'game-app-button game-app-install game-app-chrome-link';
      chromeLink.textContent = 'Chrome에서 열기';
      chromeLink.href = chromeIntentUrl();
      dialog.append(chromeLink);
    }
    if ((reminder && !chromeHandoff) || (chromeHandoff && promptEvent)) {
      const install = document.createElement('button');
      install.className = 'game-app-button game-app-install';
      install.type = 'button';
      install.textContent = '앱 설치';
      install.style.marginRight = '8px';
      install.addEventListener('click', () => {
        if (!promptEvent) {
          desc.textContent = helpText();
          install.remove();
          close.textContent = '닫기';
          return;
        }
        forwardToNative = true;
        dialog.close();
        void requestInstall(true);
      });
      dialog.append(install);
    }
    dialog.append(close);
    if (chromeHandoff) {
      const copy = document.createElement('button');
      copy.className = 'game-app-button game-app-install game-app-copy-link';
      copy.type = 'button';
      copy.textContent = '링크 복사';
      const field = document.createElement('input');
      field.className = 'game-app-install-url';
      field.type = 'text';
      field.readOnly = true;
      field.hidden = true;
      field.setAttribute('aria-label', '앱 주소');
      field.value = installPageUrl();
      copy.addEventListener('click', async () => {
        try {
          if (!navigator.clipboard?.writeText) throw Error('Clipboard unavailable');
          await navigator.clipboard.writeText(installPageUrl());
          copy.textContent = '복사 완료';
        } catch {
          // Embedded browsers may prevent clipboard access. Offer manual selection.
          field.hidden = false;
          field.focus();
          field.select();
        }
      });
      dialog.append(copy, field);
    }
    document.body.append(dialog);
    installDialog = dialog;
    dialog.showModal();
    track('prompt_shown');
  }
  async function requestInstall(fromReminder = false) {
    if (knownInstalled() || installBusy) return;
    if (chromeHandoff && fromReminder !== true) { showInstallDialog(); return; }
    if (promptEvent) {
      const pending = promptEvent;
      promptEvent = null;
      installBusy = true;
      let failed = false;
      try {
        await pending.prompt();
        if (fromReminder !== true) track('prompt_shown');
        const result = await pending.userChoice;
        if (result?.outcome === 'accepted') { track('prompt_accepted'); rememberInstalled(); }
        else if (result?.outcome === 'dismissed') track('prompt_dismissed');
      } catch { failed = true; }
      finally { installBusy = false; snooze(); refreshInstall(); }
      if (failed && (apple || reminderEnabled)) showInstallDialog();
    } else if (apple || reminderEnabled) showInstallDialog();
  }
  for (const button of installs) {
    button.setAttribute('aria-label', appName + ' 앱 설치');
    button.addEventListener('click', requestInstall);
  }
  if (reminderEnabled) {
    // The game's menu signals when a student reaches the intro.
    // Never interrupt direct practice or gameplay.
    document.addEventListener('game-install-intro', () => {
      const last = Number(read(reminderKey) || 0);
      if (reminderShown || knownInstalled() || installBusy || Date.now() - last < fiveDays) return;
      reminderShown = true;
      showInstallDialog(true);
    });
  }
  refreshFull();
  refreshInstall();
  if (scope && location.pathname.startsWith(scope) && 'serviceWorker' in navigator && isSecureContext) {
    navigator.serviceWorker.register(scope + 'app-sw.js', {scope}).catch(error => console.warn(appName + ' install setup:', error));
  }
})();
