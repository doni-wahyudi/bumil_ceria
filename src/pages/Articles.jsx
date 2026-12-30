import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpenCheck,
  Bookmark,
  CheckCircle2,
  Clock,
  Search,
  X,
  AlertTriangle,
  ArrowRight,
  MessageCircle,
  Sparkles,
  Filter,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ARTICLE_CATEGORIES, PREGNANCY_ARTICLES } from '../data/articlesData';
import {
  getArticleProgress,
  toggleArticleBookmark,
  toggleArticleRead,
} from '../utils/storage';
import { openWhatsAppMessage } from '../utils/whatsappShare';
import { hapticSuccess, hapticTap } from '../utils/haptics';
import Pagination from '../components/Pagination';
import './Articles.css';

const ARTICLES_PER_PAGE = 8;

/**
 * Safely render lightweight **bold** and *italic* emphasis inside article prose without raw HTML.
 */
function renderFormattedText(text) {
  if (!text || typeof text !== 'string') return text;
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function Articles() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, pregnancyData } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;

  const initialCat = searchParams.get('cat') || 'all';
  const validInitialCat =
    initialCat === 'saved' || ARTICLE_CATEGORIES.some((c) => c.id === initialCat)
      ? initialCat
      : 'all';
  const initialPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [category, setCategory] = useState(validInitialCat);
  const [onlyMyTrimester, setOnlyMyTrimester] = useState(false);
  const [query, setQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [progress, setProgress] = useState({ readIds: [], bookmarkedIds: [] });

  const activeArticleId = searchParams.get('id');
  const activeArticle = useMemo(
    () => PREGNANCY_ARTICLES.find((a) => a.id === activeArticleId) || null,
    [activeArticleId],
  );

  // Sync category/page when user navigates via deep link (e.g. /articles?cat=ayah)
  const urlCatParam = searchParams.get('cat');
  useEffect(() => {
    if (
      urlCatParam &&
      (urlCatParam === 'saved' || ARTICLE_CATEGORIES.some((c) => c.id === urlCatParam)) &&
      urlCatParam !== category &&
      !activeArticleId
    ) {
      Promise.resolve().then(() => {
        setCategory(urlCatParam);
        setCurrentPage(1);
      });
    }
  }, [urlCatParam, category, activeArticleId]);

  useEffect(() => {
    let cancelled = false;
    getArticleProgress().then((saved) => {
      if (!cancelled && saved) setProgress(saved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (activeArticle) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [activeArticle]);

  const updateListParams = (nextCat, nextPage) => {
    const params = {};
    if (nextCat && nextCat !== 'all') params.cat = nextCat;
    if (nextPage && nextPage > 1) params.page = String(nextPage);
    setSearchParams(params, { replace: true });
  };

  const handleOpenArticle = (id) => {
    hapticTap();
    const params = { id };
    if (category && category !== 'all') params.cat = category;
    if (currentPage > 1) params.page = String(currentPage);
    setSearchParams(params);
  };

  const handleCloseArticle = () => {
    hapticTap();
    updateListParams(category, currentPage);
  };

  const handleCategoryChange = (nextCat) => {
    hapticTap();
    setCategory(nextCat);
    setCurrentPage(1);
    updateListParams(nextCat, 1);
  };

  const handleQueryChange = (val) => {
    setQuery(val);
    setCurrentPage(1);
    if (currentPage !== 1) {
      updateListParams(category, 1);
    }
  };

  const handleToggleTrimester = () => {
    hapticTap();
    setOnlyMyTrimester((prev) => !prev);
    setCurrentPage(1);
    if (currentPage !== 1) {
      updateListParams(category, 1);
    }
  };

  const handlePageChange = (nextPage) => {
    hapticTap();
    setCurrentPage(nextPage);
    updateListParams(category, nextPage);
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  };

  const handleToggleRead = async (id) => {
    const wasRead = progress.readIds.includes(id);
    const next = await toggleArticleRead(id);
    setProgress(next);
    if (!wasRead) hapticSuccess();
    else hapticTap();
  };

  const handleToggleBookmark = async (id, e) => {
    if (e) e.stopPropagation();
    hapticTap();
    const next = await toggleArticleBookmark(id);
    setProgress(next);
  };

  const handleShareWhatsApp = (article) => {
    hapticTap();
    const msg = [
      `Halo Pa, aku baru baca panduan penting di Sahabat Bumil:`,
      `*${article.title}*`,
      '',
      article.summary,
      article.whenToGoER ? `\n*Kapan perlu ke IGD/Dokter:*\n${article.whenToGoER}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    openWhatsAppMessage(profile?.papaWhatsapp || '', msg);
  };

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PREGNANCY_ARTICLES.filter((a) => {
      if (category === 'saved') {
        if (!progress.bookmarkedIds.includes(a.id)) return false;
      } else if (category !== 'all' && a.category !== category) {
        return false;
      }
      if (onlyMyTrimester && !a.trimesters.includes(trimester)) {
        return false;
      }
      if (!q) return true;
      const haystack = `${a.title} ${a.subtitle} ${a.summary} ${a.keywords || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, onlyMyTrimester, trimester, query, progress.bookmarkedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / ARTICLES_PER_PAGE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const paginatedArticles = useMemo(() => {
    const start = (safePage - 1) * ARTICLES_PER_PAGE;
    return filteredArticles.slice(start, start + ARTICLES_PER_PAGE);
  }, [filteredArticles, safePage]);

  const relatedArticles = useMemo(() => {
    if (!activeArticle) return [];
    const sameCat = PREGNANCY_ARTICLES.filter(
      (a) => a.id !== activeArticle.id && a.category === activeArticle.category,
    );
    const others = PREGNANCY_ARTICLES.filter(
      (a) =>
        a.id !== activeArticle.id &&
        a.category !== activeArticle.category &&
        a.trimesters.includes(trimester),
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [activeArticle, trimester]);

  const readCount = progress.readIds.length;
  const savedCount = progress.bookmarkedIds.length;

  // ---- ARTICLE DETAIL VIEW ----
  if (activeArticle) {
    const isRead = progress.readIds.includes(activeArticle.id);
    const isSaved = progress.bookmarkedIds.includes(activeArticle.id);
    const catLabel =
      ARTICLE_CATEGORIES.find((c) => c.id === activeArticle.category)?.label || 'Edukasi';

    return (
      <div className="page-content art-page" id="article-detail-page">
        <header className="art-detail-bar">
          <button
            type="button"
            className="art-back-pill"
            onClick={handleCloseArticle}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Semua Artikel</span>
          </button>

          <button
            type="button"
            className={`art-icon-action ${isSaved ? 'art-icon-action--saved' : ''}`}
            onClick={() => handleToggleBookmark(activeArticle.id)}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Hapus dari favorit' : 'Simpan artikel'}
          >
            <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </header>

        <article className="art-reader card animate-fade-in-up">
          <div className="art-meta-row">
            <span className="art-pill art-pill--cat">{catLabel}</span>
            <span className="art-pill art-pill--tm">
              TM {activeArticle.trimesters.join(', ')}
            </span>
            <span className="art-read-time tabular-nums">
              <Clock size={12} aria-hidden="true" />
              {activeArticle.readMinutes} mnt baca
            </span>
          </div>

          <h1 className="art-reader__title">{activeArticle.title}</h1>
          <p className="art-reader__sub">{activeArticle.subtitle}</p>

          <div className="art-summary-box">
            <span className="art-summary-box__label">
              <Sparkles size={13} aria-hidden="true" />
              Inti Penting
            </span>
            <p>{renderFormattedText(activeArticle.summary)}</p>
          </div>

          {activeArticle.comparisonTable && (
            <div className="art-table-wrap" role="region" aria-label="Tabel perbandingan">
              <table className="art-table">
                <thead>
                  <tr>
                    {activeArticle.comparisonTable.headers.map((h) => (
                      <th key={h} scope="col">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activeArticle.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className={cIdx === 0 ? 'art-table__key' : ''}>
                          {renderFormattedText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeArticle.sections.map((sec, idx) => (
            <section key={idx} className="art-section">
              <h2>{sec.heading}</h2>
              <ul>
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{renderFormattedText(b)}</li>
                ))}
              </ul>
            </section>
          ))}

          {activeArticle.whenToGoER && (
            <div className="art-alert-box" role="note">
              <AlertTriangle size={18} className="art-alert-icon" aria-hidden="true" />
              <div>
                <strong>Kapan Harus Segera ke Dokter / IGD?</strong>
                <p>{renderFormattedText(activeArticle.whenToGoER)}</p>
              </div>
            </div>
          )}

          <p className="art-disclaimer">
            Disusun sebagai edukasi umum merujuk Buku KIA Kemenkes RI, POGI, IDAI &amp; ACOG — bukan pengganti pemeriksaan langsung bidan atau dokter Sp.OG.
          </p>

          <div className="art-reader__actions">
            {activeArticle.relatedAction && (
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={() => navigate(activeArticle.relatedAction.path)}
              >
                <span>{activeArticle.relatedAction.label}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}

            <div className="art-reader__sub-actions">
              <button
                type="button"
                className={`btn btn-sm ${isRead ? 'btn-secondary art-btn-read' : 'btn-secondary'}`}
                onClick={() => handleToggleRead(activeArticle.id)}
                aria-pressed={isRead}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                <span>{isRead ? 'Sudah Dibaca' : 'Tandai Dibaca'}</span>
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleShareWhatsApp(activeArticle)}
              >
                <MessageCircle size={15} aria-hidden="true" />
                <span>Kirim ke WA Papa</span>
              </button>
            </div>
          </div>
        </article>

        {/* Related Articles for Seamless Exploration */}
        {relatedArticles.length > 0 && (
          <section className="art-related" aria-label="Artikel terkait lainnya">
            <h2 className="art-related__heading">Baca Juga</h2>
            <div className="art-related__list">
              {relatedArticles.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="art-related__item card"
                  onClick={() => handleOpenArticle(rel.id)}
                >
                  <div>
                    <strong>{rel.title}</strong>
                    <span>{rel.badge} · {rel.readMinutes} mnt baca</span>
                  </div>
                  <ArrowRight size={15} color="var(--color-text-tertiary)" aria-hidden="true" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // ---- ARTICLE LIST / FEED VIEW ----
  return (
    <div className="page-content art-page" id="articles-page">
      <header className="art-header animate-fade-in-up">
        <button
          type="button"
          className="art-back-btn"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </button>
        <div className="art-header__text">
          <span className="art-header__badge">
            <BookOpenCheck size={13} aria-hidden="true" />
            Mama · Ayah · Si Kecil
          </span>
          <h1>Artikel &amp; Pengetahuan</h1>
          <p className="art-header__sub tabular-nums">
            Trimester {trimester} · {readCount}/{PREGNANCY_ARTICLES.length} artikel dibaca
            {savedCount > 0 ? ` · ${savedCount} disimpan` : ''}
          </p>
        </div>
      </header>

      {/* Search */}
      <div className="art-search-wrap animate-fade-in-up">
        <Search size={16} className="art-search-icon" aria-hidden="true" />
        <input
          type="search"
          className="art-search-input"
          placeholder="Cari: Braxton Hicks, ayah, imunisasi, kolik, VBAC..."
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          aria-label="Cari artikel pengetahuan kehamilan"
        />
        {query && (
          <button
            type="button"
            className="art-search-clear"
            onClick={() => handleQueryChange('')}
            aria-label="Hapus pencarian"
          >
            <X size={15} aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div className="art-chips" role="tablist" aria-label="Kategori artikel kehamilan">
        {ARTICLE_CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`art-chip ${active ? 'art-chip--active' : ''}`}
              onClick={() => handleCategoryChange(c.id)}
            >
              {c.label}
            </button>
          );
        })}
        <button
          type="button"
          role="tab"
          aria-selected={category === 'saved'}
          className={`art-chip ${category === 'saved' ? 'art-chip--active' : ''}`}
          onClick={() => handleCategoryChange('saved')}
        >
          Tersimpan ({savedCount})
        </button>
      </div>

      {/* Trimester Quick Filter & Result Count */}
      <div className="art-filter-meta">
        <button
          type="button"
          aria-pressed={onlyMyTrimester}
          className={`art-tm-toggle ${onlyMyTrimester ? 'art-tm-toggle--active' : ''}`}
          onClick={handleToggleTrimester}
        >
          <Filter size={13} aria-hidden="true" />
          <span>Sesuai Trimester Saya (TM {trimester})</span>
        </button>
        <span className="art-count-text tabular-nums">
          {filteredArticles.length} artikel{totalPages > 1 ? ` · Hal ${safePage}/${totalPages}` : ''}
        </span>
      </div>

      {/* Articles Feed */}
      <div className="art-list stagger-children">
        {paginatedArticles.map((art) => {
          const isRead = progress.readIds.includes(art.id);
          const isSaved = progress.bookmarkedIds.includes(art.id);
          const fitsTrimester = art.trimesters.includes(trimester);

          return (
            <article
              key={art.id}
              className={`art-card card ${art.featured ? 'art-card--featured' : ''} ${
                isRead ? 'art-card--read' : ''
              }`}
            >
              <div className="art-card__top">
                <div className="art-meta-row">
                  <span className="art-pill art-pill--cat">{art.badge}</span>
                  {fitsTrimester && (
                    <span className="art-pill art-pill--tm">Pas untuk TM {trimester}</span>
                  )}
                  <span className="art-read-time tabular-nums">
                    <Clock size={12} aria-hidden="true" />
                    {art.readMinutes} mnt
                  </span>
                </div>

                <button
                  type="button"
                  className={`art-bookmark-btn ${isSaved ? 'art-bookmark-btn--saved' : ''}`}
                  onClick={(e) => handleToggleBookmark(art.id, e)}
                  aria-pressed={isSaved}
                  aria-label={isSaved ? `Hapus simpanan ${art.title}` : `Simpan ${art.title}`}
                >
                  <Bookmark size={16} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                className="art-card__body-btn"
                onClick={() => handleOpenArticle(art.id)}
              >
                <h2 className="art-card__title">{art.title}</h2>
                <p className="art-card__sub">{art.subtitle}</p>
                <div className="art-card__footer">
                  <span className="art-card__cta">
                    <span>{art.comparisonTable ? 'Baca & Lihat Tabel Perbandingan' : 'Baca Selengkapnya'}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                  {isRead && (
                    <span className="art-read-badge">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Dibaca
                    </span>
                  )}
                </div>
              </button>
            </article>
          );
        })}

        {filteredArticles.length === 0 && (
          <div className="art-empty card">
            <p>
              {category === 'saved'
                ? 'Belum ada artikel yang disimpan. Ketuk ikon pita simpan pada artikel favorit Mama.'
                : `Tidak ditemukan artikel untuk filter "${query || 'pilihan ini'}". Coba matikan filter Trimester atau ganti kata kunci.`}
            </p>
          </div>
        )}
      </div>

      {/* Proper Pagination */}
      <Pagination
        currentPage={safePage}
        totalItems={filteredArticles.length}
        pageSize={ARTICLES_PER_PAGE}
        onPageChange={handlePageChange}
        itemLabel="artikel"
      />
    </div>
  );
}

export default Articles;
