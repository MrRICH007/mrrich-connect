-- MR RICH MYSTERY BOX
-- Daily participation-based collection: all members receive the same scheduled
-- letter each Lagos calendar day. A member must answer that day's Question of
-- the Day before claiming. No random draw or paid entry is used.

-- Make this setup self-contained. Earlier versions assumed the separate daily
-- question migration had already been installed, which could make the RPC fail
-- at runtime with a missing-relation error even though this file had succeeded.
create table if not exists public.daily_question_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_date date not null,
  question_text text not null,
  answer text not null check (char_length(answer) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_question_answers_user_date_unique unique (user_id, question_date)
);
create unique index if not exists daily_question_answers_user_date_uidx
  on public.daily_question_answers(user_id, question_date);
alter table public.daily_question_answers enable row level security;
drop policy if exists "Authenticated members can read daily answers" on public.daily_question_answers;
create policy "Authenticated members can read daily answers"
  on public.daily_question_answers for select to authenticated using (true);
drop policy if exists "Members can publish their own daily answer" on public.daily_question_answers;
create policy "Members can publish their own daily answer"
  on public.daily_question_answers for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can update their own daily answer" on public.daily_question_answers;
create policy "Members can update their own daily answer"
  on public.daily_question_answers for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update on public.daily_question_answers to authenticated;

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
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (clock_timestamp() at time zone 'Africa/Lagos')::date;
  v_slot integer;
  v_letter text;
  v_already boolean := false;
  v_rows integer := 0;
  v_collection integer[];
begin
  if v_user is null then
    raise exception using message = 'Sign in to open the mystery box.', errcode = '28000';
  end if;

  -- Shared six-day cycle: M, R, R, I, C, H. The date anchor is fixed so every
  -- member sees the same letter on the same day, regardless of device timezone.
  v_slot := mod(((v_today - date '2026-12-31') % 6) + 6, 6) + 1;
  v_letter := (array['M','R','R','I','C','H'])[v_slot];

  if not exists (
    select 1 from public.daily_question_answers
    where user_id = v_user and question_date = v_today
      and char_length(btrim(answer)) > 0
  ) then
    raise exception using message = 'Answer today’s Question of the Day first.', errcode = 'P0001';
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
notify pgrst, 'reload schema';
