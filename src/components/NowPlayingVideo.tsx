import { useCallback, useEffect, useRef, useState } from 'react';
import type { Track } from '../types';
import { IconClose, IconPlay } from './Icons';

interface NowPlayingVideoProps {
  track: Track;
  isPlaying: boolean;
  positionMs: number;
  onToggle: () => void;
  onClose: () => void;
}

/**
 * MV tampil di panel "Sedang diputar", tepat di atas lirik.
 * Suara tetap satu: audio lagu. Video dibisukan dan hanya mengikuti posisi
 * lagu, jadi seek di pemutar ikut menggeser MV ke detik yang sama.
 */
export function NowPlayingVideo({
  track,
  isPlaying,
  positionMs,
  onToggle,
  onClose,
}: NowPlayingVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const positionRef = useRef(positionMs);
  const isPlayingRef = useRef(isPlaying);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    positionRef.current = positionMs;
  }, [positionMs]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Video tanpa suara. Suara lagu yang dipakai supaya tidak dobel.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.volume = 0;
  }, [track.id]);

  // Ikuti play/pause lagu.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
    }
  }, [isPlaying, track.id]);

  // Ikuti seek lagu. Koreksi hanya kalau selisihnya sudah terasa.
  useEffect(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 1 || video.seeking) return;
    const target = positionMs / 1000;
    if (Math.abs(video.currentTime - target) > 0.3) {
      video.currentTime = target;
    }
  }, [positionMs]);

  const resync = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.seeking) return;
    const target = positionRef.current / 1000;
    if (Math.abs(video.currentTime - target) > 0.35) video.currentTime = target;
  }, []);

  const handleMetadata = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const target = duration > 0
      ? Math.min(positionRef.current / 1000, Math.max(0, duration - 0.15))
      : positionRef.current / 1000;
    if (Math.abs(video.currentTime - target) > 0.1) video.currentTime = target;
    setLoading(false);
    if (isPlayingRef.current) void video.play().catch(() => undefined);
  }, []);

  const src = track.mvUrl ?? '';

  return (
    <div className="now-video">
      <div className="now-video__frame">
        <video
          ref={videoRef}
          className="now-video__player"
          src={src}
          poster={track.artwork ?? undefined}
          muted
          playsInline
          preload="auto"
          onLoadedMetadata={handleMetadata}
          onCanPlay={() => setLoading(false)}
          onPlaying={() => {
            setLoading(false);
            resync();
          }}
          onWaiting={() => setLoading(true)}
          onError={() => {
            setLoading(false);
            setFailed(true);
          }}
        />

        <button
          type="button"
          className="now-video__hit"
          onClick={onToggle}
          aria-label={isPlaying ? 'Jeda' : 'Putar'}
        />

        {!isPlaying && !failed ? (
          <span className="now-video__paused" aria-hidden="true">
            <IconPlay size={22} />
          </span>
        ) : null}

        {loading && isPlaying && !failed ? (
          <span className="now-video__status" aria-live="polite">
            <span className="now-video__spinner" aria-hidden="true" />
          </span>
        ) : null}

        {failed ? (
          <span className="now-video__status" aria-live="polite">
            <span>MV gagal dimuat.</span>
            <a href={src} target="_blank" rel="noreferrer">
              Buka di tab baru
            </a>
          </span>
        ) : null}
      </div>

      <div className="now-video__bar">
        <span className="now-video__label">
          MV · {track.title}
          <span className="now-video__hint"> · ikut lagu</span>
        </span>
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
