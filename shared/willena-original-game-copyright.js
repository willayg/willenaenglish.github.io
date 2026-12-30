/* For independent games that launch directly into play, show the credit only
   until the first actual player interaction. Never intercept game input. */
(() => {
  const credit = document.querySelector('.willena-original-game-copyright[data-copyright-first-action]');
  if (!credit) return;
  const controls = credit.dataset.copyrightFirstAction;
  const dismiss = (event) => {
    if (!(event.target instanceof Element) || !event.target.closest(controls)) return;
    credit.hidden = true;
    document.removeEventListener('pointerdown', dismiss, true);
    document.removeEventListener('keydown', dismiss, true);
    document.removeEventListener('click', dismiss, true);
  };
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('keydown', dismiss, true);
  document.addEventListener('click', dismiss, true);
})();
