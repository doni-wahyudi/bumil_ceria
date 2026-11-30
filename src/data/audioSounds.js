import { Heart, Waves, CloudRain, Wind } from 'lucide-react';

export const TRIMESTER_AUDIO_GUIDE = {
  1: {
    title: 'Rekomendasi Trimester 1: Istirahat & Redakan Mual',
    summary:
      'Putar Hujan Rintik atau Deburan Ombak sambil berbaring bedrest agar pikiran rileks dan mual tidak terasa makin berat.',
    shortBanner: 'Hujan & ombak lembut bantu istirahat dan redakan mual TM 1',
  },
  2: {
    title: 'Rekomendasi Trimester 2: Stimulasi Tenang Janin',
    summary:
      'Pendengaran janin mulai berkembang di Trimester 2. Denyut Rahim dan Deburan Ombak memberi ritme lembut bagi Mama dan si Kecil.',
    shortBanner: 'Denyut rahim & ombak tenang untuk stimulasi lembut TM 2',
  },
  3: {
    title: 'Rekomendasi Trimester 3: Latihan Napas Siap Bersalin',
    summary:
      'Biasakan latihan Napas 4-7-8 bersama Denyut Rahim setiap malam agar otot rahim rileks dan lebih siap mengelola kontraksi.',
    shortBanner: 'Napas 4-7-8 & relaksasi persiapan persalinan TM 3',
  },
};

export const RELAXATION_SOUNDS = [
  {
    id: 'heartbeat',
    title: 'Denyut Rahim (Womb Pulse)',
    desc: 'Detak lembut menenangkan janin & meredakan stres Mama',
    shortName: 'Denyut Rahim',
    recommendedTrimesters: [2, 3],
    icon: Heart,
    color: '#D88EAA',
  },
  {
    id: 'waves',
    title: 'Deburan Ombak Lembut',
    desc: 'Ritme pantai menenangkan gelombang pikiran & bantu istirahat',
    shortName: 'Deburan Ombak',
    recommendedTrimesters: [1, 2],
    icon: Waves,
    color: '#6B8EA8',
  },
  {
    id: 'rain',
    title: 'Hujan Rintik Tenang',
    desc: 'Suara hujan alami untuk tidur lebih lelap saat bedrest',
    shortName: 'Hujan Rintik',
    recommendedTrimesters: [1],
    icon: CloudRain,
    color: '#7EAEB2',
  },
  {
    id: 'breathe',
    title: 'Relaksasi Napas 4-7-8',
    desc: 'Panduan visual & audio untuk melatih napas dalam menjelang lahir',
    shortName: 'Napas 4-7-8',
    recommendedTrimesters: [3],
    icon: Wind,
    color: '#5B9A8B',
  },
];

export function getTrimesterAudioGuide(trimesterNumber = 1) {
  return TRIMESTER_AUDIO_GUIDE[trimesterNumber] || TRIMESTER_AUDIO_GUIDE[1];
}
