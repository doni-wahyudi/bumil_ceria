import { useEffect, useState } from 'react';
import {
  THEME_CHANGE_EVENT,
  getStoredBackground,
  getStoredBgIntensity,
  getStoredTheme,
  resolveEffectiveBackground,
} from '../utils/theme';
import './AppBackground.css';

function renderPatternLayer(bgId, uidPrefix) {
  switch (bgId) {
    case 'botanical-kia':
      return (
        <>
          <div className="app-bg__wash app-bg__wash--botanical" />
          {/* Top-right eucalyptus & blossom sprig */}
          <svg
            className="app-bg__svg app-bg__svg--tr"
            viewBox="0 0 280 280"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M272 6 C225 46, 186 92, 152 156"
              stroke="var(--color-secondary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.55"
            />
            <ellipse cx="222" cy="48" rx="22" ry="11" transform="rotate(-38 222 48)" fill="var(--color-secondary)" opacity="0.28" />
            <ellipse cx="246" cy="78" rx="20" ry="10" transform="rotate(24 246 78)" fill="var(--color-secondary)" opacity="0.22" />
            <ellipse cx="188" cy="86" rx="23" ry="11" transform="rotate(-48 188 86)" fill="var(--color-secondary)" opacity="0.26" />
            <ellipse cx="212" cy="118" rx="19" ry="9.5" transform="rotate(18 212 118)" fill="var(--color-primary)" opacity="0.24" />
            <ellipse cx="164" cy="126" rx="20" ry="9.5" transform="rotate(-54 164 126)" fill="var(--color-secondary)" opacity="0.22" />
            <circle cx="144" cy="164" r="7" fill="var(--color-primary)" opacity="0.34" />
            <circle cx="132" cy="156" r="5" fill="var(--color-primary)" opacity="0.22" />
            <circle cx="154" cy="176" r="4.5" fill="var(--color-accent)" opacity="0.32" />
            <circle cx="240" cy="142" r="14" stroke="var(--color-primary)" strokeWidth="1.5" opacity="0.22" />
            <circle cx="240" cy="142" r="4" fill="var(--color-accent)" opacity="0.34" />
          </svg>
          {/* Bottom-left gentle floral stem */}
          <svg
            className="app-bg__svg app-bg__svg--bl"
            viewBox="0 0 280 280"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 274 C56 232, 92 184, 134 128"
              stroke="var(--color-primary)"
              strokeWidth="2.2"
              strokeLinecap="round"
              opacity="0.48"
            />
            <ellipse cx="52" cy="236" rx="23" ry="11" transform="rotate(-32 52 236)" fill="var(--color-primary)" opacity="0.24" />
            <ellipse cx="32" cy="198" rx="19" ry="9.5" transform="rotate(28 32 198)" fill="var(--color-secondary)" opacity="0.24" />
            <ellipse cx="86" cy="196" rx="22" ry="10.5" transform="rotate(-44 86 196)" fill="var(--color-secondary)" opacity="0.26" />
            <ellipse cx="64" cy="158" rx="18" ry="9" transform="rotate(22 64 158)" fill="var(--color-primary)" opacity="0.22" />
            <ellipse cx="114" cy="154" rx="19" ry="9" transform="rotate(-52 114 154)" fill="var(--color-secondary)" opacity="0.22" />
            <circle cx="140" cy="118" r="8" fill="var(--color-accent)" opacity="0.32" />
            <circle cx="150" cy="126" r="5" fill="var(--color-primary)" opacity="0.28" />
          </svg>
        </>
      );

    case 'aurora-pastel':
      return (
        <>
          <div className="app-bg__aurora-orb app-bg__aurora-orb--1" />
          <div className="app-bg__aurora-orb app-bg__aurora-orb--2" />
          <div className="app-bg__aurora-orb app-bg__aurora-orb--3" />
          <div className="app-bg__aurora-orb app-bg__aurora-orb--4" />
        </>
      );

    case 'clouds-lullaby':
      return (
        <>
          <div className="app-bg__wash app-bg__wash--clouds" />
          {/* Top-left floating nursery cloud & stars */}
          <svg
            className="app-bg__svg app-bg__svg--full"
            viewBox="0 0 420 840"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            {/* Top clouds */}
            <path
              d="M-20 92 C12 66, 52 72, 74 88 C94 64, 146 66, 166 94 C188 86, 214 96, 224 114 L-20 114 Z"
              fill="var(--color-secondary)"
              opacity="0.16"
            />
            <path
              d="M250 148 C272 126, 314 128, 334 146 C356 128, 398 134, 430 158 L430 176 L242 176 Z"
              fill="var(--color-primary)"
              opacity="0.14"
            />
            {/* Soft stars & crescent */}
            <path
              d="M352 68 A22 22 0 1 0 374 96 A17 17 0 1 1 352 68 Z"
              fill="var(--color-accent)"
              opacity="0.36"
            />
            <path d="M84 186 L87 195 L96 198 L87 201 L84 210 L81 201 L72 198 L81 195 Z" fill="var(--color-accent)" opacity="0.35" />
            <path d="M332 288 L334 294 L340 296 L334 298 L332 304 L330 298 L324 296 L330 294 Z" fill="var(--color-primary)" opacity="0.32" />
            <path d="M62 518 L64.5 525 L71.5 527.5 L64.5 530 L62 537 L59.5 530 L52.5 527.5 L59.5 525 Z" fill="var(--color-secondary)" opacity="0.32" />
            <circle cx="152" cy="152" r="2.5" fill="var(--color-accent)" opacity="0.38" />
            <circle cx="298" cy="212" r="2.2" fill="var(--color-secondary)" opacity="0.34" />
            <circle cx="372" cy="462" r="2.8" fill="var(--color-accent)" opacity="0.32" />
            {/* Bottom horizon layered clouds */}
            <path
              d="M-30 760 C18 712, 86 716, 122 752 C158 708, 242 706, 286 748 C326 714, 392 718, 445 758 L445 855 L-30 855 Z"
              fill="var(--color-primary)"
              opacity="0.14"
            />
            <path
              d="M-20 792 C34 756, 98 762, 140 788 C192 752, 274 756, 318 788 C362 764, 404 772, 440 796 L440 855 L-20 855 Z"
              fill="var(--color-secondary)"
              opacity="0.14"
            />
          </svg>
        </>
      );

    case 'batik-kawung': {
      const patternId = `${uidPrefix}-kawung`;
      return (
        <>
          <div className="app-bg__wash app-bg__wash--warm" />
          <svg className="app-bg__svg app-bg__svg--full" aria-hidden="true">
            <defs>
              <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
                {/* Four Kawung petals meeting at center */}
                <ellipse cx="32" cy="14" rx="8.5" ry="14" fill="none" stroke="var(--color-primary)" strokeWidth="1.2" opacity="0.34" />
                <ellipse cx="32" cy="50" rx="8.5" ry="14" fill="none" stroke="var(--color-primary)" strokeWidth="1.2" opacity="0.34" />
                <ellipse cx="14" cy="32" rx="14" ry="8.5" fill="none" stroke="var(--color-primary)" strokeWidth="1.2" opacity="0.34" />
                <ellipse cx="50" cy="32" rx="14" ry="8.5" fill="none" stroke="var(--color-primary)" strokeWidth="1.2" opacity="0.34" />
                {/* Corner cross petals */}
                <circle cx="0" cy="0" r="6" fill="none" stroke="var(--color-accent)" strokeWidth="1" opacity="0.28" />
                <circle cx="64" cy="0" r="6" fill="none" stroke="var(--color-accent)" strokeWidth="1" opacity="0.28" />
                <circle cx="0" cy="64" r="6" fill="none" stroke="var(--color-accent)" strokeWidth="1" opacity="0.28" />
                <circle cx="64" cy="64" r="6" fill="none" stroke="var(--color-accent)" strokeWidth="1" opacity="0.28" />
                {/* Center Isen-isen dots */}
                <circle cx="32" cy="32" r="2.6" fill="var(--color-accent)" opacity="0.42" />
                <circle cx="32" cy="14" r="1.4" fill="var(--color-secondary)" opacity="0.35" />
                <circle cx="32" cy="50" r="1.4" fill="var(--color-secondary)" opacity="0.35" />
                <circle cx="14" cy="32" r="1.4" fill="var(--color-secondary)" opacity="0.35" />
                <circle cx="50" cy="32" r="1.4" fill="var(--color-secondary)" opacity="0.35" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </>
      );
    }

    case 'starry-crescent':
      return (
        <>
          <div className="app-bg__aurora-orb app-bg__aurora-orb--celestial-1" />
          <div className="app-bg__aurora-orb app-bg__aurora-orb--celestial-2" />
          <svg
            className="app-bg__svg app-bg__svg--full"
            viewBox="0 0 420 840"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
          >
            {/* Crescent moon */}
            <path
              d="M342 74 A28 28 0 1 0 374 114 A22 22 0 1 1 342 74 Z"
              fill="var(--color-accent)"
              opacity="0.42"
            />
            {/* Delicate constellation */}
            <polyline
              points="46,126 102,94 166,118 214,76"
              stroke="var(--color-primary)"
              strokeWidth="1"
              strokeDasharray="3 4"
              opacity="0.36"
            />
            <polyline
              points="262,612 318,576 372,608 352,664"
              stroke="var(--color-secondary)"
              strokeWidth="1"
              strokeDasharray="3 4"
              opacity="0.34"
            />
            {/* Four-point sparkles */}
            <path d="M102 84 L105 91 L112 94 L105 97 L102 104 L99 97 L92 94 L99 91 Z" fill="var(--color-accent)" opacity="0.48" />
            <path d="M318 567 L320.5 573.5 L327 576 L320.5 578.5 L318 585 L315.5 578.5 L309 576 L315.5 573.5 Z" fill="var(--color-primary)" opacity="0.46" />
            <path d="M74 686 L77 693 L84 696 L77 699 L74 706 L71 699 L64 696 L71 693 Z" fill="var(--color-accent)" opacity="0.42" />
            <path d="M364 294 L366 300 L372 302 L366 304 L364 310 L362 304 L356 302 L362 300 Z" fill="var(--color-secondary)" opacity="0.42" />
            {/* Scattered stars */}
            {[
              [46, 126, 2.6],
              [166, 118, 2.4],
              [214, 76, 2.2],
              [286, 152, 2],
              [58, 268, 2.2],
              [378, 198, 2.4],
              [122, 398, 1.8],
              [344, 424, 2.2],
              [42, 548, 2.4],
              [262, 612, 2.2],
              [372, 608, 2.4],
              [352, 664, 2],
              [168, 742, 2.6],
              [296, 774, 2],
            ].map(([cx, cy, r], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r={r}
                fill={idx % 3 === 0 ? 'var(--color-accent)' : idx % 2 === 0 ? 'var(--color-primary)' : 'var(--color-secondary)'}
                opacity="0.46"
              />
            ))}
          </svg>
        </>
      );

    case 'journal-dots': {
      const patternId = `${uidPrefix}-dots`;
      return (
        <>
          <div className="app-bg__wash app-bg__wash--paper" />
          <svg className="app-bg__svg app-bg__svg--full" aria-hidden="true">
            <defs>
              <pattern id={patternId} width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="1.25" fill="var(--color-primary)" opacity="0.28" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
          <div className="app-bg__journal-margin" />
        </>
      );
    }

    case 'serene-waves':
      return (
        <>
          <div className="app-bg__wash app-bg__wash--waves" />
          <svg
            className="app-bg__svg app-bg__svg--full"
            viewBox="0 0 420 840"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            {/* Top calm breathing waves */}
            <path
              d="M-20 88 C65 44, 155 128, 245 84 C320 48, 375 94, 440 72"
              stroke="var(--color-secondary)"
              strokeWidth="2"
              opacity="0.28"
            />
            <path
              d="M-20 112 C75 68, 165 152, 255 108 C330 72, 385 118, 440 96"
              stroke="var(--color-primary)"
              strokeWidth="1.6"
              opacity="0.22"
            />
            <path
              d="M-20 136 C85 92, 175 174, 265 130 C340 96, 395 140, 440 120"
              stroke="var(--color-accent)"
              strokeWidth="1.3"
              opacity="0.2"
            />
            {/* Bottom gentle wave fills */}
            <path
              d="M-20 710 C70 662, 160 744, 260 698 C340 662, 390 704, 440 688 L440 860 L-20 860 Z"
              fill="var(--color-secondary)"
              opacity="0.11"
            />
            <path
              d="M-20 748 C82 706, 178 782, 278 742 C352 712, 398 746, 440 734 L440 860 L-20 860 Z"
              fill="var(--color-primary)"
              opacity="0.11"
            />
          </svg>
        </>
      );

    case 'islamic-arabesque': {
      const patternId = `${uidPrefix}-arabesque`;
      return (
        <>
          <div className="app-bg__wash app-bg__wash--warm" />
          <svg className="app-bg__svg app-bg__svg--full" aria-hidden="true">
            <defs>
              <pattern id={patternId} width="72" height="72" patternUnits="userSpaceOnUse">
                {/* 8-point Rub el Hizb subtle star */}
                <rect
                  x="22"
                  y="22"
                  width="28"
                  height="28"
                  fill="none"
                  stroke="var(--color-secondary)"
                  strokeWidth="1.05"
                  opacity="0.3"
                />
                <rect
                  x="22"
                  y="22"
                  width="28"
                  height="28"
                  transform="rotate(45 36 36)"
                  fill="none"
                  stroke="var(--color-secondary)"
                  strokeWidth="1.05"
                  opacity="0.3"
                />
                <circle cx="36" cy="36" r="4" fill="none" stroke="var(--color-accent)" strokeWidth="1" opacity="0.34" />
                <circle cx="0" cy="0" r="8" fill="none" stroke="var(--color-primary)" strokeWidth="0.9" opacity="0.22" />
                <circle cx="72" cy="0" r="8" fill="none" stroke="var(--color-primary)" strokeWidth="0.9" opacity="0.22" />
                <circle cx="0" cy="72" r="8" fill="none" stroke="var(--color-primary)" strokeWidth="0.9" opacity="0.22" />
                <circle cx="72" cy="72" r="8" fill="none" stroke="var(--color-primary)" strokeWidth="0.9" opacity="0.22" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${patternId})`} />
          </svg>
        </>
      );
    }

    case 'none':
    default:
      return null;
  }
}

export function BackgroundMiniPreview({ bgId, themeDefaultBg }) {
  const effective = bgId === 'auto' ? themeDefaultBg || 'botanical-kia' : bgId;
  return (
    <span className={`app-bg-thumb app-bg-thumb--${effective}`} aria-hidden="true">
      {renderPatternLayer(effective, `thumb-${bgId}`)}
    </span>
  );
}

function AppBackground() {
  const [effectiveBg, setEffectiveBg] = useState(() =>
    resolveEffectiveBackground(getStoredBackground(), getStoredTheme()),
  );
  const [intensity, setIntensity] = useState(() => getStoredBgIntensity());

  useEffect(() => {
    const sync = (e) => {
      if (e?.detail?.effectiveBg) {
        setEffectiveBg(e.detail.effectiveBg);
        setIntensity(e.detail.intensity || getStoredBgIntensity());
      } else {
        setEffectiveBg(resolveEffectiveBackground(getStoredBackground(), getStoredTheme()));
        setIntensity(getStoredBgIntensity());
      }
    };
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, sync);
  }, []);

  if (effectiveBg === 'none') return null;

  return (
    <div
      className={`app-bg-canvas app-bg-canvas--${effectiveBg} app-bg-canvas--${intensity}`}
      aria-hidden="true"
    >
      {renderPatternLayer(effectiveBg, 'main-bg')}
    </div>
  );
}

export default AppBackground;
