import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileCheck2,
  Check,
  AlertTriangle,
  MessageCircle,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getPostpartumData } from '../utils/storage';
import { NEWBORN_DOC_STEPS } from '../data/newbornDocsData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './NewbornDocs.css';

function getDocsKey(pregnancyId) {
  return `bumilceria_newborn_docs_${pregnancyId || 'default'}`;
}

function loadCheckedDocs(pregnancyId) {
  try {
    const raw = localStorage.getItem(getDocsKey(pregnancyId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function NewbornDocs() {
  const navigate = useNavigate();
  const { profile, activePregnancyId } = useApp();
  const [checkedIds, setCheckedIds] = useState(() => loadCheckedDocs(activePregnancyId));
  const [birthDate, setBirthDate] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(getDocsKey(activePregnancyId), JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [activePregnancyId, checkedIds]);

  useEffect(() => {
    let cancelled = false;
    getPostpartumData().then((pp) => {
      if (!cancelled && pp?.birthDate) setBirthDate(pp.birthDate);
    });
    return () => {
      cancelled = true;
    };
  }, [activePregnancyId]);

  const toggleStep = (id) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const doneCount = NEWBORN_DOC_STEPS.filter((s) => checkedIds.includes(s.id)).length;
  const pct = Math.round((doneCount / NEWBORN_DOC_STEPS.length) * 100);

  let bpjsDaysLeft = null;
  if (birthDate) {
    const [y, m, d] = birthDate.split('-').map(Number);
    if (y && m && d) {
      const born = new Date(y, m - 1, d);
      const deadline = new Date(born);
      deadline.setDate(deadline.getDate() + 28);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      bpjsDaysLeft = Math.round((deadline - today) / (1000 * 60 * 60 * 24));
    }
  }

  const handleShareWA = () => {
    const lines = [
      `Checklist Dokumen Bayi Baru Lahir (${profile?.papaName || 'Papa'} & ${profile?.mamaName || 'Mama'})`,
      ...NEWBORN_DOC_STEPS.map((s) => {
        const mark = checkedIds.includes(s.id) ? '[Selesai]' : '[Belum]';
        return `${s.stepNumber}. ${mark} ${s.title} (${s.deadlineLabel})`;
      }),
    ];
    openWhatsAppMessage(profile?.papaWhatsapp || '', lines.join('\n'));
  };

  return (
    <div className="page-content nd-page" id="newborn-docs-page">
      <header className="nd-header animate-fade-in-up">
        <button type="button" className="nd-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="nd-header__text">
          <span className="nd-header__badge">
            <FileCheck2 size={13} aria-hidden="true" />
            Administrasi Bayi Indonesia
          </span>
          <h1>Dokumen Bayi Baru Lahir</h1>
          <p className="nd-header__sub tabular-nums">
            Urutan praktis SKL, BPJS 28 hari, KK, Akta &amp; KIA · {doneCount}/{NEWBORN_DOC_STEPS.length} tuntas
          </p>
        </div>
      </header>

      {/* Progress + Optional BPJS 28-Day Countdown */}
      <section className="nd-summary card" aria-label="Progres pengurusan dokumen bayi">
        <div className="nd-summary__top">
          <strong className="tabular-nums">Progres Berkas: {pct}%</strong>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareWA}>
            <MessageCircle size={14} aria-hidden="true" />
            <span>Kirim WA</span>
          </button>
        </div>
        <div
          className="nd-bar"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres dokumen bayi ${pct} persen`}
        >
          <div className="nd-bar__fill" style={{ width: `${pct}%` }} />
        </div>

        {bpjsDaysLeft !== null && !checkedIds.includes('doc-bpjs') && (
          <div className="nd-bpjs-alert" role="alert">
            <Clock size={16} aria-hidden="true" />
            <span className="tabular-nums">
              {bpjsDaysLeft >= 0
                ? `Batas daftar BPJS Bayi Baru Lahir tersisa ${bpjsDaysLeft} hari lagi (maks 28 hari dari tanggal lahir).`
                : 'Batas 28 hari BPJS Bayi Baru Lahir sudah terlewat. Segera hubungi layanan PANDAWA / Kantor BPJS.'}
            </span>
          </div>
        )}
      </section>

      <div className="nd-list">
        {NEWBORN_DOC_STEPS.map((step) => {
          const done = checkedIds.includes(step.id);
          return (
            <article
              key={step.id}
              className={`nd-card card ${done ? 'nd-card--done' : ''} ${
                step.urgent && !done ? 'nd-card--urgent' : ''
              }`}
            >
              <div className="nd-card__top">
                <button
                  type="button"
                  className={`nd-check ${done ? 'nd-check--done' : ''}`}
                  onClick={() => toggleStep(step.id)}
                  aria-pressed={done}
                  aria-label={`${done ? 'Batalkan selesai' : 'Tandai selesai'} ${step.title}`}
                >
                  {done ? <Check size={15} strokeWidth={2.75} aria-hidden="true" /> : step.stepNumber}
                </button>

                <div className="nd-card__head">
                  <span className={`nd-deadline ${step.urgent ? 'nd-deadline--urgent' : ''}`}>
                    {step.urgent && <AlertTriangle size={12} aria-hidden="true" />}
                    <span>{step.deadlineLabel}</span>
                  </span>
                  <h2 className="nd-card__title">{step.title}</h2>
                  <span className="nd-card__channel">Lokasi / Kanal: {step.channel}</span>
                  <span className="nd-card__cost">Biaya: {step.cost}</span>
                </div>
              </div>

              <div className="nd-req">
                <strong>Syarat Berkas:</strong>
                <ul>
                  {step.requirements.map((req) => (
                    <li key={req}>{req}</li>
                  ))}
                </ul>
              </div>

              <p className="nd-tip">Tips Papa: {step.tip}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default NewbornDocs;
