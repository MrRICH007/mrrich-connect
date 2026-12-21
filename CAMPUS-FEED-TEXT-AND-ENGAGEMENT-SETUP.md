# Campus Feed text posts and engagement counts

Run `supabase/CAMPUS_FEED_TEXT_AND_REPOST_COUNTS.sql` in the Supabase SQL Editor after the existing Campus Feed migrations.

This migration:
- Allows `user_statuses.image_path` to be `NULL` for text-only Campus Feed posts.
- Raises the feed text/caption limit to 1,000 characters.
- Creates `feed_reposts` to record reposts against their original feed.
- Adds `rc_feed_public_counts(uuid[])`, which returns aggregate view and repost counts without exposing viewer identities.

The app keeps image-based Campus Feed posts working. Text-only feeds use a black background and white text in the full-screen viewer. Existing likes, comments, reposts, sharing, and the current swipe viewer continue to be used.
