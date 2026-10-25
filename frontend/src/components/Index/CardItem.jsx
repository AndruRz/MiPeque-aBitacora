import styles from './CardItem.module.scss';

/** Tarjeta seleccionable (intereses del perfil). */
export default function CardItem({ icon, label, selected = false, onClick }) {
  return (
    <button
      type="button"
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className={styles.icon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  );
}
