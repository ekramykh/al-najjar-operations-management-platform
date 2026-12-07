import {execFileSync} from 'node:child_process';
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [environment, directory, requestedVersion] = process.argv.slice(2);
if (!['staging', 'production'].includes(environment) || !directory) {
  throw new Error('Usage: node operations/release/build-web.mjs staging|production OUTPUT_DIR [WEB_VERSION]');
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
const baseVersion = JSON.parse(readFileSync(resolve(root, 'web-release.json'), 'utf8')).version;
const version = requestedVersion === undefined ? baseVersion : Number(requestedVersion);
if (!Number.isSafeInteger(version) || version < baseVersion) {
  throw new Error('WEB_VERSION must be an integer at least as high as the source version.');
}
html = replaceOnce(html, /<meta name="ek-axis-web-release" content="\d+">/,
  '<meta name="ek-axis-web-release" content="' + version + '">');

if (environment === 'staging') {
  html = html.replace("invoke('gmail-draft',", "invoke('gmail-draft-test',");
  const key = process.env.EK_AXIS_STAGING_PUBLIC_KEY || '';
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('Provide the staging project publishable key in EK_AXIS_STAGING_PUBLIC_KEY.');
  }
  html = replaceOnce(html, /const FUEL_PRODUCTION_URL = "[^"]+";/, 'const FUEL_PRODUCTION_URL = ' + JSON.stringify(stagingUrl) + ';');
  html = replaceOnce(html, /const FUEL_PRODUCTION_PUBLIC_KEY = "[^"]+";/, 'const FUEL_PRODUCTION_PUBLIC_KEY = ' + JSON.stringify(key) + ';');
  const realtime = stagingUrl.replace('https:', 'wss:');
  const policy = "connect-src 'self' " + stagingUrl + " " + realtime + "; form-action 'self';";
  const opening = /^<!DOCTYPE html>\r?\n<html[^>]*><head>/;
  const prefix = html.match(opening)?.[0];
  html = replaceOnce(html, opening, prefix + '\n<meta http-equiv="Content-Security-Policy" content="' + policy + '">');
  const bridge = readFileSync(resolve(root, 'operations/release/staging-whatsapp.js'), 'utf8');
  html = replaceOnce(html, /  \/\/ BEGIN AXIS WHATSAPP BRIDGE[\s\S]*?  \/\/ END AXIS WHATSAPP BRIDGE/, bridge);
}

mkdirSync(output, {recursive: true});
for (const path of ['assets', 'manifest.webmanifest', 'sw.js',
  'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable.svg',
  'icon-maskable-192.png', 'icon-maskable-512.png']) {
  cpSync(resolve(root, path), resolve(output, path), {recursive: true});
}
if (environment === 'production') {
  for (const path of ['password-reset.html', 'rollback.html']) {
    cpSync(resolve(root, path), resolve(output, path));
  }
}
writeFileSync(resolve(output, 'index.html'), html);
writeFileSync(resolve(output, 'web-release.json'), JSON.stringify({version}) + '\n');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
writeFileSync(resolve(output, 'release-build.json'), JSON.stringify({environment, commit, version}) + '\n');
