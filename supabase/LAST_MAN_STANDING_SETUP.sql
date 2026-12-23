-- LAST MAN STANDING for MR RICH CONNECT
-- Run once in Supabase SQL Editor. Game membership, role assignment and lobby timing
-- are enforced by database functions, not by the client clock.

create extension if not exists pgcrypto;

create table if not exists public.lms_games (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'LAST MAN STANDING' check (char_length(title) between 1 and 60),
  join_code text not null unique,
  status text not null default 'lobby' check (status in ('lobby','active','completed','cancelled')),
  max_players integer not null default 10000 check (max_players between 12 and 10000),
  player_count integer not null default 0 check (player_count between 0 and 10000),
  lobby_started_at timestamptz,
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
create table if not exists public.lms_police_actions (
  id uuid primary key default gen_random_uuid(),
  round_id uuid not null references public.lms_rounds(id) on delete cascade,
  policeman_id uuid not null references auth.users(id) on delete cascade,
  target_voter_id uuid not null references auth.users(id) on delete cascade,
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

create or replace function public.lms_refresh_player_count()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  update public.lms_games g set player_count=(select count(*) from public.lms_players p where p.game_id=coalesce(new.game_id,old.game_id)) where g.id=coalesce(new.game_id,old.game_id);
  return coalesce(new,old);
end $$;
drop trigger if exists lms_player_count_trigger on public.lms_players;
create trigger lms_player_count_trigger after insert or delete on public.lms_players for each row execute function public.lms_refresh_player_count();

create or replace function public.lms_create_game(p_title text default 'LAST MAN STANDING')
returns uuid language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_id uuid; v_code text; v_nick text; v_avatar text;
begin
  if v_uid is null then raise exception 'Sign in to create a game.'; end if;
  select nickname,avatar_url into v_nick,v_avatar from public.profiles where id=v_uid;
  if coalesce(v_nick,'')='' then raise exception 'Complete your profile nickname before joining a game.'; end if;
  loop v_code:=upper(substr(encode(gen_random_bytes(5),'hex'),1,8)); exit when not exists(select 1 from public.lms_games where join_code=v_code); end loop;
  insert into public.lms_games(host_id,title,join_code) values(v_uid,left(coalesce(nullif(btrim(p_title),''),'LAST MAN STANDING'),60),v_code) returning id into v_id;
  insert into public.lms_players(game_id,user_id,nickname,avatar_url) values(v_id,v_uid,v_nick,v_avatar);
  return v_id;
end $$;

create or replace function public.lms_join_game(p_game_id uuid)
returns boolean language plpgsql security definer set search_path=public as $$
declare v_uid uuid:=auth.uid(); v_game public.lms_games%rowtype; v_nick text; v_avatar text; v_count integer;
begin
  if v_uid is null then raise exception 'Sign in to join a game.'; end if;
  select * into v_game from public.lms_games where id=p_game_id for update;
  if not found or v_game.status<>'lobby' then raise exception 'This lobby is no longer open.'; end if;
  if exists(select 1 from public.lms_players where game_id=p_game_id and user_id=v_uid) then return true; end if;
  if v_game.player_count>=v_game.max_players then raise exception 'This lobby is full.'; end if;
  select nickname,avatar_url into v_nick,v_avatar from public.profiles where id=v_uid;
  if coalesce(v_nick,'')='' then raise exception 'Complete your profile nickname before joining a game.'; end if;
  insert into public.lms_players(game_id,user_id,nickname,avatar_url) values(p_game_id,v_uid,v_nick,v_avatar);
  select count(*) into v_count from public.lms_players where game_id=p_game_id;
  update public.lms_games set player_count=v_count, lobby_started_at=case when v_count>=12 and lobby_started_at is null then now() else lobby_started_at end where id=p_game_id;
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
revoke insert,update,delete on public.lms_games,public.lms_players,public.lms_early_start_votes,public.lms_rounds,public.lms_ballots,public.lms_pastor_grants,public.lms_police_actions,public.lms_doctor_protections,public.lms_round_results from anon,authenticated;
grant execute on function public.lms_create_game(text) to authenticated;
grant execute on function public.lms_join_game(uuid) to authenticated;
grant execute on function public.lms_vote_early_start(uuid,boolean) to authenticated;
grant execute on function public.lms_sync_game(uuid) to authenticated;
revoke all on function public.lms_start_game_internal(uuid) from public,anon,authenticated;
