import {execFileSync} from 'node:child_process';
import {cpSync, readFileSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const [webDirectory, wrapperDirectory, version, codeString] = process.argv.slice(2);
const code = Number(codeString);
if (!webDirectory || !wrapperDirectory || !/^\d+\.\d+\.\d+$/.test(version || '') ||
    !Number.isSafeInteger(code) || code < 1) {
  throw new Error('Usage: node operations/release/prepare-android-staging.mjs WEB_DIR ISOLATED_WRAPPER VERSION BUILD');
}

const web = resolve(webDirectory);
const wrapper = resolve(wrapperDirectory);
const metadata = JSON.parse(readFileSync(resolve(web, 'release-build.json'), 'utf8'));
const commit = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: root, encoding: 'utf8'}).trim();
if (metadata.environment !== 'staging' || metadata.commit !== commit) {
  throw new Error('The Android payload must be built for staging from this exact Git revision.');
}

const configPath = resolve(wrapper, 'capacitor.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));
if (config.appId !== 'com.ekaxis.staging.preview2' || config.webDir !== 'www') {
  throw new Error('Use an isolated copy of the approved staging wrapper.');
}
const gradlePath = resolve(wrapper, 'android/app/build.gradle');
const gradle = readFileSync(gradlePath, 'utf8');
const priorCode = gradle.match(/\bversionCode (\d+)\b/);
const priorVersion = gradle.match(/\bdef axisVersion = "\d+\.\d+\.\d+"/);
if (!priorCode || !priorVersion || code <= Number(priorCode[1])) {
  throw new Error('The Android build number must increase.');
}
config.appName = 'EK Axis ' + version;
writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
writeFileSync(gradlePath, gradle.replace(priorCode[0], 'versionCode ' + code)
  .replace(priorVersion[0], 'def axisVersion = "' + version + '"'));
cpSync(web, resolve(wrapper, 'www'), {recursive: true});
