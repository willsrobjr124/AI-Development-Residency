-- Job groups, step 2 of 2.
--
-- Pay, job growth and typical education now live once per job group in
-- soc_groups (see 20261205190000_soc_groups.sql), and the app and the data
-- loader read and write them there. Remove the old copies from occupations.
-- "outlook" was never filled in, so it goes too.
--
-- Apply only after the app version that reads soc_groups is live.

alter table public.occupations
  drop column typical_education,
  drop column median_wage,
  drop column employment_change_pct,
  drop column outlook;
