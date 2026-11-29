-- Broker for a single fixed Windows backup task. The worker identity is
-- provisioned separately and never shares the application's admin role.
begin;

create schema if not exists ekaxis_backup;
revoke all on schema ekaxis_backup from public, anon, authenticated;

create table ekaxis_backup.workers (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table ekaxis_backup.requests (
  id bigint generated always as identity primary key,
  requested_at timestamptz not null default now(),
  requested_by uuid not null,
  state text not null default 'queued' check (state in ('queued', 'running', 'saved', 'failed')),
  started_at timestamptz,
  worker_id uuid,
  filename text
);

create unique index backup_one_pending
  on ekaxis_backup.requests ((true)) where state in ('queued', 'running');

create function public.ekaxis_backup_request()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare job ekaxis_backup.requests;
begin
  if not exists (
    select 1 from public.app_user_permissions
    where user_id = auth.uid() and can_read and can_manage_users
  ) then raise insufficient_privilege; end if;

  insert into ekaxis_backup.requests(requested_by) values (auth.uid())
    on conflict do nothing returning * into job;
  if job.id is null then
    select * into job from ekaxis_backup.requests
     where state in ('queued', 'running') order by id desc limit 1;
    if job.id is null then
      select * into job from ekaxis_backup.requests order by id desc limit 1;
    end if;
  end if;
  return jsonb_build_object('id', job.id::text, 'state', job.state, 'file', job.filename);
end;
$$;

create function public.ekaxis_backup_status(p_id bigint)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare job ekaxis_backup.requests;
begin
  if not exists (
    select 1 from public.app_user_permissions
    where user_id = auth.uid() and can_read and can_manage_users
  ) then raise insufficient_privilege; end if;

  select * into job from ekaxis_backup.requests where id = p_id;
  return jsonb_build_object('id', job.id::text, 'state', job.state, 'file', job.filename);
end;
$$;

create function public.ekaxis_backup_claim()
returns text language plpgsql security definer set search_path = ''
as $$
declare job_id bigint;
begin
  if not exists (select 1 from ekaxis_backup.workers where user_id = auth.uid())
    then raise insufficient_privilege; end if;
  update ekaxis_backup.requests set state = 'failed'
    where state = 'running' and started_at < now() - interval '20 minutes';

  update ekaxis_backup.requests
    set state = 'running', started_at = now(), worker_id = auth.uid()
    where id = (
      select id from ekaxis_backup.requests where state = 'queued'
      order by id for update skip locked limit 1
    )
    returning id into job_id;
  return job_id::text;
end;
$$;

create function public.ekaxis_backup_complete(p_id bigint, p_filename text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select 1 from ekaxis_backup.workers where user_id = auth.uid())
    then raise insufficient_privilege; end if;
  if p_filename is not null and p_filename !~ '^EKAxis-(Staging|Production)-[0-9]{8}T[0-9]{6}Z[.]cms$'
    then raise exception 'Invalid backup filename'; end if;
  update ekaxis_backup.requests
     set state = case when p_filename is null then 'failed' else 'saved' end,
         filename = p_filename
   where id = p_id and worker_id = auth.uid() and state = 'running';
  if not found then raise exception 'Backup request is no longer assigned'; end if;
end;
$$;

revoke all on function public.ekaxis_backup_request(), public.ekaxis_backup_status(bigint),
  public.ekaxis_backup_claim(), public.ekaxis_backup_complete(bigint, text)
from public, anon, authenticated;
grant execute on function public.ekaxis_backup_request(), public.ekaxis_backup_status(bigint),
  public.ekaxis_backup_claim(), public.ekaxis_backup_complete(bigint, text)
to authenticated;

commit;
