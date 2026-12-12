import type { Track } from '../types';
import { Artwork } from '../components/Artwork';
import { TrackGrid } from '../components/TrackGrid';
import { IconPlay, IconRefresh, IconSearch } from '../components/Icons';

interface HomeViewProps {
  localTracks: Track[];
  onPlayLocal: (index: number) => void;
  discovery: Track[];
  loading: boolean;
  error: string | null;
  recent: Track[];
  current: Track | null;
  onPlayDiscovery: (index: number) => void;
  onPlayRecent: (index: number) => void;
  onPlayFeatured: () => void;
  onOpenSearch: () => void;
  onRetry: () => void;
  onOpenTrack: (track: Track) => void;
}

export function HomeView({
  localTracks,
  onPlayLocal,
  discovery,
  loading,
  error,
  recent,
  current,
  onPlayDiscovery,
  onPlayRecent,
  onPlayFeatured,
  onOpenSearch,
  onRetry,
  onOpenTrack,
}: HomeViewProps) {
  const heroTrack = discovery[0] ?? current ?? localTracks[0] ?? null;

  return (
    <div className="home-view">
      <section className={`hero${heroTrack ? ' has-art' : ''}`} aria-label="Pilihan untukmu">
        <div className="hero__glow" aria-hidden="true" />
        <div className="hero__content">
          <span className="eyebrow">Pilihan untukmu</span>
          <h1 className="hero__title">{heroTrack?.title ?? 'Selamat malam.'}</h1>
          <p className="hero__meta">
            {heroTrack
              ? `${heroTrack.artist} · ${heroTrack.album}`
              : 'Temukan lagu untuk menemani harimu.'}
          </p>
          <div className="hero__actions">
            <button
              type="button"
              className="pill pill--primary"
              onClick={onPlayFeatured}
              disabled={!heroTrack}
            >
              <IconPlay size={17} />
              Putar pilihan
            </button>
            <button type="button" className="pill pill--outline" onClick={onOpenSearch}>
              <IconSearch size={16} />
              Cari lagu
            </button>
          </div>
        </div>
        {heroTrack ? (
          <Artwork
            key={heroTrack.id}
            className="hero__art"
            src={heroTrack.artwork}
            seed={heroTrack.id}
            alt={heroTrack.album}
          />
        ) : null}
      </section>

      {localTracks.length > 0 ? (
        <section className="content-section" aria-labelledby="local-title">
          <div className="section-head">
            <div>
              <h2 className="section-title" id="local-title">Koleksi Nada</h2>
              <p className="section-sub">Lagu pilihan dari koleksimu. Pakai headphone untuk hasil terbaik.</p>
            </div>
          </div>
          <TrackGrid tracks={localTracks} onPlay={onPlayLocal} onOpenTrack={onOpenTrack} />
        </section>
      ) : null}

      <section className="content-section" aria-labelledby="discovery-title">
        <div className="section-head">
          <div>
            <h2 className="section-title" id="discovery-title">Temukan musik</h2>
            <p className="section-sub">
              {error
                ? error
                : loading
                  ? 'Menyusun pilihan dari katalog Spotify…'
                  : `${discovery.length} lagu dari beberapa genre`}
            </p>
          </div>
          <button type="button" className="link-btn" onClick={onRetry} disabled={loading}>
            <IconRefresh size={14} />
            Muat ulang
          </button>
        </div>

        {loading ? (
          <div className="track-grid">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index}>
                <div className="sk" style={{ aspectRatio: '1', height: 'auto' }} />
                <div className="sk" style={{ marginTop: 8, width: '78%' }} />
                <div className="sk" style={{ marginTop: 4, width: '50%', height: 10 }} />
              </div>
            ))}
          </div>
        ) : discovery.length > 0 ? (
          <TrackGrid tracks={discovery} onPlay={onPlayDiscovery} onOpenTrack={onOpenTrack} />
        ) : (
          <div className="empty">
            <span className="empty__title">Belum ada lagu</span>
            <span>Coba muat ulang atau cari lagu lewat tombol search.</span>
          </div>
        )}
      </section>

      {recent.length > 0 ? (
        <section className="content-section" aria-labelledby="recent-title">
          <div className="section-head">
            <div>
              <h2 className="section-title" id="recent-title">Baru diputar</h2>
              <p className="section-sub">Lagu yang terakhir kamu putar di browser ini.</p>
            </div>
          </div>
          <TrackGrid tracks={recent.slice(0, 8)} onPlay={onPlayRecent} onOpenTrack={onOpenTrack} />
        </section>
      ) : null}
    </div>
  );
}
