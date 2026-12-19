(() => {
  'use strict';
  const {scope, appName, page} = document.currentScript.dataset;
  const root = document.documentElement;
  root.dataset.gamePage = page;
  const buttons = [...document.querySelectorAll('[data-game-fullscreen]')];
  const installs = [...document.querySelectorAll('[data-game-install]')];
  const standalone = window.matchMedia('(display-mode: standalone)');
  const appFullscreen = window.matchMedia('(display-mode: fullscreen)');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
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
  function refreshInstall() {
    for (const button of installs) button.hidden = justInstalled || inApp() || (!apple && !promptEvent);
  }
  addEventListener('beforeinstallprompt', event => {
    if (!installs.length || inApp()) return;
    event.preventDefault();
    promptEvent = event;
    refreshInstall();
  });
  addEventListener('appinstalled', () => { promptEvent = null; justInstalled = true; refreshInstall(); });
  for (const media of [standalone, appFullscreen]) media.addEventListener?.('change', () => { refreshFull(); refreshInstall(); });
  function showAppleHelp() {
    const dialog = document.createElement('dialog');
    dialog.className = 'game-app-dialog';
    const heading = document.createElement('h2');
    heading.textContent = 'Install ' + appName;
    const desc = document.createElement('p');
    desc.textContent = 'In Safari, tap Share, then Add to Home Screen. If you see Open as Web App, leave it on and tap Add.';
    const close = document.createElement('button');
    close.className = 'game-app-button game-app-install';
    close.type = 'button';
    close.textContent = 'Done';
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    dialog.append(heading, desc, close);
    document.body.append(dialog);
    dialog.showModal();
  }
  for (const button of installs) {
    button.setAttribute('aria-label', 'Install ' + appName);
    button.addEventListener('click', async () => {
      if (promptEvent) {
        const pending = promptEvent;
        promptEvent = null;
        try { await pending.prompt(); const result = await pending.userChoice; justInstalled = result?.outcome === 'accepted'; }
        catch { if (apple) showAppleHelp(); }
        refreshInstall();
      } else if (apple) showAppleHelp();
    });
  }
  refreshFull();
  refreshInstall();
  if (scope && location.pathname.startsWith(scope) && 'serviceWorker' in navigator && isSecureContext) {
    navigator.serviceWorker.register(scope + 'app-sw.js', {scope}).catch(error => console.warn(appName + ' install setup:', error));
  }
})();
