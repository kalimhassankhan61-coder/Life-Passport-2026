import React, { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, X } from 'lucide-react';
import { passportData } from '../data.js';
import { TOTAL_PAGES, type ChapterItem } from '../utils/passportUtils';
import type { LightboxPerson } from './pages/IntroSpreads';
import { PortraitFrame } from './PassportArt';

/* Lightbox modal for inspecting Ashal or any of the 7 friends' portraits & extra photos */
export const PortraitLightbox: React.FC<{
  person: LightboxPerson | null;
  onClose: () => void;
}> = ({ person, onClose }) => {
  const gallery = React.useMemo(() => {
    if (!person) return [];
    const list = [person.photo, ...(person.extraPhotos || [])]
      .map((u) => (u || '').trim())
      .filter((u) => u.length > 0);
    return Array.from(new Set(list));
  }, [person]);

  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    setPhotoIdx(0);
  }, [person]);

  useEffect(() => {
    if (!person) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (gallery.length > 1 && e.key === 'ArrowRight') {
        setPhotoIdx((i) => (i + 1) % gallery.length);
      } else if (gallery.length > 1 && e.key === 'ArrowLeft') {
        setPhotoIdx((i) => (i - 1 + gallery.length) % gallery.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [person, gallery.length, onClose]);

  if (!person) return null;

  const activePhoto = gallery[photoIdx] || person.photo || '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Portrait of ${person.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121e2b]/72 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="slim-scroll relative max-h-[92dvh] w-full max-w-sm overflow-y-auto bg-[#faf7f0] p-3.5 pb-5 shadow-[0_28px_70px_rgba(0,0,0,0.45)] sm:p-4 sm:pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close portrait view"
          className="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#1c1b18] text-[#f4efe3] shadow-md transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:-right-3 sm:-top-3 sm:h-9 sm:w-9"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative">
          <PortraitFrame
            key={activePhoto || 'monogram'}
            photo={activePhoto}
            photoPosition={photoIdx === 0 ? person.photoPosition : undefined}
            photoOrigin={photoIdx === 0 ? person.photoOrigin : undefined}
            photoScale={photoIdx === 0 ? person.photoScale : undefined}
            name={person.name}
            initials={person.initials}
            accent={person.accent}
            shadowColor={person.accent}
            aspectClass="aspect-[1/1]"
            roundPhoto={false}
          />

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setPhotoIdx((i) => (i - 1 + gallery.length) % gallery.length)
                }
                aria-label="Previous photo"
                className="absolute left-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#1c1b18] shadow-md transition-transform hover:scale-105"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setPhotoIdx((i) => (i + 1) % gallery.length)}
                aria-label="Next photo"
                className="absolute right-2 top-1/2 z-10 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/92 text-[#1c1b18] shadow-md transition-transform hover:scale-105"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="absolute bottom-3 right-3 z-10 rounded-full bg-[#1c1b18]/78 px-2.5 py-0.5 font-mono text-[9px] font-medium tracking-widest text-[#faf7f0]">
                {photoIdx + 1} / {gallery.length}
              </span>
            </>
          )}
        </div>

        {gallery.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {gallery.map((src, idx) => (
              <button
                key={`${src}-${idx}`}
                type="button"
                onClick={() => setPhotoIdx(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`h-2 rounded-full transition-all ${
                  idx === photoIdx ? 'w-5' : 'w-2 opacity-35 hover:opacity-70'
                }`}
                style={{ backgroundColor: person.accent }}
              />
            ))}
          </div>
        )}

        <div className="mt-5 flex items-baseline justify-between gap-2">
          <div>
            <h3
              className="font-display text-3xl font-black leading-none"
              style={{ color: person.accent }}
            >
              {person.name.toUpperCase()}
            </h3>
            <p className="mt-1 font-serif text-sm italic text-[#1c1b18]/75">
              “{person.nickname}” · {person.funTitle}
            </p>
          </div>
          {person.since && (
            <span className="font-mono text-[9px] font-semibold tracking-[0.16em] text-[#1c1b18]/50">
              {person.since}
            </span>
          )}
        </div>

        {person.quote && (
          <p className="mt-3 border-t border-[#1c1b18]/15 pt-3 font-serif text-[13px] italic leading-relaxed text-[#1c1b18]/85">
            “{person.quote}”
          </p>
        )}
      </div>
    </div>
  );
};

/* Clean Share modal with live clipboard copy feedback (no window.alert) */
export const ShareDialog: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setCopied(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share Memory Atlas"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121e2b]/68 p-4 backdrop-blur-[3px]"
      onClick={onClose}
    >
      <div
        className="slim-scroll max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[12px] bg-[#f4efe3] p-5 text-[#1c1b18] shadow-[0_28px_70px_rgba(0,0,0,0.4)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-[#4255f5]">
              {passportData.meta.matLabel}
            </p>
            <h3 className="mt-1 font-serif text-2xl font-medium">
              {passportData.meta.shareTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#1c1b18]/20 text-[#1c1b18] transition-colors hover:bg-[#1c1b18]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 font-serif text-sm leading-relaxed text-[#1c1b18]/75">
          {passportData.meta.shareHint}
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-[8px] border border-[#1c1b18]/20 bg-[#faf7f0] p-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate font-mono text-xs text-[#1c1b18]/75">
            {currentUrl}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-[6px] bg-[#1c1b18] px-3.5 py-2 font-mono text-[11px] font-medium text-[#f4efe3] transition-colors hover:bg-[#33312b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

/* Clean Contents drawer to jump directly to any spread or friend */
export const ContentsDrawer: React.FC<{
  open: boolean;
  chapters: ChapterItem[];
  currentPage: number;
  onJump: (pageIndex: number) => void;
  onClose: () => void;
}> = ({ open, chapters, currentPage, onJump, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Atlas contents"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#121e2b]/65 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="max-h-[90dvh] w-full max-w-lg rounded-[12px] bg-[#f4efe3] p-4 text-[#1c1b18] shadow-[0_28px_70px_rgba(0,0,0,0.42)] sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1c1b18]/18 pb-3">
          <div>
            <p className="font-mono text-[9px] font-semibold tracking-[0.18em] text-[#1c1b18]/55">
              ATLAS INDEX
            </p>
            <h3 className="font-display text-3xl font-black leading-none tracking-tight">
              JUMP TO CHAPTER
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close atlas index"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#1c1b18]/20 text-[#1c1b18] transition-colors hover:bg-[#1c1b18]/10"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="slim-scroll mt-4 grid max-h-[60dvh] grid-cols-1 gap-2 overflow-y-auto pr-1 min-[360px]:grid-cols-2 sm:grid-cols-3">
          {chapters.map((ch) => {
            const isActive =
              ch.pageIndex === currentPage ||
              (ch.pageIndex > 0 &&
                ch.pageIndex < TOTAL_PAGES - 1 &&
                currentPage === ch.pageIndex + 1);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => {
                  onJump(ch.pageIndex);
                  onClose();
                }}
                className={`flex items-center justify-between gap-2 rounded-[6px] border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] ${
                  isActive
                    ? 'border-[#1c1b18] bg-[#1c1b18] text-[#f4efe3]'
                    : 'border-[#1c1b18]/18 bg-[#faf7f0] text-[#1c1b18] hover:border-[#1c1b18]/50'
                }`}
              >
                <span className="truncate font-serif text-[13px] font-medium">
                  {ch.label}
                </span>
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: ch.accent || (isActive ? '#f4cb4c' : '#2f4078'),
                  }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
