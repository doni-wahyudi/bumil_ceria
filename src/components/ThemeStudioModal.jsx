import { useEffect } from 'react';
import { X, Palette } from 'lucide-react';
import ThemeStudioPanel from './ThemeStudioPanel';
import './ThemeStudioPanel.css';

function ThemeStudioModal({ isOpen, onClose, defaultTab = 'themes' }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="tsm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tsm-title"
      onClick={onClose}
    >
      <div className="tsm-sheet animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
        <div className="tsm-header">
          <div className="tsm-title-wrap">
            <Palette size={20} color="var(--color-primary)" aria-hidden="true" />
            <div>
              <h2 id="tsm-title">Studio Tema &amp; Latar Belakang</h2>
              <p>Ketuk pilihan di bawah untuk langsung melihat perubahan di layar</p>
            </div>
          </div>
          <button
            type="button"
            className="tsm-close"
            onClick={onClose}
            aria-label="Tutup studio tema"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="tsm-body">
          <ThemeStudioPanel defaultTab={defaultTab} compact />
        </div>
      </div>
    </div>
  );
}

export default ThemeStudioModal;
