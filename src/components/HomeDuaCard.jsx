import { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { getDuasForRole } from '../data/islamicGuideData';
import './HomeDuaCard.css';

function HomeDuaCard({ currentWeek = 1, trimesterNumber = 1, role = 'mama', onOpenAll }) {
  const orderedDuas = getDuasForRole(role, trimesterNumber);
  const selectionKey = `${role}-${trimesterNumber}-${currentWeek}`;
  const [selection, setSelection] = useState({ key: selectionKey, idx: 0 });
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const duaIdx = selection.key === selectionKey ? selection.idx : 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentDua = orderedDuas[duaIdx] || orderedDuas[0];
  if (!currentDua) return null;

  const handlePrev = () => {
    setSelection({
      key: selectionKey,
      idx: (duaIdx - 1 + orderedDuas.length) % orderedDuas.length,
    });
    setCopied(false);
  };

  const handleNext = () => {
    setSelection({
      key: selectionKey,
      idx: (duaIdx + 1) % orderedDuas.length,
    });
    setCopied(false);
  };

  const handleCopy = async () => {
    const text = `${currentDua.title}\n\n${currentDua.arabic}\n${currentDua.latin}\nArtinya: "${currentDua.translation}"`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard blocked in restricted context; ignore gracefully
    }
  };

  const roleLabel = role === 'papa' ? 'Ayat & Doa Pilihan Papa' : 'Ayat & Doa Pilihan Mama';

  return (
    <section
      className={`home-dua-card home-dua-card--${role} card`}
      aria-label={roleLabel}
    >
      <div className="home-dua-header">
        <div className="home-dua-badge">
          <BookOpen size={14} aria-hidden="true" />
          <span>{roleLabel}</span>
        </div>

        <div className="home-dua-controls">
          <button
            type="button"
            className="home-dua-nav-btn"
            onClick={handlePrev}
            aria-label="Doa sebelumnya"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <span className="home-dua-counter tabular-nums" aria-live="polite">
            {duaIdx + 1}/{orderedDuas.length}
          </span>
          <button
            type="button"
            className="home-dua-nav-btn"
            onClick={handleNext}
            aria-label="Doa berikutnya"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>

      <h3 className="home-dua-title">{currentDua.title}</h3>

      <p className="home-dua-arabic" dir="rtl" lang="ar">
        {currentDua.arabic}
      </p>

      <p className="home-dua-latin">{currentDua.latin}</p>
      <p className="home-dua-trans">&ldquo;{currentDua.translation}&rdquo;</p>

      <div className="home-dua-footer">
        <button
          type="button"
          className={`home-dua-copy-btn ${copied ? 'home-dua-copy-btn--done' : ''}`}
          onClick={handleCopy}
        >
          {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
          <span>{copied ? 'Tersalin' : 'Salin'}</span>
        </button>

        <button
          type="button"
          className="home-dua-all-btn"
          onClick={() => onOpenAll('/islamic-companion?duas=1')}
        >
          <span>Semua Doa</span>
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default HomeDuaCard;
