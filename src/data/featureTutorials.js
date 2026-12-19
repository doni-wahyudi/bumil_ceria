import { CORE_TUTORIALS } from './tutorials/coreTutorials.js';
import { HEALTH_TUTORIALS } from './tutorials/healthTutorials.js';
import { GUIDE_TUTORIALS } from './tutorials/guideTutorials.js';
import { CARE_TUTORIALS } from './tutorials/careTutorials.js';
import { PREP_TUTORIALS } from './tutorials/prepTutorials.js';

export const FEATURE_TUTORIALS = {
  ...CORE_TUTORIALS,
  ...HEALTH_TUTORIALS,
  ...GUIDE_TUTORIALS,
  ...CARE_TUTORIALS,
  ...PREP_TUTORIALS,
};

export const GENERAL_FAQ = [
  {
    q: 'Apakah informasi dan label di aplikasi ini menggantikan dokter?',
    a: 'Tidak. Semua materi, skor, grafik, dan label di Sahabat Bumil adalah pendamping informasi pribadi berdasarkan Buku KIA dan rujukan kehamilan, bukan diagnosis medis. Selalu konfirmasi dengan dokter Sp.OG atau bidan.',
  },
  {
    q: 'Di mana data kehamilan saya disimpan?',
    a: 'Semua catatan disimpan lokal di perangkat ini agar bisa dipakai offline. Bila Mama masuk dengan akun, data inti bisa dicadangkan dan disinkronkan lewat menu Profil.',
  },
  {
    q: 'Bagaimana cara memunculkan ulang tur sorotan atau FAQ?',
    a: 'Ketuk ikon tanda tanya (?) di bar atas (atau tombol Panduan & FAQ di panel kiri pada layar besar) kapan saja. Tur otomatis menyesuaikan tab atau peran yang sedang aktif.',
  },
];

function domMatches(selector) {
  if (typeof document === 'undefined') return false;
  try {
    return Boolean(document.querySelector(selector));
  } catch {
    return false;
  }
}

/**
 * Resolve the exact tutorial ID for the current route, active role hub, and active inner tab.
 */
export function resolveTutorialId(pathname, activeHub = 'mama', inspectDom = true) {
  if (!pathname || pathname === '/') {
    if (activeHub === 'papa') return 'home:papa';
    if (activeHub === 'baby') return 'home:baby';
    return 'home:mama';
  }

  const cleanId = pathname.replace(/^\/+/, '').split('/')[0];

  if (inspectDom && typeof document !== 'undefined') {
    if (cleanId === 'checklist' && domMatches('.checklist-subtab-btn:nth-child(2).checklist-subtab-btn--active')) {
      return 'hospital-bag';
    }
    if (cleanId === 'timeline' && domMatches('.timeline-tab:nth-child(2).timeline-tab--active')) {
      return 'timeline:usg';
    }
    if (cleanId === 'doctor-notes' || cleanId === 'usg-tracker' || cleanId === 'maternal-vitals') {
      if (domMatches('.dn-tab-btn:nth-child(1).dn-tab-btn--active')) return 'usg-tracker';
      if (domMatches('.dn-tab-btn:nth-child(2).dn-tab-btn--active')) return 'maternal-vitals';
      if (domMatches('.dn-tab-btn:nth-child(3).dn-tab-btn--active')) return 'doctor-notes:guide';
      if (domMatches('.dn-tab-btn:nth-child(4).dn-tab-btn--active')) return 'doctor-notes:questions';
    }
    if (cleanId === 'supplements') {
      if (domMatches('#sp-tab-stok[aria-selected="true"]')) return 'supplements:stok';
      if (domMatches('#sp-tab-komposisi[aria-selected="true"]')) return 'supplements:komposisi';
      if (domMatches('#sp-tab-panduan[aria-selected="true"]')) return 'supplements:panduan';
    }
    if (cleanId === 'labor-tools' && domMatches('.lt-tab-btn:nth-child(2).lt-tab-btn--active')) {
      return 'labor-tools:contraction';
    }
    if (cleanId === 'islamic-companion') {
      if (domMatches('.ic-tab-btn:nth-child(2).ic-tab-btn--active')) return 'islamic-companion:library';
      if (domMatches('.ic-tab-btn:nth-child(3).ic-tab-btn--active')) return 'islamic-companion:journal';
    }
    if (cleanId === 'postpartum') {
      if (domMatches('.pp-tab:nth-child(2).pp-tab--active')) return 'postpartum:feeding';
      if (domMatches('.pp-tab:nth-child(3).pp-tab--active')) return 'postpartum:immunization';
    }
    if (cleanId === 'baby-names') {
      if (domMatches('.bn-tab:nth-child(3).bn-tab--active')) return 'baby-names:rangkai';
      if (domMatches('.bn-tab:nth-child(4).bn-tab--active')) return 'baby-names:favorit';
    }
  }

  return cleanId;
}

export function getTutorialById(id) {
  const entry = FEATURE_TUTORIALS[id];
  if (!entry) return null;
  return { id, ...entry };
}

export function getTutorialForPath(pathname, activeHub = 'mama', inspectDom = true) {
  const id = resolveTutorialId(pathname, activeHub, inspectDom);
  return getTutorialById(id);
}
