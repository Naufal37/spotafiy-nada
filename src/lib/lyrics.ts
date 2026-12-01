import type { LyricLine, Track } from '../types';

interface LrclibResult {
  trackName?: string | null;
  artistName?: string | null;
  duration?: number | null;
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
}

const cache = new Map<string, LyricLine[]>();

function cacheKey(track: Track): string {
  return [track.artist, track.title, track.album, Math.round(track.durationMs / 1000)].join('|');
}

function toLines(result: LrclibResult | null): LyricLine[] {
  if (!result) return [];
  if (result.syncedLyrics) return parseLrc(result.syncedLyrics);
  if (result.plainLyrics) {
    return result.plainLyrics
      .split('\n')
      .map((text) => text.trim())
      .filter(Boolean)
      .map((text) => ({ time: null, text }));
  }
  return [];
}

async function getJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u00c0-\u024f]+/g, ' ')
    .trim();
}

/**
 * LRCLIB (lrclib.net) — database lirik terbuka, tanpa API key.
 * Spotify Web API publik tidak menyediakan endpoint lirik, jadi LRCLIB dipakai
 * sebagai sumber lirik (sinkron bila tersedia).
 */
export async function fetchLyrics(track: Track): Promise<LyricLine[]> {
  const key = cacheKey(track);
  const cached = cache.get(key);
  if (cached) return cached;

  // 1. Coba pencarian persis dulu (paling akurat kalau album + durasi cocok).
  const params = new URLSearchParams({
    artist_name: track.artist,
    track_name: track.title,
    album_name: track.album,
    duration: String(Math.round(track.durationMs / 1000)),
  });
  const exact = await getJson<LrclibResult>(`https://lrclib.net/api/get?${params.toString()}`);
  let lines = toLines(exact);

  // 2. Banyak lagu (terutama hasil import) tidak cocok dengan parameter ketat.
  //    Cari berdasarkan judul + artis, lalu pilih kandidat terdekat.
  if (lines.length === 0) {
    const query = new URLSearchParams({ q: `${track.title} ${track.artist}` });
    const results = await getJson<LrclibResult[]>(
      `https://lrclib.net/api/search?${query.toString()}`,
    );
    const best = pickBest(Array.isArray(results) ? results : [], track);
    lines = toLines(best);
  }

  cache.set(key, lines);
  return lines;
}

function pickBest(candidates: LrclibResult[], track: Track): LrclibResult | null {
  const wantedTitle = normalize(track.title);
  const wantedArtist = normalize(track.artist);
  const wantedSeconds = track.durationMs / 1000;

  let best: LrclibResult | null = null;
  let bestScore = 0;

  for (const candidate of candidates) {
    if (!candidate.syncedLyrics && !candidate.plainLyrics) continue;

    const title = normalize(candidate.trackName ?? '');
    const artist = normalize(candidate.artistName ?? '');
    if (!title) continue;

    let score = 0;
    if (title === wantedTitle) score += 3;
    else if (title.includes(wantedTitle) || wantedTitle.includes(title)) score += 1;

    if (artist && wantedArtist) {
      if (artist === wantedArtist) score += 2;
      else if (artist.includes(wantedArtist) || wantedArtist.includes(artist)) score += 1;
    }

    if (typeof candidate.duration === 'number' && wantedSeconds > 0) {
      const diff = Math.abs(candidate.duration - wantedSeconds);
      if (diff <= 4) score += 3;
      else if (diff <= 12) score += 2;
      else if (diff <= 30) score += 1;
    }

    if (candidate.syncedLyrics) score += 1;

    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  // Skor minimal supaya tidak menampilkan lirik lagu yang jelas berbeda.
  return bestScore >= 3 ? best : null;
}

const STAMP = /\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g;

function parseLrc(source: string): LyricLine[] {
  const lines: LyricLine[] = [];

  for (const rawLine of source.split('\n')) {
    const stamps = [...rawLine.matchAll(STAMP)];
    if (stamps.length === 0) continue;

    const text = rawLine.replace(STAMP, '').trim();
    if (!text) continue;

    for (const stamp of stamps) {
      const minutes = Number(stamp[1]);
      const seconds = Number(stamp[2]);
      const fraction = stamp[3] ? Number(stamp[3].padEnd(3, '0')) : 0;
      lines.push({
        time: minutes * 60_000 + seconds * 1000 + fraction,
        text,
      });
    }
  }

  return lines.sort((a, b) => (a.time ?? 0) - (b.time ?? 0));
}

export function activeLyricIndex(lines: LyricLine[], positionMs: number): number {
  if (lines.length === 0) return -1;
  let index = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const time = lines[i].time;
    if (time === null) return -1;
    if (time <= positionMs + 120) index = i;
    else break;
  }
  return index;
}
