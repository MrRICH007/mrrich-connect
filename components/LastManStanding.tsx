'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Clock3, Crown, Lock, LogIn, MessageCircle, Plus, RefreshCw, Send, Shield, Trophy, Users, Search, Vote, ScrollText, Trash2, MessageSquare, ChevronRight } from 'lucide-react';

type Game = { id: string; host_id?: string; join_code: string; title?: string; status: string; player_count: number; max_players: number; lobby_started_at: string | null; lobby_wait_minutes?: number; starts_at: string | null; created_at: string; champion_id?: string | null; current_round?: number };
type Player = { user_id: string; nickname: string; avatar_url: string | null; role: string | null; is_eliminated: boolean };
type GameState = { game: Game; round: any; my_role: string; my_bonus_votes: number; my_ballot: Record<string, number> | null; pastor_grants_confirmed: boolean; pastor_stage_complete: boolean; my_police_target: string | null; my_protection: string | null; championship: any; results: any[] };
type ChatMessage = { id: string; sender_id: string; recipient_id?: string; message: string; created_at: string };

const ROLE_BASE: Record<string, number> = { President: 5, Governor: 2, Citizen: 1 };

export default function LastManStanding({ supabase, userId, onClose }: { supabase: any; userId: string; onClose: () => void }) {
  const [games, setGames] = useState<Game[]>([]);
  const [active, setActive] = useState<Game | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [chatHasMore, setChatHasMore] = useState(true);
  const [privateHasMore, setPrivateHasMore] = useState(true);
  const [privateBlockStatus, setPrivateBlockStatus] = useState('none');
  const [fullResults, setFullResults] = useState<Record<number, any>>({});
  const [loadingResultRound, setLoadingResultRound] = useState<number | null>(null);
  const [privateChat, setPrivateChat] = useState<ChatMessage[]>([]);
  const [chatMode, setChatMode] = useState<'global'|'private'>('global');
  const [privateRecipient, setPrivateRecipient] = useState('');
  const [privateSearch, setPrivateSearch] = useState('');
  const [chatText, setChatText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState('LAST MAN STANDING');
  const [lobbyWaitMinutes, setLobbyWaitMinutes] = useState(10);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [swipeStart, setSwipeStart] = useState<{id:string;x:number;y:number}|null>(null);
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [ballot, setBallot] = useState<Record<string, number>>({});
  const [grantDraft, setGrantDraft] = useState<Record<string, number>>({});
  const [targetSearch, setTargetSearch] = useState('');
  const [policeTarget, setPoliceTarget] = useState('');
  const [doctorTarget, setDoctorTarget] = useState('');
  const [champAnswer, setChampAnswer] = useState('');
  const [clockNow, setClockNow] = useState(Date.now());
  const [showRules, setShowRules] = useState(false);
  const [activeView, setActiveView] = useState<'arena'|'results'|'chat'>('arena');
  const [chatOpen, setChatOpen] = useState(false);
  const [playerSearch, setPlayerSearch] = useState('');

  const loadGames = useCallback(async () => {
    const { data, error: e } = await supabase.from('lms_games').select('id,host_id,join_code,title,status,player_count,max_players,lobby_started_at,lobby_wait_minutes,starts_at,created_at,champion_id,current_round').in('status', ['lobby','active','championship','completed']).order('created_at', { ascending: false }).limit(30);
    if (e) setError(e.message); else setGames(data || []);
    setLoading(false);
  }, [supabase]);

  const loadPlayers = useCallback(async (gameId: string) => {
    const all: Player[] = [];
    for (let start = 0; start < 10000; start += 1000) {
      const { data, error: e } = await supabase.from('lms_players').select('user_id,nickname,avatar_url,role,is_eliminated').eq('game_id', gameId).order('joined_at', { ascending: true }).range(start, start + 999);
      if (e) { setError(e.message); break; }
      all.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    setPlayers(all);
  }, [supabase]);

  const loadChat = useCallback(async (gameId: string) => {
    const { data, error: e } = await supabase.from('lms_chat_messages').select('id,sender_id,message,created_at').eq('game_id', gameId).order('created_at', { ascending: false }).limit(50);
    if (e) setError(e.message); else {
      setChatHasMore(current => current && (data || []).length === 50);
      setChat(old => { const merged = new Map([...old, ...(data || []).reverse()].map(m => [m.id,m])); return [...merged.values()].sort((a,b)=>a.created_at.localeCompare(b.created_at)); });
    }
  }, [supabase]);

  const loadPrivateChat = useCallback(async (gameId: string, otherUserId: string) => {
    if (!otherUserId) { setPrivateChat([]); return; }
    const { data, error: e } = await supabase.from('lms_private_messages').select('id,sender_id,recipient_id,message,created_at').eq('game_id', gameId)
      .or(`and(sender_id.eq.${userId},recipient_id.eq.${otherUserId}),and(sender_id.eq.${otherUserId},recipient_id.eq.${userId})`)
      .order('created_at', { ascending: false }).limit(50);
    if (e) setError(e.message); else {
      setPrivateHasMore(current => current && (data || []).length === 50);
      setPrivateChat(old => { const merged = new Map([...old, ...(data || []).reverse()].map(m => [m.id,m])); return [...merged.values()].sort((a,b)=>a.created_at.localeCompare(b.created_at)); });
    }
  }, [supabase, userId]);


  const loadState = useCallback(async (gameId: string) => {
    // Synchronize server-side timers and resolve any expired lobby/round before reading state.
    const { error: syncError } = await supabase.rpc('lms_sync_game', { p_game_id: gameId });
    if (syncError) { setError(syncError.message); return; }
    const { data, error: e } = await supabase.rpc('lms_get_state', { p_game_id: gameId });
    if (e) { setError(e.message); return; }
    if (data) {
      setGameState(data as GameState);
      setActive(data.game as Game);
    }
  }, [supabase]);

  useEffect(() => { void loadGames(); }, [loadGames]);
  useEffect(() => { setActiveView('arena'); setChatOpen(false); setPlayerSearch(''); setFullResults({}); setChat([]); setChatHasMore(true); setPrivateRecipient(''); setPrivateChat([]); setPrivateHasMore(true); setPrivateBlockStatus('none'); }, [active?.id]);
  useEffect(() => {
    const timer = window.setInterval(() => setClockNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!active?.id) return;
    void loadPlayers(active.id);
    void loadChat(active.id);
    if (privateRecipient) void loadPrivateChat(active.id, privateRecipient);
    void loadState(active.id);
    const channel = supabase.channel(`lms-live-${active.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lms_games', filter: `id=eq.${active.id}` }, () => { void loadGames(); void loadState(active.id); })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lms_chat_messages', filter: `game_id=eq.${active.id}` }, () => void loadChat(active.id))
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lms_private_messages', filter: `game_id=eq.${active.id}` }, () => { if (privateRecipient) void loadPrivateChat(active.id, privateRecipient); })
      .subscribe();
    const timer = window.setInterval(() => { void loadChat(active.id); if (privateRecipient) void loadPrivateChat(active.id, privateRecipient); void loadState(active.id); void loadGames(); }, 5000);
    const rosterTimer = active.status === 'lobby' ? window.setInterval(() => void loadPlayers(active.id), 30000) : null;
    return () => { window.clearInterval(timer); if (rosterTimer) window.clearInterval(rosterTimer); void supabase.removeChannel(channel); };
  }, [active?.id, active?.status, loadPlayers, loadChat, loadPrivateChat, privateRecipient, loadState, loadGames, supabase]);

  useEffect(() => {
    setPrivateChat([]); setPrivateHasMore(true); setPrivateBlockStatus('none');
    if (!active?.id || !privateRecipient) return;
    void loadPrivateChat(active.id, privateRecipient);
    void supabase.rpc('lms_chat_block_status', { p_game_id: active.id, p_other_user_id: privateRecipient }).then(({data,error}: any) => {
      if (error) setError(error.message); else setPrivateBlockStatus(data || 'none');
    });
  }, [active?.id, privateRecipient, loadPrivateChat, supabase]);
  useEffect(() => { if (active?.id && gameState?.game) void loadPlayers(active.id); }, [active?.id, gameState?.game?.status, gameState?.round?.round_number, loadPlayers]);

  useEffect(() => {
    const state = gameState;
    if (!state?.round?.id) return;
    setBallot(state.my_ballot || {});
    setPoliceTarget(state.my_police_target || '');
    setDoctorTarget(state.my_protection || '');
    setGrantDraft({});
  }, [gameState?.round?.id]);

  const run = async (name: string, args: Record<string, unknown>, success?: string) => {
    setBusy(true); setError(''); setNotice('');
    try {
      const { data, error: e } = await supabase.rpc(name, args);
      if (e) throw e;
      if (success) setNotice(success);
      if (active?.id) { await loadState(active.id); }
      return data;
    } catch (e: any) { setError(e?.message || 'The game action could not be completed.'); return null; }
    finally { setBusy(false); }
  };

  const createGame = async () => {
    const result = await run('lms_create_game', { p_title: title.trim() || 'LAST MAN STANDING', p_wait_minutes: lobbyWaitMinutes });
    const id = typeof result === 'string' ? result : result?.game_id || result?.id;
    if (id) { await loadGames(); await loadPlayers(id); await loadState(id); }
  };
  const deleteLobby = async (game: Game) => {
    if (game.host_id !== userId || game.status !== 'lobby') return;
    if (!window.confirm(`Delete the lobby "${game.title || 'LAST MAN STANDING'}"? This permanently removes the lobby and its participants.`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const { data, error: e } = await supabase.rpc('lms_delete_lobby', { p_game_id: game.id });
      if (e) throw e;
      if (!data) throw new Error('The lobby could not be deleted.');
      setGames(old => old.filter(item => item.id !== game.id));
      setNotice('Your lobby has been deleted.');
    } catch (e: any) { setError(e?.message || 'Could not delete this lobby.'); }
    finally { setBusy(false); }
  };

  const openGame = async (game: Game) => {
    setActiveView('arena'); setChatOpen(false); setActive(game); await loadPlayers(game.id); await loadChat(game.id); await loadState(game.id);
  };
  const joinGame = async (game: Game) => {
    const result = await run('lms_join_game', { p_game_id: game.id });
    if (result) { setActiveView('arena'); setChatOpen(false); setActive(game); await loadGames(); await loadPlayers(game.id); await loadState(game.id); await loadChat(game.id); }
  };
  const voteEarlyStart = async (yes: boolean) => {
    if (!active) return;
    const result = await run('lms_vote_early_start', { p_game_id: active.id, p_yes: yes }, yes ? 'Your YES vote has been recorded.' : 'Your NO vote has been recorded.');
    if (result !== null) { await supabase.rpc('lms_sync_game', { p_game_id: active.id }); await loadState(active.id); }
  };
  const joinByCode = async () => {
    const { data, error: e } = await supabase.from('lms_games').select('id,join_code,title,status,player_count,max_players,lobby_started_at,lobby_wait_minutes,starts_at,created_at').eq('join_code', joinCode.trim().toUpperCase()).eq('status','lobby').maybeSingle();
    if (e || !data) { setError(e?.message || 'No open lobby matches that code.'); return; }
    await joinGame(data);
  };

  const alive = useMemo(() => players.filter(p => !p.is_eliminated), [players]);
  const me = players.find(p => p.user_id === userId);
  const role = gameState?.my_role || me?.role || '';
  const baseVotes = ROLE_BASE[role] || 0;
  const voteAllowance = baseVotes + (gameState?.my_bonus_votes || 0);
  const ballotTotal = Object.values(ballot).reduce((sum, n) => sum + (Number(n) || 0), 0);
  const candidates = alive.filter(p => p.user_id !== userId && (!targetSearch || p.nickname.toLowerCase().includes(targetSearch.toLowerCase()))).slice(0, 30);
  const deadline = gameState?.round?.locks_at ? new Date(gameState.round.locks_at).getTime() : null;
  const secondsLeft = deadline ? Math.max(0, Math.floor((deadline - clockNow) / 1000)) : null;
  const grantDeadline = gameState?.round?.grant_deadline ? new Date(gameState.round.grant_deadline).getTime() : null;
  const grantSecondsLeft = grantDeadline ? Math.max(0, Math.floor((grantDeadline - clockNow) / 1000)) : null;
  const clock = secondsLeft === null ? '--:--' : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2,'0')}`;
  const lobbyRemaining = active?.lobby_started_at ? Math.max(0, ((active as any).lobby_wait_minutes ?? 10) * 60 - Math.floor((clockNow - new Date(active.lobby_started_at).getTime()) / 1000)) : null;
  const lobbyClock = lobbyRemaining === null ? 'Waiting for 12 players' : `${Math.floor(lobbyRemaining / 60)}:${String(lobbyRemaining % 60).padStart(2,'0')}`;
  const urgency = secondsLeft === null ? 'normal' : secondsLeft <= 10 ? 'critical' : secondsLeft <= 30 ? 'urgent' : secondsLeft <= 60 ? 'warning' : 'normal';
  const roleTitle = (value?: string | null) => value ? ({President:'THE PRESIDENT',Governor:'THE GOVERNOR',Pastor:'THE PASTOR',Policeman:'THE POLICEMAN',Doctor:'THE DOCTOR',Citizen:'THE CITIZEN'} as Record<string,string>)[value] || value.toUpperCase() : 'CITIZEN';

  const loadOlderChat = async () => {
    if (!active || !chat.length) return;
    const { data, error: e } = await supabase.from('lms_chat_messages').select('id,sender_id,message,created_at').eq('game_id',active.id).lt('created_at',chat[0].created_at).order('created_at',{ascending:false}).limit(50);
    if (e) setError(e.message); else { setChatHasMore((data||[]).length===50); setChat(old=>{const merged=new Map([...(data||[]).reverse(),...old].map(m=>[m.id,m]));return [...merged.values()].sort((a,b)=>a.created_at.localeCompare(b.created_at));}); }
  };
  const loadOlderPrivateChat = async () => {
    if (!active || !privateRecipient || !privateChat.length) return;
    const { data, error: e } = await supabase.from('lms_private_messages').select('id,sender_id,recipient_id,message,created_at').eq('game_id',active.id)
      .or(`and(sender_id.eq.${userId},recipient_id.eq.${privateRecipient}),and(sender_id.eq.${privateRecipient},recipient_id.eq.${userId})`)
      .lt('created_at',privateChat[0].created_at).order('created_at',{ascending:false}).limit(50);
    if (e) setError(e.message); else { setPrivateHasMore((data||[]).length===50); setPrivateChat(old=>{const merged=new Map([...(data||[]).reverse(),...old].map(m=>[m.id,m]));return [...merged.values()].sort((a,b)=>a.created_at.localeCompare(b.created_at));}); }
  };
  const blockPrivateUser = async () => {
    if (!active || !privateRecipient || !window.confirm(`Block @${playerName(privateRecipient)} from private messaging you in this game?`)) return;
    const { data, error: e } = await supabase.rpc('lms_block_chat_user',{p_game_id:active.id,p_other_user_id:privateRecipient});
    if (e) setError(e.message); else { setPrivateBlockStatus('blocked_by_me'); setNotice('This participant is blocked from private messaging you.'); }
  };
  const unblockPrivateUser = async () => {
    if (!active || !privateRecipient) return;
    const { error: e } = await supabase.rpc('lms_unblock_chat_user',{p_game_id:active.id,p_other_user_id:privateRecipient});
    if (e) setError(e.message); else { setPrivateBlockStatus('none'); setNotice('Private chat has been unblocked.'); }
  };
  const reportPrivateUser = async () => {
    if (!active || !privateRecipient) return;
    const reason = window.prompt(`Why are you reporting @${playerName(privateRecipient)}? Please provide at least 10 characters.`);
    if (!reason) return;
    const { error: e } = await supabase.rpc('lms_report_chat_user',{p_game_id:active.id,p_reported_user_id:privateRecipient,p_reason:reason.trim()});
    if (e) setError(e.message); else setNotice('Your report has been submitted for review.');
  };

  const loadFullResult = async (roundNumber: number, loadMore = false) => {
    if (!active) return;
    const current = fullResults[roundNumber];
    if (current && !loadMore) return;
    const offset = loadMore ? (current?.ballots?.length || 0) : 0;
    setLoadingResultRound(roundNumber);
    const { data, error: e } = await supabase.rpc('lms_get_round_result', { p_game_id: active.id, p_round_number: roundNumber, p_offset: offset, p_limit: 100 });
    if (e) setError(e.message);
    else if (data) setFullResults(old => ({ ...old, [roundNumber]: loadMore && old[roundNumber] ? { ...data, ballots: [...(old[roundNumber].ballots || []), ...(data.ballots || [])] } : data }));
    setLoadingResultRound(null);
  };

  const sendBallot = async () => {
    if (!active) return;
    const allocations = Object.fromEntries(Object.entries(ballot).filter(([,n]) => Number(n) > 0).map(([id,n]) => [id, Number(n)]));
    await run('lms_submit_ballot', { p_game_id: active.id, p_allocations: allocations }, 'Your ballot has been saved. You can revise it until the round locks.');
  };
  const confirmGrants = async () => {
    if (!active) return;
    const allocations = Object.fromEntries(Object.entries(grantDraft).filter(([,n]) => Number(n) > 0).map(([id,n]) => [id, Number(n)]));
    const total = Object.values(allocations).reduce((s,n) => s + Number(n), 0);
    if (total > 5) { setError('A Pastor can allocate no more than 5 bonus votes.'); return; }
    if (!window.confirm(`Confirm ${total} bonus vote${total===1?'':'s'}? This distribution (including zero) is permanent for this round and cannot be changed.`)) return;
    await run('lms_submit_pastor_grants', { p_game_id: active.id, p_allocations: allocations }, 'Your Pastor grants are confirmed and cannot be changed. Recipients can now see their bonus votes.');
  };
  const sendChat = async () => {
    if (!active || !chatText.trim()) return;
    const { error: e } = await supabase.rpc('lms_send_game_message', { p_game_id: active.id, p_message: ((replyTo ? `↪ @${playerName(replyTo.sender_id)}: ${replyTo.message.slice(0,120)}\n` : '') + chatText.trim()).slice(0,1000) });
    if (e) setError(e.message); else { setChatText(''); setReplyTo(null); await loadChat(active.id); }
  };
  const sendPrivateChat = async () => {
    if (!active || !privateRecipient || !chatText.trim()) return;
    const { error: e } = await supabase.rpc('lms_send_private_message', { p_game_id: active.id, p_recipient_id: privateRecipient, p_message: ((replyTo ? `↪ @${playerName(replyTo.sender_id)}: ${replyTo.message.slice(0,120)}\n` : '') + chatText.trim()).slice(0,1000) });
    if (e) setError(e.message); else { setChatText(''); setReplyTo(null); await loadPrivateChat(active.id, privateRecipient); }
  };

  const fmt = (value: string | null) => value ? new Date(value).toLocaleString() : 'Waiting for 12 players';
  const playerName = (id: string) => players.find(p => p.user_id === id)?.nickname || 'Unknown player';
  const championship = gameState?.championship;

  return <div className={`lms-overlay ${active && active.status !== 'lobby' ? `lms-game-active lms-urgency-${urgency}` : ''}`}><section className="lms-panel" role="dialog" aria-modal="true" aria-label="Last Man Standing">
    <header className="lms-head"><button onClick={onClose} aria-label="Back"><ArrowLeft size={20}/></button><div><span>MR RICH CONNECT GAME</span><h2>LAST MAN STANDING</h2></div><Trophy size={25}/></header>
    {!active ? <>
      <div className="lms-intro"><Crown size={28}/><h3>Only one can win.</h3><button className="lms-rules-button lms-rules-home" onClick={()=>setShowRules(true)}>Read game rules</button><p>Join a lobby, meet the players, and compete through strategic voting rounds. Character identities are public; current-round actions stay hidden until results are revealed.</p><div className="lms-limits"><span><Users size={16}/> 12–10,000 players</span><span><Clock3 size={16}/> 0–30 minute lobby</span><span><Shield size={16}/> 3-minute rounds</span></div></div>
      <div className="lms-create"><label>Game name<input value={title} maxLength={60} onChange={e=>setTitle(e.target.value)}/></label><label>Waiting time after 12 players<select value={lobbyWaitMinutes} onChange={e=>setLobbyWaitMinutes(Number(e.target.value))}>{Array.from({length:31},(_,i)=><option key={i} value={i}>{i} {i===1?'minute':'minutes'}</option>)}</select></label><button disabled={busy} onClick={()=>void createGame()}><Plus size={17}/> Create a lobby</button></div>
      <div className="lms-join-code"><input value={joinCode} maxLength={8} onChange={e=>setJoinCode(e.target.value.toUpperCase())} placeholder="Enter lobby code"/><button disabled={busy || !joinCode.trim()} onClick={()=>void joinByCode()}><LogIn size={16}/> Join</button></div>
      <div className="lms-list-head"><strong>Open games</strong><button onClick={()=>void loadGames()} aria-label="Refresh"><RefreshCw size={16}/></button></div>
      {loading ? <p className="lms-muted">Loading games…</p> : games.length ? <div className="lms-games">{games.map(g=><article key={g.id}><div><b>{g.status === 'lobby' ? 'Open lobby' : g.status === 'championship' ? 'Championship in progress' : g.status === 'completed' ? 'Game finished' : 'Game in progress'}</b><small>Code: {g.join_code} · {g.player_count.toLocaleString()} / {g.max_players.toLocaleString()} players</small><small>{g.lobby_started_at ? `Lobby countdown started ${fmt(g.lobby_started_at)}` : 'Waiting for the minimum of 12 players'}</small></div><div className="lms-game-list-actions"><button disabled={busy || (g.status === 'lobby' && g.player_count >= g.max_players)} onClick={()=>void (g.status === 'lobby' ? joinGame(g) : openGame(g))}>{g.status === 'lobby' ? 'Join' : 'Open'}</button>{g.status === 'lobby' && g.host_id === userId && <button className="lms-delete-lobby" disabled={busy} onClick={()=>void deleteLobby(g)} aria-label="Delete your lobby"><Trash2 size={15}/> Delete</button>}</div></article>)}</div> : <p className="lms-muted">No open games yet. Create the first lobby.</p>}
    </> : <>
      <div className="lms-game-summary"><div><span className="lms-status">{active.status.toUpperCase()}</span><h3>{active.join_code}</h3><p>Share this code with people you want in the game.</p></div><div className="lms-game-summary-actions"><button className="lms-rules-button" onClick={()=>setShowRules(true)}>RULES</button><button onClick={()=>{setActive(null);setGameState(null);setPlayers([]);void loadGames();}}>All games</button></div></div>
      {active.status === 'lobby' ? <>
        <div className="lms-countdown"><div><small>LOBBY COUNTDOWN</small><strong>{lobbyClock}</strong></div><span>{active.player_count.toLocaleString()} / {active.max_players.toLocaleString()} joined</span></div>
        <div className="lms-lobby-actions">{active.host_id===userId ? <button disabled={busy || active.player_count<12} onClick={()=>void run('lms_host_start_game',{p_game_id:active.id},'The game is starting!')}>Start immediately</button> : <span className="lms-muted">Waiting for the lobby creator to start the game or for the countdown to end.</span>}</div>
        <div className="lms-role-note"><Shield size={17}/><p>Roles are assigned randomly: exactly one President, with remaining special-character slots divided as evenly as possible among Governors, Pastors, Policemen and Doctors. All other players are Citizens. Early start requires every joined player to vote YES.</p></div>
        <div className="lms-list-head"><strong>Players ({players.length})</strong><button onClick={()=>void loadPlayers(active.id)} aria-label="Refresh players"><RefreshCw size={16}/></button></div>
        <div className="lms-players">{players.slice(0,100).map(p=><div key={p.user_id}><span className="lms-avatar">{p.avatar_url ? <img src={p.avatar_url} alt=""/> : p.nickname.slice(0,1).toUpperCase()}</span><span>@{p.nickname}</span>{p.role && <small>{roleTitle(p.role)}</small>}</div>)}</div>
      </> : <>
        <nav className="lms-game-nav" aria-label="Game navigation">
          <button className={activeView==='arena'?'selected':''} onClick={()=>setActiveView('arena')}><Vote size={16}/><span>ARENA</span></button>
          <button className={activeView==='results'?'selected':''} onClick={()=>setActiveView('results')}><ScrollText size={16}/><span>RESULTS</span></button>
          <button className={activeView==='chat'?'selected':''} onClick={()=>{setActiveView('chat');setChatOpen(false);}}><MessageSquare size={16}/><span>CHATS</span></button>
        </nav>

        {activeView === 'arena' && <div className="lms-view-enter">
          <div className="lms-republic-heading"><span>THE REPUBLIC</span><b>{active.status === 'championship' ? 'THE CROWN' : active.status === 'completed' ? 'THE LEGACY' : 'THE LAST STAND'}</b></div>
          {active.status === 'active' ? <>
            <div className={`lms-countdown lms-vote-clock lms-clock-${urgency}`}><div><small>ROUND {gameState?.round?.round_number || active.current_round || 1} · {urgency==='critical'?'BALLOT CLOSING':urgency==='urgent'?'FINAL MINUTE':'VOTING CLOSES IN'}</small><strong>{clock}</strong></div><span>{alive.length.toLocaleString()} citizens remain</span></div>
            <div className="lms-role-card lms-player-identity"><span>YOUR IDENTITY IN THE REPUBLIC</span><div className="lms-identity-line"><strong>{roleTitle(role) || 'YOUR CHARACTER'}</strong><b>@{me?.nickname || 'Loading…'}</b></div><p>{role === 'President' ? 'You hold five votes and the authority of the presidency.' : role === 'Governor' ? 'You hold two votes in this round.' : role === 'Citizen' ? 'You hold one vote in this round.' : role === 'Pastor' ? 'You may grant up to five bonus votes. Confirmed grants are permanent this round.' : role === 'Policeman' ? 'Your security authority can cancel one vote unit from a selected ballot.' : role === 'Doctor' ? 'You can protect one living citizen from elimination this round.' : 'Your character powers are loading.'}</p></div>
            {(me?.is_eliminated || !gameState?.pastor_stage_complete || voteAllowance===0) && <div className="lms-action-card"><h3>Players in the arena · {players.length}</h3><div className="lms-arena-player-grid">{players.slice(0,250).map(p=><div key={p.user_id} className={`lms-arena-player ${p.is_eliminated?'is-eliminated':''}`}><span className="lms-avatar lms-avatar-large">{p.avatar_url?<img src={p.avatar_url} alt=""/>:p.nickname.slice(0,1).toUpperCase()}</span><b>@{p.nickname}</b><small>{roleTitle(p.role)}</small><strong>{p.is_eliminated?'ELIMINATED':'IN PLAY'}</strong></div>)}</div></div>}
            {!me?.is_eliminated && !gameState?.pastor_stage_complete && <div className="lms-locked"><Clock3 size={17}/> Pastors have the first minute to confirm bonus grants. Voting opens for the remaining two minutes.</div>}
            {me?.is_eliminated && <div className="lms-locked"><Lock size={17}/> You have been eliminated. You can still follow the results and use Republic Square.</div>}
            {(gameState?.my_bonus_votes ?? 0) > 0 && <div className="lms-role-note"><Check size={17}/><p>You have received <b>{gameState?.my_bonus_votes ?? 0} bonus vote{(gameState?.my_bonus_votes ?? 0) === 1 ? '' : 's'}</b> from a Pastor. Your total ballot allowance is {voteAllowance}.</p></div>}
            {!me?.is_eliminated && gameState?.pastor_stage_complete && voteAllowance > 0 && <div className="lms-action-card"><h3>Cast your ballot</h3><p>Tap a living opponent's card to allocate one vote. Tap again to add another. When your allocation is full, tap a selected card to clear its votes and redistribute them. Your ballot stays private until the round closes.</p><label className="lms-search-label">Find a player<input value={targetSearch} onChange={e=>setTargetSearch(e.target.value)} placeholder="Search players"/></label><div className="lms-vote-allocation"><b>{ballotTotal} / {voteAllowance} votes used</b><span>{Math.max(0,voteAllowance-ballotTotal)} remaining</span></div><div className="lms-arena-player-grid">{alive.filter(p=>p.user_id!==userId && (!targetSearch || p.nickname.toLowerCase().includes(targetSearch.toLowerCase()))).slice(0,250).map(p=>{const count=Number(ballot[p.user_id]||0);return <button type="button" key={p.user_id} className={`lms-arena-player ${count?'is-selected':''}`} disabled={secondsLeft===0 || busy || (ballotTotal>=voteAllowance && count===0)} onClick={()=>setBallot(old=>{const next={...old};const current=Number(next[p.user_id]||0);if(current>0 && ballotTotal>=voteAllowance){delete next[p.user_id];return next;}if(ballotTotal<voteAllowance)next[p.user_id]=current+1;return next;})}><span className="lms-avatar lms-avatar-large">{p.avatar_url?<img src={p.avatar_url} alt=""/>:p.nickname.slice(0,1).toUpperCase()}</span><b>@{p.nickname}</b><small>{roleTitle(p.role)}</small>{count>0&&<strong>{count} VOTE{count===1?'':'S'}</strong>}</button>})}</div><div className="lms-action-footer"><span>{ballotTotal} / {voteAllowance} votes allocated</span><button disabled={busy || secondsLeft===0 || ballotTotal>voteAllowance} onClick={()=>void sendBallot()}>Save ballot</button></div></div>}
            {!me?.is_eliminated && role === 'Pastor' && <div className="lms-action-card"><h3>Pastor's grant chamber</h3><p>Distribute up to 5 votes among any living players, including yourself. Grants stack. Confirm within the first minute, even if granting zero. Once confirmed, the distribution is permanent for this round.</p>{gameState?.pastor_grants_confirmed ? <div className="lms-locked"><Lock size={17}/> Your grants are confirmed and locked.</div> : grantSecondsLeft===0 ? <div className="lms-locked"><Lock size={17}/> The grant stage has closed. Your unconfirmed grant is treated as zero.</div> : <><label className="lms-search-label">Find a recipient<input value={targetSearch} onChange={e=>setTargetSearch(e.target.value)} placeholder="Search nickname"/></label><div className="lms-candidate-list">{alive.filter(p=>!targetSearch || p.nickname.toLowerCase().includes(targetSearch.toLowerCase())).slice(0,30).map(p=><label key={p.user_id}>@{p.nickname}<input type="number" min="0" max="5" value={grantDraft[p.user_id] || ''} onChange={e=>setGrantDraft(old=>({...old,[p.user_id]:Math.max(0,Math.min(5,Number(e.target.value)||0))}))}/></label>)}</div><div className="lms-action-footer"><span>{Object.values(grantDraft).reduce((s,n)=>s+n,0)} / 5 · {grantSecondsLeft===null?'--:--':`${Math.floor(grantSecondsLeft/60)}:${String(grantSecondsLeft%60).padStart(2,'0')}`} left</span><button disabled={busy || grantSecondsLeft===0 || Object.values(grantDraft).reduce((s,n)=>s+n,0)>5} onClick={()=>void confirmGrants()}>Confirm permanently</button></div></>}</div>}
            {!me?.is_eliminated && role === 'Policeman' && <div className="lms-action-card"><h3>Security operations</h3><p>Choose a living player. If they have submitted a ballot, one randomly selected vote unit from it will be cancelled; if they have not, no vote is cancelled. You may change your target until the round locks.</p><label className="lms-search-label">Search target<input value={targetSearch} onChange={e=>setTargetSearch(e.target.value)} placeholder="Search nickname"/></label><select value={policeTarget} onChange={e=>setPoliceTarget(e.target.value)}><option value="">Choose a ballot voter</option>{alive.filter(p=>!targetSearch || p.nickname.toLowerCase().includes(targetSearch.toLowerCase())).map(p=><option key={p.user_id} value={p.user_id}>@{p.nickname} · {roleTitle(p.role)}</option>)}</select><button className="lms-wide-action" disabled={busy || !policeTarget || secondsLeft===0} onClick={()=>void run('lms_set_police_target',{p_game_id:active.id,p_target_voter_id:policeTarget},'Your cancellation target is saved. You can change it until lock.')}>Save cancellation target</button></div>}
            {!me?.is_eliminated && role === 'Doctor' && <div className="lms-action-card"><h3>Protection chamber</h3><p>Protect one living player, including yourself. Multiple Doctors may protect the same person. Protection does not stack.</p><label className="lms-search-label">Search player<input value={targetSearch} onChange={e=>setTargetSearch(e.target.value)} placeholder="Search nickname"/></label><select value={doctorTarget} onChange={e=>setDoctorTarget(e.target.value)}><option value="">Choose someone to protect</option>{alive.filter(p=>!targetSearch || p.nickname.toLowerCase().includes(targetSearch.toLowerCase())).map(p=><option key={p.user_id} value={p.user_id}>@{p.nickname} · {roleTitle(p.role)}</option>)}</select><button className="lms-wide-action" disabled={busy || !doctorTarget || secondsLeft===0} onClick={()=>void run('lms_set_doctor_protection',{p_game_id:active.id,p_protected_user_id:doctorTarget},'Your protection choice is saved. You can change it until lock.')}>Save protection</button></div>}
            <div className="lms-role-note"><Lock size={17}/><p>Current-round ballots and abilities are secret until the timer ends. Previous-round results are available in Results. Unsubmitted ballots count as zero.</p></div>
          </> : active.status === 'championship' ? <>
            <div className="lms-countdown lms-championship-clock"><div><small>THE CROWN · FINAL CHAMPIONSHIP</small><strong>{championship?.phase === 'mass_tiebreak' ? 'Finalist qualifier' : championship?.phase === 'top_three' ? 'Final 3' : 'Final 2'}</strong></div><span>{championship?.deadline ? `Closes ${new Date(championship.deadline).toLocaleTimeString()}` : 'Loading challenge'}</span></div>
            <div className="lms-role-card"><span>NEUTRAL CHALLENGE · QUESTION {championship?.question_number || 1}</span><strong>{championship?.question || 'Loading question…'}</strong><p>Special abilities are suspended. Everyone remaining has the same challenge. The first correct answers advance according to the championship rules.</p></div>
            {championship?.answered ? <div className="lms-locked"><Check size={17}/> Your answer has been submitted. Waiting for the other finalist(s).</div> : <div className="lms-action-card"><label className="lms-search-label">Your answer<input value={champAnswer} onChange={e=>setChampAnswer(e.target.value)} maxLength={300} placeholder="Type your answer"/></label><button className="lms-wide-action" disabled={busy || !champAnswer.trim()} onClick={async()=>{const ok=await run('lms_submit_championship_answer',{p_game_id:active.id,p_answer:champAnswer.trim()},'Answer submitted.');if(ok!==null)setChampAnswer('');}}>Submit answer</button></div>}
          </> : <div className="lms-role-card lms-champion-card"><span>THE REPUBLIC HAS CHOSEN</span><strong><Trophy size={22}/> {active.champion_id ? `@${playerName(active.champion_id)} wins!` : 'Champion announced'}</strong><p>The game is complete. The Republic remembers its champion.</p></div>}
        </div>}


        {activeView === 'results' && <div className="lms-view-enter"><div className="lms-section-heading"><span>OFFICIAL REPUBLIC RECORD</span><b>ROUND HISTORY</b></div>{(gameState?.results ?? []).length ? <div className="lms-result-card">{(gameState?.results ?? []).map((r:any)=><details key={r.round_number}><summary>ROUND {r.round_number} · OFFICIAL REPORT</summary><ResultView summary={r} fullResult={fullResults[r.round_number]} loading={loadingResultRound===r.round_number} onReveal={()=>void loadFullResult(r.round_number)} onLoadMore={()=>void loadFullResult(r.round_number,true)} playerName={playerName}/></details>)}</div> : <div className="lms-empty-state"><ScrollText size={30}/><b>No official reports yet</b><span>Round results will appear here after the ballot closes.</span></div>}</div>}

        {activeView === 'chat' && <div className="lms-view-enter lms-republic-square">
          {!chatOpen ? <>
            <div className="lms-section-heading"><span>REPUBLIC SQUARE</span><b>COMMUNICATIONS NETWORK</b></div>
            <label className="lms-directory-search"><Search size={17}/><input value={privateSearch} onChange={e=>setPrivateSearch(e.target.value)} placeholder="Search conversations or citizens"/></label>
            <button className="lms-inbox-row lms-public-room" onClick={()=>{setChatMode('global');setPrivateRecipient('');setChatOpen(true);}}><span className="lms-room-avatar"><MessageCircle size={20}/></span><span className="lms-inbox-copy"><b>THE NATIONAL ASSEMBLY</b><small>Public conversation · All participants</small><em>{chat.length ? `@${playerName(chat[chat.length-1].sender_id)}: ${chat[chat.length-1].message}` : 'Enter the public conversation'}</em></span><ChevronRight size={18}/></button>
            <div className="lms-inbox-label">PRIVATE COMMUNICATIONS</div>
            <div className="lms-inbox-list">{players.filter(p=>p.user_id!==userId && (!privateSearch || p.nickname.toLowerCase().includes(privateSearch.toLowerCase()) || roleTitle(p.role).toLowerCase().includes(privateSearch.toLowerCase()))).slice(0,100).map(p=><button className="lms-inbox-row" key={p.user_id} onClick={()=>{setChatMode('private');setPrivateRecipient(p.user_id);setChatOpen(true);}}><span className="lms-avatar lms-avatar-large">{p.avatar_url?<img src={p.avatar_url} alt=""/>:p.nickname.slice(0,1).toUpperCase()}</span><span className="lms-inbox-copy"><b>@{p.nickname} <small>{roleTitle(p.role)}</small></b><em>Open private conversation</em></span><ChevronRight size={18}/></button>)}</div>
          </> : <>
            <div className="lms-conversation-head"><button onClick={()=>setChatOpen(false)} aria-label="Back to conversations"><ArrowLeft size={18}/></button><span className="lms-avatar lms-avatar-large">{chatMode==='global'?<MessageCircle size={20}/>:players.find(p=>p.user_id===privateRecipient)?.avatar_url?<img src={players.find(p=>p.user_id===privateRecipient)?.avatar_url || ''} alt=""/>:(playerName(privateRecipient).slice(0,1).toUpperCase())}</span><span><b>{chatMode==='global'?'THE NATIONAL ASSEMBLY':`@${playerName(privateRecipient)}`}</b><small>{chatMode==='global'?'PUBLIC REPUBLIC CHAT':roleTitle(players.find(p=>p.user_id===privateRecipient)?.role)}</small></span><span className="lms-live-dot"/> </div>
            {chatMode==='private' && <div className="lms-private-safety lms-private-safety-room">{privateBlockStatus==='blocked_by_me' ? <button onClick={()=>void unblockPrivateUser()}>Unblock participant</button> : privateBlockStatus==='blocked_by_them' ? <span>This participant has blocked private chat.</span> : <button onClick={()=>void blockPrivateUser()}>Block</button>}<button onClick={()=>void reportPrivateUser()}>Report</button></div>}
            {chatMode==='global' && chatHasMore && chat.length>0 && <button className="lms-chat-older" onClick={()=>void loadOlderChat()}>Load older messages</button>}{chatMode==='private' && privateHasMore && privateChat.length>0 && <button className="lms-chat-older" onClick={()=>void loadOlderPrivateChat()}>Load older messages</button>}
            <div className="lms-chat-messages lms-chat-thread">{(chatMode==='global'?chat:privateChat).map(m=><div className={m.sender_id===userId?'mine':''} key={m.id} onTouchStart={e=>setSwipeStart({id:m.id,x:e.touches[0].clientX,y:e.touches[0].clientY})} onTouchEnd={e=>{if(swipeStart?.id===m.id && e.changedTouches[0].clientX-swipeStart.x>55 && Math.abs(e.changedTouches[0].clientY-swipeStart.y)<45)setReplyTo(m);setSwipeStart(null);}}><b>{m.sender_id===userId?'You':`@${playerName(m.sender_id)}`} {m.sender_id!==userId && <small>{roleTitle(players.find(p=>p.user_id===m.sender_id)?.role)}</small>}</b><p>{m.message}</p><small>{new Date(m.created_at).toLocaleTimeString()} · swipe right to reply</small></div>)}</div>
            <div className="lms-chat-compose lms-chat-compose-room">{replyTo && <div className="lms-reply-preview"><span>Replying to @{playerName(replyTo.sender_id)}: {replyTo.message.slice(0,100)}</span><button onClick={()=>setReplyTo(null)}>×</button></div>}<input value={chatText} onChange={e=>setChatText(e.target.value)} maxLength={1000} placeholder={chatMode==='global'?'Message the Republic…':'Write a private message…'} onKeyDown={e=>{if(e.key==='Enter')void (chatMode==='global'?sendChat():sendPrivateChat());}}/><button disabled={!chatText.trim() || (chatMode==='private'&&(!privateRecipient || privateBlockStatus!=='none'))} onClick={()=>void (chatMode==='global'?sendChat():sendPrivateChat())} aria-label="Send message"><Send size={17}/></button></div>
          </>}
        </div>}
      </>}
    </>}
    {showRules && <div className="lms-rules-backdrop" role="presentation" onClick={()=>setShowRules(false)}><section className="lms-rules-modal" role="dialog" aria-modal="true" aria-label="Last Man Standing rules" onClick={e=>e.stopPropagation()}><header><div><small>MR RICH CONNECT</small><h3>LAST MAN STANDING — RULES</h3></div><button onClick={()=>setShowRules(false)} aria-label="Close rules">×</button></header><div className="lms-rules-content">
      <h4>1. Objective</h4><p>Be the last player standing. Players vote to eliminate other participants until the championship determines the winner.</p>
      <h4>2. Players and roles</h4><p>Games support 12–10,000 players. The target allocation is 5 Citizens to 1 Special Character. Exactly one President is assigned; remaining special-character places are distributed as evenly as possible among Governors, Pastors, Policemen and Doctors. Roles are random and public.</p>
      <h4>3. Character powers</h4><ul><li><b>President:</b> 5 votes per round.</li><li><b>Governor:</b> 2 votes per round.</li><li><b>Citizen:</b> 1 vote per round.</li><li><b>Pastor:</b> grants up to 5 bonus votes per round.</li><li><b>Policeman:</b> cancels one vote unit from a selected ballot per round.</li><li><b>Doctor:</b> protects one living player per round.</li></ul>
      <h4>4. Lobby and start</h4><p>The creator chooses a 0–30 minute countdown after the lobby reaches 12 players. The creator may start immediately once 12 players have joined. Players cannot withdraw after the game starts.</p>
      <h4>5. Voting</h4><p>Each normal round lasts 3 minutes: 1 minute for Pastor grants, followed by 2 minutes of voting. Votes can be distributed among living opponents, but self-voting is not allowed. Unused votes expire. Ballots and adjustable abilities lock at the deadline. Current-round actions stay secret until results are revealed.</p>
      <h4>6. Special abilities</h4><ul><li><b>Pastors:</b> may grant bonus votes to any living player, including themselves. Confirmed grants are permanent and cannot be changed or withdrawn. Recipients see their bonus allowance before voting.</li><li><b>Policemen:</b> choose a ballot voter; one randomly selected valid vote unit on that ballot is cancelled. No ballot can be reduced below zero.</li><li><b>Doctors:</b> protect one living player. Multiple Doctors may protect the same player; protection does not stack.</li></ul>
      <h4>7. Eliminations and results</h4><p>The highest vote-getters are eliminated according to that round’s elimination target, even when their totals differ. Protected players are safe. Cutoff ties are resolved by the game’s tie-resolution process. Eliminated players immediately lose voting rights and abilities. After the deadline, round results reveal vote totals, ballots, grants, cancellations, protections and eliminations.</p>
      <h4>8. Championship</h4><p>The game has a maximum of 11 normal rounds and aims to reach three finalists. The final three compete in a neutral challenge, with special abilities suspended. The final two compete for the title. Any character can win.</p>
      <h4>9. Chat and fair play</h4><p>Players can use the public game chat and private one-to-one chat. One account per player. Locked votes cannot be edited. Game timing, vote counting, abilities and results are controlled by the server.</p>
      <p className="lms-rules-tagline">PLAY SMART. OUTSMART YOUR OPPONENTS. BE THE LAST MAN STANDING!</p>
    </div><button className="lms-rules-done" onClick={()=>setShowRules(false)}>Got it</button></section></div>}
    {error && <p className="lms-error">{error}</p>}{notice && <p className="lms-notice">{notice}</p>}
  </section></div>;
}

function ResultView({ summary, fullResult, loading, onReveal, onLoadMore, playerName }: { summary: any; fullResult?: any; loading: boolean; onReveal: () => void; onLoadMore: () => void; playerName: (id: string) => string }) {
  const result = fullResult || summary;
  if (!result) return null;
  const totals = Object.entries(result.vote_totals || {}).sort((a:any,b:any)=>Number(b[1])-Number(a[1]));
  const ballots = fullResult?.ballots || [];
  const grants = (fullResult?.pastor_grants || []).slice(0,100);
  const confirmations = (fullResult?.pastor_confirmations || []).slice(0,100);
  const police = (fullResult?.police_actions || []).slice(0,100);
  const doctors = (fullResult?.doctor_protections || []).slice(0,100);
  return <div className="lms-result-content">
    {fullResult ? <><p><b>Eliminated:</b> {(result.eliminated || []).map((id:string)=>`@${playerName(id)}`).join(', ') || 'No one (no valid votes or protection prevented elimination)'}{(fullResult.eliminated_count||0)>100?' (showing first 100)':''}</p><p><b>Protected:</b> {(result.protected || []).map((id:string)=>`@${playerName(id)}`).join(', ') || 'None'}{(fullResult.protected_count||0)>100?' (showing first 100)':''}</p></> : <><p><b>Eliminated:</b> {summary.eliminated_count || 0} player(s)</p><p><b>Protected:</b> {summary.protected_count || 0} player(s)</p></>}
    {!fullResult ? <><p>Vote totals and individual actions are hidden until you open the round details.</p><button className="lms-result-reveal" disabled={loading} onClick={onReveal}>{loading?'Loading round actions…':'Reveal vote totals and round actions'}</button></> : <details open className="lms-revealed-actions">
      <summary>Round actions revealed</summary>
      <h4>Votes received ({fullResult.vote_total_count ?? totals.length})</h4>{totals.length ? totals.map(([id,n]:any)=><div className="lms-result-line" key={id}><span>@{playerName(id)}</span><b>{String(n)}</b></div>) : <p>No valid votes were received.</p>}{(fullResult.vote_total_count||0)>100&&<p>Showing the 100 highest vote totals.</p>}
      <h4>Ballots ({fullResult.ballot_total ?? ballots.length})</h4>{ballots.map((b:any,i:number)=><p key={`${b.voter_id}-${i}`}>@{playerName(b.voter_id)} voted: {Object.entries(b.allocations || {}).map(([id,n])=>`@${playerName(id)} (${n})`).join(', ') || 'No votes'}</p>)}
      {ballots.length < (fullResult.ballot_total || 0) && <button className="lms-result-reveal" disabled={loading} onClick={onLoadMore}>{loading?'Loading…':`Load more ballots (${ballots.length}/${fullResult.ballot_total})`}</button>}
      <h4>Pastor grants ({fullResult.pastor_grants_count ?? (fullResult.pastor_grants || []).length})</h4>{grants.map((g:any,i:number)=><p key={i}>Pastor @{playerName(g.pastor_id)} granted {g.votes} to @{playerName(g.recipient_id)}.</p>)}{(fullResult.pastor_grants_count || 0)>100&&<p>Showing first 100 grant records.</p>}
      <h4>Pastor confirmations ({fullResult.pastor_confirmations_count ?? (fullResult.pastor_confirmations || []).length})</h4>{confirmations.map((c:any,i:number)=><p key={i}>Pastor @{playerName(c.pastor_id)} confirmed a distribution of {c.granted_votes} bonus votes.</p>)}{(fullResult.pastor_confirmations_count || 0)>100&&<p>Showing first 100 confirmations.</p>}
      <h4>Policeman actions ({fullResult.police_actions_count ?? (fullResult.police_actions || []).length})</h4>{police.map((a:any,i:number)=><p key={i}>Policeman @{playerName(a.policeman_id)} targeted @{playerName(a.target_voter_id)}'s ballot; {a.cancelled_target_id ? `cancelled one vote for @${playerName(a.cancelled_target_id)}` : 'no valid vote unit remained'}.</p>)}{(fullResult.police_actions_count || 0)>100&&<p>Showing first 100 actions.</p>}
      <h4>Doctor protections ({fullResult.doctor_protections_count ?? (fullResult.doctor_protections || []).length})</h4>{doctors.map((d:any,i:number)=><p key={i}>Doctor @{playerName(d.doctor_id)} protected @{playerName(d.protected_user_id)}.</p>)}{(fullResult.doctor_protections_count || 0)>100&&<p>Showing first 100 protections.</p>}
    </details>}
  </div>;
}
