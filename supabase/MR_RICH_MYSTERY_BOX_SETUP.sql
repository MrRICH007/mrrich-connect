-- MR RICH MYSTERY BOX
-- Fair, participation-based collection: the daily letter follows a public six-day
-- schedule (M, R, R, I, C, H). Members unlock the day's letter by publishing
-- an answer to the existing Question of the Day. No random prize draw or paid entry.

create table if not exists public.mystery_box_collections (
  user_id uuid not null references auth.users(id) on delete cascade,
  slot integer not null check (slot between 1 and 6),
  letter text not null check (letter in ('M','R','I','C','H')),
  claimed_at timestamptz not null default now(),
  primary key (user_id, slot)
);

alter table public.mystery_box_collections enable row level security;
drop policy if exists "Members can view their own mystery collection" on public.mystery_box_collections;
create policy "Members can view their own mystery collection"
  on public.mystery_box_collections for select to authenticated using (user_id = auth.uid());
grant select on public.mystery_box_collections to authenticated;

create or replace function public.mystery_box_claim_today()
returns jsonb
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (now() at time zone 'Africa/Lagos')::date;
  v_slot integer;
  v_letter text;
  v_already boolean := false;
  v_rows integer := 0;
  v_collection integer[];
begin
  if v_user is null then raise exception 'Sign in to open the mystery box.'; end if;

  -- Same public schedule for every member; no random draw is performed.
  v_slot := mod((v_today - date '2026-12-31') + 6, 6) + 1;
  v_letter := (array['M','R','R','I','C','H'])[v_slot];

  if not exists (
    select 1 from public.daily_question_answers
    where user_id = v_user and question_date = v_today
  ) then
    raise exception 'Answer today’s Question of the Day first.';
  end if;

  insert into public.mystery_box_collections(user_id, slot, letter)
  values (v_user, v_slot, v_letter)
  on conflict (user_id, slot) do nothing;
  get diagnostics v_rows = row_count;
  v_already := (v_rows = 0);

  select coalesce(array_agg(slot order by slot), '{}'::integer[])
    into v_collection
    from public.mystery_box_collections where user_id = v_user;

  return jsonb_build_object(
    'slot', v_slot,
    'letter', v_letter,
    'already_claimed', v_already,
    'collection', to_jsonb(v_collection)
  );
end;
$$;

revoke all on function public.mystery_box_claim_today() from public, anon;
grant execute on function public.mystery_box_claim_today() to authenticated;


-- Ensure Supabase/PostgREST immediately discovers the RPC after this migration.
notify pgrst, 'reload schema';
