import type { Track } from '../types';
import { useLibrary } from '../lib/library';
import { TrackGrid } from '../components/TrackGrid';
import { Artwork } from '../components/Artwork';
import { IconSearch } from '../components/Icons';

interface LibraryViewProps {
  onPlay: (tracks: Track[], index: number) => void;
  onOpenSearch: () => void;
  onOpenTrack: (track: Track) => void;
}

export function LibraryView({ onPlay, onOpenSearch, onOpenTrack }: LibraryViewProps) {
  const { favorites, recent } = useLibrary();

  return (
    <div className="view">
      <div className="section-head">
        <div>
          <h1 className="section-title">Koleksi</h1>
          <p className="section-sub">Lagu yang kamu sukai dan putar baru-baru ini.</p>
        </div>
        <button type="button" className="link-btn" onClick={onOpenSearch}><IconSearch size={14} /> Cari lagu</button>
      </div>

      <section className="content-section">
        <div className="section-head section-head--tight">
          <div><h2 className="section-title section-title--sm">Favorit</h2><p className="section-sub">{favorites.length} lagu</p></div>
        </div>
        {favorites.length > 0 ? (
          <TrackGrid tracks={favorites} onPlay={(index) => onPlay(favorites, index)} onOpenTrack={onOpenTrack} />
        ) : (
          <div className="empty empty--tall"><span className="empty__icon" aria-hidden="true">♡</span><span className="empty__title">Belum ada favorit</span><span>Tekan ikon hati pada lagu untuk menyimpannya.</span></div>
        )}
      </section>

      <section className="content-section">
        <div className="section-head section-head--tight">
          <div><h2 className="section-title section-title--sm">Terakhir diputar</h2><p className="section-sub">{recent.length} lagu</p></div>
        </div>
        {recent.length > 0 ? (
          <div className="queue">
            {recent.slice(0, 12).map((track, index) => (
              <div key={track.id} className="queue-item">
                <button type="button" className="queue-item__play" onClick={() => onPlay(recent, index)} aria-label={`Putar ${track.title}`}>
                  <Artwork className="queue-item__thumb" src={track.artworkSmall ?? track.artwork} seed={track.id} alt={track.album} />
                  <span className="queue-item__body"><span className="queue-item__title">{track.title}</span><span className="queue-item__sub">{track.artist}</span></span>
                </button>
                <button type="button" className="link-btn" onClick={() => onOpenTrack(track)}>Detail</button>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty empty--tall"><span className="empty__title">Belum ada riwayat</span><span>Lagu yang kamu putar akan muncul di sini.</span></div>
        )}
      </section>
    </div>
  );
}
