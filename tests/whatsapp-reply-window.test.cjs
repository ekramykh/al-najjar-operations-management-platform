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

test('the sender never contacts Meta for an unknown or expired reply window', async () => {
  const vm = require('node:vm');
  const {readFileSync} = require('node:fs');
  const {replyOpen, recipientKey} = await rules;
  const config = {
    SUPABASE_URL: 'https://mykwxfifrjohhjhomegf.supabase.co',
    EK_AXIS_WHATSAPP_COMPANY_PHONE_ID: '111',
    EK_AXIS_WHATSAPP_COMPANY_TOKEN: 'fixture-token',
    EK_AXIS_WHATSAPP_WEBHOOK_APP_SECRET: 'fixture-secret',
  };
  let handler;
  let inbound = null;
  let requests = 0;
  const chain = {
    select() { return this; },
    eq() { return this; },
    async maybeSingle() { return {data: inbound}; },
  };
  vm.runInNewContext(readFileSync('supabase/functions/whatsapp-document/index.ts', 'utf8')
    .replace(/^import .*;$/gm, ''), {
    Deno: {env: {get: name => config[name]}, serve: fn => { handler = fn; }},
    Response, replyOpen, recipientKey,
    createClient: () => ({
      auth: {getUser: async () => ({data: {user: {id: 'fixture-user'}}})},
      from: table => table === 'app_user_permissions'
        ? {...chain, maybeSingle: async () => ({data: {can_read: true, can_manage_users: true}})}
        : chain,
    }),
    fetch: async () => { requests++; throw new Error('unexpected network request'); },
  });
  for (const at of [null, new Date(Date.now() - 86400_000).toISOString()]) {
    inbound = at ? {last_inbound_at: at} : null;
    const request = new Request('https://test.invalid', {
      method: 'POST', headers: {authorization: 'Bearer fixture', origin: 'https://localhost'},
      body: JSON.stringify({action: 'send-record', recipient: '+1234567890'}),
    });
    const response = await handler(request);
    assert.equal(response.status, 409);
    assert.equal(response.headers.get('access-control-allow-origin'), 'https://localhost');
  }
  assert.equal(requests, 0);
});
