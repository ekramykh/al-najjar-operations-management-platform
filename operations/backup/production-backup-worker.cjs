const readline = require('node:readline/promises');
const { setTimeout: delay } = require('node:timers/promises');
const { startWindowsBackup } = require('./local-backup-web.cjs');

const production = 'https://mykwxfifrjohhjhomegf.supabase.co';

async function main() {
  const key = process.env.EKAXIS_PRODUCTION_ANON_KEY;
  const email = process.env.EKAXIS_BACKUP_WORKER_EMAIL;
  if (!key || !email) throw Error('Set the Production public key and dedicated worker email.');
  const input = readline.createInterface({ input: process.stdin, terminal: false });
  let password;
  for await (const line of input) {
    password = line;
    break;
  }
  input.close();
  if (!password) throw Error('No worker password received on stdin.');

  async function post(route, body, token) {
    const response = await fetch(production + route, {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: JSON.stringify(body),
      redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) throw Error('Production request failed (HTTP ' + response.status + ').');
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  let auth = await post('/auth/v1/token?grant_type=password', { email, password });
  password = undefined;
  let refreshAt = Date.now() + (auth.expires_in - 60) * 1000;
  async function rpc(name, body = {}) {
    if (Date.now() >= refreshAt) {
      auth = await post('/auth/v1/token?grant_type=refresh_token', { refresh_token: auth.refresh_token });
      refreshAt = Date.now() + (auth.expires_in - 60) * 1000;
    }
    return post('/rest/v1/rpc/ekaxis_backup_' + name, body, auth.access_token);
  }

  console.log('Waiting for Production backup requests.');
  while (true) {
    try {
      const id = await rpc('claim');
      if (id !== null) {
        let file = null;
        try {
          file = await startWindowsBackup('Production');
        } catch (error) {
          console.error('Production task: ' + error.message);
        }
        await rpc('complete', { p_id: id, p_filename: file });
        console.log(file ? 'Production archive saved: ' + file : 'Production backup failed.');
      }
    } catch (error) {
      console.error(error.message);
    }
    await delay(4000);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
