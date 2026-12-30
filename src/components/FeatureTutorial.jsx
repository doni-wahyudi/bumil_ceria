import { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getTutorialForPath, getTutorialById, GENERAL_FAQ } from '../data/featureTutorials';
import {
  OPEN_TUTORIAL_EVENT,
  hasSeenTutorial,
  markTutorialSeen,
  resetAllTutorials,
} from '../utils/tutorialState';
import './FeatureTutorial.css';

const AUTO_OPEN_DELAY_MS = 750;
const SPOT_PAD = 6;
const EDGE_MARGIN = 12;
const ARROW_GAP = 14;

/**
 * Find the first visible DOM element matching a comma-separated CSS selector list.
 */
function findVisibleTarget(selector) {
  if (!selector || typeof document === 'undefined') return null;
  const parts = selector
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    let nodes = [];
    try {
      nodes = document.querySelectorAll(part);
    } catch {
      continue;
    }
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 4 && rect.height >= 4) {
        const style = window.getComputedStyle(el);
        if (style.visibility !== 'hidden' && style.display !== 'none' && style.opacity !== '0') {
          return el;
        }
      }
    }
  }
  return null;
}

/**
 * Keep only steps whose target element is genuinely visible in the current DOM,
 * so the tour never highlights an unrelated container or misses what it describes.
 */
function resolveVisibleSteps(tutorial) {
  if (!tutorial?.steps?.length) return [];
  const visible = tutorial.steps.filter((step) => !step.target || Boolean(findVisibleTarget(step.target)));
  return visible.length > 0 ? visible : tutorial.steps;
}

/**
 * Compute clamped spotlight rectangle and popover coordinates so nothing clips off-screen.
 */
function computeOverlayGeometry(el, popoverSize) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const popW = Math.min(344, vw - EDGE_MARGIN * 2);
  const popH = popoverSize.height || 210;

  if (!el) {
    return {
      spot: null,
      popover: {
        placement: 'center',
        left: Math.round((vw - popW) / 2),
        top: Math.max(EDGE_MARGIN, Math.round((vh - popH) / 2)),
        width: popW,
        arrowLeft: null,
      },
    };
  }

  const raw = el.getBoundingClientRect();
  const spotLeft = Math.max(4, raw.left - SPOT_PAD);
  const spotRight = Math.min(vw - 4, raw.right + SPOT_PAD);
  const spotTop = Math.max(4, raw.top - SPOT_PAD);
  const spotBottom = Math.min(vh - 4, raw.bottom + SPOT_PAD);
  const spotWidth = Math.max(24, spotRight - spotLeft);
  const spotHeight = Math.max(24, spotBottom - spotTop);

  const targetCenterX = spotLeft + spotWidth / 2;
  const popLeft = Math.max(
    EDGE_MARGIN,
    Math.min(vw - popW - EDGE_MARGIN, Math.round(targetCenterX - popW / 2))
  );
  const arrowLeft = Math.max(24, Math.min(popW - 24, Math.round(targetCenterX - popLeft)));

  const spaceBelow = vh - spotBottom - ARROW_GAP - EDGE_MARGIN;
  const spaceAbove = spotTop - ARROW_GAP - EDGE_MARGIN;

  let placement = 'bottom';
  let popTop = spotBottom + ARROW_GAP;

  if (spaceBelow >= popH) {
    placement = 'bottom';
    popTop = Math.round(spotBottom + ARROW_GAP);
  } else if (spaceAbove >= popH) {
    placement = 'top';
    popTop = Math.round(spotTop - popH - ARROW_GAP);
  } else if (spaceBelow >= spaceAbove && spaceBelow >= 130) {
    placement = 'bottom';
    popTop = Math.round(spotBottom + ARROW_GAP);
  } else if (spaceAbove >= 130) {
    placement = 'top';
    popTop = Math.round(spotTop - popH - ARROW_GAP);
  } else {
    placement = 'pinned';
    popTop = vh - popH - EDGE_MARGIN;
  }

  // Final unconditional clamp so popover header NEVER clips above y=0 or below viewport
  const maxTop = Math.max(EDGE_MARGIN, vh - popH - EDGE_MARGIN);
  popTop = Math.max(EDGE_MARGIN, Math.min(maxTop, popTop));

  return {
    spot: {
      top: Math.round(spotTop),
      left: Math.round(spotLeft),
      width: Math.round(spotWidth),
      height: Math.round(spotHeight),
    },
    popover: {
      placement,
      left: popLeft,
      top: popTop,
      width: popW,
      arrowLeft: placement === 'top' || placement === 'bottom' ? arrowLeft : null,
    },
  };
}

/**
 * Context-aware interactive spotlight coach-mark tour (auto on first visit + "?" trigger)
 * paired with a full FAQ sheet. Adapts automatically to Home role tabs (Mama/Papa/Si Kecil)
 * and inner page tabs across the entire app.
 */
export default function FeatureTutorialHost({ pathname, suppressAutoOpen = false }) {
  const { activeHub } = useApp();
  const contextKey = pathname === '/' ? `/|${activeHub || 'mama'}` : pathname;

  const [session, setSession] = useState(null);
  const [resetDone, setResetDone] = useState(false);
  const [geometry, setGeometry] = useState(null);
  const popoverRef = useRef(null);
  const primaryBtnRef = useRef(null);
  const returnFocusRef = useRef(null);
  const preTourScrollRef = useRef(null);

  const open = Boolean(session && session.contextKey === contextKey);
  const tutorial = open ? getTutorialById(session.tutorialId) : null;
  const mode = open ? session.mode : 'tour'; // 'tour' | 'faq'
  const stepIndex = open ? session.step : 0;
  const steps = open ? session.steps : [];
  const currentStep = steps[stepIndex] || null;

  const launchForCurrentContext = useCallback(
    (requestedMode = 'tour') => {
      const resolved = getTutorialForPath(pathname, activeHub || 'mama', true);
      if (!resolved) return;
      const visibleSteps = resolveVisibleSteps(resolved);
      if (visibleSteps.length === 0) return;
      returnFocusRef.current = document.activeElement;
      preTourScrollRef.current = window.scrollY;
      setSession({
        contextKey,
        tutorialId: resolved.id,
        mode: requestedMode === 'faq' ? 'faq' : 'tour',
        step: 0,
        steps: visibleSteps,
      });
    },
    [pathname, activeHub, contextKey]
  );

  const close = useCallback(() => {
    if (session?.tutorialId) {
      markTutorialSeen(session.tutorialId);
    }
    const savedY = preTourScrollRef.current;
    preTourScrollRef.current = null;
    setSession(null);
    setResetDone(false);
    setGeometry(null);
    if (typeof savedY === 'number') {
      window.scrollTo({ top: savedY, left: 0, behavior: 'smooth' });
    }
    returnFocusRef.current?.focus?.({ preventScroll: true });
  }, [session]);

  // First visit per feature / Home role hub: open spotlight automatically after render settles
  useEffect(() => {
    if (suppressAutoOpen) return undefined;
    const timer = window.setTimeout(() => {
      const resolved = getTutorialForPath(pathname, activeHub || 'mama', true);
      if (!resolved || hasSeenTutorial(resolved.id)) return;
      const visibleSteps = resolveVisibleSteps(resolved);
      // Only auto-launch when at least one real DOM element matches on screen
      const hasAnyTarget = visibleSteps.some((s) => s.target && findVisibleTarget(s.target));
      if (!hasAnyTarget) return;
      returnFocusRef.current = document.activeElement;
      preTourScrollRef.current = window.scrollY;
      setSession({
        contextKey,
        tutorialId: resolved.id,
        mode: 'tour',
        step: 0,
        steps: visibleSteps,
      });
    }, AUTO_OPEN_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [pathname, activeHub, contextKey, suppressAutoOpen]);

  // Manual trigger from "?" button in header or desktop sidebar
  useEffect(() => {
    const onOpen = (e) => {
      launchForCurrentContext(e.detail?.tab === 'faq' ? 'faq' : 'tour');
    };
    window.addEventListener(OPEN_TUTORIAL_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_TUTORIAL_EVENT, onOpen);
  }, [launchForCurrentContext]);

  // Measure target & position spotlight whenever active tour step changes, scrolls, or resizes
  const measureCurrentTarget = useCallback(() => {
    if (!open || mode !== 'tour' || !currentStep) return;
    const el = findVisibleTarget(currentStep.target);
    const popRect = popoverRef.current?.getBoundingClientRect();
    const popSize = {
      width: popRect?.width || 336,
      height: popRect?.height || 210,
    };
    setGeometry(computeOverlayGeometry(el, popSize));
  }, [open, mode, currentStep]);

  // Scroll target element into view when moving to a new step
  useEffect(() => {
    if (!open || mode !== 'tour' || !currentStep) return undefined;
    const el = findVisibleTarget(currentStep.target);
    if (el) {
      const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
        inline: 'nearest',
      });
    }

    const rafId = requestAnimationFrame(measureCurrentTarget);
    const t1 = window.setTimeout(measureCurrentTarget, 140);
    const t2 = window.setTimeout(measureCurrentTarget, 340);
    const t3 = window.setTimeout(measureCurrentTarget, 580);

    window.addEventListener('resize', measureCurrentTarget);
    window.addEventListener('scroll', measureCurrentTarget, true);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener('resize', measureCurrentTarget);
      window.removeEventListener('scroll', measureCurrentTarget, true);
    };
  }, [open, mode, currentStep, measureCurrentTarget]);

  // Re-measure right after popover height settles on step change
  useLayoutEffect(() => {
    if (!open || mode !== 'tour') return;
    measureCurrentTarget();
  }, [open, mode, stepIndex, measureCurrentTarget]);

  // Keyboard navigation (Escape to close, ArrowRight / ArrowLeft during tour)
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        close();
      } else if (mode === 'tour' && e.key === 'ArrowRight') {
        if (stepIndex < steps.length - 1) {
          setSession((s) => (s ? { ...s, step: s.step + 1 } : s));
        }
      } else if (mode === 'tour' && e.key === 'ArrowLeft') {
        if (stepIndex > 0) {
          setSession((s) => (s ? { ...s, step: s.step - 1 } : s));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const prevOverflow = mode === 'faq' ? document.body.style.overflow : null;
    if (mode === 'faq') {
      document.body.style.overflow = 'hidden';
    }

    const rafId = requestAnimationFrame(() => primaryBtnRef.current?.focus({ preventScroll: true }));

    return () => {
      cancelAnimationFrame(rafId);
      if (prevOverflow !== null) {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, mode, stepIndex, steps.length, close]);

  if (!open || !tutorial) return null;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === steps.length - 1;
  const goTo = (next) => setSession((s) => (s ? { ...s, mode: 'tour', step: next } : s));
  const openFaq = () => setSession((s) => (s ? { ...s, mode: 'faq' } : s));

  // Mode 1: Interactive Spotlight Coach-Mark Tour
  if (mode === 'tour' && currentStep) {
    const spot = geometry?.spot || null;
    const pop = geometry?.popover || {
      placement: 'center',
      left: 16,
      top: 120,
      width: Math.min(344, window.innerWidth - 24),
      arrowLeft: null,
    };

    return (
      <div className="ft-tour-layer" role="presentation">
        <div
          className={`ft-click-shield ${!spot ? 'ft-click-shield--dim' : ''}`}
          aria-hidden="true"
        />

        {spot && (
          <div
            className="ft-spotlight"
            style={{
              top: `${spot.top}px`,
              left: `${spot.left}px`,
              width: `${spot.width}px`,
              height: `${spot.height}px`,
            }}
            aria-hidden="true"
          />
        )}

        <div
          ref={popoverRef}
          className={`ft-popover ft-popover--${pop.placement}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ft-step-title"
          style={{
            top: `${pop.top}px`,
            left: `${pop.left}px`,
            width: `${pop.width}px`,
          }}
        >
          {pop.placement === 'bottom' && pop.arrowLeft !== null && (
            <span
              className="ft-arrow ft-arrow--top"
              style={{ left: `${pop.arrowLeft}px` }}
              aria-hidden="true"
            />
          )}
          {pop.placement === 'top' && pop.arrowLeft !== null && (
            <span
              className="ft-arrow ft-arrow--bottom"
              style={{ left: `${pop.arrowLeft}px` }}
              aria-hidden="true"
            />
          )}

          <div className="ft-popover__top">
            <div className="ft-popover__meta">
              <span className="ft-step-pill tabular-nums">
                Langkah {stepIndex + 1}/{steps.length}
              </span>
              <span className="ft-feature-name">{tutorial.title}</span>
            </div>
            <div className="ft-popover__top-actions">
              <button
                type="button"
                className="ft-mini-faq"
                onClick={openFaq}
                aria-label="Buka FAQ fitur ini"
              >
                <BookOpen size={14} aria-hidden="true" />
                <span>FAQ</span>
              </button>
              <button
                type="button"
                className="ft-close ft-close--sm"
                onClick={close}
                aria-label="Tutup tur panduan"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ft-popover__body" aria-live="polite">
            <h2 id="ft-step-title" className="ft-popover__title">
              {currentStep.title}
            </h2>
            <p className="ft-popover__text">{currentStep.body}</p>
          </div>

          <div className="ft-dots ft-dots--compact" aria-hidden="true">
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`ft-dot ${idx === stepIndex ? 'ft-dot--active' : ''}`}
              />
            ))}
          </div>

          <div className="ft-popover__foot">
            {isLast ? (
              <button type="button" className="ft-btn ft-btn--ghost" onClick={openFaq}>
                Lihat FAQ
              </button>
            ) : (
              <button type="button" className="ft-btn ft-btn--ghost" onClick={close}>
                Lewati
              </button>
            )}
            <div className="ft-foot__main">
              {!isFirst && (
                <button
                  type="button"
                  className="ft-btn ft-btn--ghost ft-btn--icon"
                  onClick={() => goTo(stepIndex - 1)}
                  aria-label="Langkah sebelumnya"
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
              )}
              <button
                ref={primaryBtnRef}
                type="button"
                className="ft-btn ft-btn--primary"
                onClick={() => (isLast ? close() : goTo(stepIndex + 1))}
              >
                <span>{isLast ? 'Selesai' : 'Lanjut'}</span>
                {!isLast && <ChevronRight size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mode 2: FAQ Modal Sheet (with 1-tap jump back to Spotlight Tour)
  return (
    <div className="ft-backdrop" onClick={close}>
      <div
        className="ft-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ft-faq-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ft-head">
          <div className="ft-head__text">
            <span className="ft-eyebrow">Bantuan &amp; FAQ</span>
            <h2 id="ft-faq-title" className="ft-title">
              {tutorial.title}
            </h2>
            <p className="ft-head__intro">{tutorial.intro}</p>
          </div>
          <button type="button" className="ft-close" onClick={close} aria-label="Tutup bantuan">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="ft-faq-tour-bar">
          <button
            type="button"
            className="ft-tour-cta"
            onClick={() => launchForCurrentContext('tour')}
          >
            <Sparkles size={16} aria-hidden="true" />
            <span>Mulai Tur Sorotan ({steps.length} langkah)</span>
          </button>
        </div>

        <div className="ft-body ft-body--faq">
          <span className="ft-faq__group">
            <HelpCircle size={13} aria-hidden="true" /> Pertanyaan tentang {tutorial.title}
          </span>
          <ul className="ft-faq">
            {tutorial.faq.map((item) => (
              <li key={item.q}>
                <details className="ft-faq__item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              </li>
            ))}
          </ul>

          <span className="ft-faq__group">Pertanyaan Umum</span>
          <ul className="ft-faq">
            {GENERAL_FAQ.map((item) => (
              <li key={item.q}>
                <details className="ft-faq__item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="ft-reset"
            onClick={() => {
              resetAllTutorials();
              setResetDone(true);
            }}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>
              {resetDone
                ? 'Berhasil. Tur sorotan akan muncul otomatis lagi saat membuka fitur.'
                : 'Reset: tampilkan ulang tur otomatis di semua fitur'}
            </span>
          </button>
        </div>

        <div className="ft-foot">
          <button type="button" className="ft-btn ft-btn--ghost" onClick={() => launchForCurrentContext('tour')}>
            Ulangi Tur
          </button>
          <div className="ft-foot__main">
            <button
              ref={primaryBtnRef}
              type="button"
              className="ft-btn ft-btn--primary"
              onClick={close}
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
