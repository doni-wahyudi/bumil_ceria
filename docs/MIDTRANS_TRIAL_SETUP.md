# Panduan Setup Uji Coba 30 Hari & Pembayaran Midtrans (Sahabat Bumil)

Dokumen ini menjelaskan langkah demi langkah untuk mengaktifkan sistem **Uji Coba Gratis 30 Hari** dan **Pembayaran Midtrans Snap** (QRIS, E-Wallet, Virtual Account) untuk dua paket:
- **Paket 1 Kehamilan (`pregnancy_pass_12m`):** Rp 59.000 — aktif 365 hari (12 bulan, hamil s/d nifas)
- **Paket Seumur Hidup (`lifetime`):** Rp 99.000 — aktif selamanya (multi-kehamilan tanpa batas)

---

## Arsitektur Singkat

```
Browser (GitHub Pages PWA)
  ├─ cek masa trial/paket  ──▶ Supabase RPC `get_my_entitlement()` (waktu server Postgres)
  ├─ klik "Aktifkan Paket" ──▶ Edge Function `midtrans-create-snap` (harga 59k/99k dikunci di server)
  │                              └─▶ Midtrans Snap Popup / Redirect (QRIS, GoPay, OVO, DANA, VA)
  └─ tombol "Cek Status"   ──▶ Edge Function `midtrans-check-status` (fallback cek langsung ke Midtrans)

Midtrans Server (saat user selesai bayar)
  └─ HTTP Notification Webhook ──▶ Edge Function `midtrans-webhook`
                                     ├─ verifikasi SHA-512 signature_key
                                     └─ panggil RPC `activate_paid_transaction()` (idempotent)
```

> **Keamanan:** User hanya punya izin `SELECT` pada tabel `user_subscriptions` dan `payment_transactions`. User tidak bisa mengubah masa trial atau status bayar dari browser/DevTools.

---

## Langkah 1 — Jalankan Migrasi SQL di Supabase

1. Buka **Supabase Dashboard** → pilih project Sahabat Bumil → menu **SQL Editor** → **New Query**.
2. Salin seluruh isi file [`supabase_billing_migration.sql`](../supabase_billing_migration.sql) lalu klik **Run**.
3. Pastikan sukses. Migrasi ini otomatis membuat:
   - Tabel `public.user_subscriptions` & `public.payment_transactions` (dengan RLS ketat)
   - Trigger `on_auth_user_created_subscription` (setiap akun baru otomatis dapat 30 hari trial)
   - Backfill 30 hari trial untuk akun lama yang sudah terdaftar sebelumnya
   - RPC `get_my_entitlement()` dan `activate_paid_transaction(...)`

---

## Langkah 2 — Buat Akun Midtrans & Ambil API Keys

1. Daftar di [dashboard.midtrans.com](https://dashboard.midtrans.com/) (perorangan cukup KTP + NPWP + buku tabungan untuk Production nanti).
2. Mulai dari mode **Sandbox** terlebih dahulu (dropdown kiri atas di dashboard Midtrans → pilih **Sandbox**).
3. Buka menu **Settings → Access Keys**, catat dua nilai ini:
   - **Client Key** (contoh Sandbox: `SB-Mid-client-xxxxxxxxxxxx`)
   - **Server Key** (contoh Sandbox: `SB-Mid-server-xxxxxxxxxxxx`)
4. **Jangan pernah menaruh `Server Key` di kode frontend / GitHub repo.** `Server Key` hanya disimpan di Supabase Edge Function Secrets.

---

## Langkah 3 — Deploy Edge Functions & Atur Secrets di Supabase

Pastikan sudah memasang [Supabase CLI](https://supabase.com/docs/guides/cli) (`npm i -g supabase` atau `npx supabase`), lalu jalankan dari folder root repo `bumil_ceria`:

### 3.1 Login & Link ke Project Supabase
```bash
npx supabase login
npx supabase link --project-ref <PROJECT_REF_KAMU>
```
*(Ambil `<PROJECT_REF_KAMU>` dari URL dashboard Supabase: `https://supabase.com/dashboard/project/<PROJECT_REF_KAMU>`)*

### 3.2 Simpan Secrets (Mode Sandbox dulu)
```bash
npx supabase secrets set \
  MIDTRANS_SERVER_KEY="SB-Mid-server-ISI_MILIK_KAMU" \
  MIDTRANS_CLIENT_KEY="SB-Mid-client-ISI_MILIK_KAMU" \
  MIDTRANS_IS_PRODUCTION="false" \
  APP_BASE_URL="https://doni-wahyudi.github.io/bumil_ceria"
```

### 3.3 Deploy Ketiga Edge Functions
Perhatikan: `midtrans-webhook` **wajib** memakai flag `--no-verify-jwt` karena dipanggil langsung oleh server Midtrans (keamanan diverifikasi memakai SHA-512 `signature_key`).

```bash
npx supabase functions deploy midtrans-create-snap
npx supabase functions deploy midtrans-check-status
npx supabase functions deploy midtrans-webhook --no-verify-jwt
```

---

## Langkah 4 — Atur Notification URL di Dashboard Midtrans

1. Di Midtrans Dashboard (**Sandbox**), buka **Settings → Configuration**.
2. Isi **Payment Notification URL** dengan URL webhook Edge Function kamu:
   ```
   https://<PROJECT_REF_KAMU>.supabase.co/functions/v1/midtrans-webhook
   ```
3. Isi **Finish Redirect URL**:
   ```
   https://doni-wahyudi.github.io/bumil_ceria/billing
   ```
4. Klik **Update / Save**.

---

## Langkah 5 — Uji Coba di Mode Sandbox (Gratis, Uang Simulasi)

1. Masuk ke aplikasi dengan akun email terdaftar (bukan Mode Tamu).
2. Buka **Profil → Uji Coba Gratis 30 Hari** (atau langsung ke `/billing`).
3. Pilih **Paket 1 Kehamilan (Rp 59.000)** atau **Paket Seumur Hidup (Rp 99.000)** → klik tombol **Aktifkan**.
4. Jendela **Midtrans Snap** akan terbuka. Pilih salah satu metode (misalnya **QRIS** atau **Virtual Account BCA**).
5. Salin nomor VA / kode QR, lalu bayar menggunakan [Midtrans Sandbox Payment Simulator](https://simulator.sandbox.midtrans.com/).
6. Dalam beberapa detik, webhook akan masuk ke Supabase dan akun otomatis berubah menjadi **Paket 1 Kehamilan Aktif** atau **Paket Seumur Hidup (Aktif Selamanya)**.

### Cara Testing Tampilan Banner & Soft Paywall di Lokal / QA
Saat berada di `localhost` atau membuka production dengan `?guest=1`, kamu bisa mensimulasikan semua status trial lewat parameter URL:
- `?trial_preview=expiring` → simulasi sisa 5 hari (banner peringatan muncul di Beranda)
- `?trial_preview=expired` → simulasi trial 30 hari habis (soft paywall aktif di modul terkunci, sementara `/`, `/billing`, `/profile`, `/hospitals`, `/emergency-ready` tetap terbuka)
- `?trial_preview=active` → simulasi Paket 1 Kehamilan aktif
- `?trial_preview=lifetime` → simulasi Paket Seumur Hidup aktif
- `?trial_preview=clear` → reset preview kembali normal

---

## Langkah 6 — Pindah ke Midtrans Production (Uang Sungguhan)

Setelah akun Midtrans lolos verifikasi KYC dan channel QRIS/VA/E-Wallet Production sudah aktif:

1. Ubah dropdown kiri atas di Midtrans Dashboard dari **Sandbox** ke **Production**.
2. Ambil **Production Server Key** (`Mid-server-...`) dan **Production Client Key** (`Mid-client-...`) di **Settings → Access Keys**.
3. Di **Settings → Configuration** (mode Production), isi kembali **Payment Notification URL** yang sama:
   ```
   https://<PROJECT_REF_KAMU>.supabase.co/functions/v1/midtrans-webhook
   ```
4. Update Supabase Secrets ke Production:
   ```bash
   npx supabase secrets set \
     MIDTRANS_SERVER_KEY="Mid-server-PRODUCTION_KAMU" \
     MIDTRANS_CLIENT_KEY="Mid-client-PRODUCTION_KAMU" \
     MIDTRANS_IS_PRODUCTION="true" \
     APP_BASE_URL="https://doni-wahyudi.github.io/bumil_ceria"
   ```
5. Lakukan 1 transaksi uji nyata (misalnya pakai QRIS) untuk memastikan webhook & aktivasi berjalan mulus di Production.

---

## Langkah 7 — Kelola 10 Kode Voucher Unik untuk Early Tester

File [`supabase_billing_migration.sql`](../supabase_billing_migration.sql) otomatis membuat tabel `public.voucher_codes`, fungsi atomik `redeem_voucher_code(p_code)` (menggunakan `FOR UPDATE` sehingga **mustahil 1 kode diklaim lebih dari 1 orang**), dan langsung mengisi **10 kode voucher unik** (akses penuh **Seumur Hidup / `lifetime`**):

| No | Kode Voucher | Label | Link Undangan Langsung (Opsional) |
|---|---|---|---|
| 1 | `SB-TEST01-K7M9` | Early Tester #01 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST01-K7M9` |
| 2 | `SB-TEST02-R4P8` | Early Tester #02 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST02-R4P8` |
| 3 | `SB-TEST03-W6N2` | Early Tester #03 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST03-W6N2` |
| 4 | `SB-TEST04-H9C5` | Early Tester #04 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST04-H9C5` |
| 5 | `SB-TEST05-T3V7` | Early Tester #05 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST05-T3V7` |
| 6 | `SB-TEST06-M8Q4` | Early Tester #06 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST06-M8Q4` |
| 7 | `SB-TEST07-D5X2` | Early Tester #07 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST07-D5X2` |
| 8 | `SB-TEST08-F2J9` | Early Tester #08 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST08-F2J9` |
| 9 | `SB-TEST09-N6B4` | Early Tester #09 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST09-N6B4` |
| 10 | `SB-TEST10-Z8L3` | Early Tester #10 | `https://doni-wahyudi.github.io/bumil_ceria/signup?voucher=SB-TEST10-Z8L3` |

### Cara Tester Mengklaim Kode
1. **Saat mendaftar (tercepat):** Buka link undangan di atas (atau isi kolom **Kode Voucher (Opsional)** di tab Daftar). Begitu tester konfirmasi email & masuk, kode otomatis diklaim dan akun langsung aktif Seumur Hidup!
2. **Setelah masuk aplikasi:** Buka **Profil → Uji Coba Gratis 30 Hari** (halaman `/billing`), masukkan kode pada kartu **Punya Kode Voucher / Akses Tester?**, lalu ketuk **Klaim**.

### Pantau Siapa yang Sudah Mengklaim (Supabase SQL Editor)
```sql
select
  v.code,
  v.label,
  v.plan_code,
  case when v.claimed_by is null then 'TERSEDIA' else 'TERKLAIM' end as status,
  u.email as claimed_email,
  v.claimed_at
from public.voucher_codes v
left join auth.users u on u.id = v.claimed_by
order by v.code;
```

### Tambah Kode Voucher Baru Kapan Saja
```sql
-- Contoh tambah kode akses 1 Kehamilan (12 bulan) atau Seumur Hidup ('lifetime')
insert into public.voucher_codes (code, label, plan_code, is_active, expires_at)
values
  ('SB-PROMO-X9K2', 'Giveaway IG #01', 'pregnancy_pass_12m', true, now() + interval '60 days'),
  ('SB-VIP-Q4W8', 'Teman Dekat #01', 'lifetime', true, null);
```

---

## Mode Pendaftaran Khusus Voucher (Invite-Only Aktif Saat Ini)
- Secara default, pendaftaran akun baru **wajib memasukkan kode voucher yang valid & belum terpakai** (`VITE_REQUIRE_SIGNUP_VOUCHER` bernilai `true`).
- Validasi dilakukan ke database Supabase lewat RPC `check_voucher_available(p_code)` **sebelum** akun baru dibuat.
- Jika tester mengklik link konfirmasi email di perangkat berbeda, kode voucher tetap otomatis terklaim karena disimpan di `user_metadata.invite_voucher`.
- Untuk keamanan ekstra di level database (memblokir pemanggilan API `signUp` langsung tanpa voucher), hapus tanda komentar `--` pada **Bagian 12** di [`supabase_billing_migration.sql`](../supabase_billing_migration.sql).
- **Cara membuka pendaftaran untuk umum nanti:**
  1. Set GitHub Actions Secret / env `VITE_REQUIRE_SIGNUP_VOUCHER=false` lalu deploy ulang.
  2. Jika Bagian 12 trigger sempat diaktifkan, jalankan: `drop trigger if exists trg_require_voucher_on_signup on auth.users;`

## Catatan Tambahan untuk Production
- **Mode Tamu** sudah otomatis disembunyikan dari user biasa di production. Untuk keperluan QA/demo di URL live, buka `https://doni-wahyudi.github.io/bumil_ceria/?guest=1`.
- **Confirm Email Supabase:** Pastikan di Supabase Dashboard → **Authentication → Providers → Email**, opsi **Confirm email** dalam keadaan **ON** agar mencegah pembuatan akun uji coba palsu secara massal.

