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

  // One time only: on 23 December 2026 the Android app moved to a fixed signing key, so phones
  // can't update copies installed before then. Android visitors are asked to reinstall it. Most of
  // those copies are still called MiniPlay, so the notice names that. It stops by itself on
  // 1 April 2027; add ?app-notice to the address to preview it on any device.
  const apkUrl = 'https://github.com/shararajat1823-tech/MobileApp_FreeGame/releases/download/latest-debug/app-debug.apk';
  const reinstallKey = 'miniplay.reinstall';
  function wantsReinstallNotice() {
    if (/[?&]app-notice(?:[=&]|$)/.test(location.search)) return true;
    if (!/Android/i.test(navigator.userAgent) || Date.now() >= Date.UTC(2027, 3, 1)) return false;
    try { return !localStorage.getItem(reinstallKey); } catch { return true; }
  }

  function showReinstallNotice() {
    if (!wantsReinstallNotice()) return;
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      if (slot.parentNode.querySelector(':scope > .gwp-reinstall')) return;
      const note = document.createElement('section');
      note.className = 'gwp-reinstall';
      note.setAttribute('aria-label', 'GameWePlay app update');
      note.innerHTML = '<strong>Have the GameWePlay Android app (APK)? Reinstall it once</strong>' +
        '<p>Copies installed before 24 December 2026 can\'t be updated. On most phones the old app is called MiniPlay.</p>' +
        '<ol><li>Uninstall the old app.</li><li>Download and install the new one.</li></ol>' +
        '<small>Only needed this once: after this, updates install normally. Scores saved in the old app will reset.</small>' +
        '<div class="gwp-reinstall-actions"><a href="' + apkUrl + '">Download the new app</a><button type="button">Done</button></div>';
      note.querySelector('a').addEventListener('click', () => {
        try { window.gtag?.('event', 'app_reinstall_download'); } catch {}
      });
      note.querySelector('button').addEventListener('click', () => {
        try { localStorage.setItem(reinstallKey, String(Date.now())); } catch {}
        document.querySelectorAll('.gwp-reinstall').forEach(el => el.remove());
      });
      // Above the install card (and an "Update ready" card), so players read it first. The home
      // page grid stays the last element of main.
      const update = slot.previousElementSibling?.matches('[data-gwp-update]') ? slot.previousElementSibling : null;
      (update || slot).before(note);
    });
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
    showReinstallNotice();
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
