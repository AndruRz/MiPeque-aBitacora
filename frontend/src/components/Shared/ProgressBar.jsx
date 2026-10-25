import styles from './ProgressBar.module.scss';

export default function ProgressBar({ value, max, label = 'Progreso' }) {
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
    >
      <div className={styles.fill} style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}
