begin;

create table public.vocabulary_confusion_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  prompt_word_id uuid not null references public.vocabulary(id) on delete cascade,
  chosen_word_id uuid not null references public.vocabulary(id) on delete cascade,
  confused_at timestamptz not null default now(),
  primary key (user_id, attempt_id),
  check (prompt_word_id <> chosen_word_id)
);

create index vocabulary_confusion_attempts_prompt_idx
on public.vocabulary_confusion_attempts (prompt_word_id);

create index vocabulary_confusion_attempts_chosen_idx
on public.vocabulary_confusion_attempts (chosen_word_id);

create index vocabulary_published_meaning_idx on public.vocabulary (meaning_vi)
where is_published;

alter table public.vocabulary_confusion_attempts enable row level security;
revoke all on public.vocabulary_confusion_attempts from public, anon, authenticated, service_role;
grant select on public.vocabulary_confusion_attempts to authenticated;

create policy "Users read their own vocabulary confusions"
on public.vocabulary_confusion_attempts for select to authenticated
using ((select auth.uid()) = user_id);

-- Only this RPC can write confusions. It resolves each submitted meaning against published vocabulary.
create function public.record_vocabulary_confusions(p_answers jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if jsonb_typeof(p_answers) is distinct from 'array' then
    raise exception 'Invalid answers' using errcode = '22023';
  end if;

  if jsonb_array_length(p_answers) not between 1 and 500 then
    raise exception 'Invalid answer count' using errcode = '22023';
  end if;

  insert into public.vocabulary_confusion_attempts (user_id, attempt_id, prompt_word_id, chosen_word_id)
  select v_user_id, answer."attemptId", prompt.id, chosen.word_id
  from jsonb_to_recordset(p_answers) as answer("wordId" uuid, "selectedMeaning" text, "attemptId" uuid)
  join public.vocabulary as prompt on prompt.id = answer."wordId" and prompt.is_published
  cross join lateral (
    select min(candidate.id::text)::uuid as word_id
    from public.vocabulary as candidate
    where candidate.is_published and candidate.meaning_vi = answer."selectedMeaning"
    having count(*) = 1
  ) as chosen
  where answer."attemptId" is not null
    and length(answer."selectedMeaning") between 1 and 300
    and answer."selectedMeaning" <> '__incorrect__'
    and answer."selectedMeaning" <> prompt.meaning_vi
  on conflict (user_id, attempt_id) do nothing;
end;
$$;

create function public.list_vocabulary_confusions()
returns table (first_word_id uuid, second_word_id uuid, times_chosen bigint, last_confused_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    least(attempt.prompt_word_id, attempt.chosen_word_id) as first_word_id,
    greatest(attempt.prompt_word_id, attempt.chosen_word_id) as second_word_id,
    count(*) as times_chosen,
    max(attempt.confused_at) as last_confused_at
  from public.vocabulary_confusion_attempts as attempt
  join public.vocabulary as prompt on prompt.id = attempt.prompt_word_id and prompt.is_published
  join public.vocabulary as chosen on chosen.id = attempt.chosen_word_id and chosen.is_published
  where attempt.user_id = (select auth.uid())
  group by 1, 2
  having count(*) >= 2
  order by times_chosen desc, last_confused_at desc, first_word_id, second_word_id
  limit 12;
$$;

revoke all on function public.record_vocabulary_confusions(jsonb) from public, anon, authenticated, service_role;
revoke all on function public.list_vocabulary_confusions() from public, anon, authenticated, service_role;
grant execute on function public.record_vocabulary_confusions(jsonb) to authenticated;
grant execute on function public.list_vocabulary_confusions() to authenticated;

notify pgrst, 'reload schema';

commit;
