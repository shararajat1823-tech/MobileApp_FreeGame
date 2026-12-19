/* Browser-only installation. The native Android WebView never loads this file. */
(() => {
  'use strict';
  if (!/^https?:$/.test(location.protocol) || window.MiniPlayApp) return;
  const base = new URL('./', document.currentScript.src);
  const icon = new URL('icons/icon-192.png?v=2', base).href;
  const mode = matchMedia('(display-mode: standalone)');
  let deferredPrompt = null;
  let installedThisSession = false;
  let prompting = false;
  let manual = false;
  let registration = null;
  let lastUpdateCheck = 0;
  let lastController = null;
  let updateReady = false;
  const updateCheckInterval = 30000;

  function refreshLatest() {
    // Returning home from a deep-linked game can leave its hash behind.
    // Clear it when refreshing the hub so the new version opens the hub.
    if (document.querySelector('main .list') && location.hash) {
      const url = new URL(location.href);
      url.hash = '';
      history.replaceState(history.state, '', url);
    }
    location.reload();
  }

  function showUpdateIfReady() {
    if (!updateReady) return;
    // An active game has no install slot. Wait until the player returns home.
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      if (slot.previousElementSibling?.matches('[data-gwp-update]')) return;
      const update = document.createElement('div');
      update.dataset.gwpUpdate = '';
      update.className = 'gwp-install gwp-update';
      update.setAttribute('role','status');
      update.innerHTML = '<div class="gwp-copy"><strong>Update ready</strong><small>Your games and saved scores stay on this device.</small></div><button type="button">Update now</button>';
      update.querySelector('button').addEventListener('click', refreshLatest);
      slot.before(update);
    });
  }

  function checkForUpdate(force = false) {
    if (!registration || navigator.onLine === false) return;
    const now = Date.now();
    if (!force && now - lastUpdateCheck < updateCheckInterval) return;
    lastUpdateCheck = now;
    // Do not clear site storage or interfere with a game if offline.
    registration.update().catch(error => console.debug('GameWePlay update check:',error.message));
  }

  function canAutoRefresh() {
    return !!document.querySelector('main .list') && !location.hash &&
      document.visibilityState === 'visible' && !prompting && !document.querySelector('dialog[open], .gwp-hint details[open]');
  }

  function onControllerChange() {
    const controller = navigator.serviceWorker.controller;
    const replacingExisting = !!lastController && !!controller && controller !== lastController;
    lastController = controller;
    if (!replacingExisting) return; // First install is not an update.
    updateReady = true;
    if (canAutoRefresh()) refreshLatest(); // Hub only, never reload active gameplay.
    else showUpdateIfReady();
  }
  const isInstalled = () => mode.matches || navigator.standalone === true || installedThisSession;
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Only use the browser name for menu labels. Prefer a real install prompt when offered.
  function installSteps() {
    const ua = navigator.userAgent;
    if (isIOS()) {
      return ['<svg class="gwp-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-4 4 4-4 4 4M7 9H4v12h16V9h-3"/></svg> Share',
        'Add to Home Screen', 'Add'];
    }
    if (/Android/i.test(ua)) {
      const chrome = /Chrome\//.test(ua) && !/EdgA|SamsungBrowser|OPR|; wv/.test(ua);
      return chrome ? ['Menu', 'Install and create shortcut', 'Install'] : ['Menu', 'Add to Home screen', 'Add'];
    }
    if (/Macintosh/.test(ua) && /Version\/.*Safari\//.test(ua) && !/Chrom(e|ium)\//.test(ua)) {
      return ['File', 'Add to Dock', 'Add'];
    }
    if (/Edg\//.test(ua)) return ['More tools', 'Apps', 'Install this site as an app'];
    if (/Firefox\//.test(ua) && /Windows/.test(ua)) return ['Address bar', 'Web apps', 'Pin to taskbar'];
    if (/Chrome\//.test(ua) && !/OPR\//.test(ua)) return ['Address bar', 'Install', 'Confirm'];
    return ['Browser menu', 'Install app or bookmark'];
  }

  function showHint(card) {
    const tip = isIOS()
      ? 'Use your browser’s Share button. Check Edit Actions if the option is missing. Turn on Open as Web App if offered.'
      : 'Look for Install app or Add to Home screen in the menu. If unavailable, try another browser.';
    card.classList.add('gwp-hint');
    card.innerHTML = `<div class="gwp-title"><img alt="" width="26" height="26">Install GameWePlay</div>
      <ol aria-label="Installation steps">${installSteps().map(step=>'<li>'+step+'</li>').join('')}</ol>
      <details>
        <summary aria-label="Installation help"><span aria-hidden="true">?</span></summary>
        <p>${tip}</p>
        <button type="button" aria-live="polite">Copy link</button>
        <input hidden readonly aria-label="GameWePlay link">
      </details>`;
    const copy = card.querySelector('button');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(base.href);
        copy.textContent = 'Link copied';
      } catch {
        const input = card.querySelector('input');
        input.value = base.href;
        input.hidden = false;
        copy.textContent = 'Select and copy the link below';
        input.focus();
        input.select();
      }
    };
  }

  function mount() {
    // On iPhone and iPad the Share menu is the first step, so show it immediately.
    const hint = manual || (isIOS() && !deferredPrompt && typeof navigator.install !== 'function');
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      slot.hidden = isInstalled();
      if (slot.hidden || slot.firstElementChild?.classList.contains('gwp-hint') === hint) return;
      slot.setAttribute('aria-live','polite');
      const card = document.createElement('div');
      card.className = 'gwp-install';
      if (hint) {
        showHint(card);
      } else {
        card.innerHTML = '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay app</strong><small>All your games, one tap away.</small></div><button type="button">Install app</button>';
        card.querySelector('button').addEventListener('click', install);
      }
      card.querySelector('img').src = icon;
      slot.replaceChildren(card);
    });
    showUpdateIfReady();
  }

  async function install() {
    if (isInstalled() || prompting) return;
    const prompt = deferredPrompt;
    deferredPrompt = null;
    prompting = true;
    try {
      if (prompt) {
        await prompt.prompt();
        await prompt.userChoice;
      } else if (typeof navigator.install === 'function') {
        await navigator.install();
        installedThisSession = true;
      } else {
        manual = true;
      }
    } catch (error) {
      if (error?.name !== 'AbortError') manual = true;
    } finally {
      prompting = false;
      mount();
    }
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    manual = false;
    mount();
  });
  window.addEventListener('appinstalled', () => {
    installedThisSession = true;
    deferredPrompt = null;
    mount();
  });
  if (mode.addEventListener) mode.addEventListener('change', mount);
  else mode.addListener(mount);
  window.GameWePlayPWA = { mount };

  const init = () => {
    mount();
    if ('serviceWorker' in navigator && window.isSecureContext) {
      lastController = navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
      navigator.serviceWorker.register(new URL('sw.js', base), {scope:base.pathname, updateViaCache:'none'})
        .then(reg => {
          registration = reg;
          // Registration itself checks the worker. Recheck existing installs on launch.
          if (navigator.serviceWorker.controller) checkForUpdate();
        })
        .catch(error => console.warn('GameWePlay offline setup unavailable:', error));
      window.addEventListener('pageshow', () => checkForUpdate());
      window.addEventListener('online', () => checkForUpdate(true));
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        if (updateReady && canAutoRefresh()) refreshLatest();
        else checkForUpdate();
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init,{once:true});
  else init();
})();
