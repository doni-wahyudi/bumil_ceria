/**
 * Gentle haptic feedback helpers for Android / supported touch devices.
 * Respects prefers-reduced-motion and safely no-ops where Vibration API is unavailable.
 */

function canVibrate() {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return false;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

export function hapticTap() {
  if (!canVibrate()) return;
  try {
    navigator.vibrate(10);
  } catch {
    // Ignore vibration permission errors
  }
}

export function hapticSuccess() {
  if (!canVibrate()) return;
  try {
    navigator.vibrate([14, 42, 22]);
  } catch {
    // Ignore vibration permission errors
  }
}
