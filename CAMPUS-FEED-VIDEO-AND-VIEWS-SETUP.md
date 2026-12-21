# Campus Feed video and view-count update

Run `supabase/CAMPUS_FEED_INDIVIDUAL_VIDEO_VIEW_COUNTS.sql` in the Supabase SQL Editor before deploying/testing this update.

- Campus Feed videos accept MP4, WebM, or MOV up to 50 MB.
- Video files use the existing public `status-images` bucket and the existing per-user folder upload policies.
- Each post expires using the existing 12-hour `expires_at` default.
- `status_views` remains the durable unique-view record; `rc_record_feed_view` inserts each viewer/post pair once and returns the persisted total. Reopening the same post does not increase the count.
- `rc_feed_public_counts` exposes aggregate totals only, not viewer identities.
- Every feed post is now an independent viewer slide, including consecutive posts by the same member.
