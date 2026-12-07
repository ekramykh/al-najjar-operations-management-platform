import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.117.2';

const project = 'https://mykwxfifrjohhjhomegf.supabase.co';
const sender = 'ekramykh@gmail.com';
const origins = new Set(['https://ekramykh.github.io', 'https://localhost', 'http://localhost']);
const mimeTypes = {
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

function base64(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

function wrap(value: string) {
  return value.match(/.{1,76}/g)?.join('\r\n') ?? '';
}

Deno.serve(async req => {
  const origin = req.headers.get('origin');
  const headers = new Headers({
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  });
  if (origin && origins.has(origin)) headers.set('Access-Control-Allow-Origin', origin);
  const reply = (status: number, body: object) => Response.json(body, {status, headers});
  if (origin && !origins.has(origin)) return reply(403, {error: 'Origin is not allowed.'});
  if (req.method === 'OPTIONS') return reply(200, {});
  if (req.method !== 'POST') return reply(405, {error: 'POST required.'});
  const jwt = req.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!jwt) return reply(401, {error: 'Sign in to EK Axis first.'});
  if (Deno.env.get('SUPABASE_URL') !== project) return reply(403, {error: 'Production only.'});

  try {
    const admin = createClient(project, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {auth: {persistSession: false}});
    const {data, error} = await admin.auth.getUser(jwt);
    if (error || !data.user) return reply(401, {error: 'Invalid EK Axis session.'});
    const {data: permissions, error: permissionError} = await admin.from('app_user_permissions')
      .select('can_read,can_manage_users').eq('user_id', data.user.id).maybeSingle();
    if (permissionError || !permissions?.can_read || !permissions.can_manage_users) {
      return reply(403, {error: 'An EK Axis administrator is required to use the shared Gmail account.'});
    }

    let input;
    try {
      input = await req.json();
    } catch {
      return reply(400, {error: 'Invalid draft request.'});
    }
    const {filename, recipient, message, attachment} = input ?? {};
    const match = typeof filename === 'string'
      ? /^(Fuel|Delivery) Record - ([A-Za-z0-9_-]{1,100})\.(pdf|xlsx|docx)$/.exec(filename)
      : null;
    if (!match || typeof recipient !== 'string' || recipient.length > 254 ||
        !/^[^\s<>@,;]+@[A-Za-z0-9.-]+\.[A-Za-z0-9-]+$/.test(recipient) ||
        typeof message !== 'string' || message.length > 20000 ||
        typeof attachment !== 'string' || attachment.length > 2796204 || attachment.length % 4 !== 0 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(attachment) ||
        !attachment.startsWith(match[3] === 'pdf' ? 'JVBERi0' : 'UEsDB')) {
      return reply(400, {error: 'Enter a valid recipient and attach a PDF, Excel or Word file up to 2 MB.'});
    }

    const clientId = Deno.env.get('EK_AXIS_GMAIL_CLIENT_ID');
    const clientSecret = Deno.env.get('EK_AXIS_GMAIL_CLIENT_SECRET');
    const refreshToken = Deno.env.get('EK_AXIS_GMAIL_REFRESH_TOKEN');
    if (!clientId || !clientSecret || !refreshToken) {
      return reply(503, {error: 'The shared Gmail account is awaiting setup.'});
    }
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: 'refresh_token',
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!tokenResponse.ok) return reply(502, {error: 'The Gmail connection could not be renewed.'});
    const {access_token} = await tokenResponse.json();
    if (typeof access_token !== 'string') return reply(502, {error: 'Google did not provide Gmail access.'});
    const authorization = {Authorization: 'Bearer ' + access_token};
    const identityResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: authorization, signal: AbortSignal.timeout(10000),
    });
    const identity = identityResponse.ok ? await identityResponse.json() : {};
    if (identity.verified_email !== true || identity.email?.toLowerCase() !== sender) {
      return reply(403, {error: 'The shared Gmail account does not match the configured sender.'});
    }

    const boundary = 'axis-' + crypto.randomUUID();
    const mime = [
      'From: ' + sender, 'To: ' + recipient, 'Subject: ' + match[1] + ' Record | ' + match[2],
      'MIME-Version: 1.0', 'Content-Type: multipart/mixed; boundary="' + boundary + '"', '',
      '--' + boundary, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      wrap(base64(message)), '--' + boundary,
      'Content-Type: ' + mimeTypes[match[3] as keyof typeof mimeTypes],
      'Content-Disposition: attachment; filename="' + filename + '"', 'Content-Transfer-Encoding: base64', '',
      wrap(attachment), '--' + boundary + '--', '',
    ].join('\r\n');
    const raw = base64(mime).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    const draftResponse = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
      method: 'POST', headers: {...authorization, 'Content-Type': 'application/json'},
      body: JSON.stringify({message: {raw}}), signal: AbortSignal.timeout(15000),
    });
    if (!draftResponse.ok) return reply(502, {error: 'Gmail could not create the draft.'});
    const draft = await draftResponse.json();
    return typeof draft.id === 'string' && draft.id
      ? reply(200, {created: true})
      : reply(502, {error: 'Gmail did not confirm draft creation.'});
  } catch {
    return reply(502, {error: 'The draft request could not be confirmed.'});
  }
});
