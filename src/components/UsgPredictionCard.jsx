import { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  HelpCircle,
  MessageCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { getAIConfig, hasAIConfig, generateUsgAINarrative } from '../utils/aiUsgAnalyzer';
import './UsgPredictionCard.css';

export default function UsgPredictionCard({
  prediction,
  latestUsg,
  profile,
  onAddQuestions,
  onNavigateTab,
  onShareWA,
}) {
  const [aiNarrative, setAiNarrative] = useState(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiError, setAiError] = useState('');
  const [questionsAdded, setQuestionsAdded] = useState(false);

  if (!prediction || !latestUsg) {
    return null;
  }

  const aiReady = hasAIConfig();
  const clinicalContext = profile?.clinicalContext || {};

  const handleGenerateNarrative = async () => {
    setIsGeneratingAI(true);
    setAiError('');
    try {
      const cfg = getAIConfig();
      const result = await generateUsgAINarrative(
        { prediction, latestUsg, clinicalContext },
        cfg
      );
      setAiNarrative(result);
    } catch (err) {
      setAiError(err?.message || 'Maaf Ma, narasi AI belum bisa dimuat saat ini. Coba ulangi sebentar lagi ya.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleAddToDoctor = async () => {
    const merged = [
      ...(prediction.suggestedQuestions || []),
      ...(aiNarrative?.doctorQuestions || []),
    ];
    const unique = [...new Set(merged)].slice(0, 4);
    if (unique.length === 0 || !onAddQuestions) return;
    await onAddQuestions(unique);
    setQuestionsAdded(true);
  };

  const handleMissingAction = (actionTab) => {
    if (!onNavigateTab) return;
    onNavigateTab(actionTab);
  };

  return (
    <section className="upc-card card animate-fade-in-up" aria-label="Analisis & Proyeksi Pertumbuhan Janin">
      <div className="upc-header">
        <div className="upc-title-wrap">
          <div className="upc-icon" aria-hidden="true">
            <TrendingUp size={18} />
          </div>
          <div>
            <h2 className="upc-title">Pantauan &amp; Perkiraan Tumbuh Kembang</h2>
            <span className="upc-subtitle">
              Gambaran lembut perkembangan si Kecil dari data USG &amp; kondisi Mama
            </span>
          </div>
        </div>
        {prediction.projectedBirthRange && (
          <span className={`badge badge-${prediction.projectedBirthRange.tone}`}>
            {prediction.projectedBirthRange.categoryLabel}
          </span>
        )}
      </div>

      {/* Projected Term Birth Weight Highlight */}
      {prediction.projectedBirthRange ? (
        <div className="upc-projection-box">
          <div className="upc-proj-top">
            <span className="upc-proj-label">Proyeksi Berat Lahir (Mg 38-40)</span>
            <strong className="upc-proj-value tabular-nums">
              {prediction.projectedBirthRange.minG.toLocaleString('id-ID')} g -{' '}
              {prediction.projectedBirthRange.maxG.toLocaleString('id-ID')} g
            </strong>
          </div>
          <p className="upc-proj-note">{prediction.projectedBirthRange.note}</p>
        </div>
      ) : (
        <div className="upc-empty-proj">
          <Info size={16} aria-hidden="true" />
          <p>
            Yuk lengkapi angka <strong>TBJ / EFW (gram)</strong> di catatan USG (usia 12+ minggu) agar Mama bisa melihat perkiraan berat lahir si Kecil menuju cukup bulan.
          </p>
        </div>
      )}

      {/* Precision Score Meter */}
      <div className="upc-precision-box">
        <div className="upc-precision-head tabular-nums">
          <span>Skor Presisi Prediksi</span>
          <strong>{prediction.precisionScore}%</strong>
        </div>
        <div
          className="upc-precision-track"
          role="progressbar"
          aria-valuenow={prediction.precisionScore}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Skor kelengkapan data untuk presisi prediksi"
        >
          <div
            className="upc-precision-fill"
            style={{ width: `${Math.max(8, prediction.precisionScore)}%` }}
          />
        </div>
        {prediction.missingFactors?.length > 0 && (
          <div className="upc-missing-list">
            {prediction.missingFactors.slice(0, 3).map((item) => (
              <button
                key={item.id}
                type="button"
                className="upc-missing-btn"
                onClick={() => handleMissingAction(item.actionTab)}
              >
                <span>{item.label}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 4 Structured Indicator Chips */}
      <div className="upc-metrics-grid tabular-nums">
        {prediction.currentStatusLabel && (
          <div className="upc-metric-tile">
            <span className="upc-metric-label">Persentil Saat Ini</span>
            <strong className="upc-metric-val">{prediction.currentStatusLabel}</strong>
          </div>
        )}
        {prediction.hcAcEval && (
          <div className="upc-metric-tile">
            <span className="upc-metric-label">Simetri HC / AC</span>
            <strong className="upc-metric-val">{prediction.hcAcEval.label}</strong>
            <span className="upc-metric-sub">Rasio {prediction.hcAcEval.ratio} (norm ~{prediction.hcAcEval.expected})</span>
          </div>
        )}
        {prediction.growthVelocity && (
          <div className="upc-metric-tile">
            <span className="upc-metric-label">Laju Pertumbuhan</span>
            <strong className="upc-metric-val">{prediction.growthVelocity.label}</strong>
          </div>
        )}
        {prediction.datingCheck && (
          <div className="upc-metric-tile">
            <span className="upc-metric-label">Validasi HPL</span>
            <strong className="upc-metric-val">{prediction.datingCheck.label}</strong>
          </div>
        )}
      </div>

      {/* Maternal & Clinical Context Correlations */}
      {prediction.correlations?.length > 0 && (
        <div className="upc-correlations">
          <h3 className="upc-section-title">Catatan Pendamping dari Kondisi Mama</h3>
          {prediction.correlations.map((corr) => (
            <div key={corr.id} className={`upc-corr-item upc-corr-item--${corr.tone}`}>
              <AlertTriangle size={15} aria-hidden="true" className="upc-corr-icon" />
              <div>
                <strong>{corr.title}</strong>
                <p>{corr.detail}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Optional AI Narrative Enhancement */}
      <div className="upc-ai-box">
        <div className="upc-ai-head">
          <div className="upc-ai-title">
            <Sparkles size={15} aria-hidden="true" />
            <span>Penjelasan Hangat &amp; Mudah Dipahami (AI)</span>
          </div>
          {aiReady && !aiNarrative && (
            <button
              type="button"
              className="btn btn-secondary btn-sm upc-ai-btn"
              onClick={handleGenerateNarrative}
              disabled={isGeneratingAI}
            >
              {isGeneratingAI ? (
                <>
                  <Loader2 size={14} className="upc-spin" aria-hidden="true" />
                  <span>Menyusun...</span>
                </>
              ) : (
                <span>Buat Analisis Narasi AI</span>
              )}
            </button>
          )}
        </div>

        {!aiReady && (
          <p className="upc-ai-hint">
            Bila ingin penjelasan personal yang lembut dari hasil USG ini, Mama bisa mengisi API Key lewat tombol <strong>Scan Foto USG (AI)</strong> atau menu <strong>Profil</strong>.
          </p>
        )}

        {aiError && (
          <p className="upc-ai-error" role="alert">{aiError}</p>
        )}

        {aiNarrative && (
          <div className="upc-ai-content animate-fade-in-up">
            {aiNarrative.summary && <p className="upc-ai-summary">{aiNarrative.summary}</p>}
            {aiNarrative.tips?.length > 0 && (
              <ul className="upc-ai-tips">
                {aiNarrative.tips.map((tip, idx) => (
                  <li key={idx}>
                    <CheckCircle2 size={13} aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="upc-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm upc-action-btn"
          onClick={handleAddToDoctor}
          disabled={questionsAdded}
        >
          <HelpCircle size={15} aria-hidden="true" />
          <span>{questionsAdded ? 'Ditambahkan ke Tanya Dokter' : 'Tambahkan ke Tanya Dokter'}</span>
        </button>
        {onShareWA && (
          <button
            type="button"
            className="btn btn-ghost btn-sm upc-action-btn"
            onClick={onShareWA}
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>Bagikan ke WA Papa</span>
          </button>
        )}
      </div>

      <p className="upc-disclaimer">
        Catatan klinis: Estimasi USG memiliki margin +/-10-15%. Prediksi ini bersifat skrining matematis, bukan pengganti keputusan langsung dokter Sp.OG.
      </p>
    </section>
  );
}
