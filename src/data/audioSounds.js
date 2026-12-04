import { Heart, Waves, CloudRain, Wind } from 'lucide-react';

export const TRIMESTER_AUDIO_GUIDE = {
  1: {
    title: 'Rekomendasi Trimester 1: Teman Istirahat & Pereda Mual',
    summary:
      'Izinkan diri Mama berbaring santai hari ini. Putar Hujan Rintik atau Deburan Ombak untuk menemani bedrest agar pikiran rileks dan rasa mual lebih reda.',
    shortBanner: 'Hujan & ombak lembut menemani istirahat dan meredakan mual TM 1',
  },
  2: {
    title: 'Rekomendasi Trimester 2: Momen Tenang Bersama Si Kecil',
    summary:
      'Indra pendengaran si Kecil mulai berkembang di Trimester 2. Denyut Rahim dan Deburan Ombak menghadirkan suasana damai bagi Mama dan buah hati.',
    shortBanner: 'Denyut rahim & ombak tenang untuk momen damai bersama si Kecil',
  },
  3: {
    title: 'Rekomendasi Trimester 3: Latihan Napas Menyambut Persalinan',
    summary:
      'Yuk luangkan beberapa menit tiap malam bersama Napas 4-7-8 dan Denyut Rahim agar tubuh makin terbiasa rileks dan tenang saat menghadapi persalinan nanti.',
    shortBanner: 'Napas 4-7-8 & relaksasi lembut menyiapkan persalinan tenang',
  },
};

export const RELAXATION_SOUNDS = [
  {
    id: 'heartbeat',
    title: 'Denyut Rahim (Womb Pulse)',
    desc: 'Irama detak lembut untuk menenangkan hati Mama dan si Kecil',
    shortName: 'Denyut Rahim',
    recommendedTrimesters: [2, 3],
    icon: Heart,
    color: '#D88EAA',
  },
  {
    id: 'waves',
    title: 'Deburan Ombak Lembut',
    desc: 'Suara pantai yang tenang untuk melepaskan lelah dan pikiran berat',
    shortName: 'Deburan Ombak',
    recommendedTrimesters: [1, 2],
    icon: Waves,
    color: '#6B8EA8',
  },
  {
    id: 'rain',
    title: 'Hujan Rintik Tenang',
    desc: 'Rintik hujan sejuk menemani tidur lelap dan waktu bedrest Mama',
    shortName: 'Hujan Rintik',
    recommendedTrimesters: [1],
    icon: CloudRain,
    color: '#7EAEB2',
  },
  {
    id: 'breathe',
    title: 'Relaksasi Napas 4-7-8',
    desc: 'Panduan napas dalam yang lembut untuk ketenangan menjelang lahir',
    shortName: 'Napas 4-7-8',
    recommendedTrimesters: [3],
    icon: Wind,
    color: '#5B9A8B',
  },
];

export function getTrimesterAudioGuide(trimesterNumber = 1) {
  return TRIMESTER_AUDIO_GUIDE[trimesterNumber] || TRIMESTER_AUDIO_GUIDE[1];
}
