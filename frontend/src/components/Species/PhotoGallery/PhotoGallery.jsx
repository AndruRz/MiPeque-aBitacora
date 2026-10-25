import styles from './PhotoGallery.module.scss';

export default function PhotoGallery({ photos, speciesName }) {
  return (
    <ul className={styles.track} aria-label={`Fotos de ${speciesName}`}>
      {photos.map((photo, index) => (
        <li key={photo.id} className={styles.slide}>
          <img
            className={styles.image}
            src={photo.url}
            alt={`${speciesName}, foto ${index + 1} de ${photos.length}`}
            loading="lazy"
          />
          <p className={styles.credit}>
            {photo.author}
            {photo.license && (
              <>
                {' · '}
                <a href={photo.license.url} target="_blank" rel="noopener noreferrer">
                  {photo.license.label}
                </a>
              </>
            )}
          </p>
        </li>
      ))}
    </ul>
  );
}
