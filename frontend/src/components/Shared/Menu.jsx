import { IonIcon, IonLabel, IonTabBar, IonTabButton } from '@ionic/react';
import { homeOutline, journalOutline, locationOutline, pawOutline, personOutline } from 'ionicons/icons';
import { useAuth } from '../../hooks/useAuth';
import { useKeyboardOpen } from '../../hooks/useKeyboardOpen';
import styles from './Menu.module.scss';

const TABS = [
  { tab: 'home', href: '/app/home', label: 'Inicio', icon: homeOutline },
  { tab: 'bitacora', href: '/app/bitacora', label: 'Bitácora', icon: journalOutline },
  { tab: 'mapa', href: '/app/mapa', label: 'Mapa', icon: locationOutline },
  { tab: 'especies', href: '/app/especies', label: 'Especies', icon: pawOutline },
  { tab: 'perfil', href: '/app/perfil', label: 'Perfil', icon: personOutline },
];

/**
 * Barra de navegación inferior.
 * Se oculta mientras la persona no termina de configurar su perfil
 * y mientras el teclado está abierto (queda tapada por el teclado en vez de subirse con él).
 */
export default function Menu(props) {
  const { user } = useAuth();
  const keyboardOpen = useKeyboardOpen();
  const visible = user?.onboardingCompleted === true && !keyboardOpen;

  return (
    <IonTabBar slot="bottom" className={styles.bar} style={visible ? undefined : { display: 'none' }} {...props}>
      {TABS.map(({ tab, href, label, icon }) => (
        <IonTabButton key={tab} tab={tab} href={href} className={styles.btn}>
          <IonIcon icon={icon} aria-hidden="true" />
          <IonLabel className={styles.label}>{label}</IonLabel>
        </IonTabButton>
      ))}
    </IonTabBar>
  );
}

// IonTabs identifica la barra por esta marca cuando va dentro de un componente propio
Menu.isTabBar = true;
