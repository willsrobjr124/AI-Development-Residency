-- Switch the career search vectors from openai/text-embedding-3-small (1536)
-- to voyage/voyage-4-lite (1024). Vercel AI Gateway's free tier includes
-- voyage-4-lite but not text-embedding-3-small. No vectors were stored yet.

drop function if exists public.search_careers(extensions.vector, text, integer);
drop index if exists public.career_chunks_embedding_idx;

update public.career_chunks set embedding = null;
alter table public.career_chunks
  alter column embedding type extensions.vector(1024);

create index career_chunks_embedding_idx on public.career_chunks
  using hnsw (embedding extensions.vector_cosine_ops);

create or replace function public.search_careers(
  query_embedding extensions.vector(1024),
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

revoke all on function public.search_careers(extensions.vector, text, integer) from public;
grant execute on function public.search_careers(extensions.vector, text, integer) to anon, authenticated, service_role;
