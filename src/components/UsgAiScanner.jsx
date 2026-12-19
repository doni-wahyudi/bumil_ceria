import { useState, useId } from 'react';
import {
  Camera,
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Calculator,
  Upload,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AI_PROVIDER_PRESETS,
  getAIConfig,
  saveAIConfig,
  hasAIConfig,
  testAIConnection,
  extractUsgFromImage,
} from '../utils/aiUsgAnalyzer';
import { compressImageToWebP, uploadUsgImage } from '../utils/usgImageStorage';
import { calculateHadlockEFW } from '../utils/fetalPrediction';
import './UsgAiScanner.css';

function formatBytes(bytes) {
  if (!bytes) return '0 KB';
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function UsgAiScanner({
  currentWeek = 20,
  profile = {},
  onSaveScannedUsg,
  onClose,
}) {
  const uid = useId();

  const [aiConfig, setAiConfig] = useState(() => getAIConfig());
  const [showKeySetup, setShowKeySetup] = useState(() => !hasAIConfig());
  const [showApiKey, setShowApiKey] = useState(false);
  const [keyTestStatus, setKeyTestStatus] = useState(null); // { ok, message }
  const [isTestingKey, setIsTestingKey] = useState(false);

  const [compressedMedia, setCompressedMedia] = useState(null); // { blob, mimeType, dataUrl, width, height, originalBytes, compressedBytes }
  const [isCompressing, setIsCompressing] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [scanError, setScanError] = useState('');

  const [verifiedForm, setVerifiedForm] = useState(null);
  const [fieldConfidence, setFieldConfidence] = useState({});
  const [unitWarnings, setUnitWarnings] = useState([]);

  const activePreset = AI_PROVIDER_PRESETS[aiConfig.provider] || AI_PROVIDER_PRESETS.gemini;
  const aiReady = hasAIConfig(aiConfig);

  const handleProviderChange = (nextProvider) => {
    const preset = AI_PROVIDER_PRESETS[nextProvider] || AI_PROVIDER_PRESETS.gemini;
    setKeyTestStatus(null);
    setAiConfig((prev) => ({
      ...prev,
      provider: nextProvider,
      model: preset.defaultModel,
      baseUrl: preset.baseUrl,
    }));
  };

  const handleSaveAIConfig = () => {
    const saved = saveAIConfig(aiConfig);
    setAiConfig(saved);
    setKeyTestStatus({
      ok: true,
      message: 'Pengaturan AI tersimpan aman secara lokal di perangkat ini.',
    });
    if (hasAIConfig(saved)) {
      setShowKeySetup(false);
    }
  };

  const handleTestAIConfig = async () => {
    setIsTestingKey(true);
    setKeyTestStatus(null);
    const res = await testAIConnection(aiConfig);
    setKeyTestStatus(res);
    setIsTestingKey(false);
    if (res.ok) {
      saveAIConfig(aiConfig);
    }
  };

  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError('');
    setVerifiedForm(null);
    setIsCompressing(true);
    try {
      const compressed = await compressImageToWebP(file, { maxDimension: 1400, quality: 0.82 });
      setCompressedMedia(compressed);
    } catch (err) {
      setScanError(err?.message || 'Gagal memproses foto USG.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRunAIScan = async () => {
    if (!compressedMedia?.dataUrl) {
      setScanError('Silakan pilih foto cetak/layar USG terlebih dahulu.');
      return;
    }
    if (!hasAIConfig(aiConfig)) {
      setShowKeySetup(true);
      setScanError('Lengkapi API Key AI terlebih dahulu untuk memindai foto USG.');
      return;
    }
    setScanError('');
    setIsScanning(true);
    try {
      saveAIConfig(aiConfig);
      const extracted = await extractUsgFromImage(
        compressedMedia.dataUrl,
        compressedMedia.mimeType,
        aiConfig
      );
      setFieldConfidence(extracted.confidence?.fields || {});
      setUnitWarnings(extracted.confidence?.unitWarnings || []);
      setVerifiedForm({
        date: extracted.date || new Date().toISOString().split('T')[0],
        week: extracted.gaUsgWeeks || currentWeek || 12,
        gaUsgWeeks: extracted.gaUsgWeeks || '',
        gaUsgDays: extracted.gaUsgDays !== '' ? extracted.gaUsgDays : '',
        eddUsg: extracted.eddUsg || '',
        doctorName: extracted.doctorName || profile?.doctorName || '',
        clinicName: extracted.clinicName || profile?.hospitalName || '',
        crl: extracted.crl || '',
        bpd: extracted.bpd || '',
        hc: extracted.hc || '',
        ac: extracted.ac || '',
        fl: extracted.fl || '',
        efw: extracted.efw || '',
        djj: extracted.djj || '',
        afi: extracted.afi || '',
        placenta: extracted.placenta || 'Korpus Posterior (Aman)',
        placentaGrade: extracted.placentaGrade || '',
        presentation: extracted.presentation || '',
        gender: extracted.gender || 'Belum Jelas',
        notes: extracted.notes || '',
      });
    } catch (err) {
      setScanError(err?.message || 'Maaf Ma, foto USG belum berhasil terbaca. Coba foto ulang dengan cahaya terang ya.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleComputeHadlock = () => {
    if (!verifiedForm) return;
    const calc = calculateHadlockEFW({
      bpdMm: verifiedForm.bpd,
      hcMm: verifiedForm.hc,
      acMm: verifiedForm.ac,
      flMm: verifiedForm.fl,
    });
    if (!calc) {
      setScanError('Isi minimal AC, FL, dan BPD/HC terlebih dahulu untuk menghitung TBJ Hadlock.');
      return;
    }
    setScanError('');
    setVerifiedForm((prev) => ({ ...prev, efw: String(calc.grams) }));
  };

  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!verifiedForm || !onSaveScannedUsg) return;
    setIsSaving(true);
    setScanError('');
    try {
      const recordId = `usg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      let imagePath = '';
      let uploadWarning = '';

      if (compressedMedia?.blob) {
        const upRes = await uploadUsgImage(compressedMedia.blob, recordId);
        imagePath = upRes.imagePath || '';
        if (upRes.error) {
          uploadWarning = upRes.error;
        }
      }

      const finalRecord = {
        ...verifiedForm,
        id: recordId,
        week: parseInt(verifiedForm.week, 10) || currentWeek || 12,
        imagePath,
        aiSummary: uploadWarning ? `Catatan foto: ${uploadWarning}` : '',
      };
      await onSaveScannedUsg(finalRecord, uploadWarning);
    } catch (err) {
      setScanError(err?.message || 'Gagal menyimpan hasil USG.');
    } finally {
      setIsSaving(false);
    }
  };

  const renderConfidenceBadge = (fieldKey) => {
    const level = fieldConfidence?.[fieldKey];
    if (!level) return null;
    if (level === 'high') {
      return <span className="uas-conf uas-conf--high">Jelas</span>;
    }
    return <span className="uas-conf uas-conf--warn">Cek Ulang</span>;
  };

  return (
    <section className="uas-card card animate-fade-in-up" aria-label="Pindai Foto USG dengan AI">
      <div className="uas-header">
        <div className="uas-title-wrap">
          <div className="uas-icon" aria-hidden="true">
            <Sparkles size={18} />
          </div>
          <div>
            <h2>Scan Foto USG (AI Vision)</h2>
            <p className="uas-subtitle">
              Unggah foto print/layar USG, kompres otomatis ke WebP, lalu verifikasi angkanya.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            className="btn btn-ghost btn-sm uas-close-btn"
            onClick={onClose}
            aria-label="Tutup pemindai USG"
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Inline AI Key Status / Setup Bar */}
      <div className="uas-key-bar">
        <div className="uas-key-status">
          <KeyRound size={15} aria-hidden="true" />
          <span>
            {aiReady
              ? `AI Aktif: ${activePreset.label} (${aiConfig.model})`
              : 'API Key AI belum diatur (BYOK lokal di perangkat)'}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm uas-key-toggle-btn"
          onClick={() => setShowKeySetup((prev) => !prev)}
          aria-expanded={showKeySetup}
        >
          <span>{showKeySetup ? 'Tutup Pengaturan AI' : 'Atur AI Key'}</span>
        </button>
      </div>

      {showKeySetup && (
        <div className="uas-setup-panel animate-fade-in-up">
          <div className="uas-privacy-note">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              API Key disimpan lokal di perangkat Mama saja dan tidak pernah dikirim ke server cloud Sahabat Bumil.
            </span>
          </div>

          <div className="input-group">
            <label htmlFor={`${uid}-provider`}>Penyedia AI Vision</label>
            <select
              id={`${uid}-provider`}
              className="input-field"
              value={aiConfig.provider}
              onChange={(e) => handleProviderChange(e.target.value)}
            >
              {Object.values(AI_PROVIDER_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
            <span className="uas-field-help">{activePreset.helpText}</span>
          </div>

          <div className="input-group">
            <label htmlFor={`${uid}-apikey`}>API Key</label>
            <div className="uas-secret-row">
              <input
                id={`${uid}-apikey`}
                type={showApiKey ? 'text' : 'password'}
                className="input-field"
                placeholder={activePreset.keyPlaceholder}
                value={aiConfig.apiKey}
                onChange={(e) => setAiConfig((prev) => ({ ...prev, apiKey: e.target.value }))}
                autoComplete="off"
              />
              <button
                type="button"
                className="btn btn-ghost uas-eye-btn"
                onClick={() => setShowApiKey((prev) => !prev)}
                aria-label={showApiKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
              >
                {showApiKey ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
              </button>
            </div>
          </div>

          {aiConfig.provider === 'openai_compatible' && (
            <div className="input-group">
              <label htmlFor={`${uid}-baseurl`}>Base URL Endpoint (OpenAI-Compatible)</label>
              <input
                id={`${uid}-baseurl`}
                type="url"
                className="input-field"
                placeholder="https://api.groq.com/openai/v1"
                value={aiConfig.baseUrl}
                onChange={(e) => setAiConfig((prev) => ({ ...prev, baseUrl: e.target.value }))}
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor={`${uid}-model`}>Nama Model Vision</label>
            <input
              id={`${uid}-model`}
              type="text"
              className="input-field"
              placeholder={aiConfig.provider === 'openai_compatible' ? 'Contoh: llama-3.2-90b-vision-preview' : activePreset.defaultModel}
              value={aiConfig.model}
              onChange={(e) => setAiConfig((prev) => ({ ...prev, model: e.target.value }))}
            />
            {activePreset.suggestions.length > 0 && (
              <div className="uas-model-chips">
                {activePreset.suggestions.map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`uas-model-chip ${aiConfig.model === m ? 'uas-model-chip--active' : ''}`}
                    onClick={() => setAiConfig((prev) => ({ ...prev, model: m }))}
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>

          {keyTestStatus && (
            <div
              className={`uas-status-banner ${keyTestStatus.ok ? 'uas-status-banner--ok' : 'uas-status-banner--err'}`}
              role="status"
            >
              {keyTestStatus.ok ? <CheckCircle2 size={15} aria-hidden="true" /> : <AlertTriangle size={15} aria-hidden="true" />}
              <span>{keyTestStatus.message}</span>
            </div>
          )}

          <div className="uas-setup-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleTestAIConfig}
              disabled={isTestingKey || !aiConfig.apiKey.trim()}
            >
              {isTestingKey ? 'Menguji...' : 'Tes Koneksi'}
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSaveAIConfig}
            >
              Simpan Pengaturan
            </button>
          </div>
        </div>
      )}

      {/* Upload & Compression Step */}
      <div className="uas-upload-area">
        <label htmlFor={`${uid}-file`} className="uas-upload-label">
          <Camera size={22} aria-hidden="true" />
          <span>{compressedMedia ? 'Ganti Foto Print / Layar USG' : 'Pilih atau Foto Print / Layar USG'}</span>
          <small>Otomatis dikompres ke format WebP hemat kuota &amp; penyimpanan cloud</small>
        </label>
        <input
          id={`${uid}-file`}
          type="file"
          accept="image/*"
          className="uas-file-input"
          onChange={handleFileSelected}
        />

        {isCompressing && (
          <div className="uas-loading-row">
            <Loader2 size={16} className="uas-spin" aria-hidden="true" />
            <span>Mengompres gambar ke WebP...</span>
          </div>
        )}

        {compressedMedia && !isCompressing && (
          <div className="uas-preview-card">
            <img
              src={compressedMedia.dataUrl}
              alt="Pratinjau foto USG terkompresi WebP"
              className="uas-preview-img"
            />
            <div className="uas-preview-meta">
              <span className="uas-meta-badge tabular-nums">
                {compressedMedia.mimeType === 'image/webp' ? 'WebP' : 'JPEG'} · {compressedMedia.width}x{compressedMedia.height}px ·{' '}
                {formatBytes(compressedMedia.originalBytes)} -&gt; {formatBytes(compressedMedia.compressedBytes)}
              </span>
              <p className="uas-privacy-tip">
                Tips privasi: jika terlihat nama lengkap/no. RM di pojok atas, Anda bisa menutup atau memotongnya dulu sebelum memindai.
              </p>
              <button
                type="button"
                className="btn btn-primary btn-full uas-scan-btn"
                onClick={handleRunAIScan}
                disabled={isScanning}
              >
                {isScanning ? (
                  <>
                    <Loader2 size={16} className="uas-spin" aria-hidden="true" />
                    <span>AI Sedang Membaca Angka USG...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} aria-hidden="true" />
                    <span>Baca Data USG dengan AI</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {scanError && (
        <div className="uas-status-banner uas-status-banner--err" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>{scanError}</span>
        </div>
      )}

      {/* Human-in-the-Loop Verification Form */}
      {verifiedForm && (
        <form className="uas-verify-form animate-fade-in-up" onSubmit={handleConfirmSave}>
          <div className="uas-verify-header">
            <h3>Verifikasi Data Hasil Bacaan AI</h3>
            <p className="text-xs text-secondary">
              Yuk cocokkan sebentar angkanya dengan lembar print USG Mama sebelum disimpan ya.
            </p>
          </div>

          {unitWarnings.length > 0 && (
            <div className="uas-status-banner uas-status-banner--warn" role="status">
              <AlertTriangle size={15} aria-hidden="true" />
              <div>{unitWarnings.join(' ')}</div>
            </div>
          )}

          <div className="uas-verify-grid">
            <div className="input-group">
              <label htmlFor={`${uid}-date`}>Tanggal USG</label>
              <input
                id={`${uid}-date`}
                type="date"
                className="input-field"
                value={verifiedForm.date}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, date: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-week`}>Usia (Minggu)</label>
              <input
                id={`${uid}-week`}
                type="number"
                min="4"
                max="43"
                className="input-field tabular-nums"
                value={verifiedForm.week}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, week: e.target.value })}
                required
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-edd`}>HPL versi USG (opsional)</label>
              <input
                id={`${uid}-edd`}
                type="date"
                className="input-field"
                value={verifiedForm.eddUsg}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, eddUsg: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-efw`}>
                TBJ / EFW (gram) {renderConfidenceBadge('efw')}
              </label>
              <input
                id={`${uid}-efw`}
                type="number"
                className="input-field tabular-nums"
                placeholder="cth: 1250"
                value={verifiedForm.efw}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, efw: e.target.value })}
              />
            </div>
          </div>

          {!verifiedForm.efw && (verifiedForm.ac || verifiedForm.fl) && (
            <button
              type="button"
              className="btn btn-secondary btn-sm uas-hadlock-btn"
              onClick={handleComputeHadlock}
            >
              <Calculator size={15} aria-hidden="true" />
              <span>Hitung TBJ Otomatis (Rumus Hadlock)</span>
            </button>
          )}

          <div className="uas-verify-grid-3">
            <div className="input-group">
              <label htmlFor={`${uid}-crl`}>CRL (mm) {renderConfidenceBadge('crl')}</label>
              <input
                id={`${uid}-crl`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.crl}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, crl: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-bpd`}>BPD (mm) {renderConfidenceBadge('bpd')}</label>
              <input
                id={`${uid}-bpd`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.bpd}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, bpd: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-hc`}>HC (mm) {renderConfidenceBadge('hc')}</label>
              <input
                id={`${uid}-hc`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.hc}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, hc: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-ac`}>AC (mm) {renderConfidenceBadge('ac')}</label>
              <input
                id={`${uid}-ac`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.ac}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, ac: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-fl`}>FL (mm) {renderConfidenceBadge('fl')}</label>
              <input
                id={`${uid}-fl`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.fl}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, fl: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-djj`}>DJJ (bpm) {renderConfidenceBadge('djj')}</label>
              <input
                id={`${uid}-djj`}
                type="number"
                className="input-field tabular-nums"
                value={verifiedForm.djj}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, djj: e.target.value })}
              />
            </div>
          </div>

          <div className="uas-verify-grid">
            <div className="input-group">
              <label htmlFor={`${uid}-afi`}>AFI / Ketuban (cm) {renderConfidenceBadge('afi')}</label>
              <input
                id={`${uid}-afi`}
                type="number"
                step="0.1"
                className="input-field tabular-nums"
                value={verifiedForm.afi}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, afi: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-presentation`}>Posisi Janin</label>
              <select
                id={`${uid}-presentation`}
                className="input-field"
                value={verifiedForm.presentation}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, presentation: e.target.value })}
              >
                <option value="">Belum tercatat</option>
                <option value="Presentasi Kepala">Presentasi Kepala</option>
                <option value="Sungsang">Sungsang</option>
                <option value="Lintang">Lintang</option>
                <option value="Belum Menetap">Belum Menetap</option>
              </select>
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-placenta`}>Posisi Plasenta</label>
              <input
                id={`${uid}-placenta`}
                type="text"
                className="input-field"
                value={verifiedForm.placenta}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, placenta: e.target.value })}
              />
            </div>
            <div className="input-group">
              <label htmlFor={`${uid}-grade`}>Grade Plasenta</label>
              <select
                id={`${uid}-grade`}
                className="input-field"
                value={verifiedForm.placentaGrade}
                onChange={(e) => setVerifiedForm({ ...verifiedForm, placentaGrade: e.target.value })}
              >
                <option value="">Belum tercatat</option>
                <option value="0">Grade 0</option>
                <option value="I">Grade I</option>
                <option value="II">Grade II</option>
                <option value="III">Grade III</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label htmlFor={`${uid}-notes`}>Catatan Dokter / Layar USG</label>
            <textarea
              id={`${uid}-notes`}
              className="input-field uas-textarea"
              value={verifiedForm.notes}
              onChange={(e) => setVerifiedForm({ ...verifiedForm, notes: e.target.value })}
            />
          </div>

          <div className="uas-verify-footer">
            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="uas-spin" aria-hidden="true" />
                  <span>Menyimpan Data &amp; Foto WebP...</span>
                </>
              ) : (
                <>
                  <Upload size={16} aria-hidden="true" />
                  <span>Konfirmasi &amp; Simpan Hasil USG</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
