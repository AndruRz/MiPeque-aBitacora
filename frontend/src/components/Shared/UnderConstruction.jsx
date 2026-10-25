import LinMascot from './LinMascot';
import styles from './UnderConstruction.module.scss';

/** Pantalla provisional de las secciones que aún no están listas. */
export default function UnderConstruction({ title, lead, pose = 'saludo' }) {
  return (
    <>
      <LinMascot pose={pose} size={200} />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.badge}>Estamos en construcción</p>
      {lead && <p className={styles.lead}>{lead}</p>}
    </>
  );
}
