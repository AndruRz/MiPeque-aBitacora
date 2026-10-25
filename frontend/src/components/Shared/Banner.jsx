import styles from './Banner.module.scss';

export default function Banner({ children }) {
  return (
    <div className={styles.banner} role="alert">
      {children}
    </div>
  );
}
