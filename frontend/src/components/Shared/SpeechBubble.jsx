import styles from './SpeechBubble.module.scss';

/** Globo de diálogo con la cola hacia abajo (apunta a Lin, que va debajo). */
export default function SpeechBubble({ children }) {
  return <p className={styles.bubble}>{children}</p>;
}
