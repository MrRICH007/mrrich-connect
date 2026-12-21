-- MR RICH CONNECT: independent feed slides, persistent unique views, and video posts.
-- Run in Supabase SQL Editor after the earlier Campus Feed migrations.

-- Each feed remains its own row/slide. Media metadata is stored on the row.
alter table public.user_statuses
  add column if not exists video_path text,
  add column if not exists media_type text not null default 'image';

update public.user_statuses
set media_type = case
  when video_path is not null then 'video'
  when image_path is not null then 'image'
  else 'text'
end
where media_type is null or media_type = ''
   or (media_type = 'image' and image_path is null and video_path is null);

alter table public.user_statuses
  alter column expires_at set default (now() + interval '12 hours');

alter table public.user_statuses
  drop constraint if exists user_statuses_media_type_check;
alter table public.user_statuses
  add constraint user_statuses_media_type_check
  check (media_type in ('image', 'video', 'text'));

create index if not exists user_statuses_active_created_idx
  on public.user_statuses(expires_at, created_at desc);

-- The status-images bucket also stores feed videos. The per-user folder policies
-- already in place continue to restrict uploads to auth.uid()/<filename>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'status-images', 'status-images', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = excluded.allowed_mime_types;

-- One row per viewer/status is the durable source of truth. This function only
-- inserts a view once, so reopening a feed cannot inflate its public view count.
create or replace function public.rc_record_feed_view(p_status_id uuid)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  viewer_id_value uuid := auth.uid();
  total_views bigint;
begin
  if viewer_id_value is null then
    raise exception 'Sign in to record a Campus Feed view.';
  end if;

  if not exists (
    select 1 from public.user_statuses s
    where s.id = p_status_id
      and s.expires_at > now()
      and s.user_id <> viewer_id_value
  ) then
    select count(*) into total_views
    from public.status_views v where v.status_id = p_status_id;
    return coalesce(total_views, 0);
  end if;

  insert into public.status_views(status_id, viewer_id)
  values (p_status_id, viewer_id_value)
  on conflict (status_id, viewer_id) do nothing;

  select count(*) into total_views
  from public.status_views v
  where v.status_id = p_status_id;

  return coalesce(total_views, 0);
end;
$$;

revoke all on function public.rc_record_feed_view(uuid) from public;
grant execute on function public.rc_record_feed_view(uuid) to authenticated;

-- Public aggregate counts without exposing viewer identities.
create or replace function public.rc_feed_public_counts(status_ids uuid[])
returns table(status_id uuid, view_count bigint, repost_count bigint)
language sql
stable
security definer
set search_path = public
as $$
  select requested.id,
    (select count(*) from public.status_views v where v.status_id = requested.id),
    (select count(*) from public.feed_reposts r where r.status_id = requested.id)
  from unnest(coalesce(status_ids, '{}'::uuid[])) as requested(id)
  join public.user_statuses s on s.id = requested.id;
$$;

revoke all on function public.rc_feed_public_counts(uuid[]) from public;
grant execute on function public.rc_feed_public_counts(uuid[]) to anon, authenticated;
