import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { SUPPLEMENTS } from '../data/supplementData';
import { LOCAL_SUPERFOODS, MEDICAL_RESTRICTIONS, MYTHS_AND_FACTS } from '../data/nutritionData';
import { PREGNANCY_DUAS, ISLAMIC_LIBRARY_ITEMS } from '../data/islamicGuideData';
import { SYMPTOM_CATALOG } from '../data/symptomCatalog';
import { USG_INDICATORS, PREGNANCY_RED_FLAGS } from '../data/medicalGuideData';
import { SINGLE_BABY_NAMES, CURATED_COMBOS } from '../data/babyNamesData';
import { PREGNANCY_ACTIVITIES } from '../data/activitiesData';
import { YOGA_POSES } from '../data/prenatalYogaData';
import { SAFETY_ITEMS } from '../data/safetyCheckerData';
import { MANDATORY_LABS_VACCINES } from '../data/labVaccinesData';
import { PREGNANCY_ARTICLES } from '../data/articlesData';
import './GlobalSearchModal.css';

const QUICK_SUGGESTIONS = ['braxton', 'kontraksi', 'nanas', 'kalsium', 'mual', 'doa', 'ketuban'];

const FEATURE_PAGES = [
  { title: 'Artikel & Pengetahuan (43 Panduan)', snippet: 'Mama, Untuk Ayah, Untuk Bayi: Braxton Hicks, flek, preeklamsia, imunisasi IDAI, kolik, bonding ayah & keuangan bayi', path: '/articles', cat: 'Fitur' },
  { title: 'Paket & Masa Uji Coba 30 Hari (Midtrans)', snippet: 'Status trial 30 hari, Paket 1 Kehamilan Rp 59rb, atau Paket Seumur Hidup Rp 99rb via QRIS/VA/E-Wallet', path: '/billing', cat: 'Fitur' },
  { title: 'Suplemen & Vitamin Kehamilan', snippet: 'Pengingat harian adaptif per trimester, jadwal, cek komposisi & panduan dosis', path: '/supplements', cat: 'Fitur' },
  { title: 'Pelacak Stok & Pengingat Beli Suplemen', snippet: 'Pantau sisa tablet/kapsul, atur batas pengingat beli & kirim daftar ke WA Papa', path: '/supplements?tab=stok', cat: 'Fitur' },
  { title: 'Cek Aman Bumil (Skincare, Obat & Makanan)', snippet: 'Cek cepat status Aman, Hati-hati, atau Hindari lengkap dengan alternatif aman', path: '/safety-checker', cat: 'Fitur' },
  { title: 'Tes Lab Wajib & Vaksin Kehamilan (Buku KIA)', snippet: 'Triple Eliminasi, TTGO, Hb, Protein Urine, Vaksin TT & Tdap', path: '/lab-vaccines', cat: 'Fitur' },
  { title: 'Jadwal Kontrol & Ringkasan Masuk Ruang Dokter', snippet: 'Pengingat jadwal .ics, rangkuman vital/gejala/pertanyaan & cetak PDF', path: '/checkup-prep', cat: 'Fitur' },
  { title: 'Mode Siaga Berangkat Lahiran (1-Tap Papa)', snippet: 'Rute Google Maps RS, telepon IGD, kabar WA keluarga & cek 5 barang akhir', path: '/emergency-ready', cat: 'Fitur' },
  { title: 'Checklist Belanja Newborn & Tracker Budget', snippet: 'Pilahan barang Wajib Beli vs Bisa Nanti lengkap dengan estimasi Rupiah & tabungan', path: '/newborn-shopping', cat: 'Fitur' },
  { title: 'Panduan & Checklist Dokumen Bayi Baru Lahir', snippet: 'Urutan urus SKL, BPJS Bayi 28 hari, update KK, Akta Kelahiran & KIA', path: '/newborn-docs', cat: 'Fitur' },
  { title: 'Album Perjalanan Perut & Foto USG (Buku PDF)', snippet: 'Simpan foto perkembangan perut & USG lalu cetak menjadi Buku Kenangan PDF', path: '/memory-album', cat: 'Fitur' },
  { title: 'Pelacak Gejala & Keluhan Harian', snippet: 'Catat mual, pusing, tidur & cetak rekap 7-30 hari untuk dokter', path: '/symptom-tracker', cat: 'Fitur' },
  { title: 'Rencana Persalinan (Birth Plan)', snippet: 'Susun harapan ruang bersalin, IMD, manajemen nyeri & cetak PDF', path: '/birth-plan', cat: 'Fitur' },
  { title: 'Mode Pasca-Persalinan (Nifas & ASI)', snippet: 'Panduan nifas 40 hari, pelacak menyusui & checklist imunisasi', path: '/postpartum', cat: 'Fitur' },
  { title: 'Rekomendasi Nama Bayi & Rangkaian', snippet: 'Cari arti nama Islami, Nusantara, modern, rangkai & simpan favorit', path: '/baby-names', cat: 'Fitur' },
  { title: 'Aktivitas & Gerak Sehat Bumil', snippet: 'Jalan pagi, berjemur, berenang, kegel, pijat perineum & panduan aman', path: '/activities', cat: 'Fitur' },
  { title: 'Yoga Prenatal & Variasi Alat', snippet: 'Matras saja, Gym Ball, bantal/kursi, kettlebell & resistance band ringan', path: '/prenatal-yoga', cat: 'Fitur' },
  { title: 'Bumil Islami, Doa & Jurnal', snippet: 'Target harian ringan, murottal, buku, podcast & catatan bumil', path: '/islamic-companion', cat: 'Fitur' },
  { title: 'Nutrisi, Superfood & Mitos vs Fakta', snippet: 'Isi Piringku, makanan yang dijaga & jawaban mitos kehamilan', path: '/nutrition', cat: 'Fitur' },
  { title: 'Catatan Dokter & Scan Foto USG AI', snippet: 'Rekam USG, grafik berat janin, tensi/Hb & analisa AI', path: '/doctor-notes', cat: 'Fitur' },
  { title: 'Faskes, RS & Kontak Dokter Pribadi', snippet: 'Simpan RS/bidan/Sp.OG pilihan sendiri & direktori IGD', path: '/hospitals', cat: 'Fitur' },
  { title: 'Tas Bersalin Rumah Sakit', snippet: 'Checklist perlengkapan Mama, bayi & dokumen RS', path: '/hospital-bag', cat: 'Fitur' },
  { title: 'Alat Persalinan (Tendangan & Kontraksi)', snippet: 'Hitung 10 gerakan janin & timer kontraksi 5-1-1', path: '/labor-tools', cat: 'Fitur' },
  { title: 'Kalkulator HPL & Usia Kehamilan', snippet: 'Hitung HPL dari HPHT, USG, atau usia minggu saat ini', path: '/calculator', cat: 'Fitur' },
  { title: 'Simulasi Biaya Persalinan & BPJS', snippet: 'Perkiraan anggaran persalinan normal, SC & cakupan BPJS', path: '/cost-simulator', cat: 'Fitur' },
  { title: 'Studio Tema & Latar Belakang Khusus', snippet: '9 model tema (Kaca Embun, Jurnal KIA, Awan Clay, Batik Nusantara, Galaksi) & 10 motif latar', path: '/profile', cat: 'Fitur' },
];

function buildSearchIndex() {
  const entries = [];

  FEATURE_PAGES.forEach((p, idx) => {
    entries.push({
      id: `feat-${idx}`,
      cat: p.cat,
      title: p.title,
      snippet: p.snippet,
      path: p.path,
      haystack: `${p.title} ${p.snippet}`.toLowerCase(),
    });
  });

  SUPPLEMENTS.forEach((s) => {
    entries.push({
      id: `supp-${s.id}`,
      cat: 'Suplemen',
      title: `${s.name} (${s.dose})`,
      snippet: s.why,
      path: '/supplements',
      haystack: `${s.name} ${s.dose} ${s.why} ${s.foods} ${s.focus}`.toLowerCase(),
    });
  });

  MYTHS_AND_FACTS.forEach((m) => {
    entries.push({
      id: `myth-${m.id}`,
      cat: 'Mitos vs Fakta',
      title: m.myth,
      snippet: `${m.verdict} · ${m.explanation}`,
      path: '/nutrition',
      haystack: `${m.myth} ${m.verdict} ${m.explanation} ${m.tag}`.toLowerCase(),
    });
  });

  LOCAL_SUPERFOODS.forEach((f) => {
    entries.push({
      id: `sf-${f.id}`,
      cat: 'Superfood',
      title: `${f.emoji} ${f.name} (${f.badge})`,
      snippet: f.benefit,
      path: '/nutrition',
      haystack: `${f.name} ${f.badge} ${f.desc} ${f.benefit}`.toLowerCase(),
    });
  });

  MEDICAL_RESTRICTIONS.forEach((r) => {
    entries.push({
      id: `res-${r.id}`,
      cat: 'Sebaiknya Dijaga',
      title: `${r.title} (${r.riskLevel})`,
      snippet: r.guide,
      path: '/nutrition',
      haystack: `${r.title} ${r.danger} ${r.guide} ${r.riskLevel}`.toLowerCase(),
    });
  });

  PREGNANCY_DUAS.forEach((d) => {
    entries.push({
      id: `dua-${d.id}`,
      cat: 'Doa Kehamilan',
      title: d.title,
      snippet: d.translation,
      path: '/islamic-companion?duas=1',
      haystack: `${d.title} ${d.latin} ${d.translation} doa`.toLowerCase(),
    });
  });

  ISLAMIC_LIBRARY_ITEMS.forEach((item) => {
    entries.push({
      id: `lib-${item.id}`,
      cat: 'Pustaka Islami',
      title: item.title,
      snippet: item.benefit,
      path: '/islamic-companion?tab=library',
      haystack: `${item.title} ${item.creator} ${item.benefit} ${item.type}`.toLowerCase(),
    });
  });

  SYMPTOM_CATALOG.forEach((s) => {
    entries.push({
      id: `sym-${s.id}`,
      cat: 'Keluhan Harian',
      title: `${s.emoji} ${s.label}`,
      snippet: 'Catat intensitas keluhan harian dan lihat solusi alami 3 langkah',
      path: '/symptom-tracker',
      haystack: `${s.label} gejala keluhan sakit`.toLowerCase(),
    });
  });

  (USG_INDICATORS || []).forEach((u) => {
    entries.push({
      id: `usg-${u.id}`,
      cat: 'Istilah USG',
      title: `${u.code} - ${u.indonesianName}`,
      snippet: `${u.normalRange ? `Normal: ${u.normalRange} · ` : ''}${u.clinicalMeaning || u.description}`,
      path: '/doctor-notes',
      haystack: `${u.code} ${u.name} ${u.indonesianName} ${u.description} ${u.clinicalMeaning}`.toLowerCase(),
    });
  });

  (PREGNANCY_RED_FLAGS || []).forEach((rf) => {
    entries.push({
      id: `rf-${rf.id}`,
      cat: 'Sinyal Periksa',
      title: rf.title,
      snippet: rf.urgency,
      path: '/hospitals',
      haystack: `${rf.title} ${rf.desc} ${rf.urgency}`.toLowerCase(),
    });
  });

  (CURATED_COMBOS || []).forEach((c) => {
    entries.push({
      id: `bnc-${c.id}`,
      cat: 'Nama Bayi',
      title: c.fullName,
      snippet: c.meaningSummary,
      path: '/baby-names',
      haystack: `${c.fullName} ${c.meaningSummary} ${c.nickname} nama bayi`.toLowerCase(),
    });
  });

  (SINGLE_BABY_NAMES || []).forEach((n) => {
    entries.push({
      id: `bns-${n.id}`,
      cat: 'Arti Nama Bayi',
      title: `${n.name} (${n.origin})`,
      snippet: n.meaning,
      path: '/baby-names',
      haystack: `${n.name} ${n.meaning} ${n.origin} nama bayi`.toLowerCase(),
    });
  });

  (PREGNANCY_ACTIVITIES || []).forEach((act) => {
    entries.push({
      id: `act-${act.id}`,
      cat: 'Aktivitas Bumil',
      title: `${act.title} (${act.duration})`,
      snippet: act.benefit,
      path: '/activities',
      haystack: `${act.title} ${act.benefit} aktivitas olahraga bumil`.toLowerCase(),
    });
  });

  (YOGA_POSES || []).forEach((pose) => {
    entries.push({
      id: `yoga-${pose.id}`,
      cat: 'Yoga Prenatal',
      title: pose.name,
      snippet: `${pose.equipment} · ${pose.benefit}`,
      path: '/prenatal-yoga',
      haystack: `${pose.name} ${pose.equipment} ${pose.benefit} yoga prenatal`.toLowerCase(),
    });
  });

  (SAFETY_ITEMS || []).forEach((item) => {
    entries.push({
      id: `safe-${item.id}`,
      cat: 'Cek Aman',
      title: `${item.name} (${item.verdict === 'safe' ? 'Aman' : item.verdict === 'avoid' ? 'Hindari' : 'Hati-hati'})`,
      snippet: item.summary,
      path: '/safety-checker',
      haystack: `${item.name} ${item.summary} ${item.reason} ${item.keywords || ''} cek aman`.toLowerCase(),
    });
  });

  (MANDATORY_LABS_VACCINES || []).forEach((lab) => {
    entries.push({
      id: `lab-${lab.id}`,
      cat: 'Lab & Vaksin',
      title: lab.name,
      snippet: `${lab.scheduleLabel} · ${lab.normalRange}`,
      path: '/lab-vaccines',
      haystack: `${lab.name} ${lab.scheduleLabel} ${lab.why} lab vaksin`.toLowerCase(),
    });
  });

  (PREGNANCY_ARTICLES || []).forEach((art) => {
    const sectionText = (art.sections || []).map((s) => s.heading).join(' ');
    entries.push({
      id: `art-${art.id}`,
      cat: 'Artikel',
      title: art.title,
      snippet: art.summary,
      path: `/articles?id=${art.id}`,
      haystack: `${art.title} ${art.subtitle || ''} ${art.summary} ${art.keywords || ''} ${sectionText} artikel pengetahuan edukasi`.toLowerCase(),
    });
  });

  return entries;
}

const SEARCH_INDEX = buildSearchIndex();

function GlobalSearchModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const raf = requestAnimationFrame(() => inputRef.current?.focus());
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FEATURE_PAGES.slice(0, 6).map((p, i) => ({ ...p, id: `def-${i}` }));
    const terms = q.split(/\s+/).filter(Boolean);
    return SEARCH_INDEX.filter((item) => terms.every((t) => item.haystack.includes(t))).slice(0, 14);
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = (path) => {
    onClose();
    setQuery('');
    navigate(path);
  };

  return (
    <div className="gs-backdrop" onClick={onClose}>
      <div
        className="gs-dialog card animate-scale-in"
        role="dialog"
        aria-modal="true"
        aria-label="Pencarian cepat Sahabat Bumil"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gs-input-bar">
          <Search size={18} className="gs-search-icon" aria-hidden="true" />
          <label htmlFor="gs-search-input" className="sr-only">
            Cari suplemen, mitos makanan, keluhan, doa, atau fitur
          </label>
          <input
            ref={inputRef}
            id="gs-search-input"
            type="search"
            className="gs-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari: boleh makan nanas, kalsium, mual, doa..."
            autoComplete="off"
          />
          <button
            type="button"
            className="gs-close-btn"
            onClick={onClose}
            aria-label="Tutup pencarian"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="gs-suggestions" role="group" aria-label="Pencarian populer">
          {QUICK_SUGGESTIONS.map((word) => (
            <button
              key={word}
              type="button"
              className="gs-chip"
              onClick={() => setQuery(word)}
            >
              <Sparkles size={12} aria-hidden="true" />
              <span>{word}</span>
            </button>
          ))}
        </div>

        <div className="gs-results">
          {results.length === 0 ? (
            <div className="gs-empty">
              <p>
                Belum ditemukan hasil untuk &ldquo;{query}&rdquo;. Coba kata lebih singkat seperti <strong>folat</strong>, <strong>mual</strong>, <strong>nanas</strong>, atau <strong>USG</strong> ya Ma.
              </p>
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                className="gs-result-item"
                onClick={() => handleSelect(item.path)}
              >
                <div className="gs-result-body">
                  <span className="gs-result-cat">{item.cat}</span>
                  <strong className="gs-result-title">{item.title}</strong>
                  <span className="gs-result-snippet">{item.snippet}</span>
                </div>
                <ArrowRight size={15} className="gs-result-arrow" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default GlobalSearchModal;
