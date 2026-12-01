import type { Track } from '../types';
import { Artwork } from './Artwork';
import { IconPlay } from './Icons';

interface TrackGridProps {
  tracks: Track[];
  onPlay: (index: number) => void;
  onWatch?: (track: Track) => void;
}

export function TrackGrid({ tracks, onPlay, onWatch }: TrackGridProps) {
  return (
    <div className="track-grid">
      {tracks.map((track, index) => (
        <div className="track-card" key={track.id}>
          <button
            type="button"
            className="track-card__main"
            onClick={() => onPlay(index)}
            aria-label={`Putar ${track.title} oleh ${track.artist}`}
          >
            <Artwork
              className="track-card__art"
              src={track.artwork}
              seed={track.id}
              alt={track.album}
            />
            <span className="track-card__title">{track.title}</span>
            <span className="track-card__sub">{track.artist}</span>
            <span className="track-card__play" aria-hidden="true">
              <IconPlay size={16} />
            </span>
          </button>
          {track.mvUrl && onWatch ? (
            <button
              type="button"
              className="track-card__mv"
              onClick={() => onWatch(track)}
              aria-label={`Tonton MV ${track.title}`}
            >
              MV
            </button>
          ) : null}
        </div>
      ))}
    </div>
  );
}
