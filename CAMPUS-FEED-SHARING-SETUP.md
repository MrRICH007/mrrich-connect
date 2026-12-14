# Campus Feed sharing setup

Run `supabase/MR_RICH_CONNECT_public_campus_feed_sharing.sql` in the Supabase SQL Editor before deploying this update.

The migration allows anonymous visitors to read active Campus Feed records so a shared `/?feed=<feed-id>` link can open the selected feed and let visitors continue through other active feeds. Expired feeds remain unreadable. It does not grant anonymous users permission to publish, like, comment, repost, or otherwise modify feed content. Those actions still require sign-up or login.

The existing `status-images` bucket must retain its public-read policy from the original Campus Feed setup so the feed image can load from a shared link.
