import { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  BookOpen,
  ArrowRight,
} from 'lucide-react';
import { getDuasForTrimester } from '../data/islamicGuideData';
import './HomeDuaCard.css';

function HomeDuaCard({ currentWeek = 1, trimesterNumber = 1, onOpenAll }) {
  const orderedDuas = getDuasForTrimester(trimesterNumber);
  const [selection, setSelection] = useState({ key: `${trimesterNumber}-${currentWeek}`, idx: 0 });
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const selectionKey = `${trimesterNumber}-${currentWeek}`;
  const duaIdx = selection.key === selectionKey ? selection.idx : 0;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentDua = orderedDuas[duaIdx] || orderedDuas[0];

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

  return (
    <section className="home-dua-card card animate-fade-in-up" aria-label="Doa kehamilan pilihan hari ini">
      <div className="home-dua-header">
        <div className="home-dua-badge">
          <Sparkles size={14} aria-hidden="true" />
          <span>{currentDua.stageLabel || `Doa Trimester ${trimesterNumber}`}</span>
        </div>

        <div className="home-dua-controls">
          <button
            type="button"
            className="home-dua-nav-btn"
            onClick={handlePrev}
            aria-label="Doa sebelumnya"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span className="home-dua-counter" aria-live="polite">
            {duaIdx + 1}/{orderedDuas.length}
          </span>
          <button
            type="button"
            className="home-dua-nav-btn"
            onClick={handleNext}
            aria-label="Doa berikutnya"
          >
            <ChevronRight size={18} aria-hidden="true" />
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
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span>{copied ? 'Doa Tersalin' : 'Salin Doa'}</span>
        </button>

        <button
          type="button"
          className="home-dua-all-btn"
          onClick={() => onOpenAll('/islamic-companion?duas=1')}
        >
          <BookOpen size={15} aria-hidden="true" />
          <span>Semua Doa &amp; Murottal</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export default HomeDuaCard;
