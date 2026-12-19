import { useState } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';
import { usePwaInstall } from '../utils/pwaInstall';
import './PWAInstallPrompt.css';

export default function PWAInstallPrompt({ hasMiniPlayer = false, hasBottomNav = true }) {
  const { isInstalled, canPromptNative, isIOS, triggerInstall } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return Boolean(
        localStorage.getItem('bumilceria_pwa_dismissed') ||
          sessionStorage.getItem('bumilceria_pwa_dismissed'),
      );
    } catch {
      return false;
    }
  });
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || dismissed) return null;
  if (!canPromptNative && !isIOS) return null;

  const handleInstall = async () => {
    if (canPromptNative) {
      const { outcome } = await triggerInstall();
      if (outcome === 'accepted') {
        setDismissed(true);
        try {
          localStorage.setItem('bumilceria_pwa_dismissed', 'true');
        } catch {
          // ignore
        }
      }
      return;
    }
    if (isIOS) {
      setShowIOSGuide((prev) => !prev);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('bumilceria_pwa_dismissed', 'true');
      localStorage.setItem('bumilceria_pwa_dismissed', 'true');
    } catch {
      // ignore
    }
  };

  return (
    <aside
      className={`pwa-prompt-banner card ${hasMiniPlayer ? 'pwa-prompt-banner--lifted' : ''} ${!hasBottomNav ? 'pwa-prompt-banner--subpage' : ''}`}
      role="region"
      aria-label="Pasang aplikasi Sahabat Bumil"
    >
      <div className="pwa-prompt-icon" aria-hidden="true">
        <Smartphone size={20} />
      </div>
      <div className="pwa-prompt-content">
        <strong>Pasang Sahabat Bumil di Layar Utama</strong>
        <p className="text-xs text-secondary">
          {showIOSGuide
            ? 'Ketuk ikon Bagikan (Share) di bawah Safari, lalu pilih "Tambahkan ke Layar Utama" ya Ma.'
            : 'Buka lebih cepat seperti aplikasi di HP Mama & Papa, nyaman dipakai kapan saja.'}
        </p>
      </div>
      <div className="pwa-prompt-actions">
        <button
          type="button"
          className="btn btn-primary pwa-btn-install"
          onClick={handleInstall}
        >
          {canPromptNative ? (
            <>
              <Download size={14} aria-hidden="true" /> Pasang
            </>
          ) : (
            <>
              <Share size={14} aria-hidden="true" /> {showIOSGuide ? 'Tutup Cara' : 'Cara Pasang'}
            </>
          )}
        </button>
        <button
          type="button"
          className="pwa-btn-close"
          onClick={handleDismiss}
          aria-label="Tutup banner pasang aplikasi"
          title="Tutup"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
