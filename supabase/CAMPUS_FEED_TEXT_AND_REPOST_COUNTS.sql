-- MR RICH CONNECT Campus Feed: text-only posts and public engagement totals.
-- Run once in Supabase SQL Editor after the existing Campus Feed migrations.

-- Text-only feeds have no Storage object. Existing image feeds remain unchanged.
alter table public.user_statuses alter column image_path drop not null;
alter table public.user_statuses drop constraint if exists user_statuses_caption_check;
alter table public.user_statuses add constraint user_statuses_caption_check
  check (char_length(caption) <= 1000);

-- Track repost relationships separately from the copied feed row so repost
-- counts can be shown against the original feed.
create table if not exists public.feed_reposts (
  id uuid primary key default gen_random_uuid(),
  status_id uuid not null references public.user_statuses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reposted_status_id uuid references public.user_statuses(id) on delete set null,
  created_at timestamptz not null default now(),
  unique(status_id, user_id)
);
create index if not exists feed_reposts_status_id_idx on public.feed_reposts(status_id);
alter table public.feed_reposts enable row level security;

drop policy if exists "Feed reposts are visible to everyone" on public.feed_reposts;
create policy "Feed reposts are visible to everyone" on public.feed_reposts
  for select to public using (true);
drop policy if exists "Users can repost feeds as themselves" on public.feed_reposts;
create policy "Users can repost feeds as themselves" on public.feed_reposts
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users can remove their own feed reposts" on public.feed_reposts;
create policy "Users can remove their own feed reposts" on public.feed_reposts
  for delete to authenticated using (auth.uid() = user_id);

-- Return aggregate view/repost counts without exposing the identities of viewers.
create or replace function public.rc_feed_public_counts(status_ids uuid[])
returns table(status_id uuid, view_count bigint, repost_count bigint)
language sql stable security definer set search_path = public
as $$
  select requested.id,
    (select count(*) from public.status_views v where v.status_id = requested.id),
    (select count(*) from public.feed_reposts r where r.status_id = requested.id)
  from unnest(coalesce(status_ids, '{}'::uuid[])) as requested(id)
  join public.user_statuses s on s.id = requested.id;
$$;
revoke all on function public.rc_feed_public_counts(uuid[]) from public;
grant execute on function public.rc_feed_public_counts(uuid[]) to anon, authenticated;
