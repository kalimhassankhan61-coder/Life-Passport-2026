import React from 'react';

const DESKTOP_SNOW_BG =
  '/src/assets/images/snow_outside_house_bg_1798462295028.jpg';
const MOBILE_SNOW_BG =
  '/src/assets/images/snow_outside_house_mobile_1798462293235.jpg';

const FLAKES = [
  { left: 6, size: 3.4, delay: 0, dur: 12, drift: 16, opacity: 0.58 },
  { left: 13, size: 2.2, delay: 4.1, dur: 15, drift: -14, opacity: 0.45 },
  { left: 19, size: 4.0, delay: 2.4, dur: 13.5, drift: 20, opacity: 0.55 },
  { left: 26, size: 2.5, delay: 7.2, dur: 16.5, drift: -16, opacity: 0.42 },
  { left: 32, size: 3.1, delay: 1.5, dur: 14, drift: 12, opacity: 0.52 },
  { left: 39, size: 2.0, delay: 8.8, dur: 16, drift: -18, opacity: 0.4 },
  { left: 45, size: 4.5, delay: 3.6, dur: 11.8, drift: 24, opacity: 0.58 },
  { left: 52, size: 2.3, delay: 6.1, dur: 15.2, drift: -12, opacity: 0.48 },
  { left: 58, size: 3.5, delay: 0.9, dur: 13, drift: 18, opacity: 0.52 },
  { left: 65, size: 2.1, delay: 5.5, dur: 17.5, drift: -16, opacity: 0.38 },
  { left: 71, size: 3.8, delay: 2.8, dur: 12.6, drift: 15, opacity: 0.58 },
  { left: 78, size: 2.4, delay: 9.3, dur: 15.6, drift: -20, opacity: 0.46 },
  { left: 84, size: 4.2, delay: 1.2, dur: 14.2, drift: 22, opacity: 0.54 },
  { left: 91, size: 2.2, delay: 6.8, dur: 16.8, drift: -14, opacity: 0.44 },
  { left: 96, size: 3.2, delay: 3.1, dur: 13.4, drift: 14, opacity: 0.5 },
  { left: 10, size: 2.7, delay: 10.2, dur: 15.5, drift: -10, opacity: 0.46 },
  { left: 29, size: 3.8, delay: 5.0, dur: 12.8, drift: 18, opacity: 0.52 },
  { left: 49, size: 2.6, delay: 11.4, dur: 14.8, drift: -16, opacity: 0.42 },
  { left: 69, size: 3.3, delay: 4.7, dur: 14.1, drift: 15, opacity: 0.5 },
  { left: 87, size: 2.8, delay: 8.1, dur: 16.2, drift: -19, opacity: 0.44 },
];

/**
 * Photorealistic outdoor snowy front-yard surface directly outside a cozy lit house,
 * graded slightly softer and cooler so the leather book blends naturally into the snow.
 */
export const SnowBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="snow-surface pointer-events-none fixed inset-0 overflow-hidden bg-[#cfd9e5]"
    >
      {/* Desktop / landscape snowy yard photograph */}
      <img
        src={DESKTOP_SNOW_BG}
        alt=""
        referrerPolicy="no-referrer"
        className="hidden h-full w-full object-cover object-center brightness-[0.94] contrast-[1.04] saturate-[0.9] sm:block"
      />

      {/* Mobile / portrait snowy yard photograph */}
      <img
        src={MOBILE_SNOW_BG}
        alt=""
        referrerPolicy="no-referrer"
        className="block h-full w-full object-cover object-center brightness-[0.94] contrast-[1.04] saturate-[0.9] sm:hidden"
      />

      {/* Soft cool winter daylight depth vignette framing the book */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 52% 48%, rgba(215, 228, 244, 0.04) 36%, rgba(20, 36, 58, 0.36) 100%)',
        }}
      />

      {/* Subtle warm amber bounce light spilling from the wooden house window */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 6% 10%, rgba(255, 184, 96, 0.22) 0%, rgba(255, 178, 86, 0.08) 28%, transparent 56%)',
        }}
      />
    </div>
  );
};

/**
 * Unified atmospheric winter color grading, directional window-to-shadow lighting,
 * subtle shared 35mm film grain, and gentle falling snow draped across BOTH the
 * snowy yard photo and the book so they feel shot in the same camera frame.
 */
export const SnowfallOverlay: React.FC = () => {
  return (
    <>
      {/* Directional warm cottage window light (top-left) -> cool winter shadow (bottom-right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'linear-gradient(132deg, rgba(255, 206, 138, 0.09) 0%, rgba(255, 220, 175, 0.025) 34%, rgba(62, 92, 130, 0.06) 68%, rgba(24, 42, 70, 0.16) 100%)',
        }}
      />

      {/* Subtle cool blue winter air lift tying bright highlights together */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          background:
            'radial-gradient(ellipse at 14% 16%, rgba(255, 212, 150, 0.08) 0%, transparent 45%), radial-gradient(ellipse at 82% 84%, rgba(92, 128, 174, 0.09) 0%, transparent 55%)',
        }}
      />

      {/* Subtle photographic grain unifying the book & snow photograph */}
      <div
        aria-hidden="true"
        className="scene-film-grain pointer-events-none fixed inset-0 z-30"
      />

      {/* Ultra-gentle drifting snowfall (soft radial-gradient flakes, zero per-frame blur stalls) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {FLAKES.map((f, i) => {
          const glowSize = Math.round((f.size * 2.4 + 2) * 10) / 10;
          return (
            <span
              key={i}
              className="snow-flake absolute -top-4 rounded-full"
              style={{
                left: `${f.left}%`,
                width: `${glowSize}px`,
                height: `${glowSize}px`,
                opacity: f.opacity,
                background:
                  'radial-gradient(circle, rgba(248,252,255,0.96) 0%, rgba(242,248,255,0.52) 45%, rgba(242,248,255,0) 75%)',
                animationDuration: `${f.dur}s`,
                animationDelay: `-${f.delay}s`,
                ['--snow-drift' as string]: `${f.drift}px`,
              }}
            />
          );
        })}
      </div>
    </>
  );
};
