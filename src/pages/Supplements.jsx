import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Pill,
  Check,
  Bell,
  BellOff,
  BellRing,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldAlert,
  BookOpen,
  Clock,
  CalendarPlus,
  Camera,
  Package,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useSupplements } from '../hooks/useSupplements';
import { exportSupplementsToCalendar } from '../utils/calendarExport';
import { getTTDStats } from '../utils/storage';
import { openWhatsAppMessage, buildSupplementRestockMessage } from '../utils/whatsappShare';
import SupplementGapAnalyzer from '../components/SupplementGapAnalyzer';
import SupplementStockTracker from '../components/SupplementStockTracker';
import {
  SUPPLEMENTS,
  SUPPLEMENT_SAFETY_NOTES,
  SUPPLEMENT_SOURCES,
  TIME_SLOTS,
  STOCK_UNITS,
  getSlotForTime,
  getTimingConflicts,
  getDuplicateWarnings,
  getTrimesterSupplementFocus,
} from '../data/supplementData';
import {
  getNotificationPermission,
  requestNotificationPermission,
} from '../utils/supplementNotifications';
import { hapticTap, hapticSuccess } from '../utils/haptics';
import './Supplements.css';

const KIND_LABEL = {
  inti: 'Inti',
  alternatif: 'Alternatif',
  'sesuai kebutuhan': 'Sesuai kebutuhan',
};

function Supplements() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, pregnancyData, activePregnancyId } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;
  const {
    todayStr,
    reminders,
    activeReminders,
    lowStockReminders,
    takenIds,
    doneCount,
    totalCount,
    toggleTaken,
    setEnabled,
    setTime,
    setBrand,
    setStock,
    adjustStock,
    removeStock,
    addCustom,
    removeCustom,
  } = useSupplements(trimester);

  const tabParam = searchParams.get('tab');
  const resolvedInitialTab = ['jadwal', 'stok', 'komposisi', 'panduan'].includes(tabParam)
    ? tabParam
    : 'jadwal';
  const [tabState, setTabState] = useState({ key: tabParam || '', tab: resolvedInitialTab });
  const tab = tabState.key === (tabParam || '') ? tabState.tab : resolvedInitialTab;
  const setTab = (nextTab) => setTabState({ key: tabParam || '', tab: nextTab });

  const [openGuideId, setOpenGuideId] = useState(null);
  const [permission, setPermission] = useState(() => getNotificationPermission());
  const [ttdStats, setTtdStats] = useState({ count: 0, target: 90, pct: 0 });
  const [draftTimes, setDraftTimes] = useState({});
  const [editingBrandId, setEditingBrandId] = useState(null);
  const [brandDraft, setBrandDraft] = useState('');
  const [form, setForm] = useState({
    name: '',
    dose: '',
    time: '09:00',
    initialStock: '',
    unit: 'tablet',
    remindAt: '5',
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let cancelled = false;
    getTTDStats().then((stats) => {
      if (!cancelled && stats) setTtdStats(stats);
    });
    return () => {
      cancelled = true;
    };
  }, [takenIds]);

  const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  const trimesterFocus = getTrimesterSupplementFocus(trimester);
  const inactive = reminders.filter((r) => !r.enabled);
  const inactiveRelevant = inactive.filter((r) => r.relevantNow);
  const inactiveOther = inactive.filter((r) => !r.relevantNow);
  const sortedGuideDefs = useMemo(
    () =>
      [...SUPPLEMENTS].sort((a, b) => {
        const aRel = a.trimesters.includes(trimester) ? 0 : 1;
        const bRel = b.trimesters.includes(trimester) ? 0 : 1;
        return aRel - bRel;
      }),
    [trimester],
  );
  const conflicts = useMemo(() => getTimingConflicts(reminders), [reminders]);
  const duplicateWarnings = useMemo(() => getDuplicateWarnings(reminders), [reminders]);

  const grouped = TIME_SLOTS.map((slot) => ({
    slot,
    items: activeReminders.filter((r) => getSlotForTime(r.time).id === slot.id),
  })).filter((group) => group.items.length > 0);

  const handleEnableNotifications = async () => {
    const result = await requestNotificationPermission();
    setPermission(result);
  };

  const handleAddCustom = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setFormError('Yuk tuliskan nama obat atau suplemennya dulu ya Ma.');
      return;
    }
    setFormError('');
    await addCustom({
      name,
      dose: form.dose.trim(),
      time: form.time || '09:00',
      initialStock: form.initialStock,
      unit: form.unit || 'tablet',
      remindAt: form.remindAt,
      source: 'manual',
    });
    setForm({ name: '', dose: '', time: '09:00', initialStock: '', unit: 'tablet', remindAt: '5' });
  };

  const commitTime = (id, fallbackTime) => {
    const nextVal = draftTimes[id];
    setDraftTimes((prev) => {
      if (!(id in prev)) return prev;
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    if (nextVal && nextVal !== fallbackTime) {
      setTime(id, nextVal);
    }
  };

  const renderActiveRow = (item) => {
    const taken = takenIds.includes(item.id);
    return (
      <li key={item.id} className={`sp-row ${taken ? 'sp-row--done' : ''}`}>
        <button
          type="button"
          className="sp-check"
          onClick={() => {
            const willCompleteAll = !taken && totalCount > 0 && doneCount + 1 >= totalCount;
            if (willCompleteAll) hapticSuccess();
            else hapticTap();
            toggleTaken(item.id);
          }}
          aria-pressed={taken}
          aria-label={`${taken ? 'Batalkan' : 'Tandai sudah diminum'}: ${item.name}`}
        >
          <span className={`sp-check__box ${taken ? 'sp-check__box--done' : ''}`} aria-hidden="true">
            {taken && <Check size={14} strokeWidth={2.75} />}
          </span>
        </button>

        <div className="sp-row__info">
          <div className="sp-row__title-line">
            <strong className="sp-row__name">{item.name}</strong>
            {item.brand && (
              <span className="sp-brand-tag">{item.brand}</span>
            )}
          </div>
          <span className="sp-row__dose">{item.dose || 'Dosis sesuai anjuran'}</span>
          <div className="sp-row__meta-pills">
            {item.stock?.isTracked && (
              <button
                type="button"
                className={`sp-stock-pill sp-stock-pill--${item.stock.level} tabular-nums`}
                onClick={() => setTab('stok')}
              >
                <Package size={12} aria-hidden="true" />
                <span>
                  {item.stock.remaining <= 0
                    ? 'Stok habis'
                    : `Sisa ${item.stock.remaining} ${item.stock.unit} (~${item.stock.daysLeft} hr)`}
                </span>
              </button>
            )}
            <button
              type="button"
              className="sp-brand-edit-pill"
              onClick={() => {
                if (editingBrandId === item.id) {
                  setEditingBrandId(null);
                } else {
                  setEditingBrandId(item.id);
                  setBrandDraft(item.brand || '');
                }
              }}
            >
              {item.brand ? 'Ubah merek' : '+ Varian merek'}
            </button>
          </div>
          {editingBrandId === item.id && (
            <form
              className="sp-brand-inline-form"
              onSubmit={(e) => {
                e.preventDefault();
                setBrand(item.id, brandDraft);
                setEditingBrandId(null);
              }}
            >
              <label htmlFor={`sp-brand-input-${item.id}`} className="sr-only">
                Varian merek {item.name}
              </label>
              <input
                id={`sp-brand-input-${item.id}`}
                type="text"
                className="sp-brand-input"
                value={brandDraft}
                onChange={(e) => setBrandDraft(e.target.value)}
                placeholder="Contoh: Folamil Genio / Cal-95 / Prove D3"
              />
              <button type="submit" className="btn btn-primary btn-sm sp-brand-save-btn">
                Simpan
              </button>
            </form>
          )}
          {item.trimesterNote && (
            <span className="sp-row__hint">{item.trimesterNote}</span>
          )}
        </div>

        <div className="sp-row__controls">
          <label className="sp-time" htmlFor={`sp-time-${item.id}`}>
            <Clock size={13} aria-hidden="true" />
            <span className="sr-only">Jam pengingat {item.name}</span>
            <input
              id={`sp-time-${item.id}`}
              type="time"
              value={draftTimes[item.id] ?? item.time}
              onChange={(e) =>
                setDraftTimes((prev) => ({ ...prev, [item.id]: e.target.value }))
              }
              onBlur={() => commitTime(item.id, item.time)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
            />
          </label>
          {item.isCustom ? (
            <button
              type="button"
              className="sp-icon-btn"
              onClick={() => removeCustom(item.id)}
              aria-label={`Hapus pengingat ${item.name}`}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              className="sp-icon-btn"
              onClick={() => setEnabled(item.id, false)}
              aria-label={`Matikan pengingat ${item.name}`}
            >
              <BellOff size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="page-content sp-page">
      <header className="sp-header animate-fade-in-up">
        <button type="button" className="sp-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="sp-header__text">
          <span className="sp-header__badge">
            <Pill size={13} aria-hidden="true" />
            Pengingat Harian
          </span>
          <h1>Suplemen &amp; Vitamin</h1>
          <p className="sp-header__sub tabular-nums">
            Trimester {trimester} · {todayStr}
          </p>
        </div>
      </header>

      <section className="sp-progress card animate-fade-in-up" aria-label="Progres suplemen hari ini">
        <div className="sp-progress__top">
          <div>
            <span className="sp-progress__label">Diminum hari ini</span>
            <strong className="sp-progress__value tabular-nums">
              {doneCount}/{totalCount}
            </strong>
          </div>
          <span className="sp-progress__pct tabular-nums">{pct}%</span>
        </div>
        <div
          className="sp-bar"
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Progres suplemen hari ini ${pct} persen`}
        >
          <div className="sp-bar__fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="sp-progress__ttd tabular-nums">
          Target Buku KIA: {ttdStats.count}/{ttdStats.target} tablet tambah darah ({ttdStats.pct}%)
        </p>
      </section>

      <section className="sp-stage-banner card animate-fade-in-up" aria-label="Fokus suplemen trimester ini">
        <strong>{trimesterFocus.title}</strong>
        <p>{trimesterFocus.summary}</p>
        <span className="sp-stage-banner__tip">Tips: {trimesterFocus.tip}</span>
      </section>

      <section className="sp-notify card animate-fade-in-up" aria-label="Notifikasi pengingat">
        <div className="sp-notify__icon" aria-hidden="true">
          {permission === 'granted' ? <BellRing size={18} /> : <Bell size={18} />}
        </div>
        <div className="sp-notify__body">
          {permission === 'granted' && (
            <>
              <strong>Notifikasi sudah aktif</strong>
              <span>
                Kami akan mengingatkan lembut di jam pilihan Mama selama aplikasi terbuka atau berjalan di latar belakang. Saat aplikasi tertutup penuh, alarm sistem belum bisa berbunyi.
              </span>
            </>
          )}
          {permission === 'default' && (
            <>
              <strong>Aktifkan pengingat lembut</strong>
              <span>Izinkan notifikasi agar pengingat muncul ramah di layar ponsel saat waktunya minum suplemen.</span>
              <button type="button" className="btn btn-primary btn-sm sp-notify__btn" onClick={handleEnableNotifications}>
                Izinkan Notifikasi
              </button>
            </>
          )}
          {permission === 'denied' && (
            <>
              <strong>Notifikasi sedang nonaktif di browser</strong>
              <span>
                Mama bisa mengizinkannya kapan saja lewat pengaturan situs browser. Sementara ini, pengingat lembut tetap muncul di dalam aplikasi.
              </span>
            </>
          )}
          {permission === 'unsupported' && (
            <>
              <strong>Pengingat di dalam aplikasi aktif</strong>
              <span>Browser ini belum mendukung notifikasi sistem, namun pengingat lembut tetap menyapa Mama di dalam aplikasi.</span>
            </>
          )}
          {activeReminders.length > 0 && (
            <button
              type="button"
              className="btn btn-secondary btn-sm sp-notify__btn"
              onClick={() => exportSupplementsToCalendar(activeReminders)}
            >
              <CalendarPlus size={15} aria-hidden="true" />
              <span>Simpan Jadwal ke Kalender HP (.ics)</span>
            </button>
          )}
        </div>
      </section>

      {lowStockReminders.length > 0 && (
        <section className="sp-low-stock card animate-fade-in-up" role="alert" aria-label="Pengingat stok suplemen menipis">
          <div className="sp-low-stock__head">
            <AlertTriangle size={18} aria-hidden="true" />
            <div className="sp-low-stock__body">
              <strong>
                {lowStockReminders.length} suplemen hampir habis / habis
              </strong>
              <span className="tabular-nums">
                {lowStockReminders
                  .map((r) =>
                    r.stock.remaining <= 0
                      ? `${r.name} (Habis)`
                      : `${r.name} (sisa ${r.stock.remaining} ${r.stock.unit})`,
                  )
                  .join(' · ')}
              </span>
            </div>
          </div>
          <div className="sp-low-stock__actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setTab('stok')}
            >
              <Package size={14} aria-hidden="true" />
              <span>Atur / Restok</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                openWhatsAppMessage(
                  profile?.papaWhatsapp || '',
                  buildSupplementRestockMessage({ profile, items: lowStockReminders }),
                )
              }
            >
              <MessageCircle size={14} aria-hidden="true" />
              <span>Titip Beli via WA</span>
            </button>
          </div>
        </section>
      )}

      <div className="sp-tabs" role="tablist" aria-label="Menu suplemen">
        <button
          type="button"
          role="tab"
          id="sp-tab-jadwal"
          aria-selected={tab === 'jadwal'}
          aria-controls="sp-panel-jadwal"
          className={`sp-tab ${tab === 'jadwal' ? 'sp-tab--active' : ''}`}
          onClick={() => setTab('jadwal')}
        >
          <Clock size={15} aria-hidden="true" />
          <span>Jadwal</span>
        </button>
        <button
          type="button"
          role="tab"
          id="sp-tab-stok"
          aria-selected={tab === 'stok'}
          aria-controls="sp-panel-stok"
          className={`sp-tab ${tab === 'stok' ? 'sp-tab--active' : ''}`}
          onClick={() => setTab('stok')}
        >
          <Package size={15} aria-hidden="true" />
          <span>
            Stok
            {lowStockReminders.length > 0 ? ` (${lowStockReminders.length})` : ''}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          id="sp-tab-komposisi"
          aria-selected={tab === 'komposisi'}
          aria-controls="sp-panel-komposisi"
          className={`sp-tab ${tab === 'komposisi' ? 'sp-tab--active' : ''}`}
          onClick={() => setTab('komposisi')}
        >
          <Camera size={15} aria-hidden="true" />
          <span>Komposisi</span>
        </button>
        <button
          type="button"
          role="tab"
          id="sp-tab-panduan"
          aria-selected={tab === 'panduan'}
          aria-controls="sp-panel-panduan"
          className={`sp-tab ${tab === 'panduan' ? 'sp-tab--active' : ''}`}
          onClick={() => setTab('panduan')}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>Panduan</span>
        </button>
      </div>

      {tab === 'jadwal' && (
        <div id="sp-panel-jadwal" role="tabpanel" aria-labelledby="sp-tab-jadwal" className="sp-section">
          {(conflicts.length > 0 || duplicateWarnings.length > 0) && (
            <div className="sp-warning" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <div>
                {conflicts.map((c) => (
                  <p key={c.ids.join('-')}>{c.message}</p>
                ))}
                {duplicateWarnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            </div>
          )}

          {grouped.length === 0 ? (
            <div className="card sp-empty">
              <p>Belum ada pengingat yang menyala nih Ma. Yuk pilih suplemen yang Mama konsumsi dari daftar di bawah.</p>
            </div>
          ) : (
            grouped.map(({ slot, items }) => (
              <div key={slot.id} className="sp-group">
                <h2 className="sp-group__title">{slot.label}</h2>
                <ul className="sp-list">{items.map(renderActiveRow)}</ul>
              </div>
            ))
          )}

          {inactiveRelevant.length > 0 && (
            <div className="sp-group">
              <h2 className="sp-group__title">Opsional di Trimester {trimester}</h2>
              <ul className="sp-list">
                {inactiveRelevant.map((item) => (
                  <li key={item.id} className="sp-row sp-row--off">
                    <div className="sp-row__info sp-row__info--pad">
                      <strong className="sp-row__name">{item.name}</strong>
                      <span className="sp-row__dose">{item.trimesterNote || item.dose}</span>
                    </div>
                    <button
                      type="button"
                      className="sp-enable-btn"
                      onClick={() => setEnabled(item.id, true)}
                      aria-label={`Aktifkan pengingat ${item.name}`}
                    >
                      <Bell size={15} aria-hidden="true" />
                      <span>Aktifkan</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {inactiveOther.length > 0 && (
            <div className="sp-group">
              <h2 className="sp-group__title">Prioritas Trimester Lain (Tetap Bisa Diaktifkan)</h2>
              <ul className="sp-list">
                {inactiveOther.map((item) => (
                  <li key={item.id} className="sp-row sp-row--off">
                    <div className="sp-row__info sp-row__info--pad">
                      <strong className="sp-row__name">{item.name}</strong>
                      <span className="sp-row__dose">{item.trimesterNote || item.def?.focus || item.dose}</span>
                    </div>
                    <button
                      type="button"
                      className="sp-enable-btn"
                      onClick={() => setEnabled(item.id, true)}
                      aria-label={`Aktifkan pengingat ${item.name}`}
                    >
                      <Bell size={15} aria-hidden="true" />
                      <span>Aktifkan</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form className="sp-custom card" onSubmit={handleAddCustom}>
            <h2 className="sp-group__title">Tambah merek suplemen atau obat resep</h2>
            <p className="sp-custom__hint">
              Catat varian merek vitamin (seperti Folamil Genio, Blackmores, Cal-95, Prove D3) atau obat resep dokter lengkap dengan jumlah stok dan batas pengingat belinya.
            </p>
            <div className="sp-field">
              <label htmlFor="sp-custom-name">Nama merek suplemen / obat</label>
              <input
                id="sp-custom-name"
                type="text"
                value={form.name}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, name: e.target.value }));
                  if (formError) setFormError('');
                }}
                placeholder="Contoh: Folamil Genio / Cal-95 / Aspirin 80 mg"
                autoComplete="off"
              />
            </div>
            <div className="sp-field-row">
              <div className="sp-field">
                <label htmlFor="sp-custom-dose">Dosis atau catatan</label>
                <input
                  id="sp-custom-dose"
                  type="text"
                  value={form.dose}
                  onChange={(e) => setForm((prev) => ({ ...prev, dose: e.target.value }))}
                  placeholder="1 kapsul setelah makan"
                  autoComplete="off"
                />
              </div>
              <div className="sp-field sp-field--time">
                <label htmlFor="sp-custom-time">Jam</label>
                <input
                  id="sp-custom-time"
                  type="time"
                  value={form.time}
                  onChange={(e) => setForm((prev) => ({ ...prev, time: e.target.value }))}
                />
              </div>
            </div>
            <div className="sp-field-row">
              <div className="sp-field">
                <label htmlFor="sp-custom-stock">Stok awal (opsional)</label>
                <input
                  id="sp-custom-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={form.initialStock}
                  onChange={(e) => setForm((prev) => ({ ...prev, initialStock: e.target.value }))}
                  placeholder="Contoh: 30"
                />
              </div>
              <div className="sp-field">
                <label htmlFor="sp-custom-unit">Satuan</label>
                <select
                  id="sp-custom-unit"
                  value={form.unit}
                  onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                >
                  {STOCK_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sp-field">
                <label htmlFor="sp-custom-remind">Ingat saat sisa &le;</label>
                <input
                  id="sp-custom-remind"
                  type="number"
                  min="0"
                  step="1"
                  value={form.remindAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, remindAt: e.target.value }))}
                  placeholder="5"
                />
              </div>
            </div>
            {formError && (
              <p className="sp-error" role="alert">
                {formError}
              </p>
            )}
            <button type="submit" className="btn btn-primary sp-custom__submit">
              <Plus size={16} aria-hidden="true" />
              <span>Tambah ke Jadwal &amp; Stok</span>
            </button>
          </form>
        </div>
      )}

      {tab === 'stok' && (
        <div id="sp-panel-stok" role="tabpanel" aria-labelledby="sp-tab-stok" className="sp-section">
          <SupplementStockTracker
            reminders={reminders}
            lowStockReminders={lowStockReminders}
            profile={profile}
            onSetStock={setStock}
            onAdjustStock={adjustStock}
            onRemoveStock={removeStock}
            onSetBrand={setBrand}
            onAddBrand={addCustom}
          />
        </div>
      )}

      {tab === 'komposisi' && (
        <div id="sp-panel-komposisi" role="tabpanel" aria-labelledby="sp-tab-komposisi" className="sp-section">
          <SupplementGapAnalyzer
            trimester={trimester}
            pregnancyId={activePregnancyId}
            reminders={reminders}
            onAddBrandReminder={addCustom}
            onGoToStock={() => setTab('stok')}
          />
        </div>
      )}

      {tab === 'panduan' && (
        <div id="sp-panel-panduan" role="tabpanel" aria-labelledby="sp-tab-panduan" className="sp-section">
          <p className="sp-intro">
            Rangkuman ramah dari panduan WHO, ACOG, dan Kemenkes untuk menemani Mama memahami tiap nutrisi. Dosis terbaik tetap menyesuaikan hasil pemeriksaan dokter atau bidan ya Ma.
          </p>

          {sortedGuideDefs.map((def) => {
            const reminder = reminders.find((r) => r.id === def.id);
            const isOpen = openGuideId === def.id;
            const relevant = def.trimesters.includes(trimester);
            return (
              <article key={def.id} className="sp-guide card">
                <button
                  type="button"
                  className="sp-guide__toggle"
                  onClick={() => setOpenGuideId(isOpen ? null : def.id)}
                  aria-expanded={isOpen}
                  aria-controls={`sp-guide-${def.id}`}
                >
                  <span className="sp-guide__head">
                    <span className="sp-guide__title-row">
                      <strong>{def.name}</strong>
                      <span className={`sp-badge sp-badge--${def.kind.replace(/\s+/g, '-')}`}>
                        {KIND_LABEL[def.kind]}
                      </span>
                      {relevant && <span className="sp-badge sp-badge--now">Prioritas TM {trimester}</span>}
                    </span>
                    <span className="sp-guide__dose">{def.dose}</span>
                    <span className="sp-guide__focus">{def.trimesterNotes?.[trimester] || def.focus}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp size={18} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={18} aria-hidden="true" />
                  )}
                </button>

                {isOpen && (
                  <div id={`sp-guide-${def.id}`} className="sp-guide__body">
                    <h3>Kenapa penting</h3>
                    <p>{def.why}</p>
                    <h3>Cara minum</h3>
                    <p>{def.howToTake}</p>
                    <h3>Perhatikan</h3>
                    <ul>
                      {def.cautions.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                    <h3>Sumber dari makanan</h3>
                    <p>{def.foods}</p>
                    <button
                      type="button"
                      className={`sp-guide__action ${reminder?.enabled ? 'sp-guide__action--on' : ''}`}
                      onClick={() => setEnabled(def.id, !reminder?.enabled)}
                    >
                      {reminder?.enabled ? (
                        <>
                          <BellOff size={15} aria-hidden="true" />
                          <span>Matikan pengingat</span>
                        </>
                      ) : (
                        <>
                          <Bell size={15} aria-hidden="true" />
                          <span>Pasang pengingat</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </article>
            );
          })}

          <section className="sp-safety card" aria-label="Catatan keamanan">
            <div className="sp-safety__head">
              <ShieldAlert size={18} aria-hidden="true" />
              <h2>Catatan keamanan</h2>
            </div>
            <ul>
              {SUPPLEMENT_SAFETY_NOTES.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <h3 className="sp-safety__sources-title">Sumber rujukan</h3>
            <ul className="sp-safety__sources">
              {SUPPLEMENT_SOURCES.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}

export default Supplements;
