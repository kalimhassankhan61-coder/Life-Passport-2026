import React from 'react';
import { passportData } from '../../data.js';
import { buildGroupWallEntries } from '../../utils/passportUtils';
import {
  PageShell,
  PortraitFrame,
  SectionHeader,
} from '../PassportArt';
import type { LightboxPerson } from './IntroSpreads';

interface PolaroidCardProps {
  person: ReturnType<typeof buildGroupWallEntries>[number];
  variant: number;
  tilt: number;
  onInspectPerson?: (p: LightboxPerson) => void;
}

const PolaroidTile: React.FC<PolaroidCardProps> = ({
  person,
  variant,
  tilt,
  onInspectPerson,
}) => (
  <button
    type="button"
    onClick={() =>
      onInspectPerson?.({
        name: person.name,
        nickname: person.nickname,
        funTitle: person.funTitle,
        photo: person.photo,
        photoPosition: person.photoPosition,
        photoOrigin: person.photoOrigin,
        photoScale: person.photoScale,
        extraPhotos: person.extraPhotos || [],
        initials: person.initials,
        accent: person.accent,
        quote: person.quote,
        since: `EST. ${person.since}`,
      })
    }
    aria-label={`View ${person.name} up close`}
    className="group relative flex min-w-0 flex-col bg-[#faf7f0] p-1.5 pb-2 text-left shadow-[0_8px_18px_-8px_rgba(0,0,0,0.3)] transition-transform duration-200 hover:z-20 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] @[420px]:p-2.5 @[420px]:pb-3"
    style={{ transform: `rotate(${tilt}deg)` }}
  >
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-1.5 left-1/2 h-2.5 w-9 -translate-x-1/2 opacity-85 @[420px]:-top-2 @[420px]:h-3.5 @[420px]:w-14"
      style={{ backgroundColor: person.accent }}
    />
    <PortraitFrame
      photo={person.photo}
      photoPosition={person.photoPosition}
      photoOrigin={person.photoOrigin}
      photoScale={person.photoScale}
      name={person.name}
      initials={person.initials}
      accent={person.accent}
      shadowColor={person.accent}
      variant={variant}
      aspectClass="aspect-[1/1]"
      roundPhoto={false}
    />
    <div className="mt-2 flex items-baseline justify-between gap-1 px-0.5">
      <span className="truncate pr-1 font-hand text-[16px] font-bold leading-none text-[#1c1b18] @[420px]:text-[20px]">
        {person.name}
      </span>
      <span
        className="shrink-0 font-mono text-[6px] font-semibold tracking-wider @[420px]:text-[7px]"
        style={{ color: person.accent }}
      >
        {person.stampCode}
      </span>
    </div>
  </button>
);

/* PAGE 25: Group Wall Left (Ashal + Himanshu, Anupam, Subhamay) */
export const GroupWallLeftPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const entries = buildGroupWallEntries().slice(0, 4);
  const { groupWall } = passportData;
  const tilts = [-2.1, 1.7, 1.3, -1.8];

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full flex-col justify-between gap-2">
          <SectionHeader
            number={groupWall.sectionNumber}
            label={groupWall.sectionLabel}
          />

          <div className="shrink-0">
            <h2 className="font-display text-[clamp(1.65rem,9.5cqw,2.75rem)] font-black leading-[0.88] tracking-[-0.015em] text-[#1c1b18]">
              {groupWall.heading}
            </h2>
            <p className="mt-1 font-serif text-[10.5px] italic leading-snug text-[#1c1b18]/75 @[420px]:text-[12.5px]">
              {groupWall.subtitle}
            </p>
          </div>

          <div className="my-auto grid grid-cols-2 gap-x-2.5 gap-y-3 py-1 @[420px]:gap-x-4 @[420px]:gap-y-4">
            {entries.map((person, idx) => (
              <PolaroidTile
                key={person.id}
                person={person}
                variant={idx}
                tilt={tilts[idx]}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>
        </div>
      </PageShell>
    </div>
  );
});
GroupWallLeftPage.displayName = 'GroupWallLeftPage';

/* PAGE 26: Group Wall Right (Sabina, Dharitri, Tim, Micheal) */
export const GroupWallRightPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const entries = buildGroupWallEntries().slice(4, 8);
  const { groupWall } = passportData;
  const tilts = [1.9, -1.6, -2.0, 1.4];

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell
        side="right"
        bg="cream"
        dotMarginText={passportData.meta.editionLabel}
      >
        <div className="flex h-full flex-col justify-between gap-2 pr-3 @[420px]:pr-4">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <span className="truncate font-mono text-[8.5px] font-semibold tracking-[0.18em] text-[#1c1b18]/60 @[420px]:text-[9.5px]">
              {groupWall.stampText}
            </span>
            <span className="shrink-0 rounded-full border border-[#1c1b18]/30 px-2.5 py-0.5 font-mono text-[7.5px] font-semibold tracking-widest text-[#1c1b18]/75 @[420px]:text-[8.5px]">
              EST. 2025–2026
            </span>
          </div>

          <div className="my-auto grid grid-cols-2 gap-x-2.5 gap-y-3 py-1 @[420px]:gap-x-4 @[420px]:gap-y-4">
            {entries.map((person, idx) => (
              <PolaroidTile
                key={person.id}
                person={person}
                variant={idx + 4}
                tilt={tilts[idx]}
                onInspectPerson={onInspectPerson}
              />
            ))}
          </div>

          <p className="shrink-0 text-center font-serif text-[12px] italic text-[#1c1b18]/75 @[420px]:text-[14px]">
            Four brothers in 2025. Eight people in 2026. Still one home.
          </p>
        </div>
      </PageShell>
    </div>
  );
});
GroupWallRightPage.displayName = 'GroupWallRightPage';

/* PAGE 29: Closing Poem — Prologue (verbatim) */
export const PoemProloguePage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { prologue } = passportData.poem;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full flex-col justify-between gap-2">
          <div className="flex shrink-0 items-center justify-between border-b border-[#1c1b18]/18 pb-2">
            <span className="font-mono text-[8px] font-semibold tracking-[0.2em] text-[#1c1b18]/55 @[420px]:text-[8.5px]">
              {prologue.eyebrow}
            </span>
            <span className="font-mono text-[8px] tracking-[0.18em] text-[#2c3e75] @[420px]:text-[8.5px]">
              POEM · 1 / 5
            </span>
          </div>

          <div className="my-auto space-y-2.5 py-1 @[420px]:space-y-4">
            {prologue.stanzas.map((stanza, sIdx) => (
              <div key={sIdx} className="space-y-0.5 @[420px]:space-y-1">
                {stanza.map((line, lIdx) => (
                  <p
                    key={lIdx}
                    className="font-serif text-[9.6px] leading-[1.42] text-[#1c1b18]/92 @[360px]:text-[10.4px] @[400px]:text-[11.5px] @[460px]:text-[12.8px] @[460px]:leading-[1.46]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            ))}
          </div>

          <div className="h-3 shrink-0 border-t border-[#1c1b18]/12" />
        </div>
      </PageShell>
    </div>
  );
});
PoemProloguePage.displayName = 'PoemProloguePage';

/* PAGE 30: Closing Poem — I. & II. (verbatim) */
export const PoemPartIAndIIPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { partI, partII } = passportData.poem;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="right" bg="cream" dotMarginText="POEM">
        <div className="flex h-full flex-col justify-between gap-2 pr-3 @[420px]:pr-4">
          <div className="flex shrink-0 items-center justify-between border-b border-[#1c1b18]/18 pb-2">
            <span className="font-mono text-[8px] font-semibold tracking-[0.2em] text-[#1c1b18]/55 @[420px]:text-[8.5px]">
              FOR THE TAPRI
            </span>
            <span className="font-mono text-[8px] tracking-[0.18em] text-[#3d52f0] @[420px]:text-[8.5px]">
              I &amp; II
            </span>
          </div>

          <div className="my-auto flex flex-col gap-3 py-1 @[420px]:gap-5">
            <div>
              <h2 className="font-display text-2xl font-black leading-none text-[#2c3e75] @[360px]:text-3xl @[420px]:text-4xl">
                {partI.heading}
              </h2>
              <div className="mt-1.5 space-y-0.5 @[420px]:mt-2.5 @[420px]:space-y-1">
                {partI.lines.map((line, i) => (
                  <p
                    key={i}
                    className="font-serif text-[9.6px] leading-[1.4] text-[#1c1b18]/92 @[360px]:text-[10.4px] @[400px]:text-[11.4px] @[460px]:text-[12.6px]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="h-px w-12 bg-[#1c1b18]/16" aria-hidden="true" />

            <div>
              <h2 className="font-display text-2xl font-black leading-none text-[#2c3e75] @[360px]:text-3xl @[420px]:text-4xl">
                {partII.heading}
              </h2>
              <div className="mt-1.5 space-y-0.5 @[420px]:mt-2.5 @[420px]:space-y-1">
                {partII.lines.map((line, i) => (
                  <p
                    key={i}
                    className="font-serif text-[9.6px] leading-[1.4] text-[#1c1b18]/92 @[360px]:text-[10.4px] @[400px]:text-[11.4px] @[460px]:text-[12.6px]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="h-3 shrink-0 border-t border-[#1c1b18]/12" />
        </div>
      </PageShell>
    </div>
  );
});
PoemPartIAndIIPage.displayName = 'PoemPartIAndIIPage';

/* PAGE 31: Closing Poem — III. & IV. (verbatim) */
export const PoemPartIIIAndIVPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { partIII, partIV } = passportData.poem;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full flex-col justify-between gap-2">
          <div className="flex shrink-0 items-center justify-between border-b border-[#1c1b18]/18 pb-2">
            <span className="font-mono text-[8px] font-semibold tracking-[0.2em] text-[#1c1b18]/55 @[420px]:text-[8.5px]">
              2026 → 2027
            </span>
            <span className="font-mono text-[8px] tracking-[0.18em] text-[#237a8c] @[420px]:text-[8.5px]">
              III &amp; IV
            </span>
          </div>

          <div className="my-auto flex flex-col gap-3 py-1 @[420px]:gap-5">
            <div>
              <h2 className="font-display text-2xl font-black leading-none text-[#2c3e75] @[360px]:text-3xl @[420px]:text-4xl">
                {partIII.heading}
              </h2>
              <div className="mt-1.5 space-y-0.5 @[420px]:mt-2.5 @[420px]:space-y-1">
                {partIII.lines.map((line, i) => (
                  <p
                    key={i}
                    className="font-serif text-[9.6px] leading-[1.42] text-[#1c1b18]/92 @[360px]:text-[10.4px] @[400px]:text-[11.6px] @[460px]:text-[12.8px]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>

            <div className="h-px w-12 bg-[#1c1b18]/16" aria-hidden="true" />

            <div>
              <h2 className="font-display text-2xl font-black leading-none text-[#2c3e75] @[360px]:text-3xl @[420px]:text-4xl">
                {partIV.heading}
              </h2>
              <div className="mt-1.5 space-y-0.5 @[420px]:mt-2.5 @[420px]:space-y-1">
                {partIV.lines.map((line, i) => (
                  <p
                    key={i}
                    className="font-serif text-[9.6px] leading-[1.42] text-[#1c1b18]/92 @[360px]:text-[10.4px] @[400px]:text-[11.6px] @[460px]:text-[12.8px]"
                  >
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="h-3 shrink-0 border-t border-[#1c1b18]/12" />
        </div>
      </PageShell>
    </div>
  );
});
PoemPartIIIAndIVPage.displayName = 'PoemPartIIIAndIVPage';

/* PAGE 32: Closing Poem — V. (verbatim) */
export const PoemPartVPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { partV } = passportData.poem;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="right" bg="cream" dotMarginText="POEM">
        <div className="flex h-full flex-col justify-between pr-3 @[420px]:pr-4">
          <div className="flex items-center justify-between border-b border-[#1c1b18]/18 pb-2.5">
            <span className="font-mono text-[8.5px] font-semibold tracking-[0.2em] text-[#1c1b18]/55">
              NEW YEAR&apos;S EVE
            </span>
            <span className="font-mono text-[8.5px] tracking-[0.18em] text-[#1f8f6b]">
              2026
            </span>
          </div>

          <div className="my-auto py-4">
            <h2 className="font-display text-5xl font-black leading-none text-[#2c3e75] @[420px]:text-6xl">
              {partV.heading}
            </h2>
            <div className="mt-6 space-y-1.5 @[420px]:mt-8 @[420px]:space-y-2">
              {partV.lines.map((line, i) => (
                <p
                  key={i}
                  className="font-serif text-[13px] leading-[1.58] text-[#1c1b18]/92 @[400px]:text-[14.5px] @[460px]:text-[16px]"
                >
                  {line}
                </p>
              ))}
            </div>
          </div>

          <div className="h-4 border-t border-[#1c1b18]/12" />
        </div>
      </PageShell>
    </div>
  );
});
PoemPartVPage.displayName = 'PoemPartVPage';

/* PAGE 33: Closing Poem — Midnight (verbatim) */
export const PoemMidnightPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { midnight } = passportData.poem;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-center justify-between border-b border-[#1c1b18]/18 pb-2.5">
            <span className="font-mono text-[8.5px] font-semibold tracking-[0.2em] text-[#1c1b18]/55">
              31 → 01
            </span>
            <span className="font-mono text-[8.5px] tracking-[0.18em] text-[#ef6067]">
              2027
            </span>
          </div>

          <div className="my-auto py-3">
            <h2 className="font-serif text-[clamp(2rem,10.5cqw,3.1rem)] italic leading-none text-[#2c3e75]">
              {midnight.heading}
            </h2>
            <div className="mt-5 space-y-4 @[420px]:mt-6 @[420px]:space-y-5">
              {midnight.stanzas.map((stanza, sIdx) => (
                <div key={sIdx} className="space-y-1">
                  {stanza.map((line, lIdx) => (
                    <p
                      key={lIdx}
                      className="font-serif text-[12.5px] leading-[1.52] text-[#1c1b18]/92 @[400px]:text-[13.5px] @[460px]:text-[15px]"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="h-4 border-t border-[#1c1b18]/12" />
        </div>
      </PageShell>
    </div>
  );
});
PoemMidnightPage.displayName = 'PoemMidnightPage';

/* PAGE 30: Dedicated final italic poem page */
export const PoemWindowEndingPage = React.forwardRef<HTMLDivElement, {}>(
  (_, ref) => {
    const { midnight } = passportData.poem;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell side="right" bg="cream" dotMarginText="2027">
          <div className="flex h-full flex-col items-center justify-center pr-3 text-center @[420px]:pr-4">
            <span
              aria-hidden="true"
              className="mb-7 block h-px w-12 bg-[#2c3e75]/35"
            />
            <p className="max-w-[20ch] font-serif text-[clamp(1.45rem,8.5cqw,2.35rem)] italic leading-[1.45] text-[#2c3e75]">
              {midnight.ending}
            </p>
            <span
              aria-hidden="true"
              className="mt-7 block h-px w-12 bg-[#2c3e75]/35"
            />
          </div>
        </PageShell>
      </div>
    );
  }
);
PoemWindowEndingPage.displayName = 'PoemWindowEndingPage';
