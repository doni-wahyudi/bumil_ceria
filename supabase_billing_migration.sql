-- ====================================================================
-- Sahabat Bumil — 30-Day Free Trial & Midtrans Billing Migration
-- ====================================================================
-- Jalankan file ini di Supabase Dashboard -> SQL Editor -> New Query.
-- Aman dijalankan berulang kali (idempotent).
--
-- Paket yang didukung:
--   1. trial_30d          : Gratis 30 hari otomatis saat user mendaftar
--   2. pregnancy_pass_12m : Paket 1 Kehamilan (Rp 59.000 / 365 hari)
--   3. lifetime           : Paket Seumur Hidup (Rp 99.000 / selamanya)
-- ====================================================================

create extension if not exists "uuid-ossp";

-- 1. User Subscriptions (Single source of truth untuk Trial & Paket Aktif)
create table if not exists public.user_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'trialing'
    check (status in ('trialing', 'active', 'expired', 'lifetime')),
  plan_code text not null default 'trial_30d'
    check (plan_code in ('trial_30d', 'pregnancy_pass_12m', 'lifetime')),
  trial_started_at timestamptz not null default now(),
  trial_ends_at timestamptz not null default (now() + interval '30 days'),
  paid_until timestamptz,
  last_order_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Payment Transactions (Audit trail & idempotency Midtrans)
create table if not exists public.payment_transactions (
  id uuid primary key default uuid_generate_v4(),
  order_id text not null unique,
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_code text not null
    check (plan_code in ('pregnancy_pass_12m', 'lifetime')),
  gross_amount integer not null check (gross_amount > 0),
  status text not null default 'pending'
    check (status in ('pending', 'paid', 'failed', 'expired', 'refunded')),
  midtrans_transaction_id text,
  midtrans_status text,
  payment_type text,
  snap_token text,
  snap_redirect_url text,
  raw_notification jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_payment_transactions_user_created
  on public.payment_transactions (user_id, created_at desc);

-- 3. Row Level Security (RLS)
-- PENTING: User HANYA boleh SELECT data miliknya sendiri.
-- Tidak ada policy INSERT/UPDATE/DELETE untuk authenticated user agar
-- masa trial & status bayar TIDAK BISA dimanipulasi dari browser.
alter table public.user_subscriptions enable row level security;
alter table public.payment_transactions enable row level security;

drop policy if exists "Users read own subscription" on public.user_subscriptions;
create policy "Users read own subscription"
  on public.user_subscriptions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users read own payment transactions" on public.payment_transactions;
create policy "Users read own payment transactions"
  on public.payment_transactions
  for select
  to authenticated
  using (auth.uid() = user_id);

-- 4. Auto-create 30-Day Trial saat akun baru terdaftar di auth.users
create or replace function public.handle_new_user_subscription()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.user_subscriptions (
    user_id,
    status,
    plan_code,
    trial_started_at,
    trial_ends_at
  )
  values (
    new.id,
    'trialing',
    'trial_30d',
    now(),
    now() + interval '30 days'
  )
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_subscription on auth.users;
create trigger on_auth_user_created_subscription
  after insert on auth.users
  for each row
  execute function public.handle_new_user_subscription();

-- 5. Backfill user lama yang sudah terlanjur mendaftar sebelum migrasi ini
-- Memberikan 30 hari trial mulai hari ini agar user lama tidak langsung terkunci.
insert into public.user_subscriptions (
  user_id,
  status,
  plan_code,
  trial_started_at,
  trial_ends_at
)
select
  u.id,
  'trialing',
  'trial_30d',
  now(),
  now() + interval '30 days'
from auth.users u
on conflict (user_id) do nothing;

-- 6. RPC Server-Time Entitlement Check (Anti manipulasi jam perangkat)
-- Dipanggil dari frontend via supabase.rpc('get_my_entitlement')
create or replace function public.get_my_entitlement()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_sub public.user_subscriptions%rowtype;
  v_now timestamptz := now();
  v_access_state text;
  v_is_active boolean;
  v_days_left integer;
begin
  if v_uid is null then
    return jsonb_build_object(
      'authenticated', false,
      'access_state', 'unauthenticated',
      'is_active', false,
      'days_left', 0,
      'server_now', v_now
    );
  end if;

  select * into v_sub
  from public.user_subscriptions
  where user_id = v_uid;

  -- Fallback otomatis bila baris subscription belum ada
  if not found then
    insert into public.user_subscriptions (
      user_id,
      status,
      plan_code,
      trial_started_at,
      trial_ends_at
    )
    values (
      v_uid,
      'trialing',
      'trial_30d',
      v_now,
      v_now + interval '30 days'
    )
    on conflict (user_id) do nothing;

    select * into v_sub
    from public.user_subscriptions
    where user_id = v_uid;
  end if;

  if v_sub.status = 'lifetime' or v_sub.plan_code = 'lifetime' then
    v_access_state := 'lifetime';
    v_is_active := true;
    v_days_left := null;
  elsif v_sub.paid_until is not null and v_sub.paid_until > v_now then
    v_access_state := 'active';
    v_is_active := true;
    v_days_left := greatest(1, ceil(extract(epoch from (v_sub.paid_until - v_now)) / 86400.0)::integer);
  elsif v_sub.trial_ends_at > v_now then
    v_access_state := 'trialing';
    v_is_active := true;
    v_days_left := greatest(1, ceil(extract(epoch from (v_sub.trial_ends_at - v_now)) / 86400.0)::integer);
  else
    v_access_state := 'expired';
    v_is_active := false;
    v_days_left := 0;

    if v_sub.status <> 'expired' then
      update public.user_subscriptions
      set status = 'expired', updated_at = v_now
      where user_id = v_uid;
    end if;
  end if;

  return jsonb_build_object(
    'authenticated', true,
    'access_state', v_access_state,
    'is_active', v_is_active,
    'plan_code', v_sub.plan_code,
    'days_left', v_days_left,
    'trial_started_at', v_sub.trial_started_at,
    'trial_ends_at', v_sub.trial_ends_at,
    'paid_until', v_sub.paid_until,
    'last_order_id', v_sub.last_order_id,
    'server_now', v_now
  );
end;
$$;

revoke all on function public.get_my_entitlement() from public;
grant execute on function public.get_my_entitlement() to authenticated;

-- 7. Helper Internal untuk aktivasi paket secara idempotent (HANYA dipanggil service_role / Edge Function)
create or replace function public.activate_paid_transaction(
  p_order_id text,
  p_midtrans_transaction_id text,
  p_midtrans_status text,
  p_payment_type text,
  p_raw_notification jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_tx public.payment_transactions%rowtype;
  v_sub public.user_subscriptions%rowtype;
  v_now timestamptz := now();
  v_new_paid_until timestamptz;
begin
  select * into v_tx
  from public.payment_transactions
  where order_id = p_order_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'transaction_not_found');
  end if;

  -- Idempotent: jika transaksi sudah paid, jangan gandakan durasi
  if v_tx.status = 'paid' then
    return jsonb_build_object('ok', true, 'already_paid', true, 'plan_code', v_tx.plan_code);
  end if;

  update public.payment_transactions
  set
    status = 'paid',
    midtrans_transaction_id = coalesce(p_midtrans_transaction_id, midtrans_transaction_id),
    midtrans_status = coalesce(p_midtrans_status, midtrans_status),
    payment_type = coalesce(p_payment_type, payment_type),
    raw_notification = coalesce(p_raw_notification, raw_notification),
    paid_at = v_now,
    updated_at = v_now
  where order_id = p_order_id;

  -- Pastikan baris subscription ada
  insert into public.user_subscriptions (user_id)
  values (v_tx.user_id)
  on conflict (user_id) do nothing;

  select * into v_sub
  from public.user_subscriptions
  where user_id = v_tx.user_id
  for update;

  if v_tx.plan_code = 'lifetime' or v_sub.status = 'lifetime' then
    update public.user_subscriptions
    set
      status = 'lifetime',
      plan_code = 'lifetime',
      paid_until = null,
      last_order_id = p_order_id,
      updated_at = v_now
    where user_id = v_tx.user_id;
  else
    -- Paket 1 Kehamilan = 365 hari, diakumulasi jika masih punya sisa masa aktif berbayar
    v_new_paid_until := greatest(coalesce(v_sub.paid_until, v_now), v_now) + interval '365 days';

    update public.user_subscriptions
    set
      status = 'active',
      plan_code = 'pregnancy_pass_12m',
      paid_until = v_new_paid_until,
      last_order_id = p_order_id,
      updated_at = v_now
    where user_id = v_tx.user_id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'already_paid', false,
    'plan_code', v_tx.plan_code,
    'user_id', v_tx.user_id
  );
end;
$$;

revoke all on function public.activate_paid_transaction(text, text, text, text, jsonb) from public;
revoke all on function public.activate_paid_transaction(text, text, text, text, jsonb) from authenticated;
grant execute on function public.activate_paid_transaction(text, text, text, text, jsonb) to service_role;

-- ====================================================================
-- 8. Voucher Codes (Akses Gratis Tester & Promo — 1 Kode = 1 Orang)
-- ====================================================================
create table if not exists public.voucher_codes (
  code text primary key,
  label text not null default 'Akses Gratis Tester',
  plan_code text not null default 'lifetime'
    check (plan_code in ('pregnancy_pass_12m', 'lifetime')),
  is_active boolean not null default true,
  expires_at timestamptz,
  claimed_by uuid references auth.users(id) on delete set null,
  claimed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_voucher_codes_claimed_by
  on public.voucher_codes (claimed_by);

alter table public.voucher_codes enable row level security;

-- User hanya boleh membaca voucher yang SUDAH diklaim oleh dirinya sendiri.
-- User TIDAK bisa mengintip daftar voucher yang belum diklaim.
drop policy if exists "Users read own claimed vouchers" on public.voucher_codes;
create policy "Users read own claimed vouchers"
  on public.voucher_codes
  for select
  to authenticated
  using (auth.uid() = claimed_by);

-- ====================================================================
-- 9. Atomic RPC Klaim Voucher (Anti-balapan / Anti-klaim ganda)
-- Dipanggil dari frontend via supabase.rpc('redeem_voucher_code', { p_code })
-- ====================================================================
create or replace function public.redeem_voucher_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  v_now timestamptz := now();
  v_voucher public.voucher_codes%rowtype;
  v_sub public.user_subscriptions%rowtype;
  v_new_paid_until timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'error', 'Silakan masuk dengan akun terdaftar terlebih dahulu.');
  end if;

  if v_code = '' then
    return jsonb_build_object('ok', false, 'error', 'Masukkan kode voucher terlebih dahulu.');
  end if;

  -- Lock baris voucher agar mustahil diklaim 2 orang secara bersamaan
  select * into v_voucher
  from public.voucher_codes
  where code = v_code
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'error', 'Kode voucher tidak ditemukan. Periksa kembali penulisan huruf dan tanda hubungnya.'
    );
  end if;

  if not v_voucher.is_active then
    return jsonb_build_object('ok', false, 'error', 'Kode voucher ini sudah tidak aktif.');
  end if;

  if v_voucher.expires_at is not null and v_voucher.expires_at < v_now then
    return jsonb_build_object('ok', false, 'error', 'Kode voucher ini sudah melewati batas waktu klaim.');
  end if;

  if v_voucher.claimed_by is not null then
    if v_voucher.claimed_by = v_uid then
      return jsonb_build_object('ok', false, 'error', 'Kode voucher ini sudah pernah diklaim di akun Mama.');
    end if;
    return jsonb_build_object('ok', false, 'error', 'Kode voucher ini sudah dipakai oleh pengguna lain.');
  end if;

  -- Pastikan baris subscription user tersedia
  insert into public.user_subscriptions (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select * into v_sub
  from public.user_subscriptions
  where user_id = v_uid
  for update;

  -- Jangan habiskan voucher bila akun sudah Seumur Hidup
  if v_sub.status = 'lifetime' or v_sub.plan_code = 'lifetime' then
    return jsonb_build_object(
      'ok', false,
      'error', 'Akun Mama sudah aktif Seumur Hidup, jadi kode voucher ini tidak perlu digunakan.'
    );
  end if;

  -- Tandai voucher resmi terklaim oleh user ini (1 kali pakai)
  update public.voucher_codes
  set
    claimed_by = v_uid,
    claimed_at = v_now
  where code = v_code
    and claimed_by is null;

  -- Aktifkan paket sesuai plan_code pada voucher
  if v_voucher.plan_code = 'lifetime' then
    update public.user_subscriptions
    set
      status = 'lifetime',
      plan_code = 'lifetime',
      paid_until = null,
      last_order_id = 'VOUCHER:' || v_code,
      updated_at = v_now
    where user_id = v_uid;
  else
    v_new_paid_until := greatest(coalesce(v_sub.paid_until, v_now), v_now) + interval '365 days';

    update public.user_subscriptions
    set
      status = 'active',
      plan_code = 'pregnancy_pass_12m',
      paid_until = v_new_paid_until,
      last_order_id = 'VOUCHER:' || v_code,
      updated_at = v_now
    where user_id = v_uid;
  end if;

  return jsonb_build_object(
    'ok', true,
    'code', v_code,
    'plan_code', v_voucher.plan_code,
    'label', v_voucher.label
  );
end;
$$;

revoke all on function public.redeem_voucher_code(text) from public;
grant execute on function public.redeem_voucher_code(text) to authenticated;

-- ====================================================================
-- 10. Seed 10 Kode Voucher Unik untuk Early Tester (1 Kode = 1 Orang)
-- Default: akses penuh 'lifetime' (ubah ke 'pregnancy_pass_12m' jika ingin 12 bulan)
-- ====================================================================
insert into public.voucher_codes (code, label, plan_code, is_active)
values
  ('SB-TEST01-K7M9', 'Early Tester #01', 'lifetime', true),
  ('SB-TEST02-R4P8', 'Early Tester #02', 'lifetime', true),
  ('SB-TEST03-W6N2', 'Early Tester #03', 'lifetime', true),
  ('SB-TEST04-H9C5', 'Early Tester #04', 'lifetime', true),
  ('SB-TEST05-T3V7', 'Early Tester #05', 'lifetime', true),
  ('SB-TEST06-M8Q4', 'Early Tester #06', 'lifetime', true),
  ('SB-TEST07-D5X2', 'Early Tester #07', 'lifetime', true),
  ('SB-TEST08-F2J9', 'Early Tester #08', 'lifetime', true),
  ('SB-TEST09-N6B4', 'Early Tester #09', 'lifetime', true),
  ('SB-TEST10-Z8L3', 'Early Tester #10', 'lifetime', true)
on conflict (code) do nothing;

-- ====================================================================
-- 11. RPC Validasi Voucher Sebelum Mendaftar (Untuk Mode Invite-Only)
-- Aman dipanggil oleh pengunjung (anon) maupun user (authenticated):
-- hanya mengembalikan status valid/tidak tanpa membocorkan daftar kode lain.
-- ====================================================================
create or replace function public.check_voucher_available(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_voucher public.voucher_codes%rowtype;
begin
  if v_code = '' then
    return jsonb_build_object('valid', false, 'error', 'Kode voucher wajib diisi untuk mendaftar.');
  end if;

  select * into v_voucher
  from public.voucher_codes
  where code = v_code;

  if not found then
    return jsonb_build_object(
      'valid', false,
      'error', 'Kode voucher tidak ditemukan. Periksa kembali penulisan huruf dan tanda hubungnya.'
    );
  end if;

  if not v_voucher.is_active then
    return jsonb_build_object('valid', false, 'error', 'Kode voucher ini sudah tidak aktif.');
  end if;

  if v_voucher.expires_at is not null and v_voucher.expires_at < now() then
    return jsonb_build_object('valid', false, 'error', 'Kode voucher ini sudah melewati batas waktu pendaftaran.');
  end if;

  if v_voucher.claimed_by is not null then
    return jsonb_build_object('valid', false, 'error', 'Kode voucher ini sudah dipakai oleh tester lain.');
  end if;

  return jsonb_build_object('valid', true);
end;
$$;

revoke all on function public.check_voucher_available(text) from public;
grant execute on function public.check_voucher_available(text) to anon, authenticated;

-- ====================================================================
-- 12. (Opsional Ekstra Ketat) Kunci Pendaftaran Langsung di Level Database
-- Hapus tanda komentar "--" di bawah jika ingin memblokir pendaftaran lewat
-- API Supabase langsung tanpa voucher valid.
-- CATATAN: Saat nanti dibuka untuk umum, jalankan:
--   drop trigger if exists trg_require_voucher_on_signup on auth.users;
-- ====================================================================
-- create or replace function public.enforce_voucher_on_signup()
-- returns trigger
-- language plpgsql
-- security definer
-- set search_path = public
-- as $$
-- declare
--   v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'invite_voucher', '')));
--   v_valid boolean := false;
-- begin
--   select exists (
--     select 1
--     from public.voucher_codes
--     where code = v_code
--       and is_active = true
--       and claimed_by is null
--       and (expires_at is null or expires_at >= now())
--   ) into v_valid;
--
--   if not v_valid then
--     raise exception 'Pendaftaran saat ini khusus menggunakan kode voucher undangan yang valid.';
--   end if;
--
--   return new;
-- end;
-- $$;
--
-- drop trigger if exists trg_require_voucher_on_signup on auth.users;
-- create trigger trg_require_voucher_on_signup
--   before insert on auth.users
--   for each row
--   execute function public.enforce_voucher_on_signup();


