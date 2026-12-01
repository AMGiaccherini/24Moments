-- Calendario dell'Avvento — schema Supabase
-- Esegui questo file nell'SQL Editor del progetto Supabase (una sola volta).
-- Tutte le operazioni dell'app passano da route handler server con SERVICE_ROLE_KEY;
-- le tabelle hanno RLS attivo e nessuna policy per anon/authenticated.

create extension if not exists pgcrypto;

do $$ begin
  create type public.cover_kind as enum ('busta', 'regalo', 'porta');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_kind as enum ('photo', 'audio', 'video');
exception when duplicate_object then null; end $$;

create table if not exists public.calendars (
  id uuid primary key default gen_random_uuid(),
  editor_token_hash text not null unique,
  -- Token editor cifrato: consente il recupero senza cambiarlo.
  editor_token_enc text,
  viewer_token_hash text not null unique,
  -- Link destinataria cifrato: serve al creatore per condividerlo ancora in seguito.
  viewer_token_enc text not null,
  recipient_name text not null check (char_length(recipient_name) between 1 and 60),
  creator_name text not null check (char_length(creator_name) between 1 and 60),
  -- Email del creatore: riceve il link privato per modificare il calendario.
  editor_email text,
  cover public.cover_kind not null default 'porta',
  year integer not null check (year between 2000 and 2100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- I calendari creati prima dell'aggiunta dell'email restano validi.
alter table public.calendars add column if not exists editor_email text;
alter table public.calendars add column if not exists editor_token_enc text;

create table if not exists public.day_contents (
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  day integer not null check (day between 1 and 24),
  content_text text,
  gift jsonb,
  link jsonb,
  updated_at timestamptz not null default now(),
  primary key (calendar_id, day)
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  day integer not null check (day between 1 and 24),
  kind public.media_kind not null,
  storage_path text not null unique,
  content_type text not null,
  size_bytes bigint not null,
  uploaded boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists media_by_day on public.media (calendar_id, day, kind);

create table if not exists public.openings (
  calendar_id uuid not null references public.calendars(id) on delete cascade,
  day integer not null check (day between 1 and 24),
  opened_at timestamptz not null default now(),
  primary key (calendar_id, day)
);

alter table public.calendars enable row level security;
alter table public.day_contents enable row level security;
alter table public.media enable row level security;
alter table public.openings enable row level security;

-- Prenotazione atomica di uno slot multimediale: il limite per tipo viene
-- applicato anche ai caricamenti non ancora confermati.
create or replace function public.reserve_media(
  p_calendar_id uuid,
  p_day integer,
  p_kind public.media_kind,
  p_storage_path text,
  p_content_type text,
  p_size_bytes bigint
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
  v_limit integer;
  v_id uuid;
begin
  v_limit := case p_kind when 'photo' then 3 else 1 end;

  select count(*) into v_count
  from public.media
  where calendar_id = p_calendar_id and day = p_day and kind = p_kind;

  if v_count >= v_limit then
    raise exception 'LIMIT_REACHED' using errcode = '23514';
  end if;

  insert into public.media (calendar_id, day, kind, storage_path, content_type, size_bytes)
  values (p_calendar_id, p_day, p_kind, p_storage_path, p_content_type, p_size_bytes)
  returning id into v_id;

  return v_id;
end;
$$;

revoke all on function public.reserve_media(uuid, integer, public.media_kind, text, text, bigint) from public, anon, authenticated;
grant execute on function public.reserve_media(uuid, integer, public.media_kind, text, text, bigint) to service_role;

-- Bucket privato: i file sono raggiungibili solo tramite URL firmate generate lato server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'momenti',
  'momenti',
  false,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/ogg',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
