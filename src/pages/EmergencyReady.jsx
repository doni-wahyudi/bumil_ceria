import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldAlert,
  Navigation,
  PhoneCall,
  MessageCircle,
  Copy,
  Check,
  Activity,
  AlertTriangle,
  Car,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCustomProviders } from '../utils/storage';
import { LAMPUNG_HOSPITALS } from '../data/lampungHospitals';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './EmergencyReady.css';

const FINAL_GRAB_ITEMS = [
  { id: 'grab-kia', label: 'Buku KIA (Buku Pink) & Hasil USG/Lab terakhir' },
  { id: 'grab-id', label: 'KTP Suami & Istri, Kartu Keluarga (KK), & Kartu BPJS / Asuransi' },
  { id: 'grab-bag', label: 'Tas Bersalin Mama & Tas Perlengkapan Bayi' },
  { id: 'grab-phone', label: 'HP, Charger / Powerbank, Dompet & Uang Tunai / E-Toll' },
  { id: 'grab-snack', label: 'Air minum, kurma/camilan ringan, & kain/handuk cadangan di mobil' },
];

const GO_TO_ER_SIGNS = [
  'Kontraksi teratur pola 5-1-1 (jarak 5 menit, durasi 1 menit, selama 1 jam).',
  'Air ketuban pecah atau merembes terus (terutama bila berwarna kehijauan/kecokelatan).',
  'Perdarahan segar dari jalan lahir (bukan sekadar lendir bercampur sedikit bercak).',
  'Gerakan janin terasa sangat berkurang (< 10 gerakan dalam 2 jam).',
  'Sakit kepala hebat, pandangan kabur, nyeri ulu hati tajam, atau tensi >= 140/90 mmHg.',
];

function EmergencyReady() {
  const navigate = useNavigate();
  const { profile, pregnancyData } = useApp();
  const [providers, setProviders] = useState([]);
  const [checkedGrab, setCheckedGrab] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCustomProviders().then((list) => {
      if (!cancelled && Array.isArray(list)) setProviders(list);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const primaryCustom =
    providers.find((p) => p.isFavorite && p.phone) || providers.find((p) => p.phone) || null;
  const fallbackHospital = LAMPUNG_HOSPITALS[0];

  const targetHospitalName =
    profile?.hospitalName || primaryCustom?.name || fallbackHospital?.name || 'RSIA Rujukan Terdekat';
  const targetAddress = profile?.hospitalAddress || primaryCustom?.address || fallbackHospital?.address || '';
  const targetPhone = primaryCustom?.phone || fallbackHospital?.phoneRaw || fallbackHospital?.phone || '';

  const mapsQuery = encodeURIComponent(
    `${targetHospitalName}${targetAddress ? ` ${targetAddress}` : ''}`.trim(),
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  const mamaName = profile?.mamaName || 'Mama';
  const broadcastText = `Assalamualaikum, mohon doanya ya. ${mamaName} (usia kehamilan ${pregnancyData?.currentWeek || '-'} minggu) sedang bersiap menuju ${targetHospitalName} untuk pemeriksaan / persalinan. Mohon doa kelancaran dan keselamatan bagi Ibu dan Si Kecil.`;

  const toggleGrab = (id) => {
    setCheckedGrab((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleCopyBroadcast = async () => {
    try {
      await navigator.clipboard?.writeText(broadcastText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const p4k = profile?.p4k || {};

  return (
    <div className="page-content em-page" id="emergency-ready-page">
      <header className="em-header animate-fade-in-up">
        <button type="button" className="em-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="em-header__text">
          <span className="em-header__badge">
            <ShieldAlert size={13} aria-hidden="true" />
            Mode Siaga Papa · 1-Tap
          </span>
          <h1>Siaga Berangkat Lahiran</h1>
          <p className="em-header__sub">
            Tarik napas tenang ya Pa. Semua tombol penting menuju RS sudah terkumpul di satu layar ini.
          </p>
        </div>
      </header>

      {/* 3 Big 1-Tap Action Buttons */}
      <section className="em-hero card" aria-label="Aksi darurat cepat menuju rumah sakit">
        <div className="em-dest">
          <span className="em-dest__label">RS / Faskes Tujuan</span>
          <strong>{targetHospitalName}</strong>
          {targetAddress && <span>{targetAddress}</span>}
        </div>

        <div className="em-action-grid">
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="em-big-btn em-big-btn--maps"
          >
            <Navigation size={20} aria-hidden="true" />
            <span>Buka Rute Google Maps</span>
          </a>

          {targetPhone && (
            <a
              href={`tel:${String(targetPhone).replace(/[^\d+]/g, '')}`}
              className="em-big-btn em-big-btn--call"
            >
              <PhoneCall size={20} aria-hidden="true" />
              <span className="tabular-nums">Telepon IGD ({targetPhone})</span>
            </a>
          )}

          <button
            type="button"
            className="em-big-btn em-big-btn--wa"
            onClick={() => openWhatsAppMessage('', broadcastText)}
          >
            <MessageCircle size={20} aria-hidden="true" />
            <span>Kirim Kabar WA ke Keluarga</span>
          </button>

          <button
            type="button"
            className="em-big-btn em-big-btn--tool"
            onClick={() => navigate('/labor-tools')}
          >
            <Activity size={20} aria-hidden="true" />
            <span>Buka Timer Kontraksi 5-1-1</span>
          </button>
        </div>

        <button type="button" className="btn btn-ghost btn-sm em-copy-btn" onClick={handleCopyBroadcast}>
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? 'Pesan Kabar Tersalin' : 'Salin Teks Kabar Keluarga'}</span>
        </button>
      </section>

      {/* Final 5-Item Grab Checklist Before Starting the Car */}
      <section className="em-card card" aria-label="Cek cepat sebelum nyalakan kendaraan">
        <div className="em-card__head">
          <Car size={18} aria-hidden="true" />
          <h2>Cek Cepat Sebelum Berangkat ({checkedGrab.length}/{FINAL_GRAB_ITEMS.length})</h2>
        </div>

        <ul className="em-grab-list">
          {FINAL_GRAB_ITEMS.map((item) => {
            const done = checkedGrab.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className={`em-grab-btn ${done ? 'em-grab-btn--done' : ''}`}
                  onClick={() => toggleGrab(item.id)}
                  aria-pressed={done}
                >
                  <span className={`em-grab-box ${done ? 'em-grab-box--done' : ''}`} aria-hidden="true">
                    {done && <Check size={14} strokeWidth={2.75} />}
                  </span>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* P4K Snapshot */}
      <section className="em-card card" aria-label="Ringkasan data darurat P4K">
        <h2 className="em-subtitle">Data Penting P4K &amp; Pendonor</h2>
        <div className="em-p4k-grid">
          <div className="em-p4k-box">
            <span>Golongan Darah Mama</span>
            <strong>{p4k.bloodType || 'Belum diisi di Profil'}</strong>
          </div>
          <div className="em-p4k-box">
            <span>Calon Pendonor</span>
            <strong>{p4k.donorName || 'Belum diisi di Profil'}</strong>
          </div>
          <div className="em-p4k-box">
            <span>Transportasi Siaga</span>
            <strong>{p4k.transport || 'Kendaraan pribadi / ojek online'}</strong>
          </div>
          <div className="em-p4k-box">
            <span>Penjamin Biaya</span>
            <strong>{(profile?.insuranceType || 'BPJS').toUpperCase()}</strong>
          </div>
        </div>
      </section>

      {/* Go-To-ER Red Flags */}
      <section className="em-card em-card--danger card" aria-label="Tanda harus segera ke IGD">
        <div className="em-card__head em-card__head--danger">
          <AlertTriangle size={18} aria-hidden="true" />
          <h2>Kapan Harus Segera ke IGD Sekarang</h2>
        </div>
        <ul className="em-signs-list">
          {GO_TO_ER_SIGNS.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default EmergencyReady;
