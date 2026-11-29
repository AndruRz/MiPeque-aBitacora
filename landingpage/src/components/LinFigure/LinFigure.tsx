import { useState } from 'react';
import type { CSSProperties } from 'react';
import styles from './LinFigure.module.scss';
import { cx } from '../../utils/cx';

type Props = {
  src: string;
  alt: string;
  delay?: number;
  className?: string;
};

// Personaje que flota solo y salta cuando lo tocas.
export default function LinFigure({ src, alt, delay = 0, className }: Props) {
  const [jump, setJump] = useState(false);

  return (
    <button
      type="button"
      className={cx(styles.figure, jump && styles.jump, className)}
      style={{ '--delay': `${delay}s` } as CSSProperties}
      onClick={() => setJump(true)}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setJump(false);
      }}
      aria-label={`${alt}. Tócalo para que salte.`}
    >
      <span className={styles.ground} aria-hidden="true" />
      <img className={styles.pic} src={src} alt="" width={1024} height={1024} loading="lazy" draggable={false} />
    </button>
  );
}
