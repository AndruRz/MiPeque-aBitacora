import { useState } from 'react';
import styles from './Navbar.module.scss';
import { LIN } from '../../data/assets';
import { APP_NAME, NAV_LINKS } from '../../data/constants';
import Button from '../Button/Button';
import { cx } from '../../utils/cx';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <a className={styles.brand} href="#inicio" onClick={close}>
          <img className={styles.logo} src={LIN.base} alt="" width={40} height={40} />
          <span className={styles.name}>{APP_NAME}</span>
        </a>

        <nav className={cx(styles.nav, open && styles.open)} aria-label="Principal" id="menu-principal">
          {NAV_LINKS.map((link) => (
            <a key={link.href} className={styles.link} href={link.href} onClick={close}>
              {link.label}
            </a>
          ))}
          <Button href="#empieza" className={styles.cta} onClick={close}>
            Empezar
          </Button>
        </nav>

        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          aria-controls="menu-principal"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className={cx(styles.burger, open && styles.burgerOpen)} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
