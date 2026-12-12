import type { Vibe } from '../lib/vibe';

interface VibeMetricsProps {
  vibe: Vibe;
}

type Tone = 'energy' | 'warmth' | 'tempo';

function Metric({
  label,
  value,
  display,
  tone,
}: {
  label: string;
  value: number;
  display: string;
  tone: Tone;
}) {
  return (
    <div className={`metric metric--${tone}`}>
      <div className="metric__label">
        <span>{label}</span>
        <span className="metric__value">{display}</span>
      </div>
      <div className="metric__bar">
        <div className="metric__fill" style={{ width: `${Math.round(value * 100)}%` }} />
      </div>
    </div>
  );
}

export function VibeMetrics({ vibe }: VibeMetricsProps) {
  return (
    <div className="vibe">
      <div className="vibe__head">
        <span className="vibe__title">
          <span className="vibe__pulse" aria-hidden="true" />
          Suasana lagu
        </span>
        <span className="vibe__tag">{vibe.label}</span>
      </div>
      <div className="vibe__grid">
        <Metric
          label="Energi"
          value={vibe.energy}
          display={`${Math.round(vibe.energy * 100)}%`}
          tone="energy"
        />
        <Metric
          label="Nuansa"
          value={vibe.warmth}
          display={`${Math.round(vibe.warmth * 100)}%`}
          tone="warmth"
        />
        <Metric
          label="Tempo"
          value={Math.min(1, vibe.tempo / 180)}
          display={`${vibe.tempo} bpm`}
          tone="tempo"
        />
      </div>
    </div>
  );
}
