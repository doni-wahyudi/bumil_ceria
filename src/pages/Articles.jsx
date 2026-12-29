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
import './Articles.css';

function Articles() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { profile, pregnancyData } = useApp();
  const trimester = pregnancyData?.trimester?.number || 1;

  const [category, setCategory] = useState('all'); // 'all' | 'saved' | category id
  const [query, setQuery] = useState('');
  const [progress, setProgress] = useState({ readIds: [], bookmarkedIds: [] });

  const activeArticleId = searchParams.get('id');
  const activeArticle = useMemo(
    () => PREGNANCY_ARTICLES.find((a) => a.id === activeArticleId) || null,
    [activeArticleId],
  );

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

  const handleOpenArticle = (id) => {
    hapticTap();
    setSearchParams({ id });
  };

  const handleCloseArticle = () => {
    hapticTap();
    setSearchParams({});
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
      if (!q) return true;
      const haystack = `${a.title} ${a.subtitle} ${a.summary} ${a.keywords || ''}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query, progress.bookmarkedIds]);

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
            <p>{activeArticle.summary}</p>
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
                          {cell}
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
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>
            </section>
          ))}

          {activeArticle.whenToGoER && (
            <div className="art-alert-box" role="note">
              <AlertTriangle size={18} className="art-alert-icon" aria-hidden="true" />
              <div>
                <strong>Kapan Harus Segera ke Dokter / IGD?</strong>
                <p>{activeArticle.whenToGoER}</p>
              </div>
            </div>
          )}

          <p className="art-disclaimer">
            Disusun sebagai edukasi umum merujuk Buku KIA Kemenkes RI, POGI &amp; ACOG — bukan pengganti pemeriksaan langsung bidan atau dokter Sp.OG.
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
            Ensiklopedia &amp; Artikel
          </span>
          <h1>Pengetahuan Kehamilan</h1>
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
          placeholder="Cari: Braxton Hicks, ketuban, USG, TTD, baby blues..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Cari artikel pengetahuan kehamilan"
        />
        {query && (
          <button
            type="button"
            className="art-search-clear"
            onClick={() => setQuery('')}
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
              onClick={() => setCategory(c.id)}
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
          onClick={() => setCategory('saved')}
        >
          Tersimpan ({savedCount})
        </button>
      </div>

      {/* Articles Feed */}
      <div className="art-list stagger-children">
        {filteredArticles.map((art) => {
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
                : `Tidak ditemukan artikel untuk "${query}".`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Articles;
