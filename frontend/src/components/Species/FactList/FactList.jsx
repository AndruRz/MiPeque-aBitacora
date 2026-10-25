import styles from './FactList.module.scss';

/** Datos de la especie (cómo es, qué come, comportamiento...) en acordeones. Texto de Wikipedia (CC BY-SA). */
export default function FactList({ facts, sourceUrl }) {
  return (
    <div className={styles.list}>
      {facts.map((fact, index) => (
        <details key={fact.id} className={styles.item} open={index === 0}>
          <summary className={styles.summary}>{fact.label}</summary>
          <p className={styles.text}>{fact.text}</p>
        </details>
      ))}
      <p className={styles.credit}>
        Fuente:{' '}
        {sourceUrl ? (
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
            Wikipedia
          </a>
        ) : (
          'Wikipedia'
        )}
        {' · '}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">
          CC BY-SA 4.0
        </a>
      </p>
    </div>
  );
}
