import React from 'react';
import { passportData } from '../../data.js';
import {
  HelloSticker,
  PageShell,
  PortraitFrame,
  SectionHeader,
} from '../PassportArt';

export interface LightboxPerson {
  name: string;
  nickname: string;
  funTitle: string;
  photo?: string;
  photoPosition?: string;
  photoOrigin?: string;
  photoScale?: number;
  extraPhotos?: string[];
  initials: string;
  accent: string;
  quote?: string;
  since?: string;
}

/* PAGE 1: About Ashal (Left) */
export const AboutPage = React.forwardRef<
  HTMLDivElement,
  { onInspectPerson?: (p: LightboxPerson) => void }
>(({ onInspectPerson }, ref) => {
  const { about } = passportData;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="cream">
        <div className="flex h-full flex-col justify-between gap-2.5 @[420px]:gap-3.5">
          <SectionHeader number={about.sectionNumber} label={about.sectionLabel} />

          {/* Portrait + real stats split */}
          <div className="grid grid-cols-[1.12fr_0.88fr] items-stretch gap-3.5 @[400px]:gap-5">
            <PortraitFrame
              photo={about.photo}
              photoPosition={about.photoPosition}
              name="Ashal"
              initials={about.initials}
              accent="#4255f5"
              shadowColor="#ef6067"
              variant={0}
              aspectClass="aspect-[1/1.1]"
              onClick={
                onInspectPerson
                  ? () =>
                      onInspectPerson({
                        name: 'Ashal',
                        nickname: about.firstName,
                        funTitle: about.role,
                        photo: about.photo,
                        photoPosition: about.photoPosition,
                        extraPhotos: about.extraPhotos || [],
                        initials: about.initials,
                        accent: '#4255f5',
                        quote: about.bioLine,
                        since: '2025',
                      })
                  : undefined
              }
            />

            <div className="flex min-w-0 flex-col justify-between py-0.5">
              <div>
                <p className="font-mono text-[8px] font-medium tracking-[0.16em] text-[#1c1b18]/60 @[420px]:text-[9.5px]">
                  {about.stat1Label}
                </p>
                <p className="font-display text-3xl font-black leading-[0.9] text-[#4255f5] tabular-nums @[380px]:text-4xl @[460px]:text-5xl">
                  {about.stat1Value}
                </p>
              </div>
              <div className="h-px w-full bg-[#1c1b18]/18" />
              <div>
                <p className="font-mono text-[8px] font-medium tracking-[0.16em] text-[#1c1b18]/60 @[420px]:text-[9.5px]">
                  {about.stat2Label}
                </p>
                <p className="font-display text-3xl font-black leading-[0.9] text-[#1c1b18] tabular-nums @[380px]:text-4xl @[460px]:text-5xl">
                  {about.stat2Value}
                </p>
              </div>
              <div className="h-px w-full bg-[#1c1b18]/18" />
              <div className="space-y-1.5 @[420px]:space-y-2">
                {about.details.map((d) => (
                  <div key={d.label}>
                    <p className="font-mono text-[7px] font-semibold tracking-[0.14em] text-[#1c1b18]/50 @[420px]:text-[8px]">
                      {d.label}
                    </p>
                    <p className="font-serif text-[10.5px] leading-tight text-[#1c1b18]/88 @[420px]:text-[12px]">
                      {d.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Massive condensed name + real bio */}
          <div className="shrink-0">
            <h2
              className="font-display text-[clamp(2.3rem,16cqw,5.2rem)] font-black leading-[0.83] tracking-[-0.015em] text-[#4255f5]"
              style={{ textShadow: '3px 2px 0 rgba(239, 96, 103, 0.75)' }}
            >
              {about.fullName}
            </h2>
            <p className="mt-1.5 font-serif text-[10.5px] italic leading-relaxed text-[#1c1b18]/82 @[360px]:text-[11.2px] @[400px]:mt-2 @[400px]:text-[13px] @[460px]:text-[14.5px]">
              {about.bioLine}
            </p>
          </div>

          {/* Machine-readable passport footer strip */}
          <div className="shrink-0 rounded-[7px] bg-[#e6dfd0]/92 px-2.5 py-1.5 font-mono text-[6.8px] leading-relaxed tracking-[0.07em] text-[#1c1b18]/75 @[360px]:text-[7.5px] @[400px]:px-4 @[400px]:py-2.5 @[400px]:text-[9px] @[400px]:tracking-[0.09em] @[460px]:text-[10px]">
            <div className="truncate">{about.mrzLine1}</div>
            <div className="truncate">{about.mrzLine2}</div>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
AboutPage.displayName = 'AboutPage';

/* PAGE 2: "Our 2026, stamped" — Real 2025 -> 2026 -> 2027 Timeline (Right) */
export const TimelinePage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { timeline, about } = passportData;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell
        side="right"
        bg="cream"
        dotMarginText={passportData.meta.editionLabel}
      >
        <div className="flex h-full flex-col justify-between gap-2">
          <div className="shrink-0 pr-3 @[420px]:pr-4">
            <h2 className="font-display text-[clamp(2rem,11cqw,3.4rem)] font-black leading-[0.88] tracking-[-0.015em] text-[#1c1b18]">
              {timeline.heading}
            </h2>
            <p className="mt-1.5 max-w-[38ch] font-serif text-[11px] leading-snug text-[#1c1b18]/80 @[400px]:text-[12.5px] @[460px]:text-[13.5px]">
              {timeline.intro}
            </p>
          </div>

          {/* Vertical real timeline: 2025, 2026, 2027 */}
          <div className="relative flex flex-1 flex-col justify-evenly gap-2.5 py-2 pr-3 pl-5 @[420px]:pl-6 @[460px]:pr-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-5 left-[9px] top-5 w-[2px] bg-[#1c1b18]/20 @[420px]:left-[11px]"
            />

            {timeline.entries.map((entry) => (
              <div key={entry.year} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[21px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#f4efe3] shadow-sm @[420px]:-left-[23px] @[420px]:h-4 @[420px]:w-4"
                  style={{ backgroundColor: entry.accent }}
                />

                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span
                      className="font-display text-3xl font-black leading-none tabular-nums @[420px]:text-4xl"
                      style={{ color: entry.accent }}
                    >
                      {entry.year}
                    </span>
                    <span className="font-serif text-[12.5px] italic text-[#1c1b18] @[420px]:text-[14.5px]">
                      {entry.title}
                    </span>
                  </div>
                  <span
                    className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[6.5px] font-semibold tracking-[0.14em] @[420px]:text-[7.5px]"
                    style={{ borderColor: entry.accent, color: entry.accent }}
                  >
                    {entry.badge}
                  </span>
                </div>

                <div className="mt-1 space-y-1">
                  {entry.lines.map((line, i) => (
                    <p
                      key={i}
                      className="font-serif text-[10.5px] leading-[1.38] text-[#1c1b18]/86 @[400px]:text-[11.5px] @[460px]:text-[12.5px]"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="relative flex shrink-0 items-end justify-between gap-2 pb-1 pr-2">
            <p className="max-w-[20ch] font-serif text-[11px] italic leading-snug text-[#4255f5] @[400px]:text-[12.5px] @[460px]:text-[14px]">
              {timeline.footnote}
            </p>
            <HelloSticker
              name={about.firstName}
              tagline={about.helloTagline}
              className="relative -bottom-0.5 right-0 origin-bottom-right scale-90 @[460px]:scale-100"
            />
          </div>
        </div>
      </PageShell>
    </div>
  );
});
TimelinePage.displayName = 'TimelinePage';

/* PAGE 3: Our Milestones Hero (Left, Coral Red) */
export const MilestonesHeroPage = React.forwardRef<HTMLDivElement, {}>(
  (_, ref) => {
    const { milestones } = passportData;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell side="left" bg="coral">
          <div className="flex h-full flex-col justify-between">
            <SectionHeader
              number={milestones.sectionNumber}
              label={milestones.sectionLabel}
            />

            <div className="flex flex-col justify-center">
              <div className="font-display text-[clamp(7.5rem,52cqw,17.5rem)] font-black leading-[0.78] tracking-[-0.04em] text-[#1c1b18] tabular-nums">
                {milestones.heroNumber}
              </div>
              <p className="mt-3 font-serif text-[clamp(1.45rem,8cqw,2.4rem)] leading-tight text-[#1c1b18]">
                {milestones.heroSubtitle}
              </p>
              <p className="mt-3 max-w-[30ch] font-serif text-[12.5px] leading-relaxed text-[#1c1b18]/82 @[420px]:text-[15px]">
                {milestones.intro}
              </p>
            </div>

            <div className="flex shrink-0 items-center justify-between border-t border-[#1c1b18]/30 pt-3 font-mono text-[9.5px] tracking-[0.18em] text-[#1c1b18]/80">
              <span>{milestones.stampTop}</span>
              <span>2025 → 2026</span>
            </div>
          </div>
        </PageShell>
      </div>
    );
  }
);
MilestonesHeroPage.displayName = 'MilestonesHeroPage';

/* PAGE 4: Our Milestones Countable Numbers (Right, Coral Red) */
export const MilestonesDetailPage = React.forwardRef<HTMLDivElement, {}>(
  (_, ref) => {
    const { milestones } = passportData;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell
          side="right"
          bg="coral"
          dotMarginText={passportData.meta.editionLabel}
          dotMarginColor="#1c1b18"
        >
          <div className="flex h-full flex-col justify-between gap-2.5 pr-3 @[420px]:pr-4">
            <div className="flex flex-col justify-evenly flex-1">
              {milestones.counts.map((item) => (
                <div
                  key={item.label}
                  className="flex items-end justify-between gap-2 border-t border-[#1c1b18]/32 py-2.5 first:border-t-0 first:pt-0 @[460px]:py-3"
                >
                  <div className="min-w-0">
                    <div className="font-display text-4xl font-black leading-[0.84] text-[#1c1b18] tabular-nums @[420px]:text-5xl @[460px]:text-6xl">
                      {item.number}
                    </div>
                    <p className="mt-1 font-serif text-[10.5px] leading-snug text-[#1c1b18]/80 @[420px]:text-[12px]">
                      {item.note}
                    </p>
                  </div>
                  <span className="shrink-0 pb-1 text-right font-serif text-[12px] italic text-[#1c1b18] @[420px]:text-[14.5px]">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2.5">
              {milestones.eras.map((era) => (
                <div
                  key={era.year}
                  className="rounded-[8px] bg-[#f4efe3]/94 p-3 text-[#1c1b18] shadow-sm"
                >
                  <p className="font-display text-3xl font-black leading-none text-[#ef6067] tabular-nums">
                    {era.year}
                  </p>
                  <p className="mt-1 font-serif text-[12px] font-semibold leading-tight">
                    {era.title}
                  </p>
                  <p className="mt-1 font-serif text-[10px] leading-snug text-[#1c1b18]/78 @[420px]:text-[11px]">
                    {era.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex shrink-0 justify-end pr-1 pt-0.5">
              <div className="-rotate-6 rounded-[6px] border-2 border-[#1c1b18]/35 bg-[#f4efe3] px-4 py-1.5 text-center shadow-[0_8px_18px_-8px_rgba(0,0,0,0.3)]">
                <div className="border border-[#1c1b18]/45 px-3 py-1">
                  <p className="font-mono text-[6.5px] tracking-[0.18em] text-[#1c1b18]/70">
                    {milestones.stampSub}
                  </p>
                  <p className="font-display text-xl font-black leading-tight tracking-tight text-[#1c1b18]">
                    {milestones.stampMain}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </PageShell>
      </div>
    );
  }
);
MilestonesDetailPage.displayName = 'MilestonesDetailPage';

/* PAGE 5: Things That Made Us Us Hero (Left, Mustard Gold) */
export const MadeUsHeroPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { madeUs } = passportData;
  const bars = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="gold">
        <div className="flex h-full flex-col justify-between">
          <SectionHeader
            number={madeUs.sectionNumber}
            label={madeUs.sectionLabel}
          />

          <div>
            <div className="font-display text-[clamp(5.6rem,36cqw,11.5rem)] font-black leading-[0.8] tracking-[-0.03em] text-[#1c1b18] tabular-nums">
              {madeUs.heroStat}
            </div>
            <p className="mt-3 max-w-[30ch] font-serif text-[15px] leading-snug text-[#1c1b18] @[420px]:text-[19px]">
              {madeUs.heroBody}
            </p>
          </div>

          {/* Rhythmic message waveform bar motif echoing daily Tapri chats */}
          <div className="space-y-3 py-2">
            <div className="flex items-end gap-[3px] border-b-[2.5px] border-[#1c1b18] pb-[3px]">
              {bars.map((i) => (
                <span
                  key={`b-${i}`}
                  className="block flex-1 bg-[#1c1b18]"
                  style={{
                    height: `${18 + ((i * 19) % 34)}px`,
                    opacity: 0.78 + ((i % 3) * 0.08),
                  }}
                />
              ))}
            </div>
            <p className="font-mono text-[8.5px] tracking-[0.18em] text-[#1c1b18]/65">
              {madeUs.shelfLabel}
            </p>
          </div>

          <div className="flex shrink-0 items-end gap-4 pt-2">
            <span className="font-display text-4xl font-black leading-none text-[#1c1b18] tabular-nums @[420px]:text-5xl">
              {madeUs.secondaryStat}
            </span>
            <p className="max-w-[24ch] font-serif text-[12px] leading-snug text-[#1c1b18]/85 @[420px]:text-[14px]">
              {madeUs.secondaryNote}
            </p>
          </div>
        </div>
      </PageShell>
    </div>
  );
});
MadeUsHeroPage.displayName = 'MadeUsHeroPage';

/* PAGE 6: Real Online Rituals (Right, Cream) */
export const MadeUsDetailPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { madeUs } = passportData;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell
        side="right"
        bg="cream"
        dotMarginText={passportData.meta.editionLabel}
      >
        <div className="flex h-full flex-col justify-between gap-2 pr-3 @[420px]:pr-4">
          <div className="shrink-0">
            <h2 className="font-serif text-[clamp(1.4rem,7.6cqw,2.2rem)] leading-tight text-[#1c1b18]">
              {madeUs.timelineHeading}
            </h2>
            <p className="mt-1 font-mono text-[7.5px] tracking-[0.15em] text-[#1c1b18]/60 @[420px]:text-[8.5px]">
              {madeUs.timelineSub}
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-evenly gap-1.5 py-0.5 @[420px]:gap-2 @[420px]:py-1">
            {madeUs.items.map((item) => (
              <div
                key={item.code}
                className="postage-edge rounded-[6px] px-2.5 py-1.5 text-[#1c1b18] @[380px]:px-3.5 @[380px]:py-2 @[420px]:px-4 @[420px]:py-2.5"
                style={{
                  backgroundColor: item.color,
                  transform: `rotate(${item.rotate}deg)`,
                }}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-[15px] font-black leading-none tracking-tight @[380px]:text-lg @[420px]:text-xl">
                    {item.title}
                  </span>
                  <span className="shrink-0 font-mono text-[6px] font-semibold tracking-[0.14em] text-[#1c1b18]/60 @[420px]:text-[6.5px] @[420px]:tracking-[0.16em]">
                    {item.code} · {item.tag}
                  </span>
                </div>
                <p className="mt-0.5 font-serif text-[9.5px] leading-snug text-[#1c1b18]/85 @[380px]:text-[10.5px] @[420px]:mt-1 @[420px]:text-[11.5px]">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="shrink-0 text-right font-mono text-[8px] tracking-[0.18em] text-[#1c1b18]/55">
            NO TRIPS, JUST REAL CARE · 2026
          </div>
        </div>
      </PageShell>
    </div>
  );
});
MadeUsDetailPage.displayName = 'MadeUsDetailPage';

/* PAGE 7: Ashal Ki Tapri Origin (Left, Cobalt Blue) */
export const TapriOriginLeftPage = React.forwardRef<HTMLDivElement, {}>(
  (_, ref) => {
    const { tapriOrigin } = passportData;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell side="left" bg="cobalt">
          <div className="flex h-full flex-col justify-between gap-3">
            <SectionHeader
              number={tapriOrigin.sectionNumber}
              label={tapriOrigin.sectionLabel}
              inverted
            />

            <div>
              <p className="font-serif text-[14px] text-[#f8f5ec]/90 @[420px]:text-base">
                {tapriOrigin.eyebrow}
              </p>
              <h2 className="mt-1 font-serif text-[clamp(2.25rem,13cqw,4rem)] font-medium leading-[0.94] text-[#f4cb4c]">
                {tapriOrigin.bigPhraseTop}
                <br />
                <span className="italic">{tapriOrigin.bigPhraseBottom}</span>
              </h2>
              <p className="mt-3 font-serif text-[12px] leading-relaxed text-[#f8f5ec]/88 @[420px]:text-[13.5px]">
                {tapriOrigin.originNote}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {tapriOrigin.founders.map((f) => (
                <div
                  key={f.name}
                  className="rounded-[8px] bg-[#f4efe3] px-3 py-2.5 text-[#1c1b18] shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: f.accent }}
                    />
                    <span className="font-display text-xl font-black leading-none tracking-tight">
                      {f.name.toUpperCase()}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[7px] tracking-[0.12em] text-[#1c1b18]/65">
                    {f.note}
                  </p>
                </div>
              ))}
            </div>

            <p className="shrink-0 text-center font-mono text-[8.5px] tracking-[0.2em] text-[#f4efe3]/75">
              ASHAL KI TAPRI · EST. {tapriOrigin.originYear}
            </p>
          </div>
        </PageShell>
      </div>
    );
  }
);
TapriOriginLeftPage.displayName = 'TapriOriginLeftPage';

/* PAGE 8: From 4 to 8 (Right, Cream) */
export const TapriOriginRightPage = React.forwardRef<HTMLDivElement, {}>(
  (_, ref) => {
    const { tapriOrigin } = passportData;

    return (
      <div ref={ref} className="h-full w-full">
        <PageShell
          side="right"
          bg="cream"
          dotMarginText="TAPRI"
        >
          <div className="flex h-full flex-col justify-between gap-2 pr-3 @[420px]:pr-4">
            <div className="shrink-0">
              <p className="font-mono text-[8px] font-semibold tracking-[0.18em] text-[#4255f5]">
                2025 → 2026
              </p>
              <h2 className="mt-1 font-display text-[clamp(1.9rem,10.5cqw,3.1rem)] font-black leading-[0.88] text-[#1c1b18]">
                {tapriOrigin.rightHeading.toUpperCase()}
              </h2>
              <p className="mt-1.5 font-serif text-[12px] leading-snug text-[#1c1b18]/80 @[420px]:text-[13.5px]">
                {tapriOrigin.rightIntro}
              </p>
            </div>

            {/* Visual 4 -> 8 growth graphic */}
            <div className="flex shrink-0 items-center justify-center gap-4 rounded-[10px] border border-[#1c1b18]/15 bg-[#faf7f0] py-4">
              <div className="text-center">
                <p className="font-display text-5xl font-black leading-none text-[#4255f5] tabular-nums">
                  04
                </p>
                <p className="mt-1 font-mono text-[7px] tracking-[0.16em] text-[#1c1b18]/55">
                  IN 2025
                </p>
              </div>
              <span className="font-serif text-2xl italic text-[#1c1b18]/45">
                →
              </span>
              <div className="text-center">
                <p className="font-display text-5xl font-black leading-none text-[#ef6067] tabular-nums">
                  08
                </p>
                <p className="mt-1 font-mono text-[7px] tracking-[0.16em] text-[#1c1b18]/55">
                  IN 2026
                </p>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-evenly gap-1.5">
              {tapriOrigin.arrivals.map((person, idx) => (
                <div
                  key={person.name}
                  className="flex items-center justify-between gap-2 border-b border-[#1c1b18]/15 py-2 last:border-b-0"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold text-white"
                      style={{ backgroundColor: person.accent }}
                    >
                      {idx + 5}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-xl font-black leading-none text-[#1c1b18]">
                        {person.name.toUpperCase()}
                      </p>
                      <p className="mt-0.5 font-serif text-[9.5px] italic leading-tight text-[#1c1b18]/75 @[380px]:text-[10.5px] @[420px]:text-[11.5px]">
                        {person.via}
                      </p>
                    </div>
                  </div>
                  <span
                    className="shrink-0 font-mono text-[7px] font-semibold tracking-[0.14em]"
                    style={{ color: person.accent }}
                  >
                    2026
                  </span>
                </div>
              ))}
            </div>

            <p className="shrink-0 rounded-[7px] bg-[#eceffe] px-3.5 py-2.5 text-center font-serif text-[11.5px] italic text-[#1c1b18] @[420px]:text-[13px]">
              {tapriOrigin.closingLine}
            </p>
          </div>
        </PageShell>
      </div>
    );
  }
);
TapriOriginRightPage.displayName = 'TapriOriginRightPage';

/* PAGE 9: VOID Creative Studio Hero (Left, Deep Charcoal) */
export const VoidHeroPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { voidStudio } = passportData;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell side="left" bg="charcoal">
        <div className="flex h-full flex-col justify-between gap-3 text-[#f4efe3]">
          <SectionHeader
            number={voidStudio.sectionNumber}
            label={voidStudio.sectionLabel}
            inverted
          />

          <div>
            <p className="font-mono text-[8.5px] tracking-[0.2em] text-[#f4cb4c]">
              {voidStudio.tagline}
            </p>
            <h2 className="mt-1 font-display text-[clamp(4.4rem,28cqw,8.5rem)] font-black leading-[0.8] tracking-[-0.02em] text-[#f4efe3]">
              {voidStudio.headline}
            </h2>
            <p className="mt-2 font-serif text-lg italic text-[#f4cb4c] @[420px]:text-xl">
              {voidStudio.pitchTitle}
            </p>
          </div>

          <div className="space-y-2.5">
            {voidStudio.pitchParagraphs.map((para, i) => (
              <p
                key={i}
                className="font-serif text-[11.5px] leading-relaxed text-[#f4efe3]/88 @[420px]:text-[13px]"
              >
                {para}
              </p>
            ))}
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-2 border-t border-[#f4efe3]/22 pt-3">
            {voidStudio.promiseBadges.map((b) => (
              <div key={b.label} className="text-center">
                <p className="font-display text-3xl font-black leading-none text-[#f4cb4c] tabular-nums">
                  {b.value}
                </p>
                <p className="mt-1 font-mono text-[6.5px] tracking-[0.12em] text-[#f4efe3]/70">
                  {b.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </PageShell>
    </div>
  );
});
VoidHeroPage.displayName = 'VoidHeroPage';

/* PAGE 10: VOID — The Eight & Their Roles (Right, Cream) */
export const VoidRolesPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { voidStudio } = passportData;

  return (
    <div ref={ref} className="h-full w-full">
      <PageShell
        side="right"
        bg="cream"
        dotMarginText="DEC 29"
      >
        <div className="flex h-full flex-col justify-between gap-2 pr-3 @[420px]:pr-4">
          <div className="shrink-0">
            <h2 className="font-display text-[clamp(1.85rem,10.5cqw,3rem)] font-black leading-[0.88] text-[#1c1b18]">
              {voidStudio.rolesHeading}
            </h2>
            <p className="mt-1 font-serif text-[11.5px] italic text-[#1c1b18]/78 @[420px]:text-[13px]">
              {voidStudio.rolesSub}
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-evenly">
            {voidStudio.roster.map((member, i) => (
              <div
                key={member.name}
                className="flex items-center justify-between gap-2 border-b border-[#1c1b18]/14 py-1 last:border-b-0 @[420px]:py-1.5"
              >
                <div className="flex min-w-0 items-center gap-2 @[420px]:gap-2.5">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[7.5px] font-bold text-white @[420px]:text-[8px]"
                    style={{ backgroundColor: member.accent }}
                  >
                    0{i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-[16px] font-black leading-none text-[#1c1b18] @[420px]:text-xl">
                      {member.name.toUpperCase()}
                    </p>
                    <p className="mt-0.5 font-serif text-[9px] italic leading-tight text-[#1c1b18]/78 @[380px]:text-[10px] @[420px]:text-[11px]">
                      {member.role}
                    </p>
                  </div>
                </div>
                <span
                  className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[6.5px] font-semibold tracking-[0.12em] uppercase"
                  style={{ borderColor: member.accent, color: member.accent }}
                >
                  {member.meta}
                </span>
              </div>
            ))}
          </div>

          <p className="shrink-0 text-center font-mono text-[7.5px] tracking-[0.18em] text-[#1c1b18]/55">
            NEAR OR FAR · DEC 29, 2026
          </p>
        </div>
      </PageShell>
    </div>
  );
});
VoidRolesPage.displayName = 'VoidRolesPage';
