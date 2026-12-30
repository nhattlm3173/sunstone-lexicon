begin;

create function public.clean_vocabulary_headword(p_term text)
returns text
language sql
immutable strict parallel safe
set search_path = ''
as $$
  select pg_catalog.btrim(pg_catalog.regexp_replace(normalize(p_term, NFKC), '[[:space:]]+', ' ', 'g'));
$$;

revoke all on function public.clean_vocabulary_headword(text) from public, anon, authenticated, service_role;

create table public.vocabulary_headwords (
  id uuid primary key default gen_random_uuid(),
  term text not null check (length(term) > 0),
  normalized_term text generated always as (pg_catalog.lower(public.clean_vocabulary_headword(term))) stored not null unique
);

alter table public.vocabulary
  add column headword_id uuid references public.vocabulary_headwords(id),
  drop constraint vocabulary_level_check,
  add constraint vocabulary_level_check check (level in ('basic', 'intermediate', 'advanced', 'unrated'));

-- Prefer the first published spelling when existing senses differ only by formatting.
with spellings as (
  select term, public.clean_vocabulary_headword(term) as cleaned, is_published, created_at, id
  from public.vocabulary
)
insert into public.vocabulary_headwords (term)
select distinct on (pg_catalog.lower(cleaned)) coalesce(nullif(cleaned, ''), term)
from spellings
order by pg_catalog.lower(cleaned), is_published desc, created_at, id;

update public.vocabulary as sense
set headword_id = headword.id
from public.vocabulary_headwords as headword
where headword.normalized_term = pg_catalog.lower(public.clean_vocabulary_headword(sense.term));

alter table public.vocabulary alter column headword_id set not null;
create index vocabulary_headword_id_idx on public.vocabulary (headword_id);

alter table public.vocabulary_headwords enable row level security;
revoke all on public.vocabulary_headwords from public, anon, authenticated, service_role;
grant select on public.vocabulary_headwords to authenticated, service_role;

create policy "Signed in users read headwords with published senses"
on public.vocabulary_headwords for select to authenticated
using (exists (
  select 1 from public.vocabulary as sense
  where sense.headword_id = vocabulary_headwords.id and sense.is_published
));

-- Keep legacy CSV upserts working and assign every sense by its normalized spelling.
create function public.assign_vocabulary_headword_id()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_term text := public.clean_vocabulary_headword(new.term);
begin
  select id into new.headword_id
  from public.vocabulary_headwords
  where normalized_term = pg_catalog.lower(v_term);

  if new.headword_id is null then
    insert into public.vocabulary_headwords as headword (term)
    values (coalesce(nullif(v_term, ''), new.term))
    on conflict (normalized_term) do update set term = headword.term
    returning headword.id into new.headword_id;
  end if;

  return new;
end;
$$;

revoke all on function public.assign_vocabulary_headword_id() from public, anon, authenticated, service_role;

create trigger assign_vocabulary_headword_id
before insert or update of term, headword_id on public.vocabulary
for each row execute function public.assign_vocabulary_headword_id();

notify pgrst, 'reload schema';

commit;
