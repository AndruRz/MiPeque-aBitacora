import { getCompanion } from '../../../helpers/companions';
import { INTERESTS } from '../../../helpers/constants';
import { useResource } from '../../../hooks/useResource';
import { getPublicProfile } from '../../../services/profileService';
import Skeleton from '../../Shared/Skeleton/Skeleton';
import styles from './AuthorCard.module.scss';

const interestLabel = (id) => INTERESTS.find((item) => item.id === id);

function memberSince(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
}

/**
 * Quién descubrió el avistamiento: su compañero, su nombre, su bio y sus intereses.
 *  uid: el dueño del avistamiento · fallbackName: nombre guardado en el avistamiento (por si el perfil no carga)
 */
export default function AuthorCard({ uid, fallbackName }) {
  const profile = useResource(getPublicProfile, uid);

  if (profile.loading) return <Skeleton height={120} radius={12} />;

  // Si no se puede cargar, igual se muestra quién fue (el nombre viaja con el avistamiento)
  if (profile.error || !profile.data) {
    return (
      <div className={styles.card}>
        <div className={styles.body}>
          <p className={styles.name}>{fallbackName || 'Explorador'}</p>
          <p className={styles.muted}>No pudimos cargar su perfil.</p>
        </div>
      </div>
    );
  }

  const { displayName, companion: companionId, bio, interests, publicSightings, memberSince: since } = profile.data;
  const companion = getCompanion(companionId);
  const count = publicSightings === 1 ? '1 avistamiento público' : `${publicSightings} avistamientos públicos`;

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div
          className={styles.avatar}
          style={companion ? { backgroundColor: companion.background, borderColor: companion.accent } : undefined}
          aria-hidden="true"
        >
          {companion ? <img src={companion.image} alt="" width="72" height="72" /> : <span>{displayName?.charAt(0).toUpperCase()}</span>}
        </div>
        <div className={styles.body}>
          <p className={styles.name}>{displayName}</p>
          {companion && (
            <p className={styles.tag}>
              Con {companion.name}, {companion.species.toLowerCase()} · {companion.trait}
            </p>
          )}
          <p className={styles.muted}>
            {count}
            {since ? ` · desde ${memberSince(since)}` : ''}
          </p>
        </div>
      </div>

      {bio && <p className={styles.bio}>{bio}</p>}

      {interests.length > 0 && (
        <ul className={styles.interests} aria-label="Le interesan">
          {interests.map((id) => {
            const known = interestLabel(id);
            return (
              <li key={id} className={styles.interest}>
                {known ? `${known.icon} ${known.label}` : id}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
