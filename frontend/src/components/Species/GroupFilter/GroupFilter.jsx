import { SPECIES_GROUPS } from '../../../helpers/species';
import styles from './GroupFilter.module.scss';

export default function GroupFilter({ value, onChange }) {
  return (
    <div className={styles.row} role="group" aria-label="Filtrar por grupo">
      {SPECIES_GROUPS.map((group) => (
        <button
          key={group.id}
          type="button"
          className={`${styles.chip} ${value === group.id ? styles.active : ''}`}
          aria-pressed={value === group.id}
          onClick={() => onChange(group.id)}
        >
          <span aria-hidden="true">{group.icon}</span>
          {group.label}
        </button>
      ))}
    </div>
  );
}
