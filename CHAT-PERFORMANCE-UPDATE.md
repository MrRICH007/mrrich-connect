# Chat performance update

This update improves the existing local-first chat behavior without changing the Supabase schema.

- Reopening a conversation with a fresh local message snapshot now renders from cache and skips the redundant recent-messages query.
- The existing 3-minute freshness window is used for background reconciliation; stale snapshots still refresh from Supabase.
- Read and delivery receipt Realtime events now refresh receipt rows for the messages already on screen instead of reloading message bodies, sender profiles, and all recent messages.
- The active conversation listens for message inserts, updates, and deletes so edits/deletions can update the visible local message list in real time.
- Existing delivery/read marking, unread counts, periodic recovery, and offline cache behavior are retained.

No database migration is required. Build verification could not be completed in this environment because dependency installation did not finish; run `npm install` followed by `npm run build` in the project environment.
