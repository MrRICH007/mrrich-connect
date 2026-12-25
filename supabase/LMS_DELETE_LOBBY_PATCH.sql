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
