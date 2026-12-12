import type { Track } from '../types';
import { getSupabase } from './supabase';

interface TrackRow {
  id: string;
  title: string;
  artist: string | null;
  album: string | null;
  audio_url: string | null;
  cover_url: string | null;
  mv_url: string | null;
  duration_ms: number | null;
  preserve_effects: boolean | null;
}

/** Ambil lagu lokal dari Supabase. Null = belum dikonfigurasi / gagal. */
export async function loadSupabaseTracks(): Promise<Track[] | null> {
  const client = await getSupabase();
  if (!client) {
    console.info('Supabase belum dikonfigurasi; memakai manifest lokal.');
    return null;
  }

  const { data, error } = await client
    .from('tracks')
    .select('id,title,artist,album,audio_url,cover_url,mv_url,duration_ms,preserve_effects')
    .eq('active', true)
    .order('created_at', { ascending: true });

  if (error || !data) {
    if (error) console.warn('Gagal memuat tracks Supabase:', error.message);
    return null;
  }

  return (data as TrackRow[]).map((row) => ({
    id: `local:${row.id}`,
    uri: null,
    title: row.title,
    artist: row.artist || 'Artis tidak dikenal',
    artistId: null,
    album: row.album || 'Koleksi Nada',
    albumId: null,
    artwork: row.cover_url,
    artworkSmall: row.cover_url,
    durationMs: row.duration_ms ?? 0,
    previewUrl: null,
    streamUrl: row.audio_url || null,
    stems: null,
    preserveEffects: row.preserve_effects === true,
    bypassProcessing: true,
    explicit: false,
    popularity: 0,
    releaseYear: null,
    mvUrl: row.mv_url || null,
  }));
}

/**
 * Gabung metadata Supabase dengan lagu lokal.
 * Kalau audio_url kosong, audio/stem lokal tetap dipakai.
 */
export function mergeTracks(local: Track[], remote: Track[]): Track[] {
  if (remote.length === 0) return local;

  const remoteById = new Map(remote.map((track) => [track.id, track]));

  const merged = local.map((localTrack) => {
    const remoteTrack = remoteById.get(localTrack.id);
    if (!remoteTrack) return localTrack;
    remoteById.delete(localTrack.id);

    const useRemoteAudio = Boolean(remoteTrack.streamUrl);
    return {
      ...localTrack,
      ...remoteTrack,
      streamUrl: remoteTrack.streamUrl ?? localTrack.streamUrl,
      stems: useRemoteAudio ? remoteTrack.stems ?? localTrack.stems : localTrack.stems,
      preserveEffects: useRemoteAudio ? remoteTrack.preserveEffects : localTrack.preserveEffects,
      // Kalau baris Supabase tidak punya audio, manifest lokal adalah sumber
      // kebenaran untuk audio dan durasinya.
      durationMs: useRemoteAudio
        ? remoteTrack.durationMs || localTrack.durationMs
        : localTrack.durationMs || remoteTrack.durationMs,
      artwork: remoteTrack.artwork ?? localTrack.artwork,
      artworkSmall: remoteTrack.artworkSmall ?? localTrack.artworkSmall,
      // Manifest lokal boleh menyediakan MV yang lebih ringan/cepat.
      mvUrl: localTrack.mvUrl ?? remoteTrack.mvUrl,
    };
  });

  const remoteOnly = [...remoteById.values()].filter(
    (track) => track.streamUrl || track.previewUrl,
  );
  return [...merged, ...remoteOnly];
}
