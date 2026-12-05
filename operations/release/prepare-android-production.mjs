import {execFileSync} from 'node:child_process';
import {cpSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [webDirectory, wrapperDirectory, version, build] = process.argv.slice(2);
if (!webDirectory || !wrapperDirectory || !/^\d+\.\d+\.\d+$/.test(version || '') ||
    !/^[1-9]\d{0,8}$/.test(build || '')) {
  throw new Error('Usage: node operations/release/prepare-android-production.mjs WEB_DIR DISPOSABLE_WRAPPER VERSION BUILD');
}

const web = resolve(webDirectory);
const wrapper = resolve(wrapperDirectory);
const metadata = JSON.parse(readFileSync(resolve(web, 'release-build.json'), 'utf8'));
const commit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
const staging = 'lfmuxtnurxaanixxflwc.supabase.co';
const production = 'mykwxfifrjohhjhomegf.supabase.co';
const appId = 'com.ekaxis.production';
const html = readFileSync(resolve(web, 'index.html'), 'utf8');
if (metadata.environment !== 'production' || metadata.commit !== commit ||
    !html.includes('const FUEL_PRODUCTION_URL = "https://' + production + '";') || html.includes(staging)) {
  throw new Error('Build the production web artifact from this exact revision.');
}
const key = html.match(/const FUEL_PRODUCTION_PUBLIC_KEY = "([^"]+)";/)?.[1];
if (!key || JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url')).role !== 'anon') {
  throw new Error('Expected a public production anonymous key.');
}

const configPath = resolve(wrapper, 'capacitor.config.json');
const configuration = JSON.parse(readFileSync(configPath, 'utf8'));
if (configuration.appId !== 'com.ekaxis.staging.preview2' || configuration.webDir !== 'www' ||
    configuration.server?.url) {
  throw new Error('Use a disposable copy of the approved, bundled Android wrapper.');
}
configuration.appId = appId;
configuration.appName = 'EK Axis ' + version;

function rewrite(relativePath, changes) {
  const path = resolve(wrapper, relativePath);
  let contents = readFileSync(path, 'utf8');
  for (const [pattern, replacement] of changes) {
    if (!contents.match(pattern)) throw new Error('Missing expected Android setting in ' + relativePath);
    contents = contents.replace(pattern, () => replacement);
  }
  writeFileSync(path, contents);
}

rewrite('android/app/build.gradle', [
  [/applicationId "com\.ekaxis\.staging\.preview2"/, 'applicationId "' + appId + '"'],
  [/versionCode \d+/, 'versionCode ' + build],
  [/def axisVersion = "\d+\.\d+\.\d+"/, 'def axisVersion = "' + version + '"'],
]);
const native = 'android/app/src/main/java/com/ekaxis/staging/';
for (const file of ['AndroidUpdates.java', 'UpdateBadgeJob.java']) {
  rewrite(native + file, [[staging, production]]);
}
rewrite(native + 'UpdateProjectKey.java', [[
  /PUBLISHABLE_KEY = "[^"]+"/, 'PUBLISHABLE_KEY = ' + JSON.stringify(key),
]]);
writeFileSync(configPath, JSON.stringify(configuration, null, 2) + '\n');
rmSync(resolve(wrapper, 'www'), {recursive: true, force: true});
cpSync(web, resolve(wrapper, 'www'), {recursive: true});
