const NOTIFIED_KEY = 'bumpbuddy_supplement_notified';

export function isNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission() {
  return isNotificationSupported() ? Notification.permission : 'unsupported';
}

export async function requestNotificationPermission() {
  if (!isNotificationSupported()) return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

function readNotified(dateStr) {
  try {
    const raw = JSON.parse(localStorage.getItem(NOTIFIED_KEY) || '{}');
    return raw.date === dateStr && Array.isArray(raw.ids) ? raw.ids : [];
  } catch {
    return [];
  }
}

export function hasBeenNotified(dateStr, id) {
  return readNotified(dateStr).includes(id);
}

export function markNotified(dateStr, id) {
  const ids = readNotified(dateStr);
  if (!ids.includes(id)) ids.push(id);
  try {
    localStorage.setItem(NOTIFIED_KEY, JSON.stringify({ date: dateStr, ids }));
  } catch {
    // storage full or blocked; the in-app toast still works
  }
}

/**
 * Show a system notification. Prefers the service worker so it works while the tab is in the
 * background on mobile. Silent no-op when permission is not granted.
 */
export async function showSupplementNotification({ id, title, body, route = 'supplements' }) {
  if (getNotificationPermission() !== 'granted') return false;
  const cleanRoute = String(route || '').replace(/^\//, '');
  const options = {
    body,
    tag: `sahabatbumil-${id}`,
    icon: `${import.meta.env.BASE_URL}logo.jpg`,
    badge: `${import.meta.env.BASE_URL}sahabat-bumil-favicon-32.png`,
    data: { url: `${import.meta.env.BASE_URL}${cleanRoute}` },
  };
  try {
    const registration = await navigator.serviceWorker?.getRegistration?.();
    if (registration?.showNotification) {
      await registration.showNotification(title, options);
      return true;
    }
    new Notification(title, options);
    return true;
  } catch {
    return false;
  }
}
