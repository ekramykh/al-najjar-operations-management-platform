const fs = require('node:fs');
const path = require('node:path');

const repo = path.resolve(__dirname, '../..');
const lab = path.join(process.env.LOCALAPPDATA, 'EKAxis-Production-Restore-Recheck');
const app = path.join(lab, 'app');
const entry = path.join(app, 'index.html');
const target = fs.readFileSync(entry, 'utf8');

function replaceOnce(html, oldText, newText) {
  if (html.split(oldText).length !== 2) throw Error('Expected one local interface marker: ' + oldText);
  return html.replace(oldText, () => newText);
}

if (!target.includes('http://127.0.0.1:38000')) throw Error('Expected the local recheck interface.');
const start = "  window.requestAxisBackup = async (method) => {";
const end = '  window.requireFuelPermission = action => {';
const bridge = `  window.requestAxisBackup = async (method) => {
    if (location.origin !== 'http://127.0.0.1:38088' || !window.hasFuelPermission('manage_users')) {
      throw new Error('Backup access is unavailable.');
    }
    const {data, error} = await client.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw new Error('Sign in again to use backup.');
    const response = await fetch('/api/backup', {
      method, headers: {Authorization: 'Bearer ' + token}, cache: 'no-store'
    });
    if (!response.ok) throw new Error('Could not contact the local backup service.');
    return response.json();
  };
`;
const oldCondition = "backupButton.hidden=!isWindows || window.hasFuelPermission?.('manage_users')!==true;";
const newCondition = "backupButton.hidden=!isWindows || location.origin!=='http://127.0.0.1:38088' || window.hasFuelPermission?.('manage_users')!==true;";
const oldAction = "window.location.href='ekaxis-backup:';";
const newAction = 'window.openAxisBackup?.();';
const assets = ['backup-dialog.css', 'backup-dialog.js'];
let updated = target;
if (!updated.includes(start)) {
  updated = replaceOnce(updated, oldCondition, newCondition);
  updated = replaceOnce(updated, oldAction, newAction);
  updated = replaceOnce(updated, end, bridge + end);
  updated = replaceOnce(updated, '</body>',
    '<link rel="stylesheet" href="assets/backup-dialog.css">\n' +
    '<script src="assets/backup-dialog.js"></script>\n</body>');
}
for (const asset of assets) fs.copyFileSync(path.join(repo, 'assets', asset), path.join(app, 'assets', asset));
const previous = path.join(lab, 'index-before-in-app-backup.html');
if (!fs.existsSync(previous)) fs.copyFileSync(entry, previous);
if (updated !== target) {
  const staged = entry + '.backup-update';
  fs.writeFileSync(staged, updated, { flag: 'wx' });
  fs.renameSync(staged, entry);
}
console.log('In-app backup interface installed in the local recheck lab.');
