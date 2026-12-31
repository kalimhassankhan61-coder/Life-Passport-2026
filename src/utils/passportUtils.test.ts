import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { passportData } from '../data.js';
import {
  TOTAL_PAGES,
  buildChapters,
  buildGroupWallEntries,
  clampBookDimensions,
  computeCenterEdgeDragPoint,
  getActiveFriendId,
  getFriendQuotePageCount,
  getFriendQuoteStartPage,
  getFriendStartPage,
  getGroupWallStartPage,
  getInitialActiveQuotePage,
  getNextAutoQuotePage,
  getNextPageTarget,
  getPrevPageTarget,
  getQuoteVideoPageIndices,
  getSpreadLabel,
  getVisiblePageIndices,
  isValidFriendPalette,
  shouldInterceptCenterEdgeDrag,
} from './passportUtils';

test('memory atlas contains all 7 friends in real join order with unique accent colors', () => {
  assert.equal(passportData.friends.length, 7);
  assert.equal(isValidFriendPalette(passportData.friends), true);
  assert.deepEqual(
    passportData.friends.map((f) => f.id),
    ['himanshu', 'anupam', 'subhamay', 'sabina', 'dharitri', 'micheal', 'tim']
  );
  assert.deepEqual(
    passportData.friends.slice(0, 3).map((f) => f.since),
    ['2025', '2025', '2025']
  );
  assert.deepEqual(
    passportData.friends.slice(3).map((f) => f.since),
    ['2026', '2026', '2026', '2026']
  );
  assert.equal(passportData.friends[0].nickname, 'Himmi');
  assert.equal(passportData.friends[1].nickname, 'Annu');
  assert.equal(passportData.friends[2].nickname, 'Subh');
  assert.equal(passportData.friends[3].nickname, 'Sabi');
  assert.equal(passportData.friends[3].role, 'Most Active · Daily');
  assert.equal(passportData.friends[4].nickname, 'Dorara');
  assert.equal(passportData.friends[5].nickname, 'Starlord');
  assert.equal(passportData.friends[5].city, 'Nigeria');
  assert.match(passportData.friends[5].howWeMet, /BloodStrike/i);
  assert.equal(passportData.friends[6].nickname, 'Timmy');
  assert.equal(passportData.friends[6].city, 'Nigeria');
  assert.ok(passportData.about.photo.startsWith('/assets/aistudio/'));
  for (const friend of passportData.friends) {
    assert.ok(
      friend.photo.startsWith('/assets/aistudio/'),
      `Missing uploaded asset photo for ${friend.name}`
    );
  }
  assert.ok((passportData.friends[0] as { photoScale?: number }).photoScale! > 2);
});

test('data contains no surnames, placeholders, order-pitch focus, or invented outings', () => {
  const raw = JSON.stringify(passportData);
  assert.equal(/kalim/i.test(raw), false);
  assert.equal(/life passport/i.test(raw), false);
  assert.equal(/\[add/i.test(raw), false);
  assert.equal(/20\s+(client\s+)?orders/i.test(raw), false);
  assert.equal(/first\s+20/i.test(raw), false);

  const nonPoemCopy = JSON.stringify({
    ...passportData,
    poem: undefined,
  });
  for (const forbidden of [
    /\bcaf[eé]s?\b/i,
    /\broad trips?\b/i,
    /\blate[- ]night drives?\b/i,
    /\bmonsoon\b/i,
    /\bsnacks?\b/i,
    /\bchai\b/i,
    /\bcoffee\b/i,
    /\brain\b/i,
  ]) {
    assert.equal(forbidden.test(nonPoemCopy), false, `Found forbidden word: ${forbidden}`);
  }
});

test('ashal 2026 gallery contains all 20 unique uploaded frames with witty notes and plain labels', () => {
  assert.equal(passportData.ashalGallery.frames.length, 20);
  const photoSet = new Set(passportData.ashalGallery.frames.map((f) => f.photo));
  assert.equal(photoSet.size, 20, 'Expected 20 unique photo paths');
  for (const frame of passportData.ashalGallery.frames) {
    assert.ok(
      frame.photo.startsWith('/assets/aistudio/'),
      `Expected uploaded asset path for frame ${frame.slot}: ${frame.photo}`
    );
    assert.ok(frame.note && frame.note.trim().length > 5, `Missing note for frame ${frame.slot}`);
    assert.equal(/\b(wk|mo|dev|bro)\b/i.test(frame.caption), false, `Abbreviation in caption: ${frame.caption}`);
  }
  assert.equal(
    'filter' in passportData.ashalGallery.frames[5],
    false,
    'Dark week 3 photo (Frame 06) should remain unfiltered'
  );
  assert.equal(
    passportData.ashalGallery.frames[8].note,
    'Got bored mid year so decided to change genders'
  );
  assert.equal(/Nº/.test(JSON.stringify(passportData)), false, 'No cryptic Nº badges should remain');
  const chapters = buildChapters();
  const gallery1Idx = chapters.findIndex((c) => c.id === 'ashal-gallery');
  const gallery2Idx = chapters.findIndex((c) => c.id === 'ashal-gallery-2');
  const madeUsIdx = chapters.findIndex((c) => c.id === 'made-us');
  assert.ok(gallery1Idx >= 0 && gallery2Idx > gallery1Idx && madeUsIdx > gallery2Idx);
  assert.equal(chapters[gallery1Idx].pageIndex, 5);
  assert.equal(chapters[gallery2Idx].pageIndex, 7);
  assert.equal(chapters[madeUsIdx].pageIndex, 9);
});

test('closing poem matches verbatim full text with exact headings and dedicated ending line', () => {
  assert.deepEqual(passportData.poem.prologue.stanzas, [
    [
      "It's nearly midnight, and the sky's about to break",
      "in colours I will watch for no one's sake,",
      'or so I thought, until I raised my phone',
      "to catch it for the ones I've never known",
    ],
    [
      'the way that people mean it when they say',
      'they know someone: across a desk, a day,',
      'a shoulder bumped, a borrowed pen, a chair.',
      "I've never once sat next to you. I swear",
      "I'd know you, though. I've learned you all by heart",
      'from photographs that came to me apart,',
      'a face, a room, a window, and a sky.',
      'I built whole people out of those. So why',
    ],
    [
      "does no one tell you, when you're building them,",
      'that pixels can be precious as a gem,',
      'that you can miss a voice you barely heard,',
      "or ache for someone's badly spelled word?",
    ],
  ]);

  assert.equal(passportData.poem.partI.heading, 'I.');
  assert.deepEqual(passportData.poem.partI.lines, [
    "You're buried under lectures, notes and dues,",
    'you surface rarely, tired, with little news.',
    'I type "you there?" and then erase the line.',
    "You've got a future. I won't call it mine.",
    'But when the last exam has let you go,',
    "I've saved you every story. Take it slow.",
  ]);

  assert.equal(passportData.poem.partII.heading, 'II.');
  assert.deepEqual(passportData.poem.partII.lines, [
    'You met someone, and then I met a wall.',
    'No final word, no warning, not a call.',
    'I searched the things I said for what was wrong,',
    'I carried that around with me too long.',
    "I'm setting it down tonight. It weighs a lot.",
    "I hope she's kind. I hope you're happy. (Not",
    'as easy as it looks to write that twice.)',
    "I mean it, though. I've stopped rereading. Nice",
    "was what we were. That stays. You can't block then.",
    "It happened. It was good. I'll leave the pen.",
  ]);

  assert.equal(passportData.poem.partIII.heading, 'III.');
  assert.deepEqual(passportData.poem.partIII.lines, [
    'You have no screen to light up with my name,',
    "no way to know I'm asking all the same.",
    "So this one goes where messages can't reach:",
    "I kept your place. I didn't need a speech,",
    'a status, or a tick turned blue to know',
    'that someone can be silent and not go.',
  ]);

  assert.equal(passportData.poem.partIV.heading, 'IV.');
  assert.deepEqual(passportData.poem.partIV.lines, [
    'And you, the ghost of twenty usernames,',
    'banned and reborn, and banned, those stupid games.',
    'Each time a stranger follows me, I check.',
    'A new account. No photo. What the heck,',
    'my heart still jumps. It might be you again.',
    "I don't know where to find you, only when:",
    'the moment you appear, however late,',
    'I won\'t ask why. I\'ll just say, "Mate, you\'re great',
    'at getting banned." And we\'ll pick up the thread.',
  ]);

  assert.equal(passportData.poem.partV.heading, 'V.');
  assert.deepEqual(passportData.poem.partV.lines, [
    'Now you two. You, who answer. You, who stayed.',
    'While I was counting all the ones who strayed,',
    'you sent your good mornings, your random stuff,',
    'your "look at this," and somehow that\'s enough',
    'to hold a person up. I rarely say',
    "that you're the reason for a better day.",
    'So here it is, in ink, before the year',
    "can slip away: I'm grateful you're still here.",
  ]);

  assert.equal(passportData.poem.midnight.heading, 'Midnight');
  assert.deepEqual(passportData.poem.midnight.stanzas, [
    [
      "The notebook's open. Fireworks light the page.",
      'The oldest plans are looking their age.',
      'I will not cross them out. I will not tear.',
      "I'll add one line, and leave it sitting there:",
    ],
    [
      'If life is long, and roads are ever kind,',
      'if no one that I love gets left behind,',
      'one table. Six chairs. No screen between.',
      "The first time, and the best thing we've seen.",
    ],
    [
      'And if that table never gets to be,',
      'you still were real. You still were real to me.',
      'Happy New Year, wherever you all are.',
    ],
  ]);
  assert.equal(
    passportData.poem.midnight.ending,
    "I'm at my window, waving. Near or far."
  );
});

test('friend spreads and single-quote-per-page spreads align strictly to odd left-hand pages', () => {
  assert.equal(TOTAL_PAGES, 56);
  const expectedFriendStarts = [15, 21, 27, 33, 37, 41, 45];
  const expectedQuoteStarts: Array<number | null> = [17, 23, 29, 35, 39, 43, null];
  const expectedQuotePageCounts = [4, 4, 4, 2, 2, 2, 0];

  passportData.friends.forEach((friend, idx) => {
    const start = getFriendStartPage(idx);
    assert.equal(start % 2, 1, `Friend ${friend.name} start page must be odd`);
    assert.equal(start, expectedFriendStarts[idx], `Unexpected start page for ${friend.name}`);
    assert.equal(getFriendQuotePageCount(idx), expectedQuotePageCounts[idx]);
    const quoteStart = getFriendQuoteStartPage(idx);
    assert.equal(quoteStart, expectedQuoteStarts[idx], `Unexpected quote start page for ${friend.name}`);
    if (quoteStart !== null) {
      assert.equal(quoteStart % 2, 1, `Quote spread for ${friend.name} must start on odd page`);
    }
  });
  assert.equal(getGroupWallStartPage(), 47);
});

test('inline quote pages hold all 13 HD videos plus Subhamay age-restricted link card and chain left-to-right automatically', () => {
  const counts = Object.fromEntries(
    passportData.friends.map((f) => [f.id, f.quotes?.length ?? 0])
  );
  assert.deepEqual(counts, {
    himanshu: 3,
    anupam: 3,
    subhamay: 3,
    sabina: 1,
    dharitri: 2,
    tim: 0,
    micheal: 2,
  });

  const publicDir = path.resolve(process.cwd(), 'public');
  let videoCount = 0;
  let linkCount = 0;
  for (const friend of passportData.friends) {
    for (const q of friend.quotes || []) {
      const quote = q as {
        src?: string;
        poster?: string;
        externalUrl?: string;
        cropScale?: number;
        cropOrigin?: string;
      };
      assert.ok(quote.poster?.startsWith('/videos/'), `Missing poster for ${friend.name}`);
      assert.equal(fs.existsSync(path.join(publicDir, quote.poster!.slice(1))), true);
      assert.ok(quote.cropScale && quote.cropScale > 1, `Missing cropScale for ${friend.name}`);
      assert.ok(quote.cropOrigin, `Missing cropOrigin for ${friend.name}`);
      if (quote.src) {
        assert.ok(quote.src.startsWith('/videos/'), `Missing video src for ${friend.name}`);
        assert.equal(fs.existsSync(path.join(publicDir, quote.src.slice(1))), true);
        videoCount += 1;
      } else {
        assert.ok(quote.externalUrl?.startsWith('https://www.instagram.com/'), `Missing externalUrl for ${friend.name}`);
        linkCount += 1;
      }
    }
  }
  assert.equal(videoCount, 13);
  assert.equal(linkCount, 1);

  const quotePages = getQuoteVideoPageIndices();
  assert.deepEqual(quotePages, [17, 18, 19, 23, 24, 25, 29, 31, 35, 39, 40, 43, 44]);

  // Desktop 2-page spread auto-play chaining
  assert.deepEqual(getVisiblePageIndices(17, false), [17, 18]);
  assert.equal(getInitialActiveQuotePage(17, false, quotePages), 17);
  assert.equal(getNextAutoQuotePage(17, 17, false, quotePages), 18);
  assert.equal(getNextAutoQuotePage(18, 17, false, quotePages), null);

  // Subhamay spread 29-30 has video (29) + link card (30), so no auto-chain to 30
  assert.equal(getInitialActiveQuotePage(29, false, quotePages), 29);
  assert.equal(getNextAutoQuotePage(29, 29, false, quotePages), null);

  // Subhamay spread 31-32 auto-plays video (31)
  assert.equal(getInitialActiveQuotePage(31, false, quotePages), 31);

  // Mobile single-page portrait plays only the visible page
  assert.deepEqual(getVisiblePageIndices(18, true), [18]);
  assert.equal(getInitialActiveQuotePage(18, true, quotePages), 18);
  assert.equal(getNextAutoQuotePage(17, 17, true, quotePages), null);

  // Non-quote pages stay silent
  assert.equal(getInitialActiveQuotePage(27, false, quotePages), null);
});

test('group wall contains 8 separate portrait entries (Ashal + 7 friends)', () => {
  const entries = buildGroupWallEntries();
  assert.equal(entries.length, 8);
  assert.equal(entries[0].isOwner, true);
  assert.equal(entries[0].id, 'ashal');
  assert.equal(entries[0].name, 'Ashal');
  assert.equal(entries[0].since, '2025');
  assert.equal(Array.isArray(entries[0].extraPhotos), true);
  assert.equal(new Set(entries.map((e) => e.id)).size, 8);
  assert.equal(passportData.cover.titleLine1, 'MEMORY');
  assert.equal(passportData.cover.titleLine2, 'ATLAS');
  assert.equal(passportData.cover.topRight, '2026 → 2027');
});

test('chapters map correctly across the 56-page book', () => {
  const chapters = buildChapters();
  assert.equal(chapters[0].pageIndex, 0);
  assert.equal(chapters[chapters.length - 1].pageIndex, TOTAL_PAGES - 1);
  assert.equal(TOTAL_PAGES % 2, 0);
  assert.equal(chapters.some((c) => c.id === 'subhamay-quotes'), true);
});

test('spread labels and page turn math work in both landscape and portrait modes', () => {
  assert.equal(getSpreadLabel(0, false), 'Front Cover');
  assert.equal(getSpreadLabel(55, false), 'Back Cover');
  assert.equal(getSpreadLabel(1, false), '01–02 / 54');
  assert.equal(getSpreadLabel(2, false), '01–02 / 54');
  assert.equal(getSpreadLabel(5, true), 'Page 5 of 54');

  assert.equal(getNextPageTarget(0, false), 1);
  assert.equal(getNextPageTarget(1, false), 3);
  assert.equal(getPrevPageTarget(1, false), 0);
  assert.equal(getPrevPageTarget(55, false), 53);
  assert.equal(getNextPageTarget(4, true), 5);
  assert.equal(getPrevPageTarget(4, true), 3);
});

test('responsive book sizing selects spread on desktop and portrait on mobile without overflow', () => {
  const desktop = clampBookDimensions(1440, 900);
  assert.equal(desktop.isPortrait, false);
  assert.ok(desktop.pageWidth * 2 <= 1440);
  assert.ok(desktop.pageHeight <= 900);

  const mobile = clampBookDimensions(390, 844);
  assert.equal(mobile.isPortrait, true);
  assert.ok(mobile.pageWidth <= 390);

  const viewports: Array<[number, number, boolean]> = [
    [320, 568, true],
    [360, 640, true],
    [390, 844, true],
    [667, 375, true],
    [768, 1024, true],
    [1024, 768, false],
    [1280, 720, false],
    [1440, 900, false],
    [1920, 1080, false],
  ];

  for (const [w, h, expectPortrait] of viewports) {
    const dims = clampBookDimensions(w, h);
    assert.equal(dims.isPortrait, expectPortrait, `Orientation mismatch at ${w}x${h}`);
    const totalW = expectPortrait ? dims.pageWidth : dims.pageWidth * 2;
    assert.ok(totalW <= w, `Book width ${totalW} exceeds viewport width ${w} at ${w}x${h}`);
    assert.ok(dims.pageHeight <= h, `Book height ${dims.pageHeight} exceeds viewport height ${h} at ${w}x${h}`);
  }
});

test('center-edge drag intercepts mid-side edges and leaves corners to native curl', () => {
  const bookRect = { left: 0, top: 0, width: 1000, height: 700, pageWidth: 500 };

  assert.equal(
    shouldInterceptCenterEdgeDrag({
      relX: 980,
      relY: 350,
      bookRect,
      isClosedFront: false,
      isClosedBack: false,
      isPortrait: false,
    }),
    'right'
  );
  assert.equal(
    shouldInterceptCenterEdgeDrag({
      relX: 25,
      relY: 350,
      bookRect,
      isClosedFront: false,
      isClosedBack: false,
      isPortrait: false,
    }),
    'left'
  );
  assert.equal(
    shouldInterceptCenterEdgeDrag({
      relX: 980,
      relY: 50,
      bookRect,
      isClosedFront: false,
      isClosedBack: false,
      isPortrait: false,
    }),
    null
  );
  assert.equal(
    shouldInterceptCenterEdgeDrag({
      relX: 25,
      relY: 350,
      bookRect,
      isClosedFront: true,
      isClosedBack: false,
      isPortrait: false,
    }),
    null
  );

  const midDrag = computeCenterEdgeDragPoint({
    side: 'right',
    startX: 980,
    currentX: 700,
    startY: 360,
    bookRect,
  });
  assert.ok(midDrag.dx === 280);
  assert.ok(midDrag.x < 720);
  assert.ok(midDrag.y < bookRect.height - 10);
  assert.equal(midDrag.curlCorner, 'bottom');
});

test('getActiveFriendId activates each friend across profile and quote pages and clears outside them', () => {
  // Non-friend pages return null
  for (const p of [0, 1, 5, 13, 47, 49, 55]) {
    assert.equal(getActiveFriendId(p, false), null, `Desktop page ${p} should have no animal`);
    assert.equal(getActiveFriendId(p, true), null, `Mobile page ${p} should have no animal`);
  }

  // Himanshu: 15-20
  assert.equal(getActiveFriendId(15, false), 'himanshu');
  assert.equal(getActiveFriendId(20, true), 'himanshu');

  // Anupam: 21-26 (little bird by the lit window)
  assert.equal(getActiveFriendId(21, false), 'anupam');
  assert.equal(getActiveFriendId(24, true), 'anupam');
  assert.equal(getActiveFriendId(26, false), 'anupam');

  // Subhamay: 27-32
  assert.equal(getActiveFriendId(27, false), 'subhamay');
  assert.equal(getActiveFriendId(30, true), 'subhamay');

  // Sabina: 33-36
  assert.equal(getActiveFriendId(33, false), 'sabina');
  assert.equal(getActiveFriendId(35, true), 'sabina');

  // Dharitri: 37-40
  assert.equal(getActiveFriendId(37, false), 'dharitri');
  assert.equal(getActiveFriendId(40, true), 'dharitri');

  // Micheal: 41-44
  assert.equal(getActiveFriendId(41, false), 'micheal');
  assert.equal(getActiveFriendId(44, true), 'micheal');

  // Tim: 45-46
  assert.equal(getActiveFriendId(45, false), 'tim');
  assert.equal(getActiveFriendId(46, true), 'tim');
});
