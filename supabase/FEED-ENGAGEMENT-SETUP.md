# Campus Feed engagement migration

After deploying the updated app, run `feed_engagement.sql` in the Supabase SQL Editor.

This adds the `feed_likes` and `feed_comments` tables with row-level security. Feed posts continue to use the existing `user_statuses` table and `status-images` storage bucket.

The app's Feed tab reads active `user_statuses`, so the existing status storage and expiry setup must already be installed. Reposts copy the original image into the reposter's own storage folder and create a new `user_statuses` row.
