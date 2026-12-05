const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const test = require('node:test');

const html = readFileSync('index.html', 'utf8');

test('the release keeps desktop layout and backup integration', () => {
  for (const marker of [
    'id="axis-desktop-column-order"',
    'id="axis-delivery-fleet-column-resize"',
    'data-delivery-column-table=',
    'axisRestoreFuelColumnOrder',
    'axisApplyFuelColumnOrder',
    "client.rpc('ekaxis_backup_request')",
    "client.rpc('ekaxis_backup_status'",
  ]) {
    assert.ok(html.includes(marker), marker);
  }
  assert.match(readFileSync('sw.js', 'utf8'), /BACKUP_STYLE/);
});

test('release metadata agrees with the shell and its release assets are checked in', () => {
  const release = JSON.parse(readFileSync('web-release.json', 'utf8'));
  assert.ok(Number.isSafeInteger(release.version) && release.version > 0);
  const embedded = html.match(/<meta name="ek-axis-web-release" content="(\d+)">/);
  assert.equal(Number(embedded?.[1]), release.version);
  for (const asset of ['android-updates.js', 'delivery-share-pdf.js', 'delivery-share-pdf.css']) {
    assert.ok(html.includes('assets/' + asset));
    assert.ok(readFileSync('assets/' + asset).length > 0);
  }
});

test('the same revision builds isolated staging and production web artifacts', () => {
  const {execFileSync} = require('node:child_process');
  const {existsSync, mkdtempSync, rmSync} = require('node:fs');
  const {tmpdir} = require('node:os');
  const {join} = require('node:path');
  const directory = mkdtempSync(join(tmpdir(), 'ek-axis-release-'));
  try {
    for (const environment of ['staging', 'production']) {
      execFileSync(process.execPath, ['operations/release/build-web.mjs', environment, join(directory, environment)], {
        env: {...process.env, EK_AXIS_STAGING_PUBLIC_KEY: 'sb_publishable_test_fixture'},
      });
    }
    const htmlFor = env => readFileSync(join(directory, env, 'index.html'), 'utf8');
    const metadata = env => JSON.parse(readFileSync(join(directory, env, 'release-build.json'), 'utf8'));
    const staged = htmlFor('staging');
    assert.match(staged, /const FUEL_PRODUCTION_URL = "https:\/\/lfmuxtnurxaanixxflwc\.supabase\.co"/);
    assert.doesNotMatch(staged, /mykwxfifrjohhjhomegf/);
    assert.match(staged, /whatsapp-document-test/);
    assert.doesNotMatch(staged, /invoke\('whatsapp-document',/);
    assert.match(htmlFor('production'), /invoke\('whatsapp-document', \{body:\{action:'status'\}\}\)/);
    assert.match(htmlFor('production'), /invoke\('whatsapp-document', \{body:\{\.\.\.documentData,action:'send-record'\}\}\)/);
    assert.equal(existsSync(join(directory, 'staging', 'rollback.html')), false);
    assert.equal(htmlFor('production'), html);
    assert.equal(metadata('staging').commit, metadata('production').commit);
    assert.equal(metadata('staging').version, metadata('production').version);
  } finally {
    rmSync(directory, {recursive: true, force: true});
  }
});
