-- LAST MAN STANDING: live progression and state-read fix
-- Apply this patch to an existing installation in Supabase SQL Editor.
-- The app calls lms_sync_game during refresh/polling. This synchronizer
-- re-reads transitions, while lms_get_state remains a read-only snapshot.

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
  if v_round.id is not null and (now()>=v_round.grant_deadline or (select count(*) from public.lms_pastor_confirmations where round_id=v_round.id) = (select count(*) from public.lms_players where game_id=p_game_id and role='Pastor' and not is_eliminated)) then select coalesce(sum(vote_units),0) into v_bonus from public.lms_pastor_grants where round_id=v_round.id and recipient_id=v_uid; end if;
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
    'pastor_stage_complete',case when v_round.id is null then false else (now()>=v_round.grant_deadline or (select count(*) from public.lms_pastor_confirmations where round_id=v_round.id) = (select count(*) from public.lms_players where game_id=p_game_id and role='Pastor' and not is_eliminated)) end,
    'my_police_target',case when v_round.id is null then null else (select target_voter_id from public.lms_police_actions where round_id=v_round.id and policeman_id=v_uid) end,
    'my_protection',case when v_round.id is null then null else (select protected_user_id from public.lms_doctor_protections where round_id=v_round.id and doctor_id=v_uid) end,
    'championship',case when v_champ.game_id is null then null else jsonb_build_object('phase',v_champ.phase,'question',v_prompt,'deadline',v_champ.deadline,'question_number',v_champ.question_number,'answered',exists(select 1 from public.lms_championship_answers where game_id=p_game_id and question_id=v_champ.question_id and user_id=v_uid)) end,
    'results',coalesce(v_results,'[]'::jsonb));
end $$;

revoke all on function public.lms_sync_game(uuid),public.lms_get_state(uuid) from public,anon;
grant execute on function public.lms_sync_game(uuid),public.lms_get_state(uuid) to authenticated;
