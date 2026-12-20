/**
 * Shared localStorage helpers for saved favorite baby names per pregnancy.
 */

export const BABY_NAMES_UPDATED_EVENT = 'bumpbuddy:baby-names-updated';

export function getSavedBabyNamesKey(pregnancyId) {
  return `bumilceria_baby_names_${pregnancyId || 'default'}`;
}

export function loadSavedBabyNames(pregnancyId) {
  try {
    const raw = localStorage.getItem(getSavedBabyNamesKey(pregnancyId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveBabyNamesList(pregnancyId, list) {
  try {
    const safeList = Array.isArray(list) ? list : [];
    localStorage.setItem(getSavedBabyNamesKey(pregnancyId), JSON.stringify(safeList));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(BABY_NAMES_UPDATED_EVENT, { detail: { pregnancyId } }));
    }
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function isBabyNameSaved(list, fullName) {
  const target = String(fullName || '').trim().toLowerCase();
  if (!target || !Array.isArray(list)) return false;
  return list.some((item) => String(item.fullName || '').trim().toLowerCase() === target);
}

export function toggleBabyNameFavorite(pregnancyId, entry) {
  const current = loadSavedBabyNames(pregnancyId);
  const cleanName = String(entry?.fullName || '').trim();
  if (!cleanName) return current;

  if (isBabyNameSaved(current, cleanName)) {
    const next = current.filter(
      (item) => String(item.fullName || '').trim().toLowerCase() !== cleanName.toLowerCase(),
    );
    saveBabyNamesList(pregnancyId, next);
    return next;
  }

  const next = [
    {
      id: `fav-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: cleanName,
      meaningSummary: entry.meaningSummary || '',
      gender: entry.gender || 'unisex',
      nickname: entry.nickname || cleanName.split(/\s+/)[0],
      tag: 'both',
    },
    ...current,
  ];
  saveBabyNamesList(pregnancyId, next);
  return next;
}
