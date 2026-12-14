-- MR RICH CONNECT: private temporary image/video sharing in chats.
-- Run once in Supabase SQL Editor after the chat upgrade migration.
-- Media binaries live in private Supabase Storage, never in public.messages.

alter table public.messages
  add column if not exists message_type text not null default 'text',
  add column if not exists media_path text;

alter table public.messages drop constraint if exists messages_message_type_check;
alter table public.messages
  add constraint messages_message_type_check
  check (message_type in ('text', 'voice', 'image', 'video'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'rc-chat-media',
  'rc-chat-media',
  false,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = 52428800,
    allowed_mime_types = excluded.allowed_mime_types;

-- Object path format: conversation_id/sender_user_id/random-file-name.ext
-- Only current members of that conversation can upload or read its media.
drop policy if exists "Conversation members upload chat media" on storage.objects;
create policy "Conversation members upload chat media"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'rc-chat-media'
  and (storage.foldername(name))[2] = auth.uid()::text
  and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id::text = (storage.foldername(name))[1]
      and cm.user_id = auth.uid()
  )
);

drop policy if exists "Conversation members read chat media" on storage.objects;
create policy "Conversation members read chat media"
on storage.objects for select to authenticated
using (
  bucket_id = 'rc-chat-media'
  and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id::text = (storage.foldername(name))[1]
      and cm.user_id = auth.uid()
  )
);

drop policy if exists "Senders delete their chat media" on storage.objects;
create policy "Senders delete their chat media"
on storage.objects for delete to authenticated
using (
  bucket_id = 'rc-chat-media'
  and (storage.foldername(name))[2] = auth.uid()::text
  and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id::text = (storage.foldername(name))[1]
      and cm.user_id = auth.uid()
  )
);
