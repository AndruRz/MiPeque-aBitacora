import styles from './Button.module.scss';

/** variant: 'primary' (verde) | 'secondary' (contorno) | 'ghost' (solo texto azul) */
export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  block = true,
  onClick,
}) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${block ? styles.block : ''}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onClick}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
