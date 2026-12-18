import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Camera,
  Plus,
  Trash2,
  Check,
  AlertTriangle,
  Info,
  Apple,
  Pill,
  Settings,
  Loader2,
  ChevronDown,
  ChevronUp,
  Package,
} from 'lucide-react';
import {
  NUTRIENT_SPECS,
  COMMON_SUPPLEMENT_PRESETS,
  evaluateSupplementInventory,
  formatNutrientValue,
} from '../data/nutrientGapData';
import { STOCK_UNITS } from '../data/supplementData';
import {
  compressSupplementPhoto,
  analyzeSupplementLabelImage,
} from '../utils/aiSupplementAnalyzer';
import {
  AI_PROVIDER_PRESETS,
  getAIConfig,
  saveAIConfig,
  hasAIConfig,
} from '../utils/aiUsgAnalyzer';
import './SupplementGapAnalyzer.css';

const EMPTY_DRAFT = {
  productName: '',
  servingDescription: '1 tablet/kapsul',
  dailyQty: 1,
  calcium: '',
  iron: '',
  folate: '',
  vitD: '',
  dha: '',
  iodine: '',
  zinc: '',
  vitA: '',
  notes: '',
  addToTracker: true,
  scheduleTime: '08:00',
  initialStock: '',
  stockUnit: 'kapsul',
  remindAt: '5',
};

function getStorageKey(pregnancyId) {
  return `bumilceria_supp_inventory_${pregnancyId || 'default'}`;
}

function loadInventory(pregnancyId) {
  try {
    const raw = localStorage.getItem(getStorageKey(pregnancyId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveInventory(pregnancyId, items) {
  try {
    localStorage.setItem(getStorageKey(pregnancyId), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function SupplementGapAnalyzer({
  trimester = 1,
  pregnancyId = 'default',
  reminders = [],
  onAddBrandReminder,
  onGoToStock,
}) {
  const fileInputRef = useRef(null);
  const idCounterRef = useRef(1);
  const [inventory, setInventory] = useState(() => loadInventory(pregnancyId));
  const [previewUrl, setPreviewUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');
  const [scanSuccess, setScanSuccess] = useState('');
  const [showManualForm, setShowManualForm] = useState(false);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [draftError, setDraftError] = useState('');

  // Shared BYOK AI Config inline setup
  const [aiCfg, setAiCfg] = useState(() => getAIConfig());
  const [showAiSetup, setShowAiSetup] = useState(false);
  const [aiSavedMsg, setAiSavedMsg] = useState('');
  const aiReady = hasAIConfig(aiCfg);

  useEffect(() => {
    saveInventory(pregnancyId, inventory);
  }, [pregnancyId, inventory]);

  const report = useMemo(
    () => evaluateSupplementInventory(inventory, trimester),
    [inventory, trimester],
  );

  const handleSaveAiKey = (e) => {
    e.preventDefault();
    const saved = saveAIConfig(aiCfg);
    setAiCfg(saved);
    setAiSavedMsg('Pengaturan AI tersimpan aman di perangkat ini.');
    setShowAiSetup(false);
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError('');
    setScanSuccess('');
    setScanning(true);

    try {
      const dataUrl = await compressSupplementPhoto(file);
      setPreviewUrl(dataUrl);

      if (!hasAIConfig(aiCfg)) {
        setShowAiSetup(true);
        setScanError(
          'Foto sudah dipilih. Isi API Key AI (mis. Google Gemini gratis) di bawah agar komposisi bisa dibaca otomatis, atau masukkan angka secara manual.',
        );
        setShowManualForm(true);
        return;
      }

      const extracted = await analyzeSupplementLabelImage(dataUrl, aiCfg);
      setDraft({
        ...EMPTY_DRAFT,
        productName: extracted.productName,
        servingDescription: extracted.servingDescription,
        dailyQty: extracted.dailyQty || 1,
        calcium: extracted.nutrients.calcium ? String(extracted.nutrients.calcium) : '',
        iron: extracted.nutrients.iron ? String(extracted.nutrients.iron) : '',
        folate: extracted.nutrients.folate ? String(extracted.nutrients.folate) : '',
        vitD: extracted.nutrients.vitD ? String(extracted.nutrients.vitD) : '',
        dha: extracted.nutrients.dha ? String(extracted.nutrients.dha) : '',
        iodine: extracted.nutrients.iodine ? String(extracted.nutrients.iodine) : '',
        zinc: extracted.nutrients.zinc ? String(extracted.nutrients.zinc) : '',
        vitA: extracted.nutrients.vitA ? String(extracted.nutrients.vitA) : '',
        notes: extracted.notes || '',
      });
      setShowManualForm(true);
      setScanSuccess(
        'Label komposisi terbaca! Mama bisa koreksi nama merek, angka nutrisi, atau isi stok awalnya di bawah lalu simpan.',
      );
    } catch (err) {
      setScanError(
        err?.message || 'Gagal membaca foto komposisi. Pastikan tulisan di label terlihat jelas atau masukkan secara manual.',
      );
      setShowManualForm(true);
    } finally {
      setScanning(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddPreset = (preset) => {
    const seq = idCounterRef.current++;
    const newItem = {
      id: `${preset.presetId}-${inventory.length + 1}-${seq}`,
      productName: preset.productName,
      servingDescription: preset.servingDescription,
      dailyQty: preset.dailyQty,
      nutrients: { ...preset.nutrients },
      source: 'preset',
    };
    setInventory((prev) => [...prev, newItem]);
  };

  const handleSaveDraft = async (e) => {
    e.preventDefault();
    const name = draft.productName.trim();
    if (!name) {
      setDraftError('Tuliskan nama suplemen atau merek terlebih dahulu.');
      return;
    }
    const nutrients = {
      calcium: Math.max(0, parseFloat(draft.calcium) || 0),
      iron: Math.max(0, parseFloat(draft.iron) || 0),
      folate: Math.max(0, parseFloat(draft.folate) || 0),
      vitD: Math.max(0, parseFloat(draft.vitD) || 0),
      dha: Math.max(0, parseFloat(draft.dha) || 0),
      iodine: Math.max(0, parseFloat(draft.iodine) || 0),
      zinc: Math.max(0, parseFloat(draft.zinc) || 0),
      vitA: Math.max(0, parseFloat(draft.vitA) || 0),
    };
    const totalSum = Object.values(nutrients).reduce((acc, v) => acc + v, 0);
    if (totalSum <= 0) {
      setDraftError('Isi minimal satu angka kandungan nutrisi di atas 0.');
      return;
    }
    setDraftError('');
    const seq = idCounterRef.current++;
    const dailyQty = Math.max(0.5, parseFloat(draft.dailyQty) || 1);
    const servingDesc = draft.servingDescription.trim() || '1 takaran saji';
    const src = previewUrl ? 'scan' : 'manual';
    setInventory((prev) => [
      ...prev,
      {
        id: `supp-${prev.length + 1}-${seq}`,
        productName: name,
        servingDescription: servingDesc,
        dailyQty,
        nutrients,
        notes: draft.notes,
        source: src,
      },
    ]);
    if (draft.addToTracker && onAddBrandReminder) {
      await onAddBrandReminder({
        name,
        dose: `${servingDesc} (${dailyQty}x/hari)`,
        time: draft.scheduleTime || '08:00',
        initialStock: draft.initialStock,
        unit: draft.stockUnit || 'kapsul',
        remindAt: draft.remindAt,
        perDose: dailyQty,
        source: src,
      });
    }
    setDraft(EMPTY_DRAFT);
    setPreviewUrl('');
    setScanSuccess(
      draft.addToTracker && onAddBrandReminder
        ? `"${name}" disimpan ke analisis nutrisi sekaligus masuk ke Jadwal & Pelacak Stok.`
        : `"${name}" disimpan ke analisis nutrisi.`,
    );
    setShowManualForm(false);
  };

  const isInReminders = (productName) => {
    const target = String(productName || '').trim().toLowerCase();
    if (!target) return false;
    return reminders.some(
      (r) =>
        String(r.name || '').trim().toLowerCase() === target ||
        String(r.brand || '').trim().toLowerCase() === target,
    );
  };

  const handleSyncInventoryItemToTracker = async (item) => {
    if (!onAddBrandReminder) return;
    const guessUnit = /sachet|gelas|sendok/i.test(item.servingDescription || '')
      ? 'sachet'
      : /kapsul/i.test(item.servingDescription || '')
        ? 'kapsul'
        : 'tablet';
    await onAddBrandReminder({
      name: item.productName,
      dose: `${item.servingDescription} (${item.dailyQty}x/hari)`,
      time: '08:00',
      initialStock: 30,
      unit: guessUnit,
      remindAt: 5,
      perDose: item.dailyQty || 1,
      source: item.source || 'scan',
    });
    setScanSuccess(`"${item.productName}" ditambahkan ke Jadwal & Stok (awal 30 ${guessUnit}). Mama bisa ubah jumlahnya di tab Stok.`);
  };

  const handleUpdateQty = (id, nextQty) => {
    setInventory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, dailyQty: nextQty } : item)),
    );
  };

  const handleRemoveItem = (id) => {
    setInventory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="sga-root">
      {/* Scanner & Input Card */}
      <section className="sga-card card" aria-label="Pindai foto komposisi suplemen">
        <div className="sga-head">
          <div>
            <h2 className="sga-title">Pindai Label Komposisi Suplemen</h2>
            <p className="sga-sub">
              Foto tabel komposisi suplemen atau susu yang Mama miliki untuk menghitung kecukupan nutrisi harian.
            </p>
          </div>
          <button
            type="button"
            className="sga-settings-btn"
            onClick={() => setShowAiSetup((prev) => !prev)}
            aria-expanded={showAiSetup}
            aria-label="Pengaturan API Key AI"
          >
            <Settings size={17} aria-hidden="true" />
          </button>
        </div>

        <div className="sga-actions-row">
          <input
            ref={fileInputRef}
            id="sga-photo-input"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handlePhotoChange}
          />
          <button
            type="button"
            className="btn btn-primary sga-scan-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={scanning}
          >
            {scanning ? (
              <>
                <Loader2 size={17} className="sga-spin" aria-hidden="true" />
                <span>Membaca Komposisi...</span>
              </>
            ) : (
              <>
                <Camera size={17} aria-hidden="true" />
                <span>Foto / Pilih Label Komposisi</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="btn btn-secondary sga-manual-toggle"
            onClick={() => setShowManualForm((prev) => !prev)}
            aria-expanded={showManualForm}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Input Manual</span>
            {showManualForm ? <ChevronUp size={15} aria-hidden="true" /> : <ChevronDown size={15} aria-hidden="true" />}
          </button>
        </div>

        {!aiReady && !showAiSetup && (
          <p className="sga-hint">
            Scan foto memakai API Key AI yang sama dengan fitur USG AI.{' '}
            <button type="button" className="sga-inline-link" onClick={() => setShowAiSetup(true)}>
              Atur API Key
            </button>{' '}
            atau gunakan tombol preset cepat di bawah.
          </p>
        )}

        {aiSavedMsg && (
          <p className="sga-feedback sga-feedback--ok" role="status">
            <Check size={14} aria-hidden="true" />
            <span>{aiSavedMsg}</span>
          </p>
        )}

        {showAiSetup && (
          <form className="sga-ai-form" onSubmit={handleSaveAiKey}>
            <div className="sga-field">
              <label htmlFor="sga-ai-provider">Penyedia AI Vision</label>
              <select
                id="sga-ai-provider"
                value={aiCfg.provider}
                onChange={(e) => {
                  const nextProvider = e.target.value;
                  const preset = AI_PROVIDER_PRESETS[nextProvider];
                  setAiCfg((prev) => ({
                    ...prev,
                    provider: nextProvider,
                    model: preset?.defaultModel || prev.model,
                    baseUrl: preset?.baseUrl || prev.baseUrl,
                  }));
                }}
              >
                {Object.values(AI_PROVIDER_PRESETS).map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sga-field">
              <label htmlFor="sga-ai-key">API Key (disimpan lokal di perangkat saja)</label>
              <input
                id="sga-ai-key"
                type="password"
                value={aiCfg.apiKey}
                onChange={(e) => setAiCfg((prev) => ({ ...prev, apiKey: e.target.value }))}
                placeholder={AI_PROVIDER_PRESETS[aiCfg.provider]?.keyPlaceholder || 'API Key...'}
                autoComplete="off"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Simpan API Key
            </button>
          </form>
        )}

        {previewUrl && (
          <div className="sga-preview-wrap">
            <img
              src={previewUrl}
              alt="Pratinjau foto label komposisi suplemen"
              width={240}
              height={160}
              className="sga-preview-img"
            />
          </div>
        )}

        {scanError && (
          <div className="sga-feedback sga-feedback--err" role="alert">
            <AlertTriangle size={15} aria-hidden="true" />
            <span>{scanError}</span>
          </div>
        )}

        {scanSuccess && (
          <div className="sga-feedback sga-feedback--ok" role="status">
            <Check size={15} aria-hidden="true" />
            <span>{scanSuccess}</span>
          </div>
        )}

        {/* Editable Extraction / Manual Entry Form */}
        {showManualForm && (
          <form className="sga-draft-form" onSubmit={handleSaveDraft}>
            <h3 className="sga-subheading">Detail Komposisi per 1 Takaran Saji</h3>
            {draft.notes && (
              <p className="sga-ai-note">
                <Info size={14} aria-hidden="true" />
                <span>Catatan AI: {draft.notes}</span>
              </p>
            )}
            <div className="sga-draft-grid">
              <div className="sga-field sga-field--full">
                <label htmlFor="sga-name">Nama Suplemen / Varian Merek</label>
                <input
                  id="sga-name"
                  type="text"
                  value={draft.productName}
                  onChange={(e) => setDraft((p) => ({ ...p, productName: e.target.value }))}
                  placeholder="Contoh: Folamil Genio / Blackmores Pregnancy / Cal-95"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-serving">Takaran Saji</label>
                <input
                  id="sga-serving"
                  type="text"
                  value={draft.servingDescription}
                  onChange={(e) => setDraft((p) => ({ ...p, servingDescription: e.target.value }))}
                  placeholder="1 kapsul"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-qty">Jumlah / Hari</label>
                <input
                  id="sga-qty"
                  type="number"
                  min="0.5"
                  max="6"
                  step="0.5"
                  value={draft.dailyQty}
                  onChange={(e) => setDraft((p) => ({ ...p, dailyQty: e.target.value }))}
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-ca">Kalsium (mg)</label>
                <input
                  id="sga-ca"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.calcium}
                  onChange={(e) => setDraft((p) => ({ ...p, calcium: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-fe">Zat Besi / Fe (mg)</label>
                <input
                  id="sga-fe"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.iron}
                  onChange={(e) => setDraft((p) => ({ ...p, iron: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-folate">Asam Folat (mcg)</label>
                <input
                  id="sga-folate"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.folate}
                  onChange={(e) => setDraft((p) => ({ ...p, folate: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-vitd">Vitamin D (IU)</label>
                <input
                  id="sga-vitd"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.vitD}
                  onChange={(e) => setDraft((p) => ({ ...p, vitD: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-dha">DHA (mg)</label>
                <input
                  id="sga-dha"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.dha}
                  onChange={(e) => setDraft((p) => ({ ...p, dha: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-iodine">Yodium (mcg)</label>
                <input
                  id="sga-iodine"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.iodine}
                  onChange={(e) => setDraft((p) => ({ ...p, iodine: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-zinc">Zinc (mg)</label>
                <input
                  id="sga-zinc"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.zinc}
                  onChange={(e) => setDraft((p) => ({ ...p, zinc: e.target.value }))}
                  placeholder="0"
                />
              </div>

              <div className="sga-field">
                <label htmlFor="sga-vita">Vitamin A (IU, opsional)</label>
                <input
                  id="sga-vita"
                  type="number"
                  min="0"
                  step="any"
                  value={draft.vitA}
                  onChange={(e) => setDraft((p) => ({ ...p, vitA: e.target.value }))}
                  placeholder="0"
                />
              </div>
            </div>

            {onAddBrandReminder && (
              <div className="sga-tracker-box">
                <label className="sga-tracker-toggle">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.addToTracker)}
                    onChange={(e) => setDraft((p) => ({ ...p, addToTracker: e.target.checked }))}
                  />
                  <span>Tambahkan juga ke Jadwal Minum &amp; Pelacak Stok</span>
                </label>
                {draft.addToTracker && (
                  <div className="sga-draft-grid sga-tracker-grid">
                    <div className="sga-field">
                      <label htmlFor="sga-time">Jam Minum</label>
                      <input
                        id="sga-time"
                        type="time"
                        value={draft.scheduleTime}
                        onChange={(e) => setDraft((p) => ({ ...p, scheduleTime: e.target.value }))}
                      />
                    </div>
                    <div className="sga-field">
                      <label htmlFor="sga-stock">Stok Awal (opsional)</label>
                      <input
                        id="sga-stock"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="Contoh: 30"
                        value={draft.initialStock}
                        onChange={(e) => setDraft((p) => ({ ...p, initialStock: e.target.value }))}
                      />
                    </div>
                    <div className="sga-field">
                      <label htmlFor="sga-unit">Satuan</label>
                      <select
                        id="sga-unit"
                        value={draft.stockUnit}
                        onChange={(e) => setDraft((p) => ({ ...p, stockUnit: e.target.value }))}
                      >
                        {STOCK_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {u}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sga-field">
                      <label htmlFor="sga-remind">Ingat jika sisa &le;</label>
                      <input
                        id="sga-remind"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="5"
                        value={draft.remindAt}
                        onChange={(e) => setDraft((p) => ({ ...p, remindAt: e.target.value }))}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {draftError && (
              <p className="sga-feedback sga-feedback--err" role="alert">
                {draftError}
              </p>
            )}

            <div className="sga-draft-actions">
              <button type="submit" className="btn btn-primary btn-sm">
                <Check size={15} aria-hidden="true" />
                <span>Simpan ke Suplemen Saya</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setShowManualForm(false);
                  setDraftError('');
                }}
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* 1-Tap Indonesian Supplement Presets */}
        <div className="sga-presets">
          <span className="sga-presets__label">Tambah cepat produk umum Indonesia:</span>
          <div className="sga-preset-chips">
            {COMMON_SUPPLEMENT_PRESETS.map((preset) => (
              <button
                key={preset.presetId}
                type="button"
                className="sga-preset-chip"
                onClick={() => handleAddPreset(preset)}
              >
                <Plus size={13} aria-hidden="true" />
                <span>{preset.productName.split(' (')[0]}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Current User Inventory List */}
      <section className="sga-card card" aria-label="Daftar suplemen yang dimiliki Mama">
        <div className="sga-head">
          <h2 className="sga-title">Suplemen yang Mama Konsumsi ({inventory.length})</h2>
        </div>

        {inventory.length === 0 ? (
          <p className="sga-empty">
            Belum ada suplemen yang ditambahkan. Foto label komposisi di atas atau tekan salah satu produk preset untuk langsung melihat analisis kecukupan nutrisi Mama.
          </p>
        ) : (
          <ul className="sga-inv-list">
            {inventory.map((item) => {
              const summaryParts = NUTRIENT_SPECS.filter((s) => (item.nutrients?.[s.id] || 0) > 0)
                .map((s) => `${s.name} ${formatNutrientValue(item.nutrients[s.id] * item.dailyQty, s.unit)}`)
                .slice(0, 4);
              return (
                <li key={item.id} className="sga-inv-item">
                  <div className="sga-inv-info">
                    <strong>{item.productName}</strong>
                    <span className="sga-inv-sub">
                      {item.servingDescription} · {summaryParts.join(' · ')}
                    </span>
                    {onAddBrandReminder && (
                      <div className="sga-inv-tracker-row">
                        {isInReminders(item.productName) ? (
                          <button
                            type="button"
                            className="sga-track-badge sga-track-badge--done"
                            onClick={() => onGoToStock?.()}
                          >
                            <Package size={12} aria-hidden="true" />
                            <span>Sudah di Jadwal &amp; Stok</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="sga-track-badge"
                            onClick={() => handleSyncInventoryItemToTracker(item)}
                          >
                            <Plus size={12} aria-hidden="true" />
                            <span>Lacak di Jadwal &amp; Stok</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="sga-inv-controls">
                    <label className="sr-only" htmlFor={`qty-${item.id}`}>
                      Frekuensi harian {item.productName}
                    </label>
                    <select
                      id={`qty-${item.id}`}
                      className="sga-qty-select"
                      value={item.dailyQty}
                      onChange={(e) => handleUpdateQty(item.id, parseFloat(e.target.value))}
                    >
                      <option value={0.5}>0.5x / hr</option>
                      <option value={1}>1x / hr</option>
                      <option value={2}>2x / hr</option>
                      <option value={3}>3x / hr</option>
                    </select>
                    <button
                      type="button"
                      className="sga-del-btn"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Hapus ${item.productName}`}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Nutrient Adequacy Dashboard */}
      <section className="sga-card card" aria-label="Analisis kecukupan nutrisi harian">
        <div className="sga-head">
          <div>
            <h2 className="sga-title">Kecukupan Harian (Trimester {trimester})</h2>
            <p className="sga-sub tabular-nums">
              Terpenuhi: <strong>{report.metCount}/{report.totalTracked}</strong> nutrisi utama
              {report.lowRows.length > 0 ? ` · ${report.lowRows.length} masih kurang` : ' · Semua target tercapai!'}
            </p>
          </div>
        </div>

        {report.alerts.length > 0 && (
          <div className="sga-alerts">
            {report.alerts.map((al) => (
              <div
                key={al.id}
                className={`sga-alert sga-alert--${al.type}`}
                role={al.type === 'danger' ? 'alert' : 'note'}
              >
                <AlertTriangle size={16} aria-hidden="true" />
                <div>
                  <strong>{al.title}</strong>
                  <p>{al.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="sga-nutrient-list">
          {report.rows.map((row) => {
            const barWidth = Math.min(100, Math.max(row.intake > 0 ? 4 : 0, row.pct));
            const statusText =
              row.status === 'met'
                ? 'Tercukupi'
                : row.status === 'over'
                  ? `Melebihi batas (${formatNutrientValue(row.upperLimit, row.unit)})`
                  : `Kurang ${formatNutrientValue(row.deficit, row.unit)}`;
            return (
              <div key={row.id} className="sga-nrow">
                <div className="sga-nrow__top">
                  <strong className="sga-nrow__name">{row.name}</strong>
                  <span className={`sga-status-pill sga-status-pill--${row.status} tabular-nums`}>
                    {statusText}
                  </span>
                </div>
                <div className="sga-nrow__vals tabular-nums">
                  <span>Dari suplemen: {formatNutrientValue(row.intake, row.unit)}</span>
                  <span>Target: {formatNutrientValue(row.target, row.unit)}</span>
                </div>
                <div
                  className="sga-bar"
                  role="progressbar"
                  aria-valuenow={Math.min(100, row.pct)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${row.name} ${row.pct} persen dari target`}
                >
                  <div
                    className={`sga-bar__fill sga-bar__fill--${row.status}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                {row.status === 'over' && row.ulNote && (
                  <p className="sga-ul-note">{row.ulNote}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Actionable Food & Supplement Gap-Closing Plan */}
      {report.lowRows.length > 0 && (
        <section className="sga-card card" aria-label="Saran penutup kekurangan nutrisi">
          <div className="sga-head">
            <div>
              <h2 className="sga-title">Saran Penutup Kekurangan Nutrisi</h2>
              <p className="sga-sub">
                Kombinasi porsi makanan harian dan opsi suplemen untuk menutup sisa kebutuhan Mama.
              </p>
            </div>
          </div>

          <div className="sga-rec-list">
            {report.lowRows.map((row) => (
              <article key={row.id} className="sga-rec-item">
                <div className="sga-rec-head">
                  <strong>{row.name}</strong>
                  <span className="sga-rec-deficit tabular-nums">
                    Kurang {formatNutrientValue(row.deficit, row.unit)}
                  </span>
                </div>
                <p className="sga-rec-why">{row.roleNote}</p>

                {row.foodPlan.length > 0 && (
                  <div className="sga-rec-box">
                    <div className="sga-rec-box__title">
                      <Apple size={14} aria-hidden="true" />
                      <span>Opsi Tambahan Makanan &amp; Porsi Harian:</span>
                    </div>
                    <ul className="sga-food-list">
                      {row.foodPlan.map((f) => (
                        <li key={f.name} className="tabular-nums">
                          <span>
                            <strong>{f.name}</strong> ({f.portion})
                          </span>
                          <span className="sga-food-val">+{formatNutrientValue(f.amount, f.unit)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="sga-rec-box sga-rec-box--supp">
                  <div className="sga-rec-box__title">
                    <Pill size={14} aria-hidden="true" />
                    <span>Opsi Tambahan Suplemen:</span>
                  </div>
                  <p>{row.supplementAdvice}</p>
                </div>
              </article>
            ))}
          </div>

          <p className="sga-disclaimer">
            Acuan: AKG Kemenkes RI (Permenkes 28/2019), WHO Antenatal Care, &amp; ACOG. Tunjukkan daftar suplemen ini ke dokter kandungan/bidan saat kontrol agar dosis tetap pas dengan hasil lab Mama.
          </p>
        </section>
      )}
    </div>
  );
}

export default SupplementGapAnalyzer;
