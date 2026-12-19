import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Image as ImageIcon,
  Printer,
  Trash2,
  Plus,
  Check,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  compressAlbumPhoto,
  listMemoryPhotos,
  saveMemoryPhoto,
  deleteMemoryPhoto,
} from '../utils/albumStorage';
import { formatDateID, formatLocalYMD } from '../utils/pregnancyCalc';
import './MemoryAlbum.css';

const PHOTO_TYPES = [
  { id: 'all', label: 'Semua Momen' },
  { id: 'bump', label: 'Foto Perut' },
  { id: 'usg', label: 'Foto USG' },
  { id: 'moment', label: 'Momen Keluarga' },
];

const TYPE_BADGE = {
  bump: 'Perkembangan Perut',
  usg: 'Foto USG',
  moment: 'Momen Manis',
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function MemoryAlbum() {
  const navigate = useNavigate();
  const { profile, pregnancyData, activePregnancyId } = useApp();
  const fileInputRef = useRef(null);
  const seqRef = useRef(1);

  const currentWeek = pregnancyData?.currentWeek || 1;
  const todayStr = formatLocalYMD(new Date());

  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const [draft, setDraft] = useState({
    type: 'bump',
    week: String(currentWeek),
    date: todayStr,
    title: '',
    caption: '',
    dataUrl: '',
    width: 800,
    height: 600,
  });

  useEffect(() => {
    let cancelled = false;
    listMemoryPhotos(activePregnancyId)
      .then((list) => {
        if (!cancelled) setPhotos(list);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePregnancyId]);

  const filteredPhotos = useMemo(() => {
    if (filter === 'all') return photos;
    return photos.filter((p) => p.type === filter);
  }, [photos, filter]);

  const handleFilePick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');
    try {
      const compressed = await compressAlbumPhoto(file, 1080);
      setDraft((prev) => ({
        ...prev,
        dataUrl: compressed.dataUrl,
        width: compressed.width,
        height: compressed.height,
      }));
      setShowForm(true);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memproses foto.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSaveMemory = async (e) => {
    e.preventDefault();
    if (!draft.dataUrl) {
      setErrorMsg('Pilih foto terlebih dahulu.');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    try {
      const seq = seqRef.current++;
      const entry = {
        id: `mem-${activePregnancyId || 'def'}-${photos.length + 1}-${seq}-${Math.random().toString(36).slice(2, 6)}`,
        pregnancyId: activePregnancyId || 'default',
        type: draft.type,
        week: Math.max(1, Math.min(42, parseInt(draft.week, 10) || currentWeek)),
        date: draft.date || todayStr,
        title: draft.title.trim() || `Minggu ke-${draft.week || currentWeek}`,
        caption: draft.caption.trim(),
        dataUrl: draft.dataUrl,
        width: draft.width,
        height: draft.height,
        createdAt: new Date().toISOString(),
      };
      await saveMemoryPhoto(entry);
      const updated = await listMemoryPhotos(activePregnancyId);
      setPhotos(updated);
      setDraft({
        type: 'bump',
        week: String(currentWeek),
        date: todayStr,
        title: '',
        caption: '',
        dataUrl: '',
        width: 800,
        height: 600,
      });
      setShowForm(false);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal menyimpan kenangan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    await deleteMemoryPhoto(id);
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const handleExportPdfBook = () => {
    if (photos.length === 0) return;
    const w = window.open('', '_blank');
    if (!w) {
      alert('Harap izinkan pop-up browser untuk mencetak Buku Kenangan PDF.');
      return;
    }
    const mama = escapeHtml(profile?.mamaName || 'Mama');
    const papa = escapeHtml(profile?.papaName || 'Papa');
    const childLabel = escapeHtml(
      `Anak ke-${profile?.childNumber || 1}${profile?.babyNickname ? ` (${profile.babyNickname})` : ''}`,
    );
    const hplStr = pregnancyData?.dueDate ? escapeHtml(formatDateID(pregnancyData.dueDate)) : '-';

    const cardsHtml = photos
      .map(
        (p) => `
      <figure class="card">
        <img src="${p.dataUrl}" alt="${escapeHtml(p.title)}" />
        <figcaption>
          <div class="meta">Minggu ke-${escapeHtml(p.week)} · ${escapeHtml(TYPE_BADGE[p.type] || 'Momen')} · ${escapeHtml(p.date ? formatDateID(p.date) : '')}</div>
          <strong>${escapeHtml(p.title)}</strong>
          ${p.caption ? `<p>${escapeHtml(p.caption)}</p>` : ''}
        </figcaption>
      </figure>`,
      )
      .join('');

    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Buku Kenangan Kehamilan - Sahabat Bumil</title>
      <style>
        body { font-family: Georgia, 'Times New Roman', serif; color: #2D2926; background: #FDF8F4; margin: 0; padding: 28px; }
        .cover { text-align: center; padding: 24px 16px 28px; border-bottom: 2px solid #E2DAD2; margin-bottom: 24px; }
        .cover h1 { color: #943B5E; font-size: 26px; margin: 0 0 8px; }
        .cover p { font-family: Arial, sans-serif; font-size: 13px; color: #5C5650; margin: 4px 0; }
        .grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 18px; }
        .card { margin: 0; background: #FFFFFF; border: 1px solid #E2DAD2; border-radius: 12px; overflow: hidden; break-inside: avoid; }
        .card img { width: 100%; height: 220px; object-fit: cover; display: block; }
        figcaption { padding: 12px; font-family: Arial, sans-serif; }
        .meta { font-size: 11px; font-weight: bold; color: #2E6468; margin-bottom: 4px; }
        figcaption strong { display: block; font-size: 14px; color: #2D2926; margin-bottom: 4px; }
        figcaption p { margin: 0; font-size: 12px; color: #5C5650; line-height: 1.45; }
        @media print { body { background: #FFFFFF; padding: 12px; } }
      </style></head><body>
      <header class="cover">
        <h1>Buku Kenangan Perjalanan Kehamilan</h1>
        <p><strong>${mama} &amp; ${papa}</strong> · ${childLabel}</p>
        <p>Perkiraan Lahir (HPL): ${hplStr} · Total ${photos.length} Foto Momen</p>
      </header>
      <main class="grid">${cardsHtml}</main>
      </body></html>`;

    w.document.open();
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => w.print(), 300);
  };

  return (
    <div className="page-content ma-page" id="memory-album-page">
      <header className="ma-header animate-fade-in-up">
        <button type="button" className="ma-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="ma-header__text">
          <span className="ma-header__badge">
            <ImageIcon size={13} aria-hidden="true" />
            Buku Kenangan Offline
          </span>
          <h1>Album Perut &amp; Foto USG</h1>
          <p className="ma-header__sub tabular-nums">
            {photos.length} momen tersimpan · Cetak menjadi Buku Kenangan PDF kapan saja
          </p>
        </div>
      </header>

      <section className="ma-toolbar card" aria-label="Tambah foto dan cetak buku kenangan">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={handleFilePick}
        />
        <div className="ma-toolbar__actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Camera size={16} aria-hidden="true" />
            <span>Tambah Foto Momen</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={photos.length === 0}
            onClick={handleExportPdfBook}
          >
            <Printer size={16} aria-hidden="true" />
            <span>Cetak Buku PDF</span>
          </button>
        </div>

        <div className="ma-pill-row" role="tablist" aria-label="Filter jenis foto kenangan">
          {PHOTO_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={filter === t.id}
              className={`ma-chip ${filter === t.id ? 'ma-chip--active' : ''}`}
              onClick={() => setFilter(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <p className="ma-error" role="alert">
            {errorMsg}
          </p>
        )}

        {showForm && (
          <form className="ma-form" onSubmit={handleSaveMemory}>
            {draft.dataUrl && (
              <img
                src={draft.dataUrl}
                alt="Pratinjau foto kenangan"
                width={draft.width}
                height={draft.height}
                className="ma-preview"
              />
            )}
            <div className="ma-form-grid">
              <div className="ma-field">
                <label htmlFor="ma-type">Jenis Foto</label>
                <select
                  id="ma-type"
                  value={draft.type}
                  onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                >
                  <option value="bump">Perkembangan Perut</option>
                  <option value="usg">Foto USG</option>
                  <option value="moment">Momen Keluarga</option>
                </select>
              </div>
              <div className="ma-field">
                <label htmlFor="ma-week">Usia Minggu ke-</label>
                <input
                  id="ma-week"
                  type="number"
                  min="1"
                  max="42"
                  value={draft.week}
                  onChange={(e) => setDraft((p) => ({ ...p, week: e.target.value }))}
                />
              </div>
              <div className="ma-field">
                <label htmlFor="ma-date">Tanggal Foto</label>
                <input
                  id="ma-date"
                  type="date"
                  value={draft.date}
                  onChange={(e) => setDraft((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
              <div className="ma-field">
                <label htmlFor="ma-title">Judul Singkat</label>
                <input
                  id="ma-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Contoh: USG pertama dengar detak jantung!"
                />
              </div>
              <div className="ma-field ma-field--full">
                <label htmlFor="ma-caption">Cerita / Doa Kecil (Opsional)</label>
                <textarea
                  id="ma-caption"
                  rows={2}
                  value={draft.caption}
                  onChange={(e) => setDraft((p) => ({ ...p, caption: e.target.value }))}
                  placeholder="Tulis perasaan Mama atau Papa di minggu ini..."
                />
              </div>
            </div>
            <div className="ma-toolbar__actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
                <Check size={15} aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Simpan ke Album'}</span>
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setShowForm(false)}
              >
                Batal
              </button>
            </div>
          </form>
        )}
      </section>

      {loading ? (
        <div className="ma-empty card" role="status">
          <p>Memuat album kenangan...</p>
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="ma-empty card">
          <p>
            Belum ada foto di kategori ini. Abadikan perkembangan perut tiap bulan atau foto hasil USG agar kelak bisa dicetak menjadi Buku Kenangan PDF untuk Si Kecil.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Unggah Foto Pertama</span>
          </button>
        </div>
      ) : (
        <div className="ma-grid">
          {filteredPhotos.map((item) => (
            <article key={item.id} className="ma-photo-card card">
              <div className="ma-photo-wrap">
                <img
                  src={item.dataUrl}
                  alt={item.title}
                  width={item.width || 800}
                  height={item.height || 600}
                  className="ma-photo-img"
                />
                <span className="ma-week-badge tabular-nums">Mg {item.week}</span>
                <button
                  type="button"
                  className="ma-del-btn"
                  onClick={() => handleDelete(item.id)}
                  aria-label={`Hapus foto ${item.title}`}
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
              <div className="ma-photo-body">
                <span className="ma-photo-meta tabular-nums">
                  {TYPE_BADGE[item.type] || 'Momen'} · {item.date ? formatDateID(item.date) : ''}
                </span>
                <h2>{item.title}</h2>
                {item.caption && <p>{item.caption}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default MemoryAlbum;
