import { useEffect, useState } from 'react';
import { remoteFull, remoteThumb } from '../../../helpers/sightings';
import * as store from '../../../services/sightingStore';
import styles from './SightingPhoto.module.scss';

/**
 * Una foto de avistamiento. Si está guardada en este celular la muestra desde ahí (sirve sin internet);
 * si no, usa la copia de la nube (más ligera en las listas gracias a Cloudinary).
 *  kind: 'thumb' (miniatura) | 'full' (grande)
 */
export default function SightingPhoto({ photo, kind = 'thumb', alt = '' }) {
  const [local, setLocal] = useState({ key: null, url: null });
  const key = photo ? `${photo.id}:${kind}` : null;

  useEffect(() => {
    if (!photo) return undefined;
    let active = true;
    let objectUrl = null;

    store
      .getPhoto(photo.id, kind)
      .then((blob) => {
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        setLocal({ key: `${photo.id}:${kind}`, url: objectUrl });
      })
      .catch(() => {});

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [photo, kind]);

  if (!photo) {
    return (
      <span className={styles.placeholder} aria-hidden="true">
        📷
      </span>
    );
  }

  const remote = photo.remoteUrl ? (kind === 'thumb' ? remoteThumb(photo.remoteUrl) : remoteFull(photo.remoteUrl)) : null;
  const src = local.key === key ? local.url : remote;

  if (!src) {
    return (
      <span className={styles.placeholder} aria-hidden="true">
        📷
      </span>
    );
  }
  return <img className={styles.img} src={src} alt={alt} loading="lazy" />;
}
