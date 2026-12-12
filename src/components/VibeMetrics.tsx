import type { Vibe } from '../lib/vibe';

interface VibeMetricsProps {
  vibe: Vibe;
}

export function VibeMetrics({ vibe }: VibeMetricsProps) {
  return (
    <section className="vibe" aria-label="Perkiraan suasana lagu">
      <div className="vibe__head">
        <span className="vibe__title">Suasana</span>
        <span className="vibe__tag">{vibe.label}</span>
      </div>
      <div className="vibe__facts">
        <span><strong>{Math.round(vibe.energy * 100)}%</strong> Energi</span>
        <span><strong>{Math.round(vibe.warmth * 100)}%</strong> Nuansa</span>
        <span><strong>{vibe.tempo}</strong> BPM</span>
      </div>
    </section>
  );
}
