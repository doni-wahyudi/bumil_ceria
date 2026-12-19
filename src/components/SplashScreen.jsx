import { useState } from 'react';
import './SplashScreen.css';

const OPENING_AFFIRMATIONS = [
  'Semoga Allah menjaga Mama, Papa, dan Si Kecil dalam sehat dan tenang.',
  'Setiap hari bersama adalah ikhtiar kecil yang penuh berkah.',
  'Tenang melangkah, setiap perhatian hari ini sangat berarti bagi Si Kecil.',
  'Ya Allah, sehatkanlah tubuh, lapangkanlah hati, dan mudahkanlah jalan kami.',
];

function pickAffirmation() {
  const idx = new Date().getMinutes() % OPENING_AFFIRMATIONS.length;
  return OPENING_AFFIRMATIONS[idx];
}

/**
 * Serene, illustrated opening splash screen for Sahabat Bumil.
 * Displays during initial boot, cloud sync, or a brief aesthetic welcome on cold app start.
 */
export default function SplashScreen({
  statusText = 'Menyiapkan ruang kehamilan...',
  exiting = false,
  canSkip = false,
  onSkip,
}) {
  const baseUrl = import.meta.env.BASE_URL;
  const [affirmation] = useState(pickAffirmation);

  return (
    <div
      className={`sb-splash ${exiting ? 'sb-splash--exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy={!canSkip}
    >
      <div className="sb-splash__bg" aria-hidden="true">
        <span className="sb-splash__orb sb-splash__orb--rose" />
        <span className="sb-splash__orb sb-splash__orb--sage" />
        <span className="sb-splash__orb sb-splash__orb--honey" />
      </div>

      <div className="sb-splash__content">
        <div className="sb-splash__art-stage">
          <div className="sb-splash__ring" aria-hidden="true" />
          <div className="sb-splash__art-frame">
            <img
              src={`${baseUrl}illustrations/splash-family.jpg`}
              alt="Ilustrasi Mama dan Papa menanti Si Kecil bersama"
              width={220}
              height={220}
              fetchPriority="high"
              className="sb-splash__art-img"
            />
          </div>
          <div className="sb-splash__emblem" aria-hidden="true">
            <img
              src={`${baseUrl}logo.jpg`}
              alt=""
              width={44}
              height={44}
              className="sb-splash__emblem-img"
            />
          </div>
        </div>

        <div className="sb-splash__brand">
          <h1 className="sb-splash__title">Sahabat Bumil</h1>
          <p className="sb-splash__tagline">Bersama dalam ikhtiar dan doa</p>
        </div>

        <p className="sb-splash__quote">&ldquo;{affirmation}&rdquo;</p>

        <div className="sb-splash__progress-wrap">
          <div className="sb-splash__progress-track" aria-hidden="true">
            <div className={`sb-splash__progress-bar ${canSkip ? 'sb-splash__progress-bar--done' : ''}`} />
          </div>
          <span className="sb-splash__status">{statusText}</span>
        </div>

        {canSkip && onSkip && (
          <button type="button" className="sb-splash__skip" onClick={onSkip}>
            Masuk sekarang
          </button>
        )}
      </div>
    </div>
  );
}
