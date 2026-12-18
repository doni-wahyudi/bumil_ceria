import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FlaskConical,
  Syringe,
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  LAB_VACCINE_GROUPS,
  MANDATORY_LABS_VACCINES,
  loadLabVaccineRecords,
  saveLabVaccineRecords,
} from '../data/labVaccinesData';
import { formatLocalYMD } from '../utils/pregnancyCalc';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './LabVaccines.css';

function LabVaccines() {
  const navigate = useNavigate();
  const { profile, pregnancyData, activePregnancyId } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;
  const todayStr = formatLocalYMD(new Date());

  const [group, setGroup] = useState('all');
  const [openId, setOpenId] = useState(null);
  const [records, setRecords] = useState(() => loadLabVaccineRecords(activePregnancyId));

  useEffect(() => {
    saveLabVaccineRecords(activePregnancyId, records);
  }, [activePregnancyId, records]);

  const visibleItems = useMemo(() => {
    if (group === 'all') return MANDATORY_LABS_VACCINES;
    return MANDATORY_LABS_VACCINES.filter((item) => item.group === group);
  }, [group]);

  const doneCount = MANDATORY_LABS_VACCINES.filter((item) => records[item.id]?.done).length;
  const pct = Math.round((doneCount / MANDATORY_LABS_VACCINES.length) * 100);

  const toggleDone = (id) => {
    setRecords((prev) => {
      const cur = prev[id] || {};
      const nextDone = !cur.done;
      return {
        ...prev,
        [id]: {
          ...cur,
          done: nextDone,
          date: cur.date || (nextDone ? todayStr : ''),
          status: cur.status || 'normal',
        },
      };
    });
  };

  const updateRecord = (id, patch) => {
    setRecords((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || { done: true, date: todayStr, status: 'normal', result: '' }),
        ...patch,
      },
    }));
  };

  const handleShareWA = () => {
    const mama = profile?.mamaName || 'Mama';
    const lines = [`Rekap Tes Lab & Vaksin Kehamilan (${mama}, TM ${trimester})`];
    MANDATORY_LABS_VACCINES.forEach((item) => {
      const rec = records[item.id];
      const st = rec?.done
        ? `Sudah (${rec.date || '-'}${rec.result ? `, Hasil: ${rec.result}` : ''})`
        : 'Belum';
      lines.push(`- ${item.name}: ${st}`);
    });
    openWhatsAppMessage(profile?.papaWhatsapp || '', lines.join('\n'));
  };

  return (
    <div className="page-content lv-page" id="lab-vaccines-page">
      <header className="lv-header animate-fade-in-up">
        <button type="button" className="lv-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="lv-header__text">
          <span className="lv-header__badge">
            <FlaskConical size={13} aria-hidden="true" />
            Buku KIA &amp; Kemenkes RI
          </span>
          <h1>Tes Lab Wajib &amp; Vaksin</h1>
          <p className="lv-header__sub tabular-nums">
            Trimester {trimester} · {doneCount}/{MANDATORY_LABS_VACCINES.length} selesai ({pct}%)
          </p>
        </div>
      </header>

      <section className="lv-summary card" aria-label="Progres pemeriksaan lab dan vaksin">
        <div className="lv-summary__row">
          <strong className="tabular-nums">Progres Skrining: {doneCount}/{MANDATORY_LABS_VACCINES.length}</strong>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareWA}>
            <MessageCircle size={14} aria-hidden="true" />
            <span>Kirim ke WA</span>
          </button>
        </div>
        <div
          className="lv-bar"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres tes lab dan vaksin ${pct} persen`}
        >
          <div className="lv-bar__fill" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <div className="lv-tabs" role="tablist" aria-label="Filter tahap lab dan vaksin">
        {LAB_VACCINE_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={group === g.id}
            className={`lv-chip ${group === g.id ? 'lv-chip--active' : ''}`}
            onClick={() => setGroup(g.id)}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div className="lv-list">
        {visibleItems.map((item) => {
          const rec = records[item.id] || {};
          const isOpen = openId === item.id;
          const isVaccine = item.type === 'vaccine';
          const needsFollowUp = rec.done && rec.status === 'followup';

          return (
            <article
              key={item.id}
              className={`lv-card card ${rec.done ? 'lv-card--done' : ''} ${
                needsFollowUp ? 'lv-card--warn' : ''
              }`}
            >
              <div className="lv-card__top">
                <button
                  type="button"
                  className={`lv-check ${rec.done ? 'lv-check--done' : ''}`}
                  onClick={() => toggleDone(item.id)}
                  aria-pressed={Boolean(rec.done)}
                  aria-label={`${rec.done ? 'Batalkan selesai' : 'Tandai selesai'} ${item.name}`}
                >
                  {rec.done && <Check size={14} strokeWidth={2.75} aria-hidden="true" />}
                </button>

                <div className="lv-card__info">
                  <div className="lv-card__eyebrow">
                    {isVaccine ? (
                      <Syringe size={12} aria-hidden="true" />
                    ) : (
                      <FlaskConical size={12} aria-hidden="true" />
                    )}
                    <span>{item.scheduleLabel}</span>
                  </div>
                  <h2 className="lv-card__title">{item.name}</h2>
                  <span className="lv-card__normal">Nilai normal / target: {item.normalRange}</span>
                  {rec.done && (rec.result || rec.date) && (
                    <span className={`lv-result-pill ${needsFollowUp ? 'lv-result-pill--warn' : ''}`}>
                      {rec.date ? `${rec.date} · ` : ''}
                      {rec.result || (needsFollowUp ? 'Perlu tindak lanjut' : 'Normal / Selesai')}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  className="lv-expand-btn"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-label={`Detail dan catat hasil ${item.name}`}
                >
                  {isOpen ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
                </button>
              </div>

              {isOpen && (
                <div className="lv-detail">
                  <p className="lv-detail__text">
                    <strong>Kenapa penting:</strong> {item.why}
                  </p>
                  <div className="lv-detail__mitigation">
                    <AlertTriangle size={14} aria-hidden="true" />
                    <span>
                      <strong>Tindak lanjut &amp; mitigasi:</strong> {item.mitigation}
                    </span>
                  </div>

                  <div className="lv-form-grid">
                    <div className="lv-field">
                      <label htmlFor={`lv-date-${item.id}`}>Tanggal Tes / Vaksin</label>
                      <input
                        id={`lv-date-${item.id}`}
                        type="date"
                        value={rec.date || ''}
                        onChange={(e) => updateRecord(item.id, { date: e.target.value, done: true })}
                      />
                    </div>
                    <div className="lv-field">
                      <label htmlFor={`lv-status-${item.id}`}>Status Hasil</label>
                      <select
                        id={`lv-status-${item.id}`}
                        value={rec.status || 'normal'}
                        onChange={(e) => updateRecord(item.id, { status: e.target.value, done: true })}
                      >
                        <option value="normal">Normal / Non-Reaktif</option>
                        <option value="followup">Perlu Tindak Lanjut Dokter</option>
                      </select>
                    </div>
                    <div className="lv-field lv-field--full">
                      <label htmlFor={`lv-res-${item.id}`}>Catatan / Angka Hasil (Opsional)</label>
                      <input
                        id={`lv-res-${item.id}`}
                        type="text"
                        value={rec.result || ''}
                        onChange={(e) => updateRecord(item.id, { result: e.target.value, done: true })}
                        placeholder="Contoh: Hb 11,8 g/dL atau Non-Reaktif"
                      />
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default LabVaccines;
