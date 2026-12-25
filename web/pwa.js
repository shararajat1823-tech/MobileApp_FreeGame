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
  const serviceWorkers = 'serviceWorker' in navigator && window.isSecureContext ? navigator.serviceWorker : null;
  let hasControlledPage = !!serviceWorkers?.controller;
  let updateReady = false;
  let checking = false;
  let checkFailed = false;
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

  function updateCard(card) {
    const online = navigator.onLine !== false;
    const pending = registration?.installing || registration?.waiting;
    // A waiting worker may disappear before the new controller can serve a reload.
    // The worker already calls skipWaiting and watchInstall prompts it as well.
    const ready = updateReady && serviceWorkers.controller?.state === 'activated' &&
      !registration?.waiting && !registration?.installing;
    const status = ready ? 'Update available' : !online ? 'Offline' :
      checkFailed ? 'Check failed' : pending ? 'Updating…' :
      checking || !registration ? 'Checking…' : 'Up to date';
    card.classList.add('gwp-update');
    card.innerHTML = '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay</strong><small></small></div>';
    card.querySelector('small').textContent = status;
    if (ready || (online && checkFailed)) {
      const button = document.createElement('button');
      button.textContent = ready ? 'Update App' : 'Retry';
      button.onclick = async () => {
        if (!ready) return registration ? checkForUpdate(true) : register();
        button.disabled = true;
        button.textContent = 'Updating…';
        if (registration?.waiting) {
          const activated = new Promise(resolve => {
            const done = () => { clearTimeout(timer); serviceWorkers.removeEventListener('controllerchange', done); resolve(true); };
            const timer = setTimeout(() => { serviceWorkers.removeEventListener('controllerchange', done); resolve(false); }, 10000);
            serviceWorkers.addEventListener('controllerchange', done);
            activateWaiting(registration.waiting);
          });
          if (!await activated) { checkFailed = true; mount(); return; }
        }
        refreshLatest();
      };
      card.append(button);
    }
  }

  async function checkForUpdate(force = false) {
    if (!registration || checking || updateReady || navigator.onLine === false) return;
    const now = Date.now();
    if (!force && now - lastUpdateCheck < updateCheckInterval) return;
    lastUpdateCheck = now;
    checking = true;
    checkFailed = false;
    mount();
    try {
      await registration.update();
      activateWaiting(registration.waiting);
    } catch {
      checkFailed = true;
    } finally {
      checking = false;
      mount();
    }
  }

  // Chromium can expose an installed worker after the first activation
  // request has raced the registration update. Retry only that worker.
  let activationRetry;
  function activateWaiting(worker, attempt = 0) {
    if (!worker || worker.state !== 'installed') return;
    clearTimeout(activationRetry);
    worker.postMessage({type:'GWP_ACTIVATE_UPDATE'});
    activationRetry = setTimeout(() => {
      if (worker.state !== 'installed' || registration?.waiting !== worker) return;
      if (attempt < 4) {
        // Refresh the registration if the page still sees the previous controller.
        if (attempt === 1 && navigator.onLine !== false) registration.update().catch(()=>{});
        activateWaiting(worker, attempt + 1);
      }
      else { checkFailed = true; mount(); }
    }, 400 * (attempt + 1));
  }

  function watchInstall() {
    const worker = registration.installing;
    if (!worker) return;
    const isUpdate = hasControlledPage || !!serviceWorkers?.controller;
    const stateChanged = () => {
      if (worker.state === 'redundant') checkFailed = true;
      if (isUpdate && worker.state === 'installed') activateWaiting(worker);
      if (isUpdate && worker.state === 'activated' && serviceWorkers.controller === worker) updateReady = true;
      mount();
    };
    worker.addEventListener('statechange', stateChanged);
    stateChanged();
  }

  async function register() {
    checkFailed = false;
    mount();
    try {
      registration = await navigator.serviceWorker.register(new URL('sw.js', base), {
        scope:base.pathname, updateViaCache:'none'
      });
      registration.addEventListener('updatefound', watchInstall);
      watchInstall();
      activateWaiting(registration.waiting);
      // register() already checks the worker script on navigation. Avoid a
      // second concurrent update when pageshow also schedules a check.
      lastUpdateCheck = Date.now();
    } catch {
      checkFailed = true;
    }
    mount();
  }

  function onControllerChange() {
    if (!serviceWorkers.controller) return;
    // A controllerchange on an already controlled document is an update.
    // Do not depend on browser-specific ServiceWorker wrapper identity.
    clearTimeout(activationRetry);
    if (hasControlledPage) updateReady = true;
    const controller = serviceWorkers.controller;
    if (controller.state === 'activating') controller.addEventListener('statechange', mount, {once:true});
    hasControlledPage = true;
    mount();
  }
  const isInstalled = () => mode.matches || navigator.standalone === true || installedThisSession;
  const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  // Only use the browser name for menu labels. Prefer a real install prompt when offered.
  function installSteps() {
    const ua = navigator.userAgent;
    if (isIOS()) {
      const share = '<svg class="gwp-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-4 4 4-4 4 4M7 9H4v12h16V9h-3"/></svg> Share';
      return [typeof navigator.share === 'function'
        ? '<button type="button" class="gwp-share-button">'+share+'</button>'
        : 'Safari '+share, 'Add to Home Screen', 'Add'];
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
    const ios = isIOS();
    const tip = ios
      ? 'Missing Add to Home Screen? Open GameWePlay in Safari and tap Share in the toolbar or page menu. Check Edit Actions if needed. Turn on Open as Web App if shown, then tap Add.'
      : 'Look for Install app or Add to Home screen in the menu. If unavailable, try another browser.';
    card.classList.add('gwp-hint');
    if (ios) card.classList.add('gwp-ios');
    card.innerHTML = `<div class="gwp-title"><img alt="" width="26" height="26">Install GameWePlay</div>
      <ol aria-label="Installation steps">${installSteps().map(step=>'<li>'+step+'</li>').join('')}</ol>
      <details>
        <summary aria-label="Installation help"><span aria-hidden="true">?</span></summary>
        <p>${tip}</p>
        <button type="button" aria-live="polite">Copy link</button>
        <input hidden readonly aria-label="GameWePlay link">
      </details>`;
    const help = card.querySelector('details');
    const share = card.querySelector('.gwp-share-button');
    if (share) share.onclick = async () => {
      try {
        await navigator.share({title:'GameWePlay', url:base.href});
      } catch {
        // Cancelling the native sheet is also how players return if the action is missing.
        help.open = true;
      }
    };
    const copy = help.querySelector('button');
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

  // For now the owner wants players on the web app, not the downloaded Android app (APK), which
  // can't update itself. Android visitors are asked to uninstall that app and install the web app
  // with the install card below the notice. Most downloaded copies are called MiniPlay, so the
  // notice names that. It hides once the web app is installed or Done is tapped, and stops by
  // itself on 1 April 2027. Add ?app-notice to the address to preview it on any device.
  const oldAppKey = 'miniplay.old-app-notice';
  function wantsOldAppNotice() {
    if (/[?&]app-notice(?:[=&]|$)/.test(location.search)) return true;
    if (!/Android/i.test(navigator.userAgent) || isInstalled() || Date.now() >= Date.UTC(2027, 3, 1)) return false;
    try { return !localStorage.getItem(oldAppKey); } catch { return true; }
  }

  function showOldAppNotice() {
    if (!wantsOldAppNotice()) {
      document.querySelectorAll('.gwp-old-app').forEach(el => el.remove());
      return;
    }
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      if (slot.parentNode.querySelector(':scope > .gwp-old-app')) return;
      const note = document.createElement('section');
      note.className = 'gwp-old-app';
      note.setAttribute('aria-label', 'Switch to the GameWePlay web app');
      note.innerHTML = '<strong>Have the downloaded Android app? Switch to the web app</strong>' +
        '<p>That app (called MiniPlay on most phones) doesn\'t update itself, so it misses new games and fixes. ' +
        'The web app has every game, works offline and always stays up to date.</p>' +
        '<ol><li>Uninstall the old app.</li><li>Tap Install app below.</li></ol>' +
        '<div class="gwp-old-app-foot"><small>Scores saved in the old app don\'t carry over.</small><button type="button">Done</button></div>';
      note.querySelector('button').addEventListener('click', () => {
        try { localStorage.setItem(oldAppKey, String(Date.now())); } catch {}
        document.querySelectorAll('.gwp-old-app').forEach(el => el.remove());
      });
      // Straight above the install card it points to (and above an "Update ready" card). The
      // home page grid stays the last element of main.
      const update = slot.previousElementSibling?.matches('[data-gwp-update]') ? slot.previousElementSibling : null;
      (update || slot).before(note);
    });
  }

  function mount() {
    // On iPhone and iPad the Share menu is the first step, so show it immediately.
    const hint = manual || (isIOS() && !deferredPrompt && typeof navigator.install !== 'function');
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      const status = updateReady || isInstalled();
      slot.hidden = status && !('serviceWorker' in navigator && window.isSecureContext);
      if (slot.hidden) return;
      const existing = slot.firstElementChild;
      // Activation can fire several events between touchstart and click.
      // Preserve the enabled update button so the tap reaches its handler.
      if (status && (updateReady || registration?.waiting) &&
          existing?.classList.contains('gwp-update') &&
          existing.querySelector('button:enabled')?.textContent === 'Update App') return;
      if (!status && existing && !existing.classList.contains('gwp-update') &&
          existing.classList.contains('gwp-hint') === hint) return;
      slot.setAttribute('aria-live','polite');
      const card = document.createElement('div');
      card.className = 'gwp-install';
      if (status) {
        updateCard(card);
      } else if (hint) {
        showHint(card);
      } else {
        card.innerHTML = '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay app</strong><small>All your games, one tap away.</small></div><button type="button">Install app</button>';
        card.querySelector('button').addEventListener('click', install);
      }
      card.querySelector('img').src = icon;
      slot.replaceChildren(card);
      if (card.classList.contains('gwp-ios')) {
        slot.parentElement.querySelector(':scope > .ax-hero')?.after(slot);
      }
      // Keep available updates easy to find, even with a long game catalog.
      if (updateReady && slot.parentElement?.querySelector(':scope > .ax-header')) {
        const note = slot.previousElementSibling?.matches('.gwp-old-app') ? slot.previousElementSibling : null;
        slot.parentElement.querySelector(':scope > .ax-header').after(...(note ? [note, slot] : [slot]));
      }
    });
    showOldAppNotice();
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

  // Listen immediately, even if DOMContentLoaded or registration is delayed.
  serviceWorkers?.addEventListener('controllerchange', onControllerChange);
  const init = () => {
    mount();
    if (serviceWorkers) {
      register();
      window.addEventListener('pageshow', () => checkForUpdate());
      window.addEventListener('offline', mount);
      window.addEventListener('online', () => registration ? checkForUpdate(true) : register());
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible') return;
        checkForUpdate();
      });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init,{once:true});
  else init();
})();
