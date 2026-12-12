import { useEffect, useState } from 'react';
import type { Track } from '../types';
import { searchTracks, SpotifyApiError } from '../lib/spotify';
import { TrackGrid } from '../components/TrackGrid';

interface SearchResultsViewProps {
  query: string;
  onPlay: (tracks: Track[], index: number) => void;
  onOpenTrack: (track: Track) => void;
}

export function SearchResultsView({ query, onPlay, onOpenTrack }: SearchResultsViewProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError(null);
    void searchTracks(query, 30)
      .then((results) => { if (alive) setTracks(results); })
      .catch((reason: unknown) => {
        if (!alive) return;
        setTracks([]);
        setError(reason instanceof SpotifyApiError ? reason.message : 'Pencarian gagal. Coba lagi sebentar.');
      })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [query]);

  return (
    <section className="search-page" aria-labelledby="search-page-title">
      <p className="eyebrow">Hasil pencarian</p>
      <h1 className="section-title" id="search-page-title">{query}</h1>
      <p className="section-sub">{loading ? 'Mencari lagu…' : error ?? `${tracks.length} lagu ditemukan`}</p>
      {tracks.length > 0 ? (
        <TrackGrid tracks={tracks} onPlay={(index) => onPlay(tracks, index)} onOpenTrack={onOpenTrack} />
      ) : !loading ? (
        <div className="empty"><span className="empty__title">Tidak ada hasil</span><span>{error ?? 'Coba kata kunci lain.'}</span></div>
      ) : null}
    </section>
  );
}
