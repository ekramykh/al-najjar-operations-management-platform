const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs/promises');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');

const origin = 'http://127.0.0.1:38088';
const gateway = 'http://127.0.0.1:38000';
const run = promisify(execFile);
const allowedRootFiles = /^(?:index\.html|password-reset\.html|manifest\.webmanifest|icon(?:-[\w-]+)?\.(?:png|svg))$/;
const assetsFile = /^assets\/[\w-]+\.(?:js|css|png|svg|webp)$/;
const mime = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp'
};

function send(response, status, data) {
  response.writeHead(status, {
    'Content-Type': 'application/json', 'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  response.end(JSON.stringify(data));
}

function createServer({ root, publicKey, startBackup }) {
  let job = { state: 'idle' };

  async function authorized(header) {
    if (!/^Bearer [A-Za-z0-9_.-]+$/.test(header || '')) return false;
    const options = {
      headers: { apikey: publicKey, Authorization: header },
      redirect: 'error', signal: AbortSignal.timeout(5000)
    };
    const identity = await fetch(gateway + '/auth/v1/user', options);
    if (!identity.ok) return false;
    const user = await identity.json();
    if (!/^[0-9a-f-]{36}$/i.test(user.id || '')) return false;
    const permissions = await fetch(gateway + '/rest/v1/app_user_permissions?' +
      new URLSearchParams({ select: 'can_read,can_manage_users', user_id: 'eq.' + user.id }), options);
    if (!permissions.ok) return false;
    const [role] = await permissions.json();
    return role?.can_read === true && role.can_manage_users === true;
  }

  return http.createServer(async (request, response) => {
    try {
      if (request.headers.host !== '127.0.0.1:38088' || !request.url?.startsWith('/')) {
        return send(response, 403, { error: 'unavailable' });
      }
      const pathname = new URL(origin + request.url).pathname;
      if (pathname === '/api/backup') {
        if (!['GET', 'POST'].includes(request.method)) return send(response, 405, { error: 'method' });
        if (request.method === 'POST' && request.headers.origin !== origin) {
          return send(response, 403, { error: 'origin' });
        }
        if (!await authorized(request.headers.authorization)) return send(response, 403, { error: 'access' });
        if (request.method === 'POST' && job.state !== 'running') {
          job = { state: 'running' };
          Promise.resolve().then(startBackup).then(file => {
            job = { state: 'saved', file };
          }).catch(() => {
            job = { state: 'failed' };
          });
        }
        return send(response, 200, job);
      }

      const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
      if (request.method !== 'GET' || !(allowedRootFiles.test(relative) || assetsFile.test(relative))) {
        return send(response, 404, { error: 'not found' });
      }
      const file = await fs.realpath(path.join(root, relative));
      if (!file.startsWith(root + path.sep)) return send(response, 404, { error: 'not found' });
      const contents = await fs.readFile(file);
      response.writeHead(200, {
        'Content-Type': mime[path.extname(file)], 'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      response.end(contents);
    } catch (error) {
      send(response, error.code === 'ENOENT' ? 404 : 503, { error: 'unavailable' });
    }
  });
}

async function startWindowsBackup(profile = 'Production') {
  if (!['Staging', 'Production'].includes(profile)) throw Error('Invalid backup profile.');
  const powershell = path.join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const script = String.raw`
$ErrorActionPreference = 'Stop'
$name = 'EKAxis ${profile} Backup'
$folder = Join-Path 'E:\EKAxis-Backups' '${profile}'
$baseline = (Get-ScheduledTaskInfo -TaskName $name -TaskPath '\').LastRunTime
$existing = @(Get-ChildItem -LiteralPath $folder -File -Filter 'EKAxis-${profile}-*.cms' | Select-Object -ExpandProperty Name)
$task = Get-ScheduledTask -TaskName $name -TaskPath '\'
$alreadyRunning = $task.State -eq 'Running'
if ($task.State -eq 'Ready') { Start-ScheduledTask -TaskName $name -TaskPath '\' }
elseif ($task.State -ne 'Running') { throw 'Backup task unavailable.' }

$deadline = (Get-Date).AddMinutes(15)
do {
    Start-Sleep -Seconds 2
    $task = Get-ScheduledTask -TaskName $name -TaskPath '\'
    $info = Get-ScheduledTaskInfo -TaskName $name -TaskPath '\'
    if ($task.State -eq 'Running') { continue }
    if (-not $alreadyRunning -and $info.LastRunTime -le $baseline) { continue }
    if ($info.LastTaskResult -ne 0) { throw 'Backup task failed.' }
    $files = @(Get-ChildItem -LiteralPath $folder -File -Filter 'EKAxis-${profile}-*.cms' |
        Where-Object { $_.Name -notin $existing -and $_.LastWriteTime -ge $info.LastRunTime -and $_.Length -gt 0 })
    if ($files.Count -ne 1) { throw 'A new backup file could not be identified.' }
    $files[0].Name
    exit 0
} while ((Get-Date) -lt $deadline)
throw 'Backup completion was not observed.'
`;
  const encoded = Buffer.from(script, 'utf16le').toString('base64');
  let stdout;
  try {
    ({ stdout } = await run(powershell, ['-NoProfile', '-NonInteractive', '-EncodedCommand', encoded], {
      windowsHide: true, timeout: 925000
    }));
  } catch (error) {
    const diagnostic = String(error.stderr || '');
    const reason = ['Backup task unavailable.', 'Backup task failed.',
      'A new backup file could not be identified.', 'Backup completion was not observed.']
      .find(text => diagnostic.includes(text));
    throw Error(reason || 'Windows backup command exited with code ' + (error.code ?? 'unknown') + '.');
  }
  const file = stdout.trim();
  if (!new RegExp(`^EKAxis-${profile}-[0-9]{8}T[0-9]{6}Z[.]cms$`).test(file)) throw Error('Unexpected backup filename.');
  return file;
}

async function main() {
  const lab = path.join(process.env.LOCALAPPDATA, 'EKAxis-Production-Restore-Recheck');
  const root = await fs.realpath(path.join(lab, 'app'));
  const env = await fs.readFile(path.join(lab, 'docker', '.env'), 'utf8');
  const publicKey = env.match(/^ANON_KEY=([^\r\n]+)$/m)?.[1].trim();
  if (!publicKey) throw Error('Local public API key not found.');
  const server = createServer({ root, publicKey, startBackup: startWindowsBackup });
  server.listen(38088, '127.0.0.1', () => console.log('Restore lab: ' + origin));
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = { createServer, startWindowsBackup };
