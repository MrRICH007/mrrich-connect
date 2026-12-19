-- MR RICH CONNECT Marketplace
-- Run this once in the Supabase SQL Editor before using MR RICH MARKET.

create table if not exists public.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 90),
  description text not null default '',
  price numeric(12,2) not null check (price >= 0),
  category text not null default 'Other',
  listing_type text not null default 'product' check (listing_type in ('product','service')),
  condition text null check (condition is null or condition in ('New','Used')),
  location text null,
  image_url text null,
  image_urls text[] not null default '{}',
  negotiable boolean not null default true,
  is_featured boolean not null default false,
  status text not null default 'active' check (status in ('active','sold','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.marketplace_listings add column if not exists image_urls text[] not null default '{}';

create index if not exists marketplace_listings_status_created_idx
  on public.marketplace_listings(status, created_at desc);
create index if not exists marketplace_listings_featured_idx
  on public.marketplace_listings(is_featured, created_at desc)
  where status = 'active';
create index if not exists marketplace_listings_user_idx
  on public.marketplace_listings(user_id);

alter table public.marketplace_listings enable row level security;

drop policy if exists "Marketplace active listings are viewable by everyone" on public.marketplace_listings;
create policy "Marketplace active listings are viewable by everyone"
  on public.marketplace_listings for select
  using (status = 'active' or auth.uid() = user_id);

drop policy if exists "Members can create their own marketplace listings" on public.marketplace_listings;
create policy "Members can create their own marketplace listings"
  on public.marketplace_listings for insert
  to authenticated
  with check (auth.uid() = user_id and status = 'active' and is_featured = false);

-- Public image delivery; uploads are restricted to a folder named with the
-- authenticated member's user ID. The app stores up to five images per listing.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('marketplace-images', 'marketplace-images', true, 5242880,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Marketplace images are publicly readable" on storage.objects;
create policy "Marketplace images are publicly readable"
  on storage.objects for select
  using (bucket_id = 'marketplace-images');

drop policy if exists "Members upload marketplace images to their own folder" on storage.objects;
create policy "Members upload marketplace images to their own folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'marketplace-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Members delete their own marketplace images" on storage.objects;
create policy "Members delete their own marketplace images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'marketplace-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Listing edits and featuring are intentionally not exposed to ordinary members.
-- An administrator can feature a listing by setting is_featured = true in SQL.
