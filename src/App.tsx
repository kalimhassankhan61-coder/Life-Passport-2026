/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import HTMLFlipBook from 'react-pageflip';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { passportData } from './data.js';
import {
  TOTAL_PAGES,
  buildChapters,
  clampBookDimensions,
  computeCenterEdgeDragPoint,
  getActiveFriendId,
  getFriendQuotePageCount,
  getFriendQuoteStartPage,
  getInitialActiveQuotePage,
  getNextAutoQuotePage,
  getNextPageTarget,
  getPrevPageTarget,
  getQuoteVideoPageIndices,
  getVisiblePageIndices,
  shouldInterceptCenterEdgeDrag,
  type BookBounds,
} from './utils/passportUtils';
import {
  SnowBackground,
  SnowfallOverlay,
} from './components/SnowBackground';
import { BackgroundMusic } from './components/BackgroundMusic';
import { FriendAnimals } from './components/FriendAnimals';
import { PeekingStickers } from './components/PassportArt';
import { BackCoverPage, FrontCoverPage } from './components/pages/CoverPages';
import {
  AboutPage,
  MadeUsDetailPage,
  MadeUsHeroPage,
  MilestonesDetailPage,
  MilestonesHeroPage,
  TapriOriginLeftPage,
  TapriOriginRightPage,
  TimelinePage,
  VoidHeroPage,
  VoidRolesPage,
  type LightboxPerson,
} from './components/pages/IntroSpreads';
import {
  FriendLeftPage,
  FriendRightPage,
} from './components/pages/FriendSpread';
import {
  FriendQuoteBlankPage,
  FriendQuoteLinkPage,
  FriendQuoteVideoPage,
} from './components/pages/FriendQuoteSpread';
import {
  AshalGalleryLeftPage,
  AshalGalleryPart2LeftPage,
  AshalGalleryPart2RightPage,
  AshalGalleryRightPage,
} from './components/pages/AshalGallerySpread';
import {
  GroupWallLeftPage,
  GroupWallRightPage,
  PoemMidnightPage,
  PoemPartIAndIIPage,
  PoemPartIIIAndIVPage,
  PoemPartVPage,
  PoemProloguePage,
  PoemWindowEndingPage,
} from './components/pages/ClosingSpreads';
import {
  ContentsDrawer,
  PortraitLightbox,
} from './components/OverlayModals';

interface FlipBookHandle {
  pageFlip: () => {
    flipNext: (corner?: 'top' | 'bottom') => void;
    flipPrev: (corner?: 'top' | 'bottom') => void;
    flip: (page: number, corner?: 'top' | 'bottom') => void;
    turnToPage: (page: number) => void;
    getCurrentPageIndex: () => number;
    getBoundsRect: () => BookBounds;
    startUserTouch: (pos: { x: number; y: number }) => void;
    userMove: (pos: { x: number; y: number }, isTouch: boolean) => void;
    userStop: (pos: { x: number; y: number }, isSwipe?: boolean) => void;
    getUI?: () => {
      checkTarget?: (target: EventTarget | null) => boolean;
      __tapPatched?: boolean;
    };
  };
}

export default function App() {
  const flipRef = useRef<FlipBookHandle | null>(null);
  const bookWrapperRef = useRef<HTMLDivElement | null>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [contentsOpen, setContentsOpen] = useState(false);
  const [edgeCursor, setEdgeCursor] = useState<'default' | 'grab' | 'grabbing'>('default');
  const [inspectPerson, setInspectPerson] = useState<LightboxPerson | null>(null);
  const [activeQuotePage, setActiveQuotePage] = useState<number | null>(null);
  const [quoteMuted, setQuoteMuted] = useState(false);

  const [dims, setDims] = useState(() =>
    clampBookDimensions(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );

  const chapters = useMemo(() => buildChapters(), []);
  const quotePageIndices = useMemo(() => getQuoteVideoPageIndices(), []);
  const visiblePages = useMemo(
    () => getVisiblePageIndices(currentPage, dims.isPortrait),
    [currentPage, dims.isPortrait]
  );
  const activeFriendId = useMemo(
    () => getActiveFriendId(currentPage, dims.isPortrait),
    [currentPage, dims.isPortrait]
  );

  const isClosedFront = currentPage === 0;
  const isClosedBack = currentPage >= TOTAL_PAGES - 1;
  const modalOpen = contentsOpen || Boolean(inspectPerson);

  // Auto-select the first (left-side on desktop) quote video when entering a quote spread
  useEffect(() => {
    setActiveQuotePage(
      getInitialActiveQuotePage(currentPage, dims.isPortrait, quotePageIndices)
    );
  }, [currentPage, dims.isPortrait, quotePageIndices]);

  const handleQuoteEnded = useCallback(
    (endedPage: number) => {
      const next = getNextAutoQuotePage(
        endedPage,
        currentPage,
        dims.isPortrait,
        quotePageIndices
      );
      if (next !== null) {
        setActiveQuotePage(next);
      }
    },
    [currentPage, dims.isPortrait, quotePageIndices]
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        setDims(clampBookDimensions(window.innerWidth, window.innerHeight));
      }, 120);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Ensure react-pageflip never hijacks taps/drags on video controls, mute icons, or seek sliders
  useEffect(() => {
    const patchCheckTarget = () => {
      const ui = flipRef.current?.pageFlip?.()?.getUI?.();
      if (!ui || ui.__tapPatched) return;
      const orig = ui.checkTarget?.bind(ui);
      ui.checkTarget = (target: EventTarget | null) => {
        const el = target instanceof Element ? target : null;
        if (el?.closest('[data-no-flip], button, a, input, video')) {
          return false;
        }
        return orig ? orig(target) : true;
      };
      ui.__tapPatched = true;
    };
    patchCheckTarget();
    const timer = setTimeout(patchCheckTarget, 90);
    return () => clearTimeout(timer);
  }, [dims.pageWidth, dims.pageHeight, dims.isPortrait]);

  const goToPage = useCallback(
    (pageIndex: number) => {
      const safeTarget = Math.max(0, Math.min(TOTAL_PAGES - 1, pageIndex));
      const api = flipRef.current?.pageFlip?.();
      if (api) {
        const current = api.getCurrentPageIndex();
        if (Math.abs(safeTarget - current) <= 2) {
          api.flip(safeTarget);
        } else {
          api.turnToPage(safeTarget);
          setCurrentPage(safeTarget);
        }
      } else {
        setCurrentPage(safeTarget);
      }
    },
    []
  );

  const handleNext = useCallback(() => {
    const api = flipRef.current?.pageFlip?.();
    if (api) {
      api.flipNext('bottom');
    } else {
      setCurrentPage((p) => getNextPageTarget(p, dims.isPortrait));
    }
  }, [dims.isPortrait]);

  const handlePrev = useCallback(() => {
    const api = flipRef.current?.pageFlip?.();
    if (api) {
      api.flipPrev('bottom');
    } else {
      setCurrentPage((p) => getPrevPageTarget(p, dims.isPortrait));
    }
  }, [dims.isPortrait]);

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modalOpen) return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, modalOpen]);

  // Smooth center-of-side horizontal dragging on desktop (fixes react-pageflip's corner-only curl)
  useEffect(() => {
    const wrapper = bookWrapperRef.current;
    if (!wrapper || dims.isPortrait) return;

    let activeDrag: {
      side: 'left' | 'right';
      startX: number;
      startY: number;
      bookRect: BookBounds;
      distLeft: number;
      distTop: number;
      lastPt: { x: number; y: number; dx: number; progress: number; curlCorner: 'top' | 'bottom' };
    } | null = null;

    const getMetrics = () => {
      const api = flipRef.current?.pageFlip?.();
      const block = wrapper.querySelector('.stf__block') as HTMLElement | null;
      if (!api || !block) return null;
      const rect = block.getBoundingClientRect();
      const bookRect = api.getBoundsRect();
      return { api, rect, bookRect };
    };

    const onWrapperMouseDown = (e: MouseEvent) => {
      if (e.button !== 0 || modalOpen) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-no-flip], button, a, input, video, [role="dialog"]')) return;

      const metrics = getMetrics();
      if (!metrics) return;
      const { api, rect, bookRect } = metrics;
      const relX = e.clientX - rect.left;
      const relY = e.clientY - rect.top;

      const side = shouldInterceptCenterEdgeDrag({
        relX,
        relY,
        bookRect,
        isClosedFront,
        isClosedBack,
        isPortrait: dims.isPortrait,
      });

      if (!side) return;

      e.preventDefault();
      e.stopPropagation();

      const startPt = computeCenterEdgeDragPoint({
        side,
        startX: relX,
        currentX: relX,
        startY: relY,
        bookRect,
      });

      activeDrag = {
        side,
        startX: relX,
        startY: relY,
        bookRect,
        distLeft: rect.left,
        distTop: rect.top,
        lastPt: startPt,
      };

      setEdgeCursor('grabbing');
      api.startUserTouch({ x: startPt.x, y: startPt.y });
    };

    const onWrapperMouseMove = (e: MouseEvent) => {
      if (activeDrag) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-no-flip], button, a, input, video')) {
        setEdgeCursor('default');
        return;
      }
      const metrics = getMetrics();
      if (!metrics) return;
      const side = shouldInterceptCenterEdgeDrag({
        relX: e.clientX - metrics.rect.left,
        relY: e.clientY - metrics.rect.top,
        bookRect: metrics.bookRect,
        isClosedFront,
        isClosedBack,
        isPortrait: dims.isPortrait,
      });
      setEdgeCursor(side ? 'grab' : 'default');
    };

    const onWrapperMouseLeave = () => {
      if (!activeDrag) setEdgeCursor('default');
    };

    const onWindowMouseMove = (e: MouseEvent) => {
      if (!activeDrag) return;
      const api = flipRef.current?.pageFlip?.();
      if (!api) return;
      e.stopPropagation();

      const currentX = e.clientX - activeDrag.distLeft;
      const pt = computeCenterEdgeDragPoint({
        side: activeDrag.side,
        startX: activeDrag.startX,
        currentX,
        startY: activeDrag.startY,
        bookRect: activeDrag.bookRect,
      });
      activeDrag.lastPt = pt;
      api.userMove({ x: pt.x, y: pt.y }, false);
    };

    const onWindowMouseUp = (e: MouseEvent) => {
      if (!activeDrag) return;
      const api = flipRef.current?.pageFlip?.();
      const drag = activeDrag;
      activeDrag = null;
      setEdgeCursor('default');

      if (!api) return;
      e.stopPropagation();

      const pt = drag.lastPt;
      const turnThreshold = drag.bookRect.pageWidth * 0.16;

      if (pt.dx <= 6) {
        api.userStop({ x: pt.x, y: pt.y }, true);
        if (drag.side === 'right') {
          api.flipNext(pt.curlCorner);
        } else {
          api.flipPrev(pt.curlCorner);
        }
      } else if (pt.dx > turnThreshold) {
        if (pt.progress >= 0.45) {
          api.userStop({ x: pt.x, y: pt.y }, false);
        } else {
          api.userStop({ x: pt.x, y: pt.y }, true);
          if (drag.side === 'right') {
            api.flipNext(pt.curlCorner);
          } else {
            api.flipPrev(pt.curlCorner);
          }
        }
      } else {
        api.userStop({ x: pt.x, y: pt.y }, false);
      }
    };

    wrapper.addEventListener('mousedown', onWrapperMouseDown, true);
    wrapper.addEventListener('mousemove', onWrapperMouseMove);
    wrapper.addEventListener('mouseleave', onWrapperMouseLeave);
    window.addEventListener('mousemove', onWindowMouseMove, true);
    window.addEventListener('mouseup', onWindowMouseUp, true);

    return () => {
      wrapper.removeEventListener('mousedown', onWrapperMouseDown, true);
      wrapper.removeEventListener('mousemove', onWrapperMouseMove);
      wrapper.removeEventListener('mouseleave', onWrapperMouseLeave);
      window.removeEventListener('mousemove', onWindowMouseMove, true);
      window.removeEventListener('mouseup', onWindowMouseUp, true);
    };
  }, [dims.isPortrait, isClosedFront, isClosedBack, modalOpen]);

  // Horizontal offset so closed front/back covers sit centered on the snowy yard
  const desktopShiftX = dims.isPortrait
    ? 0
    : isClosedFront
      ? -dims.pageWidth / 2
      : isClosedBack
        ? dims.pageWidth / 2
        : 0;

  return (
    <main
      className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden"
      data-current-page={currentPage}
      data-orientation={dims.isPortrait ? 'portrait' : 'landscape'}
    >
      {/* Realistic outdoor snowy yard outside a cozy house */}
      <SnowBackground />

      {/* Top-left back-to-cover / contents button */}
      <button
        type="button"
        onClick={() => (isClosedFront ? setContentsOpen(true) : goToPage(0))}
        aria-label={isClosedFront ? 'Open atlas contents' : 'Return to front cover'}
        className="fixed left-[max(0.75rem,env(safe-area-inset-left))] top-[max(0.75rem,env(safe-area-inset-top))] z-40 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1c1b18] shadow-[0_6px_18px_rgba(22,38,58,0.22)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] sm:left-6 sm:top-5 sm:h-10 sm:w-10"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Hidden autoplay looping background music (fades in/out & ducks during quote videos) */}
      <BackgroundMusic ducked={activeQuotePage !== null} />

      {/* Left floating circular arrow button (tablet & desktop) */}
      {!isClosedFront && (
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous page"
          className="fixed left-4 top-1/2 z-40 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1c1b18] shadow-[0_6px_18px_rgba(0,0,0,0.24)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] sm:flex lg:left-6"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {/* Right floating circular arrow button (tablet & desktop) */}
      {!isClosedBack && (
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next page"
          className="fixed right-4 top-1/2 z-40 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-[#1c1b18] shadow-[0_6px_18px_rgba(0,0,0,0.24)] transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1c1b18] sm:flex lg:right-6"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      )}

      {/* Center Flipbook Stage */}
      <div
        className="relative z-20 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transform: `translateX(${desktopShiftX}px)`,
        }}
      >
        {/* Keepsake stickers tucked behind the book on the snow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            left: !dims.isPortrait && isClosedFront ? dims.pageWidth : 0,
            right: !dims.isPortrait && isClosedBack ? dims.pageWidth : 0,
          }}
        >
          <PeekingStickers
            isClosedFront={isClosedFront}
            isClosedBack={isClosedBack}
          />
        </div>

        {/* Physical multi-layered snow contact shadow & pressed-snow rim directly beneath the book */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-0"
          style={{
            left: !dims.isPortrait && isClosedFront ? dims.pageWidth : 0,
            right: !dims.isPortrait && isClosedBack ? dims.pageWidth : 0,
          }}
        >
          {/* Wide soft ambient snow-depression halo */}
          <div
            className="absolute inset-0 rounded-[22px]"
            style={{
              transform: dims.isPortrait
                ? 'translate(4px, 12px) scale(1.035)'
                : 'translate(16px, 22px) scale(1.018)',
              background: dims.isPortrait
                ? 'radial-gradient(ellipse at 50% 58%, rgba(16, 30, 52, 0.56) 0%, rgba(28, 48, 78, 0.34) 56%, transparent 82%)'
                : 'radial-gradient(ellipse at 54% 52%, rgba(24, 44, 72, 0.48) 0%, rgba(34, 58, 92, 0.26) 58%, transparent 82%)',
              filter: dims.isPortrait ? 'blur(18px)' : 'blur(22px)',
            }}
          />
          {/* Deep ground-seat contact shadow directly under the book edges */}
          <div
            className="absolute inset-0 rounded-[20px]"
            style={{
              transform: dims.isPortrait
                ? 'translate(3px, 7px) scaleX(1.012)'
                : 'translate(7px, 11px)',
              backgroundColor: dims.isPortrait
                ? 'rgba(12, 24, 44, 0.62)'
                : 'rgba(18, 34, 58, 0.5)',
              filter: dims.isPortrait ? 'blur(7px)' : 'blur(8px)',
            }}
          />
          {/* Extra bottom snow-bed crease shadow on mobile so the book feels heavy & seated */}
          {dims.isPortrait && (
            <div
              className="absolute -bottom-[5px] -left-[6px] -right-[6px] h-10 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 35%, rgba(12, 22, 40, 0.58) 0%, rgba(26, 44, 72, 0.22) 55%, transparent 80%)',
                filter: 'blur(9px)',
              }}
            />
          )}
          {/* Pressed-snow frost rim hugging the lower-left snowbank edge */}
          <div
            className="absolute -bottom-[3px] -left-[3px] right-2 top-3 rounded-[22px] opacity-75"
            style={{
              boxShadow: dims.isPortrait
                ? 'inset 2px -2px 6px rgba(244, 249, 255, 0.8), 0 1px 0 rgba(240, 247, 255, 0.65)'
                : 'inset 2px -2px 5px rgba(244, 249, 255, 0.72)',
            }}
          />
        </div>

        {/* Realistic 3D curl flipbook powered by react-pageflip */}
        <div
          ref={bookWrapperRef}
          className="passport-flipbook book-winter-grade relative z-10"
          style={{
            cursor: edgeCursor,
            transform: dims.isPortrait ? 'translateY(8px)' : undefined,
          }}
          data-testid="passport-flipbook"
        >
          <HTMLFlipBook
            key={`${dims.pageWidth}x${dims.pageHeight}-${dims.isPortrait ? 'p' : 'l'}`}
            ref={flipRef as unknown as React.Ref<unknown>}
            width={dims.pageWidth}
            height={dims.pageHeight}
            size="fixed"
            minWidth={160}
            maxWidth={620}
            minHeight={220}
            maxHeight={800}
            maxShadowOpacity={0.55}
            showCover={true}
            mobileScrollSupport={false}
            drawShadow={true}
            flippingTime={650}
            usePortrait={dims.isPortrait}
            startPage={currentPage}
            clickEventForward={true}
            useMouseEvents={true}
            swipeDistance={25}
            showPageCorners={true}
            disableFlipByClick={false}
            onFlip={(e) => {
              setCurrentPage(e.data);
            }}
          >
            {/* Page 0: Front Leather Cover */}
            <FrontCoverPage />

            {/* Spread 1 (1–2): About Ashal | Real 2025 -> 2026 -> 2027 Timeline */}
            <AboutPage onInspectPerson={setInspectPerson} />
            <TimelinePage />

            {/* Spread 2 (3–4): Our Milestones (real countable numbers) */}
            <MilestonesHeroPage />
            <MilestonesDetailPage />

            {/* Spread 3 (5–6): Ashal · 2026 Roll (1/2) — Frames 01–10 before Nº 03 */}
            <AshalGalleryLeftPage onInspectPerson={setInspectPerson} />
            <AshalGalleryRightPage onInspectPerson={setInspectPerson} />

            {/* Spread 4 (7–8): Ashal · 2026 Roll (2/2) — Frames 11–20 before Nº 03 */}
            <AshalGalleryPart2LeftPage onInspectPerson={setInspectPerson} />
            <AshalGalleryPart2RightPage onInspectPerson={setInspectPerson} />

            {/* Spread 5 (9–10): Things That Made Us Us (Nº 03) */}
            <MadeUsHeroPage />
            <MadeUsDetailPage />

            {/* Spread 6 (11–12): Ashal Ki Tapri Origin (Nº 04) */}
            <TapriOriginLeftPage />
            <TapriOriginRightPage />

            {/* Spread 7 (13–14): Where We Are Now · Dec 29 (Nº 05) */}
            <VoidHeroPage />
            <VoidRolesPage />

            {/* Friends & single-quote-per-page inline HD video pages (15–46; Micheal before Tim, Tim has no quotes) */}
            {passportData.friends.flatMap((friend, index) => {
              const pages = [
                <FriendLeftPage
                  key={`${friend.id}-left`}
                  friend={friend}
                  index={index}
                  onInspectPerson={setInspectPerson}
                />,
                <FriendRightPage
                  key={`${friend.id}-right`}
                  friend={friend}
                />,
              ];
              const quoteStart = getFriendQuoteStartPage(index);
              const quotePageCount = getFriendQuotePageCount(index);
              if (quoteStart !== null && quotePageCount > 0) {
                for (let qIdx = 0; qIdx < quotePageCount; qIdx++) {
                  const pageIndex = quoteStart + qIdx;
                  const side = pageIndex % 2 === 1 ? 'left' : 'right';
                  const quote = friend.quotes?.[qIdx];
                  if (quote && quote.src) {
                    const shouldPreload =
                      Math.abs(pageIndex - currentPage) <= 3 ||
                      visiblePages.some((vp) => Math.abs(pageIndex - vp) <= 2);
                    pages.push(
                      <FriendQuoteVideoPage
                        key={`${friend.id}-quote-${qIdx}`}
                        friend={friend}
                        quote={quote}
                        pageIndex={pageIndex}
                        side={side}
                        isVisible={
                          visiblePages.includes(pageIndex) && !modalOpen
                        }
                        shouldPreload={shouldPreload}
                        isActive={activeQuotePage === pageIndex && !modalOpen}
                        muted={quoteMuted}
                        onActivate={setActiveQuotePage}
                        onToggleMute={() => setQuoteMuted((m) => !m)}
                        onAutoMuted={() => setQuoteMuted(true)}
                        onEnded={handleQuoteEnded}
                      />
                    );
                  } else if (quote && quote.poster && quote.externalUrl) {
                    pages.push(
                      <FriendQuoteLinkPage
                        key={`${friend.id}-quote-link-${qIdx}`}
                        friend={friend}
                        quote={quote}
                        side={side}
                      />
                    );
                  } else {
                    pages.push(
                      <FriendQuoteBlankPage
                        key={`${friend.id}-quote-blank-${qIdx}`}
                        accent={friend.accent}
                      />
                    );
                  }
                }
              }
              return pages;
            })}

            {/* Group Wall (47–48): 8 separate portraits */}
            <GroupWallLeftPage onInspectPerson={setInspectPerson} />
            <GroupWallRightPage onInspectPerson={setInspectPerson} />

            {/* Closing Poem Prologue | I. & II. (49–50) */}
            <PoemProloguePage />
            <PoemPartIAndIIPage />

            {/* Closing Poem III. & IV. | V. (51–52) */}
            <PoemPartIIIAndIVPage />
            <PoemPartVPage />

            {/* Closing Poem Midnight | Dedicated Window Ending (53–54) */}
            <PoemMidnightPage />
            <PoemWindowEndingPage />

            {/* Page 55: Back Leather Cover */}
            <BackCoverPage />
          </HTMLFlipBook>

          {/* Subtle environmental light & frost-rim overlay tied strictly to the book edges */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              left: !dims.isPortrait && isClosedFront ? dims.pageWidth : 0,
              right: !dims.isPortrait && isClosedBack ? dims.pageWidth : 0,
            }}
          >
            <div className="book-env-lighting absolute inset-0 rounded-[18px]" />
            <div className="book-env-frost-rim absolute inset-0 rounded-[18px]" />
          </div>
        </div>
      </div>

      {/* Mobile-only minimal prev/next arrow buttons */}
      <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-4 sm:hidden">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isClosedFront}
          aria-label="Previous page"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1c1b18] shadow-[0_6px_16px_rgba(0,0,0,0.22)] disabled:opacity-35"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {dims.isPortrait && isClosedBack ? (
          <button
            type="button"
            onClick={() => goToPage(0)}
            aria-label="Return to cover"
            className="flex h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-[#1c1b18] px-5 font-sans text-xs font-medium text-[#f4efe3] shadow-[0_6px_16px_rgba(0,0,0,0.24)]"
          >
            Back to Cover
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            disabled={isClosedBack}
            aria-label="Next page"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1c1b18] shadow-[0_6px_16px_rgba(0,0,0,0.22)] disabled:opacity-35"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Per-friend photorealistic wildlife roaming smoothly across the snowy yard and book pages */}
      <FriendAnimals activeFriendId={activeFriendId} />

      {/* Unified winter color grading, film grain & gentle drifting snowfall */}
      <SnowfallOverlay />

      {/* Interactive Modals */}
      <PortraitLightbox
        person={inspectPerson}
        onClose={() => setInspectPerson(null)}
      />
      <ContentsDrawer
        open={contentsOpen}
        chapters={chapters}
        currentPage={currentPage}
        onJump={goToPage}
        onClose={() => setContentsOpen(false)}
      />
    </main>
  );
}
