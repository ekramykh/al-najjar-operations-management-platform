import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.117.2';

import {replyOpen, recipientKey} from '../_shared/whatsapp-reply.mjs';

const origin = 'https://ekramykh.github.io';
const allowedOrigins = new Set([origin, 'https://localhost']);
const project = 'https://mykwxfifrjohhjhomegf.supabase.co';

Deno.serve(async req => {
  const requestOrigin = req.headers.get('origin');
  const headers = {
    'Vary':'Origin',
    'Content-Type':'application/json',
    ...(requestOrigin && allowedOrigins.has(requestOrigin) ? {'Access-Control-Allow-Origin':requestOrigin} : {}),
    'Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info',
    'Access-Control-Allow-Methods':'POST, OPTIONS',
  };
  const reply = (status, body) => Response.json(body, {status,headers});
  if (req.method === 'OPTIONS') return reply(200, {});
  if (req.method !== 'POST') return reply(405, {error:'POST required'});
  if (Deno.env.get('SUPABASE_URL') !== project) return reply(403, {error:'Production only'});
  const jwt = req.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
  if (!jwt) return reply(401, {error:'Sign in required'});
  try {
    const admin = createClient(project, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '', {auth:{persistSession:false}});
    const {data, error} = await admin.auth.getUser(jwt);
    if (error || !data.user) return reply(401, {error:'Invalid session'});
    const {data: permission, error: permissionError} = await admin.from('app_user_permissions')
      .select('can_read,can_manage_users').eq('user_id',data.user.id).maybeSingle();
    if (permissionError || !permission?.can_read || !permission.can_manage_users) {
      return reply(403, {error:'Administrator permission required'});
    }
    const input = await req.json();
    const sender = Deno.env.get('EK_AXIS_WHATSAPP_COMPANY_PHONE_ID')?.trim();
    const token = Deno.env.get('EK_AXIS_WHATSAPP_COMPANY_TOKEN');
    const secret = Deno.env.get('EK_AXIS_WHATSAPP_WEBHOOK_APP_SECRET');
    const configured = Boolean(sender && /^\d+$/.test(sender) && token && secret);
    if (input?.action === 'status') return reply(200, {configured});
    if (input?.action !== 'send-record') return reply(400, {error:'Unknown action'});
    if (!configured) return reply(503, {error:'Company WhatsApp is not configured'});
    const number = input.recipient;
    if (typeof number !== 'string' || !/^\+[1-9]\d{7,14}$/.test(number)) {
      return reply(400, {error:'Enter a valid international WhatsApp number.'});
    }
    const recipient = number.slice(1);
    const key = await recipientKey(secret, sender, recipient);
    const {data:window, error:windowError} = await admin.from('whatsapp_reply_windows')
      .select('last_inbound_at').eq('recipient_key',key).maybeSingle();
    if (windowError) return reply(503, {error:'Could not verify the WhatsApp reply window.'});
    const closed = () => reply(409, {error:'Ask the recipient to message the company on WhatsApp first.'});
    if (!replyOpen(window?.last_inbound_at)) return closed();
    const endpoint = 'https://graph.facebook.com/v25.0/' + sender;
    const authorization = {Authorization:'Bearer ' + token};
    const form = new FormData();
    const {filename, caption, pdf} = input;
    const extension = typeof filename === 'string'
      ? /^(?:Fuel|Delivery) Record - [A-Za-z0-9_-]{1,100}\.(pdf|xlsx|docx)$/.exec(filename)?.[1]
      : undefined;
    const mimeTypes = {
      pdf: 'application/pdf',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    if (!extension || typeof caption !== 'string' || !caption.trim() || [...caption].length > 1024 ||
        typeof pdf !== 'string' || pdf.length > 2796204 ||
        !pdf.startsWith(extension === 'pdf' ? 'JVBERi0' : 'UEsDB') ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(pdf)) {
      return reply(400, {error:'A valid PDF, Excel or Word file (up to 2 MB) and message are required.'});
    }
    const bytes = Uint8Array.from(atob(pdf), char => char.charCodeAt(0));
    if (bytes.length > 2097152) return reply(400, {error:'File exceeds 2 MB.'});
    form.set('messaging_product','whatsapp');
    form.set('file',new Blob([bytes], {type:mimeTypes[extension]}),filename);
    const upload = await fetch(endpoint + '/media', {method:'POST',headers:authorization,body:form,signal:AbortSignal.timeout(15000)});
    const media = await upload.json();
    if (!upload.ok || !media.id) return reply(502,{error:'Meta rejected the file upload',code:media.error?.code});
    if (!replyOpen(window?.last_inbound_at)) return closed();
    const message = {type:'document', document:{id:media.id,filename,caption}};
    const result = await fetch(endpoint + '/messages', {
      method:'POST',headers:{...authorization,'Content-Type':'application/json'},
      body:JSON.stringify({
        messaging_product:'whatsapp',to:recipient,...message,
      }),
      signal:AbortSignal.timeout(15000),
    });
    const receipt = await result.json();
    if (!result.ok || !receipt.messages?.[0]?.id) {
      const code = receipt.error?.code;
      const error = code === 131047
        ? 'Ask the recipient to reply on WhatsApp before sending a file, then try again within 24 hours.'
        : 'Meta rejected the message';
      return reply(502,{error,code});
    }
    return reply(200,{accepted:true,messageId:receipt.messages[0].id});
  } catch {
    return reply(502,{error:'Unable to complete the WhatsApp request'});
  }
});
