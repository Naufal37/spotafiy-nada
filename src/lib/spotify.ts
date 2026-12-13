import type {
  SpotifyAlbum,
  SpotifyArtist,
  SpotifyImage,
  SpotifyTrack,
  Track,
} from '../types';

export class SpotifyApiError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'SpotifyApiError';
  }
}

export const MARKET = 'ID';
let spotifyCooldownUntil = 0;
let spotifyCooldownCode: 'rate_limited' | 'quota_exceeded' = 'rate_limited';
let spotifyCooldownMessage = 'Spotify sedang membatasi pencarian untuk sementara. Coba lagi sebentar lagi.';

function pickImage(images: SpotifyImage[] | undefined, size: 'small' | 'large'): string | null {
  if (!images || images.length === 0) return null;
  const sorted = [...images].sort((a, b) => (a.width ?? 0) - (b.width ?? 0));
  return size === 'small' ? sorted[0].url : sorted[sorted.length - 1].url;
}

export function toTrack(track: SpotifyTrack): Track {
  const artist = track.artists[0];
  return {
    id: track.id,
    uri: track.uri,
    title: track.name,
    artist: track.artists.map((a) => a.name).join(', '),
    artistId: artist?.id ?? null,
    album: track.album.name,
    albumId: track.album.id ?? null,
    artwork: pickImage(track.album.images, 'large'),
    artworkSmall: pickImage(track.album.images, 'small'),
    durationMs: track.duration_ms,
    previewUrl: track.preview_url,
    explicit: track.explicit,
    popularity: track.popularity ?? 0,
    releaseYear: track.album.release_date?.slice(0, 4) ?? null,
  };
}

async function api<T>(endpoint: string, params?: Record<string, string | number | undefined>): Promise<T> {
  if (Date.now() < spotifyCooldownUntil) {
    throw new SpotifyApiError(spotifyCooldownCode, spotifyCooldownMessage);
  }

  const search = new URLSearchParams({ endpoint });
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') search.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 10_000);
  let response: Response;
  let text: string;
  try {
    response = await fetch(`/api/spotify?${search.toString()}`, { signal: controller.signal });
    text = await response.text();
  } catch (error) {
    if (controller.signal.aborted) {
      throw new SpotifyApiError('timeout', 'Spotify terlalu lama merespons. Coba lagi sebentar.');
    }
    throw error;
  } finally {
    window.clearTimeout(timeout);
  }
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const payloadError = payload as
      | {
          error?: string | { status?: number; message?: string; reason?: string };
          message?: string;
        }
      | null;

    const nested =
      payloadError && typeof payloadError.error === 'object' && payloadError.error !== null
        ? payloadError.error
        : null;
    const code =
      typeof payloadError?.error === 'string'
        ? payloadError.error
        : `http_${response.status}`;
    // Spotify membalas { error: { status, message } }; proxy meneruskannya apa adanya.
    const raw =
      payloadError?.message ??
      nested?.message ??
      (payload === null && text.length < 500 ? text.trim() : '');

    if (response.status === 429) {
      const retryAfter = Number(response.headers.get('retry-after'));
      const retrySeconds = Number.isFinite(retryAfter) && retryAfter > 0 ? Math.ceil(retryAfter) : 30;
      const reason = nested?.reason ?? (payloadError as { reason?: string } | null)?.reason;
      spotifyCooldownUntil = Date.now() + retrySeconds * 1000;
      if (reason === 'QUOTA_EXCEEDED') {
        spotifyCooldownCode = 'quota_exceeded';
        spotifyCooldownMessage = 'Kuota pencarian Spotify untuk aplikasi Nada sedang habis. Coba lagi nanti; lagu lokal tetap bisa diputar.';
      } else {
        spotifyCooldownCode = 'rate_limited';
        spotifyCooldownMessage = 'Spotify sedang membatasi pencarian untuk sementara. Coba lagi sebentar lagi.';
      }
      throw new SpotifyApiError(spotifyCooldownCode, spotifyCooldownMessage);
    }

    if (response.status === 504) {
      throw new SpotifyApiError('timeout', 'Spotify terlalu lama merespons. Coba lagi sebentar.');
    }

    if (response.status === 403 && /premium/i.test(raw)) {
      throw new SpotifyApiError(
        'premium_required',
        'Akun pembuat app Spotify harus Premium. Sejak 2026 Spotify menolak semua permintaan katalog dari app milik akun Free.',
      );
    }

    throw new SpotifyApiError(code, raw || `Spotify menolak permintaan (${response.status}).`);
  }

  return payload as T;
}

export interface SearchResponse {
  tracks: { items: (SpotifyTrack | null)[] };
}

/**
 * Endpoint /search Spotify sekarang menolak limit > 10 ("Invalid limit").
 * Clamp di sini supaya semua pemanggil aman, termasuk pencarian lama yang
 * masih meminta 12/22/24 lagu.
 */
const SEARCH_LIMIT = 10;
const SEARCH_CACHE_TTL_MS = 180_000;
const searchCache = new Map<string, { expiresAt: number; tracks: Track[] }>();
const searchRequests = new Map<string, Promise<Track[]>>();

export async function searchTracks(query: string, limit = SEARCH_LIMIT): Promise<Track[]> {
  const normalizedQuery = query.trim().replace(/\s+/g, ' ');
  const safeLimit = Math.max(1, Math.min(SEARCH_LIMIT, Math.floor(limit)));
  const cacheKey = `${normalizedQuery.toLocaleLowerCase('id-ID')}|${safeLimit}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.tracks;

  const pending = searchRequests.get(cacheKey);
  if (pending) return pending;

  const request = api<SearchResponse>('search', {
    q: normalizedQuery,
    type: 'track',
    limit: safeLimit,
    market: MARKET,
  }).then((result) => {
    const tracks = (result.tracks?.items ?? [])
      .filter((item): item is SpotifyTrack => Boolean(item && item.id))
      .map(toTrack);
    searchCache.set(cacheKey, { expiresAt: Date.now() + SEARCH_CACHE_TTL_MS, tracks });
    if (searchCache.size > 100) {
      const firstKey = searchCache.keys().next().value;
      if (firstKey) searchCache.delete(firstKey);
    }
    return tracks;
  });
  searchRequests.set(cacheKey, request);
  try {
    return await request;
  } finally {
    if (searchRequests.get(cacheKey) === request) searchRequests.delete(cacheKey);
  }
}

export async function getTrack(id: string): Promise<Track> {
  return toTrack(await api<SpotifyTrack>(`tracks/${id}`, { market: MARKET }));
}

export async function getArtist(id: string): Promise<SpotifyArtist> {
  return api<SpotifyArtist>(`artists/${id}`);
}

export async function getAlbum(id: string): Promise<SpotifyAlbum> {
  return api<SpotifyAlbum>(`albums/${id}`, { market: MARKET });
}

const LISTEN_NOW_QUERIES = ['indie pop', 'lofi beats', 'acoustic cover'];
const DISCOVERY_CACHE_TTL_MS = 5 * 60_000;
let discoveryCache: { expiresAt: number; tracks: Track[] } | null = null;
let discoveryRequest: Promise<Track[]> | null = null;

/** Isi halaman Beranda: gabungkan beberapa pencarian tanpa duplikat, lalu acak. */
export async function loadDiscovery(): Promise<Track[]> {
  let merged: Track[];
  if (discoveryCache && discoveryCache.expiresAt > Date.now()) {
    merged = discoveryCache.tracks;
  } else {
    if (!discoveryRequest) {
      discoveryRequest = (async () => {
        const seen = new Set<string>();
        const tracks: Track[] = [];
        let failure: unknown;
        for (const query of LISTEN_NOW_QUERIES) {
          try {
            const result = await searchTracks(query, SEARCH_LIMIT);
            for (const track of result) {
              if (seen.has(track.id)) continue;
              seen.add(track.id);
              tracks.push(track);
            }
          } catch (error) {
            failure = error;
            if (error instanceof SpotifyApiError && error.code === 'rate_limited') break;
          }
        }
        if (!tracks.length && failure) throw failure;
        discoveryCache = { expiresAt: Date.now() + DISCOVERY_CACHE_TTL_MS, tracks };
        return tracks;
      })().finally(() => { discoveryRequest = null; });
    }
    merged = await discoveryRequest;
  }

  // Pilihan utama dan urutan kartu ikut berubah setiap katalog dimuat.
  for (let i = merged.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [merged[i], merged[j]] = [merged[j], merged[i]];
  }

  try {
    const previousPick = sessionStorage.getItem('nada:last-discovery-pick');
    if (merged.length > 1 && merged[0].id === previousPick) {
      const nextPick = 1 + Math.floor(Math.random() * (merged.length - 1));
      [merged[0], merged[nextPick]] = [merged[nextPick], merged[0]];
    }
    if (merged[0]) sessionStorage.setItem('nada:last-discovery-pick', merged[0].id);
  } catch {
    // Kalau storage browser tidak tersedia, urutan acak tetap dipakai.
  }

  return merged;
}
