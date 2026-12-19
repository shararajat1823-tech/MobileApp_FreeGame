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
      document.visibilityState === 'visible' && !prompting && !document.querySelector('dialog[open]');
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

  function mount() {
    document.querySelectorAll('[data-gwp-install]').forEach(slot => {
      slot.hidden = isInstalled();
      if (slot.hidden || slot.firstElementChild) return;
      const card = document.createElement('div');
      card.className = 'gwp-install';
      card.innerHTML = '<img alt="" width="44" height="44"><div class="gwp-copy"><strong>GameWePlay app</strong><small>All your games, one tap away.</small></div><button type="button">Install app</button>';
      card.querySelector('img').src = icon;
      card.querySelector('button').addEventListener('click', install);
      slot.append(card);
    });
    showUpdateIfReady();
  }

  // Browser identification only changes the help text. Installation depends on browser capabilities.
  function installSteps() {
    const ua = navigator.userAgent;
    if (isIOS()) {
      return [
        'Tap <strong>Share</strong> <svg class="gwp-share" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V2m-4 4 4-4 4 4M7 9H4v12h16V9h-3"/></svg> in your browser.',
        'Tap <strong>Add to Home Screen</strong>.',
        'Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.'
      ];
    }
    if (/Android/i.test(ua)) {
      const chrome = /Chrome\//.test(ua) && !/EdgA|SamsungBrowser|OPR|; wv/.test(ua);
      return [
        'Open the browser menu <strong>⋮</strong>.',
        chrome ? 'Choose <strong>Install and create shortcut</strong> or <strong>Add to Home screen</strong>.'
               : 'Look for <strong>Install app</strong> or <strong>Add to Home screen</strong>.',
        'Tap <strong>Install</strong> or <strong>Add</strong> to confirm.'
      ];
    }
    if (/Macintosh/.test(ua) && /Version\/.*Safari\//.test(ua) && !/Chrom(e|ium)\//.test(ua)) {
      return ['Open the <strong>File</strong> menu in Safari.', 'Choose <strong>Add to Dock</strong>, then click <strong>Add</strong>.'];
    }
    if (/Edg\//.test(ua)) {
      return ['Open the <strong>…</strong> menu, then <strong>More tools → Apps</strong>.',
        'Choose <strong>Install this site as an app</strong> and confirm.'];
    }
    if (/Firefox\//.test(ua) && /Windows/.test(ua)) {
      return ['Click the <strong>Web apps</strong> button in the address bar if available.',
        'Choose <strong>Yes</strong> if asked to pin GameWePlay to your taskbar.'];
    }
    if (/Chrome\//.test(ua) && !/OPR\//.test(ua)) {
      return ['Click the <strong>Install</strong> icon in the address bar or open <strong>⋮ → Cast, save, and share</strong>.',
        'Choose <strong>Install page as app</strong> if shown, then confirm.'];
    }
    return ['Check your browser menu for <strong>Install app</strong> or <strong>Add to Home Screen</strong>.',
      'If neither is available, bookmark GameWePlay or open the link in another browser.'];
  }

  function showGuide() {
    if (isInstalled() || document.querySelector('.gwp-guide[open]')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'gwp-guide';
    dialog.setAttribute('aria-labelledby','gwp-guide-title');
    const steps = installSteps();
    if (typeof dialog.showModal !== 'function') {
      alert(steps.map((step,i) => (i+1)+'. '+step.replace(/<[^>]+>/g,'')).join('\n')+'\n\nIf unavailable, open '+base.href+' in another browser.');
      return;
    }
    dialog.innerHTML = `<h2 id="gwp-guide-title" tabindex="-1" autofocus><img alt="" width="38" height="38">Install GameWePlay</h2>
      <ol>${steps.map(step => '<li>'+step+'</li>').join('')}</ol>
      <details>
        <summary>Can’t find the install option?</summary>
        <p>${isIOS() ? 'Scroll to the bottom of Share and check <strong>Edit Actions</strong> if shown.' : 'Some browsers only offer a shortcut.'}
          If the option is missing, choose <strong>Open in browser</strong> where available or copy the link to another browser.</p>
        <button type="button" class="gwp-copy-link" aria-live="polite">Copy link</button>
        <input hidden readonly aria-label="GameWePlay link">
      </details>
      <button type="button" class="gwp-done">Got it</button>`;
    dialog.querySelector('img').src = icon;
    const copy = dialog.querySelector('.gwp-copy-link');
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(base.href);
        copy.textContent = 'Link copied';
      } catch {
        const input = dialog.querySelector('input');
        input.value = base.href;
        input.hidden = false;
        copy.textContent = 'Select and copy the link below';
        input.focus();
        input.select();
      }
    };
    dialog.querySelector('.gwp-done').onclick = () => dialog.close();
    dialog.addEventListener('close', () => dialog.remove(), {once:true});
    document.body.append(dialog);
    dialog.showModal();
  }

  async function install() {
    if (isInstalled() || prompting) return;
    const prompt = deferredPrompt;
    deferredPrompt = null;
    prompting = true;
    try {
      // A real user click is required; never invoke this automatically.
      if (prompt) {
        await prompt.prompt();
        await prompt.userChoice;
      } else if (typeof navigator.install === 'function') {
        await navigator.install();
        installedThisSession = true;
      } else {
        showGuide();
      }
    } catch (error) {
      if (error?.name !== 'AbortError') showGuide();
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
