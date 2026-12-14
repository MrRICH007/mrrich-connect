-- MR RICH CONNECT: one-time five-second campus spotlight adverts per user.
-- Run this migration in Supabase SQL Editor before deploying the app update.

create table if not exists public.ad_campaign_views (
  user_id uuid not null references auth.users(id) on delete cascade,
  ad_id uuid not null references public.ad_campaigns(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (user_id, ad_id)
);

create index if not exists ad_campaign_views_ad_id_idx
  on public.ad_campaign_views (ad_id);

alter table public.ad_campaign_views enable row level security;
grant select on public.ad_campaign_views to authenticated;

drop policy if exists "Users can view their own advert history" on public.ad_campaign_views;
create policy "Users can view their own advert history"
  on public.ad_campaign_views for select to authenticated
  using (user_id = auth.uid());

-- Claiming is atomic: simultaneous sessions/devices cannot both claim the same ad.
create or replace function public.claim_ad_campaign_view(p_ad_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed_ad_id uuid;
begin
  if auth.uid() is null then
    return false;
  end if;

  insert into public.ad_campaign_views (user_id, ad_id, viewed_at)
  select auth.uid(), a.id, now()
  from public.ad_campaigns a
  where a.id = p_ad_id
    and a.is_enabled = true
    and a.starts_at <= now()
    and a.expires_at > now()
  on conflict (user_id, ad_id) do nothing
  returning ad_id into claimed_ad_id;

  return claimed_ad_id is not null;
end;
$$;

revoke all on function public.claim_ad_campaign_view(uuid) from public;
grant execute on function public.claim_ad_campaign_view(uuid) to authenticated;
