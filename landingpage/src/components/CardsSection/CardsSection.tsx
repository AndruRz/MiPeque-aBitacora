import type { CSSProperties } from 'react';
import styles from './CardsSection.module.scss';

type Item = { icon: string; title: string; text: string };

type Props = {
  id: string;
  title: string;
  sub: string;
  items: Item[];
};

const TINTS = ['#D7FFB8', '#DDF4FF', '#FFE9D2', '#FFF3C4'];

// Sección reutilizable: titular + cuadrícula de tarjetas con icono.
export default function CardsSection({ id, title, sub, items }: Props) {
  return (
    <section className={styles.section} id={id} aria-labelledby={`${id}-title`}>
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.title} id={`${id}-title`}>
            {title}
          </h2>
          <p className={styles.sub}>{sub}</p>
        </div>

        <ul className={styles.grid}>
          {items.map((item, i) => (
            <li key={item.title} className={styles.card}>
              <span className={styles.icon} style={{ '--tint': TINTS[i % TINTS.length] } as CSSProperties} aria-hidden="true">
                {item.icon}
              </span>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.text}>{item.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
