import { useEffect, useState } from 'react';

const probeCache = new Map<string, boolean>();

async function probeMediaUrl(
  url: string,
  expectedKind: 'video' | 'image'
): Promise<boolean> {
  const clean = (url || '').trim();
  if (!clean) return false;
  if (probeCache.has(clean)) return probeCache.get(clean) as boolean;

  try {
    const res = await fetch(clean, { method: 'HEAD' });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    // Ensure Vite's SPA fallback (200 text/html) is never mistaken for a real media file
    const ok =
      res.ok &&
      (expectedKind === 'video'
        ? ct.startsWith('video/') || ct.includes('mp4')
        : ct.startsWith('image/'));
    probeCache.set(clean, ok);
    return ok;
  } catch {
    probeCache.set(clean, false);
    return false;
  }
}

/**
 * Probes an ordered list of candidate media URLs and returns only the ones
 * that genuinely exist as the expected MIME type.
 */
export function useAvailableMedia(
  urls: string[],
  expectedKind: 'video' | 'image'
): string[] {
  const key = urls.join('|');
  const [available, setAvailable] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    const candidates = urls.filter((u) => u && u.trim().length > 0);
    if (candidates.length === 0) {
      setAvailable([]);
      return;
    }

    Promise.all(
      candidates.map(async (u) => ({
        url: u,
        exists: await probeMediaUrl(u, expectedKind),
      }))
    ).then((results) => {
      if (!cancelled) {
        setAvailable(results.filter((r) => r.exists).map((r) => r.url));
      }
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, expectedKind]);

  return available;
}
