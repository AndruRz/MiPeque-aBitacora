import styles from './Skeleton.module.scss';

export default function Skeleton({ width = '100%', height = 16, radius = 8 }) {
  return <span className={styles.skeleton} style={{ width, height, borderRadius: radius }} aria-hidden="true" />;
}
