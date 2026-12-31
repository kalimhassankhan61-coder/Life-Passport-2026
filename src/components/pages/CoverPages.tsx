import React from 'react';
import { passportData } from '../../data.js';
import { SilverFoilEmblem } from '../PassportArt';

export const FrontCoverPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { cover } = passportData;

  return (
    <div
      ref={ref}
      data-density="hard"
      className="passport-page leather-cover @container relative h-full w-full overflow-hidden rounded-r-[22px] rounded-l-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      {/* Left leather spine groove & binding crease */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#172348]/85 via-[#253668]/40 to-transparent @[420px]:w-9"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[17px] w-[3px] bg-[#101836]/70 shadow-[1px_0_0_rgba(160,185,255,0.2)] @[420px]:left-[22px]"
      />

      {/* Perimeter embossed stitching line */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 left-7 rounded-r-[14px] rounded-l-[4px] border border-dashed border-[#b6c8ef]/30 @[420px]:inset-3.5 @[420px]:left-9"
      />

      {/* Main embossed silver-foil layout */}
      <div className="relative z-10 flex h-full w-full flex-col justify-between py-6 pl-10 pr-5 text-[#d4dff5] @[420px]:py-8 @[420px]:pl-13 @[420px]:pr-7 @[460px]:py-9 @[460px]:pl-14 @[460px]:pr-8">
        {/* Top row */}
        <div className="flex items-start justify-between gap-2">
          <span className="font-mono text-[8px] font-semibold tracking-[0.18em] text-[#dce7fc]/85 @[420px]:text-[9px]">
            {cover.topLeft}
          </span>
          <span className="font-mono text-[8px] font-semibold tracking-[0.18em] text-[#dce7fc]/85 @[420px]:text-[9px]">
            {cover.topRight}
          </span>
        </div>

        {/* Title block */}
        <div className="mt-4 text-center @[420px]:mt-6">
          <h1 className="font-display text-[clamp(2.6rem,14cqw,4.35rem)] font-black leading-[0.86] tracking-[0.02em] text-[#d6e2f8] drop-shadow-[0_1px_1px_rgba(10,16,40,0.65)]">
            {cover.titleLine1}
            <br />
            {cover.titleLine2}
          </h1>
        </div>

        {/* Center holographic foil dot-matrix emblem */}
        <div className="flex flex-1 items-center justify-center py-2">
          <SilverFoilEmblem />
        </div>

        {/* Bottom owner name */}
        <div className="text-center">
          <p className="font-mono text-[10px] font-semibold tracking-[0.26em] text-[#d8e3f9]/90 @[420px]:text-[11px]">
            {cover.owner}
          </p>
          <p className="mt-1.5 font-serif text-[10.5px] italic text-[#c4d3f2]/55 @[420px]:mt-2 @[420px]:text-[11px]">
            Tap or drag corner to open
          </p>
        </div>
      </div>
    </div>
  );
});

FrontCoverPage.displayName = 'FrontCoverPage';

export const BackCoverPage = React.forwardRef<HTMLDivElement, {}>((_, ref) => {
  const { cover } = passportData;

  return (
    <div
      ref={ref}
      data-density="hard"
      className="passport-page leather-cover @container relative h-full w-full overflow-hidden rounded-l-[22px] rounded-r-[6px] shadow-[0_24px_60px_rgba(0,0,0,0.48)]"
    >
      {/* Right leather spine groove */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-[#172348]/85 via-[#253668]/40 to-transparent @[420px]:w-9"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-[17px] w-[3px] bg-[#101836]/70 shadow-[-1px_0_0_rgba(160,185,255,0.2)] @[420px]:right-[22px]"
      />

      {/* Perimeter stitching */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 right-7 rounded-l-[14px] rounded-r-[4px] border border-dashed border-[#b6c8ef]/30 @[420px]:inset-3.5 @[420px]:right-9"
      />

      <div className="relative z-10 flex h-full w-full flex-col items-center justify-between py-6 pl-5 pr-10 text-[#d4dff5] @[420px]:py-8 @[420px]:pl-7 @[420px]:pr-12 @[460px]:py-9">
        <div className="h-4" />
        <SilverFoilEmblem debossed />
        <p className="text-center font-mono text-[7.5px] font-medium tracking-[0.2em] text-[#d8e3f9]/70 @[420px]:text-[9px] @[420px]:tracking-[0.22em]">
          {cover.backCaption}
        </p>
      </div>
    </div>
  );
});

BackCoverPage.displayName = 'BackCoverPage';
