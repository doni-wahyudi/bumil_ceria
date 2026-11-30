-- ====================================================================
-- BumpBuddy - Supabase Production Database Schema
-- Run this SQL in your Supabase SQL Editor (Dashboard > SQL Editor)
-- ====================================================================

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- 1. Profiles Table
create table if not exists public.profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null unique,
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
  updated_at timestamptz default now()
);

-- 2. Weekly Checklist Completions
create table if not exists public.checklist_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  item_id text not null,
  completed_at timestamptz default now(),
  unique(user_id, item_id)
);

-- 3. USG Milestone Status
create table if not exists public.usg_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  usg_id text not null,
  completed_at timestamptz default now(),
  unique(user_id, usg_id)
);

-- 4. Hospital Bag Completions
create table if not exists public.hospital_bag_completions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  item_id text not null,
  packed_at timestamptz default now(),
  unique(user_id, item_id)
);

-- 5. Custom Hospital Bag Items
create table if not exists public.custom_bag_items (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  category text not null check (category in ('mama', 'baby', 'papa')),
  title text not null,
  created_at timestamptz default now()
);

-- 6. Doctor Visits Log
create table if not exists public.doctor_visits (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date date not null,
  week integer not null,
  blood_pressure text,
  mother_weight text,
  baby_weight text,
  doctor_notes text,
  doctor_name text,
  created_at timestamptz default now()
);

-- 7. Questions for Doctor (Tanya Dokter)
create table if not exists public.doctor_questions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  text text not null,
  is_answered boolean default false,
  note text default '',
  created_at timestamptz default now()
);

-- 8. Daily Hydration & Vitamin Logs
create table if not exists public.daily_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date date not null,
  water_glasses integer default 0,
  took_vitamin boolean default false,
  updated_at timestamptz default now(),
  unique(user_id, date)
);

-- 9. Cardiff Kick Counter Sessions
create table if not exists public.kick_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date date not null,
  kicks integer not null default 10,
  duration_seconds integer default 0,
  notes text default '',
  created_at timestamptz default now()
);

-- 10. Contraction Timer Records (5-1-1)
create table if not exists public.contraction_records (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  start_time timestamptz not null,
  duration_seconds integer not null,
  interval_minutes numeric(5,2),
  intensity text default 'sedang',
  created_at timestamptz default now()
);

-- 11. Labor Savings Budget
create table if not exists public.labor_budget (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null unique,
  current_savings numeric(12,2) default 0,
  target_override numeric(12,2),
  updated_at timestamptz default now()
);

-- 12. USG Progress & Fetal Biometry Records
create table if not exists public.usg_records (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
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

-- 13. Maternal Vitals & Health Indicators (Buku KIA)
create table if not exists public.maternal_vitals (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date date not null,
  week integer not null,
  systolic integer,          -- Tensi Sistolik (mmHg)
  diastolic integer,         -- Tensi Diastolik (mmHg)
  weight numeric(5,2),       -- Berat Badan Ibu (kg)
  lila numeric(5,2),         -- Lingkar Lengan Atas (cm) - Standar KIA ≥23.5cm
  hemoglobin numeric(4,2),   -- Kadar Hb (g/dL) - Standar KIA ≥11.0g/dL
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

-- 15. Pregnancy Journal & Prayer Recap (Catatan Bumil)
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

-- ====================================================================
-- Indices for High Performance
-- ====================================================================
create index if not exists idx_profiles_user on public.profiles(user_id);
create index if not exists idx_checklist_user on public.checklist_completions(user_id);
create index if not exists idx_usg_user on public.usg_completions(user_id);
create index if not exists idx_hbag_user on public.hospital_bag_completions(user_id);
create index if not exists idx_custom_bag_user on public.custom_bag_items(user_id);
create index if not exists idx_doctor_visits_user on public.doctor_visits(user_id);
create index if not exists idx_doctor_questions_user on public.doctor_questions(user_id);
create index if not exists idx_daily_logs_user on public.daily_logs(user_id, date);
create index if not exists idx_kick_sessions_user on public.kick_sessions(user_id);
create index if not exists idx_contraction_records_user on public.contraction_records(user_id);
create index if not exists idx_labor_budget_user on public.labor_budget(user_id);
create index if not exists idx_usg_records_user on public.usg_records(user_id, date);
create index if not exists idx_maternal_vitals_user on public.maternal_vitals(user_id, date);
create index if not exists idx_islamic_progress_user on public.islamic_progress(user_id, pregnancy_id);
create index if not exists idx_pregnancy_journals_user on public.pregnancy_journals(user_id, pregnancy_id, date);

-- ====================================================================
-- Row Level Security (RLS) & Explicit Data API Grants
-- Scoped by authenticated auth.uid() OR anonymous device prefix 'user_%'
-- ====================================================================
grant usage on schema public to anon, authenticated;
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
  public.pregnancy_journals
  to anon, authenticated;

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

-- Scoped ownership policies with cached (select auth.uid()) initplan
create policy "Scoped access on profiles" on public.profiles
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on checklist_completions" on public.checklist_completions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on usg_completions" on public.usg_completions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on hospital_bag_completions" on public.hospital_bag_completions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on custom_bag_items" on public.custom_bag_items
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on doctor_visits" on public.doctor_visits
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on doctor_questions" on public.doctor_questions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on daily_logs" on public.daily_logs
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on kick_sessions" on public.kick_sessions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on contraction_records" on public.contraction_records
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on labor_budget" on public.labor_budget
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on usg_records" on public.usg_records
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on maternal_vitals" on public.maternal_vitals
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on islamic_progress" on public.islamic_progress
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

create policy "Scoped access on pregnancy_journals" on public.pregnancy_journals
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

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
  for select to authenticated, anon
  using (
    bucket_id = 'usg-scans'
    and (
      ((select auth.uid()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text)
      or ((select auth.uid()) is null and left((storage.foldername(name))[1], 5) = 'user_')
    )
  );

drop policy if exists "usg_scans_insert" on storage.objects;
create policy "usg_scans_insert" on storage.objects
  for insert to authenticated, anon
  with check (
    bucket_id = 'usg-scans'
    and (
      ((select auth.uid()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text)
      or ((select auth.uid()) is null and left((storage.foldername(name))[1], 5) = 'user_')
    )
  );

drop policy if exists "usg_scans_update" on storage.objects;
create policy "usg_scans_update" on storage.objects
  for update to authenticated, anon
  using (
    bucket_id = 'usg-scans'
    and (
      ((select auth.uid()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text)
      or ((select auth.uid()) is null and left((storage.foldername(name))[1], 5) = 'user_')
    )
  )
  with check (
    bucket_id = 'usg-scans'
    and (
      ((select auth.uid()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text)
      or ((select auth.uid()) is null and left((storage.foldername(name))[1], 5) = 'user_')
    )
  );

drop policy if exists "usg_scans_delete" on storage.objects;
create policy "usg_scans_delete" on storage.objects
  for delete to authenticated, anon
  using (
    bucket_id = 'usg-scans'
    and (
      ((select auth.uid()) is not null and (storage.foldername(name))[1] = (select auth.uid())::text)
      or ((select auth.uid()) is null and left((storage.foldername(name))[1], 5) = 'user_')
    )
  );
