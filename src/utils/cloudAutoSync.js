/**
 * Lightweight debounced cloud auto-sync & pending-changes tracker.
 * Only runs when user is authenticated with Supabase (never in guest/offline mode).
 */

const AUTO_SYNC_KEY = 'sahabat_bumil_auto_sync_v1';
const PENDING_KEY = 'sahabat_bumil_cloud_pending_v1';
export const CLOUD_SYNC_STATE_EVENT = 'sahabat:cloud-sync-state';

let debounceTimer = null;
let inFlight = false;
let lastErrorMsg = '';
let registeredUploader = null;

function emitState() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CLOUD_SYNC_STATE_EVENT, { detail: getAutoSyncState() }));
  }
}

export function registerCloudUploader(fn) {
  registeredUploader = fn;
}

export function isAutoSyncEnabled() {
  try {
    const raw = localStorage.getItem(AUTO_SYNC_KEY);
    if (raw === null) return true; // Enabled by default for logged-in accounts
    return raw === 'true';
  } catch {
    return true;
  }
}

export function setAutoSyncEnabled(enabled) {
  try {
    localStorage.setItem(AUTO_SYNC_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage restrictions
  }
  if (enabled && hasPendingCloudChanges()) {
    scheduleAutoSync(1200);
  }
  emitState();
}

export function hasPendingCloudChanges() {
  try {
    return localStorage.getItem(PENDING_KEY) === '1';
  } catch {
    return false;
  }
}

export function clearPendingCloudChanges() {
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch {
    // Ignore storage restrictions
  }
  lastErrorMsg = '';
  emitState();
}

export function getAutoSyncState() {
  return {
    enabled: isAutoSyncEnabled(),
    pending: hasPendingCloudChanges(),
    syncing: inFlight,
    lastError: lastErrorMsg,
  };
}

export async function runAutoSyncNow() {
  if (inFlight || !registeredUploader) return { success: false, skipped: true };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { success: false, offline: true };
  }
  inFlight = true;
  lastErrorMsg = '';
  emitState();

  try {
    const res = await registeredUploader();
    if (res?.success) {
      clearPendingCloudChanges();
    } else if (res?.message && !res.message.includes('belum masuk')) {
      lastErrorMsg = res.message;
    }
    return res;
  } catch (err) {
    lastErrorMsg = err?.message || 'Sinkronisasi tertunda';
    return { success: false, message: lastErrorMsg };
  } finally {
    inFlight = false;
    emitState();
  }
}

export function scheduleAutoSync(delayMs = 3800) {
  if (typeof window === 'undefined') return;
  if (debounceTimer) window.clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(() => {
    debounceTimer = null;
    if (isAutoSyncEnabled() && hasPendingCloudChanges()) {
      runAutoSyncNow();
    }
  }, delayMs);
}

export function markCloudDataDirty() {
  try {
    localStorage.setItem(PENDING_KEY, '1');
  } catch {
    // Ignore storage restrictions
  }
  emitState();
  if (isAutoSyncEnabled()) {
    scheduleAutoSync(3800);
  }
}

// Automatically flush pending edits once network comes back online
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (isAutoSyncEnabled() && hasPendingCloudChanges()) {
      scheduleAutoSync(1500);
    }
  });
}
