import { LIN_POSES } from '../../assets/lin';
import styles from './LinMascot.module.scss';

/**
 * Lin, la mapache guía.
 * pose: saludo | observa | foto | celebra | mapa | triste | base
 * animate: 'float' (flota suave) | 'drop' (entra rebotando y luego flota) | 'pop' (celebración) | 'none'
 */
export default function LinMascot({ pose = 'saludo', size = 220, animate = 'float', alt = 'Lin, la mapache con gafas' }) {
  return (
    <img
      src={LIN_POSES[pose]}
      alt={alt}
      width={size}
      height={size}
      className={`${styles.lin} ${styles[animate] || ''}`}
      style={{ width: size, height: size }}
      draggable={false}
    />
  );
}
