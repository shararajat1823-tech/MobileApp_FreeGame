/* Browser-only installation. The native Android WebView never loads this file. */
(() => {
  'use strict';
  if (!/^https?:$/.test(location.protocol) || window.MiniPlayApp) return;
  const base = new URL('./', document.currentScript.src);
  const mode = matchMedia('(display-mode: standalone)');
  let deferredPrompt = null;
  let installedThisSession = false;
  let prompting = false;
  const isInstalled = () => mode.matches || navigator.standalone === true || installedThisSession;
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function mount() {
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      slot.hidden = isInstalled();
      if (slot.hidden || slot.firstElementChild) return;
      const card = document.createElement('div');
      card.className = 'gwp-install';
      card.innerHTML = '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay app</strong><small>All your games, one tap away.</small></div><button type="button">Install app</button>';
      card.querySelector('img').src = new URL('icons/icon-192.png?v=2', base).href;
      card.querySelector('button').addEventListener('click', install);
      slot.append(card);
    });
  }

  function showGuide() {
    const previous = document.querySelector('.gwp-guide');
    if (previous?.open) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'gwp-guide';
    dialog.setAttribute('aria-labelledby','gwp-guide-title');
    let instructions;
    if (isIOS()) {
      instructions = '<p>Install directly to your iPhone or iPad home screen.</p><ol><li>Open this website in Safari.</li><li>Tap Share (square with an upward arrow).</li><li>Choose Add to Home Screen, enable Open as Web App if offered, then tap Add.</li></ol>';
    } else if (/Android/i.test(navigator.userAgent)) {
      instructions = '<p>If the install prompt did not appear:</p><ol><li>Open GameWePlay in Chrome or another compatible browser.</li><li>Open the browser menu (⋮).</li><li>Choose Install app or Add to Home screen, if available.</li></ol>';
    } else {
      instructions = '<p>If the install prompt did not appear:</p><ol><li>Open GameWePlay in Chrome or Edge.</li><li>Look for the install icon in the address bar or an Install app option in the browser menu.</li><li>Confirm installation. If no option is offered, you can still play in your browser.</li></ol>';
    }
    dialog.innerHTML = '<h2 id="gwp-guide-title">Install GameWePlay</h2>'+instructions+'<button type="button">Got it</button>';
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    document.body.append(dialog);
    dialog.showModal();
  }

  async function install() {
    if (isInstalled() || prompting) return;
    if (!deferredPrompt) { showGuide(); return; }
    const prompt = deferredPrompt;
    deferredPrompt = null;
    prompting = true;
    try {
      // A real user click is required; never invoke this automatically.
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      showGuide();
    } finally {
      prompting = false;
      mount();
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    mount();
  });
  window.addEventListener('appinstalled', () => {
    installedThisSession = true;
    deferredPrompt = null;
    document.querySelector('.gwp-guide[open]')?.close();
    mount();
  });
  if (mode.addEventListener) mode.addEventListener('change', mount);
  else mode.addListener(mount);
  window.GameWePlayPWA = { mount };

  const init = () => {
    mount();
    if ('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register(new URL('sw.js', base), {scope:base.pathname, updateViaCache:'none'})
        .catch(error => console.warn('GameWePlay offline setup unavailable:', error));
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init,{once:true});
  else init();
})();
