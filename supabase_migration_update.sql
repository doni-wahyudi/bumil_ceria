-- ====================================================================
-- BUMIL CERIA - SUPABASE MIGRATION UPDATE
-- Jalankan query ini di SQL Editor Supabase Dashboard Anda.
-- Query ini HANYA mencakup 5 tabel baru dan pengaturannya:
-- 1. kick_sessions (Hitung Tendangan Janin)
-- 2. contraction_records (Pencatat Kontraksi 5-1-1)
-- 3. labor_budget (Simulasi & Tabungan Persalinan)
-- 4. usg_records (Pencatatan Biometri USG Janin)
-- 5. maternal_vitals (Tanda Vital & Kesehatan Ibu - Buku KIA)
-- ====================================================================

-- 1. Tabel Hitung Tendangan Janin (Cardiff Kick Counter)
create table if not exists public.kick_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  date date not null,
  kicks integer not null default 10,
  duration_seconds integer default 0,
  notes text default '',
  created_at timestamptz default now()
);

-- 2. Tabel Pencatat Kontraksi (5-1-1 Rule)
create table if not exists public.contraction_records (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  start_time timestamptz not null,
  duration_seconds integer not null,
  interval_minutes numeric(5,2),
  intensity text default 'sedang',
  created_at timestamptz default now()
);

-- 3. Tabel Tabungan & Target Biaya Persalinan
create table if not exists public.labor_budget (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null unique,
  current_savings numeric(12,2) default 0,
  target_override numeric(12,2),
  updated_at timestamptz default now()
);

-- 4. Tabel Perkembangan USG & Biometri Janin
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
  gender text,               -- Jenis Kelamin
  notes text,                -- Catatan Tambahan Dokter
  created_at timestamptz default now()
);

-- 5. Tabel Tanda Vital & Kondisi Kesehatan Ibu (Standar Buku KIA)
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
  notes text,                -- Catatan Khusus Bidan/Dokter
  created_at timestamptz default now()
);

-- ====================================================================
-- Indices (Indeks Performa Pencarian Cepat)
-- ====================================================================
create index if not exists idx_kick_sessions_user on public.kick_sessions(user_id);
create index if not exists idx_contraction_records_user on public.contraction_records(user_id);
create index if not exists idx_labor_budget_user on public.labor_budget(user_id);
create index if not exists idx_usg_records_user on public.usg_records(user_id, date);
create index if not exists idx_maternal_vitals_user on public.maternal_vitals(user_id, date);

-- ====================================================================
-- Row Level Security (RLS) & Explicit Data API Grants
-- ====================================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.kick_sessions,
  public.contraction_records,
  public.labor_budget,
  public.usg_records,
  public.maternal_vitals
  to anon, authenticated;

alter table public.kick_sessions enable row level security;
alter table public.contraction_records enable row level security;
alter table public.labor_budget enable row level security;
alter table public.usg_records enable row level security;
alter table public.maternal_vitals enable row level security;

-- ====================================================================
-- Policies (Scoped client sync with cached initplan auth.uid())
-- ====================================================================
drop policy if exists "Allow all operations for anon client on kick_sessions" on public.kick_sessions;
drop policy if exists "Scoped access on kick_sessions" on public.kick_sessions;
create policy "Scoped access on kick_sessions" on public.kick_sessions
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

drop policy if exists "Allow all operations for anon client on contraction_records" on public.contraction_records;
drop policy if exists "Scoped access on contraction_records" on public.contraction_records;
create policy "Scoped access on contraction_records" on public.contraction_records
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

drop policy if exists "Allow all operations for anon client on labor_budget" on public.labor_budget;
drop policy if exists "Scoped access on labor_budget" on public.labor_budget;
create policy "Scoped access on labor_budget" on public.labor_budget
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

drop policy if exists "Allow all operations for anon client on usg_records" on public.usg_records;
drop policy if exists "Scoped access on usg_records" on public.usg_records;
create policy "Scoped access on usg_records" on public.usg_records
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

drop policy if exists "Allow all operations for anon client on maternal_vitals" on public.maternal_vitals;
drop policy if exists "Scoped access on maternal_vitals" on public.maternal_vitals;
create policy "Scoped access on maternal_vitals" on public.maternal_vitals
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

-- ====================================================================
-- 6. Tambahan Kolom IMT Pra-Hamil & Kartu P4K pada Tabel Profiles
-- ====================================================================
alter table public.profiles add column if not exists height_cm numeric(5,1);
alter table public.profiles add column if not exists pre_pregnancy_weight numeric(5,1);
alter table public.profiles add column if not exists papa_whatsapp text;
alter table public.profiles add column if not exists p4k_data jsonb default '{}'::jsonb;
alter table public.profiles add column if not exists clinical_context jsonb default '{}'::jsonb;

-- ====================================================================
-- 7. Tambahan Kolom Biometri Lanjutan & Foto WebP USG Janin
-- ====================================================================
alter table public.usg_records add column if not exists image_path text;
alter table public.usg_records add column if not exists ga_usg_weeks integer;
alter table public.usg_records add column if not exists ga_usg_days integer;
alter table public.usg_records add column if not exists edd_usg date;
alter table public.usg_records add column if not exists presentation text;
alter table public.usg_records add column if not exists placenta_grade text;
alter table public.usg_records add column if not exists ai_summary text;

-- ====================================================================
-- 8. Bucket Storage Privat untuk Foto USG Terkompresi (WebP)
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

-- ====================================================================
-- 9. Dukungan Multi-Kehamilan (Anak ke-1, 2, 3...) & Jurnal Islami Bumil
-- ====================================================================
alter table public.profiles add column if not exists child_number integer default 1;
alter table public.profiles add column if not exists baby_nickname text default '';
alter table public.profiles add column if not exists pregnancies_meta jsonb default '[]'::jsonb;

create table if not exists public.islamic_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  daily_logs jsonb default '{}'::jsonb,
  library_done jsonb default '[]'::jsonb,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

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

create index if not exists idx_islamic_progress_user on public.islamic_progress(user_id, pregnancy_id);
create index if not exists idx_pregnancy_journals_user on public.pregnancy_journals(user_id, pregnancy_id, date);

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.islamic_progress,
  public.pregnancy_journals
  to anon, authenticated;

alter table public.islamic_progress enable row level security;
alter table public.pregnancy_journals enable row level security;

drop policy if exists "Scoped access on islamic_progress" on public.islamic_progress;
create policy "Scoped access on islamic_progress" on public.islamic_progress
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

drop policy if exists "Scoped access on pregnancy_journals" on public.pregnancy_journals;
create policy "Scoped access on pregnancy_journals" on public.pregnancy_journals
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

-- Supplement reminders (Suplemen & Vitamin Kehamilan)
create table if not exists public.supplement_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id text not null,
  pregnancy_id text not null default 'preg_1',
  daily_logs jsonb default '{}'::jsonb,
  settings jsonb default '{}'::jsonb,
  updated_at timestamptz default now(),
  unique(user_id, pregnancy_id)
);

create index if not exists idx_supplement_progress_user on public.supplement_progress(user_id, pregnancy_id);

grant select, insert, update, delete on public.supplement_progress to anon, authenticated;

alter table public.supplement_progress enable row level security;

drop policy if exists "Scoped access on supplement_progress" on public.supplement_progress;
create policy "Scoped access on supplement_progress" on public.supplement_progress
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));

-- Pregnancy enhancements (Symptom logs, Birth plan, Papa missions, Postpartum, Custom providers)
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

create index if not exists idx_pregnancy_enhancements_user on public.pregnancy_enhancements(user_id, pregnancy_id);

grant select, insert, update, delete on public.pregnancy_enhancements to anon, authenticated;

alter table public.pregnancy_enhancements enable row level security;

drop policy if exists "Scoped access on pregnancy_enhancements" on public.pregnancy_enhancements;
create policy "Scoped access on pregnancy_enhancements" on public.pregnancy_enhancements
  for all to authenticated, anon
  using ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')))
  with check ((((select auth.uid()) is not null and (select auth.uid())::text = user_id) or ((select auth.uid()) is null and left(user_id, 5) = 'user_')));
