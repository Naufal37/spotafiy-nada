import { useEffect, useRef, useState } from 'react';
import type { Track } from '../types';
import { IconClose, IconPlay } from './Icons';

interface NowPlayingVideoProps {
  track: Track;
  onClose: () => void;
  /** Dipanggil saat video mulai berbunyi; app menghentikan audio 10D. */
  onStart: () => void;
}

/**
 * MV tampil di panel "Sedang diputar", tepat di atas lirik.
 * Suara diambil dari elemen video supaya sinkron dengan gambarnya — audio 10D
 * tidak diputar bersamaan.
 */
export function NowPlayingVideo({ track, onClose, onStart }: NowPlayingVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setLoading(true);
    setBlocked(false);
    setFailed(false);

    // Poster (cover) langsung tampil; video mulai dimuat di latar.
    const attempt = video.play();
    if (attempt) attempt.catch(() => setBlocked(true));
  }, [track.id]);

  const startVideo = () => {
    setBlocked(false);
    setFailed(false);
    setLoading(true);
    const video = videoRef.current;
    if (!video) return;
    const attempt = video.play();
    if (attempt) attempt.catch(() => setBlocked(true));
  };

  const src = track.mvUrl ?? '';

  return (
    <div className="now-video">
      <div className="now-video__frame">
        <video
          ref={videoRef}
          className="now-video__player"
          src={src}
          poster={track.artwork ?? undefined}
          controls
          playsInline
          preload="metadata"
          onPlay={onStart}
          onCanPlay={() => setLoading(false)}
          onPlaying={() => {
            setLoading(false);
            setBlocked(false);
          }}
          onWaiting={() => setLoading(true)}
          onError={() => {
            setLoading(false);
            setFailed(true);
          }}
        />

        {loading && !failed && !blocked ? (
          <div className="now-video__status" aria-live="polite">
            <span className="now-video__spinner" aria-hidden="true" />
            <span>Memuat MV…</span>
          </div>
        ) : null}

        {blocked && !failed ? (
          <button type="button" className="now-video__play" onClick={startVideo}>
            <IconPlay size={22} />
            <span>Putar MV</span>
          </button>
        ) : null}

        {failed ? (
          <div className="now-video__status" aria-live="polite">
            <span>MV gagal dimuat.</span>
            <a href={src} target="_blank" rel="noreferrer">
              Buka di tab baru
            </a>
          </div>
        ) : null}
      </div>

      <div className="now-video__bar">
        <span className="now-video__label">MV · {track.title}</span>
        <a className="now-video__link" href={src} target="_blank" rel="noreferrer">
          Buka
        </a>
        <button
          type="button"
          className="icon-btn icon-btn--sm"
          onClick={onClose}
          aria-label="Tutup MV"
          title="Tutup MV"
        >
          <IconClose size={15} />
        </button>
      </div>
    </div>
  );
}
