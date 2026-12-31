import React, { useState } from 'react';

interface PageShellProps {
  side: 'left' | 'right';
  bg?: 'cream' | 'coral' | 'cobalt' | 'gold' | 'charcoal' | 'custom';
  customBg?: string;
  dotMarginText?: string;
  dotMarginColor?: string;
  compactPadding?: boolean;
  flushPadding?: boolean;
  scrollable?: boolean;
  className?: string;
  children: React.ReactNode;
}

const BG_MAP: Record<NonNullable<PageShellProps['bg']>, string> = {
  cream: 'bg-[#f4efe3] text-[#1c1b18] paper-grain',
  coral: 'bg-[#ef6067] text-[#1c1b18] riso-speckle',
  cobalt: 'bg-[#4255f5] text-[#f8f5ec] riso-speckle',
  gold: 'bg-[#f4cb4c] text-[#1c1b18] riso-speckle',
  charcoal: 'bg-[#1c1a17] text-[#f4efe3] riso-speckle',
  custom: '',
};

/**
 * Shared cream/colored passport page shell with outer leather rim border,
 * stitched spine notches, inner curvature shadow, and vertical dot-matrix mark.
 */
export const PageShell: React.FC<PageShellProps> = ({
  side,
  bg = 'cream',
  customBg,
  dotMarginText,
  dotMarginColor,
  compactPadding = false,
  flushPadding = false,
  scrollable = true,
  className = '',
  children,
}) => {
  const isLeft = side === 'left';
  const roundedClass = isLeft
    ? 'rounded-l-[18px] rounded-r-[3px]'
    : 'rounded-r-[18px] rounded-l-[3px]';
  const borderEdge = isLeft
    ? 'border-l-[5px] border-t-[4px] border-b-[4px] border-[#1f3273]'
    : 'border-r-[5px] border-t-[4px] border-b-[4px] border-[#1f3273]';

  const padClass = flushPadding
    ? 'p-1.5 @[360px]:p-2 @[460px]:p-2.5'
    : compactPadding
      ? 'p-2.5 @[360px]:p-3 @[410px]:p-4 @[460px]:p-5'
      : 'p-3.5 @[360px]:p-4 @[410px]:p-5 @[460px]:p-6.5';
  const scrollClass = scrollable
    ? 'overflow-y-auto overflow-x-hidden slim-scroll'
    : 'overflow-hidden';

  return (
    <div
      className={`passport-page relative h-full w-full ${roundedClass} ${borderEdge} ${BG_MAP[bg]} ${className}`}
      style={bg === 'custom' && customBg ? { backgroundColor: customBg } : undefined}
    >
      {/* Inner content padding with container queries so pages scale to their actual page width */}
      <div className={`@container relative z-10 flex h-full w-full min-h-0 flex-col ${scrollClass} ${padClass}`}>
        {children}
      </div>

      {/* Subtle spine shadow gradient */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-20 w-16 ${
          isLeft ? 'right-0 spine-shadow-left' : 'left-0 spine-shadow-right'
        }`}
      />

      {/* Stitched binding thread marks along the center gutter */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-y-0 z-20 flex flex-col justify-evenly ${
          isLeft ? 'right-0' : 'left-0'
        }`}
      >
        {[0, 1, 2, 3, 4].map((idx) => (
          <span
            key={idx}
            className="block h-5 w-[2px] bg-[#dcd4c4]/90 shadow-[0_0_1px_rgba(0,0,0,0.45)]"
          />
        ))}
      </div>

      {/* Vertical dot-matrix passport mark along right outer margin */}
      {dotMarginText && (
        <span
          aria-hidden="true"
          className="dot-matrix-vertical pointer-events-none absolute right-1 top-6 z-10 font-mono text-[7px] font-medium tracking-[0.22em] opacity-42 @[420px]:right-2 @[420px]:top-8 @[420px]:text-[9px] @[420px]:tracking-[0.26em]"
          style={{ color: dotMarginColor || 'currentColor' }}
        >
          {dotMarginText}
        </span>
      )}
    </div>
  );
};

interface SectionHeaderProps {
  number: string;
  label: string;
  inverted?: boolean;
  accentBg?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  number,
  label,
  inverted = false,
  accentBg,
}) => {
  return (
    <div className="flex min-w-0 items-center gap-1.5 @[380px]:gap-2 @[420px]:gap-2.5">
      <span
        className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 font-mono text-[8.5px] font-semibold tracking-wider @[380px]:px-2.5 @[380px]:py-1 @[380px]:text-[9.5px] @[420px]:px-3 @[420px]:text-[10.5px] @[460px]:text-[11.5px] ${
          inverted
            ? 'bg-[#f4efe3] text-[#1c1b18]'
            : 'bg-[#1c1b18] text-[#f4efe3]'
        }`}
        style={accentBg ? { backgroundColor: accentBg, color: '#fff' } : undefined}
      >
        {number}
      </span>
      <span
        className={`min-w-0 truncate font-mono text-[8px] font-medium tracking-[0.12em] @[380px]:text-[9.5px] @[420px]:text-[10.5px] @[420px]:tracking-[0.18em] @[460px]:text-[11.5px] ${
          inverted ? 'text-[#f4efe3]/90' : 'text-[#1c1b18]/78'
        }`}
      >
        {label}
      </span>
    </div>
  );
};

interface PortraitFrameProps {
  photo?: string;
  photoPosition?: string;
  photoOrigin?: string;
  photoScale?: number;
  name: string;
  initials: string;
  accent: string;
  shadowColor?: string;
  variant?: number;
  aspectClass?: string;
  className?: string;
  roundPhoto?: boolean;
  fit?: 'cover' | 'contain';
  filter?: string;
  onClick?: () => void;
}

/**
 * Renders an actual photo from data.js filling the full portrait frame with the
 * offset colour block (falling back to the halftone dot-matrix silhouette & circular
 * initials disc if the photo is missing). Pass roundPhoto={true} only if you explicitly
 * want a circular crop.
 */
export const PortraitFrame: React.FC<PortraitFrameProps> = ({
  photo,
  photoPosition,
  photoOrigin,
  photoScale,
  name,
  initials,
  accent,
  shadowColor,
  variant = 0,
  aspectClass = 'aspect-[4/4.3]',
  className = '',
  roundPhoto = false,
  fit,
  filter,
  onClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const showPhoto = Boolean(photo && photo.trim().length > 0 && !imgFailed);
  const offsetColor = shadowColor || '#ef6067';
  const hasZoom = Boolean(photoScale && photoScale > 1);
  const effectiveFit: 'cover' | 'contain' = fit ?? 'cover';
  const imgStyle: React.CSSProperties = {
    objectPosition: photoPosition || '50% 28%',
    ...(hasZoom
      ? {
          transform: `scale(${photoScale})`,
          transformOrigin: photoOrigin || photoPosition || '50% 35%',
        }
      : {}),
    ...(filter ? { filter } : {}),
  };

  const seeds = [
    { top: 18, left: 22, r: 22 },
    { top: 28, left: 68, r: 16 },
    { top: 68, left: 16, r: 14 },
  ];

  const inner = (
    <div className={`relative ${aspectClass} w-full ${className}`}>
      {/* Offset solid accent drop colour block */}
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-[6px] translate-y-[6px] @[420px]:translate-x-[7px] @[420px]:translate-y-[7px]"
        style={{ backgroundColor: offsetColor, opacity: 0.72 }}
      />

      <div
        className="relative h-full w-full overflow-hidden border border-[#1c1b18]/10 bg-[#ebe5d8]"
        style={{ color: accent }}
      >
        {showPhoto && !roundPhoto ? (
          effectiveFit === 'contain' ? (
            <>
              <img
                src={photo}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover opacity-32 blur-md"
                style={filter ? { filter: `${filter} blur(10px)` } : undefined}
              />
              <img
                src={photo}
                alt={name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                style={filter ? { filter } : undefined}
                className="relative z-10 h-full w-full object-contain"
              />
            </>
          ) : (
            <img
              src={photo}
              alt={name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              style={imgStyle}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-[#f7f4ec]">
            {/* Outer halftone dot-matrix speckle */}
            <div
              aria-hidden="true"
              className="halftone-grid absolute inset-0 opacity-38"
              style={{
                backgroundSize: `${5 + (variant % 2)}px ${5 + (variant % 2)}px`,
              }}
            />

            {/* Soft geometric background scatter */}
            {seeds.map((s, idx) => (
              <span
                key={idx}
                aria-hidden="true"
                className="absolute rounded-full opacity-20"
                style={{
                  width: s.r + ((variant * 3) % 8),
                  height: s.r + ((variant * 3) % 8),
                  top: `${(s.top + variant * 11) % 72}%`,
                  left: `${(s.left + variant * 17) % 78}%`,
                  backgroundColor: accent,
                }}
              />
            ))}

            {/* Viewfinder corner crop marks */}
            <span
              aria-hidden="true"
              className="absolute left-2.5 top-2.5 h-3 w-3 border-l-[3px] border-t-[3px]"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="absolute right-2.5 top-2.5 h-3 w-3 border-r-[3px] border-t-[3px]"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 left-2.5 h-3 w-3 border-b-[3px] border-l-[3px]"
              style={{ borderColor: accent }}
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2.5 right-2.5 h-3 w-3 border-b-[3px] border-r-[3px]"
              style={{ borderColor: accent }}
            />

            {/* Stylized silhouette shoulders anchored behind the round frame */}
            <div
              aria-hidden="true"
              className="relative -mb-1 h-[36%] w-[86%] rounded-t-full opacity-92"
              style={{
                backgroundColor: accent,
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)',
                backgroundSize: '4px 4px',
              }}
            />

            {/* Circular frame: round-cropped photo if present, else initials disc */}
            <div
              className="@container absolute top-[14%] flex h-[54%] w-[54%] items-center justify-center overflow-hidden rounded-full shadow-sm"
              style={{
                backgroundColor: accent,
                boxShadow: `0 0 0 3.5px #f7f4ec, 0 0 0 6px ${accent}55`,
              }}
            >
              {showPhoto ? (
                <img
                  src={photo}
                  alt={name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <span className="font-display text-[52cqw] font-black leading-none tracking-tight text-[#faf7f0]">
                  {initials}
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Inspect portrait of ${name}`}
        className="group block h-full w-full cursor-pointer text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18]"
      >
        {inner}
      </button>
    );
  }

  return inner;
};

/**
 * Embossed silver-foil dot-matrix emblem for the navy leather front & back covers.
 */
export const SilverFoilEmblem: React.FC<{ debossed?: boolean }> = ({
  debossed = false,
}) => {
  // Two rounded slanted pill shapes rendered as a dot grid (inspired by Screenshot 12)
  const cols = 18;
  const rows = 14;
  const dots: Array<{ cx: number; cy: number; active: boolean }> = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Top slanted ribbon
      const inTop =
        r >= 1 &&
        r <= 6 &&
        c >= Math.round(1 + (6 - r) * 0.15) &&
        c <= Math.round(16 - Math.max(0, r - 2) * 1.6);
      // Bottom slanted ribbon
      const inBottom =
        r >= 7 &&
        r <= 12 &&
        c >= Math.round(1 + Math.max(0, 11 - r) * 1.45) &&
        c <= Math.round(16 - (r - 7) * 0.15);

      const cx = c * 10 + 5;
      const cy = r * 10 + 5;
      if (inTop || inBottom) {
        dots.push({ cx, cy, active: true });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 180 140"
      className={debossed ? 'h-14 w-18 opacity-40 @[340px]:h-16 @[340px]:w-20 @[400px]:h-20 @[400px]:w-24' : 'h-18 w-24 @[320px]:h-22 @[320px]:w-28 @[380px]:h-30 @[380px]:w-38 @[460px]:h-40 @[460px]:w-52'}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="foil-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d8e4ff" />
          <stop offset="32%" stopColor="#93acd8" />
          <stop offset="56%" stopColor="#dce8f8" />
          <stop offset="82%" stopColor="#6f87be" />
          <stop offset="100%" stopColor="#b8cde6" />
        </linearGradient>
      </defs>
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.cx}
          cy={d.cy}
          r={debossed ? 3.2 : 3.9}
          fill={debossed ? '#18244a' : 'url(#foil-grad)'}
          opacity={debossed ? 0.85 : 0.92}
        />
      ))}
    </svg>
  );
};

/**
 * Tilted rectangular ink stamp ("EXIT 2026 / CLEARED")
 */
export const ExitInkStamp: React.FC<{
  top?: string;
  main?: string;
  bottom?: string;
  color?: string;
  className?: string;
}> = ({
  top = 'MEMORY ATLAS',
  main = 'EXIT 2026',
  bottom = 'CLEARED',
  color = '#1c1b18',
  className = '',
}) => (
  <div
    className={`inline-block -rotate-6 select-none rounded-[5px] border-[2px] p-[3px] ${className}`}
    style={{ borderColor: color, color }}
  >
    <div
      className="flex flex-col items-center rounded-[3px] border px-3.5 py-1.5 text-center @[400px]:px-5 @[400px]:py-2"
      style={{ borderColor: color }}
    >
      <span className="font-mono text-[6.5px] font-semibold tracking-[0.2em] @[400px]:text-[8px]">
        {top}
      </span>
      <span className="font-display text-2xl font-black leading-[0.95] tracking-tight @[400px]:text-3xl @[460px]:text-4xl">
        {main}
      </span>
      <span className="font-mono text-[6.5px] font-semibold tracking-[0.2em] @[400px]:text-[8px]">
        {bottom}
      </span>
    </div>
  </div>
);

/**
 * Metallic scalloped gold renewal seal ("RENEWED 2027")
 */
export const GoldRenewalSeal: React.FC<{
  top?: string;
  year?: string;
  className?: string;
}> = ({
  top = 'RENEWED',
  year = '2027',
  className = '',
}) => {
  // Build 28-point starburst polygon path
  const points: string[] = [];
  const teeth = 28;
  for (let i = 0; i < teeth * 2; i++) {
    const r = i % 2 === 0 ? 50 : 44;
    const a = (i * Math.PI) / teeth - Math.PI / 2;
    points.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
  }

  return (
    <div
      className={`relative flex h-22 w-22 shrink-0 select-none items-center justify-center drop-shadow-[0_4px_8px_rgba(0,0,0,0.22)] @[400px]:h-26 @[400px]:w-26 @[460px]:h-28 @[460px]:w-28 ${className}`}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="gold-foil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbe388" />
            <stop offset="30%" stopColor="#cf9521" />
            <stop offset="60%" stopColor="#fae07c" />
            <stop offset="100%" stopColor="#b07911" />
          </linearGradient>
        </defs>
        <polygon points={points.join(' ')} fill="url(#gold-foil)" />
        <circle
          cx="50"
          cy="50"
          r="36"
          fill="none"
          stroke="rgba(96, 62, 6, 0.35)"
          strokeWidth="1.2"
          strokeDasharray="2 2"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center text-center text-[#5c3c05]">
        <span className="font-mono text-[7px] font-bold tracking-[0.16em] @[460px]:text-[8px]">
          {top}
        </span>
        <span className="font-display text-2xl font-black leading-none tracking-tight @[460px]:text-3xl">
          {year}
        </span>
      </div>
    </div>
  );
};

/**
 * Tilted classic red "HELLO my name is" sticker
 */
export const HelloSticker: React.FC<{
  name: string;
  tagline: string;
  className?: string;
}> = ({ name, tagline, className = '' }) => (
  <div
    className={`w-[120px] shrink-0 -rotate-[10deg] select-none overflow-hidden rounded-[8px] border-[3px] border-white bg-[#e44d56] shadow-[0_10px_20px_-6px_rgba(0,0,0,0.34)] @[400px]:w-[144px] @[460px]:w-[162px] ${className}`}
  >
    <div className="px-2 pb-1 pt-1.5 text-center text-white">
      <div className="font-display text-2xl font-black leading-none tracking-wide @[460px]:text-3xl">
        HELLO
      </div>
      <div className="font-serif text-[8px] italic tracking-wide opacity-95 @[460px]:text-[9.5px]">
        my name is
      </div>
    </div>
    <div className="mx-1.5 flex h-11 items-center justify-center rounded-[4px] bg-[#faf8f2] @[400px]:h-13 @[460px]:h-14">
      <span className="font-hand text-3xl font-bold leading-none text-[#1c1b18] @[460px]:text-4xl">
        {name}
      </span>
    </div>
    <div className="truncate px-1 py-1 text-center font-mono text-[6px] tracking-[0.14em] text-white/92 @[460px]:text-[7px]">
      {tagline}
    </div>
  </div>
);

/**
 * Peeking decorative keepsake stickers tucked BEHIND the passport edges on the cutting mat.
 * Hidden on narrow mobile viewports so they never trigger horizontal overflow.
 */
export const PeekingStickers: React.FC<{
  isClosedFront: boolean;
  isClosedBack: boolean;
}> = ({ isClosedFront, isClosedBack }) => {
  if (isClosedBack) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden saturate-[0.78] brightness-[0.94] sm:block"
    >
      {/* Top-edge vintage postcard peeking behind book */}
      <div
        className={`absolute h-16 w-28 rounded-[5px] border-2 border-[#ede6d8] bg-gradient-to-b from-[#664664] via-[#9c5e69] to-[#d99d73] p-1.5 shadow-[6px_10px_20px_rgba(20,38,62,0.38)] transition-all duration-500 ${
          isClosedFront
            ? 'left-[22%] -top-11 -rotate-[5deg]'
            : 'left-[53%] -top-9 rotate-[2deg]'
        }`}
      >
        <span className="font-serif text-[9px] font-semibold text-[#f5f0e6]">
          Greetings from
        </span>
      </div>

      {/* Right-edge circular blue memory badge peeking behind book */}
      <div
        className={`absolute flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#ede6d8] bg-[#3648be] shadow-[8px_12px_22px_rgba(20,38,62,0.4)] transition-all duration-500 ${
          isClosedFront
            ? '-right-12 top-[32%] rotate-[12deg]'
            : '-right-14 top-[39%] rotate-[8deg]'
        }`}
      >
        <div className="flex flex-col items-center text-center text-[#f4efe3]">
          <span className="font-mono text-[7px] font-semibold tracking-widest text-[#e8c660]">
            2026
          </span>
          <span className="font-display text-sm font-black leading-tight">
            MEMORIES
          </span>
          <span className="font-mono text-[6px] tracking-wider opacity-85">
            KEPT
          </span>
        </div>
      </div>

      {/* Bottom-edge sticker peeking behind */}
      <div
        className={`absolute h-20 w-24 rounded-[8px] border-2 border-[#ede6d8] bg-[#d65b62] shadow-[8px_12px_22px_rgba(20,38,62,0.38)] transition-all duration-500 ${
          isClosedFront
            ? '-right-7 bottom-[12%] rotate-[8deg]'
            : '-left-8 bottom-[14%] -rotate-[7deg] bg-[#ebe4d5]'
        }`}
      >
        {isClosedFront && (
          <div className="m-1.5 mt-4 h-9 rounded-[3px] bg-[#f4efe3]" />
        )}
      </div>
    </div>
  );
};
