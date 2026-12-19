import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  HeartPulse,
  Check,
  Trash2,
  Printer,
  MessageCircle,
  Calendar,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSymptomLogs, saveSymptomLog, deleteSymptomLog } from '../utils/storage';
import { SYMPTOM_CATALOG, SEVERITY_LEVELS, SLEEP_OPTIONS } from '../data/symptomCatalog';
import { getWeeklyHealthGuide } from '../data/weeklyHealthCareData';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import { printSymptomRecap } from '../utils/exportData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './SymptomTracker.css';

function SymptomTracker() {
  const navigate = useNavigate();
  const { profile, pregnancyData } = useApp();
  const currentWeek = pregnancyData?.currentWeek || 1;
  const currentDay = pregnancyData?.currentDay || 0;
  const trimester = pregnancyData?.trimester?.number || 1;
  const todayStr = formatLocalYMD(new Date());

  const [logs, setLogs] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState({}); // { [id]: 'ringan' | 'sedang' | 'berat' }
  const [sleepQuality, setSleepQuality] = useState('cukup');
  const [notes, setNotes] = useState('');
  const [rangeDays, setRangeDays] = useState(14);
  const [savedNotice, setSavedNotice] = useState(false);
  const [formHint, setFormHint] = useState('');

  useEffect(() => {
    let cancelled = false;
    getSymptomLogs().then((data) => {
      if (!cancelled) setLogs(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleSymptom = (id) => {
    setFormHint('');
    setSelectedSymptoms((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = 'ringan';
      return next;
    });
  };

  const setSeverity = (id, level) => {
    setSelectedSymptoms((prev) => ({ ...prev, [id]: level }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const symList = Object.entries(selectedSymptoms).map(([id, severity]) => ({
      id,
      severity,
    }));
    if (symList.length === 0 && !notes.trim()) {
      setFormHint('Pilih minimal satu keluhan yang dirasakan atau tuliskan catatan singkat dulu ya Ma.');
      return;
    }
    setFormHint('');
    await saveSymptomLog({
      date: todayStr,
      week: currentWeek,
      day: currentDay,
      trimester,
      symptoms: symList,
      sleepQuality,
      notes: notes.trim(),
    });
    const updated = await getSymptomLogs();
    setLogs(updated);
    setSelectedSymptoms({});
    setNotes('');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3200);
  };

  const handleDelete = async (id) => {
    const updated = await deleteSymptomLog(id);
    setLogs(updated);
  };

  const recentLogs = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - rangeDays);
    const cutoffStr = formatLocalYMD(cutoff);
    return logs.filter((entry) => String(entry.date || '') >= cutoffStr);
  }, [logs, rangeDays]);

  const frequencyStats = useMemo(() => {
    const counts = {};
    recentLogs.forEach((entry) => {
      (entry.symptoms || []).forEach((s) => {
        counts[s.id] = (counts[s.id] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([id, count]) => ({
        id,
        count,
        meta: SYMPTOM_CATALOG.find((c) => c.id === id) || { label: id, emoji: '•' },
      }))
      .sort((a, b) => b.count - a.count);
  }, [recentLogs]);

  const maxFreq = frequencyStats[0]?.count || 1;
  const weeklyGuide = getWeeklyHealthGuide(currentWeek);

  const handleShareWA = () => {
    const topText = frequencyStats.length
      ? frequencyStats
          .slice(0, 5)
          .map((item) => `- ${item.meta.label}: ${item.count}x`)
          .join('\n')
      : '- Belum ada keluhan dominan, Alhamdulillah kondisi nyaman.';
    const msg = [
      `Rekap Kondisi Harian Mama (${rangeDays} Hari Terakhir)`,
      `Usia Kehamilan: Minggu ${currentWeek}, Hari ke-${currentDay} (TM ${trimester})`,
      '',
      'Keluhan yang paling sering tercatat:',
      topText,
      '',
      'Dicatat lewat aplikasi Sahabat Bumil sebagai bahan diskusi saat kontrol.',
    ].join('\n');
    openWhatsAppMessage(profile?.papaWhatsapp || '', msg);
  };

  return (
    <div className="page-content sym-page" id="symptom-tracker-page">
      <header className="sym-header animate-fade-in-up">
        <button
          type="button"
          className="sym-back-btn"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div>
          <span className="sym-badge">
            <HeartPulse size={13} aria-hidden="true" />
            <span>Catatan Kondisi Harian</span>
          </span>
          <h1>Pelacak Gejala &amp; Keluhan</h1>
          <p className="sym-sub tabular-nums">
            Minggu {currentWeek}, Hari ke-{currentDay} · Rekap nyaman untuk dibawa saat kontrol
          </p>
        </div>
      </header>

      {/* Check-in Form */}
      <form className="card sym-form animate-fade-in-up" onSubmit={handleSave}>
        <h2 className="sym-section-title">Apa yang Tubuh Mama Rasakan Hari Ini?</h2>
        <p className="sym-hint">
          Setiap rasa yang Mama alami itu valid. Mencatatnya pelan-pelan membantu dokter memahami pola tubuh Mama dengan lebih tepat.
        </p>

        <div className="sym-chip-grid" role="group" aria-label="Pilih keluhan hari ini">
          {SYMPTOM_CATALOG.map((item) => {
            const active = Boolean(selectedSymptoms[item.id]);
            return (
              <button
                key={item.id}
                type="button"
                className={`sym-chip ${active ? 'sym-chip--active' : ''}`}
                onClick={() => toggleSymptom(item.id)}
                aria-pressed={active}
              >
                <span aria-hidden="true">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Severity picker for selected symptoms */}
        {Object.keys(selectedSymptoms).length > 0 && (
          <div className="sym-severity-box">
            <span className="sym-field-label">Seberapa terasa hari ini?</span>
            {Object.entries(selectedSymptoms).map(([id, sev]) => {
              const meta = SYMPTOM_CATALOG.find((c) => c.id === id);
              return (
                <div key={id} className="sym-sev-row">
                  <span className="sym-sev-name">
                    {meta?.emoji} {meta?.label}
                  </span>
                  <div className="sym-sev-pills" role="group" aria-label={`Tingkat ${meta?.label}`}>
                    {SEVERITY_LEVELS.map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        className={`sym-sev-pill ${sev === lvl.id ? 'sym-sev-pill--active' : ''}`}
                        onClick={() => setSeverity(id, lvl.id)}
                        aria-pressed={sev === lvl.id}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Sleep quality */}
        <div className="sym-sleep-wrap">
          <span className="sym-field-label">Kualitas tidur Mama semalam</span>
          <div className="sym-sleep-row" role="group" aria-label="Kualitas tidur semalam">
            {SLEEP_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`sym-sleep-pill ${sleepQuality === opt.id ? 'sym-sleep-pill--active' : ''}`}
                onClick={() => setSleepQuality(opt.id)}
                aria-pressed={sleepQuality === opt.id}
              >
                <span aria-hidden="true">{opt.emoji}</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sym-notes-wrap">
          <label htmlFor="sym-notes-input" className="sym-field-label">
            Catatan tambahan (opsional)
          </label>
          <textarea
            id="sym-notes-input"
            className="sym-textarea"
            rows={2}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              if (formHint) setFormHint('');
            }}
            placeholder="Misal: mual berkurang setelah minum air jahe hangat, atau kaki lebih lega setelah diganjal bantal..."
          />
        </div>

        {formHint && (
          <p className="sym-error" role="alert">
            {formHint}
          </p>
        )}

        {savedNotice && (
          <div className="sym-saved" role="status" aria-live="polite">
            <Check size={15} aria-hidden="true" />
            <span>Terima kasih sudah mendengarkan tubuh Mama hari ini! Catatan tersimpan rapi.</span>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full sym-submit-btn">
          <Sparkles size={15} aria-hidden="true" />
          <span>Simpan Catatan Gejala</span>
        </button>
      </form>

      {/* Gentle contextual relief tip */}
      {weeklyGuide?.complaints?.[0] && (
        <section className="card sym-tip-card animate-fade-in-up" aria-label="Tips alami minggu ini">
          <div className="sym-tip-head">
            <Lightbulb size={16} aria-hidden="true" />
            <strong>Tips Lembut Minggu {currentWeek}: {weeklyGuide.complaints[0].label}</strong>
          </div>
          <p>{weeklyGuide.complaints[0].activityFirst[0]}</p>
          <p>{weeklyGuide.complaints[0].herbalNatural[0]}</p>
        </section>
      )}

      {/* Recap & Frequency Chart */}
      <section className="card sym-recap animate-fade-in-up" aria-label="Rekap keluhan untuk kontrol dokter">
        <div className="sym-recap-head">
          <div>
            <h2 className="sym-section-title">Rekap untuk Kontrol Dokter</h2>
            <p className="sym-hint tabular-nums">
              {recentLogs.length} catatan dalam {rangeDays} hari terakhir
            </p>
          </div>
          <div className="sym-range-pills" role="group" aria-label="Rentang waktu rekap">
            {[7, 14, 30].map((d) => (
              <button
                key={d}
                type="button"
                className={`sym-range-btn ${rangeDays === d ? 'sym-range-btn--active' : ''}`}
                onClick={() => setRangeDays(d)}
                aria-pressed={rangeDays === d}
              >
                {d} hr
              </button>
            ))}
          </div>
        </div>

        {frequencyStats.length > 0 ? (
          <div className="sym-bars">
            {frequencyStats.map((item) => (
              <div key={item.id} className="sym-bar-row">
                <div className="sym-bar-meta">
                  <span>
                    {item.meta.emoji} {item.meta.label}
                  </span>
                  <strong className="tabular-nums">{item.count}x</strong>
                </div>
                <div className="sym-bar-track">
                  <div
                    className="sym-bar-fill"
                    style={{ width: `${Math.max(12, Math.round((item.count / maxFreq) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="sym-empty-text">
            Belum ada keluhan tercatat pada rentang ini. Semoga Mama selalu merasa nyaman dan bugar ya!
          </p>
        )}

        <div className="sym-export-row">
          <button
            type="button"
            className="btn btn-secondary btn-sm sym-export-btn"
            onClick={() => printSymptomRecap({ profile, pregnancyData, logs: recentLogs, frequencyStats, rangeDays })}
          >
            <Printer size={15} aria-hidden="true" />
            <span>Cetak Rekap Kontrol</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm sym-export-btn"
            onClick={handleShareWA}
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>Kirim ke WA</span>
          </button>
        </div>
      </section>

      {/* Chronological History */}
      <section className="sym-history animate-fade-in-up" aria-label="Riwayat catatan gejala">
        <h2 className="sym-section-title">Riwayat Harian</h2>
        {recentLogs.length === 0 ? (
          <div className="card sym-empty-card">
            <p>Belum ada riwayat pada rentang ini. Yuk catat kondisi Mama kapan saja dibutuhkan.</p>
          </div>
        ) : (
          <div className="sym-history-list">
            {recentLogs.map((entry) => {
              const sleepObj = SLEEP_OPTIONS.find((s) => s.id === entry.sleepQuality);
              return (
                <article key={entry.id} className="card sym-log-card">
                  <div className="sym-log-top">
                    <div className="sym-log-meta tabular-nums">
                      <Calendar size={13} aria-hidden="true" />
                      <strong>{formatDateID(entry.date)}</strong>
                      <span>· Mg {entry.week}, Hr {entry.day || 0}</span>
                      {sleepObj && <span>· Tidur: {sleepObj.label}</span>}
                    </div>
                    <button
                      type="button"
                      className="sym-del-btn"
                      onClick={() => handleDelete(entry.id)}
                      aria-label={`Hapus catatan tanggal ${entry.date}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>

                  {entry.symptoms?.length > 0 && (
                    <div className="sym-log-tags">
                      {entry.symptoms.map((s) => {
                        const meta = SYMPTOM_CATALOG.find((c) => c.id === s.id);
                        const sevMeta = SEVERITY_LEVELS.find((l) => l.id === s.severity);
                        return (
                          <span key={s.id} className={`sym-log-tag sym-log-tag--${s.severity}`}>
                            {meta?.emoji} {meta?.label || s.id} ({sevMeta?.label || s.severity})
                          </span>
                        );
                      })}
                    </div>
                  )}

                  {entry.notes && <p className="sym-log-notes">{entry.notes}</p>}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default SymptomTracker;
