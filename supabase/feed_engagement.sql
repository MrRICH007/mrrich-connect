-- MR RICH CONNECT Campus Feed engagement
-- Apply in the Supabase SQL editor after the existing status migration.

create table if not exists public.feed_likes (
  id uuid primary key default gen_random_uuid(),
  status_id uuid not null references public.user_statuses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (status_id, user_id)
);

create table if not exists public.feed_comments (
  id uuid primary key default gen_random_uuid(),
  status_id uuid not null references public.user_statuses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body varchar(200) not null check (char_length(trim(body)) between 1 and 200),
  created_at timestamptz not null default now()
);

create index if not exists feed_likes_status_id_idx on public.feed_likes(status_id);
create index if not exists feed_comments_status_id_created_at_idx on public.feed_comments(status_id, created_at);

alter table public.feed_likes enable row level security;
alter table public.feed_comments enable row level security;

drop policy if exists "Feed likes are visible to everyone" on public.feed_likes;
create policy "Feed likes are visible to everyone" on public.feed_likes for select using (true);
drop policy if exists "Users can like feeds as themselves" on public.feed_likes;
create policy "Users can like feeds as themselves" on public.feed_likes for insert with check (auth.uid() = user_id);
drop policy if exists "Users can remove their own feed likes" on public.feed_likes;
create policy "Users can remove their own feed likes" on public.feed_likes for delete using (auth.uid() = user_id);

drop policy if exists "Feed comments are visible to everyone" on public.feed_comments;
create policy "Feed comments are visible to everyone" on public.feed_comments for select using (true);
drop policy if exists "Users can comment as themselves" on public.feed_comments;
create policy "Users can comment as themselves" on public.feed_comments for insert with check (auth.uid() = user_id);
drop policy if exists "Users can delete their own feed comments" on public.feed_comments;
create policy "Users can delete their own feed comments" on public.feed_comments for delete using (auth.uid() = user_id);
