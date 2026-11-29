import type { ReactNode } from 'react';
import styles from './FeatureRow.module.scss';
import { cx } from '../../utils/cx';

type Props = {
  title: string;
  level?: 'h2' | 'h3';
  badge?: ReactNode;
  media: ReactNode;
  reverse?: boolean;
  children: ReactNode;
};

// Bloque base: texto a un lado, ilustración al otro (alterna con `reverse`).
export default function FeatureRow({ title, level = 'h2', badge, media, reverse, children }: Props) {
  const Heading = level;
  return (
    <div className={cx(styles.row, reverse && styles.reverse)}>
      <div className={styles.text}>
        {badge}
        <Heading className={level === 'h2' ? styles.headline : styles.stepTitle}>{title}</Heading>
        {children}
      </div>
      <div className={styles.media}>{media}</div>
    </div>
  );
}
