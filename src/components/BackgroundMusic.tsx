import React, { useEffect, useRef } from 'react';

const YOUTUBE_VIDEO_ID = 'RkRXAvr11es';
const TARGET_VOLUME = 38;
const FADE_IN_MS = 4500;
const FADE_OUT_SEC = 5.5;
const DUCK_FADE_MS = 900;
const RESUME_FADE_MS = 2200;

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  mute: () => void;
  unMute: () => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTGlobal {
  Player: new (
    el: HTMLElement | string,
    opts: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (e: { target: YTPlayerInstance }) => void;
        onStateChange?: (e: { target: YTPlayerInstance; data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTGlobal;
    onYouTubeIframeAPIReady?: () => void;
    __ytApiReadyCallbacks?: Array<() => void>;
  }
}

function loadYouTubeApi(): Promise<YTGlobal> {
  return new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    if (!window.__ytApiReadyCallbacks) {
      window.__ytApiReadyCallbacks = [];
    }
    window.__ytApiReadyCallbacks.push(() => {
      if (window.YT?.Player) resolve(window.YT);
    });

    const existing = document.getElementById('yt-iframe-api');
    if (!existing) {
      const prevCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevCallback?.();
        const queue = window.__ytApiReadyCallbacks || [];
        window.__ytApiReadyCallbacks = [];
        queue.forEach((cb) => cb());
      };

      const script = document.createElement('script');
      script.id = 'yt-iframe-api';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

function easeOutCubic(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - clamped, 3);
}

export interface BackgroundMusicProps {
  /** Softly ducks and pauses the background track while a friend's quote video plays. */
  ducked?: boolean;
}

/**
 * Hidden autoplay YouTube background music player:
 * - Plays automatically on load (with instant silent gesture unlock if browser policy defers autoplay).
 * - Fades in gently at the start, fades out gently near the end, and loops seamlessly.
 * - Softly fades down and pauses while an inline quote video is playing, then fades back in.
 */
export const BackgroundMusic: React.FC<BackgroundMusicProps> = ({
  ducked = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const readyRef = useRef(false);
  const duckedRef = useRef(ducked);
  const userUnlockedRef = useRef(false);
  const loopStartedAtRef = useRef<number | null>(null);
  const duckVolumeRef = useRef<number>(0);
  const targetFadeStartRef = useRef<number>(0);
  const targetFadeFromRef = useRef<number>(0);
  const targetFadeToRef = useRef<number>(TARGET_VOLUME);
  const targetFadeDurRef = useRef<number>(FADE_IN_MS);

  duckedRef.current = ducked;

  useEffect(() => {
    const p = playerRef.current;
    if (!p || !readyRef.current) return;

    const now = performance.now();
    targetFadeStartRef.current = now;
    targetFadeFromRef.current = duckVolumeRef.current;

    if (ducked) {
      targetFadeToRef.current = 0;
      targetFadeDurRef.current = DUCK_FADE_MS;
    } else {
      targetFadeToRef.current = TARGET_VOLUME;
      targetFadeDurRef.current = RESUME_FADE_MS;
      try {
        p.unMute();
        p.playVideo();
      } catch {
        // Ignore playback errors until user interaction
      }
    }
  }, [ducked]);

  useEffect(() => {
    let disposed = false;
    let tickId: ReturnType<typeof setInterval> | null = null;
    const container = mountRef.current;
    if (!container) return;

    const beginPlay = (restartFromZero = false) => {
      const p = playerRef.current;
      if (!p || !readyRef.current || duckedRef.current) return;
      try {
        if (restartFromZero) {
          p.seekTo(0, true);
        }
        p.unMute();
        p.setVolume(0);
        duckVolumeRef.current = 0;
        loopStartedAtRef.current = performance.now();
        targetFadeStartRef.current = performance.now();
        targetFadeFromRef.current = 0;
        targetFadeToRef.current = TARGET_VOLUME;
        targetFadeDurRef.current = FADE_IN_MS;
        p.playVideo();
      } catch {
        // Safe fallback if browser blocks autoplay until first tap
      }
    };

    const handleFirstGesture = () => {
      if (userUnlockedRef.current) return;
      userUnlockedRef.current = true;
      const p = playerRef.current;
      if (!p || !readyRef.current || duckedRef.current) return;
      try {
        const state = p.getPlayerState();
        // 1 = PLAYING
        if (state !== 1) {
          beginPlay(false);
        } else {
          p.unMute();
        }
      } catch {
        beginPlay(false);
      }
    };

    const gestureEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'touchstart',
      'click',
      'keydown',
    ];
    gestureEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstGesture, { passive: true })
    );

    loadYouTubeApi().then((YT) => {
      if (disposed || !mountRef.current) return;

      const hostEl = document.createElement('div');
      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(hostEl);

      playerRef.current = new YT.Player(hostEl, {
        height: 1,
        width: 1,
        videoId: YOUTUBE_VIDEO_ID,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          loop: 0, // We loop manually so fade-out -> fade-in runs smoothly every cycle
          enablejsapi: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            if (disposed) return;
            readyRef.current = true;
            try {
              e.target.setVolume(0);
              if (!duckedRef.current) {
                beginPlay(true);
              }
            } catch {
              // noop
            }
          },
          onStateChange: (e) => {
            if (disposed) return;
            if (e.data === YT.PlayerState.ENDED) {
              // Restart cleanly from 0 with a slow gentle fade-in
              beginPlay(true);
            } else if (
              e.data === YT.PlayerState.PLAYING &&
              loopStartedAtRef.current === null
            ) {
              loopStartedAtRef.current = performance.now();
              targetFadeStartRef.current = performance.now();
              targetFadeFromRef.current = duckVolumeRef.current;
              targetFadeToRef.current = duckedRef.current ? 0 : TARGET_VOLUME;
              targetFadeDurRef.current = FADE_IN_MS;
            }
          },
          onError: () => {
            // Silently ignore embed/network hiccups so book UI never breaks
          },
        },
      });

      // Smooth 100ms volume envelope for start fade-in, end fade-out, loop, & quote ducking
      tickId = setInterval(() => {
        const p = playerRef.current;
        if (disposed || !p || !readyRef.current) return;

        try {
          const state = p.getPlayerState();
          const now = performance.now();
          const fadeElapsed = now - targetFadeStartRef.current;
          const fadeT =
            targetFadeDurRef.current > 0
              ? easeOutCubic(fadeElapsed / targetFadeDurRef.current)
              : 1;
          let desiredVol =
            targetFadeFromRef.current +
            (targetFadeToRef.current - targetFadeFromRef.current) * fadeT;

          // When playing normally, also apply smooth end-of-track fade-out & seamless start fade-in
          if (!duckedRef.current && state === YT.PlayerState.PLAYING) {
            const current = p.getCurrentTime();
            const duration = p.getDuration();

            // Gentle fade-in over first FADE_IN_MS seconds of track
            if (duration > 0 && current < FADE_IN_MS / 1000) {
              const startGain =
                easeOutCubic(current / (FADE_IN_MS / 1000)) * TARGET_VOLUME;
              desiredVol = Math.min(desiredVol, startGain);
            }

            // Gentle fade-out over final FADE_OUT_SEC seconds before looping
            if (duration > FADE_OUT_SEC * 2) {
              const remaining = duration - current;
              if (remaining <= FADE_OUT_SEC && remaining > 0) {
                const outFactor = Math.max(0, remaining / FADE_OUT_SEC);
                desiredVol = Math.min(
                  desiredVol,
                  TARGET_VOLUME * outFactor * outFactor
                );
              }
              if (remaining <= 0.2) {
                beginPlay(true);
                return;
              }
            }
          }

          const rounded = Math.max(0, Math.min(100, Math.round(desiredVol)));
          if (Math.abs(rounded - duckVolumeRef.current) >= 1) {
            duckVolumeRef.current = rounded;
            p.setVolume(rounded);
          }

          // Pause softly once fully ducked so video audio has zero bleed
          if (
            duckedRef.current &&
            duckVolumeRef.current <= 0 &&
            state === YT.PlayerState.PLAYING &&
            fadeT >= 1
          ) {
            p.pauseVideo();
          }
        } catch {
          // Ignore transient iframe API timing errors
        }
      }, 100);
    });

    return () => {
      disposed = true;
      if (tickId) clearInterval(tickId);
      gestureEvents.forEach((evt) =>
        window.removeEventListener(evt, handleFirstGesture)
      );
      readyRef.current = false;
      try {
        playerRef.current?.destroy();
      } catch {
        // noop
      }
      playerRef.current = null;
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      data-testid="background-music-player"
      className="pointer-events-none fixed -bottom-10 -left-10 h-px w-px overflow-hidden opacity-0"
    />
  );
};
