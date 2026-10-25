import { IonIcon } from '@ionic/react';
import { openOutline } from 'ionicons/icons';
import styles from './SourceList.module.scss';

export default function SourceList({ sources }) {
  return (
    <ul className={styles.list}>
      {sources.map((source) => (
        <li key={source.url}>
          <a className={styles.link} href={source.url} target="_blank" rel="noopener noreferrer">
            {source.name}
            <IonIcon icon={openOutline} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
