import { useState, useEffect } from 'react';
import { WifiOff, Wifi, RefreshCw } from 'lucide-react';
import './PwaStatusBanner.css';

function PwaStatusBanner() {
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const [justReconnected, setJustReconnected] = useState(false);
  const [updateWaiting, setUpdateWaiting] = useState(false);

  useEffect(() => {
    let reconnectTimer = null;

    const onOffline = () => {
      setIsOffline(true);
      setJustReconnected(false);
    };

    const onOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(() => setJustReconnected(false), 3500);
    };

    const onSwUpdate = () => {
      setUpdateWaiting(true);
    };

    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    window.addEventListener('bumil:sw-update-available', onSwUpdate);

    return () => {
      if (reconnectTimer) clearTimeout(reconnectTimer);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('bumil:sw-update-available', onSwUpdate);
    };
  }, []);

  const handleReloadUpdate = async () => {
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.();
      if (reg?.waiting) {
        reg.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    } catch {
      // fallback to reload
    }
    window.location.reload();
  };

  if (!isOffline && !justReconnected && !updateWaiting) return null;

  return (
    <div className="pwa-status-stack" role="status" aria-live="polite">
      {isOffline && (
        <div className="pwa-status-bar pwa-status-bar--offline">
          <WifiOff size={15} aria-hidden="true" />
          <span>Mode Offline aktif · Tenang ya Ma, semua catatan tetap tersimpan aman di perangkat ini.</span>
        </div>
      )}

      {!isOffline && justReconnected && (
        <div className="pwa-status-bar pwa-status-bar--online">
          <Wifi size={15} aria-hidden="true" />
          <span>Kembali terhubung ke internet!</span>
        </div>
      )}

      {updateWaiting && (
        <div className="pwa-status-bar pwa-status-bar--update">
          <RefreshCw size={15} aria-hidden="true" />
          <span>Versi terbaru Sahabat Bumil sudah siap dipakai.</span>
          <button
            type="button"
            className="pwa-status-reload-btn"
            onClick={handleReloadUpdate}
          >
            Muat Ulang
          </button>
        </div>
      )}
    </div>
  );
}

export default PwaStatusBanner;
