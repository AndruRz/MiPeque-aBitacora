import styles from './Description.module.scss';

export default function Description({ description }) {
  return (
    <div className={styles.box}>
      <p className={styles.text}>{description.text}</p>
      {description.language !== 'es' && (
        <p className={styles.note}>Este texto está en otro idioma porque no encontramos uno en español.</p>
      )}
    </div>
  );
}
