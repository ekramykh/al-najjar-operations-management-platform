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
