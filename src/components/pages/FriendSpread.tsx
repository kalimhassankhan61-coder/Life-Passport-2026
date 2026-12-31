import React, { useState } from 'react';
import { PageShell, PortraitFrame, SectionHeader } from '../PassportArt';
import { useAvailableMedia } from '../../utils/useMediaAvailability';
import type { LightboxPerson } from './IntroSpreads';

export interface FriendQuoteItem {
  src?: string;
  poster?: string;
  externalUrl?: string;
  duration?: string;
  aspectRatio?: string;
  cropScale?: number;
  cropOrigin?: string;
  isAgeRestricted?: boolean;
  quoteLine?: string;
  translation?: string;
  caption: string;
}

export interface FriendRecord {
  id: string;
  number: string;
  name: string;
  nickname: string;
  funTitle: string;
  role: string;
  metaTag: string;
  accent: string;
  accentSoft: string;
  photo: string;
  photoPosition?: string;
  photoOrigin?: string;
  photoScale?: number;
  extraPhotos?: string[];
  initials: string;
  stampCode: string;
  since: string;
  city: string;
  howWeMet: string;
  whatYouAre: string;
  whatIdSay: string;
  message: string;
  quotes?: FriendQuoteItem[];
}

/* Compact stacked-polaroid extra selfie deck — renders ONLY when real extra photos exist */
const ExtraSelfiesStack: React.FC<{
  photos: string[];
  friendName: string;
  accent: string;
}> = ({ photos, friendName, accent }) => {
  const [topIdx, setTopIdx] = useState(0);
  if (photos.length === 0) return null;

  const cycle = () => setTopIdx((i) => (i + 1) % photos.length);
  const stackOrder = photos.map((_, offset) => ({
    src: photos[(topIdx + offset) % photos.length],
    offset,
  }));

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Browse extra photos of ${friendName} (${topIdx + 1} of ${photos.length})`}
      className="group relative h-[78px] w-[72px] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] @[420px]:h-[88px] @[420px]:w-[80px]"
    >
      {[...stackOrder].reverse().map(({ src, offset }) => {
        const rot = offset === 0 ? -4 : offset === 1 ? 6 : -10;
        const shiftX = offset * 4;
        const shiftY = offset * 2;
        return (
          <div
            key={`${src}-${offset}`}
            className="absolute inset-0 bg-[#faf7f0] p-1 pb-3 shadow-[0_6px_14px_rgba(0,0,0,0.22)] transition-transform duration-300"
            style={{
              zIndex: photos.length - offset,
              transform: `translate(${shiftX}px, ${shiftY}px) rotate(${rot}deg)`,
            }}
          >
            <img
              src={src}
              alt={`${friendName} extra`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        );
      })}
      <span
        className="absolute -bottom-1.5 right-0 z-20 rounded-full px-1.5 py-0.5 font-mono text-[6.5px] font-semibold text-white shadow-sm"
        style={{ backgroundColor: accent }}
      >
        {topIdx + 1}/{photos.length}
      </span>
    </button>
  );
};

/* LEFT PAGE: Round-cropped halftone portrait, VOID role label, fun title sticker, name & AKA nickname */
export const FriendLeftPage = React.forwardRef<
  HTMLDivElement,
  { friend: FriendRecord; index: number; onInspectPerson?: (p: LightboxPerson) => void }
>(({ friend, index, onInspectPerson }, ref) => {
  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full min-h-0 flex-col justify-between gap-2">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <SectionHeader
              number={`Friend ${Number(friend.number)}`}
              label={friend.role.toUpperCase()}
              accentBg={friend.accent}
            />
            <span
              className="shrink-0 font-mono text-[7.5px] font-semibold tracking-[0.14em] @[420px]:text-[9.5px] @[420px]:tracking-[0.15em]"
              style={{ color: friend.accent }}
            >
              EST. {friend.since}
            </span>
          </div>

          {/* Framed whole portrait with offset colour block */}
          <div className="relative mx-auto flex min-h-0 w-full flex-1 items-center justify-center py-3">
            <div className="relative aspect-[1/1.02] h-full max-h-[430px] max-w-[88%] @[460px]:max-w-[92%]">
            <div
              aria-hidden="true"
              className="absolute -top-2 left-1/2 z-20 h-4 w-20 -translate-x-1/2 -rotate-2 bg-[#f3e6b8]/88 shadow-sm @[420px]:h-5 @[420px]:w-24"
            />

            <PortraitFrame
              photo={friend.photo}
              photoPosition={friend.photoPosition}
              photoOrigin={friend.photoOrigin}
              photoScale={friend.photoScale}
              name={friend.name}
              initials={friend.initials}
              accent={friend.accent}
              shadowColor={friend.accent}
              variant={index + 1}
              aspectClass="h-full w-full"
              roundPhoto={false}
              onClick={
                onInspectPerson
                  ? () =>
                      onInspectPerson({
                        name: friend.name,
                        nickname: friend.nickname,
                        funTitle: friend.role,
                        photo: friend.photo,
                        photoPosition: friend.photoPosition,
                        photoOrigin: friend.photoOrigin,
                        photoScale: friend.photoScale,
                        extraPhotos: friend.extraPhotos || [],
                        initials: friend.initials,
                        accent: friend.accent,
                        quote: friend.whatIdSay,
                        since: `EST. ${friend.since}`,
                      })
                  : undefined
              }
            />

            {/* Fun loving title sticker */}
            <div
              className="absolute -bottom-2 right-0 z-20 max-w-[92%] -rotate-2 rounded-[5px] border-2 border-[#f4efe3] px-3 py-1 text-white shadow-md @[420px]:-right-1 @[420px]:px-3.5 @[420px]:py-1.5"
              style={{ backgroundColor: friend.accent }}
            >
              <span className="block truncate font-mono text-[7.5px] font-semibold tracking-[0.13em] uppercase @[420px]:text-[9.5px]">
                {friend.funTitle}
              </span>
            </div>
            </div>
          </div>

          {/* Big condensed name + AKA nickname + meta */}
          <div className="shrink-0">
            <h2
              className="font-display text-[clamp(2.35rem,14cqw,4.3rem)] font-black leading-[0.85] tracking-[-0.015em]"
              style={{
                color: friend.accent,
                textShadow: '2px 2px 0 rgba(28, 27, 24, 0.14)',
              }}
            >
              {friend.name.toUpperCase()}
            </h2>

            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[#1c1b18]/20 pt-2">
              <p className="truncate font-serif text-[12.5px] text-[#1c1b18]/85 @[420px]:text-[14.5px]">
                AKA{' '}
                <span className="pr-1 font-hand text-xl font-bold text-[#1c1b18] @[420px]:text-2xl">
                  “{friend.nickname}”
                </span>
              </p>
              <span className="shrink-0 font-mono text-[7.5px] tracking-[0.13em] text-[#1c1b18]/60 @[420px]:text-[9px]">
                {friend.metaTag}
              </span>
            </div>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
FriendLeftPage.displayName = 'FriendLeftPage';

/* RIGHT PAGE: How we met, What you are to me, What I'd say to you, Note from Ashal & optional extra selfies deck */
export const FriendRightPage = React.forwardRef<
  HTMLDivElement,
  { friend: FriendRecord }
>(({ friend }, ref) => {
  const availableExtraPhotos = useAvailableMedia(
    friend.extraPhotos || [],
    'image'
  );

  const hasExtrasBar = availableExtraPhotos.length > 0;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell
        side="right"
        bg="cream"
        dotMarginText={`FRIEND ${friend.number}`}
        dotMarginColor={friend.accent}
      >
        <div className="flex h-full min-h-0 flex-col justify-between gap-1.5 pr-2.5 @[420px]:gap-2.5 @[460px]:pr-4">
          {/* Header + circular passport stamp */}
          <div className="flex shrink-0 items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[7px] font-semibold tracking-[0.15em] text-[#1c1b18]/60 @[380px]:text-[7.5px] @[420px]:text-[8.5px] @[420px]:tracking-[0.18em]">
                FRIEND {Number(friend.number)} OF 7 · {friend.role.toUpperCase()}
              </p>
              <h3 className="mt-0.5 font-serif text-[16px] italic leading-tight text-[#1c1b18] @[380px]:text-lg @[420px]:text-xl @[460px]:text-[24px]">
                {friend.funTitle}
              </h3>
            </div>

            <div
              className="flex h-12 w-12 shrink-0 rotate-[10deg] flex-col items-center justify-center rounded-full border-2 text-center @[420px]:h-14 @[420px]:w-14"
              style={{
                borderColor: friend.accent,
                color: friend.accent,
                boxShadow: `inset 0 0 0 2px #f4efe3, inset 0 0 0 3px ${friend.accent}66`,
              }}
            >
              <span className="font-display text-sm font-black leading-none @[420px]:text-base">
                {friend.stampCode}
              </span>
              <span className="mt-0.5 font-mono text-[5.5px] tracking-wider @[420px]:text-[6.5px]">
                {friend.since}
              </span>
            </div>
          </div>

          {/* How we met */}
          <div className="border-t border-[#1c1b18]/18 pt-1.5 @[420px]:pt-2">
            <p
              className="font-mono text-[7px] font-semibold tracking-[0.16em] @[420px]:text-[8.5px] @[420px]:tracking-[0.18em]"
              style={{ color: friend.accent }}
            >
              HOW WE MET
            </p>
            <p className="mt-0.5 font-serif text-[9.6px] leading-[1.34] text-[#1c1b18]/90 @[360px]:text-[10.4px] @[400px]:text-[11.2px] @[460px]:mt-1 @[460px]:text-[12.5px] @[460px]:leading-[1.38]">
              {friend.howWeMet}
            </p>
          </div>

          {/* What you are to me */}
          <div className="border-t border-[#1c1b18]/18 pt-1.5 @[420px]:pt-2">
            <p
              className="font-mono text-[7px] font-semibold tracking-[0.16em] @[420px]:text-[8.5px] @[420px]:tracking-[0.18em]"
              style={{ color: friend.accent }}
            >
              WHAT YOU ARE TO ME
            </p>
            <p className="mt-0.5 font-serif text-[9.6px] leading-[1.34] text-[#1c1b18]/90 @[360px]:text-[10.4px] @[400px]:text-[11.2px] @[460px]:mt-1 @[460px]:text-[12.5px] @[460px]:leading-[1.38]">
              {friend.whatYouAre}
            </p>
          </div>

          {/* What I'd say to you (explicitly Ashal's words, never their quote) */}
          <div
            className="rounded-[7px] px-2.5 py-1.5 @[420px]:px-3 @[420px]:py-2 @[460px]:px-4 @[460px]:py-2.5"
            style={{ backgroundColor: friend.accentSoft }}
          >
            <p
              className="font-mono text-[6.8px] font-semibold tracking-[0.16em] @[420px]:text-[8px] @[420px]:tracking-[0.18em]"
              style={{ color: friend.accent }}
            >
              WHAT I&apos;D SAY TO YOU
            </p>
            <p className="mt-0.5 font-serif text-[10.5px] italic leading-snug text-[#1c1b18] @[360px]:text-[11.2px] @[400px]:text-[12.2px] @[460px]:mt-1 @[460px]:text-[14px]">
              “{friend.whatIdSay}”
            </p>
          </div>

          {/* Note from Ashal */}
          <div className="shrink-0">
            <div className="relative rounded-[7px] border border-[#1c1b18]/18 bg-[#faf7f0] px-2.5 py-1.5 shadow-[0_6px_14px_-8px_rgba(0,0,0,0.2)] @[420px]:px-3 @[420px]:py-2 @[460px]:px-4 @[460px]:py-2.5">
              <p className="font-mono text-[6.8px] font-semibold tracking-[0.16em] text-[#1c1b18]/55 @[420px]:text-[8px] @[420px]:tracking-[0.18em]">
                NOTE FROM ASHAL
              </p>
              <p className="mt-0.5 font-hand text-[14.5px] font-semibold leading-[1.1] text-[#1c1b18] @[360px]:text-[15.5px] @[400px]:text-[18px] @[460px]:mt-1 @[460px]:text-[21px] @[460px]:leading-[1.12]">
                {friend.message}
              </p>
            </div>
          </div>

          {/* Conditional extra selfie polaroid deck */}
          {hasExtrasBar && (
            <div className="flex shrink-0 items-center justify-end gap-2 pt-0.5">
              <ExtraSelfiesStack
                photos={availableExtraPhotos}
                friendName={friend.name}
                accent={friend.accent}
              />
            </div>
          )}
        </div>
      </PageShell>
    </div>
  );
});
FriendRightPage.displayName = 'FriendRightPage';
