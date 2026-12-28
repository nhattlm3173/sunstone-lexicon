create extension if not exists pgcrypto;

create table public.vocabulary (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (length(key) between 2 and 100),
  term text not null check (length(term) between 1 and 120),
  part_of_speech text not null check (length(part_of_speech) between 1 and 60),
  meaning_vi text not null check (length(meaning_vi) between 1 and 300),
  example_en text,
  example_vi text,
  ipa text,
  collocation text,
  topic text not null check (length(topic) between 1 and 80),
  level text not null check (level in ('basic', 'intermediate', 'advanced')),
  source_title text,
  source_url text,
  source_license text,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index vocabulary_topic_level_idx on public.vocabulary (topic, level) where is_published = true;

create table public.user_word_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  word_id uuid not null references public.vocabulary(id) on delete cascade,
  repetitions integer not null default 0 check (repetitions >= 0),
  interval_days integer not null default 0 check (interval_days >= 0),
  due_at timestamptz not null default now(),
  correct_count integer not null default 0 check (correct_count >= 0),
  wrong_count integer not null default 0 check (wrong_count >= 0),
  last_reviewed_at timestamptz,
  primary key (user_id, word_id)
);

create index user_word_progress_due_idx on public.user_word_progress (user_id, due_at);

create table public.review_attempts (
  id bigint generated always as identity primary key,
  client_attempt_id uuid not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  word_id uuid not null references public.vocabulary(id) on delete cascade,
  correct boolean not null,
  scheduled_due_at timestamptz not null,
  reviewed_at timestamptz not null default now()
);

create index review_attempts_user_time_idx on public.review_attempts (user_id, reviewed_at desc);

alter table public.vocabulary enable row level security;
alter table public.user_word_progress enable row level security;
alter table public.review_attempts enable row level security;

revoke all on public.vocabulary from anon, authenticated;
revoke all on public.user_word_progress from anon, authenticated;
revoke all on public.review_attempts from anon, authenticated;

grant select on public.vocabulary to authenticated;
grant select, insert, update on public.user_word_progress to authenticated;
grant select, insert on public.review_attempts to authenticated;
grant usage, select on sequence public.review_attempts_id_seq to authenticated;

create policy "Signed in users read published vocabulary"
on public.vocabulary for select to authenticated
using (is_published = true);

create policy "Users read their own progress"
on public.user_word_progress for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users insert their own progress"
on public.user_word_progress for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Users update their own progress"
on public.user_word_progress for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Users read their own attempts"
on public.review_attempts for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users insert their own attempts"
on public.review_attempts for insert to authenticated
with check ((select auth.uid()) = user_id);

create function public.submit_review(p_word_id uuid, p_selected_meaning text, p_attempt_id uuid)
returns table (correct boolean, due_at timestamptz)
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_meaning text;
  v_previous public.user_word_progress%rowtype;
  v_correct boolean;
  v_repetitions integer;
  v_interval integer;
  v_due_at timestamptz;
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_attempt_id is null or length(p_selected_meaning) > 300 then raise exception 'Invalid answer'; end if;

  select meaning_vi into v_meaning from public.vocabulary
  where id = p_word_id and is_published = true;
  if not found then raise exception 'Word not found'; end if;

  select a.correct, a.scheduled_due_at into correct, due_at
  from public.review_attempts a
  where a.client_attempt_id = p_attempt_id and a.user_id = v_user_id;
  if found then return next; return; end if;

  insert into public.user_word_progress (user_id, word_id)
  values (v_user_id, p_word_id)
  on conflict (user_id, word_id) do nothing;

  select * into v_previous from public.user_word_progress
  where user_id = v_user_id and word_id = p_word_id for update;

  v_correct := p_selected_meaning = v_meaning;
  v_repetitions := case when v_correct then least(v_previous.repetitions + 1, 7) else 0 end;
  v_interval := case when v_correct then (array[1,3,7,14,30,60,90])[v_repetitions] else 0 end;
  v_due_at := now() + case when v_correct then make_interval(days => v_interval) else interval '10 minutes' end;

  update public.user_word_progress set
    repetitions = v_repetitions,
    interval_days = v_interval,
    due_at = v_due_at,
    correct_count = v_previous.correct_count + case when v_correct then 1 else 0 end,
    wrong_count = v_previous.wrong_count + case when v_correct then 0 else 1 end,
    last_reviewed_at = now()
  where user_id = v_user_id and word_id = p_word_id;

  insert into public.review_attempts
    (client_attempt_id, user_id, word_id, correct, scheduled_due_at)
  values (p_attempt_id, v_user_id, p_word_id, v_correct, v_due_at);

  correct := v_correct;
  due_at := v_due_at;
  return next;
end;
$$;

revoke all on function public.submit_review(uuid, text, uuid) from public, anon;
grant execute on function public.submit_review(uuid, text, uuid) to authenticated;
