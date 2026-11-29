import styles from './NosotrosHero.module.scss';
import Button from '../Button/Button';
import LinTalking from '../LinTalking/LinTalking';

const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export default function NosotrosHero() {
  return (
    <section className={styles.hero} aria-labelledby="nosotros-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>Nosotros</p>
          <h1 className={styles.title} id="nosotros-title">
            Así nació Mi Pequeña Bitácora
          </h1>
          <p className={styles.lead}>
            Empezó como un proyecto universitario y se convirtió en una idea más grande: acercar a todos
            a la naturaleza que nos rodea.
          </p>
          <div className={styles.actions}>
            <Button onClick={() => goTo('historia')}>Lee la historia</Button>
            <Button variant="outline" onClick={() => goTo('equipo')}>
              Conoce al equipo
            </Button>
          </div>
        </div>

        <div className={styles.media}>
          <LinTalking text="¡Hola otra vez! Te cuento cómo nació todo esto." />
        </div>
      </div>
    </section>
  );
}
