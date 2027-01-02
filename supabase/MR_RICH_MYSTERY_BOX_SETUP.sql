-- MR RICH MYSTERY BOX
-- Daily free mystery-box collection. Each member gets one server-side random
-- attempt per Africa/Lagos calendar day. No Question of the Day answer is required.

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

-- One free attempt per member per Africa/Lagos calendar day. Letter outcomes
-- are drawn server-side with the requested per-attempt probabilities. No
-- Question of the Day answer is required to open the box.
create table if not exists public.mystery_box_daily_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_date date not null,
  result_slot integer null check (result_slot is null or result_slot between 1 and 6),
  attempted_at timestamptz not null default now(),
  primary key (user_id, attempt_date)
);
alter table public.mystery_box_daily_attempts enable row level security;
drop policy if exists "Members can view their own mystery box attempts" on public.mystery_box_daily_attempts;
create policy "Members can view their own mystery box attempts"
  on public.mystery_box_daily_attempts for select to authenticated using (user_id = auth.uid());
grant select on public.mystery_box_daily_attempts to authenticated;

create or replace function public.mystery_box_claim_today()
returns jsonb
language plpgsql
security definer
set search_path = public, auth, pg_temp
as $$
declare
  v_user uuid := auth.uid();
  v_today date := (clock_timestamp() at time zone 'Africa/Lagos')::date;
  v_draw double precision := random();
  v_slot integer := null;
  v_letter text := null;
  v_rows integer := 0;
  v_collection integer[];
  v_already boolean := false;
begin
  if v_user is null then
    raise exception using message = 'Sign in to open the mystery box.', errcode = '28000';
  end if;

  -- Mutually exclusive per-attempt chances: M 1/10, R 1/25, second R
  -- 1/50, I 1/75, C 1/100, H 1/500. Remaining probability is Try Again.
  if v_draw < 0.10 then v_slot := 1;
  elsif v_draw < 0.14 then v_slot := 2;
  elsif v_draw < 0.16 then v_slot := 3;
  elsif v_draw < (0.16 + 1.0/75.0) then v_slot := 4;
  elsif v_draw < (0.17 + 1.0/75.0) then v_slot := 5;
  elsif v_draw < (0.17 + 1.0/75.0 + 1.0/500.0) then v_slot := 6;
  end if;

  insert into public.mystery_box_daily_attempts(user_id, attempt_date, result_slot)
  values (v_user, v_today, v_slot)
  on conflict (user_id, attempt_date) do nothing;
  get diagnostics v_rows = row_count;
  if v_rows = 0 then
    v_already := true;
    v_slot := null;
  elsif v_slot is not null then
    -- A previously collected letter is not awarded twice; the result becomes Try Again.
    if exists (select 1 from public.mystery_box_collections where user_id = v_user and slot = v_slot) then
      v_slot := null;
    else
      v_letter := (array['M','R','R','I','C','H'])[v_slot];
      insert into public.mystery_box_collections(user_id, slot, letter)
      values (v_user, v_slot, v_letter)
      on conflict (user_id, slot) do nothing;
      if not found then v_slot := null; v_letter := null; end if;
    end if;
  end if;

  select coalesce(array_agg(slot order by slot), '{}'::integer[])
    into v_collection
    from public.mystery_box_collections where user_id = v_user;

  return jsonb_build_object(
    'slot', v_slot,
    'letter', v_letter,
    'try_again', (v_slot is null and not v_already),
    'already_claimed', v_already,
    'collection', to_jsonb(v_collection)
  );
end;
$$;

revoke all on function public.mystery_box_claim_today() from public, anon;
grant execute on function public.mystery_box_claim_today() to authenticated;
notify pgrst, 'reload schema';
