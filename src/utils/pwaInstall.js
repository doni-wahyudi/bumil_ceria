import { useState, useEffect, useCallback } from 'react';

let deferredInstallPrompt = null;
let initialized = false;
const listeners = new Set();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

export function isRunningStandalone() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)')?.matches === true ||
    window.navigator?.standalone === true
  );
}

export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/.test(ua);
  const iPadOS = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return iOS || iPadOS;
}

export function initPwaInstallListener() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    try {
      localStorage.setItem('bumilceria_pwa_installed', 'true');
    } catch {
      // ignore storage errors
    }
    notifyListeners();
  });
}

export function usePwaInstall() {
  const [installed, setInstalled] = useState(() => isRunningStandalone());
  const [canPromptNative, setCanPromptNative] = useState(() => Boolean(deferredInstallPrompt));
  const ios = isIOSDevice();

  useEffect(() => {
    initPwaInstallListener();

    const sync = () => {
      setInstalled(isRunningStandalone());
      setCanPromptNative(Boolean(deferredInstallPrompt));
    };

    listeners.add(sync);

    const mql = window.matchMedia?.('(display-mode: standalone)');
    const onDisplayChange = () => sync();
    mql?.addEventListener?.('change', onDisplayChange);

    return () => {
      listeners.delete(sync);
      mql?.removeEventListener?.('change', onDisplayChange);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (!deferredInstallPrompt) {
      return { outcome: 'unavailable' };
    }
    const promptEvent = deferredInstallPrompt;
    promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    deferredInstallPrompt = null;
    notifyListeners();
    if (choice?.outcome === 'accepted') {
      setInstalled(true);
    }
    return { outcome: choice?.outcome || 'dismissed' };
  }, []);

  return {
    isInstalled: installed,
    canPromptNative,
    isIOS: ios,
    triggerInstall,
  };
}
