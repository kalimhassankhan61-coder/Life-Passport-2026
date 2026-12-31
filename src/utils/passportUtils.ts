import { passportData } from '../data.js';

export interface ChapterItem {
  id: string;
  label: string;
  pageIndex: number;
  accent?: string;
}

export function getFriendQuotePageCount(friendIndex: number): number {
  const count = passportData.friends[friendIndex]?.quotes?.length ?? 0;
  if (count === 0) return 0;
  // Round up to an even number so the next friend always begins on an odd left-hand page
  return Math.ceil(count / 2) * 2;
}

/**
 * Page index map with showCover={true} (56 total pages, 0–55):
 *   0: Front Cover (closed)
 *   1-2: About Ashal | Our 2026, stamped (2025 -> 2026 -> 2027 real timeline)
 *   3-4: Our Milestones (countable numbers only)
 *   5-6: Ashal · 2026 Photos (1 of 2) (Frames 01–10)
 *   7-8: Ashal · 2026 Photos (2 of 2) (Frames 11–20)
 *   9-10: Things That Made Us Us (Chapter 3)
 *   11-12: Ashal Ki Tapri Origin (Chapter 4)
 *   13-14: Where We Are Now · Dec 29 (Chapter 5)
 *   15-16: Himanshu | 17-20: Himanshu inline quotes (3 videos + quiet closing page)
 *   21-22: Anupam   | 23-26: Anupam inline quotes (3 videos + quiet closing page)
 *   27-28: Subhamay | 29-32: Subhamay inline quotes (2 videos + 1 Instagram link card + quiet closing page)
 *   33-34: Sabina   | 35-36: Sabina inline quote (1 video + quiet closing page)
 *   37-38: Dharitri | 39-40: Dharitri inline quotes (2 videos)
 *   41-42: Micheal  | 43-44: Micheal inline quotes (2 videos)
 *   45-46: Tim      (no quote pages)
 *   47-48: Group Wall (8 individual portraits: Ashal + 7 friends)
 *   49-50: Closing Poem Prologue | I. & II.
 *   51-52: Closing Poem III. & IV. | V.
 *   53-54: Closing Poem Midnight | "I'm at my window, waving. Near or far."
 *   55: Back Cover (closed)
 */
const FRIEND_SECTION_START = 15;
const TOTAL_QUOTE_PAGES = passportData.friends.reduce(
  (sum, _, i) => sum + getFriendQuotePageCount(i),
  0
);

export const TOTAL_PAGES =
  FRIEND_SECTION_START +
  passportData.friends.length * 2 +
  TOTAL_QUOTE_PAGES +
  2 + // Group Wall spread
  6 + // Poem 3 spreads
  1; // Back Cover

export function getFriendStartPage(friendIndex: number): number {
  let page = FRIEND_SECTION_START;
  for (let i = 0; i < friendIndex; i++) {
    page += 2 + getFriendQuotePageCount(i);
  }
  return page;
}

export function getFriendQuoteStartPage(friendIndex: number): number | null {
  if (getFriendQuotePageCount(friendIndex) === 0) return null;
  return getFriendStartPage(friendIndex) + 2;
}

export function getGroupWallStartPage(): number {
  return (
    FRIEND_SECTION_START +
    passportData.friends.length * 2 +
    TOTAL_QUOTE_PAGES
  );
}

export function getQuoteVideoPageIndices(): number[] {
  const indices: number[] = [];
  passportData.friends.forEach((friend, i) => {
    const start = getFriendQuoteStartPage(i);
    if (start === null) return;
    (friend.quotes || []).forEach((q, qIdx) => {
      if ((q as { src?: string }).src) {
        indices.push(start + qIdx);
      }
    });
  });
  return indices;
}

export function getVisiblePageIndices(
  currentPage: number,
  isPortrait: boolean
): number[] {
  if (currentPage <= 0) return [0];
  if (currentPage >= TOTAL_PAGES - 1) return [TOTAL_PAGES - 1];
  if (isPortrait) return [currentPage];
  const left = currentPage % 2 === 1 ? currentPage : currentPage - 1;
  return [left, Math.min(left + 1, TOTAL_PAGES - 2)];
}

/**
 * Returns the ID of the friend currently being read or viewed (profile spread or any
 * of their quote pages), or null on cover/intro/gallery/group wall/poem pages.
 */
export function getActiveFriendId(
  currentPage: number,
  isPortrait: boolean
): string | null {
  const visible = getVisiblePageIndices(currentPage, isPortrait);
  for (let i = 0; i < passportData.friends.length; i++) {
    const start = getFriendStartPage(i);
    const end = start + 1 + getFriendQuotePageCount(i);
    if (visible.some((p) => p >= start && p <= end)) {
      return passportData.friends[i].id;
    }
  }
  return null;
}

export function getInitialActiveQuotePage(
  currentPage: number,
  isPortrait: boolean,
  quotePageIndices: number[]
): number | null {
  const visible = getVisiblePageIndices(currentPage, isPortrait);
  for (const pageIdx of visible) {
    if (quotePageIndices.includes(pageIdx)) {
      return pageIdx;
    }
  }
  return null;
}

export function getNextAutoQuotePage(
  endedPage: number,
  currentPage: number,
  isPortrait: boolean,
  quotePageIndices: number[]
): number | null {
  if (isPortrait) return null;
  const visible = getVisiblePageIndices(currentPage, false);
  const next = visible.find(
    (pageIdx) => pageIdx > endedPage && quotePageIndices.includes(pageIdx)
  );
  return next ?? null;
}

export function buildChapters(): ChapterItem[] {
  const chapters: ChapterItem[] = [
    { id: 'cover', label: 'Cover', pageIndex: 0 },
    { id: 'about', label: 'About & Timeline', pageIndex: 1 },
    { id: 'milestones', label: 'Our Milestones', pageIndex: 3, accent: '#ef6067' },
    { id: 'ashal-gallery', label: 'Ashal · 2026 Photos (1 of 2)', pageIndex: 5, accent: '#4255f5' },
    { id: 'ashal-gallery-2', label: 'Ashal · 2026 Photos (2 of 2)', pageIndex: 7, accent: '#4255f5' },
    { id: 'made-us', label: 'Made Us Us', pageIndex: 9, accent: '#d9a416' },
    { id: 'tapri', label: 'Ashal Ki Tapri', pageIndex: 11, accent: '#4255f5' },
    { id: 'void', label: 'December 29', pageIndex: 13, accent: '#1c1a17' },
  ];

  passportData.friends.forEach((friend, index) => {
    chapters.push({
      id: friend.id,
      label: `${friend.number}. ${friend.name}`,
      pageIndex: getFriendStartPage(index),
      accent: friend.accent,
    });
    const quotePage = getFriendQuoteStartPage(index);
    if (quotePage !== null) {
      const count = friend.quotes?.length || 0;
      chapters.push({
        id: `${friend.id}-quotes`,
        label: `   ${friend.name} · ${count === 1 ? 'Quote' : `${count} Quotes`}`,
        pageIndex: quotePage,
        accent: friend.accent,
      });
    }
  });

  const groupWallStart = getGroupWallStartPage();
  chapters.push(
    { id: 'group-wall', label: 'Group Wall', pageIndex: groupWallStart },
    { id: 'poem-opening', label: 'Poem · Opening & I–II', pageIndex: groupWallStart + 2, accent: '#2c3e75' },
    { id: 'poem-middle', label: 'Poem · III–V', pageIndex: groupWallStart + 4, accent: '#2c3e75' },
    { id: 'poem-midnight', label: 'Poem · Midnight', pageIndex: groupWallStart + 6, accent: '#2c3e75' },
    { id: 'back', label: 'Back Cover', pageIndex: TOTAL_PAGES - 1 }
  );

  return chapters;
}

export function buildGroupWallEntries() {
  const ownerEntry = {
    id: 'ashal',
    name: 'Ashal',
    nickname: passportData.about.firstName,
    funTitle: passportData.about.role,
    accent: '#4255f5',
    accentSoft: '#eceffe',
    photo: passportData.about.photo,
    photoPosition: (passportData.about as { photoPosition?: string }).photoPosition,
    photoOrigin: undefined as string | undefined,
    photoScale: undefined as number | undefined,
    extraPhotos: passportData.about.extraPhotos || [],
    initials: passportData.about.initials,
    stampCode: 'TAPRI',
    since: '2025',
    isOwner: true,
    quote: passportData.about.bioLine,
  };

  return [
    ownerEntry,
    ...passportData.friends.map((friend) => ({
      id: friend.id,
      name: friend.name,
      nickname: friend.nickname,
      funTitle: friend.role,
      accent: friend.accent,
      accentSoft: friend.accentSoft,
      photo: friend.photo,
      photoPosition: (friend as { photoPosition?: string }).photoPosition,
      photoOrigin: (friend as { photoOrigin?: string }).photoOrigin,
      photoScale: (friend as { photoScale?: number }).photoScale,
      extraPhotos: friend.extraPhotos || [],
      initials: friend.initials,
      stampCode: friend.stampCode,
      since: friend.since,
      isOwner: false,
      quote: friend.whatIdSay,
    })),
  ];
}

export function getSpreadLabel(pageIndex: number, isSinglePage: boolean): string {
  if (pageIndex <= 0) return 'Front Cover';
  if (pageIndex >= TOTAL_PAGES - 1) return 'Back Cover';
  if (isSinglePage) {
    return `Page ${pageIndex} of ${TOTAL_PAGES - 2}`;
  }
  const left = pageIndex % 2 === 1 ? pageIndex : pageIndex - 1;
  const right = Math.min(left + 1, TOTAL_PAGES - 2);
  return `${String(left).padStart(2, '0')}–${String(right).padStart(2, '0')} / ${TOTAL_PAGES - 2}`;
}

export function getNextPageTarget(
  currentPage: number,
  isSinglePage: boolean
): number {
  if (currentPage >= TOTAL_PAGES - 1) return TOTAL_PAGES - 1;
  if (isSinglePage) return currentPage + 1;
  if (currentPage === 0) return 1;
  const next = currentPage % 2 === 1 ? currentPage + 2 : currentPage + 1;
  return Math.min(next, TOTAL_PAGES - 1);
}

export function getPrevPageTarget(
  currentPage: number,
  isSinglePage: boolean
): number {
  if (currentPage <= 0) return 0;
  if (isSinglePage) return currentPage - 1;
  if (currentPage === 1 || currentPage === 2) return 0;
  if (currentPage >= TOTAL_PAGES - 1) return TOTAL_PAGES - 3;
  const prev = currentPage % 2 === 1 ? currentPage - 2 : currentPage - 3;
  return Math.max(0, prev);
}

export function clampBookDimensions(
  viewportWidth: number,
  viewportHeight: number
): { pageWidth: number; pageHeight: number; isPortrait: boolean } {
  const isPortrait = viewportWidth < 920;
  if (isPortrait) {
    const horizontalPad =
      viewportWidth < 400 ? 30 : viewportWidth < 640 ? 38 : 104;
    const verticalPad =
      viewportHeight < 500
        ? 82
        : viewportWidth < 640
          ? viewportHeight < 700
            ? 128
            : 152
          : 98;
    const availW = Math.max(160, viewportWidth - horizontalPad);
    const availH = Math.max(220, viewportHeight - verticalPad);
    const ratio = 0.7;
    let pageH = Math.min(availH, 740);
    let pageW = Math.round(pageH * ratio);
    if (pageW > availW) {
      pageW = availW;
      pageH = Math.round(pageW / ratio);
    }
    return { pageWidth: pageW, pageHeight: pageH, isPortrait: true };
  }

  // Landscape two-page spread filling the snow frame generously while clearing side arrows
  const horizontalPad = viewportWidth < 1120 ? 120 : 136;
  const verticalPad = viewportHeight < 680 ? 58 : 84;
  const maxDesktopH = viewportHeight >= 960 ? 780 : 740;
  const availW = Math.max(360, viewportWidth - horizontalPad);
  const availH = Math.max(260, viewportHeight - verticalPad);
  const ratio = 0.73;
  let pageH = Math.min(availH, maxDesktopH);
  let pageW = Math.round(pageH * ratio);
  if (pageW * 2 > availW) {
    pageW = Math.floor(availW / 2);
    pageH = Math.round(pageW / ratio);
  }
  return { pageWidth: pageW, pageHeight: pageH, isPortrait: false };
}

export function isValidFriendPalette(
  friends: Array<{ accent: string }>
): boolean {
  const unique = new Set(friends.map((f) => f.accent.toLowerCase()));
  return unique.size === friends.length && friends.length === 7;
}

export interface BookBounds {
  left: number;
  top: number;
  width: number;
  height: number;
  pageWidth: number;
}

/**
 * Determines whether a pointer press inside the middle vertical band of a page
 * should use our smooth horizontal center-edge drag mapper instead of
 * react-pageflip's corner-only angle math (which snaps when grabbed near mid-height).
 */
export function shouldInterceptCenterEdgeDrag(params: {
  relX: number;
  relY: number;
  bookRect: BookBounds;
  isClosedFront: boolean;
  isClosedBack: boolean;
  isPortrait: boolean;
}): 'left' | 'right' | null {
  const { relX, relY, bookRect, isClosedFront, isClosedBack, isPortrait } = params;
  if (isPortrait) return null;

  const y = relY - bookRect.top;
  const x = relX - bookRect.left;
  if (y < 0 || y > bookRect.height || x < 0 || x > bookRect.width) return null;

  // Leave top and bottom 19% corners to react-pageflip's native corner curling
  const yRatio = y / bookRect.height;
  if (yRatio < 0.19 || yRatio > 0.81) return null;

  const rightStart = bookRect.width - bookRect.pageWidth * 0.34;
  if (!isClosedBack && x >= rightStart && x <= bookRect.width) {
    return 'right';
  }

  const leftEnd = isClosedFront ? -1 : bookRect.pageWidth * 0.34;
  if (!isClosedFront && x >= 0 && x <= leftEnd) {
    return 'left';
  }

  return null;
}

/**
 * Maps a natural horizontal drag from the center of a page side into a smooth,
 * physically arched corner coordinate understood by StPageFlip's curl solver.
 */
export function computeCenterEdgeDragPoint(params: {
  side: 'left' | 'right';
  startX: number;
  currentX: number;
  startY: number;
  bookRect: BookBounds;
}): { x: number; y: number; dx: number; progress: number; curlCorner: 'top' | 'bottom' } {
  const { side, startX, currentX, startY, bookRect } = params;
  const localY = startY - bookRect.top;
  const curlCorner: 'top' | 'bottom' = localY < bookRect.height * 0.45 ? 'top' : 'bottom';

  const rawDx = side === 'right' ? startX - currentX : currentX - startX;
  const dx = Math.max(0, rawDx);
  const progress = Math.min(1, dx / Math.max(1, bookRect.pageWidth * 1.45));

  const arch = Math.sin(progress * Math.PI) * bookRect.height * 0.12;
  const edgePad = 10;

  const y =
    curlCorner === 'top'
      ? bookRect.top + edgePad + arch
      : bookRect.top + bookRect.height - edgePad - arch;

  const rawX =
    side === 'right'
      ? bookRect.left + bookRect.width - edgePad - dx * 1.08
      : bookRect.left + edgePad + dx * 1.08;

  const x = Math.max(
    bookRect.left + 6,
    Math.min(bookRect.left + bookRect.width - 6, rawX)
  );

  return { x, y, dx, progress, curlCorner };
}
