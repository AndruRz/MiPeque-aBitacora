import { SPECIES_GROUPS, classificationName } from '../../../helpers/species';
import styles from './QuickFacts.module.scss';

/** Ficha rápida con los datos que ya trae la especie (no hace ninguna petición extra). */
export default function QuickFacts({ species }) {
  const group = SPECIES_GROUPS.find((item) => item.id === species.group);

  const rows = [
    { label: 'Nombre científico', value: species.scientificName, italic: true },
    { label: 'Grupo', value: group ? `${group.icon} ${group.label}` : null },
    { label: 'Familia', value: classificationName(species, 'family') },
    { label: 'Género', value: classificationName(species, 'genus'), italic: true },
    {
      label: 'Avistamientos en iNaturalist',
      value: species.observationsCount > 0 ? species.observationsCount.toLocaleString('es-CO') : null,
    },
  ].filter((row) => row.value);

  return (
    <dl className={styles.list}>
      {rows.map((row) => (
        <div key={row.label} className={styles.row}>
          <dt>{row.label}</dt>
          <dd className={row.italic ? styles.italic : undefined}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
