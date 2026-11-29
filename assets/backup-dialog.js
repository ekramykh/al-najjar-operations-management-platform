(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'axis-backup-dialog';
  dialog.setAttribute('aria-labelledby', 'axisBackupTitle');
  dialog.innerHTML = `
    <h2 id="axisBackupTitle"></h2>
    <div class="axis-backup-content" aria-live="polite"></div>
    <footer><button type="button"></button><button type="button"></button></footer>`;
  document.body.append(dialog);

  const title = dialog.querySelector('h2');
  const content = dialog.querySelector('.axis-backup-content');
  const [secondary, primary] = dialog.querySelectorAll('button');
  let phase = 'confirm';
  let pending = false;

  function render(next, text, file) {
    phase = next;
    title.textContent = {
      confirm: 'Take Backup Now', running: 'Backup in progress',
      saved: 'Backup saved', failed: 'Backup unavailable'
    }[next];
    content.replaceChildren();
    if (next === 'running') {
      const progress = document.createElement('progress');
      progress.setAttribute('aria-label', 'Creating the encrypted backup');
      content.append(progress);
    }
    if (file) {
      const name = document.createElement('strong');
      name.textContent = file;
      content.append(name);
    }
    const message = document.createElement('p');
    message.textContent = text;
    content.append(message);
    secondary.hidden = next !== 'confirm';
    secondary.textContent = 'Cancel';
    primary.className = next;
    primary.textContent = {confirm:'Start Backup', running:'Close', saved:'Done', failed:'Close'}[next];
  }

  function renderStatus(result) {
    if (!result || result.state === 'failed') {
      render('failed', 'The backup could not be confirmed. Check the backup task on EKRAMY-OFFICE.');
    } else if (result.state === 'saved' && result.file) {
      render('saved', 'E:\\EKAxis-Backups\\' + (result.file.startsWith('EKAxis-Staging-') ? 'Staging' : 'Production'), result.file);
    } else if (result.state === 'queued') {
      render('running', 'Waiting for EKRAMY-OFFICE to start the backup…');
    } else {
      render('running', 'Creating the encrypted backup… You can keep working.');
    }
  }

  async function checkStatus() {
    for (const delay of [2000, 3000, 5000, 8000]) {
      await new Promise(resolve => setTimeout(resolve, delay));
      try {
        return await window.requestAxisBackup('GET');
      } catch {
        render('running', 'Reconnecting to confirm the backup status…');
      }
    }
    throw new Error('Could not confirm the backup status.');
  }

  async function start() {
    pending = true;
    render('running', 'Requesting an encrypted backup…');
    try {
      let result = await window.requestAxisBackup('POST');
      while (['running', 'queued'].includes(result.state)) {
        renderStatus(result);
        result = await checkStatus();
      }
      renderStatus(result);
    } catch {
      renderStatus(null);
    } finally {
      pending = false;
    }
  }

  secondary.onclick = () => dialog.close();
  primary.onclick = () => {
    if (phase === 'confirm' && !pending) void start();
    else dialog.close();
  };

  window.openAxisBackup = () => {
    if (!pending) render('confirm', 'Create an encrypted backup on EKRAMY-OFFICE.');
    if (!dialog.open) dialog.showModal();
  };
})();
