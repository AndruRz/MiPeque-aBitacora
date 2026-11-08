import styles from '../Companion/VoiceToggle.module.scss';

/** Fila con interruptor (mismos estilos que el de la voz del compañero). */
export default function SwitchRow({ label, hint, checked, onChange, disabled = false }) {
  return (
    <div className={styles.row}>
      <div className={styles.labels}>
        <span className={styles.title}>{label}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={`${styles.switch} ${checked ? styles.on : ''}`}
        disabled={disabled}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.thumb} />
      </button>
    </div>
  );
}
