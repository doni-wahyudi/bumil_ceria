import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Plus,
  Trash2,
  Pencil,
  RotateCcw,
  Search,
  X,
  Luggage,
  Info,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getHospitalBagItems,
  toggleHospitalBagItem,
  getCustomBagItems,
  addCustomBagItem,
  getHospitalBagOverrides,
  updateHospitalBagItem,
  deleteHospitalBagItem,
  restoreHospitalBagItem,
  restoreHiddenHospitalBagItems,
} from '../utils/storage';
import { openWhatsAppMessage, buildHospitalBagMessage } from '../utils/whatsappShare';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import { HOSPITAL_BAG_CATEGORIES, DEFAULT_HOSPITAL_BAG_ITEMS } from '../data/hospitalBagData';
import './HospitalBag.css';

function HospitalBag({ hideBackButton = false, isEmbedded = false }) {
  const navigate = useNavigate();
  const { profile, pregnancyData } = useApp();
  const currentWeek = pregnancyData?.currentWeek || 1;

  const [packedIds, setPackedIds] = useState([]);
  const [customItems, setCustomItems] = useState([]);
  const [overrides, setOverrides] = useState({ edited: {}, hiddenIds: [] });

  const [activeCategory, setActiveCategory] = useState('mama');
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'packed'
  const [searchQuery, setSearchQuery] = useState('');

  // Add form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const [newItemNotes, setNewItemNotes] = useState('');
  const [newItemCategory, setNewItemCategory] = useState('mama');
  const addFormRef = useRef(null);

  // Inline Edit state (works for both default & custom items)
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    title: '',
    qty: '',
    notes: '',
    category: 'mama',
    isCustom: false,
  });

  // Undo delete banner state
  const [lastDeleted, setLastDeleted] = useState(null);
  const undoTimerRef = useRef(null);

  useEffect(() => {
    if (showAddForm && addFormRef.current) {
      addFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [showAddForm]);

  useEffect(() => {
    async function loadData() {
      const [packed, custom, bagOverrides] = await Promise.all([
        getHospitalBagItems(),
        getCustomBagItems(),
        getHospitalBagOverrides(),
      ]);
      setPackedIds(packed);
      setCustomItems(custom);
      setOverrides(bagOverrides);
    }
    loadData();
    return () => {
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    };
  }, []);

  const allItems = useMemo(() => {
    const hiddenSet = new Set(overrides.hiddenIds || []);
    const editedMap = overrides.edited || {};

    const defaultVisible = DEFAULT_HOSPITAL_BAG_ITEMS.filter((item) => !hiddenSet.has(item.id)).map(
      (item) => {
        const patch = editedMap[item.id];
        if (!patch) return item;
        return {
          ...item,
          title: patch.title !== undefined ? patch.title : item.title,
          qty: patch.qty !== undefined ? patch.qty : item.qty,
          notes: patch.notes !== undefined ? patch.notes : item.notes,
          category: patch.category !== undefined ? patch.category : item.category,
          isEdited: true,
        };
      },
    );

    const customFormatted = customItems.map((ci) => ({
      id: ci.id,
      category: ci.category,
      title: ci.text,
      qty: ci.qty || '1 buah',
      notes: ci.notes || '',
      isCustom: true,
    }));

    return [...defaultVisible, ...customFormatted];
  }, [customItems, overrides]);

  const hiddenDefaultCount = (overrides.hiddenIds || []).length;

  const handleToggle = async (id) => {
    hapticTap();
    await toggleHospitalBagItem(id);
    const updated = await getHospitalBagItems();
    setPackedIds(updated);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;
    hapticSuccess();
    const added = await addCustomBagItem(
      newItemCategory,
      newItemTitle.trim(),
      newItemQty.trim() || '1 buah',
      newItemNotes.trim(),
    );
    setCustomItems((prev) => [...prev, added]);
    setActiveCategory(newItemCategory);
    setNewItemTitle('');
    setNewItemQty('');
    setNewItemNotes('');
    setShowAddForm(false);
  };

  const startEditItem = (item) => {
    hapticTap();
    setShowAddForm(false);
    setEditingId(item.id);
    setEditDraft({
      title: item.title || '',
      qty: item.qty || '',
      notes: item.notes || '',
      category: item.category || activeCategory,
      isCustom: Boolean(item.isCustom),
    });
  };

  const cancelEditItem = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingId || !editDraft.title.trim()) return;
    hapticSuccess();
    const res = await updateHospitalBagItem(
      editingId,
      {
        title: editDraft.title.trim(),
        qty: editDraft.qty.trim(),
        notes: editDraft.notes.trim(),
        category: editDraft.category,
      },
      editDraft.isCustom,
    );
    setCustomItems(res.customItems);
    setOverrides(res.overrides);
    setEditingId(null);
  };

  const handleDeleteItem = async (item) => {
    hapticTap();
    if (editingId === item.id) setEditingId(null);
    const wasPacked = packedIds.includes(item.id);
    const res = await deleteHospitalBagItem(item.id, Boolean(item.isCustom));
    setCustomItems(res.customItems);
    setOverrides(res.overrides);
    setPackedIds(res.packedIds);

    setLastDeleted({ item, wasPacked });
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    undoTimerRef.current = window.setTimeout(() => {
      setLastDeleted(null);
    }, 6000);
  };

  const handleUndoDelete = async () => {
    if (!lastDeleted) return;
    hapticSuccess();
    const { item, wasPacked } = lastDeleted;
    if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
    setLastDeleted(null);

    if (item.isCustom) {
      const added = await addCustomBagItem(item.category, item.title, item.qty, item.notes);
      setCustomItems((prev) => [...prev, added]);
      if (wasPacked) {
        await toggleHospitalBagItem(added.id);
        setPackedIds(await getHospitalBagItems());
      }
    } else {
      const nextOverrides = await restoreHospitalBagItem(item.id);
      setOverrides(nextOverrides);
      if (wasPacked) {
        await toggleHospitalBagItem(item.id);
        setPackedIds(await getHospitalBagItems());
      }
    }
  };

  const handleRestoreAllDefaults = async () => {
    hapticSuccess();
    const nextOverrides = await restoreHiddenHospitalBagItems();
    setOverrides(nextOverrides);
    setLastDeleted(null);
  };

  const totalCount = allItems.length;
  const packedCount = allItems.filter((item) => packedIds.includes(item.id)).length;
  const pendingItems = useMemo(
    () => allItems.filter((item) => !packedIds.includes(item.id)),
    [allItems, packedIds],
  );
  const progressPct = totalCount > 0 ? Math.round((packedCount / totalCount) * 100) : 0;

  const categoryStats = useMemo(() => {
    const stats = {};
    HOSPITAL_BAG_CATEGORIES.forEach((cat) => {
      const catItems = allItems.filter((item) => item.category === cat.id);
      const catPacked = catItems.filter((item) => packedIds.includes(item.id)).length;
      stats[cat.id] = { total: catItems.length, packed: catPacked };
    });
    return stats;
  }, [allItems, packedIds]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const displayedItems = useMemo(() => {
    let list = normalizedSearch
      ? allItems.filter(
          (item) =>
            item.title.toLowerCase().includes(normalizedSearch) ||
            (item.notes || '').toLowerCase().includes(normalizedSearch) ||
            (item.qty || '').toLowerCase().includes(normalizedSearch),
        )
      : allItems.filter((item) => item.category === activeCategory);

    if (filter === 'pending') {
      list = list.filter((item) => !packedIds.includes(item.id));
    } else if (filter === 'packed') {
      list = list.filter((item) => packedIds.includes(item.id));
    }
    return list;
  }, [allItems, activeCategory, filter, packedIds, normalizedSearch]);

  const HeadingTag = isEmbedded ? 'h2' : 'h1';

  return (
    <div
      className={`${isEmbedded ? 'hospital-bag-embedded' : 'page-content hospital-bag-page'}`}
      id="hospital-bag-page"
    >
      {/* Top Header */}
      <header className="hb-header animate-fade-in-up">
        {!hideBackButton && (
          <button
            type="button"
            className="hb-back-btn"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            aria-label="Kembali"
          >
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
        )}
        <div>
          <div className="hb-header-badge">
            <Luggage size={14} aria-hidden="true" />
            <span>Persiapan Persalinan</span>
          </div>
          <HeadingTag className="hb-page-title">Tas Rumah Sakit</HeadingTag>
        </div>
      </header>

      {/* Progress & Milestone Alert */}
      <section className="hb-progress-card card animate-fade-in-up" style={{ animationDelay: '40ms' }}>
        <div className="hb-progress-row">
          <div>
            <span className="hb-progress-label">Kesiapan Barang Bawaan</span>
            <div className="hb-progress-numbers tabular-nums">
              <strong>{packedCount}</strong> dari {totalCount} barang siap
            </div>
          </div>
          <div className="hb-progress-circle tabular-nums" aria-label={`Progres ${progressPct} persen`}>
            <span>{progressPct}%</span>
          </div>
        </div>
        <div
          className="hb-progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="hb-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="hb-tip-box">
          <Info size={16} className="hb-tip-icon" aria-hidden="true" />
          <p>
            {currentWeek < 14 ? (
              <>
                <strong>Trimester 1 (Minggu {currentWeek}):</strong> Santai dulu ya Ma, belum perlu terburu-buru berkemas. Fokus istirahat; daftar ini bebas Mama edit, hapus, atau tambahkan sesuai kebutuhan pribadi.
              </>
            ) : currentWeek < 28 ? (
              <>
                <strong>Trimester 2 (Minggu {currentWeek}):</strong> Momen seru untuk pelan-pelan menyesuaikan daftar barang &amp; mencicil perlengkapan ibu serta si Kecil.
              </>
            ) : currentWeek < 36 ? (
              <>
                <strong>Trimester 3 (Minggu {currentWeek}):</strong> Sebentar lagi bertemu si Kecil! Waktu yang pas untuk mencuci baju bayi serta menyusun isi tas persalinan.
              </>
            ) : (
              <>
                <strong>Siap Menjemput Si Kecil (Minggu {currentWeek}):</strong> Hebat sekali Ma! Yuk cek sekali lagi kelengkapan tas dan letakkan di dekat pintu atau bagasi agar Mama dan Papa makin tenang.
              </>
            )}
          </p>
        </div>
        <div className="hb-share-row">
          <button
            type="button"
            className="btn btn-secondary hb-wa-btn"
            onClick={() =>
              openWhatsAppMessage(
                profile?.papaWhatsapp,
                buildHospitalBagMessage({
                  profile,
                  packedCount,
                  totalCount,
                  pendingItems,
                }),
              )
            }
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>Kirim Sisa Barang ke WA Papa</span>
          </button>
        </div>
      </section>

      {/* Quick Search */}
      <div className="hb-search-wrap animate-fade-in-up" style={{ animationDelay: '60ms' }}>
        <Search size={16} className="hb-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="hb-search-input"
          placeholder="Cari barang di seluruh kategori..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Cari barang di tas rumah sakit"
        />
        {searchQuery && (
          <button
            type="button"
            className="hb-search-clear"
            onClick={() => setSearchQuery('')}
            aria-label="Hapus pencarian"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category Tabs */}
      {!normalizedSearch && (
        <nav
          className="hb-tabs animate-fade-in-up"
          style={{ animationDelay: '80ms' }}
          aria-label="Kategori barang tas bersalin"
        >
          {HOSPITAL_BAG_CATEGORIES.map((cat) => {
            const stats = categoryStats[cat.id] || { total: 0, packed: 0 };
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                className={`hb-tab-btn ${isActive ? 'hb-tab-btn--active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span className="hb-tab-emoji" aria-hidden="true">{cat.emoji}</span>
                <span className="hb-tab-name">{cat.label.replace('Perlengkapan ', '')}</span>
                <span className="hb-tab-pill tabular-nums">
                  {stats.packed}/{stats.total}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Filter Chips & Add Action */}
      <div className="hb-filter-bar animate-fade-in-up" style={{ animationDelay: '120ms' }}>
        <div className="hb-filter-chips" role="group" aria-label="Filter status barang">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'pending', label: 'Belum' },
            { id: 'packed', label: 'Sudah' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              className={`hb-filter-chip ${filter === f.id ? 'hb-filter-chip--active' : ''}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn btn-primary hb-add-trigger-btn"
          onClick={() => {
            hapticTap();
            setEditingId(null);
            setNewItemCategory(activeCategory);
            setShowAddForm((prev) => !prev);
          }}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Tambah Barang</span>
        </button>
      </div>

      {/* Undo Delete Banner */}
      {lastDeleted && (
        <div className="hb-undo-bar card animate-scale-in" role="status" aria-live="polite">
          <span>
            <strong>{lastDeleted.item.title}</strong> dihapus dari daftar.
          </span>
          <button type="button" className="hb-undo-btn" onClick={handleUndoDelete}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Urungkan</span>
          </button>
        </div>
      )}

      {/* Add Custom Item Inline Form */}
      {showAddForm && (
        <form ref={addFormRef} className="hb-add-form card animate-scale-in" onSubmit={handleAddItem}>
          <div className="hb-form-title">
            <Plus size={16} color="var(--color-primary)" aria-hidden="true" />
            <span>Tambah Barang Baru ke Tas</span>
          </div>

          <div className="input-group">
            <label htmlFor="hb-new-cat">Kategori</label>
            <select
              id="hb-new-cat"
              className="input-field"
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value)}
            >
              {HOSPITAL_BAG_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div className="input-group" style={{ marginTop: '10px' }}>
            <label htmlFor="hb-new-title">Nama Barang</label>
            <input
              id="hb-new-title"
              type="text"
              className="input-field"
              placeholder="Contoh: Bantal menyusui atau selimut wol"
              value={newItemTitle}
              onChange={(e) => setNewItemTitle(e.target.value)}
              required
            />
          </div>

          <div className="input-group" style={{ marginTop: '10px' }}>
            <label htmlFor="hb-new-qty">Jumlah</label>
            <input
              id="hb-new-qty"
              type="text"
              className="input-field"
              placeholder="Contoh: 2 buah atau 1 pasang"
              value={newItemQty}
              onChange={(e) => setNewItemQty(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ marginTop: '10px' }}>
            <label htmlFor="hb-new-notes">Catatan (opsional)</label>
            <input
              id="hb-new-notes"
              type="text"
              className="input-field"
              placeholder="Contoh: Simpan di kantong depan tas"
              value={newItemNotes}
              onChange={(e) => setNewItemNotes(e.target.value)}
            />
          </div>

          <div className="hb-form-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAddForm(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={!newItemTitle.trim()}>
              Simpan ke Tas
            </button>
          </div>
        </form>
      )}

      {/* Items List */}
      <div className="hb-items-list stagger-children">
        {displayedItems.map((item) => {
          const isPacked = packedIds.includes(item.id);
          const isEditing = editingId === item.id;

          if (isEditing) {
            return (
              <form
                key={item.id}
                className="hb-edit-form card animate-scale-in"
                onSubmit={handleSaveEdit}
              >
                <div className="hb-form-title">
                  <Pencil size={15} color="var(--color-primary)" aria-hidden="true" />
                  <span>Edit Barang</span>
                </div>

                <div className="input-group">
                  <label htmlFor={`hb-edit-cat-${item.id}`}>Kategori</label>
                  <select
                    id={`hb-edit-cat-${item.id}`}
                    className="input-field"
                    value={editDraft.category}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, category: e.target.value }))}
                  >
                    {HOSPITAL_BAG_CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.emoji} {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="input-group" style={{ marginTop: '10px' }}>
                  <label htmlFor={`hb-edit-title-${item.id}`}>Nama Barang</label>
                  <input
                    id={`hb-edit-title-${item.id}`}
                    type="text"
                    className="input-field"
                    value={editDraft.title}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="input-group" style={{ marginTop: '10px' }}>
                  <label htmlFor={`hb-edit-qty-${item.id}`}>Jumlah</label>
                  <input
                    id={`hb-edit-qty-${item.id}`}
                    type="text"
                    className="input-field"
                    placeholder="Contoh: 3 pasang"
                    value={editDraft.qty}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, qty: e.target.value }))}
                  />
                </div>

                <div className="input-group" style={{ marginTop: '10px' }}>
                  <label htmlFor={`hb-edit-notes-${item.id}`}>Catatan</label>
                  <input
                    id={`hb-edit-notes-${item.id}`}
                    type="text"
                    className="input-field"
                    placeholder="Catatan tambahan (opsional)"
                    value={editDraft.notes}
                    onChange={(e) => setEditDraft((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </div>

                <div className="hb-form-actions">
                  <button type="button" className="btn btn-ghost btn-sm" onClick={cancelEditItem}>
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={!editDraft.title.trim()}
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </form>
            );
          }

          return (
            <div
              key={item.id}
              className={`hb-item-card card ${isPacked ? 'hb-item-card--packed' : ''}`}
            >
              <button
                type="button"
                className="hb-item-toggle"
                onClick={() => handleToggle(item.id)}
                aria-pressed={isPacked}
                aria-label={`${isPacked ? 'Sudah siap' : 'Belum siap'}: ${item.title}`}
              >
                <span className={`hb-checkbox ${isPacked ? 'hb-checkbox--checked' : ''}`} aria-hidden="true">
                  {isPacked && <Check size={14} strokeWidth={3} />}
                </span>

                <span className="hb-item-content">
                  <span className="hb-item-top">
                    <span className={`hb-item-title ${isPacked ? 'hb-item-title--packed' : ''}`}>
                      {item.title}
                    </span>
                    <span className="hb-item-badges">
                      {item.isEssential && !isPacked && (
                        <span className="hb-item-tag hb-item-tag--essential">Wajib</span>
                      )}
                      {item.isCustom && (
                        <span className="hb-item-tag hb-item-tag--custom">Tambahan</span>
                      )}
                      {item.qty && <span className="hb-item-qty tabular-nums">{item.qty}</span>}
                    </span>
                  </span>
                  {item.notes && <span className="hb-item-notes">{item.notes}</span>}
                </span>
              </button>

              <div className="hb-item-actions">
                <button
                  type="button"
                  className="hb-icon-btn hb-edit-btn"
                  onClick={() => startEditItem(item)}
                  aria-label={`Edit ${item.title}`}
                  title="Edit barang"
                >
                  <Pencil size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hb-icon-btn hb-delete-btn"
                  onClick={() => handleDeleteItem(item)}
                  aria-label={`Hapus ${item.title}`}
                  title="Hapus barang"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}

        {displayedItems.length === 0 && (
          <div className="hb-empty-state card">
            <p>
              {normalizedSearch
                ? `Tidak ada barang yang cocok dengan "${searchQuery}".`
                : filter === 'packed'
                  ? 'Belum ada barang yang ditandai masuk ke tas.'
                  : 'Semua barang dalam kategori ini sudah siap.'}
            </p>
          </div>
        )}
      </div>

      {/* Restore Deleted Default Items Footer */}
      {hiddenDefaultCount > 0 && (
        <div className="hb-restore-row">
          <button
            type="button"
            className="btn btn-ghost btn-sm hb-restore-btn"
            onClick={handleRestoreAllDefaults}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Pulihkan {hiddenDefaultCount} barang bawaan yang dihapus</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default HospitalBag;
