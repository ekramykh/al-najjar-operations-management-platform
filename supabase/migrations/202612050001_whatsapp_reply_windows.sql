create table public.whatsapp_reply_windows (
  recipient_key text primary key check (recipient_key ~ '^[0-9a-f]{64}$'),
  last_inbound_at timestamptz not null
);
alter table public.whatsapp_reply_windows enable row level security;
revoke all on public.whatsapp_reply_windows from public, anon, authenticated;
grant select, insert, update, delete on public.whatsapp_reply_windows to service_role;

create function public.ekaxis_record_whatsapp_reply_window(p_key text, p_at timestamptz)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_at > now() or p_at <= now() - interval '24 hours' then
    return;
  end if;
  insert into public.whatsapp_reply_windows (recipient_key, last_inbound_at)
  values (p_key, p_at)
  on conflict (recipient_key)
  do update set last_inbound_at = greatest(whatsapp_reply_windows.last_inbound_at, excluded.last_inbound_at);
end;
$$;

revoke all on function public.ekaxis_record_whatsapp_reply_window(text, timestamptz) from public, anon, authenticated;
grant execute on function public.ekaxis_record_whatsapp_reply_window(text, timestamptz) to service_role;
