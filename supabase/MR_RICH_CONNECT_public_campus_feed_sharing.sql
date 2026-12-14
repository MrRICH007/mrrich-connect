-- Allow anyone with a Campus Feed link to view active public feeds.
-- Likes, comments, reposts, and other engagement remain authenticated-only.
-- Run once in Supabase Dashboard -> SQL Editor.

drop policy if exists "Active statuses are readable" on public.user_statuses;
drop policy if exists "Public can read active campus feeds" on public.user_statuses;
create policy "Public can read active campus feeds"
  on public.user_statuses
  for select
  to anon, authenticated
  using (expires_at > now());

-- The status-images bucket should already have the public-read policy from
-- MR_RICH_CONNECT_matching_migration.sql / migration.sql. This migration does
-- not change storage write or delete permissions.
