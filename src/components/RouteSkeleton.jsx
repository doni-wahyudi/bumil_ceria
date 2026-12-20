import './RouteSkeleton.css';

/**
 * Soft shimmer skeleton placeholder shown while lazy-loaded pages mount.
 */
export default function RouteSkeleton() {
  return (
    <div className="page-content rs-wrap" role="status" aria-live="polite" aria-label="Memuat halaman">
      <div className="rs-head">
        <div className="rs-line rs-line--sm rs-shimmer" />
        <div className="rs-line rs-line--lg rs-shimmer" />
      </div>
      <div className="rs-card card">
        <div className="rs-line rs-line--md rs-shimmer" />
        <div className="rs-line rs-line--full rs-shimmer" />
        <div className="rs-line rs-line--short rs-shimmer" />
      </div>
      <div className="rs-grid">
        <div className="rs-tile card rs-shimmer" />
        <div className="rs-tile card rs-shimmer" />
      </div>
      <div className="rs-card card">
        <div className="rs-line rs-line--md rs-shimmer" />
        <div className="rs-line rs-line--full rs-shimmer" />
      </div>
    </div>
  );
}
