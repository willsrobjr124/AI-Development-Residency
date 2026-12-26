-- Email updates: storage for sign-ups.
-- DRAFT for the version-one build. Not applied to any live database.
-- Only the server may use these tables. Browsers never reach them.

create schema if not exists mailing;
revoke all on schema mailing from public, anon, authenticated;

create table mailing.subscribers (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null unique
                     check (email = lower(btrim(email)) and length(email) between 6 and 254
                            and email ~ '^[^[:space:]@<>",;]+@[^[:space:]@<>",;]+\.[^[:space:]@<>",;]+$'),
  topics             text[] not null
                     check (cardinality(topics) between 1 and 9 and topics <@ array[
                       'scholarships','internships','international',
                       'arts','humanities','social-sciences','communications',
                       'criminal-justice','social-work-education']::text[]),
  status             text not null default 'pending' check (status in ('pending','confirmed')),
  confirm_hash       text unique check (confirm_hash ~ '^[0-9a-f]{64}$'),
  confirm_expires_at timestamptz,
  created_at         timestamptz not null default now(),
  confirmed_at       timestamptz,
  last_sent_at       timestamptz,
  -- Waiting for confirmation means a live code. Confirmed means the code is gone.
  check ((status = 'pending'   and confirm_hash is not null and confirm_expires_at is not null and confirmed_at is null)
      or (status = 'confirmed' and confirm_hash is null     and confirm_expires_at is null     and confirmed_at is not null))
);

-- Counts recent attempts. key_hash is a keyed hash, never a raw address.
create table mailing.attempts (
  key_hash   text not null check (key_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
create index attempts_key_time on mailing.attempts (key_hash, created_at);

-- Row level security with no policies: every row is blocked for anon and authenticated,
-- even if someone later exposes this schema by mistake.
alter table mailing.subscribers enable row level security;
alter table mailing.attempts    enable row level security;
revoke all on all tables in schema mailing from public, anon, authenticated;

-- The server role gets only what the feature needs.
grant usage on schema mailing to service_role;
grant select, insert, update, delete on mailing.subscribers, mailing.attempts to service_role;

-- Confirms once, only while the code is live. Runs with the caller's own rights.
create function mailing.confirm(p_hash text) returns boolean
language sql security invoker set search_path = '' as $$
  with done as (
    update mailing.subscribers
       set status = 'confirmed', confirmed_at = now(), confirm_hash = null, confirm_expires_at = null
     where confirm_hash = p_hash and status = 'pending' and confirm_expires_at > now()
    returning 1)
  select exists (select 1 from done);
$$;

-- Run daily. Deletes unconfirmed sign-ups after their code expires, and old attempt counts.
create function mailing.clean_up() returns void
language sql security invoker set search_path = '' as $$
  delete from mailing.subscribers where status = 'pending' and confirm_expires_at < now();
  delete from mailing.attempts where created_at < now() - interval '24 hours';
$$;

revoke all on all functions in schema mailing from public, anon, authenticated;
grant execute on function mailing.confirm(text), mailing.clean_up() to service_role;
