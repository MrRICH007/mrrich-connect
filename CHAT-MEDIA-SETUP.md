# MR RICH CONNECT — Temporary chat pictures and videos

This update adds private image/video messages to private and group chats.

- Actual image/video files are uploaded to the private Supabase Storage bucket `rc-chat-media`; binary media is not stored in `public.messages`.
- The message row stores only the message type, a small display label, and the Storage object path.
- Images are limited to 15 MB in the app; videos are limited to 50 MB.
- Media is available for 24 hours from the message timestamp. After expiry, the chat shows an expired-media placeholder. Text messages and message history remain.
- Storage access is restricted to authenticated members of the relevant conversation. Media URLs are signed and short-lived.
- A scheduled GitHub Actions workflow calls a protected server route hourly to delete files older than 24 hours.

## One-time Supabase setup

1. Open Supabase Dashboard → SQL Editor.
2. Run `supabase/mrrich_chat_temporary_media.sql`.
3. Confirm the private `rc-chat-media` bucket exists under Storage.

## Cleanup configuration

The Render web service must have these server-side environment variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never use a `NEXT_PUBLIC_` prefix)
- `MEDIA_CLEANUP_SECRET`

Set `MEDIA_CLEANUP_SECRET` to a long random value in Render. Add a GitHub Actions repository secret with the exact same name and value: `MEDIA_CLEANUP_SECRET`. Do not put the service-role key in GitHub Actions or the app bundle.

The workflow `.github/workflows/cleanup-chat-media.yml` runs hourly and can also be started manually from GitHub Actions. It deletes only objects in `rc-chat-media`; it does not touch status, announcement, advert, or voice-note files.

GitHub scheduled workflows can start later than their nominal cron minute. The chat UI independently treats media older than 24 hours as expired, even if the cleanup run is delayed.
