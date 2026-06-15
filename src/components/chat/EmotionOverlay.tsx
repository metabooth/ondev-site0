import { useEffect, useState } from 'react';
import type { EmotionCue } from '../../lib/chat/types';

interface Particle {
  emoji: string;
  left: number; // vw-ish percentage across the lower area
  delay: number;
  duration: number;
  size: number;
  rot: number;
}

/** Floats a burst of emoji up over the screen when a reply contains them (native EmotionOverlay). */
function EmotionOverlay({ cue }: { cue: EmotionCue | null }) {
  const [burst, setBurst] = useState<{ id: number; particles: Particle[] } | null>(null);

  useEffect(() => {
    if (!cue || cue.emojis.length === 0) return;
    const particles: Particle[] = Array.from({ length: 12 }, (_, i) => ({
      emoji: cue.emojis[i % cue.emojis.length],
      left: 18 + Math.random() * 64,
      delay: i * 60 + Math.random() * 140,
      duration: 1500 + Math.random() * 900,
      size: 26 + Math.random() * 22,
      rot: (Math.random() - 0.5) * 36,
    }));
    setBurst({ id: cue.id, particles });
    const t = window.setTimeout(() => setBurst(null), 2600);
    return () => window.clearTimeout(t);
  }, [cue]);

  if (!burst) return null;

  return (
    <div key={burst.id} className="pointer-events-none absolute inset-0 overflow-hidden">
      {burst.particles.map((p, i) => (
        <span
          key={i}
          className="absolute"
          style={{
            left: `${p.left}%`,
            bottom: '32%',
            fontSize: `${p.size}px`,
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            ['--rot' as any]: `${p.rot}deg`,
            animation: `emojiFloat ${p.duration}ms ease-out ${p.delay}ms forwards`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

export default EmotionOverlay;
