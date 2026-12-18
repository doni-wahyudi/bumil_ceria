const SEEN_KEY = 'bumilceria_tutorials_seen_v1';

export const OPEN_TUTORIAL_EVENT = 'bumilceria:open-tutorial';

function readSeen() {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function hasSeenTutorial(id) {
  return Boolean(readSeen()[id]);
}

export function markTutorialSeen(id) {
  try {
    const seen = readSeen();
    seen[id] = true;
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    /* storage unavailable: tutorial may show again, which is harmless */
  }
}

export function resetAllTutorials() {
  try {
    localStorage.removeItem(SEEN_KEY);
  } catch {
    /* nothing to reset */
  }
}

export function openTutorial(tab = 'steps') {
  window.dispatchEvent(new CustomEvent(OPEN_TUTORIAL_EVENT, { detail: { tab } }));
}
