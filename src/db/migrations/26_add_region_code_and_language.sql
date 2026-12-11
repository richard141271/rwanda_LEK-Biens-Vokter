-- SPEC §5 og §9.2: Region-avdeling av delt database.
-- Additiv og backward-compatible: default 'NO' lar den norske appen være urørt.

-- 1) Bigård er "rot" for region. Alt under (kube → inspeksjon → varroa) arver via bigården.
alter table public.apiaries
  add column if not exists region_code text not null default 'NO';

create index if not exists apiaries_region_idx
  on public.apiaries (region_code);

-- 2) Språkvalg huskes per bruker + aktiv/inaktiv (for brukeradmin, §9.1).
alter table public.profiles
  add column if not exists preferred_language text default 'nb';
alter table public.profiles
  add column if not exists is_active boolean default true;

-- 3) Tilbakemeldinger med auto-oversettelse til norsk.
-- Opprett tabellen hvis den ikke finnes (appen fungerer ut av boksen).
-- MERK: user_id har bevisst INGEN fremmednøkkel til auth.users.
-- På selvhostet Supabase gir FK til auth.users feilen "42501: permission denied for table users".
-- Appen fyller uansett inn user_id fra den innloggede brukeren.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  created_at timestamptz not null default now()
);

alter table public.feedback
  add column if not exists region_code text not null default 'NO';
alter table public.feedback
  add column if not exists original_text text;
alter table public.feedback
  add column if not exists translated_no text;
alter table public.feedback
  add column if not exists source_language text;

create index if not exists feedback_region_idx
  on public.feedback (region_code);

-- Enkel RLS for prototypen: innloggede kan sende inn og lese tilbakemeldinger.
alter table public.feedback enable row level security;
drop policy if exists feedback_insert_authenticated on public.feedback;
create policy feedback_insert_authenticated on public.feedback
  for insert to authenticated with check (true);
drop policy if exists feedback_select_authenticated on public.feedback;
create policy feedback_select_authenticated on public.feedback
  for select to authenticated using (true);
