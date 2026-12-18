# Offline Messaging and Question of the Day Update

## Included changes

- The Messages page heading is replaced with a conversation search field. It filters conversations by title and most recent message preview.
- Text messages typed while the device is offline appear immediately in the open chat with a small yellow **Sending...** status.
- Offline text messages are stored in a per-account local queue and restored when the same conversation is reopened, including after an app restart.
- When connectivity returns, queued text messages are submitted in order. Successfully submitted messages replace their local pending bubbles.
- A daily question is selected consistently for each calendar day from the built-in question bank. The first display is a notification-style banner at the top; it closes after five seconds and leaves a yellow `?` floating button that reopens it.

## Notes

- The daily question bank is bundled in the app and rotates locally by calendar day. It does not require a Supabase migration or scheduled job. Changing the question bank requires a code update.
- The offline queue covers text messages. Media and voice-note uploads still require a network connection.
- Queue delivery requires the user to reopen/use the app with connectivity available. The app retries automatically when its online event fires and when the queue is loaded.
- A full production build could not be run in this environment because dependencies were not installed; the TypeScript source was checked for syntax/transpile errors.


## Community answers and comments (18 Dec 2026)

The Question of the Day expanded view now lets each signed-in member publish or update one answer for the current day, browse community answers, and comment on any answer. Before deploying this update, run `supabase/migrations/20261218_daily_question_answers.sql` in the Supabase SQL Editor. The migration creates the answer/comment tables, indexes, and row-level security policies.

The yellow question-mark shortcut uses a black question mark and now occupies the former floating Premium shortcut position. Premium is available beside Edit profile on My Profile. Groups are displayed as two cubicles per row while retaining each group's join, leave, and settings controls. Text-message sending uses a synchronous lock to prevent rapid repeated taps from creating duplicate sends.
