import { useEffect } from 'react';
import { IconClose } from './Icons';

interface VideoModalProps {
  title: string;
  src: string | null;
  onClose: () => void;
}

/** Modal ringkas untuk MV/dance video dari Supabase Storage. */
export function VideoModal({ title, src, onClose }: VideoModalProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!src) return null;

  return (
    <div className="overlay video-overlay" role="presentation" onClick={onClose}>
      <div
        className="video-modal"
        role="dialog"
        aria-modal="true"
        aria-label={`Video ${title}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="video-modal__head">
          <strong>{title}</strong>
          <button type="button" className="icon-btn icon-btn--sm" onClick={onClose} aria-label="Tutup video">
            <IconClose size={16} />
          </button>
        </div>
        <video className="video-modal__player" src={src} controls autoPlay playsInline />
      </div>
    </div>
  );
}
