-- Daily Question of the Day: one answer per member per local date, with community comments.
create table if not exists public.daily_question_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_date date not null,
  question_text text not null,
  answer text not null check (char_length(answer) between 1 and 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint daily_question_answers_user_date_unique unique (user_id, question_date)
);
create table if not exists public.daily_question_comments (
  id uuid primary key default gen_random_uuid(),
  answer_id uuid not null references public.daily_question_answers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  comment text not null check (char_length(comment) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists daily_question_answers_date_created_idx on public.daily_question_answers (question_date, created_at desc);
create index if not exists daily_question_comments_answer_created_idx on public.daily_question_comments (answer_id, created_at asc);
alter table public.daily_question_answers enable row level security;
alter table public.daily_question_comments enable row level security;
drop policy if exists "Authenticated members can read daily answers" on public.daily_question_answers;
create policy "Authenticated members can read daily answers" on public.daily_question_answers for select to authenticated using (true);
drop policy if exists "Members can publish their own daily answer" on public.daily_question_answers;
create policy "Members can publish their own daily answer" on public.daily_question_answers for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can update their own daily answer" on public.daily_question_answers;
create policy "Members can update their own daily answer" on public.daily_question_answers for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Members can delete their own daily answer" on public.daily_question_answers;
create policy "Members can delete their own daily answer" on public.daily_question_answers for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "Authenticated members can read daily comments" on public.daily_question_comments;
create policy "Authenticated members can read daily comments" on public.daily_question_comments for select to authenticated using (true);
drop policy if exists "Members can comment as themselves" on public.daily_question_comments;
create policy "Members can comment as themselves" on public.daily_question_comments for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Members can delete their own daily comments" on public.daily_question_comments;
create policy "Members can delete their own daily comments" on public.daily_question_comments for delete to authenticated using (auth.uid() = user_id);
grant select, insert, update, delete on public.daily_question_answers to authenticated;
grant select, insert, delete on public.daily_question_comments to authenticated;
