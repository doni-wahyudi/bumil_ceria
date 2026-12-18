import { useState, useEffect } from 'react';
import { Pause, Play } from 'lucide-react';
import './VisualGuideMedia.css';

function getReducedMotionPreference() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Renders either an interactive looping GIF (with Pause/Still toggle + prefers-reduced-motion
 * support per WCAG/R-39) or a static storybook illustration with locked aspect dimensions.
 */
function VisualGuideMedia({
  gifSrc = '',
  stillSrc = '',
  alt = '',
  className = '',
  stillWidth = 800,
  stillHeight = 600,
  gifWidth = 640,
  gifHeight = 360,
}) {
  const baseUrl = import.meta.env.BASE_URL;
  const hasGif = Boolean(gifSrc);
  const [paused, setPaused] = useState(() => (hasGif ? getReducedMotionPreference() : true));

  useEffect(() => {
    if (!hasGif || typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      if (e.matches) setPaused(true);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [hasGif]);

  const showGif = hasGif && !paused;
  const activeRelPath = showGif ? gifSrc : stillSrc || gifSrc;
  if (!activeRelPath) return null;

  const width = showGif ? gifWidth : stillWidth;
  const height = showGif ? gifHeight : stillHeight;

  return (
    <div className={`vgm-wrap ${className}`.trim()}>
      <img
        src={`${baseUrl}${activeRelPath}`}
        alt={alt}
        width={width}
        height={height}
        className="vgm-img"
      />
      {hasGif && stillSrc && (
        <button
          type="button"
          className="vgm-toggle"
          onClick={(e) => {
            e.stopPropagation();
            setPaused((prev) => !prev);
          }}
          aria-pressed={!paused}
          aria-label={paused ? 'Putar animasi gerakan' : 'Jeda animasi gerakan'}
        >
          {paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}
          <span>{paused ? 'Putar' : 'Jeda'}</span>
        </button>
      )}
    </div>
  );
}

export default VisualGuideMedia;
