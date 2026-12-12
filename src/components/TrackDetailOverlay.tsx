import { useEffect } from 'react';
import type { Playlist, Track } from '../types';
import { displayAlbum, formatTime } from '../lib/format';
import { Artwork } from './Artwork';
import { IconClose, IconHeart, IconPlay, IconPlus } from './Icons';

interface TrackDetailOverlayProps {
  track: Track;
  favorite: boolean;
  onClose: () => void;
  onPlay: (track: Track) => void;
  onQueue: (track: Track) => void;
  onToggleFavorite: (track: Track) => void;
  playlists: Playlist[];
  onAddToPlaylist: (track: Track, playlistId: string) => void;
}

export function TrackDetailOverlay({
  track,
  favorite,
  onClose,
  onPlay,
  onQueue,
  onToggleFavorite,
  playlists,
  onAddToPlaylist,
}: TrackDetailOverlayProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="overlay detail-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="track-detail" role="dialog" aria-modal="true" aria-label={`Detail ${track.title}`}>
        <button type="button" className="detail-close" onClick={onClose} aria-label="Tutup detail">
          <IconClose size={19} />
        </button>
        <Artwork
          className="track-detail__art"
          src={track.artwork}
          seed={track.id}
          alt={track.album}
        />
        <div className="track-detail__body">
          <span className="eyebrow">Lagu</span>
          <h2 className="track-detail__title">{track.title}</h2>
          <p className="track-detail__artist">{track.artist}</p>
          <dl className="track-detail__facts">
            {displayAlbum(track.album) ? (
              <div>
                <dt>Album</dt>
                <dd>{displayAlbum(track.album)}</dd>
              </div>
            ) : null}
            {track.releaseYear ? (
              <div>
                <dt>Tahun</dt>
                <dd>{track.releaseYear}</dd>
              </div>
            ) : null}
            <div>
              <dt>Durasi</dt>
              <dd>{formatTime(track.durationMs)}</dd>
            </div>
          </dl>
          <div className="track-detail__actions">
            <button type="button" className="pill pill--primary" onClick={() => onPlay(track)}>
              <IconPlay size={16} /> Putar
            </button>
            <button
              type="button"
              className="detail-action"
              onClick={() => onQueue(track)}
              aria-label="Tambah ke antrean"
              title="Tambah ke antrean"
            >
              <IconPlus size={19} />
            </button>
            <button
              type="button"
              className={`detail-action${favorite ? ' is-active' : ''}`}
              onClick={() => onToggleFavorite(track)}
              aria-label={favorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
              aria-pressed={favorite}
              title={favorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
            >
              <IconHeart size={19} filled={favorite} />
            </button>
          </div>
          {playlists.length > 0 ? (
            <label className="detail-playlist-label">
              Simpan ke playlist
              <select
                className="detail-playlist-select"
                defaultValue=""
                onChange={(event) => {
                  if (event.target.value) onAddToPlaylist(track, event.target.value);
                  event.target.value = '';
                }}
              >
                <option value="" disabled>Pilih playlist</option>
                {playlists.map((playlist) => (
                  <option key={playlist.id} value={playlist.id}>{playlist.name}</option>
                ))}
              </select>
            </label>
          ) : null}
        </div>
      </section>
    </div>
  );
}
