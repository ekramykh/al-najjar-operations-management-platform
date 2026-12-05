import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [environment, directory] = process.argv.slice(2);
if (!['staging', 'production'].includes(environment) || !directory) {
  throw new Error('Usage: node operations/release/build-web.mjs staging|production OUTPUT_DIR');
}

const output = resolve(directory);
if (output === resolve(root) || resolve(root).startsWith(output + sep) ||
    (existsSync(output) && readdirSync(output).length)) {
  throw new Error('Choose a new or empty output directory.');
}

function replaceOnce(source, pattern, replacement) {
  if ([...source.matchAll(new RegExp(pattern, 'g'))].length !== 1) {
    throw new Error('Release HTML configuration marker is missing or duplicated.');
  }
  return source.replace(pattern, () => replacement);
}

const stagingUrl = 'https://lfmuxtnurxaanixxflwc.supabase.co';
let html = readFileSync(resolve(root, 'index.html'), 'utf8');

if (environment === 'staging') {
  const key = process.env.EK_AXIS_STAGING_PUBLIC_KEY || '';
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('Provide the staging project publishable key in EK_AXIS_STAGING_PUBLIC_KEY.');
  }
  html = replaceOnce(html, /const FUEL_PRODUCTION_URL = "[^"]+";/, 'const FUEL_PRODUCTION_URL = ' + JSON.stringify(stagingUrl) + ';');
  html = replaceOnce(html, /const FUEL_PRODUCTION_PUBLIC_KEY = "[^"]+";/, 'const FUEL_PRODUCTION_PUBLIC_KEY = ' + JSON.stringify(key) + ';');
  const bridge = readFileSync(resolve(root, 'operations/release/staging-whatsapp.js'), 'utf8');
  html = replaceOnce(html, /  window\.deliveryRequest=async\(action,extra=\{\}\)=>\{/, bridge + '\n  window.deliveryRequest=async(action,extra={})=>{');
}

mkdirSync(output, {recursive: true});
for (const path of ['assets', 'manifest.webmanifest', 'sw.js',
  'web-release.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.svg',
  'icon-maskable-192.png', 'icon-maskable-512.png']) {
  cpSync(resolve(root, path), resolve(output, path), {recursive: true});
}
if (environment === 'production') {
  for (const path of ['password-reset.html', 'rollback.html']) {
    cpSync(resolve(root, path), resolve(output, path));
  }
}
writeFileSync(resolve(output, 'index.html'), html);
const version = JSON.parse(readFileSync(resolve(root, 'web-release.json'), 'utf8')).version;
const commit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
writeFileSync(resolve(output, 'release-build.json'), JSON.stringify({environment, commit, version}) + '\n');
