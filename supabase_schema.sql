-- ====================================================================
-- Bumil Ceria (BumpBuddy) - Supabase Production Database Schema (v1.1)
-- Run this SQL in your Supabase SQL Editor for a FRESH database setup.
-- For an existing database, run supabase_migration_update.sql instead.
-- ====================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Per Pregnancy)
create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  mama_name text not null default 'Mama',
  papa_name text not null default 'Papa',
  child_number integer default 1,
  baby_nickname text default '',
  pregnancies_meta jsonb default '[]'::jsonb,
  hpht date not null,
  insurance_type text default 'bpjs',
  hospital_name text,
  hospital_address text,
  doctor_name text,
  papa_whatsapp text,
  p4k_data jsonb default '{}'::jsonb,
  clinical_context jsonb default '{}'::jsonb,
  height_cm numeric(5,1),
  pre_pregnancy_weight numeric(5,1),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

-- 2. Weekly Checklist Completions (Per Pregnancy)
create table if not exists public.checklist_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  item_id text not null,
  completed_at timestamptz default now(),
  unique(user_id, pregnancy_id, item_id)
);

-- 3. USG Milestone Status (Per Pregnancy)
create table if not exists public.usg_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  usg_id text not null,
  completed_at timestamptz default now(),
  unique(user_id, pregnancy_id, usg_id)
);

-- 4. Hospital Bag Completions (Per Pregnancy)
create table if not exists public.hospital_bag_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  item_id text not null,
  packed_at timestamptz default now(),
  unique(user_id, pregnancy_id, item_id)
);

-- 5. Custom Hospital Bag Items (Per Pregnancy)
create table if not exists public.custom_bag_items (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  category text not null check (category in ('mama', 'baby', 'papa')),
  title text not null,
  qty text default '1 buah',
  created_at timestamptz default now()
);

-- 6. Doctor Visits Log (Legacy, Per Pregnancy)
create table if not exists public.doctor_visits (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  week integer not null,
  blood_pressure text,
  mother_weight text,
  baby_weight text,
  doctor_notes text,
  doctor_name text,
  created_at timestamptz default now()
);

-- 7. Questions for Doctor (Tanya Dokter, Per Pregnancy)
create table if not exists public.doctor_questions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  text text not null,
  is_answered boolean default false,
  note text default '',
  created_at timestamptz default now()
);

-- 8. Daily Hydration & Vitamin Logs (Per Pregnancy)
create table if not exists public.daily_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  water_glasses integer default 0,
  took_vitamin boolean default false,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id, date)
);

-- 9. Cardiff Kick Counter Sessions (Per Pregnancy)
create table if not exists public.kick_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  kicks integer not null default 10,
  duration_seconds integer default 0,
  notes text default '',
  created_at timestamptz default now()
);

-- 10. Contraction Timer Records 5-1-1 (Per Pregnancy)
create table if not exists public.contraction_records (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  start_time timestamptz not null,
  duration_seconds integer not null,
  interval_minutes numeric(5,2),
  intensity text default 'sedang',
  created_at timestamptz default now()
);

-- 11. Labor Savings Budget (Per Pregnancy)
create table if not exists public.labor_budget (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  current_savings numeric(12,2) default 0,
  target_override numeric(12,2),
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

-- 12. USG Progress & Fetal Biometry Records (Per Pregnancy)
create table if not exists public.usg_records (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  week integer not null,
  doctor_name text,
  clinic_name text,
  crl numeric(6,2),          -- Crown-Rump Length (mm)
  bpd numeric(6,2),          -- Biparietal Diameter (mm)
  hc numeric(6,2),           -- Head Circumference (mm)
  ac numeric(6,2),           -- Abdominal Circumference (mm)
  fl numeric(6,2),           -- Femur Length (mm)
  efw integer,               -- Estimated Fetal Weight / TBJ (gram)
  djj integer,               -- Denyut Jantung Janin / FHR (bpm)
  afi numeric(5,2),          -- Amniotic Fluid Index (cm)
  placenta text,             -- Letak & Maturitas Plasenta
  placenta_grade text,       -- Grade Maturitas Plasenta (0-III)
  presentation text,         -- Presentasi / Posisi Janin
  gender text,               -- Jenis Kelamin
  ga_usg_weeks integer,      -- Usia Kehamilan versi USG (minggu)
  ga_usg_days integer,       -- Sisa hari GA USG (0-6)
  edd_usg date,              -- HPL versi USG
  image_path text,           -- Path gambar WebP di bucket usg-scans
  ai_summary text,           -- Ringkasan interpretasi AI (opsional)
  notes text,                -- Catatan Tambahan Dokter
  created_at timestamptz default now()
);

-- 13. Maternal Vitals & Health Indicators (Buku KIA, Per Pregnancy)
create table if not exists public.maternal_vitals (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  week integer not null,
  systolic integer,          -- Tensi Sistolik (mmHg)
  diastolic integer,         -- Tensi Diastolik (mmHg)
  weight numeric(5,2),       -- Berat Badan Ibu (kg)
  lila numeric(5,2),         -- Lingkar Lengan Atas (cm) - Standar KIA >=23.5cm
  hemoglobin numeric(4,2),   -- Kadar Hb (g/dL) - Standar KIA >=11.0g/dL
  blood_sugar integer,       -- Gula Darah Sewaktu (mg/dL)
  symptoms text,             -- Keluhan Fisik
  notes text,                -- Catatan Khusus
  created_at timestamptz default now()
);

-- 14. Islamic Daily Targets & Library Checklist (Per Pregnancy)
create table if not exists public.islamic_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  daily_logs jsonb default '{}'::jsonb,
  library_done jsonb default '[]'::jsonb,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

-- 15. Pregnancy Journal & Prayer Recap (Catatan Bumil, Per Pregnancy)
create table if not exists public.pregnancy_journals (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  date date not null,
  week integer not null,
  day integer default 0,
  trimester integer default 1,
  mood text default 'tenang',
  title text default '',
  content text not null,
  gratitude text default '',
  prayer text default '',
  created_at timestamptz default now()
);

-- 16. Supplement Reminders & Logs (Per Pregnancy)
create table if not exists public.supplement_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  daily_logs jsonb default '{}'::jsonb,
  settings jsonb default '{}'::jsonb,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

-- 17. Pregnancy Enhancements (Symptoms, Birth Plan, Papa Missions, Postpartum, Custom Providers)
create table if not exists public.pregnancy_enhancements (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  symptom_logs jsonb default '[]'::jsonb,
  birth_plan jsonb default '{}'::jsonb,
  papa_missions jsonb default '{}'::jsonb,
  postpartum_data jsonb default '{}'::jsonb,
  custom_providers jsonb default '[]'::jsonb,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

-- ====================================================================
-- Indices for High Performance
-- ====================================================================
create index if not exists idx_profiles_user_preg on public.profiles(user_id, pregnancy_id);
create index if not exists idx_checklist_user_preg on public.checklist_completions(user_id, pregnancy_id);
create index if not exists idx_usg_user_preg on public.usg_completions(user_id, pregnancy_id);
create index if not exists idx_hbag_user_preg on public.hospital_bag_completions(user_id, pregnancy_id);
create index if not exists idx_custom_bag_user_preg on public.custom_bag_items(user_id, pregnancy_id);
create index if not exists idx_doctor_visits_user_preg on public.doctor_visits(user_id, pregnancy_id);
create index if not exists idx_doctor_questions_user_preg on public.doctor_questions(user_id, pregnancy_id);
create index if not exists idx_daily_logs_user_preg on public.daily_logs(user_id, pregnancy_id, date);
create index if not exists idx_kick_sessions_user_preg on public.kick_sessions(user_id, pregnancy_id);
create index if not exists idx_contraction_records_user_preg on public.contraction_records(user_id, pregnancy_id);
create index if not exists idx_labor_budget_user_preg on public.labor_budget(user_id, pregnancy_id);
create index if not exists idx_usg_records_user_preg on public.usg_records(user_id, pregnancy_id, date);
create index if not exists idx_maternal_vitals_user_preg on public.maternal_vitals(user_id, pregnancy_id, date);
create index if not exists idx_islamic_progress_user on public.islamic_progress(user_id, pregnancy_id);
create index if not exists idx_pregnancy_journals_user on public.pregnancy_journals(user_id, pregnancy_id, date);
create index if not exists idx_supplement_progress_user on public.supplement_progress(user_id, pregnancy_id);
create index if not exists idx_pregnancy_enhancements_user on public.pregnancy_enhancements(user_id, pregnancy_id);

-- ====================================================================
-- Row Level Security (RLS) & Strict Authenticated Owner Access
-- Guest mode is strictly local (localStorage/IndexedDB); cloud sync requires login.
-- ====================================================================
revoke all on
  public.profiles,
  public.checklist_completions,
  public.usg_completions,
  public.hospital_bag_completions,
  public.custom_bag_items,
  public.doctor_visits,
  public.doctor_questions,
  public.daily_logs,
  public.kick_sessions,
  public.contraction_records,
  public.labor_budget,
  public.usg_records,
  public.maternal_vitals,
  public.islamic_progress,
  public.pregnancy_journals,
  public.supplement_progress,
  public.pregnancy_enhancements
  from anon;

grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles,
  public.checklist_completions,
  public.usg_completions,
  public.hospital_bag_completions,
  public.custom_bag_items,
  public.doctor_visits,
  public.doctor_questions,
  public.daily_logs,
  public.kick_sessions,
  public.contraction_records,
  public.labor_budget,
  public.usg_records,
  public.maternal_vitals,
  public.islamic_progress,
  public.pregnancy_journals,
  public.supplement_progress,
  public.pregnancy_enhancements
  to authenticated;

alter table public.profiles enable row level security;
alter table public.checklist_completions enable row level security;
alter table public.usg_completions enable row level security;
alter table public.hospital_bag_completions enable row level security;
alter table public.custom_bag_items enable row level security;
alter table public.doctor_visits enable row level security;
alter table public.doctor_questions enable row level security;
alter table public.daily_logs enable row level security;
alter table public.kick_sessions enable row level security;
alter table public.contraction_records enable row level security;
alter table public.labor_budget enable row level security;
alter table public.usg_records enable row level security;
alter table public.maternal_vitals enable row level security;
alter table public.islamic_progress enable row level security;
alter table public.pregnancy_journals enable row level security;
alter table public.supplement_progress enable row level security;
alter table public.pregnancy_enhancements enable row level security;

create policy "Authenticated owner access on profiles" on public.profiles
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on checklist_completions" on public.checklist_completions
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on usg_completions" on public.usg_completions
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on hospital_bag_completions" on public.hospital_bag_completions
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on custom_bag_items" on public.custom_bag_items
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on doctor_visits" on public.doctor_visits
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on doctor_questions" on public.doctor_questions
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on daily_logs" on public.daily_logs
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on kick_sessions" on public.kick_sessions
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on contraction_records" on public.contraction_records
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on labor_budget" on public.labor_budget
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on usg_records" on public.usg_records
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on maternal_vitals" on public.maternal_vitals
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on islamic_progress" on public.islamic_progress
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on pregnancy_journals" on public.pregnancy_journals
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on supplement_progress" on public.supplement_progress
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

create policy "Authenticated owner access on pregnancy_enhancements" on public.pregnancy_enhancements
  for all to authenticated
  using ((select auth.uid())::text = user_id)
  with check ((select auth.uid())::text = user_id);

-- ====================================================================
-- Private Storage Bucket & RLS for Compressed USG Scans (WebP)
-- ====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('usg-scans', 'usg-scans', false, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "usg_scans_select" on storage.objects;
create policy "usg_scans_select" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'usg-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "usg_scans_insert" on storage.objects;
create policy "usg_scans_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'usg-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "usg_scans_update" on storage.objects;
create policy "usg_scans_update" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'usg-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'usg-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "usg_scans_delete" on storage.objects;
create policy "usg_scans_delete" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'usg-scans'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
