const day = 86400_000;
const reserve = 30_000;
const encoder = new TextEncoder();

export function inboundTime(value, now = Date.now()) {
  if (typeof value !== 'string' || !/^\d{10}$/.test(value)) return null;
  const at = Number(value) * 1000;
  if (at > now || now - at >= day) return null;
  return new Date(at).toISOString();
}

export function replyOpen(value, now = Date.now()) {
  const at = typeof value === 'string' ? Date.parse(value) : NaN;
  return Number.isFinite(at) && at <= now && now - at < day - reserve;
}

export async function recipientKey(secret, sender, recipient) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret),
    {name:'HMAC', hash:'SHA-256'}, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, encoder.encode('reply-window:' + sender + ':' + recipient));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}
