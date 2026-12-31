import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { PageShell } from '../PassportArt';
import type { FriendQuoteItem, FriendRecord } from './FriendSpread';

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export interface FriendQuoteVideoPageProps {
  friend: FriendRecord;
  quote: FriendQuoteItem;
  pageIndex: number;
  side: 'left' | 'right';
  isVisible: boolean;
  shouldPreload?: boolean;
  isActive: boolean;
  muted: boolean;
  onActivate: (pageIndex: number) => void;
  onToggleMute: () => void;
  onAutoMuted?: () => void;
  onEnded: (pageIndex: number) => void;
}

/**
 * Single minimal, title-free inline HD quote video page.
 * Plays directly inside the book paper frame with zero modal popup.
 * Controls live strictly beneath the video frame so burned-in subtitles remain unobstructed.
 */
export const FriendQuoteVideoPage = React.forwardRef<
  HTMLDivElement,
  FriendQuoteVideoPageProps
>(
  (
    {
      friend,
      quote,
      pageIndex,
      side,
      isVisible,
      shouldPreload = false,
      isActive,
      muted,
      onActivate,
      onToggleMute,
      onAutoMuted,
      onEnded,
    },
    ref
  ) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const aspectClass =
      quote.aspectRatio === '4/3' ? 'aspect-[4/3]' : 'aspect-[3/2]';
    const cropScale = quote.cropScale ?? 1;
    const cropOrigin = quote.cropOrigin ?? '50% 96%';
    const videoCropStyle: React.CSSProperties | undefined =
      cropScale > 1
        ? {
            transform: `scale(${cropScale})`,
            transformOrigin: cropOrigin,
          }
        : undefined;

    // Drive playback strictly from parent active state so audio never overlaps
    useEffect(() => {
      const v = videoRef.current;
      if (!v) return;

      if (!isVisible || !isActive) {
        v.pause();
        setPlaying(false);
        if (!isVisible) {
          v.currentTime = 0;
          setCurrentTime(0);
        }
        return;
      }

      v.muted = muted;
      const playPromise = v.play();
      if (playPromise) {
        playPromise
          .then(() => setPlaying(true))
          .catch(() => {
            // If browser blocks unmuted autoplay before any user gesture,
            // fall back gracefully to muted playback so video never freezes.
            if (!v.muted) {
              v.muted = true;
              onAutoMuted?.();
              v.play()
                .then(() => setPlaying(true))
                .catch(() => setPlaying(false));
            } else {
              setPlaying(false);
            }
          });
      }
    }, [isVisible, isActive]);

    // Sync mute changes live without interrupting active playback
    useEffect(() => {
      const v = videoRef.current;
      if (!v) return;
      v.muted = muted;
    }, [muted]);

    const stopPageTurn = (e: React.SyntheticEvent) => {
      e.stopPropagation();
    };

    const handleVideoToggle = (e: React.MouseEvent) => {
      e.stopPropagation();
      const v = videoRef.current;
      if (!v) return;

      if (!isActive) {
        onActivate(pageIndex);
        return;
      }

      if (v.paused) {
        if (v.ended) v.currentTime = 0;
        v.muted = muted;
        v.play().then(() => setPlaying(true)).catch(() => {});
      } else {
        v.pause();
        setPlaying(false);
      }
    };

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
      e.stopPropagation();
      const v = videoRef.current;
      if (!v || duration <= 0) return;
      const nextTime = (Number(e.target.value) / 100) * duration;
      v.currentTime = nextTime;
      setCurrentTime(nextTime);
      if (!isActive) {
        onActivate(pageIndex);
      }
    };

    const progressPct =
      duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell side={side} bg="cream" flushPadding>
          <div className="flex h-full min-h-0 flex-col items-center justify-center py-2 @[420px]:py-3">
            {/* Clean taped paper video card — ZERO titles or text overlays, full-width for maximum clarity */}
            <div
              data-no-flip="true"
              className="relative w-full touch-manipulation rounded-[8px] border border-[#1c1b18]/14 bg-[#faf7f0] p-1 shadow-[0_14px_30px_-14px_rgba(24,22,18,0.34)] @[420px]:p-1.5"
              onMouseDown={stopPageTurn}
              onPointerDown={stopPageTurn}
              onTouchStart={stopPageTurn}
              onTouchMove={stopPageTurn}
              onClick={stopPageTurn}
            >
              {/* Washi tape accent strip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-2 left-1/2 z-10 h-3.5 w-16 rounded-[1px] opacity-85 shadow-sm @[420px]:h-4 @[420px]:w-20"
                style={{
                  backgroundColor: friend.accent,
                  transform: `translateX(-50%) rotate(${side === 'left' ? 1.2 : -1.2}deg)`,
                }}
              />

              <div className="w-full overflow-hidden rounded-[6px] bg-[#0e131d]">
                <div className={`relative ${aspectClass} w-full overflow-hidden bg-[#0e131d]`}>
                  <video
                    ref={videoRef}
                    data-no-flip="true"
                    src={quote.src}
                    poster={quote.poster}
                    playsInline
                    preload={isVisible || shouldPreload ? 'auto' : 'metadata'}
                    muted={muted}
                    onPlay={() => setPlaying(true)}
                    onPause={() => setPlaying(false)}
                    onLoadedMetadata={(e) =>
                      setDuration(e.currentTarget.duration)
                    }
                    onTimeUpdate={(e) =>
                      setCurrentTime(e.currentTarget.currentTime)
                    }
                    onEnded={() => {
                      setPlaying(false);
                      onEnded(pageIndex);
                    }}
                    onClick={handleVideoToggle}
                    aria-label={`Play reel for ${friend.name}`}
                    style={videoCropStyle}
                    className="h-full w-full cursor-pointer bg-[#0e131d] object-contain"
                  />

                  {/* Subtle center play button only when paused */}
                  {!playing && (
                    <button
                      type="button"
                      data-no-flip="true"
                      onClick={handleVideoToggle}
                      aria-label={`Play reel for ${friend.name}`}
                      className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-[#f4efe3]/92 text-[#1c1b18] shadow-[0_8px_22px_rgba(0,0,0,0.45)] transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f4efe3] @[420px]:h-14 @[420px]:w-14"
                    >
                      <Play
                        className="ml-0.5 h-5 w-5 fill-current @[420px]:h-6 @[420px]:w-6"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* Slim inline control bar strictly BELOW video so subtitles stay 100% clear */}
                <div
                  data-no-flip="true"
                  className="flex items-center gap-2 border-t border-white/10 bg-[#0b1019] px-2.5 py-1.5 @[420px]:gap-2.5 @[420px]:px-3 @[420px]:py-2"
                >
                  <button
                    type="button"
                    data-no-flip="true"
                    onClick={handleVideoToggle}
                    aria-label={playing ? 'Pause reel' : 'Play reel'}
                    className="flex h-7 w-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-white/95 text-[#1c1b18] shadow-sm transition-transform hover:scale-105 @[420px]:h-8 @[420px]:w-8"
                  >
                    {playing ? (
                      <Pause className="h-3 w-3 @[420px]:h-3.5 @[420px]:w-3.5" aria-hidden="true" />
                    ) : (
                      <Play
                        className="ml-0.5 h-3 w-3 fill-current @[420px]:h-3.5 @[420px]:w-3.5"
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  <input
                    type="range"
                    data-no-flip="true"
                    min={0}
                    max={100}
                    step={0.2}
                    value={progressPct}
                    onChange={handleSeek}
                    onInput={stopPageTurn}
                    onPointerDown={stopPageTurn}
                    onMouseDown={stopPageTurn}
                    onTouchStart={stopPageTurn}
                    onTouchMove={stopPageTurn}
                    aria-label="Seek reel"
                    className="h-5 min-w-0 flex-1 cursor-pointer touch-none appearance-none bg-transparent accent-[#f4efe3] [&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-white/30 [&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#f4efe3] [&::-webkit-slider-thumb]:shadow"
                  />

                  <span className="shrink-0 font-mono text-[8.5px] tabular-nums text-white/85 @[420px]:text-[9.5px]">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>

                  <button
                    type="button"
                    data-no-flip="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleMute();
                    }}
                    aria-label={muted ? 'Unmute reel' : 'Mute reel'}
                    className="flex h-7 w-7 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-white/95 text-[#1c1b18] shadow-sm transition-transform hover:scale-105 @[420px]:h-8 @[420px]:w-8"
                  >
                    {muted ? (
                      <VolumeX className="h-3 w-3 @[420px]:h-3.5 @[420px]:w-3.5" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-3 w-3 @[420px]:h-3.5 @[420px]:w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </PageShell>
      </div>
    );
  }
);
FriendQuoteVideoPage.displayName = 'FriendQuoteVideoPage';

/**
 * Clean inline card for age-restricted Instagram reels where direct playback requires logging in.
 */
export const FriendQuoteLinkPage = React.forwardRef<
  HTMLDivElement,
  { friend: FriendRecord; quote: FriendQuoteItem; side: 'left' | 'right' }
>(({ friend, quote, side }, ref) => {
  const aspectClass =
    quote.aspectRatio === '4/3' ? 'aspect-[4/3]' : 'aspect-[3/2]';
  const cropScale = quote.cropScale ?? 1;
  const cropOrigin = quote.cropOrigin ?? '50% 96%';
  const stopPageTurn = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side={side} bg="cream" flushPadding>
        <div className="flex h-full min-h-0 flex-col items-center justify-center py-2 @[420px]:py-3">
          <div
            data-no-flip="true"
            onMouseDown={stopPageTurn}
            onPointerDown={stopPageTurn}
            onTouchStart={stopPageTurn}
            onClick={stopPageTurn}
            className="relative w-full touch-manipulation rounded-[8px] border border-[#1c1b18]/14 bg-[#faf7f0] p-1 shadow-[0_14px_30px_-14px_rgba(24,22,18,0.34)] @[420px]:p-1.5"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2 left-1/2 z-10 h-3.5 w-16 rounded-[1px] opacity-85 shadow-sm @[420px]:h-4 @[420px]:w-20"
              style={{
                backgroundColor: friend.accent,
                transform: `translateX(-50%) rotate(${side === 'left' ? 1.2 : -1.2}deg)`,
              }}
            />

            <div className="w-full overflow-hidden rounded-[6px] bg-[#0e131d]">
              <a
                href={quote.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-no-flip="true"
                aria-label={`Open reel for ${friend.name} on Instagram`}
                className={`group relative block ${aspectClass} w-full overflow-hidden bg-[#0e131d]`}
              >
                {quote.poster && (
                  <img
                    src={quote.poster}
                    alt={`Quote preview for ${friend.name}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    style={
                      cropScale > 1
                        ? { transform: `scale(${cropScale})`, transformOrigin: cropOrigin }
                        : undefined
                    }
                  />
                )}
              </a>

              <div
                data-no-flip="true"
                className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#0b1019] px-3 py-2"
              >
                <span className="truncate font-mono text-[9px] text-white/80 @[420px]:text-[10px]">
                  Open on Instagram
                </span>
                <a
                  href={quote.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-no-flip="true"
                  className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full bg-white/95 px-3 font-sans text-[10px] font-medium text-[#1c1b18] shadow-sm transition-transform hover:scale-105 @[420px]:h-8 @[420px]:text-[11px]"
                >
                  <span>Watch</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
FriendQuoteLinkPage.displayName = 'FriendQuoteLinkPage';

/**
 * Serene, minimal empty companion page placed on the right side after an odd number
 * of single-quote pages (so the next friend always begins cleanly on an odd left page).
 */
export const FriendQuoteBlankPage = React.forwardRef<
  HTMLDivElement,
  { accent: string }
>(({ accent }, ref) => (
  <div ref={ref} className="h-full w-full">
    <PageShell side="right" bg="cream">
      <div className="flex h-full w-full items-center justify-center">
        <div
          aria-hidden="true"
          className="flex items-center gap-3 opacity-35"
        >
          <span className="h-px w-10 bg-[#1c1b18]" />
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: accent }}
          />
          <span className="h-px w-10 bg-[#1c1b18]" />
        </div>
      </div>
    </PageShell>
  </div>
));
FriendQuoteBlankPage.displayName = 'FriendQuoteBlankPage';
