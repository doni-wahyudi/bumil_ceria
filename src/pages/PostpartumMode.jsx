import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Baby,
  Heart,
  Check,
  Sparkles,
  Plus,
  Trash2,
  ShieldCheck,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPostpartumData, savePostpartumData } from '../utils/storage';
import {
  NIFAS_DAILY_CARE,
  NEWBORN_IMMUNIZATIONS,
  NIFAS_CARE_REMINDERS,
} from '../data/postpartumData';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import './PostpartumMode.css';

const INITIAL_POSTPARTUM = {
  born: false,
  birthDate: formatLocalYMD(new Date()),
  babyName: '',
  birthWeightGrams: '',
  birthLengthCm: '',
  deliveryType: 'Persalinan Normal',
  gratitudeNote: '',
  feedingLogs: [],
  completedImmunizations: [],
  nifasChecks: {},
};

function PostpartumMode() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useApp();
  const todayStr = formatLocalYMD(new Date());

  const [data, setData] = useState(INITIAL_POSTPARTUM);
  const [activeTab, setActiveTab] = useState('nifas'); // 'nifas' | 'feeding' | 'immunization'
  const [showBirthForm, setShowBirthForm] = useState(false);
  const [feedSide, setFeedSide] = useState('Kiri');
  const [feedMinutes, setFeedMinutes] = useState('15');
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPostpartumData().then((stored) => {
      if (!cancelled && stored) {
        setData({ ...INITIAL_POSTPARTUM, ...stored });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const persist = async (next) => {
    setData(next);
    await savePostpartumData(next);
  };

  const handleSaveBirth = async (e) => {
    e.preventDefault();
    await persist({ ...data, born: true });
    if (refreshProfile) {
      await refreshProfile();
    }
    setShowBirthForm(false);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3200);
  };

  const handleToggleNifas = async (taskId) => {
    const curList = Array.isArray(data.nifasChecks?.[todayStr]) ? data.nifasChecks[todayStr] : [];
    const nextList = curList.includes(taskId)
      ? curList.filter((id) => id !== taskId)
      : [...curList, taskId];
    await persist({
      ...data,
      nifasChecks: { ...(data.nifasChecks || {}), [todayStr]: nextList },
    });
  };

  const handleAddFeed = async (e) => {
    e.preventDefault();
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const entry = {
      id: `feed_${Date.now()}`,
      date: todayStr,
      time: timeLabel,
      side: feedSide,
      durationMin: parseInt(feedMinutes, 10) || 15,
    };
    await persist({
      ...data,
      feedingLogs: [entry, ...(data.feedingLogs || [])].slice(0, 50),
    });
  };

  const handleDeleteFeed = async (id) => {
    await persist({
      ...data,
      feedingLogs: (data.feedingLogs || []).filter((f) => f.id !== id),
    });
  };

  const handleToggleImmunization = async (id) => {
    const list = Array.isArray(data.completedImmunizations) ? data.completedImmunizations : [];
    const next = list.includes(id) ? list.filter((i) => i !== id) : [...list, id];
    await persist({ ...data, completedImmunizations: next });
  };

  const todayNifasDone = Array.isArray(data.nifasChecks?.[todayStr]) ? data.nifasChecks[todayStr] : [];
  const todayFeeds = (data.feedingLogs || []).filter((f) => f.date === todayStr);

  const daysSinceBirth = (() => {
    if (!data.born || !data.birthDate) return null;
    const [y, m, d] = data.birthDate.split('-').map(Number);
    if (!y || !m || !d) return null;
    const diff = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(y, m - 1, d).getTime()) / 86400000);
    return Math.max(0, diff);
  })();

  return (
    <div className="page-content pp-page" id="postpartum-page">
      <header className="pp-header animate-fade-in-up">
        <button
          type="button"
          className="pp-back-btn"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div>
          <span className="pp-badge">
            <Baby size={13} aria-hidden="true" />
            <span>Nifas 40 Hari &amp; Bayi Baru Lahir</span>
          </span>
          <h1>Mode Pasca-Persalinan</h1>
          <p className="pp-sub">
            Pendamping lembut pemulihan Mama, menyusui awal, dan imunisasi dasar si Kecil
          </p>
        </div>
      </header>

      {/* Birth Celebration Banner / Trigger */}
      <section className="card pp-hero animate-fade-in-up">
        {data.born ? (
          <div className="pp-born-summary">
            <div className="pp-born-head">
              <Sparkles size={18} aria-hidden="true" />
              <strong>Alhamdulillah, Selamat Datang {data.babyName || profile?.babyNickname || 'Si Kecil'}!</strong>
            </div>
            <p className="pp-born-meta tabular-nums">
              Lahir {formatDateID(data.birthDate)}
              {daysSinceBirth !== null ? ` · Hari ke-${daysSinceBirth + 1} bersama si Kecil` : ''}
              {data.birthWeightGrams ? ` · ${data.birthWeightGrams} g` : ''}
              {data.birthLengthCm ? ` · ${data.birthLengthCm} cm` : ''}
            </p>
            {data.gratitudeNote && <p className="pp-born-note">&ldquo;{data.gratitudeNote}&rdquo;</p>}
            <div className="pp-born-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ minHeight: '44px' }}
                onClick={() => setShowBirthForm((v) => !v)}
              >
                Ubah Data Kelahiran
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ minHeight: '44px' }}
                onClick={() => navigate('/islamic-companion?tab=journal')}
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>Arsip Jurnal Kehamilan</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="pp-pre-birth">
            <strong>Menyambut Babak Baru Bersama Si Kecil</strong>
            <p>
              Mama sudah bisa mengintip panduan nifas 40 hari, ASI awal, dan jadwal imunisasi dari sekarang. Saat si Kecil sudah lahir nanti, ketuk tombol di bawah untuk mengabadikan hari kelahirannya.
            </p>
            <button
              type="button"
              className="btn btn-primary btn-full"
              style={{ minHeight: '46px' }}
              onClick={() => setShowBirthForm((v) => !v)}
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>{showBirthForm ? 'Tutup Formulir' : 'Alhamdulillah, Si Kecil Sudah Lahir!'}</span>
            </button>
          </div>
        )}

        {showBirthForm && (
          <form className="pp-birth-form" onSubmit={handleSaveBirth}>
            <div className="pp-field">
              <label htmlFor="pp-baby-name">Nama panggilan si Kecil</label>
              <input
                id="pp-baby-name"
                type="text"
                value={data.babyName}
                onChange={(e) => setData((d) => ({ ...d, babyName: e.target.value }))}
                placeholder={profile?.babyNickname || 'Contoh: Aisyah / Rayyan'}
              />
            </div>
            <div className="pp-grid-2">
              <div className="pp-field">
                <label htmlFor="pp-birth-date">Tanggal Lahir</label>
                <input
                  id="pp-birth-date"
                  type="date"
                  value={data.birthDate}
                  onChange={(e) => setData((d) => ({ ...d, birthDate: e.target.value }))}
                />
              </div>
              <div className="pp-field">
                <label htmlFor="pp-delivery">Proses Persalinan</label>
                <select
                  id="pp-delivery"
                  value={data.deliveryType}
                  onChange={(e) => setData((d) => ({ ...d, deliveryType: e.target.value }))}
                >
                  <option value="Persalinan Normal">Persalinan Normal</option>
                  <option value="Operasi Caesar (SC)">Operasi Caesar (SC)</option>
                  <option value="Persalinan dengan Bantuan">Persalinan dengan Bantuan</option>
                </select>
              </div>
            </div>
            <div className="pp-grid-2">
              <div className="pp-field">
                <label htmlFor="pp-weight">Berat Lahir (gram)</label>
                <input
                  id="pp-weight"
                  type="number"
                  value={data.birthWeightGrams}
                  onChange={(e) => setData((d) => ({ ...d, birthWeightGrams: e.target.value }))}
                  placeholder="3100"
                />
              </div>
              <div className="pp-field">
                <label htmlFor="pp-length">Panjang Lahir (cm)</label>
                <input
                  id="pp-length"
                  type="number"
                  value={data.birthLengthCm}
                  onChange={(e) => setData((d) => ({ ...d, birthLengthCm: e.target.value }))}
                  placeholder="49"
                />
              </div>
            </div>
            <div className="pp-field">
              <label htmlFor="pp-note">Ungkapan syukur hari kelahiran</label>
              <textarea
                id="pp-note"
                rows={2}
                value={data.gratitudeNote}
                onChange={(e) => setData((d) => ({ ...d, gratitudeNote: e.target.value }))}
                placeholder="Alhamdulillah, terima kasih sudah hadir melengkapi kebahagiaan Mama & Papa..."
              />
            </div>
            <button type="submit" className="btn btn-primary btn-full" style={{ minHeight: '46px' }}>
              Simpan Momen Kelahiran
            </button>
          </form>
        )}

        {savedNotice && (
          <div className="pp-saved" role="status" aria-live="polite">
            <Check size={15} aria-hidden="true" />
            <span>MasyaAllah, selamat untuk Mama &amp; Papa! Data kelahiran tersimpan indah.</span>
          </div>
        )}
      </section>

      {/* Tabs */}
      <div className="pp-tabs" role="tablist" aria-label="Menu pasca persalinan">
        {[
          { id: 'nifas', label: 'Nifas 40 Hari' },
          { id: 'feeding', label: `Menyusui (${todayFeeds.length})` },
          { id: 'immunization', label: `Imunisasi (${(data.completedImmunizations || []).length}/${NEWBORN_IMMUNIZATIONS.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={activeTab === t.id}
            className={`pp-tab ${activeTab === t.id ? 'pp-tab--active' : ''}`}
            onClick={() => setActiveTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Nifas 40 Hari */}
      {activeTab === 'nifas' && (
        <section className="pp-section animate-fade-in-up">
          <div className="card pp-card">
            <h2 className="pp-section-title">
              <Heart size={16} aria-hidden="true" /> Perawatan Lembut Mama Hari Ini
            </h2>
            <p className="pp-hint">
              Mama baru saja melewati perjuangan besar. Rawat diri pelan-pelan ya, karena ibu yang bahagia dan pulih adalah hadiah terbaik bagi bayi.
            </p>
            <div className="pp-list">
              {NIFAS_DAILY_CARE.map((item) => {
                const done = todayNifasDone.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`pp-check-row ${done ? 'pp-check-row--done' : ''}`}
                    onClick={() => handleToggleNifas(item.id)}
                    aria-pressed={done}
                  >
                    <span className={`pp-box ${done ? 'pp-box--done' : ''}`} aria-hidden="true">
                      {done && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className="pp-row-text">
                      <strong>{item.title}</strong>
                      <span>{item.subtitle}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="card pp-card pp-info-card">
            <h3 className="pp-section-title">
              <ShieldCheck size={16} aria-hidden="true" /> Jadwal Kontrol Nifas &amp; Sinyal Periksa
            </h3>
            <ul className="pp-bullets">
              {NIFAS_CARE_REMINDERS.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Tab 2: Pelacak Menyusui */}
      {activeTab === 'feeding' && (
        <section className="pp-section animate-fade-in-up">
          <form className="card pp-card" onSubmit={handleAddFeed}>
            <h2 className="pp-section-title">Catat Sesi Menyusui / ASI</h2>
            <p className="pp-hint">
              Catat sisi terakhir agar Mama mudah mengingat giliran menyusui berikutnya.
            </p>
            <div className="pp-side-row" role="group" aria-label="Pilih sisi menyusui">
              {['Kiri', 'Kanan', 'ASIP / Botol'].map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`pp-side-pill ${feedSide === s ? 'pp-side-pill--active' : ''}`}
                  onClick={() => setFeedSide(s)}
                  aria-pressed={feedSide === s}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="pp-feed-row">
              <div className="pp-field">
                <label htmlFor="pp-feed-min">Durasi (menit)</label>
                <input
                  id="pp-feed-min"
                  type="number"
                  min="1"
                  max="120"
                  value={feedMinutes}
                  onChange={(e) => setFeedMinutes(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary pp-feed-btn">
                <Plus size={15} aria-hidden="true" />
                <span>Catat Sesi</span>
              </button>
            </div>
          </form>

          <div className="card pp-card">
            <h3 className="pp-section-title tabular-nums">
              Riwayat Menyusui Hari Ini ({todayFeeds.length} sesi)
            </h3>
            {todayFeeds.length === 0 ? (
              <p className="pp-hint">Belum ada sesi tercatat hari ini. Ketuk &ldquo;Catat Sesi&rdquo; setiap kali selesai menyusui ya Ma.</p>
            ) : (
              <div className="pp-feed-list">
                {todayFeeds.map((f) => (
                  <div key={f.id} className="pp-feed-item">
                    <div className="tabular-nums">
                      <strong>{f.side}</strong> · {f.durationMin} menit · pukul {f.time}
                    </div>
                    <button
                      type="button"
                      className="pp-del-btn"
                      onClick={() => handleDeleteFeed(f.id)}
                      aria-label={`Hapus sesi pukul ${f.time}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Tab 3: Imunisasi Dasar */}
      {activeTab === 'immunization' && (
        <section className="pp-section animate-fade-in-up">
          <div className="card pp-card">
            <h2 className="pp-section-title">Checklist Imunisasi Dasar (Buku KIA / IDAI)</h2>
            <p className="pp-hint">
              Tandai tiap imunisasi yang sudah diterima si Kecil agar jadwal perlindungannya terpantau rapi.
            </p>
            <div className="pp-list">
              {NEWBORN_IMMUNIZATIONS.map((imm) => {
                const done = (data.completedImmunizations || []).includes(imm.id);
                return (
                  <button
                    key={imm.id}
                    type="button"
                    className={`pp-check-row ${done ? 'pp-check-row--done' : ''}`}
                    onClick={() => handleToggleImmunization(imm.id)}
                    aria-pressed={done}
                  >
                    <span className={`pp-box ${done ? 'pp-box--done' : ''}`} aria-hidden="true">
                      {done && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span className="pp-row-text">
                      <span className="pp-imm-age">{imm.age}</span>
                      <strong>{imm.name}</strong>
                      <span>{imm.desc}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default PostpartumMode;
