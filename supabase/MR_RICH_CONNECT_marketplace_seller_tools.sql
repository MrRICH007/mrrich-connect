-- Marketplace seller tools: public contact number, owner editing and deletion.
-- Run this migration once in the Supabase SQL Editor after the original Marketplace setup.

alter table public.marketplace_listings
  add column if not exists seller_phone text;

-- Sellers may edit only their own listings. The trigger below keeps the
-- admin-controlled featured flag unchanged when a seller edits a listing.
drop policy if exists "Sellers can update their own marketplace listings" on public.marketplace_listings;
create policy "Sellers can update their own marketplace listings"
  on public.marketplace_listings for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Sellers can delete their own marketplace listings" on public.marketplace_listings;
create policy "Sellers can delete their own marketplace listings"
  on public.marketplace_listings for delete
  to authenticated
  using (auth.uid() = user_id);

create or replace function public.marketplace_keep_featured_admin_only()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() is not null and auth.uid() = old.user_id then
    new.is_featured := old.is_featured;
  end if;
  return new;
end;
$$;

drop trigger if exists marketplace_keep_featured_admin_only on public.marketplace_listings;
create trigger marketplace_keep_featured_admin_only
  before update on public.marketplace_listings
  for each row execute function public.marketplace_keep_featured_admin_only();
