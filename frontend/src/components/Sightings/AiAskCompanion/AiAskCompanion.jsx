import { AI_IDENTIFY_ENABLED } from '../../../helpers/sightings';
import { prepareForAi } from '../../../services/deviceCapture';
import { suggestSpeciesFromImage } from '../../../services/identificationService';
import AiAssistantPanel from '../AiAssistantPanel/AiAssistantPanel';

export default function AiAskCompanion({ photo, onAccept, onPickManual }) {
  if (!AI_IDENTIFY_ENABLED) return null;

  const fetchSuggestion = async ({ companion }) => {
    const { image, mimeType } = await prepareForAi(photo.full);
    return suggestSpeciesFromImage({ image, mimeType, companion });
  };

  return (
    <AiAssistantPanel
      key={photo?.id ?? 'sin-foto'}
      fetchSuggestion={fetchSuggestion}
      enabled={Boolean(photo)}
      disabledText="Agrega una foto para preguntarle."
      onAccept={onAccept}
      onPickManual={onPickManual}
    />
  );
}
