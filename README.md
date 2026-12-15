# Bumil Ceria

**Bumil Ceria** adalah aplikasi Progressive Web App (PWA) pendamping kehamilan hingga masa pasca-persalinan untuk pasangan Mama & Papa di Indonesia, dirancang offline-first dengan sinkronisasi opsional ke Supabase.

## Fitur Utama

- **Beranda & Timeline 40 Minggu**: Pelacakan usia kehamilan presisi minggu & hari (`Minggu X, Hari ke-Y`), visualisasi janin interaktif, jadwal 9 milestone USG, checklist Mama & Papa, serta panduan keluhan 3-tingkat.
- **Multi-Kehamilan**: Kelola data beberapa kehamilan (Anak ke-1, ke-2, dst.) secara terpisah dengan profil, riwayat medis, dan jurnal masing-masing.
- **Catatan Medis, USG AI & Grafik Pertumbuhan**:
  - Pencatatan biometri USG (CRL, BPD, HC, AC, FL, TBJ, DJJ, AFI, plasenta), kurva TBJ P10–P90, proyeksi berat lahir (Hadlock III/IV), serta pemindaian foto USG dengan AI Vision BYOK (Gemini, OpenAI, OpenRouter, atau OpenAI-compatible; API key tersimpan lokal di perangkat).
  - Pencatatan tanda vital ibu standar Buku KIA (tensi, LiLA, Hb, gula darah, berat badan) lengkap dengan kalkulator IMT pra-hamil & kurva kenaikan berat badan IOM/Kemenkes.
- **Suplemen & Vitamin**: Jadwal adaptif per trimester, deteksi interaksi/duplikasi, sinkronisasi target 90 tablet TTD Buku KIA, notifikasi browser, dan ekspor `.ics` ke kalender.
- **Pelacak Gejala, Rencana Persalinan & Alat Persalinan**: Check-in gejala harian & rekap dokter, penyusunan Birth Plan cetak PDF, hitung tendangan Cardiff 10, timer kontraksi 5-1-1, tas bersalin, simulasi biaya & BPJS, serta faskes/dokter pribadi.
- **Pendamping Islami & Mode Pasca-Persalinan**: Target amalan harian, doa kehamilan, pustaka/murottal, jurnal kehamilan, serta panduan nifas 40 hari, catatan menyusui, dan checklist imunisasi IDAI/KIA.
- **PWA, Pencarian & Tema**: 4 tema WCAG-terverifikasi (`Terang Mawar`, `Hijau Teduh`, `Malam Hangat`, `Malam Biru`) + ikuti sistem, pencarian cepat (`Ctrl/Cmd + K`), dukungan offline, dan ekspor PDF/JSON.

## Pengembangan Lokal

```bash
npm install
npm run dev
```

### Skrip Tersedia
- `npm run dev` — Menjalankan dev server Vite
- `npm run build` — Build produksi ke `dist/`
- `npm run lint` — Menjalankan Oxlint
- `npm run preview` — Pratinjau build produksi
- `npm run deploy` — Deploy manual ke branch `gh-pages`

## Konfigurasi Supabase (Opsional)

1. Salin `.env.example` menjadi `.env` lalu isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
2. Untuk instalasi baru, jalankan [supabase_schema.sql](./supabase_schema.sql) di Supabase SQL Editor.
3. Untuk memperbarui database yang sudah ada sebelumnya, jalankan [supabase_migration_update.sql](./supabase_migration_update.sql).
