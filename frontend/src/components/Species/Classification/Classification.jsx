import { RANK_LABELS, capitalize } from '../../../helpers/species';
import styles from './Classification.module.scss';

export default function Classification({ items }) {
  return (
    <dl className={styles.list}>
      {items.map((item) => (
        <div key={item.rank} className={styles.row}>
          <dt className={styles.rank}>{RANK_LABELS[item.rank] ?? capitalize(item.rank)}</dt>
          <dd className={styles.value}>
            <span className={styles.scientific}>{item.scientificName}</span>
            {item.commonName && <span className={styles.common}>{capitalize(item.commonName)}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
