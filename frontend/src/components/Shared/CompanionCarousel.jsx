import { useEffect, useRef } from 'react';
import { IonIcon } from '@ionic/react';
import { chevronBack, chevronForward } from 'ionicons/icons';
import styles from './CompanionCarousel.module.scss';

/**
 * Carrusel horizontal con desplazamiento táctil (scroll-snap). Cada tarjeta cuenta la historia
 * de un compañero; `onChange` avisa cuál está al frente para cambiar el color de fondo de la pantalla.
 */
export default function CompanionCarousel({ companions, activeIndex, onChange }) {
  const trackRef = useRef(null);
  const active = companions[activeIndex];

  // Al abrir, el carrusel arranca en el compañero que ya está elegido (si no, mostraría el primero).
  // La pantalla puede tardar unos fotogramas en tener ancho (animación de entrada), por eso reintenta.
  useEffect(() => {
    let frame = 0;
    let tries = 0;
    const place = () => {
      const track = trackRef.current;
      if (!track) return;
      if (track.clientWidth > 0) {
        track.scrollTo({ left: activeIndex * track.clientWidth, behavior: 'instant' });
        return;
      }
      tries += 1;
      if (tries < 40) frame = requestAnimationFrame(place);
    };
    place();
    return () => cancelAnimationFrame(frame);
    // solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track?.clientWidth) return;
    const index = Math.round(track.scrollLeft / track.clientWidth);
    if (index !== activeIndex && companions[index]) onChange(index);
  };

  const goTo = (index) => {
    if (index < 0 || index >= companions.length) return;
    onChange(index);
    const track = trackRef.current;
    track?.scrollTo?.({ left: index * track.clientWidth, behavior: 'smooth' });
  };

  return (
    <section className={styles.carousel} style={{ '--accent': active.accent }} aria-roledescription="carrusel" aria-label="Compañeros">
      <div className={styles.stage}>
        <button
          type="button"
          className={`${styles.arrow} ${styles.prev}`}
          onClick={() => goTo(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label="Compañero anterior"
        >
          <IonIcon icon={chevronBack} />
        </button>

        <div ref={trackRef} className={styles.track} onScroll={handleScroll}>
          {companions.map((companion, index) => (
            <article
              key={companion.id}
              className={styles.slide}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${companions.length}: ${companion.name}`}
            >
              <img
                src={companion.image}
                alt={`${companion.name}, el ${companion.species.toLowerCase()}`}
                width="200"
                height="200"
                className={`${styles.image} ${index === activeIndex ? styles.float : ''}`}
                draggable={false}
              />
              <h2 className={styles.name}>{companion.name}</h2>
              <p className={styles.tag} style={{ borderColor: companion.accent }}>
                {companion.species} · {companion.trait}
              </p>
              <p className={styles.story}>{companion.story}</p>
            </article>
          ))}
        </div>

        <button
          type="button"
          className={`${styles.arrow} ${styles.next}`}
          onClick={() => goTo(activeIndex + 1)}
          disabled={activeIndex === companions.length - 1}
          aria-label="Compañero siguiente"
        >
          <IonIcon icon={chevronForward} />
        </button>
      </div>

      <div className={styles.dots} role="tablist" aria-label="Elegir compañero">
        {companions.map((companion, index) => (
          <button
            key={companion.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={companion.name}
            className={`${styles.dot} ${index === activeIndex ? styles.dotActive : ''}`}
            onClick={() => goTo(index)}
          />
        ))}
      </div>
    </section>
  );
}
