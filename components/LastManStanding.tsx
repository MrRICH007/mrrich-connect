'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Crown, RefreshCw, Users, Trophy, Clock3, Plus, LogIn, Shield, MessageCircle } from 'lucide-react';

type Game = { id: string; join_code: string; status: string; player_count: number; max_players: number; lobby_started_at: string | null; starts_at: string | null; created_at: string };
type Player = { user_id: string; nickname: string; avatar_url: string | null; role: string | null; is_eliminated: boolean };

export default function LastManStanding({ supabase, userId, onClose }: { supabase: any; userId: string; onClose: () => void }) {
  const [games, setGames] = useState<Game[]>([]);
  const [active, setActive] = useState<Game | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('LAST MAN STANDING');
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadGames = useCallback(async () => {
    setLoading(true); setError('');
    const { data, error: e } = await supabase.from('lms_games').select('id,join_code,status,player_count,max_players,lobby_started_at,starts_at,created_at').in('status', ['lobby','active']).order('created_at', { ascending: false }).limit(30);
    if (e) setError(e.message); else setGames(data || []);
    setLoading(false);
  }, [supabase]);

  const loadPlayers = useCallback(async (gameId: string) => {
    const { data, error: e } = await supabase.from('lms_players').select('user_id,nickname,avatar_url,role,is_eliminated').eq('game_id', gameId).order('joined_at', { ascending: true }).limit(10000);
    if (e) setError(e.message); else setPlayers(data || []);
  }, [supabase]);

  useEffect(() => { void loadGames(); }, [loadGames]);
  useEffect(() => {
    if (!active?.id) return;
    void loadPlayers(active.id);
    void supabase.rpc('lms_sync_game', { p_game_id: active.id }).then(({data}: any) => { if (data) setActive((old: Game | null) => old ? ({...old, ...data}) : old); });
    const channel = supabase.channel(`lms-${active.id}`).on('postgres_changes', { event: '*', schema: 'public', table: 'lms_players', filter: `game_id=eq.${active.id}` }, () => void loadPlayers(active.id)).on('postgres_changes', { event: '*', schema: 'public', table: 'lms_games', filter: `id=eq.${active.id}` }, () => void loadGames()).subscribe();
    const timer = window.setInterval(() => { void loadGames(); void loadPlayers(active.id); void supabase.rpc('lms_sync_game', { p_game_id: active.id }).then(({data}: any) => { if (data) setActive((old: Game | null) => old ? ({...old, ...data}) : old); }); }, 15000);
    return () => { window.clearInterval(timer); void supabase.removeChannel(channel); };
  }, [active?.id, loadGames, loadPlayers, supabase]);

  const run = async (name: string, args: Record<string, unknown>) => {
    setBusy(true); setError(''); setNotice('');
    try {
      const { data, error: e } = await supabase.rpc(name, args);
      if (e) throw e;
      return data;
    } catch (e: any) { setError(e?.message || 'The game action could not be completed.'); return null; }
    finally { setBusy(false); }
  };

  const createGame = async () => {
    const result = await run('lms_create_game', { p_title: title.trim() || 'LAST MAN STANDING' });
    const id = typeof result === 'string' ? result : result?.game_id || result?.id;
    if (id) { await loadGames(); const { data } = await supabase.from('lms_games').select('*').eq('id', id).single(); if (data) { setActive(data); await loadPlayers(id); } }
  };
  const joinGame = async (game: Game) => {
    const result = await run('lms_join_game', { p_game_id: game.id });
    if (result) { setActive(game); await loadGames(); await loadPlayers(game.id); }
  };
  const voteEarlyStart = async (yes: boolean) => {
    const result = await run('lms_vote_early_start', { p_game_id: active?.id, p_yes: yes });
    if (result !== null && active?.id) { const { data } = await supabase.rpc('lms_sync_game', { p_game_id: active.id }); if (data) setActive((old: Game | null) => old ? ({...old, ...data}) : old); }
  };
  const joinByCode = async () => {
    const { data, error: e } = await supabase.from('lms_games').select('id,join_code,status,player_count,max_players,lobby_started_at,starts_at,created_at').eq('join_code', joinCode.trim().toUpperCase()).eq('status','lobby').maybeSingle();
    if (e || !data) { setError(e?.message || 'No open lobby matches that code.'); return; }
    await joinGame(data);
  };

  const fmt = (value: string | null) => value ? new Date(value).toLocaleString() : 'Waiting for 12 players';
  const remaining = active?.lobby_started_at ? Math.max(0, 30 * 60 - Math.floor((Date.now() - new Date(active.lobby_started_at).getTime()) / 1000)) : null;
  const clock = remaining === null ? 'Not started' : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2,'0')}`;

  return <div className="lms-overlay"><section className="lms-panel" role="dialog" aria-modal="true" aria-label="Last Man Standing">
    <header className="lms-head"><button onClick={onClose} aria-label="Back"><ArrowLeft size={20}/></button><div><span>MR RICH CONNECT GAME</span><h2>LAST MAN STANDING</h2></div><Trophy size={25}/></header>
    {!active ? <>
      <div className="lms-intro"><Crown size={28}/><h3>Only one can win.</h3><p>Join a lobby, meet the players, and compete through strategic voting rounds. Character identities are public; round actions stay hidden until results are revealed.</p><div className="lms-limits"><span><Users size={16}/> 12–10,000 players</span><span><Clock3 size={16}/> 30-minute lobby</span></div></div>
      <div className="lms-create"><label>Game name<input value={title} maxLength={60} onChange={e=>setTitle(e.target.value)}/></label><button disabled={busy} onClick={()=>void createGame()}><Plus size={17}/> Create a lobby</button></div>
      <div className="lms-join-code"><input value={joinCode} maxLength={8} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="Enter lobby code"/><button disabled={busy || !joinCode.trim()} onClick={()=>void joinByCode()}><LogIn size={16}/> Join</button></div>
      <div className="lms-list-head"><strong>Open games</strong><button onClick={()=>void loadGames()} aria-label="Refresh"><RefreshCw size={16}/></button></div>
      {loading ? <p className="lms-muted">Loading games…</p> : games.length ? <div className="lms-games">{games.map(g=><article key={g.id}><div><b>{g.status === 'active' ? 'Game in progress' : 'Open lobby'}</b><small>Code: {g.join_code} · {g.player_count.toLocaleString()} / {g.max_players.toLocaleString()} players</small><small>{g.lobby_started_at ? `Lobby countdown started ${fmt(g.lobby_started_at)}` : 'Waiting for the minimum of 12 players'}</small></div><button disabled={busy || g.status !== 'lobby' || g.player_count >= g.max_players} onClick={()=>void joinGame(g)}>Join</button></article>)}</div> : <p className="lms-muted">No open games yet. Create the first lobby.</p>}
    </> : <>
      <div className="lms-game-summary"><div><span className="lms-status">{active.status.toUpperCase()}</span><h3>{active.join_code}</h3><p>Share this code with people you want in the lobby.</p></div><button onClick={()=>{setActive(null);void loadGames();}}>All games</button></div>
      <div className="lms-countdown"><div><small>LOBBY COUNTDOWN</small><strong>{active.lobby_started_at ? clock : 'Waiting for 12 players'}</strong></div><span>{active.player_count.toLocaleString()} / {active.max_players.toLocaleString()} joined</span></div>
      <div className="lms-lobby-actions"><button disabled={busy || active.status !== 'lobby'} onClick={()=>void voteEarlyStart(true)}>Vote YES to start early</button><button disabled={busy || active.status !== 'lobby'} className="lms-no" onClick={()=>void voteEarlyStart(false)}>Vote NO</button></div>
      <div className="lms-role-note"><Shield size={17}/><p>Roles are assigned randomly when the game starts: exactly one President, with remaining special-character slots distributed as evenly as possible among Governors, Pastors, Policemen and Doctors. All other players are Citizens.</p></div>
      <div className="lms-list-head"><strong>Players ({players.length})</strong><button onClick={()=>void loadPlayers(active.id)} aria-label="Refresh players"><RefreshCw size={16}/></button></div>
      <div className="lms-players">{players.map((p,i)=><div key={p.user_id}><span className="lms-avatar">{p.avatar_url ? <img src={p.avatar_url} alt=""/> : p.nickname.slice(0,1).toUpperCase()}</span><span>@{p.nickname}</span>{p.role && <small>{p.role}</small>}{p.is_eliminated&&<small>Eliminated</small>}</div>)}</div>
      <p className="lms-muted">The lobby opens its 30-minute countdown when player 12 joins. Everyone can keep joining until the game starts or reaches 10,000 players. Early start requires every joined player to vote YES.</p>
    </>}
    {error && <p className="lms-error">{error}</p>}{notice && <p className="lms-notice">{notice}</p>}
  </section></div>;
}
