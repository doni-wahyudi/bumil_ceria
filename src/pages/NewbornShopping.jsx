import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShoppingBag,
  Check,
  Plus,
  Trash2,
  Wallet,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  SHOPPING_CATEGORIES,
  DEFAULT_NEWBORN_ITEMS,
  formatIDR,
} from '../data/newbornShoppingData';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import './NewbornShopping.css';

function getStorageKey(pregnancyId) {
  return `bumilceria_newborn_shop_${pregnancyId || 'default'}`;
}

function loadShoppingState(pregnancyId) {
  try {
    const raw = localStorage.getItem(getStorageKey(pregnancyId));
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        boughtIds: Array.isArray(parsed.boughtIds) ? parsed.boughtIds : [],
        priceOverrides: parsed.priceOverrides || {},
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        savedAmount: Number(parsed.savedAmount) || 0,
      };
    }
  } catch {
    // Fallback cleanly
  }
  return { boughtIds: [], priceOverrides: {}, customItems: [], savedAmount: 0 };
}

function NewbornShopping() {
  const navigate = useNavigate();
  const { profile, activePregnancyId } = useApp();
  const idSeqRef = useRef(1);

  const [state, setState] = useState(() => loadShoppingState(activePregnancyId));
  const [category, setCategory] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all'); // 'all' | 'wajib' | 'opsional' | 'unbought'
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', qty: '1', estPrice: '', priority: 'wajib', category: 'pakaian' });

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(activePregnancyId), JSON.stringify(state));
    } catch {
      // Ignore storage restrictions
    }
  }, [activePregnancyId, state]);

  const allItems = useMemo(() => {
    return [...DEFAULT_NEWBORN_ITEMS, ...state.customItems].map((item) => ({
      ...item,
      price:
        state.priceOverrides[item.id] !== undefined
          ? Number(state.priceOverrides[item.id]) || 0
          : item.estPrice,
      bought: state.boughtIds.includes(item.id),
    }));
  }, [state]);

  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (priorityFilter === 'wajib' && item.priority !== 'wajib') return false;
      if (priorityFilter === 'opsional' && item.priority !== 'opsional') return false;
      if (priorityFilter === 'unbought' && item.bought) return false;
      return true;
    });
  }, [allItems, category, priorityFilter]);

  const totals = useMemo(() => {
    const wajibItems = allItems.filter((i) => i.priority === 'wajib');
    const wajibTotal = wajibItems.reduce((s, i) => s + i.price, 0);
    const boughtTotal = allItems.filter((i) => i.bought).reduce((s, i) => s + i.price, 0);
    const allTotal = allItems.reduce((s, i) => s + i.price, 0);
    const wajibDone = wajibItems.filter((i) => i.bought).length;
    return {
      wajibTotal,
      boughtTotal,
      allTotal,
      wajibDone,
      wajibCount: wajibItems.length,
      boughtCount: allItems.filter((i) => i.bought).length,
    };
  }, [allItems]);

  const budgetPct =
    totals.wajibTotal > 0 ? Math.min(100, Math.round((state.savedAmount / totals.wajibTotal) * 100)) : 0;

  const toggleBought = (id) => {
    setState((prev) => ({
      ...prev,
      boughtIds: prev.boughtIds.includes(id)
        ? prev.boughtIds.filter((x) => x !== id)
        : [...prev.boughtIds, id],
    }));
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return;
    const seq = idSeqRef.current++;
    const newItem = {
      id: `nb-custom-${state.customItems.length + 1}-${seq}`,
      name,
      qty: form.qty.trim() || '1',
      estPrice: Math.max(0, parseInt(form.estPrice, 10) || 0),
      priority: form.priority,
      category: form.category,
      isCustom: true,
      tip: '',
    };
    setState((prev) => ({ ...prev, customItems: [newItem, ...prev.customItems] }));
    setForm({ name: '', qty: '1', estPrice: '', priority: 'wajib', category: 'pakaian' });
    setShowAdd(false);
  };

  const handleRemoveCustom = (id) => {
    setState((prev) => ({
      ...prev,
      customItems: prev.customItems.filter((i) => i.id !== id),
      boughtIds: prev.boughtIds.filter((x) => x !== id),
    }));
  };

  const handleShareWA = () => {
    const pendingWajib = allItems.filter((i) => i.priority === 'wajib' && !i.bought);
    const lines = [
      `Daftar Belanja Kebutuhan Newborn (${profile?.mamaName || 'Mama'} & ${profile?.papaName || 'Papa'})`,
      `- Progres Wajib Beli: ${totals.wajibDone}/${totals.wajibCount} barang`,
      `- Estimasi Total Wajib: ${formatIDR(totals.wajibTotal)}`,
      `- Tabungan Terkumpul: ${formatIDR(state.savedAmount)}`,
      pendingWajib.length > 0
        ? `\nBarang Wajib yang Belum Dibeli:\n${pendingWajib
            .map((i, idx) => `${idx + 1}. ${i.name} (${i.qty}) ~ ${formatIDR(i.price)}`)
            .join('\n')}`
        : '\nAlhamdulillah, semua barang wajib bayi sudah lengkap!',
    ];
    openWhatsAppMessage(profile?.papaWhatsapp || '', lines.join('\n'));
  };

  return (
    <div className="page-content ns-page" id="newborn-shopping-page">
      <header className="ns-header animate-fade-in-up">
        <button type="button" className="ns-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="ns-header__text">
          <span className="ns-header__badge">
            <ShoppingBag size={13} aria-hidden="true" />
            Anti-Kalap · Wajib vs Opsional
          </span>
          <h1>Belanja Newborn &amp; Budget</h1>
          <p className="ns-header__sub tabular-nums">
            Wajib Beli: {totals.wajibDone}/{totals.wajibCount} · Total terbeli: {formatIDR(totals.boughtTotal)}
          </p>
        </div>
      </header>

      {/* Budget & Savings Tracker Card */}
      <section className="ns-budget card" aria-label="Ringkasan anggaran dan tabungan belanja bayi">
        <div className="ns-budget__grid tabular-nums">
          <div className="ns-metric">
            <span>Estimasi Barang Wajib</span>
            <strong>{formatIDR(totals.wajibTotal)}</strong>
          </div>
          <div className="ns-metric">
            <span>Sudah Terbeli</span>
            <strong>{formatIDR(totals.boughtTotal)}</strong>
          </div>
        </div>

        <div className="ns-saving-row">
          <label htmlFor="ns-saved-input">
            <Wallet size={14} aria-hidden="true" /> Tabungan Belanja Bayi (Rp)
          </label>
          <input
            id="ns-saved-input"
            type="number"
            min="0"
            step="50000"
            value={state.savedAmount || ''}
            onChange={(e) =>
              setState((prev) => ({ ...prev, savedAmount: Math.max(0, parseInt(e.target.value, 10) || 0) }))
            }
            placeholder="Contoh: 1500000"
          />
        </div>

        <div
          className="ns-bar"
          role="progressbar"
          aria-valuenow={budgetPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Tabungan belanja bayi ${budgetPct} persen dari kebutuhan wajib`}
        >
          <div className="ns-bar__fill" style={{ width: `${budgetPct}%` }} />
        </div>
        <div className="ns-budget__foot tabular-nums">
          <span>
            Tabungan mencakup <strong>{budgetPct}%</strong> dari estimasi kebutuhan wajib
          </span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleShareWA}>
            <MessageCircle size={14} aria-hidden="true" />
            <span>Kirim WA</span>
          </button>
        </div>
      </section>

      {/* Filters & Add Custom */}
      <section className="ns-filters card" aria-label="Filter daftar belanja bayi">
        <div className="ns-pill-row" role="group" aria-label="Filter prioritas">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'wajib', label: 'Wajib Beli' },
            { id: 'opsional', label: 'Bisa Nanti' },
            { id: 'unbought', label: 'Belum Dibeli' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={priorityFilter === f.id}
              className={`ns-chip ${priorityFilter === f.id ? 'ns-chip--active' : ''}`}
              onClick={() => setPriorityFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="ns-pill-row" role="group" aria-label="Filter kategori barang">
          {SHOPPING_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              className={`ns-chip ${category === c.id ? 'ns-chip--active' : ''}`}
              onClick={() => setCategory(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm ns-add-toggle"
          onClick={() => setShowAdd((p) => !p)}
          aria-expanded={showAdd}
        >
          <Plus size={15} aria-hidden="true" />
          <span>{showAdd ? 'Tutup Form Tambah Barang' : 'Tambah Barang Sendiri'}</span>
        </button>

        {showAdd && (
          <form className="ns-add-form" onSubmit={handleAddItem}>
            <div className="ns-add-grid">
              <div className="ns-field ns-field--full">
                <label htmlFor="ns-add-name">Nama Barang</label>
                <input
                  id="ns-add-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Contoh: Bantal Peang / Ember Cuci Bayi"
                />
              </div>
              <div className="ns-field">
                <label htmlFor="ns-add-qty">Jumlah</label>
                <input
                  id="ns-add-qty"
                  type="text"
                  value={form.qty}
                  onChange={(e) => setForm((p) => ({ ...p, qty: e.target.value }))}
                />
              </div>
              <div className="ns-field">
                <label htmlFor="ns-add-price">Perkiraan Harga (Rp)</label>
                <input
                  id="ns-add-price"
                  type="number"
                  min="0"
                  step="5000"
                  value={form.estPrice}
                  onChange={(e) => setForm((p) => ({ ...p, estPrice: e.target.value }))}
                  placeholder="100000"
                />
              </div>
              <div className="ns-field">
                <label htmlFor="ns-add-pri">Prioritas</label>
                <select
                  id="ns-add-pri"
                  value={form.priority}
                  onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
                >
                  <option value="wajib">Wajib Beli</option>
                  <option value="opsional">Bisa Nanti / Opsional</option>
                </select>
              </div>
              <div className="ns-field">
                <label htmlFor="ns-add-cat">Kategori</label>
                <select
                  id="ns-add-cat"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  {SHOPPING_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              <Check size={15} aria-hidden="true" />
              <span>Tambahkan ke Daftar</span>
            </button>
          </form>
        )}
      </section>

      {/* Items List */}
      <div className="ns-list">
        {filteredItems.map((item) => (
          <article key={item.id} className={`ns-item card ${item.bought ? 'ns-item--bought' : ''}`}>
            <button
              type="button"
              className={`ns-check ${item.bought ? 'ns-check--done' : ''}`}
              onClick={() => toggleBought(item.id)}
              aria-pressed={item.bought}
              aria-label={`${item.bought ? 'Batalkan' : 'Tandai sudah dibeli'} ${item.name}`}
            >
              {item.bought && <Check size={14} strokeWidth={2.75} aria-hidden="true" />}
            </button>

            <div className="ns-item__body">
              <div className="ns-item__head">
                <span className={`ns-badge ns-badge--${item.priority}`}>
                  {item.priority === 'wajib' ? 'Wajib Beli' : 'Bisa Nanti'}
                </span>
                <span className="ns-item__qty">{item.qty}</span>
              </div>
              <strong className="ns-item__name">{item.name}</strong>
              {item.tip && <p className="ns-item__tip">{item.tip}</p>}
              <div className="ns-item__price-row tabular-nums">
                <label htmlFor={`ns-price-${item.id}`}>Harga (Rp):</label>
                <input
                  id={`ns-price-${item.id}`}
                  type="number"
                  min="0"
                  step="5000"
                  value={item.price}
                  onChange={(e) => {
                    const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                    setState((prev) => ({
                      ...prev,
                      priceOverrides: { ...prev.priceOverrides, [item.id]: val },
                    }));
                  }}
                />
              </div>
            </div>

            {item.isCustom && (
              <button
                type="button"
                className="ns-del-btn"
                onClick={() => handleRemoveCustom(item.id)}
                aria-label={`Hapus ${item.name}`}
              >
                <Trash2 size={15} aria-hidden="true" />
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export default NewbornShopping;
