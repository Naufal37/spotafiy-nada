import type { Track } from '../types';
import { Artwork } from './Artwork';
import { IconPlay } from './Icons';

interface TrackGridProps {
  tracks: Track[];
  onPlay: (index: number) => void;
  onOpenTrack: (track: Track) => void;
}

export function TrackGrid({ tracks, onPlay, onOpenTrack }: TrackGridProps) {
  return (
    <div className="track-grid">
      {tracks.map((track, index) => (
        <div className="track-card" key={track.id}>
          <div className="track-card__main">
            <div className="track-card__art-wrap">
              <button
                type="button"
                className="track-card__art-button"
                onClick={() => onOpenTrack(track)}
                aria-label={`Lihat detail ${track.title} oleh ${track.artist}`}
              >
                <Artwork
                  className="track-card__art"
                  src={track.artwork}
                  seed={track.id}
                  alt={track.album}
                />
              </button>
              <button
                type="button"
                className="track-card__play"
                onClick={() => onPlay(index)}
                aria-label={`Putar ${track.title} oleh ${track.artist}`}
                title="Putar"
              >
                <IconPlay size={16} />
              </button>
            </div>
            <button
              type="button"
              className="track-card__meta"
              onClick={() => onOpenTrack(track)}
              aria-label={`Lihat detail ${track.title} oleh ${track.artist}`}
            >
              <span className="track-card__title">{track.title}</span>
              <span className="track-card__sub">{track.artist}</span>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
