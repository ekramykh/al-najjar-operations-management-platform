insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ek-axis-android-updates', 'ek-axis-android-updates', false, 20971520,
        array['application/vnd.android.package-archive', 'application/octet-stream']);

create policy "EK Axis production users read Android updates"
on storage.objects for select to authenticated
using (
  bucket_id = 'ek-axis-android-updates'
  and name ~ '^[0-9]{10}-EK-Axis-[0-9]+[.][0-9]+[.][0-9]+[.]apk$'
  and exists (
    select 1 from public.app_user_permissions p
    where p.user_id = (select auth.uid()) and p.can_read
  )
);

create function public.ek_axis_android_latest_version()
returns bigint
language sql stable security definer
set search_path = ''
as $$
  select coalesce(max(substring(name from 1 for 10)::bigint), 0)
  from storage.objects
  where bucket_id = 'ek-axis-android-updates'
    and name ~ '^[0-9]{10}-EK-Axis-[0-9]+[.][0-9]+[.][0-9]+[.]apk$';
$$;

revoke all on function public.ek_axis_android_latest_version() from public;
grant execute on function public.ek_axis_android_latest_version() to anon, authenticated;
