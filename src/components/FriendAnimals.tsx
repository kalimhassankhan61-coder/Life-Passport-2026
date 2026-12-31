import React, { useEffect, useRef, useState } from 'react';

export interface FriendAnimalsProps {
  activeFriendId: string | null;
}

type AnimalPhase = 'hidden' | 'entering' | 'roaming' | 'exiting';

interface RoamStop {
  /** Viewport X coordinate in vw (0–100) */
  xVw: number;
  /** Viewport Y coordinate in vh (0–100) */
  yVh: number;
  /** Whether sprite faces opposite of its natural image orientation */
  flipX: boolean;
  /** Travel duration to reach this stop (ms) */
  moveMs: number;
  /** Calm pause duration checking around at this stop (ms) */
  pauseMs: number;
  /** Subtle scale tweak for slight perspective depth */
  scale?: number;
}

interface WildlifeConfig {
  id: string;
  src: string;
  alt: string;
  /** Base desktop width in px */
  desktopWidth: number;
  /** Base mobile width in px */
  mobileWidth: number;
  /** Motion style while traveling vs paused */
  gaitClass: 'wildlife-step-bob' | 'wildlife-hop-bob' | 'wildlife-glide-bob';
  /** Natural image faces left ('left') or right ('right') */
  naturalFacing: 'left' | 'right';
  /** Warm lit-window rim/halo (for Anupam's songbird by the lit window) */
  warmWindowGlow?: boolean;
  /** Off-screen starting point (vw, vh) */
  spawn: { xVw: number; yVh: number; flipX: boolean };
  /** Calm unhurried exit point (vw, vh) — takes several seconds, never snaps out */
  exit: { xVw: number; yVh: number; flipX: boolean; moveMs: number };
  /** First gentle roaming sequence on desktop (can walk right over book edges too!) */
  stopsDesktop: RoamStop[];
  /** Compact roaming stops for mobile viewports */
  stopsMobile: RoamStop[];
  /** Grounded contact shadow offset/shape under paws/feet/talons */
  shadowClass: string;
  /** Color grading tuned to blend naturally onto snow and cream pages */
  gradeClass: 'wildlife-grade' | 'wildlife-grade-warm';
}

const WILDLIFE: WildlifeConfig[] = [
  {
    id: 'himanshu',
    src: '/animals/fox.png',
    alt: 'Red fox strolling across the snowy yard',
    desktopWidth: 196,
    mobileWidth: 122,
    gaitClass: 'wildlife-step-bob',
    naturalFacing: 'left',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[2px] left-[16%] h-[14px] w-[68%]',
    // Walks in calmly from far right snowbank, explores across bottom edge of the book, pauses & glances
    spawn: { xVw: 112, yVh: 93.5, flipX: false },
    exit: { xVw: -22, yVh: 94.5, flipX: false, moveMs: 4600 },
    stopsDesktop: [
      { xVw: 80, yVh: 93.5, flipX: false, moveMs: 3600, pauseMs: 2800, scale: 1 },
      { xVw: 58, yVh: 92, flipX: false, moveMs: 3200, pauseMs: 3400, scale: 1.03 },
      { xVw: 68, yVh: 93, flipX: true, moveMs: 3000, pauseMs: 3600, scale: 0.99 },
      { xVw: 82, yVh: 94, flipX: true, moveMs: 3400, pauseMs: 3200, scale: 0.98 },
    ],
    stopsMobile: [
      { xVw: 58, yVh: 80, flipX: false, moveMs: 3200, pauseMs: 3000, scale: 1 },
      { xVw: 18, yVh: 82, flipX: false, moveMs: 3000, pauseMs: 3200, scale: 0.98 },
      { xVw: 46, yVh: 81, flipX: true, moveMs: 2800, pauseMs: 3200, scale: 1 },
    ],
  },
  {
    id: 'anupam',
    src: '/animals/bird.png',
    alt: 'Little songbird perched by the lit cabin window',
    desktopWidth: 112,
    mobileWidth: 74,
    gaitClass: 'wildlife-glide-bob',
    naturalFacing: 'right',
    warmWindowGlow: true,
    gradeClass: 'wildlife-grade-warm',
    shadowClass: 'bottom-[0px] left-[28%] h-[10px] w-[46%]',
    // Glides gently to the glowing lit cabin window on the upper-left, hops onto top book corner to peek
    spawn: { xVw: -16, yVh: 4, flipX: false },
    exit: { xVw: -18, yVh: 2, flipX: true, moveMs: 3800 },
    stopsDesktop: [
      { xVw: 4.5, yVh: 13.5, flipX: false, moveMs: 2900, pauseMs: 3800, scale: 1 },
      { xVw: 11.5, yVh: 17.5, flipX: false, moveMs: 2400, pauseMs: 3200, scale: 0.96 },
      { xVw: 6.5, yVh: 14.5, flipX: true, moveMs: 2600, pauseMs: 3600, scale: 1 },
      { xVw: 3.5, yVh: 13, flipX: false, moveMs: 2500, pauseMs: 3800, scale: 1.02 },
    ],
    stopsMobile: [
      { xVw: 12, yVh: 9.5, flipX: false, moveMs: 2600, pauseMs: 3400, scale: 1 },
      { xVw: 26, yVh: 11.5, flipX: false, moveMs: 2200, pauseMs: 3000, scale: 0.96 },
      { xVw: 14, yVh: 9.5, flipX: true, moveMs: 2400, pauseMs: 3400, scale: 1 },
    ],
  },
  {
    id: 'subhamay',
    src: '/animals/owl.png',
    alt: 'Tawny amber owl keeping quiet watch',
    desktopWidth: 118,
    mobileWidth: 76,
    gaitClass: 'wildlife-glide-bob',
    naturalFacing: 'left',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[2px] left-[22%] h-[11px] w-[54%]',
    // Glides quietly down from upper-right pines onto the right edge/top margin of the book
    spawn: { xVw: 112, yVh: -18, flipX: false },
    exit: { xVw: 114, yVh: -20, flipX: true, moveMs: 4200 },
    stopsDesktop: [
      { xVw: 88, yVh: 10.5, flipX: false, moveMs: 3200, pauseMs: 4200, scale: 1 },
      { xVw: 81.5, yVh: 14.5, flipX: false, moveMs: 2800, pauseMs: 4600, scale: 1.03 },
      { xVw: 87.5, yVh: 11, flipX: true, moveMs: 3000, pauseMs: 4200, scale: 0.98 },
    ],
    stopsMobile: [
      { xVw: 74, yVh: 8, flipX: false, moveMs: 2800, pauseMs: 3800, scale: 1 },
      { xVw: 66, yVh: 10.5, flipX: false, moveMs: 2500, pauseMs: 3800, scale: 0.96 },
    ],
  },
  {
    id: 'sabina',
    src: '/animals/bunny.png',
    alt: 'Winter snow rabbit resting softly',
    desktopWidth: 136,
    mobileWidth: 88,
    gaitClass: 'wildlife-hop-bob',
    naturalFacing: 'right',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[2px] left-[16%] h-[12px] w-[68%]',
    // Hops unhurriedly in from lower-left snow onto the bottom-left edge of Sabi's page
    spawn: { xVw: -18, yVh: 92.5, flipX: false },
    exit: { xVw: -22, yVh: 94, flipX: true, moveMs: 4000 },
    stopsDesktop: [
      { xVw: 8, yVh: 91.5, flipX: false, moveMs: 2900, pauseMs: 3400, scale: 1 },
      { xVw: 22, yVh: 91, flipX: false, moveMs: 2400, pauseMs: 3800, scale: 1.02 },
      { xVw: 16, yVh: 91.5, flipX: true, moveMs: 2600, pauseMs: 3600, scale: 0.98 },
      { xVw: 9, yVh: 92.5, flipX: false, moveMs: 2700, pauseMs: 3400, scale: 1 },
    ],
    stopsMobile: [
      { xVw: 12, yVh: 81, flipX: false, moveMs: 2600, pauseMs: 3200, scale: 1 },
      { xVw: 38, yVh: 80, flipX: false, moveMs: 2400, pauseMs: 3400, scale: 0.98 },
      { xVw: 18, yVh: 81, flipX: true, moveMs: 2600, pauseMs: 3200, scale: 1 },
    ],
  },
  {
    id: 'dharitri',
    src: '/animals/squirrel.png',
    alt: 'Cinnamon red squirrel peeking curiously',
    desktopWidth: 112,
    mobileWidth: 74,
    gaitClass: 'wildlife-hop-bob',
    naturalFacing: 'left',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[1px] left-[22%] h-[11px] w-[54%]',
    // Scurries playfully along the upper-right snow & top book edge
    spawn: { xVw: 112, yVh: 14, flipX: false },
    exit: { xVw: 115, yVh: 10, flipX: true, moveMs: 3600 },
    stopsDesktop: [
      { xVw: 86, yVh: 15, flipX: false, moveMs: 2500, pauseMs: 2800, scale: 1 },
      { xVw: 74, yVh: 12.5, flipX: false, moveMs: 2100, pauseMs: 3100, scale: 0.98 },
      { xVw: 80, yVh: 13.5, flipX: true, moveMs: 2000, pauseMs: 2900, scale: 1.02 },
      { xVw: 88, yVh: 16, flipX: true, moveMs: 2300, pauseMs: 3200, scale: 0.98 },
    ],
    stopsMobile: [
      { xVw: 70, yVh: 10, flipX: false, moveMs: 2200, pauseMs: 2800, scale: 1 },
      { xVw: 52, yVh: 9.5, flipX: false, moveMs: 1900, pauseMs: 3000, scale: 0.96 },
      { xVw: 68, yVh: 10.5, flipX: true, moveMs: 2200, pauseMs: 2800, scale: 1 },
    ],
  },
  {
    id: 'micheal',
    src: '/animals/raccoon.png',
    alt: 'Wild raccoon wandering cautiously along the lower edge',
    desktopWidth: 166,
    mobileWidth: 106,
    gaitClass: 'wildlife-step-bob',
    naturalFacing: 'left',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[2px] left-[16%] h-[13px] w-[66%]',
    // Ambles cautiously from the lower-right birch brush right across the lower page margin
    spawn: { xVw: 112, yVh: 93, flipX: false },
    exit: { xVw: -22, yVh: 94.5, flipX: false, moveMs: 4800 },
    stopsDesktop: [
      { xVw: 78, yVh: 92.5, flipX: false, moveMs: 3500, pauseMs: 3200, scale: 1 },
      { xVw: 56, yVh: 91.5, flipX: false, moveMs: 3300, pauseMs: 3800, scale: 1.03 },
      { xVw: 66, yVh: 93, flipX: true, moveMs: 3100, pauseMs: 3200, scale: 0.98 },
      { xVw: 80, yVh: 93.5, flipX: true, moveMs: 3400, pauseMs: 3600, scale: 1 },
    ],
    stopsMobile: [
      { xVw: 54, yVh: 80.5, flipX: false, moveMs: 3200, pauseMs: 3000, scale: 1 },
      { xVw: 18, yVh: 81.5, flipX: false, moveMs: 3000, pauseMs: 3200, scale: 0.98 },
      { xVw: 44, yVh: 81, flipX: true, moveMs: 2900, pauseMs: 3400, scale: 1 },
    ],
  },
  {
    id: 'tim',
    src: '/animals/fawn.png',
    alt: 'Gentle spotted fawn walking across the snow and page',
    desktopWidth: 182,
    mobileWidth: 112,
    gaitClass: 'wildlife-step-bob',
    naturalFacing: 'right',
    gradeClass: 'wildlife-grade',
    shadowClass: 'bottom-[1px] left-[18%] h-[13px] w-[62%]',
    // Steps gracefully across from the left edge, listens gently near center-left, wanders out unhurriedly
    spawn: { xVw: -20, yVh: 91, flipX: false },
    exit: { xVw: 116, yVh: 93, flipX: false, moveMs: 5200 },
    stopsDesktop: [
      { xVw: 12, yVh: 91, flipX: false, moveMs: 3800, pauseMs: 3600, scale: 1 },
      { xVw: 36, yVh: 89.5, flipX: false, moveMs: 3500, pauseMs: 4200, scale: 1.03 },
      { xVw: 26, yVh: 91, flipX: true, moveMs: 3400, pauseMs: 3400, scale: 0.98 },
      { xVw: 44, yVh: 91.5, flipX: false, moveMs: 3800, pauseMs: 4000, scale: 1.01 },
    ],
    stopsMobile: [
      { xVw: 10, yVh: 76.5, flipX: false, moveMs: 3400, pauseMs: 3400, scale: 1 },
      { xVw: 42, yVh: 77, flipX: false, moveMs: 3200, pauseMs: 3800, scale: 0.98 },
      { xVw: 24, yVh: 77.5, flipX: true, moveMs: 3200, pauseMs: 3200, scale: 1 },
    ],
  },
];

interface WildlifeActorProps {
  config: WildlifeConfig;
  isActive: boolean;
  isMobile: boolean;
}

/**
 * An independent living creature controller:
 * - Walks/glides slowly in from off-screen when its friend's page opens.
 * - Roams between natural stops across both snow and book edges, pausing to check around.
 * - Leaves slowly & unhurriedly on its own timeline when the reader moves on (never snaps away).
 */
const WildlifeActor: React.FC<WildlifeActorProps> = ({
  config,
  isActive,
  isMobile,
}) => {
  const [phase, setPhase] = useState<AnimalPhase>('hidden');
  const [pos, setPos] = useState({
    xVw: config.spawn.xVw,
    yVh: config.spawn.yVh,
    flipX: config.spawn.flipX,
    scale: 1,
    moveMs: 0,
    opacity: 0,
  });
  const [isMoving, setIsMoving] = useState(false);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const phaseRef = useRef<AnimalPhase>('hidden');
  const activeRef = useRef(isActive);
  activeRef.current = isActive;

  const setPhaseSync = (next: AnimalPhase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  const clearTimers = () => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    const stops = isMobile ? config.stopsMobile : config.stopsDesktop;

    if (isActive) {
      const scheduleStop = (idx: number, delayMs: number) => {
        const t = setTimeout(() => {
          if (!activeRef.current) return;
          const stop = stops[idx % stops.length];
          setPhaseSync(idx === 0 ? 'entering' : 'roaming');
          setIsMoving(true);
          setPos({
            xVw: stop.xVw,
            yVh: stop.yVh,
            flipX: stop.flipX,
            scale: stop.scale ?? 1,
            moveMs: stop.moveMs,
            opacity: 1,
          });

          const tPause = setTimeout(() => {
            if (!activeRef.current) return;
            setIsMoving(false);
            setPhaseSync('roaming');
            scheduleStop(idx + 1, stop.pauseMs);
          }, stop.moveMs);
          timersRef.current.push(tPause);
        }, delayMs);
        timersRef.current.push(t);
      };

      if (phaseRef.current === 'hidden') {
        setPhaseSync('entering');
        setPos({
          xVw: config.spawn.xVw,
          yVh: config.spawn.yVh,
          flipX: config.spawn.flipX,
          scale: 1,
          moveMs: 0,
          opacity: 0,
        });
        // Calm brief beat so the incoming animal walks in naturally rather than popping up
        scheduleStop(0, 260);
      } else {
        scheduleStop(0, 120);
      }
    } else if (phaseRef.current !== 'hidden') {
      // Unhurried slow exit when turning to another friend or page (never hasty!)
      setPhaseSync('exiting');
      setIsMoving(true);
      setPos((cur) => ({
        ...cur,
        xVw: config.exit.xVw,
        yVh: config.exit.yVh,
        flipX: config.exit.flipX,
        moveMs: config.exit.moveMs,
        opacity: 0.92,
      }));

      const tDone = setTimeout(() => {
        if (activeRef.current) return;
        setIsMoving(false);
        setPhaseSync('hidden');
        setPos({
          xVw: config.spawn.xVw,
          yVh: config.spawn.yVh,
          flipX: config.spawn.flipX,
          scale: 1,
          moveMs: 0,
          opacity: 0,
        });
      }, config.exit.moveMs + 150);
      timersRef.current.push(tDone);
    }

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, isMobile]);

  const widthPx = isMobile ? config.mobileWidth : config.desktopWidth;

  if (phase === 'hidden') {
    return null;
  }

  const motionClass = isMoving
    ? config.gaitClass
    : phase === 'roaming'
      ? 'wildlife-alert-look'
      : 'wildlife-breathe';

  return (
    <div
      data-animal={config.id}
      data-active={isActive ? 'true' : 'false'}
      data-phase={phase}
      className="pointer-events-none fixed left-0 top-0"
      style={{
        width: `${widthPx}px`,
        transform: `translate3d(${pos.xVw}vw, ${pos.yVh}vh, 0) translate(-10%, -86%) scale(${pos.scale})`,
        opacity: pos.opacity,
        transition:
          pos.moveMs > 0
            ? `transform ${pos.moveMs}ms cubic-bezier(0.32, 0.04, 0.24, 1), opacity ${phase === 'exiting' ? 1400 : 850}ms ease-out`
            : 'none',
      }}
    >
      {/* Warm cabin window ambient halo for Anupam's songbird */}
      {config.warmWindowGlow && (
        <div
          aria-hidden="true"
          className="wildlife-window-glow pointer-events-none absolute -left-8 -top-8 h-[170%] w-[170%] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(255, 200, 110, 0.34) 0%, rgba(255, 178, 86, 0.14) 42%, transparent 72%)',
          }}
        />
      )}

      {/* Grounded contact shadow so creature feels seated on both snow and cream book pages */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-full ${config.shadowClass}`}
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, rgba(16, 26, 44, 0.44) 0%, rgba(18, 30, 50, 0.2) 44%, rgba(18, 30, 50, 0) 78%)',
          opacity: isMoving ? 0.68 : 0.9,
          transition: 'opacity 600ms ease',
        }}
      />

      {/* Orientation flip separated from gait bob so animations never overwrite flip */}
      <div
        className="relative w-full"
        style={{
          transform: pos.flipX ? 'scaleX(-1)' : 'scaleX(1)',
          transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div className={motionClass}>
          <img
            src={config.src}
            alt={config.alt}
            draggable={false}
            className="block h-auto w-full select-none object-contain"
          />
          {/* Subtle winter ambient tint blended over the cutout without GPU drop-shadow stalls */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: config.warmWindowGlow
                ? 'radial-gradient(circle at 30% 25%, rgba(255, 214, 148, 0.14), rgba(22, 34, 58, 0.06) 72%)'
                : 'linear-gradient(155deg, rgba(196, 218, 242, 0.08) 0%, rgba(22, 38, 66, 0.08) 100%)',
              WebkitMaskImage: `url(${config.src})`,
              maskImage: `url(${config.src})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'center',
              maskPosition: 'center',
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Photorealistic winter wildlife companions that wander smoothly in from off-screen
 * (including gently across the book pages), pause to look around, and leave slowly
 * and unhurriedly when you turn to the next friend.
 */
export const FriendAnimals: React.FC<FriendAnimalsProps> = ({
  activeFriendId,
}) => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[28] overflow-hidden"
    >
      {WILDLIFE.map((config) => (
        <WildlifeActor
          key={config.id}
          config={config}
          isActive={activeFriendId === config.id}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
};
