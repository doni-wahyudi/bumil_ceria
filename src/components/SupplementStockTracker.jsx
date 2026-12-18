import { useState } from 'react';
import {
  Package,
  Plus,
  Minus,
  BellRing,
  Trash2,
  MessageCircle,
  AlertTriangle,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { STOCK_UNITS, STOCK_REMIND_PRESETS } from '../data/supplementData';
import { formatDateID } from '../utils/pregnancyCalc';
import { openWhatsAppMessage, buildSupplementRestockMessage } from '../utils/whatsappShare';
import './SupplementStockTracker.css';

function formatStockNumber(val) {
  const num = Number(val) || 0;
  return Number.isInteger(num) ? String(num) : num.toFixed(1).replace('.', ',');
}

function SupplementStockTracker({
  reminders = [],
  lowStockReminders = [],
  profile = null,
  onSetStock,
  onAdjustStock,
  onRemoveStock,
  onSetBrand,
  onAddBrand,
}) {
  const [editingId, setEditingId] = useState(null);
  const [setupId, setSetupId] = useState(null);
  const [setupForm, setSetupForm] = useState({
    brand: '',
    count: '30',
    unit: 'tablet',
    perDose: '1',
    remindAt: '5',
  });
  const [setupError, setSetupError] = useState('');
  const [showAddBrand, setShowAddBrand] = useState(false);
  const [brandForm, setBrandForm] = useState({
    name: '',
    dose: '1 tablet/kapsul per hari',
    time: '08:00',
    count: '30',
    unit: 'kapsul',
    remindAt: '5',
  });
  const [brandError, setBrandError] = useState('');

  const tracked = reminders
    .filter((r) => r.stock?.isTracked)
    .sort((a, b) => {
      const rank = { empty: 0, low: 1, ok: 2 };
      const diff = (rank[a.stock.level] ?? 2) - (rank[b.stock.level] ?? 2);
      if (diff !== 0) return diff;
      return a.stock.remaining - b.stock.remaining;
    });

  const untrackedActive = reminders.filter((r) => r.enabled && !r.stock?.isTracked);
  const untrackedOther = reminders.filter((r) => !r.enabled && !r.stock?.isTracked);

  const openSetup = (item) => {
    setSetupId(item.id);
    setSetupError('');
    const guessUnit = /kapsul/i.test(item.dose || '') ? 'kapsul' : 'tablet';
    setSetupForm({
      brand: item.brand || '',
      count: '30',
      unit: guessUnit,
      perDose: '1',
      remindAt: '5',
    });
  };

  const handleSaveSetup = (e, itemId) => {
    e.preventDefault();
    const count = parseFloat(setupForm.count);
    const remindAt = parseFloat(setupForm.remindAt);
    const perDose = parseFloat(setupForm.perDose);
    if (!Number.isFinite(count) || count < 0) {
      setSetupError('Isi jumlah stok saat ini dengan angka 0 atau lebih.');
      return;
    }
    if (!Number.isFinite(remindAt) || remindAt < 0) {
      setSetupError('Isi batas pengingat stok dengan angka 0 atau lebih.');
      return;
    }
    setSetupError('');
    if (onSetBrand && setupForm.brand !== undefined) {
      onSetBrand(itemId, setupForm.brand);
    }
    onSetStock(itemId, {
      count,
      unit: setupForm.unit,
      perDose: Number.isFinite(perDose) && perDose >= 0.5 ? perDose : 1,
      remindAt,
    });
    setSetupId(null);
  };

  const handleAddBrandSubmit = async (e) => {
    e.preventDefault();
    const name = brandForm.name.trim();
    const count = parseFloat(brandForm.count);
    const remindAt = parseFloat(brandForm.remindAt);
    if (!name) {
      setBrandError('Tuliskan nama merek suplemen terlebih dahulu.');
      return;
    }
    if (!Number.isFinite(count) || count < 0) {
      setBrandError('Isi jumlah stok awal dengan angka 0 atau lebih.');
      return;
    }
    setBrandError('');
    await onAddBrand?.({
      name,
      dose: brandForm.dose.trim() || `1 ${brandForm.unit} per hari`,
      time: brandForm.time || '08:00',
      initialStock: count,
      unit: brandForm.unit || 'kapsul',
      remindAt: Number.isFinite(remindAt) && remindAt >= 0 ? remindAt : 5,
      source: 'manual',
    });
    setBrandForm({
      name: '',
      dose: '1 tablet/kapsul per hari',
      time: '08:00',
      count: '30',
      unit: 'kapsul',
      remindAt: '5',
    });
    setShowAddBrand(false);
  };

  const handleShareShoppingWA = () => {
    const targetItems = lowStockReminders.length > 0 ? lowStockReminders : tracked;
    if (targetItems.length === 0) return;
    const msg = buildSupplementRestockMessage({ profile, items: targetItems });
    openWhatsAppMessage(profile?.papaWhatsapp || '', msg);
  };

  return (
    <div className="sst-root">
      {/* Summary Header Card */}
      <section className="sst-summary card" aria-label="Ringkasan stok suplemen">
        <div className="sst-summary__top">
          <div className="sst-summary__icon" aria-hidden="true">
            <Package size={20} />
          </div>
          <div className="sst-summary__body">
            <h2 className="sst-summary__title">Pelacak Stok &amp; Pengingat Beli</h2>
            <p className="sst-summary__sub tabular-nums">
              {tracked.length === 0
                ? 'Atur jumlah stok suplemen Mama agar otomatis berkurang tiap diminum dan diingatkan sebelum habis.'
                : `${tracked.length} suplemen dipantau · ${
                    lowStockReminders.length > 0
                      ? `${lowStockReminders.length} perlu segera dibeli`
                      : 'semua stok masih aman'
                  }`}
            </p>
          </div>
        </div>

        {lowStockReminders.length > 0 && (
          <div className="sst-low-callout" role="alert">
            <AlertTriangle size={16} aria-hidden="true" />
            <div className="sst-low-callout__text">
              <strong>
                {lowStockReminders.length} suplemen mencapai batas pengingat beli
              </strong>
              <span>
                {lowStockReminders
                  .map((r) =>
                    r.stock.remaining <= 0
                      ? `${r.name} (Habis)`
                      : `${r.name} (sisa ${formatStockNumber(r.stock.remaining)} ${r.stock.unit})`,
                  )
                  .join(', ')}
              </span>
            </div>
          </div>
        )}

        {onAddBrand && (
          <div className="sst-add-brand-wrap">
            <button
              type="button"
              className="btn btn-primary btn-full sst-add-brand-btn"
              onClick={() => setShowAddBrand((v) => !v)}
              aria-expanded={showAddBrand}
            >
              <Plus size={16} aria-hidden="true" />
              <span>{showAddBrand ? 'Tutup Form Merek Baru' : 'Tambah Varian Merek Suplemen & Stok'}</span>
            </button>
            {showAddBrand && (
              <form className="sst-setup-form sst-brand-form" onSubmit={handleAddBrandSubmit}>
                <div className="sst-field">
                  <label htmlFor="sst-new-brand-name">Nama Merek / Varian Suplemen</label>
                  <input
                    id="sst-new-brand-name"
                    type="text"
                    placeholder="Contoh: Folamil Genio / Blackmores / Cal-95"
                    value={brandForm.name}
                    onChange={(e) => setBrandForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="sst-editor__grid">
                  <div className="sst-field">
                    <label htmlFor="sst-new-brand-count">Jumlah Stok Saat Ini</label>
                    <input
                      id="sst-new-brand-count"
                      type="number"
                      min="0"
                      step="1"
                      value={brandForm.count}
                      onChange={(e) => setBrandForm((p) => ({ ...p, count: e.target.value }))}
                    />
                  </div>
                  <div className="sst-field">
                    <label htmlFor="sst-new-brand-unit">Satuan</label>
                    <select
                      id="sst-new-brand-unit"
                      value={brandForm.unit}
                      onChange={(e) => setBrandForm((p) => ({ ...p, unit: e.target.value }))}
                    >
                      {STOCK_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sst-field">
                    <label htmlFor="sst-new-brand-remind">Ingatkan jika sisa &le;</label>
                    <input
                      id="sst-new-brand-remind"
                      type="number"
                      min="0"
                      step="1"
                      value={brandForm.remindAt}
                      onChange={(e) => setBrandForm((p) => ({ ...p, remindAt: e.target.value }))}
                    />
                  </div>
                  <div className="sst-field">
                    <label htmlFor="sst-new-brand-time">Jam Minum</label>
                    <input
                      id="sst-new-brand-time"
                      type="time"
                      value={brandForm.time}
                      onChange={(e) => setBrandForm((p) => ({ ...p, time: e.target.value }))}
                    />
                  </div>
                </div>
                {brandError && (
                  <p className="sst-error" role="alert">
                    {brandError}
                  </p>
                )}
                <button type="submit" className="btn btn-primary btn-sm">
                  <Check size={15} aria-hidden="true" />
                  <span>Simpan Merek &amp; Mulai Lacak</span>
                </button>
              </form>
            )}
          </div>
        )}

        {tracked.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary btn-full sst-wa-btn"
            onClick={handleShareShoppingWA}
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>
              {lowStockReminders.length > 0
                ? 'Kirim Daftar Beli ke WA Papa'
                : 'Bagikan Info Stok Suplemen ke WA'}
            </span>
          </button>
        )}
      </section>

      {/* Tracked Supplements List */}
      {tracked.length > 0 && (
        <section className="sst-group" aria-label="Suplemen yang sedang dipantau stoknya">
          <h3 className="sst-group__title">Stok Sedang Dipantau ({tracked.length})</h3>
          <div className="sst-list">
            {tracked.map((item) => {
              const st = item.stock;
              const isEditing = editingId === item.id;
              const refMax = Math.max(st.remaining, st.remindAt * 2, 10);
              const barPct = Math.min(100, Math.round((st.remaining / refMax) * 100));
              const statusLabel =
                st.level === 'empty'
                  ? 'Habis'
                  : st.level === 'low'
                    ? 'Sisa Sedikit'
                    : 'Stok Aman';

              return (
                <article
                  key={item.id}
                  className={`sst-card card sst-card--${st.level}`}
                >
                  <div className="sst-card__head">
                    <div className="sst-card__title-wrap">
                      <strong>{item.displayName || item.name}</strong>
                      <span className={`sst-badge sst-badge--${st.level}`}>
                        {statusLabel}
                      </span>
                    </div>
                    <div className="sst-card__head-actions">
                      <button
                        type="button"
                        className={`sst-icon-btn ${isEditing ? 'sst-icon-btn--active' : ''}`}
                        onClick={() => setEditingId(isEditing ? null : item.id)}
                        aria-expanded={isEditing}
                        aria-label={`Atur pengingat stok ${item.name}`}
                      >
                        <SlidersHorizontal size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="sst-icon-btn sst-icon-btn--danger"
                        onClick={() => onRemoveStock(item.id)}
                        aria-label={`Hapus pelacakan stok ${item.name}`}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Live Stock Counter & Quick Restock */}
                  <div className="sst-counter-row">
                    <div className="sst-counter-main">
                      <strong className="sst-counter-val tabular-nums">
                        {formatStockNumber(st.remaining)}
                      </strong>
                      <span className="sst-counter-unit">{st.unit} tersisa</span>
                    </div>

                    <div className="sst-stepper">
                      <button
                        type="button"
                        className="sst-step-btn"
                        onClick={() => onAdjustStock(item.id, -st.perDose)}
                        disabled={st.remaining <= 0}
                        aria-label={`Kurangi stok ${item.name}`}
                      >
                        <Minus size={16} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="sst-step-btn"
                        onClick={() => onAdjustStock(item.id, st.perDose)}
                        aria-label={`Tambah stok ${item.name}`}
                      >
                        <Plus size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div
                    className="sst-bar"
                    role="progressbar"
                    aria-valuenow={barPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Sisa stok ${item.name}`}
                  >
                    <div
                      className={`sst-bar__fill sst-bar__fill--${st.level}`}
                      style={{ width: `${Math.max(st.remaining > 0 ? 5 : 0, barPct)}%` }}
                    />
                  </div>

                  <div className="sst-meta tabular-nums">
                    <span className="sst-meta__remind">
                      <BellRing size={13} aria-hidden="true" />
                      Ingatkan saat sisa &le; {formatStockNumber(st.remindAt)} {st.unit}
                    </span>
                    <span className="sst-meta__days">
                      {st.remaining <= 0
                        ? 'Perlu segera dibeli'
                        : `~${st.daysLeft} hr lagi${st.runOutDate ? ` (habis ${formatDateID(st.runOutDate)})` : ''}`}
                    </span>
                  </div>

                  {/* Quick Restock Chips */}
                  <div className="sst-restock-row" role="group" aria-label={`Restok cepat ${item.name}`}>
                    <span className="sst-restock-label">Restok cepat:</span>
                    {[10, 30, 60].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className="sst-restock-chip tabular-nums"
                        onClick={() => onAdjustStock(item.id, amt)}
                      >
                        +{amt}
                      </button>
                    ))}
                  </div>

                  {/* Expanded Threshold & Settings Panel */}
                  {isEditing && (
                    <div className="sst-editor">
                      {onSetBrand && (
                        <div className="sst-field">
                          <label htmlFor={`sst-brand-${item.id}`}>Varian Merek yang Dikonsumsi (opsional)</label>
                          <input
                            id={`sst-brand-${item.id}`}
                            type="text"
                            placeholder="Contoh: Folamil Genio / Cal-95 / Prove D3"
                            value={item.brand || ''}
                            onChange={(e) => onSetBrand(item.id, e.target.value)}
                          />
                        </div>
                      )}
                      <div className="sst-editor__presets">
                        <span className="sst-editor__label">
                          Pilih cepat batas pengingat (sisa berapa {st.unit}):
                        </span>
                        <div className="sst-preset-row">
                          {STOCK_REMIND_PRESETS.map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              aria-pressed={st.remindAt === preset}
                              className={`sst-preset-chip tabular-nums ${
                                st.remindAt === preset ? 'sst-preset-chip--active' : ''
                              }`}
                              onClick={() => onSetStock(item.id, { remindAt: preset })}
                            >
                              &le; {preset}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="sst-editor__grid">
                        <div className="sst-field">
                          <label htmlFor={`sst-count-${item.id}`}>Jumlah Stok Sekarang</label>
                          <input
                            id={`sst-count-${item.id}`}
                            type="number"
                            min="0"
                            step="0.5"
                            value={st.remaining}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (Number.isFinite(v) && v >= 0) {
                                onSetStock(item.id, { count: v });
                              }
                            }}
                          />
                        </div>

                        <div className="sst-field">
                          <label htmlFor={`sst-remind-${item.id}`}>Ingatkan jika sisa &le;</label>
                          <input
                            id={`sst-remind-${item.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={st.remindAt}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (Number.isFinite(v) && v >= 0) {
                                onSetStock(item.id, { remindAt: v });
                              }
                            }}
                          />
                        </div>

                        <div className="sst-field">
                          <label htmlFor={`sst-perdose-${item.id}`}>Kurangi tiap minum</label>
                          <select
                            id={`sst-perdose-${item.id}`}
                            value={st.perDose}
                            onChange={(e) =>
                              onSetStock(item.id, { perDose: parseFloat(e.target.value) || 1 })
                            }
                          >
                            <option value={0.5}>0.5 {st.unit}</option>
                            <option value={1}>1 {st.unit}</option>
                            <option value={2}>2 {st.unit}</option>
                            <option value={3}>3 {st.unit}</option>
                          </select>
                        </div>

                        <div className="sst-field">
                          <label htmlFor={`sst-unit-${item.id}`}>Satuan</label>
                          <select
                            id={`sst-unit-${item.id}`}
                            value={st.unit}
                            onChange={(e) => onSetStock(item.id, { unit: e.target.value })}
                          >
                            {STOCK_UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <p className="sst-editor__hint">
                        Setiap kali Mama mencentang sudah minum di tab Jadwal atau Beranda, stok akan berkurang otomatis sesuai takaran di atas.
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Untracked Active Supplements Ready to Track */}
      {untrackedActive.length > 0 && (
        <section className="sst-group" aria-label="Suplemen aktif yang belum dilacak stoknya">
          <h3 className="sst-group__title">
            Mulai Lacak Stok Suplemen Aktif ({untrackedActive.length})
          </h3>
          <div className="sst-list">
            {untrackedActive.map((item) => {
              const isOpen = setupId === item.id;
              return (
                <div key={item.id} className="sst-untracked card">
                  <div className="sst-untracked__row">
                    <div className="sst-untracked__info">
                      <strong>{item.displayName || item.name}</strong>
                      <span>{item.dose || 'Jadwal aktif'}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm sst-start-btn"
                      onClick={() => (isOpen ? setSetupId(null) : openSetup(item))}
                      aria-expanded={isOpen}
                    >
                      <Plus size={14} aria-hidden="true" />
                      <span>{isOpen ? 'Tutup' : 'Atur Stok'}</span>
                    </button>
                  </div>

                  {isOpen && (
                    <form
                      className="sst-setup-form"
                      onSubmit={(e) => handleSaveSetup(e, item.id)}
                    >
                      {onSetBrand && (
                        <div className="sst-field">
                          <label htmlFor={`setup-brand-${item.id}`}>Varian merek yang dikonsumsi (opsional)</label>
                          <input
                            id={`setup-brand-${item.id}`}
                            type="text"
                            placeholder="Contoh: Folamil Genio / Cal-95 / Prove D3"
                            value={setupForm.brand}
                            onChange={(e) =>
                              setSetupForm((p) => ({ ...p, brand: e.target.value }))
                            }
                          />
                        </div>
                      )}
                      <div className="sst-editor__grid">
                        <div className="sst-field">
                          <label htmlFor={`setup-count-${item.id}`}>Jumlah stok sekarang</label>
                          <input
                            id={`setup-count-${item.id}`}
                            type="number"
                            min="0"
                            step="0.5"
                            value={setupForm.count}
                            onChange={(e) =>
                              setSetupForm((p) => ({ ...p, count: e.target.value }))
                            }
                          />
                        </div>
                        <div className="sst-field">
                          <label htmlFor={`setup-remind-${item.id}`}>Ingatkan jika sisa &le;</label>
                          <input
                            id={`setup-remind-${item.id}`}
                            type="number"
                            min="0"
                            step="1"
                            value={setupForm.remindAt}
                            onChange={(e) =>
                              setSetupForm((p) => ({ ...p, remindAt: e.target.value }))
                            }
                          />
                        </div>
                        <div className="sst-field">
                          <label htmlFor={`setup-perdose-${item.id}`}>Pemakaian / minum</label>
                          <select
                            id={`setup-perdose-${item.id}`}
                            value={setupForm.perDose}
                            onChange={(e) =>
                              setSetupForm((p) => ({ ...p, perDose: e.target.value }))
                            }
                          >
                            <option value="0.5">0.5</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                            <option value="3">3</option>
                          </select>
                        </div>
                        <div className="sst-field">
                          <label htmlFor={`setup-unit-${item.id}`}>Satuan</label>
                          <select
                            id={`setup-unit-${item.id}`}
                            value={setupForm.unit}
                            onChange={(e) =>
                              setSetupForm((p) => ({ ...p, unit: e.target.value }))
                            }
                          >
                            {STOCK_UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="sst-preset-row">
                        <span className="sst-restock-label">Batas pengingat cepat:</span>
                        {STOCK_REMIND_PRESETS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            className={`sst-preset-chip tabular-nums ${
                              Number(setupForm.remindAt) === p ? 'sst-preset-chip--active' : ''
                            }`}
                            onClick={() => setSetupForm((prev) => ({ ...prev, remindAt: String(p) }))}
                          >
                            &le; {p}
                          </button>
                        ))}
                      </div>

                      {setupError && (
                        <p className="sst-error" role="alert">
                          {setupError}
                        </p>
                      )}

                      <button type="submit" className="btn btn-primary btn-sm">
                        <Check size={15} aria-hidden="true" />
                        <span>Simpan Stok {item.name}</span>
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Optional Inactive Supplements */}
      {untrackedOther.length > 0 && (
        <section className="sst-group" aria-label="Suplemen lain yang bisa dilacak stoknya">
          <h3 className="sst-group__title">Suplemen Lainnya</h3>
          <div className="sst-other-chips">
            {untrackedOther.map((item) => (
              <button
                key={item.id}
                type="button"
                className="sst-other-chip"
                onClick={() => {
                  onSetStock(item.id, {
                    count: 30,
                    unit: /kapsul/i.test(item.dose || '') ? 'kapsul' : 'tablet',
                    perDose: 1,
                    remindAt: 5,
                  });
                  setEditingId(item.id);
                }}
              >
                <Plus size={13} aria-hidden="true" />
                <span>{item.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default SupplementStockTracker;
