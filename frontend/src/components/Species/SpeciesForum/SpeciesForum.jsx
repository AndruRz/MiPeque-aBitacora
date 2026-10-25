import * as speciesService from '../../../services/speciesService';
import Forum from '../../Forum/Forum';

/** Foro de una especie. (El foro en sí vive en components/Forum y también lo usan los avistamientos.) */
export default function SpeciesForum({ speciesId, speciesName }) {
  return (
    <Forum
      api={speciesService}
      threadId={speciesId}
      placeholder={`¿Qué sabes o qué viste de ${speciesName}?`}
      listLabel={`Comentarios sobre ${speciesName}`}
    />
  );
}
