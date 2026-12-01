import type { Track } from '../types';

interface LocalStemEntry {
  vocals: string;
  instrumental: string;
}

interface LocalTrackEntry {
  id: string;
  title: string;
  artist: string;
  album?: string;
  file: string;
  durationMs?: number;
  stems?: LocalStemEntry;
  /** Video MV. Boleh path lokal (`/media/...`) atau URL penuh. */
  mvUrl?: string;
  /** true = efek sudah ada di file, putar apa adanya tanpa Web Audio. */
  preserveEffects?: boolean;
}

/**
 * Daftar lagu import dibaca dari manifest di folder public supaya menambah
 * lagu tidak perlu mengubah kode — cukup taruh MP3 dan edit manifest.json.
 */
export async function loadLocalTracks(): Promise<Track[]> {
  try {
    const response = await fetch('/audio/imports/manifest.json', { cache: 'no-store' });
    if (!response.ok) return [];
    const entries: unknown = await response.json();
    if (!Array.isArray(entries)) return [];
    return entries.filter(isEntry).map(toLocalTrack);
  } catch {
    return [];
  }
}

function isEntry(value: unknown): value is LocalTrackEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Partial<LocalTrackEntry>;
  return typeof entry.id === 'string' && typeof entry.title === 'string' && typeof entry.file === 'string';
}

function assetUrl(file: string): string {
  // Manifest boleh menunjuk ke file lokal atau URL storage (mis. Supabase).
  if (/^https?:\/\//i.test(file) || file.startsWith('/')) return file;
  return `/audio/imports/${encodeURIComponent(file)}`;
}

function toLocalTrack(entry: LocalTrackEntry): Track {
  const stems = entry.stems;
  const validStems =
    stems && typeof stems.vocals === 'string' && typeof stems.instrumental === 'string'
      ? { vocals: assetUrl(stems.vocals), instrumental: assetUrl(stems.instrumental) }
      : null;

  return {
    id: `local:${entry.id}`,
    uri: null,
    title: entry.title,
    artist: entry.artist ?? 'Artis tidak dikenal',
    artistId: null,
    album: entry.album ?? 'Koleksi Nada',
    albumId: null,
    artwork: null,
    artworkSmall: null,
    durationMs: entry.durationMs ?? 0,
    previewUrl: null,
    streamUrl: assetUrl(entry.file),
    stems: validStems,
    preserveEffects: entry.preserveEffects === true,
    explicit: false,
    popularity: 0,
    releaseYear: null,
    mvUrl: entry.mvUrl ? assetUrl(entry.mvUrl) : null,
  };
}
