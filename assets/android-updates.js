(() => {
  const capacitor = window.Capacitor;
  const native = capacitor?.getPlatform?.() === 'android' && capacitor.isPluginAvailable('AndroidUpdates')
    ? capacitor.Plugins.AndroidUpdates : null;
  const webRelease = Number(document.querySelector('meta[name="ek-axis-web-release"]')?.content);
  const isMobile = matchMedia('(max-width:767px), (max-width:1024px) and (pointer:coarse)');
  if (!native && !webRelease) return;
  const filename = /^(\d{10})-EK-Axis-(\d+\.\d+\.\d+)\.apk$/;
  let session;
  let menu;

  function renderBadge() {
    const available = Boolean(session?.authorized() && session.release);
    document.documentElement.classList.toggle('ek-axis-update-available', available);
    document.getElementById('axisMobileNav')?.querySelector('[data-page="more"]')
      ?.setAttribute('aria-label', available ? 'More — Update available' : 'More');
    if (menu) menu.querySelector('small').textContent = available ? 'Update available' : 'Check for the latest version';
  }

  async function check(current) {
    if (current.pending) return current.pending;
    current.pending = (async () => {
      if (!native) {
        const response = await fetch('./web-release.json', {cache: 'no-store', signal: AbortSignal.timeout(10000)});
        if (!response.ok) throw new Error('Version unavailable');
        const {version} = await response.json();
        if (!Number.isSafeInteger(version) || version < webRelease) throw new Error('Invalid web version');
        if (session !== current || !current.authorized()) return;
        current.release = version > webRelease ? {version} : null;
        renderBadge();
        return;
      }
      const [{code, name}, {data, error}] = await Promise.all([
        native.installedVersion(),
        current.storage.list('', {limit: 1, sortBy: {column: 'name', order: 'desc'}}),
      ]);
      if (session !== current || !current.authorized()) return;
      current.version = name;
      if (error) throw error;
      const file = data?.[0]?.name;
      const match = filename.exec(file || '');
      current.release = match && Number(match[1]) > code ? {file, version: match[2]} : null;
      renderBadge();
    })();
    try { await current.pending; } finally { current.pending = null; }
  }

  async function openDialog(current, manual = false) {
    if (document.getElementById('ekAxisUpdateDialog')) return;
    const dialog = document.createElement('dialog');
    dialog.id = 'ekAxisUpdateDialog';
    dialog.className = 'ek-axis-update-dialog';
    dialog.lang = 'en';
    dialog.dir = 'ltr';
    dialog.setAttribute('aria-labelledby', 'ekAxisUpdateTitle');
    dialog.innerHTML = `
      <div class="ek-axis-update-heading">
        <span class="ek-axis-update-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
        </span>
        <h2 id="ekAxisUpdateTitle">App update</h2>
      </div>
      <dl class="ek-axis-update-details" hidden>
        <div><dt>Current version</dt><dd data-current></dd></div>
        <div data-release hidden><dt>New version</dt><dd data-new></dd></div>
      </dl>
      <p role="status"></p>
      <div class="ek-axis-update-actions">
        <button type="button" data-later>Close</button>
        <button type="button" data-download hidden>${native ? 'Download update' : 'Reload to update'}</button>
      </div>
    `;
    const status = dialog.querySelector('[role=status]');
    const close = dialog.querySelector('[data-later]');
    const download = dialog.querySelector('[data-download]');
    close.onclick = () => dialog.close();
    dialog.addEventListener('close', () => {
      // The shared navigation moves into the active modal. Return it before removing the host.
      const mobileNav = dialog.querySelector('#axisMobileNav');
      if (mobileNav) document.body.append(mobileNav);
      dialog.remove();
    }, {once: true});
    status.textContent = 'Checking for updates…';
    document.body.append(dialog);
    dialog.showModal();
    try {
      if (!current?.authorized()) {
        status.textContent = 'Sign in to check for updates.';
        return;
      }
      if (manual) await check(current);
      if (!dialog.open || !current.authorized()) return;
      dialog.querySelector('.ek-axis-update-details').hidden = false;
      dialog.querySelector('[data-current]').textContent = current.version;
      const release = current.release;
      if (!release) {
        status.textContent = 'You’re on the latest version.';
        return;
      }
      dialog.querySelector('h2').textContent = 'Update available';
      dialog.querySelector('[data-release]').hidden = false;
      dialog.querySelector('[data-new]').textContent = release.version;
      status.textContent = '';
      close.textContent = 'Later';
      download.hidden = false;
      download.onclick = async () => {
        download.disabled = true;
        try {
          if (!current.authorized()) throw new Error('Session changed');
          if (!native) {
            location.reload();
            download.disabled = false;
            return;
          }
          const {data, error} = await current.storage.createSignedUrl(release.file, 120, {
            download: `EK-Axis-${release.version}.apk`,
          });
          if (error || !data?.signedUrl || !current.authorized()) throw new Error('Download unavailable');
          await native.openDownload({url: data.signedUrl});
          dialog.close();
        } catch {
          status.textContent = 'Couldn’t open the download. Try again.';
          download.disabled = false;
        }
      };
    } catch {
      status.textContent = 'Couldn’t check for updates. Check your connection and try again.';
    }
  }

  window.mountEkAxisAndroidUpdates = (primary) => {
    if (menu?.parentElement === primary) return;
    if (menu) {
      primary.append(menu);
      return;
    }
    menu = document.createElement('button');
    menu.type = 'button';
    menu.className = 'ek-axis-updates-menu';
    menu.innerHTML = '<span class="workspace-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg></span><span>Check for updates</span><small class="axis-more-description"></small>';
    menu.onclick = () => openDialog(session, true);
    primary.append(menu);
    renderBadge();
  };

  async function refresh(current) {
    await check(current);
    const releaseId = current.release?.version;
    if (session !== current || !current.authorized() || !releaseId ||
        current.announced === releaseId) return;
    current.announced = releaseId;
    await openDialog(current);
  }

  window.checkEkAxisAndroidUpdate = async (client, authorized) => {
    session = {
      storage: native ? client.storage.from('ek-axis-android-updates') : null,
      version: webRelease,
      authorized,
    };
    renderBadge();
    await refresh(session);
  };
  window.resetEkAxisAndroidUpdate = () => {
    session = null;
    document.getElementById('ekAxisUpdateDialog')?.close();
    renderBadge();
  };
  if (!native) {
    const mountDesktop = () => {
      const settings = document.getElementById('workspaceSettings');
      if (!settings || isMobile.matches) return;
      let host = document.getElementById('axisDesktopUpdates');
      if (!host) {
        host = document.createElement('div');
        host.id = 'axisDesktopUpdates';
        host.dataset.workspaceGenerated = '';
        const account = document.getElementById('axisDesktopAccountButton');
        (account || settings).after(host);
      }
      window.mountEkAxisAndroidUpdates(host);
    };
    mountDesktop();
    document.addEventListener('DOMContentLoaded', mountDesktop, {once: true});
    isMobile.addEventListener('change', mountDesktop);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && session?.authorized()) refresh(session).catch(() => {});
  });
})();
