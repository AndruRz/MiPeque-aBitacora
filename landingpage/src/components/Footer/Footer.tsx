import styles from './Footer.module.scss';
import { LIN } from '../../data/assets';
import { APP_NAME, NAV_LINKS } from '../../data/constants';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <img src={LIN.base} alt="" width={56} height={56} loading="lazy" />
          <div>
            <p className={styles.name}>{APP_NAME}</p>
            <p className={styles.tag}>Explora, registra y aprende con Lin.</p>
          </div>
        </div>

        <nav aria-label="Pie de página">
          <ul className={styles.links}>
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p className={styles.legal}>© {new Date().getFullYear()} {APP_NAME}. Hecho con curiosidad.</p>
    </footer>
  );
}
