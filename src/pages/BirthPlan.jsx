import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileHeart,
  Check,
  Printer,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getBirthPlan, saveBirthPlan } from '../utils/storage';
import { printBirthPlan } from '../utils/exportData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './BirthPlan.css';

const DEFAULT_PLAN = {
  companion: 'Suami (Papa) mendampingi selama proses persalinan',
  ambiance: ['Lampu ruang agak redup & tenang', 'Putar murottal / audio relaksasi lembut'],
  painComfort: ['Latihan napas dalam 4-7-8', 'Pijat punggung hangat oleh Papa', 'Bebas bergerak / menggunakan gym ball'],
  afterBirth: [
    'Inisiasi Menyusu Dini (IMD) segera bila ibu & bayi stabil',
    'Penundaan potong tali pusat (Delayed Cord Clamping) bila aman',
    'Rawat gabung (rooming-in) dan dukungan ASI eksklusif',
  ],
  deliveryHope: 'Persalinan normal yang aman dan tenang, namun tetap pasrah & terbuka pada keputusan medis terbaik dokter demi keselamatan Mama dan si Kecil.',
  allergies: '',
  specialNotes: '',
};

const AMBIANCE_OPTIONS = [
  'Lampu ruang agak redup & tenang',
  'Putar murottal / audio relaksasi lembut',
  'Suasana minim suara keras agar Mama fokus',
  'Diizinkan dokumentasi foto/video seperlunya oleh Papa',
];

const COMFORT_OPTIONS = [
  'Latihan napas dalam 4-7-8',
  'Pijat punggung hangat oleh Papa',
  'Bebas bergerak / menggunakan gym ball',
  'Kompres hangat di pinggang atau perut bawah',
  'Terbuka berdiskusi opsi pereda nyeri medis (epidural) bila dibutuhkan',
];

const AFTER_BIRTH_OPTIONS = [
  'Inisiasi Menyusu Dini (IMD) segera bila ibu & bayi stabil',
  'Penundaan potong tali pusat (Delayed Cord Clamping) bila aman',
  'Rawat gabung (rooming-in) dan dukungan ASI eksklusif',
  'Papa melantunkan adzan / iqamah lembut di telinga si Kecil',
  'Tidak memberikan susu formula tanpa indikasi medis dan persetujuan orang tua',
];

function BirthPlan() {
  const navigate = useNavigate();
  const { profile, pregnancyData } = useApp();
  const [plan, setPlan] = useState(DEFAULT_PLAN);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getBirthPlan().then((stored) => {
      if (!cancelled && stored) {
        setPlan({ ...DEFAULT_PLAN, ...stored });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleOption = (field, value) => {
    setPlan((prev) => {
      const list = Array.isArray(prev[field]) ? prev[field] : [];
      const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
      return { ...prev, [field]: next };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await saveBirthPlan(plan);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleShareWA = () => {
    const mama = profile?.mamaName || profile?.name || 'Mama';
    const papa = profile?.papaName || profile?.partnerName || 'Papa';
    const msg = [
      `Rencana Persalinan (Birth Plan) ${mama} & ${papa}`,
      `Usia Kehamilan: Minggu ${pregnancyData?.currentWeek || '-'}`,
      '',
      `Pendamping: ${plan.companion}`,
      `Harapan Persalinan: ${plan.deliveryHope}`,
      '',
      'Suasana Ruang:',
      ...(plan.ambiance || []).map((i) => `- ${i}`),
      '',
      'Kenyamanan & Manajemen Nyeri:',
      ...(plan.painComfort || []).map((i) => `- ${i}`),
      '',
      'Setelah Si Kecil Lahir:',
      ...(plan.afterBirth || []).map((i) => `- ${i}`),
      plan.allergies ? `\nAlergi / Kondisi Medis: ${plan.allergies}` : '',
      plan.specialNotes ? `Catatan Tambahan: ${plan.specialNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    openWhatsAppMessage(profile?.papaWhatsapp || '', msg);
  };

  return (
    <div className="page-content bp-page" id="birth-plan-page">
      <header className="bp-header animate-fade-in-up">
        <button
          type="button"
          className="bp-back-btn"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div>
          <span className="bp-badge">
            <FileHeart size={13} aria-hidden="true" />
            <span>Persiapan Persalinan</span>
          </span>
          <h1>Rencana Persalinan (Birth Plan)</h1>
          <p className="bp-sub">
            Tuliskan harapan nyaman Mama &amp; Papa untuk didiskusikan hangat bersama dokter atau bidan.
          </p>
        </div>
      </header>

      <section className="card bp-intro animate-fade-in-up">
        <p>
          Birth Plan bukanlah aturan kaku, melainkan surat kecil penuh harapan agar tim medis memahami hal-hal yang membuat Mama merasa tenang. Keselamatan Mama dan si Kecil selalu menjadi prioritas utama.
        </p>
      </section>

      <form className="bp-form animate-fade-in-up" onSubmit={handleSave}>
        <section className="card bp-card">
          <h2>1. Pendamping &amp; Harapan Persalinan</h2>
          <div className="bp-field">
            <label htmlFor="bp-companion">Siapa yang Mama harapkan mendampingi?</label>
            <input
              id="bp-companion"
              type="text"
              value={plan.companion}
              onChange={(e) => setPlan((p) => ({ ...p, companion: e.target.value }))}
            />
          </div>
          <div className="bp-field">
            <label htmlFor="bp-hope">Harapan proses persalinan</label>
            <textarea
              id="bp-hope"
              rows={2}
              value={plan.deliveryHope}
              onChange={(e) => setPlan((p) => ({ ...p, deliveryHope: e.target.value }))}
            />
          </div>
        </section>

        <section className="card bp-card">
          <h2>2. Suasana Ruang Bersalin</h2>
          <div className="bp-check-list">
            {AMBIANCE_OPTIONS.map((opt) => {
              const checked = (plan.ambiance || []).includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={`bp-check-item ${checked ? 'bp-check-item--on' : ''}`}
                  onClick={() => toggleOption('ambiance', opt)}
                  aria-pressed={checked}
                >
                  <span className={`bp-box ${checked ? 'bp-box--on' : ''}`} aria-hidden="true">
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card bp-card">
          <h2>3. Kenyamanan &amp; Mengelola Kontraksi</h2>
          <div className="bp-check-list">
            {COMFORT_OPTIONS.map((opt) => {
              const checked = (plan.painComfort || []).includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={`bp-check-item ${checked ? 'bp-check-item--on' : ''}`}
                  onClick={() => toggleOption('painComfort', opt)}
                  aria-pressed={checked}
                >
                  <span className={`bp-box ${checked ? 'bp-box--on' : ''}`} aria-hidden="true">
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card bp-card">
          <h2>4. Momen Pertama Setelah Si Kecil Lahir</h2>
          <div className="bp-check-list">
            {AFTER_BIRTH_OPTIONS.map((opt) => {
              const checked = (plan.afterBirth || []).includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  className={`bp-check-item ${checked ? 'bp-check-item--on' : ''}`}
                  onClick={() => toggleOption('afterBirth', opt)}
                  aria-pressed={checked}
                >
                  <span className={`bp-box ${checked ? 'bp-box--on' : ''}`} aria-hidden="true">
                    {checked && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card bp-card">
          <h2>5. Alergi &amp; Catatan Khusus untuk Tim Medis</h2>
          <div className="bp-field">
            <label htmlFor="bp-allergies">Riwayat alergi obat atau kondisi khusus (opsional)</label>
            <input
              id="bp-allergies"
              type="text"
              value={plan.allergies}
              onChange={(e) => setPlan((p) => ({ ...p, allergies: e.target.value }))}
              placeholder="Contoh: Alergi obat tertentu, mata minus tinggi, asma ringan..."
            />
          </div>
          <div className="bp-field">
            <label htmlFor="bp-notes">Pesan hangat tambahan untuk bidan/dokter (opsional)</label>
            <textarea
              id="bp-notes"
              rows={2}
              value={plan.specialNotes}
              onChange={(e) => setPlan((p) => ({ ...p, specialNotes: e.target.value }))}
              placeholder="Contoh: Mohon jelaskan pelan-pelan sebelum tiap tindakan agar Mama merasa tenang."
            />
          </div>
        </section>

        {savedNotice && (
          <div className="bp-saved" role="status" aria-live="polite">
            <Check size={15} aria-hidden="true" />
            <span>Rencana persalinan Mama &amp; Papa tersimpan rapi!</span>
          </div>
        )}

        <div className="bp-actions">
          <button type="submit" className="btn btn-primary btn-full bp-btn">
            <Sparkles size={15} aria-hidden="true" />
            <span>Simpan Birth Plan</span>
          </button>
          <div className="bp-export-row">
            <button
              type="button"
              className="btn btn-secondary bp-btn"
              onClick={() => printBirthPlan({ profile, pregnancyData, plan })}
            >
              <Printer size={15} aria-hidden="true" />
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost bp-btn"
              onClick={handleShareWA}
            >
              <MessageCircle size={15} aria-hidden="true" />
              <span>Kirim ke WA</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default BirthPlan;
