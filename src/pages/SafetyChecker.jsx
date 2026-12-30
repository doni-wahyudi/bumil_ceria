import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
  Ban,
  Search,
  CheckCircle2,
  Lightbulb,
} from 'lucide-react';
import {
  SAFETY_CATEGORIES,
  SAFETY_VERDICTS,
  SAFETY_ITEMS,
} from '../data/safetyCheckerData';
import Pagination from '../components/Pagination';
import './SafetyChecker.css';

const ITEMS_PER_PAGE = 10;

const VERDICT_META = {
  safe: { label: 'Aman', icon: CheckCircle2 },
  caution: { label: 'Hati-hati', icon: AlertTriangle },
  avoid: { label: 'Hindari', icon: Ban },
};

function SafetyChecker() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('all');
  const [verdict, setVerdict] = useState('all');
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAFETY_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (verdict !== 'all' && item.verdict !== verdict) return false;
      if (q) {
        const hay = `${item.name} ${item.summary} ${item.reason} ${item.safeAlternative} ${item.keywords || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, verdict, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, safePage]);

  const handlePageChange = (nextPage) => {
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const counts = useMemo(() => {
    return {
      safe: SAFETY_ITEMS.filter((i) => i.verdict === 'safe').length,
      caution: SAFETY_ITEMS.filter((i) => i.verdict === 'caution').length,
      avoid: SAFETY_ITEMS.filter((i) => i.verdict === 'avoid').length,
    };
  }, []);

  return (
    <div className="page-content sc-page" id="safety-checker-page">
      <header className="sc-header animate-fade-in-up">
        <button type="button" className="sc-back-btn" onClick={() => navigate(-1)} aria-label="Kembali">
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="sc-header__text">
          <span className="sc-header__badge">
            <ShieldCheck size={13} aria-hidden="true" />
            Panduan Keputusan Cepat
          </span>
          <h1>Cek Aman Bumil</h1>
          <p className="sc-header__sub tabular-nums">
            {counts.safe} Aman · {counts.caution} Hati-hati · {counts.avoid} Hindari (Skincare, Obat, Makanan)
          </p>
        </div>
      </header>

      <section className="sc-filters card" aria-label="Pencarian dan filter cek aman">
        <div className="sc-search-box">
          <Search size={16} aria-hidden="true" />
          <label htmlFor="sc-search-input" className="sr-only">
            Cari nama skincare, obat, atau makanan
          </label>
          <input
            id="sc-search-input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Ketik: retinol, parasetamol, sate, kopi, nanas..."
          />
        </div>

        <div className="sc-pill-row" role="group" aria-label="Pilih kategori">
          {SAFETY_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              className={`sc-chip ${category === c.id ? 'sc-chip--active' : ''}`}
              onClick={() => {
                setCategory(c.id);
                setCurrentPage(1);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="sc-pill-row" role="group" aria-label="Filter status keamanan">
          {SAFETY_VERDICTS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={verdict === v.id}
              className={`sc-chip sc-chip--verdict-${v.id} ${verdict === v.id ? 'sc-chip--active' : ''}`}
              onClick={() => {
                setVerdict(v.id);
                setCurrentPage(1);
              }}
            >
              {v.label}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="sc-empty card">
          <p>
            Item &ldquo;{query}&rdquo; belum ada di daftar ringkas. Coba kata kunci lebih umum (mis. bahan aktifnya) atau tanyakan langsung ke Sp.OG/apoteker sebelum digunakan.
          </p>
        </div>
      ) : (
        <>
          <div className="sc-list">
            {paginatedItems.map((item) => {
              const meta = VERDICT_META[item.verdict] || VERDICT_META.caution;
              const VerdictIcon = meta.icon;
              return (
                <article key={item.id} className={`sc-card card sc-card--${item.verdict}`}>
                  <div className="sc-card__head">
                    <h2 className="sc-card__title">{item.name}</h2>
                    <span className={`sc-badge sc-badge--${item.verdict}`}>
                      <VerdictIcon size={13} aria-hidden="true" />
                      <span>{meta.label}</span>
                    </span>
                  </div>
                  <p className="sc-card__summary">{item.summary}</p>
                  <p className="sc-card__reason">{item.reason}</p>
                  {item.safeAlternative && (
                    <div className="sc-alt">
                      <Lightbulb size={14} aria-hidden="true" />
                      <span>
                        <strong>Alternatif / Tips Aman:</strong> {item.safeAlternative}
                      </span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={filtered.length}
            pageSize={ITEMS_PER_PAGE}
            onPageChange={handlePageChange}
            itemLabel="item"
          />
        </>
      )}

      <p className="sc-disclaimer">
        Rujukan umum: ACOG, FDA/BPOM, &amp; Buku KIA Kemenkes RI. Kondisi khusus seperti alergi, riwayat preeklamsia, atau diabetes gestasional tetap mengikuti arahan dokter kandungan Mama.
      </p>
    </div>
  );
}

export default SafetyChecker;
