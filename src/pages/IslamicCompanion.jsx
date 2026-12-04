import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Headphones,
  Heart,
  Check,
  Sparkles,
  PenLine,
  Trash2,
  Printer,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Calendar,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getIslamicDailyLogs,
  toggleIslamicDailyTask,
  getIslamicLibraryDone,
  toggleIslamicLibraryItem,
  getJournalEntries,
  saveJournalEntry,
  deleteJournalEntry,
} from '../utils/storage';
import {
  ISLAMIC_DAILY_TARGETS,
  ISLAMIC_LIBRARY_ITEMS,
  JOURNAL_MOODS,
  TRIMESTER_ISLAMIC_GUIDANCE,
  getDuasForTrimester,
  isLibraryForTrimester,
} from '../data/islamicGuideData';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import { openWhatsAppMessage, buildJournalRecapMessage } from '../utils/whatsappShare';
import { printIslamicJournalRecap } from '../utils/exportData';
import './IslamicCompanion.css';

function IslamicCompanion() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, pregnancyData } = useApp();

  const currentWeek = pregnancyData?.currentWeek || 1;
  const currentDay = pregnancyData?.currentDay || 0;
  const currentTrimester = pregnancyData?.trimester?.number || 1;
  const totalDaysElapsed = Math.max(1, pregnancyData?.totalDaysElapsed || 1);
  const childNumber = profile?.childNumber || 1;
  const todayStr = formatLocalYMD(new Date());

  const searchKey = searchParams.toString();
  const initialTab = searchParams.get('tab');
  const resolvedTab = ['daily', 'library', 'journal'].includes(initialTab) ? initialTab : 'daily';
  const resolvedShowDuas = searchParams.get('duas') === '1';

  const [tabState, setTabState] = useState({ key: searchKey, tab: resolvedTab });
  const activeTab = tabState.key === searchKey ? tabState.tab : resolvedTab;
  const setActiveTab = (tab) => setTabState({ key: searchKey, tab });

  const [selectedTrimester, setSelectedTrimester] = useState(currentTrimester);
  const [duasState, setDuasState] = useState({ key: searchKey, open: resolvedShowDuas });
  const showDuas = duasState.key === searchKey ? duasState.open : resolvedShowDuas;
  const setShowDuas = (updater) =>
    setDuasState((prev) => {
      const currentVal = prev.key === searchKey ? prev.open : resolvedShowDuas;
      const nextVal = typeof updater === 'function' ? updater(currentVal) : updater;
      return { key: searchKey, open: nextVal };
    });

  const [dailyLogs, setDailyLogs] = useState({});
  const [libraryDone, setLibraryDone] = useState([]);
  const [libFilter, setLibFilter] = useState('trimester'); // 'trimester' | 'all' | 'buku' | 'podcast' | 'murottal'

  const [journals, setJournals] = useState([]);
  const [recapFilter, setRecapFilter] = useState('all'); // 'all' | '1' | '2' | '3'
  const [journalForm, setJournalForm] = useState({
    mood: 'tenang',
    title: '',
    content: '',
    gratitude: '',
    prayer: '',
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    async function loadAll() {
      const [dLogs, libIds, jList] = await Promise.all([
        getIslamicDailyLogs(),
        getIslamicLibraryDone(),
        getJournalEntries(),
      ]);
      setDailyLogs(dLogs);
      setLibraryDone(libIds);
      setJournals(jList);
    }
    loadAll();
  }, []);

  const handleToggleDaily = async (taskId) => {
    const updated = await toggleIslamicDailyTask(todayStr, taskId);
    setDailyLogs({ ...updated });
  };

  const handleToggleLibrary = async (itemId) => {
    const updated = await toggleIslamicLibraryItem(itemId);
    setLibraryDone([...updated]);
  };

  const handleSaveJournal = async (e) => {
    e.preventDefault();
    if (!journalForm.content.trim()) return;
    const saved = await saveJournalEntry({
      date: todayStr,
      week: currentWeek,
      day: currentDay,
      trimester: currentTrimester,
      mood: journalForm.mood,
      title: journalForm.title.trim(),
      content: journalForm.content.trim(),
      gratitude: journalForm.gratitude.trim(),
      prayer: journalForm.prayer.trim(),
    });
    setJournals((prev) => [saved, ...prev]);
    setJournalForm({
      mood: journalForm.mood,
      title: '',
      content: '',
      gratitude: '',
      prayer: '',
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleDeleteJournal = async (id) => {
    const updated = await deleteJournalEntry(id);
    setJournals(updated);
  };

  const todayCompletedIds = Array.isArray(dailyLogs[todayStr]) ? dailyLogs[todayStr] : [];

  const trimesterTargets = ISLAMIC_DAILY_TARGETS[selectedTrimester] || ISLAMIC_DAILY_TARGETS[1];
  const todayTargetDoneCount = trimesterTargets.filter((t) => todayCompletedIds.includes(t.id)).length;

  const progressStats = useMemo(() => {
    const dayEntries = Object.entries(dailyLogs).filter(([, arr]) => Array.isArray(arr) && arr.length > 0);
    const activeDays = dayEntries.length;
    const totalCheckmarks = dayEntries.reduce((sum, [, arr]) => sum + arr.length, 0);
    const tmCounts = { 1: 0, 2: 0, 3: 0 };
    dayEntries.forEach(([, arr]) => {
      arr.forEach((id) => {
        if (String(id).startsWith('tm1-')) tmCounts[1] += 1;
        else if (String(id).startsWith('tm2-')) tmCounts[2] += 1;
        else if (String(id).startsWith('tm3-')) tmCounts[3] += 1;
      });
    });
    const consistencyPct = Math.min(100, Math.round((activeDays / Math.max(1, totalDaysElapsed)) * 100));
    return { activeDays, totalCheckmarks, tmCounts, consistencyPct };
  }, [dailyLogs, totalDaysElapsed]);

  const orderedDuas = useMemo(() => getDuasForTrimester(selectedTrimester), [selectedTrimester]);

  const filteredLibrary = useMemo(() => {
    const base =
      libFilter === 'trimester'
        ? ISLAMIC_LIBRARY_ITEMS.filter((item) => isLibraryForTrimester(item, currentTrimester))
        : libFilter === 'all'
          ? ISLAMIC_LIBRARY_ITEMS
          : ISLAMIC_LIBRARY_ITEMS.filter((item) => item.type === libFilter);

    return [...base].sort((a, b) => {
      const aMatch = isLibraryForTrimester(a, currentTrimester) ? 0 : 1;
      const bMatch = isLibraryForTrimester(b, currentTrimester) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [libFilter, currentTrimester]);

  const filteredJournals = useMemo(() => {
    if (recapFilter === 'all') return journals;
    return journals.filter((j) => String(j.trimester || 1) === recapFilter);
  }, [journals, recapFilter]);

  const recapSummary = useMemo(() => {
    const moodCounts = {};
    JOURNAL_MOODS.forEach((m) => {
      moodCounts[m.id] = 0;
    });
    filteredJournals.forEach((j) => {
      if (moodCounts[j.mood] !== undefined) {
        moodCounts[j.mood] += 1;
      }
    });
    const prayers = filteredJournals.map((j) => j.prayer).filter(Boolean);
    return {
      totalNotes: filteredJournals.length,
      prayersCount: prayers.length,
      latestPrayer: prayers[0] || '',
      moodCounts,
    };
  }, [filteredJournals]);

  const libPct = Math.round((libraryDone.length / ISLAMIC_LIBRARY_ITEMS.length) * 100);

  return (
    <div className="page-content islamic-page" id="islamic-companion-page">
      {/* Header */}
      <header className="ic-header animate-fade-in-up">
        <button
          type="button"
          className="ic-back-btn"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="ic-header-text">
          <div className="ic-header-badge">
            <Sparkles size={13} aria-hidden="true" />
            <span>
              Anak ke-{childNumber}
              {profile?.babyNickname ? ` (${profile.babyNickname})` : ''}
            </span>
          </div>
          <h1>Bumil Islami &amp; Catatan</h1>
          <p className="ic-header-sub tabular-nums">
            Minggu {currentWeek}, Hari ke-{currentDay} · Trimester {currentTrimester}
          </p>
        </div>
      </header>

      {/* Tabs */}
      <div className="ic-tabs animate-fade-in-up" style={{ animationDelay: '40ms' }} role="tablist" aria-label="Menu Pendamping Islami">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'daily'}
          className={`ic-tab-btn ${activeTab === 'daily' ? 'ic-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          <Heart size={15} aria-hidden="true" />
          <span>Target Harian</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'library'}
          className={`ic-tab-btn ${activeTab === 'library' ? 'ic-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('library')}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>Pustaka ({libraryDone.length}/{ISLAMIC_LIBRARY_ITEMS.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'journal'}
          className={`ic-tab-btn ${activeTab === 'journal' ? 'ic-tab-btn--active' : ''}`}
          onClick={() => setActiveTab('journal')}
        >
          <PenLine size={15} aria-hidden="true" />
          <span>Catatan &amp; Rekap ({journals.length})</span>
        </button>
      </div>

      {/* TAB 1: TARGET HARIAN ISLAMI */}
      {activeTab === 'daily' && (
        <div className="ic-section animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          {/* Journey Progress Summary */}
          <section className="ic-progress-card card" aria-label="Progres target Islami selama kehamilan">
            <div className="ic-prog-top">
              <div>
                <span className="eyebrow">Progres Awal s/d Akhir</span>
                <h2 className="ic-prog-title tabular-nums">
                  {todayTargetDoneCount} / {trimesterTargets.length} Target Hari Ini
                </h2>
              </div>
              <div className="ic-prog-pill tabular-nums">{progressStats.consistencyPct}% Aktif</div>
            </div>

            <div
              className="ic-prog-track"
              role="progressbar"
              aria-valuenow={progressStats.consistencyPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="ic-prog-fill"
                style={{ width: `${Math.max(4, progressStats.consistencyPct)}%` }}
              />
            </div>

            <div className="ic-prog-stats tabular-nums">
              <div className="ic-stat-chip">
                <span>Hari Aktif</span>
                <strong>{progressStats.activeDays} / {totalDaysElapsed} hr</strong>
              </div>
              <div className="ic-stat-chip">
                <span>Total Amalan</span>
                <strong>{progressStats.totalCheckmarks} centang</strong>
              </div>
              <div className="ic-stat-chip">
                <span>TM1 / TM2 / TM3</span>
                <strong>
                  {progressStats.tmCounts[1]} / {progressStats.tmCounts[2]} / {progressStats.tmCounts[3]}
                </strong>
              </div>
            </div>
          </section>

          {/* Trimester Selector (Adaptive Target Difficulty) */}
          <div className="ic-tm-row" role="group" aria-label="Pilih target sesuai trimester">
            {[
              { tm: 1, title: 'TM 1', sub: 'Istirahat & Murottal' },
              { tm: 2, title: 'TM 2', sub: 'Tilawah & Belajar' },
              { tm: 3, title: 'TM 3', sub: 'Siap Lahir' },
            ].map((item) => (
              <button
                key={item.tm}
                type="button"
                aria-pressed={selectedTrimester === item.tm}
                className={`ic-tm-btn ${selectedTrimester === item.tm ? 'ic-tm-btn--active' : ''}`}
                onClick={() => setSelectedTrimester(item.tm)}
              >
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </button>
            ))}
          </div>

          <p className="ic-tm-note">
            {(TRIMESTER_ISLAMIC_GUIDANCE[selectedTrimester] || TRIMESTER_ISLAMIC_GUIDANCE[1]).note}
          </p>

          {/* Daily Checklist */}
          <div className="ic-checklist">
            {trimesterTargets.map((task) => {
              const isDone = todayCompletedIds.includes(task.id);
              return (
                <button
                  key={task.id}
                  type="button"
                  aria-pressed={isDone}
                  className={`ic-check-card card ${isDone ? 'ic-check-card--done' : ''}`}
                  onClick={() => handleToggleDaily(task.id)}
                >
                  <span className={`ic-checkbox ${isDone ? 'ic-checkbox--done' : ''}`} aria-hidden="true">
                    {isDone && <Check size={14} strokeWidth={3} />}
                  </span>
                  <span className="ic-check-body">
                    <span className="ic-check-top">
                      <span className="ic-cat-pill">{task.category}</span>
                      <strong>{task.title}</strong>
                    </span>
                    <span className="ic-check-sub">{task.subtitle}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Collapsible Duas Section */}
          <section className="ic-duas-wrap card">
            <button
              type="button"
              className="ic-duas-toggle"
              onClick={() => setShowDuas((prev) => !prev)}
              aria-expanded={showDuas}
            >
              <div>
                <strong>Doa Pilihan Trimester {selectedTrimester} &amp; Menjelang Lahir</strong>
                <span>{orderedDuas.length} doa Al-Qur&apos;an dan doa kelapangan beserta arti</span>
              </div>
              {showDuas ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            </button>

            {showDuas && (
              <div className="ic-duas-list animate-fade-in-up">
                {orderedDuas.map((dua) => (
                  <article key={dua.id} className="ic-dua-item">
                    {dua.stageLabel && <span className="ic-cat-pill">{dua.stageLabel}</span>}
                    <h3>{dua.title}</h3>
                    <p className="ic-dua-arabic" dir="rtl" lang="ar">
                      {dua.arabic}
                    </p>
                    <p className="ic-dua-latin">{dua.latin}</p>
                    <p className="ic-dua-trans">&quot;{dua.translation}&quot;</p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: PUSTAKA BUKU, PODCAST & MUROTTAL */}
      {activeTab === 'library' && (
        <div className="ic-section animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          <section className="ic-progress-card card">
            <div className="ic-prog-top">
              <div>
                <span className="eyebrow">Checklist Bacaan, Podcast &amp; Murottal</span>
                <h2 className="ic-prog-title tabular-nums">
                  {libraryDone.length} dari {ISLAMIC_LIBRARY_ITEMS.length} Rekomendasi Selesai
                </h2>
              </div>
              <div className="ic-prog-pill tabular-nums">{libPct}%</div>
            </div>
            <div className="ic-prog-track" role="progressbar" aria-valuenow={libPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="ic-prog-fill" style={{ width: `${Math.max(4, libPct)}%` }} />
            </div>
          </section>

          <div className="ic-filter-row" role="group" aria-label="Filter kategori pustaka">
            {[
              { id: 'trimester', label: `Cocok TM ${currentTrimester}` },
              { id: 'all', label: 'Semua' },
              { id: 'murottal', label: 'Murottal' },
              { id: 'podcast', label: 'Podcast' },
              { id: 'buku', label: 'Buku Bacaan' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={libFilter === f.id}
                className={`ic-filter-pill ${libFilter === f.id ? 'ic-filter-pill--active' : ''}`}
                onClick={() => setLibFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="ic-lib-list">
            {filteredLibrary.map((item) => {
              const isDone = libraryDone.includes(item.id);
              const TypeIcon = item.type === 'buku' ? BookOpen : Headphones;
              const typeLabel =
                item.type === 'buku'
                  ? 'Buku'
                  : item.type === 'podcast'
                    ? 'Podcast'
                    : 'Murottal';

              return (
                <article
                  key={item.id}
                  className={`ic-lib-card card ${isDone ? 'ic-lib-card--done' : ''}`}
                >
                  <button
                    type="button"
                    aria-pressed={isDone}
                    className="ic-lib-toggle"
                    onClick={() => handleToggleLibrary(item.id)}
                  >
                    <span className={`ic-checkbox ${isDone ? 'ic-checkbox--done' : ''}`} aria-hidden="true">
                      {isDone && <Check size={14} strokeWidth={3} />}
                    </span>
                    <span className="ic-lib-body">
                      <span className="ic-lib-badges">
                        <span className="ic-cat-pill">
                          <TypeIcon size={12} aria-hidden="true" />
                          <span>{typeLabel}</span>
                        </span>
                        <span className="ic-tm-badge">TM {item.trimester}</span>
                      </span>
                      <strong>{item.title}</strong>
                      <span className="ic-lib-creator">{item.creator}</span>
                      <span className="ic-check-sub">{item.benefit}</span>
                    </span>
                  </button>

                  {item.searchUrl && (
                    <a
                      href={item.searchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ic-lib-link"
                    >
                      <span>Cari / Dengarkan</span>
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: CATATAN BUMIL & REKAP */}
      {activeTab === 'journal' && (
        <div className="ic-section animate-fade-in-up" style={{ animationDelay: '80ms' }}>
          {/* Recap Summary Card */}
          <section className="ic-recap-card card" aria-label="Rekap catatan bumil">
            <div className="ic-recap-head">
              <div>
                <span className="eyebrow">Rekap Perjalanan Anak ke-{childNumber}</span>
                <h2>Kenangan, Mood &amp; Doa Mama</h2>
              </div>
            </div>

            <div className="ic-filter-row" role="group" aria-label="Filter trimester rekap">
              {[
                { id: 'all', label: 'Semua' },
                { id: '1', label: 'TM 1' },
                { id: '2', label: 'TM 2' },
                { id: '3', label: 'TM 3' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={recapFilter === f.id}
                  className={`ic-filter-pill ${recapFilter === f.id ? 'ic-filter-pill--active' : ''}`}
                  onClick={() => setRecapFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="ic-prog-stats tabular-nums">
              <div className="ic-stat-chip">
                <span>Total Catatan</span>
                <strong>{recapSummary.totalNotes}</strong>
              </div>
              <div className="ic-stat-chip">
                <span>Doa Tertulis</span>
                <strong>{recapSummary.prayersCount}</strong>
              </div>
              <div className="ic-stat-chip">
                <span>Target Islami</span>
                <strong>{progressStats.totalCheckmarks} amalan</strong>
              </div>
            </div>

            {recapSummary.totalNotes > 0 && (
              <div className="ic-mood-summary">
                {JOURNAL_MOODS.filter((m) => (recapSummary.moodCounts[m.id] || 0) > 0).map((m) => (
                  <span key={m.id} className="ic-mood-stat tabular-nums">
                    {m.emoji} {m.label}: {recapSummary.moodCounts[m.id]}
                  </span>
                ))}
              </div>
            )}

            {recapSummary.latestPrayer && (
              <div className="ic-latest-prayer">
                <span className="eyebrow">Doa Terbaru Mama</span>
                <p>&quot;{recapSummary.latestPrayer}&quot;</p>
              </div>
            )}

            <div className="ic-recap-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm ic-recap-btn"
                onClick={() =>
                  printIslamicJournalRecap({
                    profile,
                    pregnancyData,
                    journalEntries: filteredJournals,
                    islamicDailyLogs: dailyLogs,
                    islamicLibraryDone: libraryDone,
                  })
                }
              >
                <Printer size={15} aria-hidden="true" />
                <span>Cetak / PDF Rekap Bumil</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm ic-recap-btn"
                onClick={() =>
                  openWhatsAppMessage(
                    profile?.papaWhatsapp,
                    buildJournalRecapMessage({
                      profile,
                      pregnancyData,
                      journalCount: recapSummary.totalNotes,
                      totalCheckmarks: progressStats.totalCheckmarks,
                      latestPrayer: recapSummary.latestPrayer,
                    })
                  )
                }
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span>Bagikan Rekap ke WA Papa</span>
              </button>
            </div>
          </section>

          {/* Write New Journal Form */}
          <form className="ic-journal-form card" onSubmit={handleSaveJournal}>
            <div className="ic-form-head">
              <h3>Tulis Catatan Harian Bumil</h3>
              <span className="tabular-nums">
                Mg {currentWeek}, Hr {currentDay}
              </span>
            </div>

            {savedNotice && (
              <div className="ic-saved-banner" role="status">
                Catatan tersimpan ke rekap Anak ke-{childNumber}.
              </div>
            )}

            <div className="input-group">
              <span className="ic-field-label">Perasaan Hari Ini</span>
              <div className="ic-mood-grid">
                {JOURNAL_MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={journalForm.mood === m.id}
                    className={`ic-mood-btn ${journalForm.mood === m.id ? 'ic-mood-btn--active' : ''}`}
                    onClick={() => setJournalForm((f) => ({ ...f, mood: m.id }))}
                  >
                    <span aria-hidden="true">{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="ic-j-title">Judul Momen (opsional)</label>
              <input
                id="ic-j-title"
                type="text"
                className="input-field"
                placeholder="Contoh: Tendangan halus pertama sore ini"
                value={journalForm.title}
                onChange={(e) => setJournalForm((f) => ({ ...f, title: e.target.value }))}
              />
            </div>

            <div className="input-group">
              <label htmlFor="ic-j-content">Catatan Hari Ini (keluhan, cerita, pesan) *</label>
              <textarea
                id="ic-j-content"
                className="input-field ic-textarea"
                placeholder="Tuliskan cerita hari ini, apa yang Mama rasakan, atau pesan hangat untuk si kecil..."
                value={journalForm.content}
                onChange={(e) => setJournalForm((f) => ({ ...f, content: e.target.value }))}
                required
              />
            </div>

            <div className="input-group">
              <label htmlFor="ic-j-gratitude">Hal yang Disyukuri Hari Ini (opsional)</label>
              <input
                id="ic-j-gratitude"
                type="text"
                className="input-field"
                placeholder="Contoh: Alhamdulillah mual berkurang dan suami menemani jalan pagi"
                value={journalForm.gratitude}
                onChange={(e) => setJournalForm((f) => ({ ...f, gratitude: e.target.value }))}
              />
            </div>

            <div className="input-group">
              <label htmlFor="ic-j-prayer">Doa Khusus untuk Anak ke-{childNumber} (opsional)</label>
              <textarea
                id="ic-j-prayer"
                className="input-field ic-textarea-sm"
                placeholder="Ya Allah, jadikanlah anak ini anak yang sehat, shalih/shalihah, dan penyejuk hati..."
                value={journalForm.prayer}
                onChange={(e) => setJournalForm((f) => ({ ...f, prayer: e.target.value }))}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full ic-submit-btn"
              disabled={!journalForm.content.trim()}
            >
              <PenLine size={16} aria-hidden="true" />
              <span>Simpan Catatan Bumil</span>
            </button>
          </form>

          {/* Journal Timeline */}
          <div className="ic-journal-list">
            {filteredJournals.length === 0 ? (
              <div className="ic-empty card">
                <p>
                  Belum ada catatan di filter ini. Yuk abadikan satu cerita kecil atau doa untuk Anak ke-{childNumber} agar kelak menjadi kenangan manis yang hangat dibaca kembali.
                </p>
              </div>
            ) : (
              filteredJournals.map((entry) => {
                const moodObj = JOURNAL_MOODS.find((m) => m.id === entry.mood) || JOURNAL_MOODS[1];
                return (
                  <article key={entry.id} className="ic-journal-card card animate-fade-in-up">
                    <div className="ic-jc-header">
                      <div className="ic-jc-meta tabular-nums">
                        <span className="ic-jc-week">
                          Mg {entry.week}, Hr {entry.day || 0} (TM {entry.trimester || 1})
                        </span>
                        <span className="ic-jc-date">
                          <Calendar size={12} aria-hidden="true" />
                          <span>{formatDateID(entry.date)}</span>
                        </span>
                      </div>
                      <button
                        type="button"
                        className="ic-delete-btn"
                        onClick={() => handleDeleteJournal(entry.id)}
                        aria-label={`Hapus catatan tanggal ${formatDateID(entry.date)}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>

                    <div className="ic-jc-mood">
                      <span aria-hidden="true">{moodObj.emoji}</span>
                      <span>{moodObj.label}</span>
                    </div>

                    {entry.title && <h4 className="ic-jc-title">{entry.title}</h4>}
                    <p className="ic-jc-content">{entry.content}</p>

                    {entry.gratitude && (
                      <div className="ic-jc-sub">
                        <strong>Syukur:</strong> {entry.gratitude}
                      </div>
                    )}
                    {entry.prayer && (
                      <div className="ic-jc-prayer">
                        <strong>Doa Mama:</strong> &quot;{entry.prayer}&quot;
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default IslamicCompanion;
