/* Willena Students PWA: one shared install controller for login, dashboard and Settings. */
(() => {
  let installPrompt = null;
  let installedThisPage = false;
  let prompting = false;
  const displayMode = matchMedia('(display-mode: standalone)');
  const installed = () => installedThisPage || displayMode.matches || navigator.standalone === true;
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
    installedThisPage = true;
    installPrompt = null;
    update();
  });
  displayMode.addEventListener?.('change', update);
  async function requestInstall() {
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
        const choice = await prompt.userChoice;
        if (choice?.outcome === 'accepted') installedThisPage = true;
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
  function init() {
    update();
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
