-- LAST MAN STANDING timing, lobby controls, 11-round schedule and host start.
alter table public.lms_games add column if not exists lobby_wait_minutes integer not null default 10;
alter table public.lms_games drop constraint if exists lms_games_lobby_wait_minutes_check;
alter table public.lms_games add constraint lms_games_lobby_wait_minutes_check check(lobby_wait_minutes between 0 and 30);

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

-- Keep Pastor allocation phase fixed at 60 seconds, even if all Pastors confirm early.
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

revoke all on function public.lms_get_state(uuid),public.lms_submit_ballot(uuid,jsonb) from public,anon;
grant execute on function public.lms_get_state(uuid),public.lms_submit_ballot(uuid,jsonb) to authenticated;
