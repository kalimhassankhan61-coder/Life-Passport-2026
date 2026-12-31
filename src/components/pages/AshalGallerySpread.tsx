import React, { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { passportData } from '../../data.js';
import { PageShell, SectionHeader } from '../PassportArt';
import type { LightboxPerson } from './IntroSpreads';

const STORAGE_KEY = 'memory-atlas-ashal-2026-gallery';

type SavedMap = Record<string, string>;

function readSavedPhotos(): SavedMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as SavedMap) : {};
  } catch {
    return {};
  }
}

function writeSavedPhotos(map: SavedMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors so the UI never breaks
  }
}

interface GalleryFrameData {
  slot: string;
  photo: string;
  photoPosition?: string;
  caption: string;
  note: string;
  accent: string;
  tilt: number;
  filter?: string;
}

interface PolaroidSlotProps {
  frame: GalleryFrameData;
  savedUrl?: string;
  compact?: boolean;
  onSavePhoto: (slot: string, dataUrl: string) => void;
  onInspectPerson?: (p: LightboxPerson) => void;
}

const GalleryPolaroidSlot: React.FC<PolaroidSlotProps> = ({
  frame,
  savedUrl,
  compact = false,
  onSavePhoto,
  onInspectPerson,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const candidateSrc = savedUrl || frame.photo;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(candidateSrc && failedSrc !== candidateSrc);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFailedSrc(null);
        onSavePhoto(frame.slot, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleCardClick = () => {
    if (showImage && onInspectPerson) {
      onInspectPerson({
        name: frame.caption,
        nickname: `Photo ${Number(frame.slot)} of 20`,
        funTitle: 'Ashal · 2026',
        photo: candidateSrc,
        photoPosition: frame.photoPosition,
        extraPhotos: [],
        initials: 'A',
        accent: frame.accent,
        quote: frame.note,
        since: '2026',
      });
    } else {
      inputRef.current?.click();
    }
  };

  return (
    <div
      className={`group relative flex h-full min-h-0 min-w-0 flex-col bg-[#faf7f0] shadow-[0_8px_18px_-9px_rgba(0,0,0,0.3)] transition-transform duration-200 hover:z-20 hover:scale-[1.03] ${
        compact
          ? 'p-1 pb-2 @[420px]:p-1.5 @[420px]:pb-2.5'
          : 'p-1.5 pb-3 @[420px]:p-2 @[420px]:pb-3.5'
      }`}
      style={{ transform: `rotate(${frame.tilt}deg)` }}
    >
      {/* Pastel tape strip */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -top-1 left-1/2 z-20 -translate-x-1/2 opacity-80 ${
          compact
            ? 'h-1.5 w-7 @[420px]:h-2 @[420px]:w-9'
            : 'h-2 w-8 @[420px]:h-2.5 @[420px]:w-10'
        }`}
        style={{ backgroundColor: frame.accent }}
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label={`Upload photo for frame ${frame.slot}`}
      />

      {/* Cover-fit photo positioned so faces stay cleanly in frame */}
      <button
        type="button"
        onClick={handleCardClick}
        aria-label={
          showImage
            ? `Inspect Ashal photo frame ${frame.slot}`
            : `Choose a photo for frame ${frame.slot}`
        }
        className="relative min-h-0 w-full flex-1 overflow-hidden border border-[#1c1b18]/12 bg-[#ebe5d8] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18]"
      >
        {showImage ? (
          <img
            src={candidateSrc}
            alt={`Ashal photo ${frame.slot}`}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(candidateSrc)}
            className="h-full w-full object-cover"
            style={{
              objectPosition: frame.photoPosition || '50% 30%',
              ...(frame.filter ? { filter: frame.filter } : {}),
            }}
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#f5f0e5]">
            <div
              aria-hidden="true"
              className="halftone-grid absolute inset-0 opacity-16"
              style={{ backgroundSize: '5px 5px' }}
            />
            <span
              className={`relative z-10 font-display font-black leading-none tracking-tight ${
                compact ? 'text-2xl @[420px]:text-3xl' : 'text-3xl @[420px]:text-4xl'
              }`}
              style={{ color: frame.accent }}
            >
              {frame.slot}
            </span>
            <span className="relative z-10 mt-1 flex items-center gap-1 rounded-full bg-[#f5f0e5]/92 px-2 py-0.5 font-mono text-[6px] font-semibold tracking-[0.14em] text-[#1c1b18]/68 @[420px]:text-[6.8px]">
              <Camera className="h-2.5 w-2.5" aria-hidden="true" />
              2026
            </span>
          </div>
        )}
      </button>

      {/* Subtle hover-only replace control tucked into the bottom polaroid lip */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          inputRef.current?.click();
        }}
        title={`Replace frame ${frame.slot}`}
        aria-label={`Replace photo in frame ${frame.slot}`}
        className="absolute bottom-0.5 right-1 z-20 flex h-4 w-4 items-center justify-center rounded-full text-[#1c1b18]/45 opacity-0 transition-opacity hover:bg-[#1c1b18]/10 hover:text-[#1c1b18] focus-visible:opacity-100 group-hover:opacity-100"
      >
        <Camera className="h-2.5 w-2.5" aria-hidden="true" />
      </button>
    </div>
  );
};

function useGalleryPhotos() {
  const [savedPhotos, setSavedPhotos] = useState<SavedMap>({});

  useEffect(() => {
    setSavedPhotos(readSavedPhotos());
  }, []);

  const savePhoto = (slot: string, dataUrl: string) => {
    setSavedPhotos((prev) => {
      const next = { ...prev, [slot]: dataUrl };
      writeSavedPhotos(next);
      return next;
    });
  };

  return { savedPhotos, savePhoto };
}

/* PAGE 5: Ashal's 2026 Roll (1 of 2) — Left (Frames 01–04) */
export const AshalGalleryLeftPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const { ashalGallery } = passportData;
  const { savedPhotos, savePhoto } = useGalleryPhotos();
  const leftFrames = ashalGallery.frames.slice(0, 4);

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream" compactPadding scrollable={false}>
        <div className="flex h-full min-h-0 flex-col justify-between gap-1.5 @[420px]:gap-2">
          <div className="shrink-0 space-y-0.5 @[420px]:space-y-1">
            <SectionHeader
              number={ashalGallery.sectionNumber}
              label={ashalGallery.sectionLabel}
            />
            <div>
              <h2 className="font-display text-[clamp(1.35rem,8.5cqw,2.45rem)] font-black leading-[0.88] tracking-[-0.015em] text-[#4255f5]">
                {ashalGallery.heading}
              </h2>
              <p className="mt-0.5 font-serif text-[8.8px] italic leading-snug text-[#1c1b18]/78 @[380px]:text-[9.5px] @[420px]:mt-1 @[420px]:text-[11px]">
                {ashalGallery.subtitle}
              </p>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-x-2 gap-y-2 py-0.5 @[420px]:gap-x-3 @[420px]:gap-y-2.5">
            {leftFrames.map((frame) => (
              <GalleryPolaroidSlot
                key={frame.slot}
                frame={frame}
                savedUrl={savedPhotos[frame.slot]}
                onSavePhoto={savePhoto}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between border-t border-[#1c1b18]/14 pt-1 font-mono text-[6.8px] tracking-[0.15em] text-[#1c1b18]/58 @[420px]:text-[7.8px]">
            <span>FRAMES 1–4 OF 20</span>
            <span>ASHAL · 2026</span>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
AshalGalleryLeftPage.displayName = 'AshalGalleryLeftPage';

/* PAGE 6: Ashal's 2026 Roll (1 of 2) — Right (Frames 05–10) */
export const AshalGalleryRightPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const { ashalGallery } = passportData;
  const { savedPhotos, savePhoto } = useGalleryPhotos();
  const rightFrames = ashalGallery.frames.slice(4, 10);

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="right" bg="cream" dotMarginText="PART 1" compactPadding scrollable={false}>
        <div className="flex h-full min-h-0 flex-col justify-between gap-1 pr-2 @[420px]:gap-1.5 @[420px]:pr-3.5">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="truncate font-mono text-[7px] font-semibold tracking-[0.14em] text-[#1c1b18]/60 @[420px]:text-[8.5px] @[420px]:tracking-[0.16em]">
              {ashalGallery.rightTag}
            </span>
            <span className="shrink-0 rounded-full border border-[#4255f5]/45 px-1.5 py-0.5 font-mono text-[6.2px] font-semibold tracking-widest text-[#4255f5] @[420px]:px-2 @[420px]:text-[7.3px]">
              {ashalGallery.rightBadge}
            </span>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-x-1.5 gap-y-2 py-0.5 @[420px]:gap-x-3 @[420px]:gap-y-2.5">
            {rightFrames.map((frame) => (
              <GalleryPolaroidSlot
                key={frame.slot}
                frame={frame}
                savedUrl={savedPhotos[frame.slot]}
                compact
                onSavePhoto={savePhoto}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>

          <p className="shrink-0 border-t border-[#1c1b18]/12 pt-1 text-center font-serif text-[9.5px] italic text-[#1c1b18]/75 @[420px]:text-[11px]">
            {ashalGallery.footerNote}
          </p>
        </div>
      </PageShell>
    </div>
  );
});
AshalGalleryRightPage.displayName = 'AshalGalleryRightPage';

/* PAGE 7: Ashal's 2026 Roll (2 of 2) — Left (Frames 11–14) */
export const AshalGalleryPart2LeftPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const { ashalGallery } = passportData;
  const { savedPhotos, savePhoto } = useGalleryPhotos();
  const leftFrames = ashalGallery.frames.slice(10, 14);

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream" compactPadding scrollable={false}>
        <div className="flex h-full min-h-0 flex-col justify-between gap-1.5 @[420px]:gap-2">
          <div className="shrink-0 space-y-0.5 @[420px]:space-y-1">
            <SectionHeader
              number={ashalGallery.part2SectionNumber}
              label={ashalGallery.part2SectionLabel}
            />
            <div>
              <h2 className="font-display text-[clamp(1.35rem,8.5cqw,2.45rem)] font-black leading-[0.88] tracking-[-0.015em] text-[#4255f5]">
                {ashalGallery.part2Heading}
              </h2>
              <p className="mt-0.5 font-serif text-[8.8px] italic leading-snug text-[#1c1b18]/78 @[380px]:text-[9.5px] @[420px]:mt-1 @[420px]:text-[11px]">
                {ashalGallery.part2Subtitle}
              </p>
            </div>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-x-2 gap-y-2 py-0.5 @[420px]:gap-x-3 @[420px]:gap-y-2.5">
            {leftFrames.map((frame) => (
              <GalleryPolaroidSlot
                key={frame.slot}
                frame={frame}
                savedUrl={savedPhotos[frame.slot]}
                onSavePhoto={savePhoto}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>

          <div className="flex shrink-0 items-center justify-between border-t border-[#1c1b18]/14 pt-1 font-mono text-[6.8px] tracking-[0.15em] text-[#1c1b18]/58 @[420px]:text-[7.8px]">
            <span>FRAMES 11–14 OF 20</span>
            <span>ASHAL · 2026</span>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
AshalGalleryPart2LeftPage.displayName = 'AshalGalleryPart2LeftPage';

/* PAGE 8: Ashal's 2026 Roll (2 of 2) — Right (Frames 15–20) */
export const AshalGalleryPart2RightPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const { ashalGallery } = passportData;
  const { savedPhotos, savePhoto } = useGalleryPhotos();
  const rightFrames = ashalGallery.frames.slice(14, 20);

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="right" bg="cream" dotMarginText="PART 2" compactPadding scrollable={false}>
        <div className="flex h-full min-h-0 flex-col justify-between gap-1 pr-2 @[420px]:gap-1.5 @[420px]:pr-3.5">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="truncate font-mono text-[7px] font-semibold tracking-[0.14em] text-[#1c1b18]/60 @[420px]:text-[8.5px] @[420px]:tracking-[0.16em]">
              {ashalGallery.part2RightTag}
            </span>
            <span className="shrink-0 rounded-full border border-[#4255f5]/45 px-1.5 py-0.5 font-mono text-[6.2px] font-semibold tracking-widest text-[#4255f5] @[420px]:px-2 @[420px]:text-[7.3px]">
              {ashalGallery.part2RightBadge}
            </span>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-3 gap-x-1.5 gap-y-2 py-0.5 @[420px]:gap-x-3 @[420px]:gap-y-2.5">
            {rightFrames.map((frame) => (
              <GalleryPolaroidSlot
                key={frame.slot}
                frame={frame}
                savedUrl={savedPhotos[frame.slot]}
                compact
                onSavePhoto={savePhoto}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>

          <p className="shrink-0 border-t border-[#1c1b18]/12 pt-1 text-center font-serif text-[9.5px] italic text-[#1c1b18]/75 @[420px]:text-[11px]">
            {ashalGallery.part2FooterNote}
          </p>
        </div>
      </PageShell>
    </div>
  );
});
AshalGalleryPart2RightPage.displayName = 'AshalGalleryPart2RightPage';
