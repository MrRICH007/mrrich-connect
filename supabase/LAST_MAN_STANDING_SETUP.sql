-- LAST MAN STANDING for MR RICH CONNECT
-- Run once in Supabase SQL Editor. Game membership, role assignment and lobby timing
-- are enforced by database functions, not by the client clock.

-- Uses PostgreSQL gen_random_uuid(), so no pgcrypto extension is required.

create table if not exists public.lms_games (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'LAST MAN STANDING' check (char_length(title) between 1 and 60),
  join_code text not null unique,
  status text not null default 'lobby' check (status in ('lobby','active','completed','cancelled')),
  max_players integer not null default 10000 check (max_players between 12 and 10000),
  player_count integer not null default 0 check (player_count between 0 and 10000),
  lobby_started_at timestamptz,
  lobby_wait_minutes integer not null default 10 check(lobby_wait_minutes between 0 and 30),
  starts_at timestamptz,
  current_round integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists lms_games_status_created_idx on public.lms_games(status, created_at desc);

create table if not exists public.lms_players (
  game_id uuid not null references public.lms_games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null,
  avatar_url text,
  role text check (role in ('President','Governor','Pastor','Policeman','Doctor','Citizen')),
  is_eliminated boolean not null default false,
  joined_at timestamptz not null default now(),
  primary key(game_id,user_id)
);
create index if not exists lms_players_game_joined_idx on public.lms_players(game_id,joined_at);

create table if not exists public.lms_early_start_votes (
  game_id uuid not null references public.lms_games(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  vote_yes boolean not null,
  updated_at timestamptz not null default now(),
  primary key(game_id,user_id)
);

create table if not exists public.lms_rounds (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.lms_games(id) on delete cascade,
  round_number integer not null,
  status text not null default 'active' check(status in ('active','resolved')),
  starts_at timestamptz not null default now(),
  grant_deadline timestamptz not null default now() + interval '2 minutes',
  locks_at timestamptz not null default now() + interval '15 minutes',
  resolved_at timestamptz,
  elimination_quota integer not null default 0,
  unique(game_id,round_number)
);
create table if not exists public.lms_ballots (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  voter_id uuid not null references auth.users(id) on delete cascade,
  allocations jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  unique(round_id,voter_id),
  check(jsonb_typeof(allocations)='object')
);
create table if not exists public.lms_pastor_grants (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  pastor_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  vote_units integer not null check(vote_units between 1 and 5),
  confirmed_at timestamptz not null default now(),
  unique(round_id,pastor_id,recipient_id)
);
create table if not exists public.lms_pastor_confirmations (
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  pastor_id uuid not null references auth.users(id) on delete cascade,
  confirmed_at timestamptz not null default now(),
  primary key(round_id,pastor_id)
);
create table if not exists public.lms_police_actions (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  policeman_id uuid not null references auth.users(id) on delete cascade,
  target_voter_id uuid not null references auth.users(id) on delete cascade,
  cancelled_target_id uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique(round_id,policeman_id)
);
create table if not exists public.lms_doctor_protections (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  doctor_id uuid not null references auth.users(id) on delete cascade,
  protected_user_id uuid not null references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now(),
  unique(round_id,doctor_id)
);
create table if not exists public.lms_round_results (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null unique references public.lms_rounds(id) on delete cascade,
  result jsonb not null,
  revealed_at timestamptz not null default now()
);
create table if not exists public.lms_chat_messages (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.lms_games(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  message text not null check(char_length(btrim(message)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists lms_chat_page_idx on public.lms_chat_messages(game_id,created_at desc);
alter table public.lms_police_actions add column if not exists cancelled_target_id uuid references auth.users(id) on delete set null;
create index if not exists lms_players_game_role_idx on public.lms_players(game_id,role,is_eliminated);
create index if not exists lms_pastor_grants_recipient_idx on public.lms_pastor_grants(round_id,recipient_id);
create index if not exists lms_chat_sender_rate_idx on public.lms_chat_messages(game_id,sender_id,created_at desc);
create index if not exists lms_police_round_idx on public.lms_police_actions(round_id);
create index if not exists lms_doctor_round_idx on public.lms_doctor_protections(round_id);

-- Player counts are incremented atomically while the game row is locked;
-- this avoids a full COUNT(*) scan on every join in large (10k-player) lobbies.
drop trigger if exists lms_player_count_trigger on public.lms_players;
drop trigger if exists lms_player_count_delete_trigger on public.lms_players;
drop function if exists public.lms_refresh_player_count();
create or replace function public.lms_decrement_player_count()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  update public.lms_games set player_count=greatest(0,player_count-1),
    lobby_started_at=case when status='lobby' and player_count-1<12 then null else lobby_started_at end
  where id=old.game_id;
  return old;
end $$;
create trigger lms_player_count_delete_trigger after delete on public.lms_players
for each row execute function public.lms_decrement_player_count();

create or replace function public.lms_create_game(p_title text default 'LAST MAN STANDING')
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid; v_code text; v_nick text; v_avatar text;
begin
  if v_uid is null then raise exception 'Sign in to create a game.'; end if;
  select nickname,avatar_url into v_nick,v_avatar from public.profiles where id=v_uid;
  if coalesce(v_nick,'')='' then raise exception 'Complete your profile nickname before joining a game.'; end if;
  loop v_code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)); exit when not exists(select 1 from public.lms_games where join_code=v_code); end loop;
  insert into public.lms_games(host_id,title,join_code) values(v_uid,left(coalesce(nullif(btrim(p_title),''),'LAST MAN STANDING'),60),v_code) returning id into v_id;
  insert into public.lms_players(game_id,user_id,nickname,avatar_url) values(v_id,v_uid,v_nick,v_avatar);
  update public.lms_games set player_count=1 where id=v_id;
  return v_id;
end $$;

create or replace function public.lms_join_game(p_game_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype; v_nick text; v_avatar text;
begin
  if v_uid is null then raise exception 'Sign in to join a game.'; end if;
  select * into v_game from public.lms_games where id=p_game_id for update;
  if not found or v_game.status<>'lobby' then raise exception 'This lobby is no longer open.'; end if;
  if exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then return true; end if;
  if v_game.player_count>=v_game.max_players then raise exception 'This lobby is full.'; end if;
  select nickname,avatar_url into v_nick,v_avatar from public.profiles where id=v_uid;
  if coalesce(v_nick,'')='' then raise exception 'Complete your profile nickname before joining a game.'; end if;
  insert into public.lms_players(game_id,user_id,nickname,avatar_url) values(p_game_id,v_uid,v_nick,v_avatar);
  update public.lms_games set
    player_count=player_count+1,
    lobby_started_at=case when player_count+1>=12 and lobby_started_at is null then now() else lobby_started_at end
  where id=p_game_id;
  return true;
end $$;

create or replace function public.lms_vote_early_start(p_game_id uuid,p_yes boolean)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_count integer; v_yes integer; v_status text;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select status into v_status from public.lms_games where id=p_game_id for update;
  if v_status<>'lobby' then raise exception 'This lobby has already started.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then raise exception 'Join the lobby before voting.'; end if;
  insert into public.lms_early_start_votes(game_id,user_id,vote_yes) values(p_game_id,v_uid,p_yes)
  on conflict(game_id,user_id) do update set vote_yes=excluded.vote_yes,updated_at=now();
  select count(*) into v_count from public.lms_players where game_id=p_game_id;
  select count(*) into v_yes from public.lms_early_start_votes v join public.lms_players p on p.game_id=v.game_id and p.user_id=v.user_id where v.game_id=p_game_id and v.vote_yes;
  return v_count>=12 and v_yes=v_count;
end $$;

create or replace function public.lms_start_game_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_game public.lms_games%rowtype; v_total integer; v_special integer; v_remaining integer; v_roles text[]:=array['Governor','Pastor','Policeman','Doctor']; v_role_counts integer[]:=array[0,0,0,0]; v_i integer; v_idx integer; v_uid uuid; v_round_id uuid;
begin
  select * into v_game from public.lms_games where id=p_game_id for update;
  if not found or v_game.status<>'lobby' then return; end if;
  select count(*) into v_total from public.lms_players where game_id=p_game_id;
  if v_total<12 then return; end if;
  if v_game.lobby_started_at is null or now()<v_game.lobby_started_at+interval '30 minutes' then
    if not exists(select 1 from public.lms_early_start_votes v join public.lms_players p on p.game_id=v.game_id and p.user_id=v.user_id where v.game_id=p_game_id and v.vote_yes)
      or (select count(*) from public.lms_early_start_votes v join public.lms_players p on p.game_id=v.game_id and p.user_id=v.user_id where v.game_id=p_game_id and v.vote_yes)<>v_total then return; end if;
  end if;
  -- Nearest whole-number 1:5 special-to-citizen allocation; exactly one President.
  v_special:=greatest(2, floor((v_total+3)::numeric/6)::integer);
  v_remaining:=v_special-1;
  -- Distribute slots evenly: each role gets the same base count, and any
  -- remainder is assigned to distinct roles selected at random.
  for v_idx in 1..4 loop v_role_counts[v_idx]:=floor(v_remaining/4.0)::integer; end loop;
  for v_idx in select x from generate_series(1,4) x order by random() limit (v_remaining % 4) loop
    v_role_counts[v_idx]:=v_role_counts[v_idx]+1;
  end loop;
  update public.lms_players set role='Citizen' where game_id=p_game_id;
  select user_id into v_uid from public.lms_players where game_id=p_game_id order by random() limit 1;
  update public.lms_players set role='President' where game_id=p_game_id and user_id=v_uid;
  for v_idx in 1..4 loop
    for v_i in 1..v_role_counts[v_idx] loop
      select user_id into v_uid from public.lms_players where game_id=p_game_id and role='Citizen' order by random() limit 1;
      update public.lms_players set role=v_roles[v_idx] where game_id=p_game_id and user_id=v_uid;
    end loop;
  end loop;
  update public.lms_games set status='active',starts_at=now(),current_round=1,player_count=v_total where id=p_game_id;
  insert into public.lms_rounds(game_id,round_number,elimination_quota) values(p_game_id,1,0) returning id into v_round_id;
end $$;

create or replace function public.lms_sync_game(p_game_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype;
begin
  if v_uid is null or not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then raise exception 'You are not a member of this game.'; end if;
  perform public.lms_start_game_internal(p_game_id);
  select * into v_game from public.lms_games where id=p_game_id;
  return to_jsonb(v_game);
end $$;

-- SECURITY DEFINER membership predicate prevents recursive RLS policy evaluation.
create or replace function public.lms_is_member(p_game_id uuid,p_user_id uuid default auth.uid())
returns boolean language sql stable security definer set search_path=public set row_security=off as $$
  select exists(select 1 from public.lms_players p where p.game_id=p_game_id and p.user_id=p_user_id)
$$;
revoke all on function public.lms_is_member(uuid,uuid) from public,anon;
grant execute on function public.lms_is_member(uuid,uuid) to authenticated;

-- Row-level access: game rosters and public character identities are visible to game members.
alter table public.lms_games enable row level security;
alter table public.lms_players enable row level security;
alter table public.lms_early_start_votes enable row level security;
alter table public.lms_rounds enable row level security;
alter table public.lms_ballots enable row level security;
alter table public.lms_pastor_grants enable row level security;
alter table public.lms_pastor_confirmations enable row level security;
alter table public.lms_police_actions enable row level security;
alter table public.lms_doctor_protections enable row level security;
alter table public.lms_round_results enable row level security;
alter table public.lms_chat_messages enable row level security;

drop policy if exists lms_game_member_read on public.lms_games;
create policy lms_game_member_read on public.lms_games for select to authenticated using(status='lobby' or public.lms_is_member(id,auth.uid()));
drop policy if exists lms_player_member_read on public.lms_players;
create policy lms_player_member_read on public.lms_players for select to authenticated using(public.lms_is_member(lms_players.game_id,auth.uid()));
drop policy if exists lms_early_votes_member_read on public.lms_early_start_votes;
create policy lms_early_votes_member_read on public.lms_early_start_votes for select to authenticated using(public.lms_is_member(lms_early_start_votes.game_id,auth.uid()));
drop policy if exists lms_round_member_read on public.lms_rounds;
create policy lms_round_member_read on public.lms_rounds for select to authenticated using(public.lms_is_member(lms_rounds.game_id,auth.uid()));
drop policy if exists lms_results_member_read on public.lms_round_results;
create policy lms_results_member_read on public.lms_round_results for select to authenticated using(exists(select 1 from public.lms_rounds r where r.id=lms_round_results.round_id and public.lms_is_member(r.game_id,auth.uid())));
drop policy if exists lms_chat_member_read on public.lms_chat_messages;
create policy lms_chat_member_read on public.lms_chat_messages for select to authenticated using(public.lms_is_member(lms_chat_messages.game_id,auth.uid()));
drop policy if exists lms_chat_member_send on public.lms_chat_messages;
create policy lms_chat_member_send on public.lms_chat_messages for insert to authenticated with check(sender_id=auth.uid() and public.lms_is_member(lms_chat_messages.game_id,auth.uid()));

-- No direct writes to protected game state. All future round actions must use SECURITY DEFINER RPCs.
grant select on public.lms_games,public.lms_players,public.lms_early_start_votes,public.lms_rounds,public.lms_round_results,public.lms_chat_messages to authenticated;
grant insert on public.lms_chat_messages to authenticated;
revoke insert,update,delete on public.lms_games,public.lms_players,public.lms_early_start_votes,public.lms_rounds,public.lms_ballots,public.lms_pastor_grants,public.lms_pastor_confirmations,public.lms_police_actions,public.lms_doctor_protections,public.lms_round_results from anon,authenticated;
grant execute on function public.lms_create_game(text) to authenticated;
grant execute on function public.lms_join_game(uuid) to authenticated;
grant execute on function public.lms_vote_early_start(uuid,boolean) to authenticated;
revoke all on function public.lms_create_game(text),public.lms_join_game(uuid),public.lms_vote_early_start(uuid,boolean),public.lms_sync_game(uuid) from public,anon;
grant execute on function public.lms_create_game(text),public.lms_join_game(uuid),public.lms_vote_early_start(uuid,boolean),public.lms_sync_game(uuid) to authenticated;
revoke all on public.lms_ballots,public.lms_pastor_grants,public.lms_pastor_confirmations,public.lms_police_actions,public.lms_doctor_protections from anon,authenticated;
revoke all on function public.lms_start_game_internal(uuid) from public,anon,authenticated;

-- ---------------------------------------------------------------------------
-- Full game engine: private actions, round resolution and neutral championship
-- ---------------------------------------------------------------------------

alter table public.lms_games drop constraint if exists lms_games_status_check;
alter table public.lms_games add constraint lms_games_status_check
  check (status in ('lobby','active','championship','completed','cancelled'));
alter table public.lms_games add column if not exists original_player_count integer;
alter table public.lms_games add column if not exists champion_id uuid references auth.users(id);

alter table public.lms_rounds drop column if exists result_summary;
alter table public.lms_rounds add column if not exists grant_deadline timestamptz not null default now() + interval '2 minutes';

create table if not exists public.lms_championship_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null unique,
  answer text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.lms_championship (
  game_id uuid primary key references public.lms_games(id) on delete cascade,
  phase text not null check (phase in ('mass_tiebreak','top_three','final_two')),
  question_id uuid not null references public.lms_championship_questions(id),
  started_at timestamptz not null default now(),
  deadline timestamptz not null default now() + interval '2 minutes',
  question_number integer not null default 1
);
alter table public.lms_championship drop constraint if exists lms_championship_phase_check;
alter table public.lms_championship add constraint lms_championship_phase_check
  check (phase in ('mass_tiebreak','top_three','final_two'));

create table if not exists public.lms_championship_answers (
  game_id uuid not null references public.lms_games(id) on delete cascade,
  question_id uuid not null references public.lms_championship_questions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer text not null check (char_length(answer) between 1 and 300),
  is_correct boolean not null default false,
  submitted_at timestamptz not null default now(),
  primary key(game_id,question_id,user_id)
);
create index if not exists lms_championship_answers_rank_idx
  on public.lms_championship_answers(game_id,question_id,is_correct,submitted_at);

insert into public.lms_championship_questions(question,answer) values
 ('What number comes next: 2, 4, 8, 16, ...?','32'),
 ('How many sides does a hexagon have?','6'),
 ('What is 15 multiplied by 4?','60'),
 ('Which planet is known as the Red Planet?','mars'),
 ('How many minutes are in two and a half hours?','150'),
 ('What is the square root of 144?','12'),
 ('Which ocean is the largest on Earth?','pacific'),
 ('What is 100 divided by 8?','12.5'),
 ('How many letters are in the English alphabet?','26'),
 ('What is the chemical symbol for water?','h2o'),
 ('What is 9 squared?','81'),
 ('Which continent contains the Sahara Desert?','africa'),
 ('What is the next prime number after 7?','11'),
 ('How many degrees are in a right angle?','90'),
 ('What is 1,000 minus 375?','625')
on conflict(question) do nothing;

alter table public.lms_championship enable row level security;
alter table public.lms_championship_answers enable row level security;
alter table public.lms_championship_questions enable row level security;
-- Question answers and submitted responses are never directly readable.
revoke all on public.lms_championship_questions,public.lms_championship,public.lms_championship_answers from anon,authenticated;

create or replace function public.lms_start_championship_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_q public.lms_championship_questions%rowtype;
begin
  if exists(select 1 from public.lms_championship where game_id=p_game_id) then return; end if;
  select * into v_q from public.lms_championship_questions order by random() limit 1;
  if not found then raise exception 'Championship question bank is empty.'; end if;
  insert into public.lms_championship(game_id,phase,question_id) values(p_game_id,'top_three',v_q.id);
  update public.lms_games set status='championship' where id=p_game_id;
end $$;

create or replace function public.lms_start_mass_tiebreak_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_q public.lms_championship_questions%rowtype;
begin
  if exists(select 1 from public.lms_championship where game_id=p_game_id) then return; end if;
  select * into v_q from public.lms_championship_questions order by random() limit 1;
  if not found then raise exception 'Championship question bank is empty.'; end if;
  insert into public.lms_championship(game_id,phase,question_id) values(p_game_id,'mass_tiebreak',v_q.id);
  update public.lms_games set status='championship' where id=p_game_id;
end $$;

create or replace function public.lms_submit_pastor_grants(p_game_id uuid,p_allocations jsonb)
returns integer language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_round public.lms_rounds%rowtype; v_role text; v_total integer; v_rec record; v_count integer:=0;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if not found or now()>=v_round.grant_deadline then raise exception 'The Pastor grant stage has closed.'; end if;
  select role into v_role from public.lms_players where game_id=p_game_id and user_id=v_uid and not is_eliminated;
  if v_role<>'Pastor' then raise exception 'Only a living Pastor can grant bonus votes.'; end if;
  if exists(select 1 from public.lms_pastor_confirmations where round_id=v_round.id and pastor_id=v_uid) then raise exception 'Your grant distribution is already confirmed and cannot be changed.'; end if;
  if jsonb_typeof(p_allocations)<>'object' then raise exception 'Choose recipients and vote amounts.'; end if;
  select coalesce(sum(value::integer),0) into v_total from jsonb_each_text(p_allocations);
  if v_total<0 or v_total>5 then raise exception 'A Pastor can grant between 0 and 5 bonus votes per round.'; end if;
  for v_rec in select key,value from jsonb_each_text(p_allocations) loop
    if v_rec.value !~ '^[1-5]$' then raise exception 'Each grant must be a whole number from 1 to 5.'; end if;
    if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_rec.key::uuid and not is_eliminated) then raise exception 'A selected recipient is not an active player.'; end if;
    insert into public.lms_pastor_grants(round_id,pastor_id,recipient_id,vote_units)
    values(v_round.id,v_uid,v_rec.key::uuid,v_rec.value::integer);
    v_count:=v_count+v_rec.value::integer;
  end loop;
  -- Even a Pastor granting zero must confirm; ballots open only after every
  -- living Pastor has irrevocably confirmed their distribution.
  insert into public.lms_pastor_confirmations(round_id,pastor_id) values(v_round.id,v_uid);
  return v_count;
end $$;

create or replace function public.lms_submit_ballot(p_game_id uuid,p_allocations jsonb)
returns integer language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_round public.lms_rounds%rowtype; v_role text; v_base integer; v_bonus integer; v_total integer; v_rec record;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if not found or now()>=v_round.locks_at then raise exception 'Voting has closed for this round.'; end if;
  select role into v_role from public.lms_players where game_id=p_game_id and user_id=v_uid and not is_eliminated;
  if v_role is null then raise exception 'You are not an active player.'; end if;
  v_base:=case v_role when 'President' then 5 when 'Governor' then 2 when 'Citizen' then 1 else 0 end;
  select coalesce(sum(vote_units),0) into v_bonus from public.lms_pastor_grants where round_id=v_round.id and recipient_id=v_uid;
  if now()<v_round.grant_deadline then raise exception 'Pastor grant stage is still open. Voting opens after the first minute.'; end if;
  v_total:=v_base+v_bonus;
  if v_total<1 then raise exception 'Your character has no ballot votes this round. Bonus votes may be granted by a Pastor.'; end if;
  if jsonb_typeof(p_allocations)<>'object' then raise exception 'Ballot must be a player-to-vote allocation.'; end if;
  if (select coalesce(sum(value::integer),0) from jsonb_each_text(p_allocations))>v_total then raise exception 'You have more votes allocated than your allowance.'; end if;
  for v_rec in select key,value from jsonb_each_text(p_allocations) loop
    if v_rec.value !~ '^[0-9]+$' or v_rec.value::integer<1 then raise exception 'Each ballot allocation must be a positive whole number.'; end if;
    if v_rec.key::uuid=v_uid then raise exception 'You cannot vote for yourself.'; end if;
    if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_rec.key::uuid and not is_eliminated) then raise exception 'A selected target is not an active player.'; end if;
  end loop;
  insert into public.lms_ballots(round_id,voter_id,allocations,updated_at) values(v_round.id,v_uid,p_allocations,now())
  on conflict(round_id,voter_id) do update set allocations=excluded.allocations,updated_at=now();
  return v_total;
end $$;

create or replace function public.lms_set_police_target(p_game_id uuid,p_target_voter_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_round public.lms_rounds%rowtype;
begin
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if v_uid is null or not found or now()>=v_round.locks_at then raise exception 'This round is locked.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid and role='Policeman' and not is_eliminated) then raise exception 'Only a living Policeman can use this ability.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=p_target_voter_id and not is_eliminated) then raise exception 'Choose a living player.'; end if;
  insert into public.lms_police_actions(round_id,policeman_id,target_voter_id,updated_at) values(v_round.id,v_uid,p_target_voter_id,now())
  on conflict(round_id,policeman_id) do update set target_voter_id=excluded.target_voter_id,updated_at=now();
  return true;
end $$;

create or replace function public.lms_set_doctor_protection(p_game_id uuid,p_protected_user_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_round public.lms_rounds%rowtype;
begin
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if v_uid is null or not found or now()>=v_round.locks_at then raise exception 'This round is locked.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid and role='Doctor' and not is_eliminated) then raise exception 'Only a living Doctor can protect a player.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=p_protected_user_id and not is_eliminated) then raise exception 'Choose a living player to protect.'; end if;
  insert into public.lms_doctor_protections(round_id,doctor_id,protected_user_id,updated_at) values(v_round.id,v_uid,p_protected_user_id,now())
  on conflict(round_id,doctor_id) do update set protected_user_id=excluded.protected_user_id,updated_at=now();
  return true;
end $$;

create or replace function public.lms_resolve_championship_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_c public.lms_championship%rowtype; v_correct integer; v_q public.lms_championship_questions%rowtype; v_winner uuid;
begin
  select * into v_c from public.lms_championship where game_id=p_game_id for update;
  if not found then return; end if;
  select count(*) into v_correct from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct;
  if v_c.phase='mass_tiebreak' and v_correct>=3 then
    -- At the 15-round no-vote limit, the entire remaining field competes
    -- under identical conditions; the first three correct answers become finalists.
    update public.lms_players set is_eliminated=true where game_id=p_game_id and not is_eliminated and user_id not in
      (select user_id from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct order by submitted_at asc,random() limit 3);
    update public.lms_championship set phase='top_three' where game_id=p_game_id;
    select * into v_q from public.lms_championship_questions where id<>v_c.question_id order by random() limit 1;
    update public.lms_championship set question_id=v_q.id,started_at=now(),deadline=now()+interval '2 minutes',question_number=question_number+1 where game_id=p_game_id;
    delete from public.lms_championship_answers where game_id=p_game_id;
  elsif v_c.phase='top_three' and v_correct>=2 then
    -- The first two correct answers advance; the remaining finalist is eliminated.
    update public.lms_players set is_eliminated=true where game_id=p_game_id and not is_eliminated and user_id not in
      (select user_id from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct order by submitted_at asc,random() limit 2);
    update public.lms_championship set phase='final_two' where game_id=p_game_id;
    select * into v_q from public.lms_championship_questions where id<>v_c.question_id order by random() limit 1;
    update public.lms_championship set question_id=v_q.id,started_at=now(),deadline=now()+interval '2 minutes',question_number=question_number+1 where game_id=p_game_id;
    delete from public.lms_championship_answers where game_id=p_game_id;
  elsif v_c.phase='final_two' and v_correct>=1 then
    select user_id into v_winner from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct order by submitted_at asc,random() limit 1;
    update public.lms_games set status='completed',champion_id=v_winner where id=p_game_id;
    update public.lms_players set is_eliminated=true where game_id=p_game_id and user_id<>v_winner and not is_eliminated;
    delete from public.lms_championship where game_id=p_game_id;
  else
    -- Not enough correct answers: issue a fresh equal-chance question.
    select * into v_q from public.lms_championship_questions where id<>v_c.question_id order by random() limit 1;
    update public.lms_championship set question_id=v_q.id,started_at=now(),deadline=now()+interval '2 minutes',question_number=question_number+1 where game_id=p_game_id;
    delete from public.lms_championship_answers where game_id=p_game_id;
  end if;
end $$;

create or replace function public.lms_submit_championship_answer(p_game_id uuid,p_answer text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_c public.lms_championship%rowtype; v_answer text; v_expected text; v_count integer; v_game public.lms_games%rowtype;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select * into v_c from public.lms_championship where game_id=p_game_id for update;
  if not found or now()>=v_c.deadline then raise exception 'This championship question has closed.'; end if;
  if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid and not is_eliminated) then raise exception 'Only a finalist can answer.'; end if;
  if exists(select 1 from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and user_id=v_uid) then raise exception 'Your answer is already submitted.'; end if;
  select answer into v_expected from public.lms_championship_questions where id=v_c.question_id;
  v_answer:=lower(regexp_replace(btrim(coalesce(p_answer,'')),'\s+','','g'));
  if char_length(v_answer)<1 or char_length(v_answer)>300 then raise exception 'Enter an answer between 1 and 300 characters.'; end if;
  insert into public.lms_championship_answers(game_id,question_id,user_id,answer,is_correct)
  values(p_game_id,v_c.question_id,v_uid,btrim(p_answer),v_answer=lower(regexp_replace(v_expected,'\s+','','g')));
  select count(*) into v_count from public.lms_players where game_id=p_game_id and not is_eliminated;
  if v_c.phase='final_two' and v_answer=lower(regexp_replace(v_expected,'\s+','','g')) then
    -- First correct final-two answer wins immediately.
    perform public.lms_resolve_championship_internal(p_game_id);
  elsif v_c.phase='top_three' and (select count(*) from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct)>=2 then
    -- Once two finalists have answered correctly, no later answer can beat them.
    perform public.lms_resolve_championship_internal(p_game_id);
  elsif v_c.phase='mass_tiebreak' and (select count(*) from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id and is_correct)>=3 then
    -- Three correct answers secure the three finalist places.
    perform public.lms_resolve_championship_internal(p_game_id);
  elsif (select count(*) from public.lms_championship_answers where game_id=p_game_id and question_id=v_c.question_id)>=v_count then
    perform public.lms_resolve_championship_internal(p_game_id);
  end if;
  select * into v_game from public.lms_games where id=p_game_id;
  return jsonb_build_object('status',v_game.status,'champion_id',v_game.champion_id);
end $$;

create or replace function public.lms_get_state(p_game_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype; v_round public.lms_rounds%rowtype; v_role text; v_bonus integer:=0; v_prompt text; v_champ public.lms_championship%rowtype; v_results jsonb;
begin
  if v_uid is null or not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then raise exception 'You are not a member of this game.'; end if;
  -- Read-only snapshot. lms_sync_game performs timed transitions separately,
  -- avoiding conflicting game-row/round-row lock order between participants.
  select * into v_game from public.lms_games where id=p_game_id;
  select role into v_role from public.lms_players where game_id=p_game_id and user_id=v_uid;
  select * into v_round from public.lms_rounds where game_id=p_game_id order by round_number desc limit 1;
  if v_round.id is not null and now()>=v_round.grant_deadline then select coalesce(sum(vote_units),0) into v_bonus from public.lms_pastor_grants where round_id=v_round.id and recipient_id=v_uid; end if;
  select jsonb_agg(jsonb_build_object('round_number',x.round_number,
      'eliminated_count',jsonb_array_length(coalesce(x.result->'eliminated','[]'::jsonb)),
      'protected_count',jsonb_array_length(coalesce(x.result->'protected','[]'::jsonb)),
      'revealed_at',x.revealed_at) order by x.round_number desc)
    into v_results from (select r.round_number,rr.result,rr.revealed_at from public.lms_rounds r
      join public.lms_round_results rr on rr.round_id=r.id where r.game_id=p_game_id order by r.round_number desc limit 15) x;
  if v_game.status='championship' then
    select * into v_champ from public.lms_championship where game_id=p_game_id;
    select question into v_prompt from public.lms_championship_questions where id=v_champ.question_id;
  end if;
  return jsonb_build_object('game',to_jsonb(v_game),'round',case when v_round.id is null then null else to_jsonb(v_round) end,
    'my_role',v_role,'my_bonus_votes',v_bonus,'my_ballot',case when v_round.id is null then null else (select allocations from public.lms_ballots where round_id=v_round.id and voter_id=v_uid) end,
    'pastor_grants_confirmed',case when v_round.id is null then false else exists(select 1 from public.lms_pastor_confirmations where round_id=v_round.id and pastor_id=v_uid) end,
    'pastor_stage_complete',case when v_round.id is null then false else now()>=v_round.grant_deadline end,
    'my_police_target',case when v_round.id is null then null else (select target_voter_id from public.lms_police_actions where round_id=v_round.id and policeman_id=v_uid) end,
    'my_protection',case when v_round.id is null then null else (select protected_user_id from public.lms_doctor_protections where round_id=v_round.id and doctor_id=v_uid) end,
    'championship',case when v_champ.game_id is null then null else jsonb_build_object('phase',v_champ.phase,'question',v_prompt,'deadline',v_champ.deadline,'question_number',v_champ.question_number,'answered',exists(select 1 from public.lms_championship_answers where game_id=p_game_id and question_id=v_champ.question_id and user_id=v_uid)) end,
    'results',coalesce(v_results,'[]'::jsonb));
end $$;

create or replace function public.lms_get_round_result(p_game_id uuid,p_round_number integer,p_offset integer default 0,p_limit integer default 100)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_result jsonb; v_round_id uuid; v_total integer; v_ballots jsonb; v_offset integer:=greatest(0,coalesce(p_offset,0)); v_limit integer:=greatest(1,least(100,coalesce(p_limit,100))); v_vote_count integer; v_votes jsonb; v_eliminated jsonb; v_protected jsonb; v_grants jsonb; v_confirmations jsonb; v_police jsonb; v_doctors jsonb;
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) then raise exception 'You are not a member of this game.'; end if;
  select r.id,rr.result into v_round_id,v_result from public.lms_rounds r join public.lms_round_results rr on rr.round_id=r.id
    where r.game_id=p_game_id and r.round_number=p_round_number and r.status='resolved';
  if v_round_id is null then raise exception 'That round has not been resolved.'; end if;
  v_total:=jsonb_array_length(coalesce(v_result->'ballots','[]'::jsonb));
  select coalesce(jsonb_agg(page.value order by page.ordinality),'[]'::jsonb) into v_ballots
    from jsonb_array_elements(coalesce(v_result->'ballots','[]'::jsonb)) with ordinality as page(value,ordinality)
    where page.ordinality>v_offset and page.ordinality<=v_offset+v_limit;
  select count(*) into v_vote_count from jsonb_each(coalesce(v_result->'vote_totals','{}'::jsonb));
  select coalesce(jsonb_object_agg(top_votes.key,top_votes.value),'{}'::jsonb) into v_votes from (
    select key,value from jsonb_each(coalesce(v_result->'vote_totals','{}'::jsonb)) order by (value::text)::integer desc limit 100
  ) top_votes;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_eliminated from jsonb_array_elements(coalesce(v_result->'eliminated','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_protected from jsonb_array_elements(coalesce(v_result->'protected','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_grants from jsonb_array_elements(coalesce(v_result->'pastor_grants','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_confirmations from jsonb_array_elements(coalesce(v_result->'pastor_confirmations','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_police from jsonb_array_elements(coalesce(v_result->'police_actions','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  select coalesce(jsonb_agg(x.value order by x.ordinality),'[]'::jsonb) into v_doctors from jsonb_array_elements(coalesce(v_result->'doctor_protections','[]'::jsonb)) with ordinality x(value,ordinality) where x.ordinality<=100;
  return (v_result-'ballots'-'vote_totals'-'eliminated'-'protected'-'pastor_grants'-'pastor_confirmations'-'police_actions'-'doctor_protections') ||
    jsonb_build_object('ballots',v_ballots,'ballot_offset',v_offset,'ballot_total',v_total,
      'eliminated',v_eliminated,'eliminated_count',jsonb_array_length(coalesce(v_result->'eliminated','[]'::jsonb)),
      'protected',v_protected,'protected_count',jsonb_array_length(coalesce(v_result->'protected','[]'::jsonb)),
      'vote_totals',v_votes,'vote_total_count',v_vote_count,'pastor_grants',v_grants,'pastor_grants_count',jsonb_array_length(coalesce(v_result->'pastor_grants','[]'::jsonb)),
      'pastor_confirmations',v_confirmations,'pastor_confirmations_count',jsonb_array_length(coalesce(v_result->'pastor_confirmations','[]'::jsonb)),
      'police_actions',v_police,'police_actions_count',jsonb_array_length(coalesce(v_result->'police_actions','[]'::jsonb)),
      'doctor_protections',v_doctors,'doctor_protections_count',jsonb_array_length(coalesce(v_result->'doctor_protections','[]'::jsonb)));
end $$;

create or replace function public.lms_resolve_round_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_round public.lms_rounds%rowtype; v_initial integer; v_alive integer; v_target_survivors integer; v_quota integer; v_actual integer; v_ballot record; v_target uuid; v_units integer; v_totals jsonb:='{}'::jsonb; v_protected uuid[]; v_eliminated uuid[]; v_result jsonb; v_next_round integer; v_champ_count integer;
begin
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if not found or now()<v_round.locks_at then return; end if;
  select coalesce(original_player_count,player_count) into v_initial from public.lms_games where id=p_game_id;
  select count(*) into v_alive from public.lms_players where game_id=p_game_id and not is_eliminated;
  v_target_survivors:=greatest(3,ceil(v_initial * power(3.0/greatest(v_initial,3),least(v_round.round_number,11)/11.0))::integer);
  v_quota:=greatest(1,least(v_alive-3,v_alive-v_target_survivors));
  -- Apply each Policeman's cancellation to one randomly selected vote unit on
  -- the targeted ballot. Multiple officers can cancel separate units.
  for v_ballot in select a.id,a.policeman_id,a.target_voter_id from public.lms_police_actions a where a.round_id=v_round.id loop
    select b.allocations into v_totals from public.lms_ballots b where b.round_id=v_round.id and b.voter_id=v_ballot.target_voter_id;
    if v_totals is not null then
      select key into v_target from jsonb_each_text(v_totals) e cross join lateral generate_series(1,greatest(0,e.value::integer)) n order by random() limit 1;
      if v_target is not null then
        v_units:=(v_totals->>v_target)::integer-1;
        v_totals:=jsonb_set(v_totals,array[v_target],to_jsonb(greatest(v_units,0)),true);
        update public.lms_ballots set allocations=v_totals where round_id=v_round.id and voter_id=v_ballot.target_voter_id;
        update public.lms_police_actions set cancelled_target_id=v_target where id=v_ballot.id;
      end if;
    end if;
    v_target:=null; v_totals:='{}'::jsonb;
  end loop;
  -- Tally all surviving ballot units after cancellations.
  select coalesce(jsonb_object_agg(target_id::text,votes),'{}'::jsonb) into v_totals from (
    select e.key::uuid target_id,sum(e.value::integer)::integer votes
    from public.lms_ballots b join public.lms_players voter on voter.game_id=p_game_id and voter.user_id=b.voter_id and not voter.is_eliminated
    cross join lateral jsonb_each_text(b.allocations) e
    join public.lms_players target on target.game_id=p_game_id and target.user_id=e.key::uuid and not target.is_eliminated
    where b.round_id=v_round.id and e.value::integer>0 group by e.key
  ) t;
  -- A round with no valid votes produces no elimination.
  if v_totals='{}'::jsonb then v_quota:=greatest(1,least(1,v_alive-3)); end if;
  select coalesce(array_agg(distinct protected_user_id),'{}'::uuid[]) into v_protected from public.lms_doctor_protections where round_id=v_round.id;
  select coalesce(array_agg(user_id),'{}'::uuid[]) into v_eliminated from (
    select p.user_id,coalesce((v_totals->>p.user_id::text)::integer,0) votes
    from public.lms_players p where p.game_id=p_game_id and not p.is_eliminated and not (p.user_id=any(v_protected))
    order by votes desc,random() limit v_quota
  ) ranked;
  v_actual:=coalesce(array_length(v_eliminated,1),0);
  -- Hard stop safeguard: by round 15, if Doctor protections alone would
  -- prevent the game reaching three finalists, a neutral forced elimination
  -- fills only the remaining quota from protected players, ranked by votes.
  if v_actual<v_quota then
    select coalesce(v_eliminated,'{}'::uuid[]) || coalesce(array_agg(user_id),'{}'::uuid[]) into v_eliminated
    from (
      select p.user_id,coalesce((v_totals->>p.user_id::text)::integer,0) votes
      from public.lms_players p where p.game_id=p_game_id and not p.is_eliminated
        and p.user_id=any(v_protected) and not (p.user_id=any(coalesce(v_eliminated,'{}'::uuid[])))
      order by votes desc,random() limit greatest(0,v_quota-v_actual)
    ) forced;
    v_actual:=coalesce(array_length(v_eliminated,1),0);
  end if;
  if v_actual>0 then update public.lms_players set is_eliminated=true where game_id=p_game_id and user_id=any(v_eliminated); end if;
  v_result:=jsonb_build_object('round',v_round.round_number,'vote_totals',v_totals,'eliminated',to_jsonb(v_eliminated),
    'elimination_quota',v_quota,'actual_eliminations',v_actual,'protected',to_jsonb(v_protected),
    'ballots',(select coalesce(jsonb_agg(jsonb_build_object('voter_id',b.voter_id,'allocations',b.allocations)),'[]'::jsonb) from public.lms_ballots b where b.round_id=v_round.id),
    'pastor_grants',(select coalesce(jsonb_agg(jsonb_build_object('pastor_id',g.pastor_id,'recipient_id',g.recipient_id,'votes',g.vote_units)),'[]'::jsonb) from public.lms_pastor_grants g where g.round_id=v_round.id),
    'pastor_confirmations',(select coalesce(jsonb_agg(jsonb_build_object('pastor_id',c.pastor_id,'granted_votes',(select coalesce(sum(g.vote_units),0) from public.lms_pastor_grants g where g.round_id=c.round_id and g.pastor_id=c.pastor_id))),'[]'::jsonb) from public.lms_pastor_confirmations c where c.round_id=v_round.id),
    'police_actions',(select coalesce(jsonb_agg(jsonb_build_object('policeman_id',a.policeman_id,'target_voter_id',a.target_voter_id,'cancelled_target_id',a.cancelled_target_id)),'[]'::jsonb) from public.lms_police_actions a where a.round_id=v_round.id),
    'doctor_protections',(select coalesce(jsonb_agg(jsonb_build_object('doctor_id',d.doctor_id,'protected_user_id',d.protected_user_id)),'[]'::jsonb) from public.lms_doctor_protections d where d.round_id=v_round.id));
  update public.lms_rounds set status='resolved',resolved_at=now() where id=v_round.id;
  insert into public.lms_round_results(round_id,result) values(v_round.id,v_result) on conflict(round_id) do update set result=excluded.result,revealed_at=now();
  select count(*) into v_alive from public.lms_players where game_id=p_game_id and not is_eliminated;
  if v_alive<=1 then
    update public.lms_games set status='completed',champion_id=(select user_id from public.lms_players where game_id=p_game_id and not is_eliminated limit 1) where id=p_game_id;
  elsif v_alive=3 then
    perform public.lms_start_championship_internal(p_game_id);
  elsif v_round.round_number>=11 and v_alive>3 then
    perform public.lms_start_mass_tiebreak_internal(p_game_id);
  else
    v_next_round:=v_round.round_number+1;
    insert into public.lms_rounds(game_id,round_number,starts_at,grant_deadline,locks_at,elimination_quota)
      values(p_game_id,v_next_round,now(),now()+interval '1 minute',now()+interval '3 minutes',greatest(0,v_alive-3));
    update public.lms_games set current_round=v_next_round,status='active' where id=p_game_id;
  end if;
end $$;

create or replace function public.lms_sync_game(p_game_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype;
begin
  if v_uid is null or not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then raise exception 'You are not a member of this game.'; end if;
  -- Each operation re-reads the status so a round that creates the championship
  -- can also have an expired championship deadline processed on the next sync.
  perform public.lms_start_game_internal(p_game_id);
  select * into v_game from public.lms_games where id=p_game_id;
  if v_game.status='active' then
    perform public.lms_resolve_round_internal(p_game_id);
  end if;
  select * into v_game from public.lms_games where id=p_game_id;
  if v_game.status='championship' and exists(select 1 from public.lms_championship where game_id=p_game_id and now()>=deadline) then
    perform public.lms_resolve_championship_internal(p_game_id);
  end if;
  select * into v_game from public.lms_games where id=p_game_id;
  return to_jsonb(v_game);
end $$;

-- Store the original population at the moment roles are assigned.
create or replace function public.lms_start_game_internal(p_game_id uuid)
returns void language plpgsql security definer set search_path=public as $$
declare v_game public.lms_games%rowtype; v_total integer; v_special integer; v_remaining integer; v_roles text[]:=array['Governor','Pastor','Policeman','Doctor']; v_role_counts integer[]:=array[0,0,0,0]; v_idx integer; v_uid uuid; v_round_id uuid; v_status text;
begin
  -- Avoid taking a game-row lock for active games: round resolution locks the
  -- round first and then updates the game. Only lobby starts lock the game row.
  select status into v_status from public.lms_games where id=p_game_id;
  if not found or v_status<>'lobby' then return; end if;
  select * into v_game from public.lms_games where id=p_game_id for update;
  if not found or v_game.status<>'lobby' then return; end if;
  select count(*) into v_total from public.lms_players where game_id=p_game_id;
  if v_total<12 then return; end if;
  if v_game.lobby_started_at is null or now()<v_game.lobby_started_at+interval '30 minutes' then
    if (select count(*) from public.lms_early_start_votes v join public.lms_players p on p.game_id=v.game_id and p.user_id=v.user_id where v.game_id=p_game_id and v.vote_yes)<>v_total then return; end if;
  end if;
  -- Nearest whole-number 1:5 special-to-citizen allocation; exactly one President.
  v_special:=greatest(2,floor((v_total+3)::numeric/6)::integer);
  v_remaining:=v_special-1;
  for v_idx in 1..4 loop v_role_counts[v_idx]:=floor(v_remaining/4.0)::integer; end loop;
  for v_idx in select x from generate_series(1,4) x order by random() limit (v_remaining % 4) loop v_role_counts[v_idx]:=v_role_counts[v_idx]+1; end loop;
  update public.lms_players set role='Citizen' where game_id=p_game_id;
  select user_id into v_uid from public.lms_players where game_id=p_game_id order by random() limit 1;
  update public.lms_players set role='President' where game_id=p_game_id and user_id=v_uid;
  -- Shuffle the remaining roster once and assign all other special roles in a
  -- single set-based update; this avoids thousands of repeated random sorts.
  with shuffled as (
    select user_id,row_number() over(order by random()) as rn
    from public.lms_players where game_id=p_game_id and role='Citizen'
  ), assignments as (
    select user_id,case
      when rn<=v_role_counts[1] then v_roles[1]
      when rn<=v_role_counts[1]+v_role_counts[2] then v_roles[2]
      when rn<=v_role_counts[1]+v_role_counts[2]+v_role_counts[3] then v_roles[3]
      else v_roles[4]
    end as assigned_role
    from shuffled where rn<=v_remaining
  )
  update public.lms_players p set role=a.assigned_role
    from assignments a where p.game_id=p_game_id and p.user_id=a.user_id;
  update public.lms_games set status='active',starts_at=now(),current_round=1,player_count=v_total,original_player_count=v_total where id=p_game_id;
  insert into public.lms_rounds(game_id,round_number,starts_at,grant_deadline,locks_at,elimination_quota)
    values(p_game_id,1,now(),now()+interval '1 minute',now()+interval '3 minutes',0)
    on conflict(game_id,round_number) do nothing returning id into v_round_id;
end $$;

-- Grant only RPC execution for private actions; all sensitive rows remain inaccessible.
revoke all on function public.lms_submit_pastor_grants(uuid,jsonb),public.lms_submit_ballot(uuid,jsonb),
  public.lms_set_police_target(uuid,uuid),public.lms_set_doctor_protection(uuid,uuid),
  public.lms_submit_championship_answer(uuid,text),public.lms_get_state(uuid),public.lms_get_round_result(uuid,integer,integer,integer) from public,anon;
grant execute on function public.lms_submit_pastor_grants(uuid,jsonb),public.lms_submit_ballot(uuid,jsonb),
  public.lms_set_police_target(uuid,uuid),public.lms_set_doctor_protection(uuid,uuid),
  public.lms_submit_championship_answer(uuid,text),public.lms_get_state(uuid),public.lms_get_round_result(uuid,integer,integer,integer),public.lms_sync_game(uuid) to authenticated;
revoke all on function public.lms_resolve_round_internal(uuid),public.lms_resolve_championship_internal(uuid),public.lms_start_championship_internal(uuid),public.lms_start_mass_tiebreak_internal(uuid),public.lms_start_game_internal(uuid) from public,anon,authenticated;

-- Private one-to-one chat and rate-limited shared game chat.
create table if not exists public.lms_private_messages (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.lms_games(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  message text not null check(char_length(btrim(message)) between 1 and 1000),
  created_at timestamptz not null default now(),
  check(sender_id<>recipient_id)
);
create index if not exists lms_private_chat_pair_idx on public.lms_private_messages(game_id,sender_id,recipient_id,created_at desc);
create index if not exists lms_private_chat_recipient_idx on public.lms_private_messages(game_id,recipient_id,created_at desc);
create index if not exists lms_private_chat_sender_rate_idx on public.lms_private_messages(game_id,sender_id,created_at desc);
alter table public.lms_private_messages enable row level security;
drop policy if exists lms_private_message_read on public.lms_private_messages;
create policy lms_private_message_read on public.lms_private_messages for select to authenticated
  using(public.lms_is_member(game_id,auth.uid()) and (sender_id=auth.uid() or recipient_id=auth.uid()));
revoke insert,update,delete on public.lms_chat_messages,public.lms_private_messages from anon,authenticated;
grant select on public.lms_private_messages to authenticated;

create or replace function public.lms_send_game_message(p_game_id uuid,p_message text)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid;
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) then raise exception 'You are not a member of this game.'; end if;
  if char_length(btrim(coalesce(p_message,'')))<1 or char_length(p_message)>1000 then raise exception 'Messages must be between 1 and 1,000 characters.'; end if;
  if (select count(*) from public.lms_chat_messages where game_id=p_game_id and sender_id=v_uid and created_at>now()-interval '10 seconds')>=5 then raise exception 'Please slow down before sending another message.'; end if;
  insert into public.lms_chat_messages(game_id,sender_id,message) values(p_game_id,v_uid,btrim(p_message)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.lms_send_private_message(p_game_id uuid,p_recipient_id uuid,p_message text)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid;
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) then raise exception 'You are not a member of this game.'; end if;
  if p_recipient_id=v_uid or not public.lms_is_member(p_game_id,p_recipient_id) then raise exception 'Choose another participant in this game.'; end if;
  if char_length(btrim(coalesce(p_message,'')))<1 or char_length(p_message)>1000 then raise exception 'Messages must be between 1 and 1,000 characters.'; end if;
  if (select count(*) from public.lms_private_messages where game_id=p_game_id and sender_id=v_uid and created_at>now()-interval '10 seconds')>=5 then raise exception 'Please slow down before sending another message.'; end if;
  insert into public.lms_private_messages(game_id,sender_id,recipient_id,message) values(p_game_id,v_uid,p_recipient_id,btrim(p_message)) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.lms_send_game_message(uuid,text),public.lms_send_private_message(uuid,uuid,text) from public,anon;
grant execute on function public.lms_send_game_message(uuid,text),public.lms_send_private_message(uuid,uuid,text) to authenticated;


-- Call this once per minute from Supabase Cron so timed starts/rounds resolve
-- even when no player has the app open. Execute only as service_role.
create or replace function public.lms_tick_all_games()
returns integer language plpgsql security definer set search_path=public as $$
declare v_game record; v_done integer:=0;
begin
  for v_game in select id,status from public.lms_games where status in ('lobby','active','championship') loop
    if v_game.status='lobby' then perform public.lms_start_game_internal(v_game.id);
    elsif v_game.status='active' then perform public.lms_resolve_round_internal(v_game.id);
    elsif v_game.status='championship' and exists(select 1 from public.lms_championship where game_id=v_game.id and now()>=deadline) then perform public.lms_resolve_championship_internal(v_game.id);
    end if;
    v_done:=v_done+1;
  end loop;
  return v_done;
end $$;
revoke all on function public.lms_tick_all_games() from public,anon,authenticated;
grant execute on function public.lms_tick_all_games() to service_role;

-- Participant safety controls for private game chat.
create table if not exists public.lms_chat_blocks (
  game_id uuid not null references public.lms_games(id) on delete cascade,
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(game_id,blocker_id,blocked_id),
  check(blocker_id<>blocked_id)
);
create table if not exists public.lms_chat_reports (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.lms_games(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check(char_length(btrim(reason)) between 10 and 1000),
  created_at timestamptz not null default now(),
  check(reporter_id<>reported_user_id)
);
alter table public.lms_chat_blocks enable row level security;
alter table public.lms_chat_reports enable row level security;
revoke all on public.lms_chat_blocks,public.lms_chat_reports from anon,authenticated;

create or replace function public.lms_chat_block_status(p_game_id uuid,p_other_user_id uuid)
returns text language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid();
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) or not public.lms_is_member(p_game_id,p_other_user_id) then raise exception 'Choose a participant in this game.'; end if;
  if exists(select 1 from public.lms_chat_blocks where game_id=p_game_id and blocker_id=v_uid and blocked_id=p_other_user_id) then return 'blocked_by_me'; end if;
  if exists(select 1 from public.lms_chat_blocks where game_id=p_game_id and blocker_id=p_other_user_id and blocked_id=v_uid) then return 'blocked_by_them'; end if;
  return 'none';
end $$;

create or replace function public.lms_block_chat_user(p_game_id uuid,p_other_user_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid();
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) or not public.lms_is_member(p_game_id,p_other_user_id) or v_uid=p_other_user_id then raise exception 'Choose another participant in this game.'; end if;
  insert into public.lms_chat_blocks(game_id,blocker_id,blocked_id) values(p_game_id,v_uid,p_other_user_id) on conflict do nothing;
  return true;
end $$;

create or replace function public.lms_unblock_chat_user(p_game_id uuid,p_other_user_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid();
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  delete from public.lms_chat_blocks where game_id=p_game_id and blocker_id=v_uid and blocked_id=p_other_user_id;
  return true;
end $$;

create or replace function public.lms_report_chat_user(p_game_id uuid,p_reported_user_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid;
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) or not public.lms_is_member(p_game_id,p_reported_user_id) or v_uid=p_reported_user_id then raise exception 'Choose another participant in this game.'; end if;
  if char_length(btrim(coalesce(p_reason,'')))<10 or char_length(p_reason)>1000 then raise exception 'Please provide a report reason of at least 10 characters.'; end if;
  if exists(select 1 from public.lms_chat_reports where game_id=p_game_id and reporter_id=v_uid and reported_user_id=p_reported_user_id and created_at>now()-interval '10 minutes') then raise exception 'You recently reported this participant. Please wait before submitting another report.'; end if;
  insert into public.lms_chat_reports(game_id,reporter_id,reported_user_id,reason) values(p_game_id,v_uid,p_reported_user_id,btrim(p_reason)) returning id into v_id;
  return v_id;
end $$;

create or replace function public.lms_send_private_message(p_game_id uuid,p_recipient_id uuid,p_message text)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid;
begin
  if v_uid is null or not public.lms_is_member(p_game_id,v_uid) then raise exception 'You are not a member of this game.'; end if;
  if p_recipient_id=v_uid or not public.lms_is_member(p_game_id,p_recipient_id) then raise exception 'Choose another participant in this game.'; end if;
  if exists(select 1 from public.lms_chat_blocks where game_id=p_game_id and ((blocker_id=v_uid and blocked_id=p_recipient_id) or (blocker_id=p_recipient_id and blocked_id=v_uid))) then raise exception 'Private chat is unavailable because one participant has blocked the other.'; end if;
  if char_length(btrim(coalesce(p_message,'')))<1 or char_length(p_message)>1000 then raise exception 'Messages must be between 1 and 1,000 characters.'; end if;
  if (select count(*) from public.lms_private_messages where game_id=p_game_id and sender_id=v_uid and created_at>now()-interval '10 seconds')>=5 then raise exception 'Please slow down before sending another message.'; end if;
  insert into public.lms_private_messages(game_id,sender_id,recipient_id,message) values(p_game_id,v_uid,p_recipient_id,btrim(p_message)) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.lms_chat_block_status(uuid,uuid),public.lms_block_chat_user(uuid,uuid),public.lms_unblock_chat_user(uuid,uuid),public.lms_report_chat_user(uuid,uuid,text) from public,anon;
grant execute on function public.lms_chat_block_status(uuid,uuid),public.lms_block_chat_user(uuid,uuid),public.lms_unblock_chat_user(uuid,uuid),public.lms_report_chat_user(uuid,uuid,text) to authenticated;
-- Secure lobby deletion for LAST MAN STANDING.
-- A lobby can only be deleted by its creator, and only before the game starts.
create or replace function public.lms_delete_lobby(p_game_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'You must be signed in to delete a lobby.';
  end if;

  delete from public.lms_games
  where id = p_game_id
    and host_id = v_uid
    and status = 'lobby';

  if not found then
    raise exception 'Only the lobby creator can delete a lobby, and only before the game starts.';
  end if;

  return true;
end;
$$;

revoke all on function public.lms_delete_lobby(uuid) from public, anon;
grant execute on function public.lms_delete_lobby(uuid) to authenticated;


-- Updated configurable lobby creator and immediate host-start RPCs.
create or replace function public.lms_create_game(p_title text default 'LAST MAN STANDING', p_wait_minutes integer default 10)
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid; v_code text; v_nick text; v_avatar text;
begin
  if v_uid is null then raise exception 'Sign in to create a game.'; end if;
  if p_wait_minutes is null or p_wait_minutes<0 or p_wait_minutes>30 then raise exception 'Lobby waiting time must be between 0 and 30 minutes.'; end if;
  select nickname,avatar_url into v_nick,v_avatar from public.profiles where id=v_uid;
  if coalesce(v_nick,'')='' then raise exception 'Complete your profile nickname before joining a game.'; end if;
  loop v_code:=upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)); exit when not exists(select 1 from public.lms_games where join_code=v_code); end loop;
  insert into public.lms_games(host_id,title,join_code,lobby_wait_minutes)
  values(v_uid,left(coalesce(nullif(btrim(p_title),''),'LAST MAN STANDING'),60),v_code,p_wait_minutes) returning id into v_id;
  insert into public.lms_players(game_id,user_id,nickname,avatar_url) values(v_id,v_uid,v_nick,v_avatar);
  update public.lms_games set player_count=1 where id=v_id;
  return v_id;
end $$;

create or replace function public.lms_host_start_game(p_game_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_host uuid; v_count integer;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select host_id,player_count into v_host,v_count from public.lms_games where id=p_game_id and status='lobby' for update;
  if not found or v_host<>v_uid then raise exception 'Only the lobby creator can start this game.'; end if;
  if v_count<12 then raise exception 'At least 12 players are required to start.'; end if;
  update public.lms_games set lobby_wait_minutes=0,lobby_started_at=coalesce(lobby_started_at,now()) where id=p_game_id;
  perform public.lms_start_game_internal(p_game_id);
  return true;
end $$;

revoke all on function public.lms_create_game(text,integer),public.lms_host_start_game(uuid) from public,anon;
grant execute on function public.lms_create_game(text,integer),public.lms_host_start_game(uuid) to authenticated;

-- Fixed one-minute Pastor phase.
create or replace function public.lms_get_state(p_game_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype; v_round public.lms_rounds%rowtype; v_role text; v_bonus integer:=0; v_prompt text; v_champ public.lms_championship%rowtype; v_results jsonb;
begin
  if v_uid is null or not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then raise exception 'You are not a member of this game.'; end if;
  -- Read-only snapshot. lms_sync_game performs timed transitions separately,
  -- avoiding conflicting game-row/round-row lock order between participants.
  select * into v_game from public.lms_games where id=p_game_id;
  select role into v_role from public.lms_players where game_id=p_game_id and user_id=v_uid;
  select * into v_round from public.lms_rounds where game_id=p_game_id order by round_number desc limit 1;
  if v_round.id is not null and now()>=v_round.grant_deadline then select coalesce(sum(vote_units),0) into v_bonus from public.lms_pastor_grants where round_id=v_round.id and recipient_id=v_uid; end if;
  select jsonb_agg(jsonb_build_object('round_number',x.round_number,
      'eliminated_count',jsonb_array_length(coalesce(x.result->'eliminated','[]'::jsonb)),
      'protected_count',jsonb_array_length(coalesce(x.result->'protected','[]'::jsonb)),
      'revealed_at',x.revealed_at) order by x.round_number desc)
    into v_results from (select r.round_number,rr.result,rr.revealed_at from public.lms_rounds r
      join public.lms_round_results rr on rr.round_id=r.id where r.game_id=p_game_id order by r.round_number desc limit 15) x;
  if v_game.status='championship' then
    select * into v_champ from public.lms_championship where game_id=p_game_id;
    select question into v_prompt from public.lms_championship_questions where id=v_champ.question_id;
  end if;
  return jsonb_build_object('game',to_jsonb(v_game),'round',case when v_round.id is null then null else to_jsonb(v_round) end,
    'my_role',v_role,'my_bonus_votes',v_bonus,'my_ballot',case when v_round.id is null then null else (select allocations from public.lms_ballots where round_id=v_round.id and voter_id=v_uid) end,
    'pastor_grants_confirmed',case when v_round.id is null then false else exists(select 1 from public.lms_pastor_confirmations where round_id=v_round.id and pastor_id=v_uid) end,
    'pastor_stage_complete',case when v_round.id is null then false else now()>=v_round.grant_deadline end,
    'my_police_target',case when v_round.id is null then null else (select target_voter_id from public.lms_police_actions where round_id=v_round.id and policeman_id=v_uid) end,
    'my_protection',case when v_round.id is null then null else (select protected_user_id from public.lms_doctor_protections where round_id=v_round.id and doctor_id=v_uid) end,
    'championship',case when v_champ.game_id is null then null else jsonb_build_object('phase',v_champ.phase,'question',v_prompt,'deadline',v_champ.deadline,'question_number',v_champ.question_number,'answered',exists(select 1 from public.lms_championship_answers where game_id=p_game_id and question_id=v_champ.question_id and user_id=v_uid)) end,
    'results',coalesce(v_results,'[]'::jsonb));
end $$;
create or replace function public.lms_submit_ballot(p_game_id uuid,p_allocations jsonb)
returns integer language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_round public.lms_rounds%rowtype; v_role text; v_base integer; v_bonus integer; v_total integer; v_rec record;
begin
  if v_uid is null then raise exception 'Sign in first.'; end if;
  select * into v_round from public.lms_rounds where game_id=p_game_id and status='active' order by round_number desc limit 1 for update;
  if not found or now()>=v_round.locks_at then raise exception 'Voting has closed for this round.'; end if;
  select role into v_role from public.lms_players where game_id=p_game_id and user_id=v_uid and not is_eliminated;
  if v_role is null then raise exception 'You are not an active player.'; end if;
  v_base:=case v_role when 'President' then 5 when 'Governor' then 2 when 'Citizen' then 1 else 0 end;
  select coalesce(sum(vote_units),0) into v_bonus from public.lms_pastor_grants where round_id=v_round.id and recipient_id=v_uid;
  if now()<v_round.grant_deadline then raise exception 'Pastor grant stage is still open. Voting opens after the first minute.'; end if;
  v_total:=v_base+v_bonus;
  if v_total<1 then raise exception 'Your character has no ballot votes this round. Bonus votes may be granted by a Pastor.'; end if;
  if jsonb_typeof(p_allocations)<>'object' then raise exception 'Ballot must be a player-to-vote allocation.'; end if;
  if (select coalesce(sum(value::integer),0) from jsonb_each_text(p_allocations))>v_total then raise exception 'You have more votes allocated than your allowance.'; end if;
  for v_rec in select key,value from jsonb_each_text(p_allocations) loop
    if v_rec.value !~ '^[0-9]+$' or v_rec.value::integer<1 then raise exception 'Each ballot allocation must be a positive whole number.'; end if;
    if v_rec.key::uuid=v_uid then raise exception 'You cannot vote for yourself.'; end if;
    if not exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_rec.key::uuid and not is_eliminated) then raise exception 'A selected target is not an active player.'; end if;
  end loop;
  insert into public.lms_ballots(round_id,voter_id,allocations,updated_at) values(v_round.id,v_uid,p_allocations,now())
  on conflict(round_id,voter_id) do update set allocations=excluded.allocations,updated_at=now();
  return v_total;
end $$;
