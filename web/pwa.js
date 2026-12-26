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
  const isAndroid = () => /Android/i.test(navigator.userAgent);

  // Only use the browser name for menu labels. Prefer a real install prompt when offered.
  function installSteps() {
    const ua = navigator.userAgent;
    if (isAndroid()) {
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

  // Illustrate the browser toolbar. Web Share opens a different menu on iOS.
  function iosGuide(help) {
    const device = /iPhone|iPod/.test(navigator.userAgent) ? 'iPhone' : 'iPad';
    return `<details open>
      <summary><img alt="" width="30" height="30">Install on ${device}</summary>
      <ol aria-label="Installation steps">
        <li><div class="gwp-browser" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M12 15V2m-4 4 4-4 4 4M7 9H4v12h16V9h-3"/></svg>
          <svg viewBox="0 0 100 30"><rect width="100" height="30" rx="15" fill="#61636a"/><text x="50" y="19" text-anchor="middle" font-size="10" fill="white">gameweplay.com</text></svg></div>Browser Share</li>
        <li><div class="gwp-add" aria-hidden="true"><span>+</span></div>Add to Home Screen</li>
        <li><div class="gwp-screen" aria-hidden="true"><img src="${icon}" alt="">GameWePlay</div>Tap Add</li>
      </ol>
      <details class="gwp-safari">
        <summary><span aria-hidden="true"></span>Option missing? Try Safari</summary>
        <p>Copy the link and paste it into Safari. Tap Share in the toolbar or page menu, then Add to Home Screen. If it’s missing, scroll down to Edit Actions. Turn on Open as Web App if shown, then tap Add.</p>
        ${help}
      </details>
    </details>`;
  }

  function showHint(card, ios) {
    const copyLink = `<button type="button" aria-live="polite">Copy link</button>
      <input hidden readonly aria-label="GameWePlay link">`;
    card.classList.add('gwp-hint');
    if (ios) card.classList.add('gwp-ios');
    card.innerHTML = ios ? iosGuide(copyLink) : `<div class="gwp-title"><img alt="" width="26" height="26">Install GameWePlay</div>
      <ol aria-label="Installation steps">${installSteps().map(step=>'<li>'+step+'</li>').join('')}</ol>
      <details>
        <summary aria-label="Installation help"><span aria-hidden="true">?</span></summary>
        <p>Look for Install app or Add to Home screen in the menu. If unavailable, try another browser.</p>
        ${copyLink}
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

  // For now the owner wants players on the web app, not the downloaded Android app (APK), which
  // can't update itself. Android visitors are asked to uninstall that app and install the web app
  // with the install card below the notice. Most downloaded copies are called MiniPlay, so the
  // notice names that. It hides once the web app is installed or Done is tapped, and stops by
  // itself on 1 April 2027. Add ?app-notice to the address to preview it on any device.
  const oldAppKey = 'miniplay.old-app-notice';
  function wantsOldAppNotice() {
    if (/[?&]app-notice(?:[=&]|$)/.test(location.search)) return true;
    if (!isAndroid() || isInstalled() || Date.now() >= Date.UTC(2027, 3, 1)) return false;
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
      note.innerHTML = '<details><summary>Have MiniPlay? Switch to the web app</summary>' +
        '<p>The downloaded app can’t update itself. The web app updates automatically.</p>' +
        '<ol><li>Uninstall the old app.</li><li>Tap Install GameWePlay below.</li></ol>' +
        '<div class="gwp-old-app-foot"><small>Scores saved in the old app don\'t carry over.</small><button type="button">Done</button></div></details>';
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
    const ios = isIOS();
    const hint = ios || manual;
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
        showHint(card, ios);
      } else {
        card.innerHTML = isAndroid()
          ? '<button type="button"><img alt="" width="30" height="30">Install GameWePlay</button>'
          : '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay app</strong><small>All your games, one tap away.</small></div><button type="button">Install app</button>';
        card.querySelector('button').addEventListener('click', install);
      }
      card.querySelector('img').src = icon;
      slot.replaceChildren(card);
      if (!status && (ios || isAndroid())) {
        if (!ios) card.classList.add('gwp-android');
        const hero = slot.parentElement.querySelector(':scope > .ax-hero');
        if (hero && !slot.previousElementSibling?.matches('.gwp-old-app')) hero.after(slot);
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
