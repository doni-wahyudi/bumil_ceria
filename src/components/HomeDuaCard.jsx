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
import { PREGNANCY_DUAS } from '../data/islamicGuideData';
import './HomeDuaCard.css';

function HomeDuaCard({ currentWeek = 1, onOpenAll }) {
  const defaultIdx = Math.max(0, (currentWeek || 1) - 1) % PREGNANCY_DUAS.length;
  const [selection, setSelection] = useState({ week: currentWeek, idx: defaultIdx });
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const duaIdx = selection.week === currentWeek ? selection.idx : defaultIdx;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const currentDua = PREGNANCY_DUAS[duaIdx] || PREGNANCY_DUAS[0];

  const handlePrev = () => {
    setSelection({
      week: currentWeek,
      idx: (duaIdx - 1 + PREGNANCY_DUAS.length) % PREGNANCY_DUAS.length,
    });
    setCopied(false);
  };

  const handleNext = () => {
    setSelection({
      week: currentWeek,
      idx: (duaIdx + 1) % PREGNANCY_DUAS.length,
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
          <span>Doa Pilihan Hari Ini</span>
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
            {duaIdx + 1}/{PREGNANCY_DUAS.length}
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
