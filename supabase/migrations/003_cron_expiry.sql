create extension if not exists pg_cron with schema pg_catalog;

-- Every minute: delete chats that have been idle for 5+ minutes.
select cron.schedule(
  'expire-idle-sessions',
  '* * * * *',
  $$ delete from public.sessions where last_active < now() - interval '5 minutes' $$
);

-- You left "grant API access to new tables" unchecked, so give the Edge Function's
-- role access explicitly. Harmless if it already has it.
grant select, insert, update, delete on public.sessions, public.translations to service_role;