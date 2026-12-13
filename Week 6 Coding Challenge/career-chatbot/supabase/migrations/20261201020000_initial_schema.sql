-- Career Pathways Chatbot: initial schema.
-- Every table holds public reference data (careers, majors, programs, guides).
-- Nothing about users is stored. The public can only read; only the loading
-- script (run by the owner with a secret key) writes.

create extension if not exists vector with schema extensions;

-- 1. Where every fact comes from --------------------------------------------
create table public.sources (
  id            text primary key,              -- e.g. 'onet', 'cip_soc', 'bls_ep'
  name          text not null,
  version       text,                          -- e.g. 'O*NET 31.0 Database'
  url           text not null,
  license       text not null,
  credit        text not null,                 -- the credit line shown in the app
  downloaded_on date
);

-- 2. Careers (O*NET + BLS) ---------------------------------------------------
create table public.job_zones (
  zone        smallint primary key check (zone between 1 and 5),
  name        text not null,                   -- e.g. 'Some Preparation Needed'
  experience  text,
  education   text,
  training    text,
  examples    text
);

create table public.occupations (
  code                   text primary key,     -- O*NET-SOC code, e.g. '29-1141.00'
  soc_code               text not null,        -- 6-digit SOC, e.g. '29-1141' (joins to majors)
  title                  text not null,
  description            text not null,
  job_zone               smallint references public.job_zones (zone),
  typical_education      text,                 -- BLS typical entry-level education
  median_wage            integer,              -- BLS, whole US dollars per year
  employment_change_pct  numeric(5, 1),        -- BLS projected 10-year change
  outlook                text,                 -- plain-language outlook label
  source_ids             text[] not null default '{onet}'
);
create index occupations_soc_code_idx on public.occupations (soc_code);

create table public.occupation_titles (
  id               bigint generated always as identity primary key,
  occupation_code  text not null references public.occupations (code) on delete cascade,
  title            text not null
);
create index occupation_titles_code_idx on public.occupation_titles (occupation_code);

create table public.occupation_tasks (
  id               bigint generated always as identity primary key,
  occupation_code  text not null references public.occupations (code) on delete cascade,
  task             text not null,
  rank             smallint not null           -- 1 = most important
);
create index occupation_tasks_code_idx on public.occupation_tasks (occupation_code);

create table public.occupation_skills (
  id               bigint generated always as identity primary key,
  occupation_code  text not null references public.occupations (code) on delete cascade,
  kind             text not null check (kind in ('skill', 'knowledge')),
  element_id       text not null,              -- O*NET element ID, e.g. '2.A.1.a'
  name             text not null,
  importance       numeric(4, 2) not null,     -- O*NET importance, 1 to 5
  rank             smallint not null
);
create index occupation_skills_code_idx on public.occupation_skills (occupation_code);
create index occupation_skills_element_idx on public.occupation_skills (element_id);

create table public.occupation_interests (
  occupation_code  text not null references public.occupations (code) on delete cascade,
  interest         text not null check (interest in
                     ('Realistic', 'Investigative', 'Artistic', 'Social', 'Enterprising', 'Conventional')),
  score            numeric(4, 2) not null,     -- O*NET occupational interest, 1 to 7
  primary key (occupation_code, interest)
);

create table public.related_occupations (
  occupation_code  text not null references public.occupations (code) on delete cascade,
  related_code     text not null references public.occupations (code) on delete cascade,
  rank             smallint not null,
  primary key (occupation_code, related_code)
);

-- 3. Majors (CIP 2020 to SOC 2018 crosswalk) ---------------------------------
create table public.majors (
  cip_code     text primary key,               -- 6-digit CIP, e.g. '51.3801'
  title        text not null,
  description  text
);

create table public.major_occupations (
  cip_code  text not null references public.majors (cip_code) on delete cascade,
  soc_code  text not null,                     -- joins to occupations.soc_code
  primary key (cip_code, soc_code)
);
create index major_occupations_soc_idx on public.major_occupations (soc_code);

-- 4. Human help: the checked nonprofit list and step-by-step guides ----------
create table public.programs (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  organization  text not null,
  description   text not null,                 -- plain language, written by us
  audiences     text[] not null check (audiences <@ array['no_guidance', 'undecided_student', 'career_switcher']),
  offers        text[] not null default '{}',  -- e.g. {'job training', 'college advising'}
  cost          text not null,                 -- e.g. 'Free'
  area          text not null default 'National',
  url           text not null,
  last_checked  date not null,                 -- the day a person read the program page
  checked_by    text not null,
  active        boolean not null default true
);

create table public.guides (
  slug          text primary key,              -- e.g. 'apply-for-financial-aid'
  title         text not null,
  audiences     text[] not null check (audiences <@ array['no_guidance', 'undecided_student', 'career_switcher']),
  steps         jsonb not null,                -- [{ "text": "...", "source_url": "..." }]
  last_checked  date not null
);

-- 5. Search by meaning and by name -------------------------------------------
create table public.career_chunks (
  occupation_code  text primary key references public.occupations (code) on delete cascade,
  content          text not null,              -- title, other titles, description, tasks, skills
  embedding        extensions.vector(1536),    -- openai/text-embedding-3-small
  fts              tsvector generated always as (to_tsvector('english', content)) stored
);
create index career_chunks_embedding_idx on public.career_chunks
  using hnsw (embedding extensions.vector_cosine_ops);
create index career_chunks_fts_idx on public.career_chunks using gin (fts);

-- Hybrid search: meaning (vector) + exact words (full text), merged with
-- reciprocal rank fusion. Runs with the caller's rights, so RLS applies.
create or replace function public.search_careers(
  query_embedding extensions.vector(1536),
  query_text      text,
  match_count     integer default 5
)
returns table (occupation_code text, title text, score double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  with semantic as (
    select c.occupation_code,
           row_number() over (order by c.embedding operator(extensions.<=>) query_embedding) as rank_ix
    from public.career_chunks c
    where c.embedding is not null
    order by c.embedding operator(extensions.<=>) query_embedding
    limit least(match_count, 20) * 2
  ),
  keyword as (
    select c.occupation_code,
           row_number() over (
             order by ts_rank_cd(c.fts, websearch_to_tsquery('english', query_text)) desc
           ) as rank_ix
    from public.career_chunks c
    where c.fts @@ websearch_to_tsquery('english', query_text)
    order by ts_rank_cd(c.fts, websearch_to_tsquery('english', query_text)) desc
    limit least(match_count, 20) * 2
  )
  select o.code,
         o.title,
         (coalesce(1.0 / (60 + s.rank_ix), 0) + coalesce(1.0 / (60 + k.rank_ix), 0))::double precision as score
  from semantic s
  full outer join keyword k on k.occupation_code = s.occupation_code
  join public.occupations o on o.code = coalesce(s.occupation_code, k.occupation_code)
  order by score desc
  limit least(match_count, 20);
$$;

-- 6. Security: read-only for everyone ----------------------------------------
-- Supabase's default privileges give anon and authenticated full table access,
-- so take writes away explicitly, then allow reading only.
do $$
declare t text;
begin
  foreach t in array array[
    'sources', 'job_zones', 'occupations', 'occupation_titles', 'occupation_tasks',
    'occupation_skills', 'occupation_interests', 'related_occupations', 'majors',
    'major_occupations', 'programs', 'guides', 'career_chunks'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    if t = 'programs' then
      execute format(
        'create policy "Anyone can read active programs" on public.%I for select to anon, authenticated using (active)', t);
    else
      execute format(
        'create policy "Anyone can read" on public.%I for select to anon, authenticated using (true)', t);
    end if;
  end loop;
end $$;

revoke all on function public.search_careers(extensions.vector, text, integer) from public;
grant execute on function public.search_careers(extensions.vector, text, integer) to anon, authenticated, service_role;
