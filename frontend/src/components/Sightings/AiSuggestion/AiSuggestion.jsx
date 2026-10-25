import { useState } from 'react';
import { displayName } from '../../../helpers/species';
import { AI_IDENTIFY_ENABLED } from '../../../helpers/sightings';
import { suggestSpecies } from '../../../services/identificationService';
import Button from '../../Shared/Button';
import styles from './AiSuggestion.module.scss';

/**
 * ============================================================================
 *  HUECO PARA EL RECONOCIMIENTO CON IA
 * ============================================================================
 * Hoy no se ve: AI_IDENTIFY_ENABLED (helpers/sightings.js) está en false.
 * Cuando el backend ya devuelva sugerencias, pon esa constante en true y aparece el botón
 * "Sugerir especie" en el detalle del avistamiento (solo en los tuyos y con la foto ya subida).
 *  photo: la primera foto del avistamiento · onAccept(sugerencia): se guarda como "sugerido por IA"
 */
function AiSuggestionPanel({ photo, onAccept }) {
  const [state, setState] = useState({ status: 'idle', items: [], message: '' });

  const ask = async () => {
    setState({ status: 'loading', items: [], message: '' });
    try {
      const data = await suggestSpecies({ photoUrl: photo.remoteUrl });
      if (!data.enabled) {
        setState({ status: 'done', items: [], message: 'La identificación con IA todavía no está disponible.' });
      } else if (data.suggestions.length === 0) {
        setState({ status: 'done', items: [], message: 'No encontré sugerencias para esta foto. Puedes buscarla tú.' });
      } else {
        setState({ status: 'done', items: data.suggestions, message: '' });
      }
    } catch (error) {
      setState({ status: 'done', items: [], message: error.message });
    }
  };

  return (
    <div className={styles.box}>
      <Button variant="secondary" loading={state.status === 'loading'} onClick={ask}>
        Sugerir especie
      </Button>
      {state.message && <p className={styles.note}>{state.message}</p>}
      {state.items.length > 0 && (
        <ul className={styles.list}>
          {state.items.map((item) => (
            <li key={item.speciesId} className={styles.item}>
              <span className={styles.names}>
                <span className={styles.common}>{displayName(item)}</span>
                <span className={styles.confidence}>{Math.round((item.confidence ?? 0) * 100)}% de confianza</span>
              </span>
              <Button variant="ghost" block={false} onClick={() => onAccept(item)}>
                Usar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AiSuggestion({ photo, onAccept }) {
  if (!AI_IDENTIFY_ENABLED || !photo?.remoteUrl) return null;
  return <AiSuggestionPanel photo={photo} onAccept={onAccept} />;
}
