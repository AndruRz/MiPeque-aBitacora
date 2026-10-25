import { IonContent, IonPage } from '@ionic/react';
import styles from './Screen.module.scss';

/**
 * Marco de cada pantalla: columna centrada, respeta notch y barra inferior.
 *  background: color de fondo (cambia con transición, lo usa el carrusel de compañeros)
 *  tabbed: la pantalla vive sobre la barra de navegación (no suma el margen inferior del sistema)
 */
export default function Screen({ children, footer, center = false, background, tabbed = false }) {
  return (
    <IonPage>
      <IonContent fullscreen>
        <div className={styles.frame} style={background ? { backgroundColor: background } : undefined}>
          <div className={`${styles.inner} ${tabbed ? styles.tabbed : ''}`}>
            <main className={`${styles.main} ${center ? styles.center : ''}`}>{children}</main>
            {footer && <footer className={styles.footer}>{footer}</footer>}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
}
