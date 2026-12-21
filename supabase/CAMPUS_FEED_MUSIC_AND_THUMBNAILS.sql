-- Campus Feed background music and generated video thumbnail support.
-- Run once in the Supabase SQL Editor.
ALTER TABLE public.user_statuses
  ADD COLUMN IF NOT EXISTS music_id text,
  ADD COLUMN IF NOT EXISTS thumbnail_path text;

COMMENT ON COLUMN public.user_statuses.music_id IS
  'Optional ID from the built-in MR RICH CONNECT Campus Feed music library.';
COMMENT ON COLUMN public.user_statuses.thumbnail_path IS
  'Optional JPEG thumbnail stored in the status-images bucket for video feed previews.';
