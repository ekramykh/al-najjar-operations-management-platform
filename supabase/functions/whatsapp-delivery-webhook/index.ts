import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.117.2';
import {inboundTime, recipientKey} from '../_shared/whatsapp-reply.mjs';

const project = 'https://mykwxfifrjohhjhomegf.supabase.co';
const encoder = new TextEncoder();
const hex = (bytes) => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const states = new Set(['sent', 'delivered', 'read', 'failed', 'deleted']);

async function hash(value) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value))));
}

Deno.serve(async request => {
  if (Deno.env.get('SUPABASE_URL') !== project) return new Response(null, {status: 403});

  if (request.method === 'GET') {
    const token = Deno.env.get('EK_AXIS_WHATSAPP_WEBHOOK_VERIFY_TOKEN');
    const query = new URL(request.url).searchParams;
    const received = query.get('hub.verify_token');
    const challenge = query.get('hub.challenge');
    if (!token || !received || query.get('hub.mode') !== 'subscribe' ||
        !challenge || (await hash(token)) !== (await hash(received))) {
      return new Response(null, {status: 403});
    }
    return new Response(challenge);
  }
  if (request.method !== 'POST') return new Response(null, {status: 405});

  const secret = Deno.env.get('EK_AXIS_WHATSAPP_WEBHOOK_APP_SECRET');
  const sender = Deno.env.get('EK_AXIS_WHATSAPP_COMPANY_PHONE_ID')?.trim();
  const accountId = Deno.env.get('EK_AXIS_WHATSAPP_ACCOUNT_ID')?.trim();
  if (!secret || !sender || !accountId) return new Response(null, {status: 503});
  const signature = /^sha256=([a-f0-9]{64})$/i.exec(request.headers.get('x-hub-signature-256') ?? '');
  if (!signature) {
    console.warn('ek_axis_whatsapp_webhook: missing or malformed Meta signature');
    return new Response(null, {status: 401});
  }

  const raw = await request.arrayBuffer();
  const signatureBytes = Uint8Array.from(signature[1].match(/../g), byte => parseInt(byte, 16));
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['verify']);
  if (!await crypto.subtle.verify('HMAC', key, signatureBytes, raw)) {
    console.warn('ek_axis_whatsapp_webhook: Meta signature did not match');
    return new Response(null, {status: 401});
  }

  let event;
  try {
    event = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return new Response(null, {status: 400});
  }
  if (event?.object !== 'whatsapp_business_account' || !Array.isArray(event.entry)) return new Response('OK');
  const admin = createClient(project, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {auth:{persistSession:false}});
  for (const entry of event.entry) {
    if (entry?.id !== accountId || !Array.isArray(entry.changes)) continue;
    for (const change of entry.changes) {
      const value = change?.value;
      if (change?.field !== 'messages' || value?.metadata?.phone_number_id !== sender) continue;
      for (const message of Array.isArray(value.messages) ? value.messages : []) {
        if (message?.type === 'system' || !/^[1-9]\d{7,14}$/.test(message?.from ?? '') ||
            typeof message?.id !== 'string' || !message.id.startsWith('wamid.')) continue;
        const at = inboundTime(message.timestamp);
        if (!at) continue;
        const key = await recipientKey(secret, sender, message.from);
        const {error} = await admin.rpc('ekaxis_record_whatsapp_reply_window', {p_key:key,p_at:at});
        if (error) return new Response(null, {status:503});
      }
      for (const update of Array.isArray(value.statuses) ? value.statuses : []) {
        if (!states.has(update?.status) || typeof update.id !== 'string' || !update.id.startsWith('wamid.')) continue;
        const codes = Array.isArray(update.errors)
          ? update.errors.map(error => error?.code).filter(Number.isSafeInteger)
          : [];
        console.info(JSON.stringify({
          event: 'ek_axis_whatsapp_delivery', message: await hash(update.id), status: update.status, codes
        }));
      }
    }
  }
  return new Response('OK');
});
