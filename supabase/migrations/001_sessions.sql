-- One row per chat. Holds ONLY ids + language codes, never messages.
create table public.sessions (
  id             uuid primary key default gen_random_uuid(),
  traveller_lang text not null check (char_length(traveller_lang) between 2 and 8),
  local_lang     text check (local_lang is null or char_length(local_lang) between 2 and 8),
  created_at     timestamptz not null default now(),
  last_active    timestamptz not null default now()
);

create index sessions_last_active_idx on public.sessions (last_active);

-- RLS on with NO policies = clients can't read or write the table directly.
-- All access goes through the functions below.
alter table public.sessions enable row level security;

create or replace function public.create_session(p_lang text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare new_id uuid;
begin
  insert into sessions (traveller_lang) values (p_lang) returning id into new_id;
  return new_id;
end $$;

create or replace function public.get_session(p_id uuid)
returns table (id uuid, traveller_lang text, local_lang text)
language sql
security definer
set search_path = public
stable
as $$
  select s.id, s.traveller_lang, s.local_lang
  from sessions s
  where s.id = p_id;
$$;

-- First scanner wins: only succeeds while local_lang is still empty.
create or replace function public.join_session(p_id uuid, p_lang text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update sessions
     set local_lang = p_lang, last_active = now()
   where id = p_id and local_lang is null;
  return found;
end $$;

create or replace function public.touch_session(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update sessions set last_active = now() where id = p_id;
$$;

create or replace function public.end_session(p_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from sessions where id = p_id;
$$;

-- Only the app's public (anon) role may call these.
revoke all on function public.create_session(text)      from public;
revoke all on function public.get_session(uuid)         from public;
revoke all on function public.join_session(uuid, text)  from public;
revoke all on function public.touch_session(uuid)       from public;
revoke all on function public.end_session(uuid)         from public;

grant execute on function public.create_session(text)      to anon, authenticated;
grant execute on function public.get_session(uuid)         to anon, authenticated;
grant execute on function public.join_session(uuid, text)  to anon, authenticated;
grant execute on function public.touch_session(uuid)       to anon, authenticated;
grant execute on function public.end_session(uuid)         to anon, authenticated;