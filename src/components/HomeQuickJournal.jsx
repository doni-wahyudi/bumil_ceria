import { useState } from 'react';
import { PenLine, ArrowRight, Check, Plus, Sparkles } from 'lucide-react';
import { JOURNAL_MOODS } from '../data/islamicGuideData';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import './HomeQuickJournal.css';

function HomeQuickJournal({
  pregnancyData,
  journals = [],
  totalAmalan = 0,
  onSaveEntry,
  onOpenRecap,
  role = 'mama',
}) {
  const [mood, setMood] = useState('tenang');
  const [content, setContent] = useState('');
  const [prayer, setPrayer] = useState('');
  const [showPrayerInput, setShowPrayerInput] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [validationMsg, setValidationMsg] = useState('');

  const currentWeek = pregnancyData?.currentWeek || 1;
  const currentDay = pregnancyData?.currentDay || 0;
  const currentTrimester = pregnancyData?.trimester?.number || 1;
  const latestJournal = journals[0] || null;
  const latestMoodObj = latestJournal
    ? JOURNAL_MOODS.find((m) => m.id === latestJournal.mood) || JOURNAL_MOODS[0]
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanContent = content.trim();
    const cleanPrayer = prayer.trim();
    if (!cleanContent && !cleanPrayer) {
      setValidationMsg('Tulis sedikit cerita, rasa syukur, atau doa singkat dulu ya sebelum disimpan.');
      return;
    }

    setValidationMsg('');
    setSaving(true);
    try {
      await onSaveEntry({
        date: formatLocalYMD(new Date()),
        week: currentWeek,
        day: currentDay,
        trimester: currentTrimester,
        mood,
        title: cleanContent
          ? `Catatan Minggu ${currentWeek}`
          : `Doa Minggu ${currentWeek}`,
        content: cleanContent,
        gratitude: '',
        prayer: cleanPrayer,
      });
      setContent('');
      setPrayer('');
      setShowPrayerInput(false);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      className="home-journal-card card animate-fade-in-up"
      aria-label="Catatan singkat dan rekap bumil"
    >
      <div className="home-journal-header">
        <div className="home-journal-title-wrap">
          <div className="home-journal-icon" aria-hidden="true">
            <PenLine size={16} />
          </div>
          <div>
            <h3>{role === 'papa' ? 'Catatan Papa untuk Mama' : 'Catatan & Doa Bumil'}</h3>
            <p className="home-journal-stats">
              {journals.length} Catatan · {totalAmalan} Amalan Islami
            </p>
          </div>
        </div>

        <button
          type="button"
          className="home-journal-recap-btn"
          onClick={() => onOpenRecap('/islamic-companion?tab=journal')}
        >
          <span>Lihat Rekap</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>

      <form className="home-journal-form" onSubmit={handleSubmit}>
        <div className="home-journal-mood-row" role="group" aria-label="Pilih suasana hati hari ini">
          {JOURNAL_MOODS.map((m) => {
            const active = mood === m.id;
            return (
              <button
                key={m.id}
                type="button"
                className={`home-journal-mood-pill ${active ? 'home-journal-mood-pill--active' : ''}`}
                onClick={() => setMood(m.id)}
                aria-pressed={active}
              >
                <span aria-hidden="true">{m.emoji}</span>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <label htmlFor="home-journal-note" className="home-sr-only">
          Catatan atau perasaan hari ini
        </label>
        <textarea
          id="home-journal-note"
          className="home-journal-textarea"
          rows={2}
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            if (validationMsg) setValidationMsg('');
          }}
          placeholder={
            role === 'papa'
              ? 'Tulis dukungan hangat atau momen hari ini bersama Mama...'
              : 'Tulis rasa syukur, keluhan, atau pesan kecil untuk si Kecil...'
          }
        />

        {showPrayerInput && (
          <div className="home-journal-prayer-wrap">
            <label htmlFor="home-journal-prayer" className="home-journal-prayer-label">
              Doa khusus untuk janin (opsional)
            </label>
            <input
              id="home-journal-prayer"
              type="text"
              className="home-journal-prayer-input"
              value={prayer}
              onChange={(e) => {
                setPrayer(e.target.value);
                if (validationMsg) setValidationMsg('');
              }}
              placeholder="Contoh: Ya Allah, sehatkan dan mudahkan tumbuh kembangnya..."
            />
          </div>
        )}

        {validationMsg && (
          <p className="home-journal-error" role="alert">
            {validationMsg}
          </p>
        )}

        {savedNotice && (
          <div className="home-journal-saved" role="status" aria-live="polite">
            <Check size={15} aria-hidden="true" />
            <span>Indah sekali! Catatan Mama sudah tersimpan rapi di Rekap Bumil.</span>
          </div>
        )}

        <div className="home-journal-actions">
          <button
            type="button"
            className="home-journal-toggle-prayer"
            onClick={() => setShowPrayerInput((prev) => !prev)}
          >
            <Plus size={14} aria-hidden="true" />
            <span>{showPrayerInput ? 'Sembunyikan Doa' : 'Tambah Doa Khusus'}</span>
          </button>

          <button
            type="submit"
            className="btn btn-primary home-journal-submit"
            disabled={saving}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Catatan'}</span>
          </button>
        </div>
      </form>

      {latestJournal ? (
        <div className="home-journal-latest">
          <div className="home-journal-latest-top">
            <span className="home-journal-latest-meta">
              <span aria-hidden="true">{latestMoodObj?.emoji}</span>{' '}
              Catatan terakhir · Minggu {latestJournal.week || currentWeek} Hari ke-
              {latestJournal.day ?? 0}
            </span>
            <span className="home-journal-latest-date">
              {latestJournal.date ? formatDateID(latestJournal.date) : 'Baru saja'}
            </span>
          </div>
          {latestJournal.content && (
            <p className="home-journal-latest-body">{latestJournal.content}</p>
          )}
          {latestJournal.prayer && (
            <p className="home-journal-latest-prayer">
              Doa: &ldquo;{latestJournal.prayer}&rdquo;
            </p>
          )}
        </div>
      ) : (
        <p className="home-journal-empty">
          Setiap hari kehamilan itu berharga. Yuk tulis satu kalimat kecil hari ini agar kenangan manisnya tersimpan indah di Rekap Bumil.
        </p>
      )}
    </section>
  );
}

export default HomeQuickJournal;
