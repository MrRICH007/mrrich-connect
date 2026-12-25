# LAST MAN STANDING — deployment and rules

## 1. Deploy the project

1. Replace your current project files with this updated project ZIP and deploy it to Render.
2. In the Supabase project used by MR RICH CONNECT, open **SQL Editor**.
3. Run the complete `supabase/LAST_MAN_STANDING_SETUP.sql` file. It is safe to rerun to apply the corrected join-code generator and create/replace the game RPCs.
4. Confirm the SQL Editor reports success before testing the game.

The join-code generator now uses PostgreSQL's built-in `gen_random_uuid()`; it does not call `gen_random_bytes()` and does not require `pgcrypto` to be in the SQL search path.

## 2. Timed game processing (important)

The game uses server time. For reliable lobby auto-starts and round/championship deadlines when nobody has the app open, schedule `public.lms_tick_all_games()` once per minute using Supabase Cron. The function is executable only by `service_role`.

If Supabase Cron is enabled in your project, run this once in SQL Editor:

```sql
select cron.schedule(
  'lms-game-tick',
  '* * * * *',
  $$select public.lms_tick_all_games();$$
);
```

If the `cron` schema/function is unavailable, enable the Supabase Cron extension first, or schedule the function through your project's supported scheduler. Do not expose the service-role key in the app.

## 3. Included game features

- Separate LAST MAN STANDING entry in Features; the existing Contest feature remains separate.
- Create/join lobby by code; 12–10,000 participants.
- Server-controlled 30-minute lobby countdown beginning when participant 12 joins; unanimous YES can start early.
- Exactly one President. Remaining special-character slots are split as evenly as possible among Governors, Pastors, Policemen and Doctors; remainder slots are assigned randomly. All other players are Citizens. Role identities are public.
- Fifteen-minute voting rounds. Current-round ballots and abilities are private until resolution; previous results remain visible.
- President: 5 votes; Governor: 2; Citizen: 1. Ballot votes can be distributed across living players; no self-voting.
- Pastor: allocate up to 5 bonus votes among any living players, including self. Pastors have the first 2 minutes of each round to confirm (including a zero-vote confirmation); ballots open early when every living Pastor confirms, or automatically when the 2-minute grant stage ends. Any unconfirmed Pastor is treated as granting zero. A confirmed distribution is irreversible. Bonus grants stack and recipients see their allowance before voting.
- Policeman: select one living player; if that player submitted a ballot, one randomly selected vote unit from it is cancelled. If no ballot or vote unit exists, nothing is cancelled. Target can be changed until round lock; multiple officers may target the same ballot.
- Doctor: protect one living player, including self; protection does not stack and can be changed until round lock.
- Server-side ballot validation, cancellation, vote tally, ranked eliminations, protection, and simultaneous result reveal.
- The elimination schedule is calculated from the starting population to reach three finalists by round 14 where possible. If protection prevents the quota, it carries forward; at round 15 a final quota safeguard can select protected players only if needed to reach the three-person championship. A round with no valid ballots has no elimination; if there are still more than three players after round 15, a neutral qualifier advances the first three correct answers.
- Final three: neutral trivia challenge; first two correct answers advance. Final two: first correct answer wins. Character abilities are suspended during the championship.
- Shared game chat and private one-to-one participant chat, with older-message pagination, 1,000-character limits and a server-side limit of five messages per user per 10 seconds per chat type.
- Private-chat block/unblock controls and participant reporting. Reports are stored in `lms_chat_reports` for admin review; this update does not include a separate report-review dashboard.

## 4. Important behavior

- Disconnected players' saved ballots/actions remain. An unsubmitted ballot counts as zero.
- Eliminated players cannot vote or use character abilities, but can continue viewing results and participating in chat.
- The server locks and resolves rounds; client timers are display-only.
- Tied elimination positions are resolved by a server-random selection among players tied at the cutoff; the selected players appear in the revealed elimination list.
- The trivia bank currently contains a starter set of general-knowledge questions. Add more questions to `lms_championship_questions` as the game grows.

## 5. Validation notes

The TSX files were syntax-transpiled successfully in the build environment. A full Next.js production build and a live Supabase migration execution were not available here, so run the SQL in your Supabase project and check the Render build logs before opening the game to all members.

## 6. Lobby deletion security patch

Run `supabase/LMS_DELETE_LOBBY_PATCH.sql` in Supabase SQL Editor. This adds the `lms_delete_lobby` RPC. Only the authenticated lobby creator can delete a lobby, and the database rejects deletion once the game has left the lobby stage. The app's Delete button is shown only to the creator while the lobby is open.

