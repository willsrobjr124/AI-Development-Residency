-- Two read-only search helpers for the app. Both run with the caller's rights
-- (RLS applies) and need no AI, so they keep working when the AI Gateway is busy.

-- 1. Word-only career search: the fallback when meaning vectors can't be made.
create or replace function public.search_careers_text(
  query_text  text,
  match_count integer default 5
)
returns table (occupation_code text, title text, score double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.occupation_code,
         o.title,
         ts_rank_cd(c.fts, websearch_to_tsquery('english', query_text))::double precision as score
  from public.career_chunks c
  join public.occupations o on o.code = c.occupation_code
  where c.fts @@ websearch_to_tsquery('english', query_text)
  order by score desc
  limit least(match_count, 20);
$$;

-- 2. Careers ranked by "This or that?" interest picks (O*NET interest scores).
--    Catch-all "All Other" careers are skipped because they have little data.
create or replace function public.careers_by_interests(
  interest_types text[],
  match_count    integer default 3
)
returns table (occupation_code text, title text, score double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select o.code, o.title, sum(i.score)::double precision as score
  from public.occupation_interests i
  join public.occupations o on o.code = i.occupation_code
  where i.interest = any (interest_types)
    and o.title not ilike '%all other%'
  group by o.code, o.title
  order by score desc
  limit least(match_count, 20);
$$;

revoke all on function public.search_careers_text(text, integer) from public;
revoke all on function public.careers_by_interests(text[], integer) from public;
grant execute on function public.search_careers_text(text, integer) to anon, authenticated, service_role;
grant execute on function public.careers_by_interests(text[], integer) to anon, authenticated, service_role;
