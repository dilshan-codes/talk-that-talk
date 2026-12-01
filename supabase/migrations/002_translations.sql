create table public.translations (
  id              bigint generated always as identity primary key,
  source_lang     text not null,
  target_lang     text not null,
  source_text     text not null,   -- normalised, see normalize.ts
  translated_text text not null,
  engine          text not null check (engine in ('seed','mymemory','nllb','gemini')),
  hits            integer not null default 0,
  created_at      timestamptz not null default now(),
  last_used_at    timestamptz not null default now(),
  unique (source_lang, target_lang, source_text)
);

create index translations_last_used_idx on public.translations (last_used_at);

-- Locked down: only the Edge Function (service role) touches this table.
alter table public.translations enable row level security;

-- Read + count a hit in one atomic step.
create or replace function public.cache_lookup(p_src text, p_tgt text, p_text text)
returns table (translated_text text, engine text)
language sql
security definer
set search_path = public
as $$
  update translations
     set hits = hits + 1, last_used_at = now()
   where source_lang = p_src and target_lang = p_tgt and source_text = p_text
  returning translated_text, engine;
$$;

revoke all on function public.cache_lookup(text, text, text) from public, anon, authenticated;
grant execute on function public.cache_lookup(text, text, text) to service_role;