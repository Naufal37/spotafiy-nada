export interface Track {
  id: string;
  uri: string | null;
  title: string;
  artist: string;
  artistId: string | null;
  album: string;
  albumId: string | null;
  artwork: string | null;
  artworkSmall: string | null;
  durationMs: number;
  previewUrl: string | null;
  /** URL audio lokal (lagu import). Bisa diproses Web Audio untuk efek 8D. */
  streamUrl?: string | null;
  /** Stem vokal/instrumen hasil pemisahan; diputar bergantian kiri–kanan. */
  stems?: { vocals: string; instrumental: string } | null;
  /** File sudah punya efek sendiri (mis. 10D), jangan diproses Web Audio. */
  preserveEffects?: boolean;
  /** Audio cloud diputar langsung tanpa pemrosesan efek Web Audio. */
  bypassProcessing?: boolean;
  /** URL video MV/dance dari Supabase Storage. */
  mvUrl?: string | null;
  explicit: boolean;
  popularity: number;
  releaseYear: string | null;
}

export interface SpotifyImage {
  url: string;
  width: number | null;
  height: number | null;
}

export interface SpotifyArtist {
  id: string;
  name: string;
  images?: SpotifyImage[];
  genres?: string[];
  followers?: { total: number };
  popularity?: number;
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  images: SpotifyImage[];
  release_date?: string;
  release_date_precision?: string;
  label?: string;
  total_tracks?: number;
  artists?: SpotifyArtist[];
  copyrights?: { text: string; type: string }[];
}

export interface SpotifyTrack {
  id: string;
  name: string;
  uri: string;
  duration_ms: number;
  preview_url: string | null;
  explicit: boolean;
  popularity: number;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
}

export interface LyricLine {
  time: number | null;
  text: string;
}

export interface Playlist {
  id: string;
  name: string;
  tracks: Track[];
  createdAt: number;
  cover?: string | null;
}

export type ViewId = 'listen' | 'library' | 'playlists';
