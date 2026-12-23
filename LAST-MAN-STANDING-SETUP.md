# LAST MAN STANDING setup

1. Open the Supabase project used by MR RICH CONNECT.
2. Open **SQL Editor** and run `supabase/LAST_MAN_STANDING_SETUP.sql` once.
3. Deploy the updated Next.js project.
4. Sign in to MR RICH CONNECT, open **Features**, then choose **LAST MAN STANDING**.

## Included in this update

- A separate LAST MAN STANDING entry in Features; the existing Contest feature is unchanged.
- Game lobby creation and joining by invite code.
- Lobby capacity of 12–10,000 participants.
- Server-stored lobby countdown start, which begins when the twelfth player joins.
- Early-start voting that only succeeds when every currently joined participant has voted YES. A NO vote or a newly joined player prevents unanimity until the new/current roster is unanimous.
- Database-side random role assignment when the lobby starts: exactly one President; the remaining special-character slots are distributed as evenly as possible among Governors, Pastors, Policemen and Doctors, with the remainder assigned randomly; all other players are Citizens.
- Public role identity and live lobby roster for members.

## Important implementation boundary

This is the lobby and role-assignment foundation, not the complete playable game yet. The 15-minute voting-round engine, Pastor grant workflow, Policeman cancellations, Doctor protections, ranked eliminations, final-three championship, and in-game chat still need their server-side resolution functions and screens before the game should be opened for real competition. The schema reserves the round/action/result/chat tables for that next implementation stage. Do not treat a lobby starting as proof that all game mechanics are live.

The countdown display is only a display. The database checks its own clock when a member syncs the game; production deployment should add a scheduled Supabase job to call the game-sync routine for unattended lobby starts.
