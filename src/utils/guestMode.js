/**
 * Guest Mode ("Mode Tamu") gating utility.
 *
 * Production users must sign in / register with a real account so cloud sync,
 * trial tracking, and subscriptions work reliably.
 *
 * For development & QA testing, Mode Tamu stays accessible automatically on:
 *  - Vite dev server (`import.meta.env.DEV`)
 *  - Local preview hosts (`localhost`, `127.0.0.1`, `::1`, `*.local`)
 *  - Explicit env flag (`VITE_ENABLE_GUEST_MODE=true`)
 *  - Explicit QA query param (`?guest=1` or `?test_guest=1`), scoped to the current browser tab via sessionStorage
 */

export const GUEST_SESSION_KEY = 'bumpbuddy_guest_session';
const GUEST_TEST_UNLOCK_KEY = 'sahabat_bumil_guest_test_unlocked';

function isLocalTestHost() {
  if (typeof window === 'undefined') return false;
  const host = (window.location.hostname || '').toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local')
  );
}

function checkAndPersistQueryUnlock() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    const paramVal = params.get('guest') ?? params.get('test_guest');
    if (paramVal === '1' || paramVal === 'true') {
      sessionStorage.setItem(GUEST_TEST_UNLOCK_KEY, '1');
      return true;
    }
    if (paramVal === '0' || paramVal === 'false') {
      sessionStorage.removeItem(GUEST_TEST_UNLOCK_KEY);
      localStorage.removeItem(GUEST_SESSION_KEY);
      return false;
    }
    return sessionStorage.getItem(GUEST_TEST_UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
}

export function isGuestModeAllowed() {
  if (import.meta.env.DEV) return true;
  if (import.meta.env.VITE_ENABLE_GUEST_MODE === 'true') return true;
  if (isLocalTestHost()) return true;
  if (checkAndPersistQueryUnlock()) return true;
  return false;
}

export function isActiveGuestSession() {
  if (typeof window === 'undefined') return false;
  if (!isGuestModeAllowed()) {
    try {
      localStorage.removeItem(GUEST_SESSION_KEY);
    } catch {
      // Ignore storage restrictions
    }
    return false;
  }
  try {
    return localStorage.getItem(GUEST_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}
