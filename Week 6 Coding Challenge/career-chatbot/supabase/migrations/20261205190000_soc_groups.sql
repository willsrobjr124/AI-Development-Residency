-- Job groups (6-digit SOC codes).
--
-- BLS reports pay, job outlook and typical education for a whole job group,
-- not for each O*NET career. Before this change, the group's numbers were copied
-- onto every career in it, so 76 groups had the same pay stored 2 to 9 times, and
-- majors linked to careers through a SOC code the database couldn't check.
--
-- Step 1 of 2 (this file) only adds things, so the live app keeps working:
--   * a soc_groups table, filled from the copies already in occupations
--   * real links from occupations and major_occupations to soc_groups
-- Step 2 (the next migration) removes the old copied columns from occupations.

create table public.soc_groups (
  soc_code               text primary key check (soc_code ~ '^\d{2}-\d{4}$'),  -- e.g. '13-1081'
  title                  text not null,        -- the group's name, e.g. 'Logisticians'
  typical_education      text,                 -- BLS typical entry-level education
  median_wage            integer,              -- BLS, whole US dollars per year
  employment_change_pct  numeric(5, 1),        -- BLS projected 10-year change
  career_count           smallint not null check (career_count >= 1)  -- O*NET careers in this group
);

comment on table public.soc_groups is
  'One row per job group (6-digit SOC). BLS pay, outlook and education live here, once per group.';

-- Fill from the copies in occupations. Every group's copies are identical
-- (checked before writing this migration), so max() just picks that value.
-- The group's name is the O*NET career whose code ends in .00, when there is one.
insert into public.soc_groups (soc_code, title, typical_education, median_wage, employment_change_pct, career_count)
select
  o.soc_code,
  coalesce(max(o.title) filter (where o.code = o.soc_code || '.00'), min(o.title)),
  max(o.typical_education),
  max(o.median_wage),
  max(o.employment_change_pct),
  count(*)
from public.occupations o
group by o.soc_code;

alter table public.occupations
  add constraint occupations_soc_code_fkey
  foreign key (soc_code) references public.soc_groups (soc_code);

alter table public.major_occupations
  add constraint major_occupations_soc_code_fkey
  foreign key (soc_code) references public.soc_groups (soc_code) on delete cascade;

-- Read-only for everyone, like every other table.
alter table public.soc_groups enable row level security;
revoke all on public.soc_groups from anon, authenticated;
grant select on public.soc_groups to anon, authenticated;
create policy "Anyone can read" on public.soc_groups for select to anon, authenticated using (true);
