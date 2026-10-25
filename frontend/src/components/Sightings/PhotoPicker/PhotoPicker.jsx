import { IonIcon } from '@ionic/react';
import { cameraOutline, close, imagesOutline } from 'ionicons/icons';
import { MAX_PHOTOS } from '../../../helpers/sightings';
import styles from './PhotoPicker.module.scss';

/**
 * Fotos del avistamiento (hasta 3): vista previa, quitar y los dos orígenes (cámara y galería).
 *  photos: [{ id, previewUrl }] · onAdd('camera' | 'gallery') · onRemove(id)
 */
export default function PhotoPicker({ photos, processing, onAdd, onRemove }) {
  const full = photos.length >= MAX_PHOTOS;

  return (
    <div className={styles.box}>
      {photos.length > 0 && (
        <ul className={styles.grid} aria-label="Fotos del avistamiento">
          {photos.map((photo, index) => (
            <li key={photo.id} className={styles.slot}>
              <img src={photo.previewUrl} alt={`Foto ${index + 1}`} className={styles.preview} />
              <button type="button" className={styles.remove} onClick={() => onRemove(photo.id)} aria-label={`Quitar la foto ${index + 1}`}>
                <IonIcon icon={close} />
              </button>
            </li>
          ))}
          {processing && (
            <li className={`${styles.slot} ${styles.loading}`} aria-busy="true" aria-label="Procesando la foto">
              <span className={styles.spinner} aria-hidden="true" />
            </li>
          )}
        </ul>
      )}

      {!full && (
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={() => onAdd('camera')} disabled={processing}>
            <IonIcon icon={cameraOutline} aria-hidden="true" />
            Tomar foto
          </button>
          <button type="button" className={styles.action} onClick={() => onAdd('gallery')} disabled={processing}>
            <IonIcon icon={imagesOutline} aria-hidden="true" />
            Galería
          </button>
        </div>
      )}

      <p className={styles.hint}>
        {photos.length}/{MAX_PHOTOS} fotos. Quitamos la ubicación oculta de las fotos: solo se usa la que tú elijas.
      </p>
    </div>
  );
}
