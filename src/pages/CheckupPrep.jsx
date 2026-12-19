import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  CalendarPlus,
  Stethoscope,
  Printer,
  MessageCircle,
  Plus,
  Check,
  Package,
  FlaskConical,
  HeartPulse,
  Baby,
  ClipboardList,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import {
  getMaternalVitals,
  getUSGRecords,
  getSymptomLogs,
  getDoctorQuestions,
  addDoctorQuestion,
  toggleDoctorQuestion,
} from '../utils/storage';
import { exportAppointmentToCalendar } from '../utils/calendarExport';
import { formatDateID } from '../utils/pregnancyCalc';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import { SYMPTOM_CATALOG } from '../data/symptomCatalog';
import { MANDATORY_LABS_VACCINES, loadLabVaccineRecords } from '../data/labVaccinesData';
import './CheckupPrep.css';

const SYMPTOM_LABELS = Object.fromEntries(SYMPTOM_CATALOG.map((s) => [s.id, s.label]));

function getApptStorageKey(pregnancyId) {
  return `bumilceria_next_checkup_${pregnancyId || 'default'}`;
}

function loadNextCheckup(pregnancyId, profile) {
  try {
    const raw = localStorage.getItem(getApptStorageKey(pregnancyId));
    if (raw) return JSON.parse(raw);
  } catch {
    // Fallback below
  }
  return {
    date: '',
    time: '09:00',
    doctor: profile?.doctorName || '',
    clinic: profile?.hospitalName || '',
    note: '',
  };
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function CheckupPrep() {
  const navigate = useNavigate();
  const { profile, pregnancyData, activePregnancyId } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;
  const currentWeek = pregnancyData?.currentWeek || 1;
  const supplements = useSupplements(trimester);

  const [appt, setAppt] = useState(() => loadNextCheckup(activePregnancyId, profile));
  const [savedToast, setSavedToast] = useState('');
  const [vitals, setVitals] = useState([]);
  const [usgRecords, setUsgRecords] = useState([]);
  const [symptoms, setSymptoms] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [newQuestion, setNewQuestion] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getMaternalVitals(),
      getUSGRecords(),
      getSymptomLogs(),
      getDoctorQuestions(),
    ]).then(([v, u, s, q]) => {
      if (cancelled) return;
      setVitals(Array.isArray(v) ? v : []);
      setUsgRecords(Array.isArray(u) ? u : []);
      setSymptoms(Array.isArray(s) ? s : []);
      setQuestions(Array.isArray(q) ? q : []);
    });
    return () => {
      cancelled = true;
    };
  }, [activePregnancyId]);

  const labRecords = useMemo(
    () => loadLabVaccineRecords(activePregnancyId),
    [activePregnancyId],
  );

  const pendingLabs = useMemo(() => {
    const relevantGroups =
      trimester === 1 ? ['tm1', 'vaccine'] : trimester === 2 ? ['tm1', 'tm2', 'vaccine'] : ['tm1', 'tm2', 'tm3', 'vaccine'];
    return MANDATORY_LABS_VACCINES.filter(
      (item) => relevantGroups.includes(item.group) && !labRecords[item.id]?.done,
    );
  }, [trimester, labRecords]);

  const latestVital = vitals[0] || null;
  const latestUsg = usgRecords[0] || null;

  const recentSymptoms = useMemo(() => {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 14);
    const recent = symptoms.filter((s) => {
      const d = new Date(s.date || s.createdAt);
      return !Number.isNaN(d.getTime()) && d >= cutoff;
    });
    const freq = {};
    recent.forEach((entry) => {
      (entry.symptoms || []).forEach((id) => {
        freq[id] = (freq[id] || 0) + 1;
      });
    });
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .map(([id, count]) => ({ id, label: SYMPTOM_LABELS[id] || id, count }));
  }, [symptoms]);

  const unansweredQuestions = questions.filter((q) => !q.isAnswered);

  const daysUntilCheckup = useMemo(() => {
    if (!appt.date) return null;
    const [y, m, d] = appt.date.split('-').map(Number);
    if (!y || !m || !d) return null;
    const target = new Date(y, m - 1, d);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
  }, [appt.date]);

  const handleSaveSchedule = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(getApptStorageKey(activePregnancyId), JSON.stringify(appt));
      setSavedToast('Jadwal kontrol berhasil disimpan.');
      setTimeout(() => setSavedToast(''), 2500);
    } catch {
      // Ignore storage restrictions
    }
  };

  const handleExportCalendar = () => {
    if (!appt.date) return;
    const descParts = [
      appt.doctor ? `Dokter / Bidan: ${appt.doctor}` : '',
      appt.note ? `Catatan: ${appt.note}` : '',
      unansweredQuestions.length > 0
        ? `Pertanyaan (${unansweredQuestions.length}): ${unansweredQuestions
            .slice(0, 3)
            .map((q) => q.text)
            .join('; ')}`
        : '',
    ].filter(Boolean);

    exportAppointmentToCalendar({
      title: `Kontrol Kehamilan Mg ${currentWeek}${appt.doctor ? ` - ${appt.doctor}` : ''}`,
      dateStr: appt.date,
      timeStr: appt.time || '09:00',
      location: appt.clinic || profile?.hospitalName || '',
      description: descParts.join('\n'),
    });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    const txt = newQuestion.trim();
    if (!txt) return;
    await addDoctorQuestion(txt);
    setQuestions(await getDoctorQuestions());
    setNewQuestion('');
  };

  const handleToggleQuestion = async (id) => {
    const updated = await toggleDoctorQuestion(id);
    setQuestions(updated);
  };

  const handleShareBriefWA = () => {
    const lines = [
      `Ringkasan Siap Kontrol (${profile?.mamaName || 'Mama'})`,
      `- Usia Kehamilan: Mg ${currentWeek}, Hr ${pregnancyData?.currentDay || 0} (${pregnancyData?.trimester?.label || ''})`,
      appt.date ? `- Jadwal Kontrol: ${formatDateID(appt.date)} pukul ${appt.time || '09:00'} (${appt.clinic || appt.doctor || 'Faskes'})` : '',
      latestVital
        ? `- Vital Terakhir: Tensi ${latestVital.systolic || '-'}/${latestVital.diastolic || '-'} mmHg, BB ${latestVital.weight || '-'} kg, Hb ${latestVital.hemoglobin || '-'} g/dL`
        : '',
      latestUsg
        ? `- USG Terakhir (Mg ${latestUsg.week || '-'}): TBJ ${latestUsg.efw || '-'} g, DJJ ${latestUsg.djj || '-'} bpm`
        : '',
      recentSymptoms.length > 0
        ? `- Keluhan 14 Hr Terakhir: ${recentSymptoms.slice(0, 5).map((s) => `${s.label} (${s.count}x)`).join(', ')}`
        : '- Keluhan 14 Hr Terakhir: Tidak ada keluhan tercatat',
      supplements.lowStockReminders.length > 0
        ? `- Suplemen Hampir Habis (Minta Resep/Beli): ${supplements.lowStockReminders.map((r) => r.name).join(', ')}`
        : '',
      unansweredQuestions.length > 0
        ? `\nDaftar Pertanyaan untuk Dokter:\n${unansweredQuestions.map((q, i) => `${i + 1}. ${q.text}`).join('\n')}`
        : '',
    ].filter(Boolean);

    openWhatsAppMessage(profile?.papaWhatsapp || '', lines.join('\n'));
  };

  const handlePrintBrief = () => {
    const w = window.open('', '_blank');
    if (!w) {
      alert('Harap izinkan pop-up browser untuk mencetak ringkasan kontrol.');
      return;
    }
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Ringkasan Kontrol - Sahabat Bumil</title>
      <style>
        body { font-family: Arial, sans-serif; color: #2D2926; max-width: 720px; margin: 24px auto; padding: 0 16px; line-height: 1.5; }
        h1 { font-size: 20px; color: #943B5E; margin-bottom: 4px; }
        h2 { font-size: 14px; margin: 16px 0 6px; padding-bottom: 4px; border-bottom: 1px solid #ddd; color: #2E6468; }
        p, li { font-size: 13px; margin: 4px 0; }
        .meta { color: #5C5650; font-size: 12px; margin-bottom: 14px; }
        ul { padding-left: 18px; }
      </style></head><body>
      <h1>Ringkasan Siap Masuk Ruang Dokter</h1>
      <p class="meta">Mama: <strong>${escapeHtml(profile?.mamaName || 'Mama')}</strong> · Usia Kehamilan: <strong>Minggu ${escapeHtml(currentWeek)}, Hari ke-${escapeHtml(pregnancyData?.currentDay || 0)}</strong> · HPL: <strong>${escapeHtml(pregnancyData?.dueDate ? formatDateID(pregnancyData.dueDate) : '-')}</strong></p>
      ${appt.date ? `<p><strong>Jadwal Kontrol:</strong> ${escapeHtml(formatDateID(appt.date))} pukul ${escapeHtml(appt.time || '09:00')} di ${escapeHtml(appt.clinic || '-')} (${escapeHtml(appt.doctor || '-')})</p>` : ''}
      <h2>1. Kondisi Vital &amp; USG Terakhir</h2>
      <p><strong>Vital:</strong> ${latestVital ? `Tensi ${escapeHtml(latestVital.systolic || '-')}/${escapeHtml(latestVital.diastolic || '-')} mmHg · BB ${escapeHtml(latestVital.weight || '-')} kg · Hb ${escapeHtml(latestVital.hemoglobin || '-')} g/dL (${escapeHtml(latestVital.date || '-')})` : 'Belum ada data vital.'}</p>
      <p><strong>USG:</strong> ${latestUsg ? `Minggu ${escapeHtml(latestUsg.week || '-')} · TBJ ${escapeHtml(latestUsg.efw || '-')} g · DJJ ${escapeHtml(latestUsg.djj || '-')} bpm · Posisi ${escapeHtml(latestUsg.presentation || '-')}` : 'Belum ada data USG.'}</p>
      <h2>2. Keluhan 14 Hari Terakhir</h2>
      ${recentSymptoms.length > 0 ? `<ul>${recentSymptoms.map((s) => `<li>${escapeHtml(s.label)} (${escapeHtml(s.count)} hari tercatat)</li>`).join('')}</ul>` : '<p>Tidak ada keluhan menonjol yang tercatat dalam 14 hari terakhir.</p>'}
      <h2>3. Suplemen Aktif &amp; Stok Menipis</h2>
      <p>Aktif: ${escapeHtml(supplements.activeReminders.map((r) => r.name).join(', ') || '-')}</p>
      ${supplements.lowStockReminders.length > 0 ? `<p><strong>Perlu Resep / Restok:</strong> ${escapeHtml(supplements.lowStockReminders.map((r) => `${r.name} (sisa ${r.stock.remaining} ${r.stock.unit})`).join(', '))}</p>` : ''}
      <h2>4. Tes Lab / Vaksin Wajib Belum Selesai</h2>
      ${pendingLabs.length > 0 ? `<ul>${pendingLabs.slice(0, 6).map((l) => `<li>${escapeHtml(l.name)} (${escapeHtml(l.scheduleLabel)})</li>`).join('')}</ul>` : '<p>Semua skrining wajib tahap ini sudah tercatat selesai.</p>'}
      <h2>5. Daftar Pertanyaan untuk Dokter</h2>
      ${unansweredQuestions.length > 0 ? `<ol>${unansweredQuestions.map((q) => `<li>${escapeHtml(q.text)}</li>`).join('')}</ol>` : '<p>Belum ada pertanyaan tersisa.</p>'}
      </body></html>`;
    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 250);
  };

  return (
    <div className="page-content cp-page" id="checkup-prep-page">
      <header className="cp-header animate-fade-in-up">
        <button type="button" className="cp-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="cp-header__text">
          <span className="cp-header__badge">
            <Stethoscope size={13} aria-hidden="true" />
            Agenda Kontrol &amp; Ringkasan Medis
          </span>
          <h1>Siap Kontrol Dokter</h1>
          <p className="cp-header__sub">
            Atur pengingat jadwal kontrol dan rangkum semua data penting sebelum masuk ruang periksa.
          </p>
        </div>
      </header>

      {/* Next Appointment Scheduler */}
      <section className="cp-card card" aria-label="Jadwal kontrol berikutnya">
        <div className="cp-card__head">
          <h2 className="cp-title">
            <CalendarClock size={17} aria-hidden="true" />
            <span>Jadwal Kontrol Berikutnya</span>
          </h2>
          {daysUntilCheckup !== null && (
            <span className="cp-countdown tabular-nums">
              {daysUntilCheckup < 0
                ? 'Sudah lewat'
                : daysUntilCheckup === 0
                  ? 'Hari ini!'
                  : `${daysUntilCheckup} hari lagi`}
            </span>
          )}
        </div>

        <form className="cp-form" onSubmit={handleSaveSchedule}>
          <div className="cp-grid">
            <div className="cp-field">
              <label htmlFor="cp-date">Tanggal Kontrol</label>
              <input
                id="cp-date"
                type="date"
                value={appt.date}
                onChange={(e) => setAppt((p) => ({ ...p, date: e.target.value }))}
              />
            </div>
            <div className="cp-field">
              <label htmlFor="cp-time">Jam</label>
              <input
                id="cp-time"
                type="time"
                value={appt.time}
                onChange={(e) => setAppt((p) => ({ ...p, time: e.target.value }))}
              />
            </div>
            <div className="cp-field">
              <label htmlFor="cp-doctor">Dokter Sp.OG / Bidan</label>
              <input
                id="cp-doctor"
                type="text"
                value={appt.doctor}
                onChange={(e) => setAppt((p) => ({ ...p, doctor: e.target.value }))}
                placeholder="dr. ..., Sp.OG"
              />
            </div>
            <div className="cp-field">
              <label htmlFor="cp-clinic">RS / Klinik</label>
              <input
                id="cp-clinic"
                type="text"
                value={appt.clinic}
                onChange={(e) => setAppt((p) => ({ ...p, clinic: e.target.value }))}
                placeholder="Nama RSIA / Klinik"
              />
            </div>
          </div>

          <div className="cp-field">
            <label htmlFor="cp-note">Catatan Kontrol (Opsional)</label>
            <input
              id="cp-note"
              type="text"
              value={appt.note}
              onChange={(e) => setAppt((p) => ({ ...p, note: e.target.value }))}
              placeholder="Contoh: Bawa hasil lab darah & minta resep kalsium"
            />
          </div>

          <div className="cp-actions">
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={15} aria-hidden="true" />
              <span>Simpan Jadwal</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={!appt.date}
              onClick={handleExportCalendar}
            >
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Simpan ke Kalender HP (.ics)</span>
            </button>
          </div>
          {savedToast && (
            <p className="cp-toast" role="status">
              {savedToast}
            </p>
          )}
        </form>
      </section>

      {/* Auto-Aggregated Ready-for-Doctor Brief */}
      <section className="cp-card card" aria-label="Ringkasan siap masuk ruang dokter">
        <div className="cp-card__head">
          <h2 className="cp-title">
            <ClipboardList size={17} aria-hidden="true" />
            <span>Ringkasan Siap Masuk Ruang Dokter</span>
          </h2>
        </div>

        <div className="cp-brief-grid">
          <div className="cp-brief-item">
            <span className="cp-brief-label">
              <HeartPulse size={14} aria-hidden="true" /> Vital Terakhir
            </span>
            {latestVital ? (
              <strong className="tabular-nums">
                Tensi {latestVital.systolic || '-'}/{latestVital.diastolic || '-'} · BB {latestVital.weight || '-'} kg · Hb {latestVital.hemoglobin || '-'}
              </strong>
            ) : (
              <span>Belum tercatat (isi di Tensi &amp; IMT)</span>
            )}
          </div>

          <div className="cp-brief-item">
            <span className="cp-brief-label">
              <Baby size={14} aria-hidden="true" /> USG Terakhir
            </span>
            {latestUsg ? (
              <strong className="tabular-nums">
                Mg {latestUsg.week || '-'} · TBJ {latestUsg.efw || '-'} g · DJJ {latestUsg.djj || '-'} bpm
              </strong>
            ) : (
              <span>Belum tercatat (isi di USG &amp; AI)</span>
            )}
          </div>

          <div className="cp-brief-item">
            <span className="cp-brief-label">Keluhan 14 Hari Terakhir</span>
            {recentSymptoms.length > 0 ? (
              <div className="cp-tags">
                {recentSymptoms.slice(0, 5).map((s) => (
                  <span key={s.id} className="cp-tag tabular-nums">
                    {s.label} ({s.count}x)
                  </span>
                ))}
              </div>
            ) : (
              <span>Tidak ada keluhan yang tercatat dalam 14 hari terakhir.</span>
            )}
          </div>

          {supplements.lowStockReminders.length > 0 && (
            <div className="cp-brief-item cp-brief-item--warn">
              <span className="cp-brief-label">
                <Package size={14} aria-hidden="true" /> Suplemen Menipis (Tanyakan Resep / Restok)
              </span>
              <strong>
                {supplements.lowStockReminders
                  .map((r) => `${r.name} (sisa ${r.stock.remaining} ${r.stock.unit})`)
                  .join(', ')}
              </strong>
            </div>
          )}

          {pendingLabs.length > 0 && (
            <div className="cp-brief-item">
              <span className="cp-brief-label">
                <FlaskConical size={14} aria-hidden="true" /> Tes Lab / Vaksin Tahap Ini Belum Selesai ({pendingLabs.length})
              </span>
              <span>
                {pendingLabs
                  .slice(0, 3)
                  .map((l) => l.name)
                  .join(' · ')}
              </span>
            </div>
          )}
        </div>

        <div className="cp-actions">
          <button type="button" className="btn btn-primary btn-sm" onClick={handlePrintBrief}>
            <Printer size={15} aria-hidden="true" />
            <span>Cetak / PDF Ringkasan</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareBriefWA}>
            <MessageCircle size={15} aria-hidden="true" />
            <span>Kirim ke WA Papa</span>
          </button>
        </div>
      </section>

      {/* Questions for Doctor */}
      <section className="cp-card card" aria-label="Daftar pertanyaan untuk dokter">
        <h2 className="cp-title">Pertanyaan untuk Ditanyakan ({unansweredQuestions.length})</h2>
        <form className="cp-q-form" onSubmit={handleAddQuestion}>
          <label htmlFor="cp-q-input" className="sr-only">
            Tulis pertanyaan untuk dokter
          </label>
          <input
            id="cp-q-input"
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Tulis pertanyaan supaya tidak lupa saat di ruang dokter..."
          />
          <button type="submit" className="btn btn-primary btn-sm">
            <Plus size={15} aria-hidden="true" />
            <span>Tambah</span>
          </button>
        </form>

        {questions.length === 0 ? (
          <p className="cp-empty">Belum ada daftar pertanyaan.</p>
        ) : (
          <ul className="cp-q-list">
            {questions.map((q) => (
              <li key={q.id} className={`cp-q-item ${q.isAnswered ? 'cp-q-item--done' : ''}`}>
                <button
                  type="button"
                  className="cp-q-btn"
                  onClick={() => handleToggleQuestion(q.id)}
                  aria-pressed={Boolean(q.isAnswered)}
                >
                  <span className={`cp-q-box ${q.isAnswered ? 'cp-q-box--done' : ''}`} aria-hidden="true">
                    {q.isAnswered && <Check size={13} strokeWidth={2.75} />}
                  </span>
                  <span>{q.text}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default CheckupPrep;
