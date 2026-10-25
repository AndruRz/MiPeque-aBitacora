import { getCompanion } from '../../helpers/companions';
import { poseImage } from '../../helpers/poses';
import styles from './CompanionFace.module.scss';

/**
 * La cara de un personaje en una pose. companionId: 'zorro' | 'colibri' | 'oso' | 'rana' | 'lin' (o null = Lin).
 * Con un compañero lleva su círculo de color; Lin va sin círculo.
 */
export default function CompanionFace({ companionId, pose = 'base', size = 64, alt = '' }) {
  const companion = getCompanion(companionId);
  const id = companion ? companion.id : 'lin';
  const image = poseImage(id, pose);
  if (!image) return null;

  return (
    <span
      className={`${styles.face} ${companion ? styles.ring : ''}`}
      style={{
        width: size,
        height: size,
        ...(companion ? { backgroundColor: companion.background, borderColor: companion.accent } : {}),
      }}
    >
      <img src={image} alt={alt} width={size} height={size} draggable={false} />
    </span>
  );
}
