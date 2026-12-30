import { ChevronLeft, ChevronRight } from 'lucide-react';
import './Pagination.css';

/**
 * Compute compact page tokens with ellipsis so mobile viewports stay clean.
 * Always shows page 1, last page, current page, and ±1 neighbors.
 */
function buildPageTokens(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const tokens = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) tokens.push('ellipsis-start');
  for (let p = start; p <= end; p += 1) {
    tokens.push(p);
  }
  if (end < totalPages - 1) tokens.push('ellipsis-end');
  tokens.push(totalPages);
  return tokens;
}

function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel = 'item',
  className = '',
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0 || totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIdx = (safePage - 1) * pageSize + 1;
  const endIdx = Math.min(totalItems, safePage * pageSize);
  const tokens = buildPageTokens(safePage, totalPages);

  const go = (page) => {
    const next = Math.min(Math.max(1, page), totalPages);
    if (next === safePage) return;
    onPageChange(next);
  };

  return (
    <nav
      className={`pg-wrap ${className}`.trim()}
      aria-label={`Navigasi halaman ${itemLabel}`}
    >
      <p className="pg-summary tabular-nums" aria-live="polite">
        Menampilkan <strong>{startIdx}–{endIdx}</strong> dari <strong>{totalItems}</strong> {itemLabel} · Hal {safePage}/{totalPages}
      </p>

      <div className="pg-controls">
        <button
          type="button"
          className="pg-btn pg-btn--nav"
          onClick={() => go(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Halaman sebelumnya"
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span className="pg-nav-label">Sebelumnya</span>
        </button>

        <div className="pg-pages">
          {tokens.map((token) => {
            if (typeof token === 'string') {
              return (
                <span key={token} className="pg-ellipsis" aria-hidden="true">
                  …
                </span>
              );
            }
            const active = token === safePage;
            return (
              <button
                key={token}
                type="button"
                className={`pg-btn pg-btn--num tabular-nums ${active ? 'pg-btn--active' : ''}`}
                onClick={() => go(token)}
                aria-current={active ? 'page' : undefined}
                aria-label={`Halaman ${token}`}
              >
                {token}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="pg-btn pg-btn--nav"
          onClick={() => go(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Halaman berikutnya"
        >
          <span className="pg-nav-label">Berikutnya</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}

export default Pagination;
