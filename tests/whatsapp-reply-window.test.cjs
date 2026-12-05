const {test} = require('node:test');
const assert = require('node:assert/strict');
const rules = import('../supabase/functions/_shared/whatsapp-reply.mjs');
const now = Date.parse('2026-12-05T12:00:00Z');

test('a reply needs a valid recent inbound message and time to dispatch', async () => {
  const {inboundTime, replyOpen} = await rules;
  const iso = delta => new Date(now + delta).toISOString();
  const seconds = delta => String((now + delta) / 1000);
  assert.equal(inboundTime(seconds(-1000), now), iso(-1000));
  assert.equal(inboundTime(seconds(1000), now), null);
  assert.equal(inboundTime(seconds(-86400000), now), null);
  assert.equal(replyOpen(undefined, now), false);
  assert.equal(replyOpen(iso(1000), now), false);
  assert.equal(replyOpen(iso(-86400000 + 10000), now), false);
  assert.equal(replyOpen(iso(-86400000 + 60000), now), true);
});

test('the stored recipient key is scoped to the sender and secret', async () => {
  const {recipientKey} = await rules;
  const key = await recipientKey('fixture-secret', '111', '1234567890');
  assert.match(key, /^[a-f0-9]{64}$/);
  assert.equal(key, await recipientKey('fixture-secret', '111', '1234567890'));
  assert.notEqual(key, await recipientKey('fixture-secret', '222', '1234567890'));
  assert.notEqual(key, await recipientKey('other-secret', '111', '1234567890'));
});

test('the sender respects Meta reply-window decisions and still requires administrator access', async () => {
  const vm = require('node:vm');
  const {readFileSync} = require('node:fs');
  const config = {
    SUPABASE_URL: 'https://mykwxfifrjohhjhomegf.supabase.co',
    EK_AXIS_WHATSAPP_COMPANY_PHONE_ID: '111',
    EK_AXIS_WHATSAPP_COMPANY_TOKEN: 'fixture-token',
  };
  let handler;
  let administrator = false;
  let windowOpen = false;
  const calls = [];
  vm.runInNewContext(readFileSync('supabase/functions/whatsapp-document/index.ts', 'utf8')
    .replace(/^import .*;$/gm, ''), {
    Deno: {env: {get: name => config[name]}, serve: fn => { handler = fn; }},
    Response, FormData, Blob, AbortSignal, atob,
    createClient: () => ({
      auth: {getUser: async () => ({data: {user: {id: 'fixture-user'}}})},
      from(table) {
        assert.equal(table, 'app_user_permissions');
        return {
          select() { return this; },
          eq() { return this; },
          async maybeSingle() {
            return {data: {can_read: true, can_manage_users: administrator}};
          },
        };
      },
    }),
    fetch: async (url, options) => {
      calls.push({url, options});
      if (url.endsWith('/media')) return Response.json({id: 'fixture-media'});
      return windowOpen
        ? Response.json({messages: [{id: 'fixture-message'}]})
        : Response.json({error: {code: 131047}}, {status: 400});
    },
  });
  const send = (name, pdf) => handler(new Request('https://test.invalid', {
    method: 'POST',
    headers: {authorization: 'Bearer fixture', origin: 'https://localhost'},
    body: JSON.stringify({
      action: 'send-record', recipient: '+1234567890',
      filename: 'Fuel Record - ' + name, caption: 'Fixture caption', pdf,
    }),
  }));
  const pdf = Buffer.from('%PDF-1.7 fixture').toString('base64');
  const zip = Buffer.from('PK\x03\x04fixture').toString('base64');
  assert.equal((await send('42.pdf', pdf)).status, 403);
  assert.equal(calls.length, 0);
  administrator = true;
  assert.equal((await send('42.pdf', 'invalid')).status, 400);
  assert.equal(calls.length, 0);

  const closed = await send('42.pdf', pdf);
  assert.equal(closed.status, 409);
  assert.equal(closed.headers.get('access-control-allow-origin'), 'https://localhost');
  assert.equal((await closed.json()).code, 131047);
  assert.equal(calls.length, 2);

  windowOpen = true;
  for (const [filename, data, mime] of [
    ['42.pdf', pdf, 'application/pdf'],
    ['42.xlsx', zip, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    ['42.docx', zip, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ]) {
    const response = await send(filename, data);
    assert.equal(response.status, 200);
    assert.equal((await response.json()).accepted, true);
    const [upload, message] = calls.slice(-2);
    assert.equal(upload.options.body.get('file').type, mime);
    const body = JSON.parse(message.options.body);
    assert.equal(body.document.filename, 'Fuel Record - ' + filename);
    assert.equal(body.document.caption, 'Fixture caption');
  }
});
