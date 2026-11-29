import type { CSSProperties } from 'react';
import styles from './ConfettiRain.module.scss';

type Props = { palette: string[]; count?: number };

// Valores deterministas (sin Math.random en el render) para que no "salten" al re-renderizar.
export default function ConfettiRain({ palette, count = 14 }: Props) {
  const pieces = Array.from({ length: count }, (_, i) => ({
    left: (i * 37 + 11) % 100,
    delay: -((i * 1.7) % 11),
    duration: 9 + (i % 5) * 1.6,
    width: 8 + (i % 3) * 3,
    sway: ((i % 4) - 1.5) * 28,
    color: palette[i % palette.length],
  }));

  return (
    <div className={styles.layer} aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={styles.piece}
          style={
            {
              '--l': `${p.left}%`,
              '--d': `${p.delay}s`,
              '--t': `${p.duration}s`,
              '--w': `${p.width}px`,
              '--sway': `${p.sway}px`,
              '--c': p.color,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
