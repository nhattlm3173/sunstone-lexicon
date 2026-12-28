begin;

create table public.vocabulary_topics (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(name) between 1 and 80)
);

alter table public.vocabulary_topics enable row level security;
revoke all on public.vocabulary_topics from public, anon, authenticated, service_role;
grant select on public.vocabulary_topics to authenticated;
grant select, insert, update on public.vocabulary_topics to service_role;

create policy "Signed in users read vocabulary topics"
on public.vocabulary_topics for select to authenticated
using (true);

alter table public.vocabulary
  add column topic_id uuid references public.vocabulary_topics(id);

insert into public.vocabulary_topics (name)
select distinct topic from public.vocabulary;

update public.vocabulary as word
set topic_id = topic.id
from public.vocabulary_topics as topic
where topic.name = word.topic;

alter table public.vocabulary alter column topic_id set not null;
create index vocabulary_topic_id_idx on public.vocabulary (topic_id);
grant select, insert, update on public.vocabulary to service_role;

-- Keep name-based CSV imports compatible with the canonical topic IDs.
create function public.assign_vocabulary_topic_id()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.topic is not distinct from old.topic then
      return new;
    end if;
  elsif new.topic_id is not null then
    return new;
  end if;

  select id into new.topic_id
  from public.vocabulary_topics
  where name = new.topic;

  if new.topic_id is null then
    -- Words with the old label remain assigned to the same ID after a rename.
    select topic_id into new.topic_id
    from public.vocabulary
    where topic = new.topic
    order by id
    limit 1;
  end if;

  if new.topic_id is null then
    insert into public.vocabulary_topics (name)
    values (new.topic)
    on conflict (name) do update set name = excluded.name
    returning id into new.topic_id;
  end if;

  return new;
end;
$$;

revoke all on function public.assign_vocabulary_topic_id() from public, anon, authenticated, service_role;

create trigger assign_vocabulary_topic_id
before insert or update of topic on public.vocabulary
for each row execute function public.assign_vocabulary_topic_id();

create table public.user_review_words (
  user_id uuid not null references auth.users(id) on delete cascade,
  word_id uuid not null references public.vocabulary(id) on delete cascade,
  reason text not null check (reason in ('manual', 'incorrect')),
  added_at timestamptz not null default now(),
  primary key (user_id, word_id, reason)
);

create index user_review_words_word_id_idx on public.user_review_words (word_id);

alter table public.user_review_words enable row level security;
revoke all on public.user_review_words from public, anon, authenticated, service_role;
grant select, insert, delete on public.user_review_words to authenticated;
grant select on public.user_review_words to service_role;

create policy "Users read their own review words"
on public.user_review_words for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Users add published words to their own review list"
on public.user_review_words for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.vocabulary as word
    where word.id = word_id and word.is_published
  )
);

create policy "Users remove their own review words"
on public.user_review_words for delete to authenticated
using ((select auth.uid()) = user_id);

insert into public.user_review_words (user_id, word_id, reason, added_at)
select user_id, word_id, 'incorrect', reviewed_at
from (
  select distinct on (user_id, word_id) user_id, word_id, correct, reviewed_at
  from public.review_attempts
  order by user_id, word_id, reviewed_at desc, id desc
) as latest
where not correct;

create function public.enqueue_incorrect_review_word()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.user_review_words (user_id, word_id, reason, added_at)
  values (new.user_id, new.word_id, 'incorrect', new.reviewed_at)
  on conflict (user_id, word_id, reason) do nothing;
  return new;
end;
$$;

revoke all on function public.enqueue_incorrect_review_word() from public, anon, authenticated, service_role;

create trigger enqueue_incorrect_review_word
after insert on public.review_attempts
for each row when (new.correct = false)
execute function public.enqueue_incorrect_review_word();

commit;
