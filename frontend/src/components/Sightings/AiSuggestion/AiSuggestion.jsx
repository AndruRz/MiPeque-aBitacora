import { AI_IDENTIFY_ENABLED } from '../../../helpers/sightings';
import { suggestSpecies } from '../../../services/identificationService';
import AiAssistantPanel from '../AiAssistantPanel/AiAssistantPanel';

export default function AiSuggestion({ photo, onAccept, onPickManual }) {
  if (!AI_IDENTIFY_ENABLED || !photo?.remoteUrl) return null;
  return (
    <AiAssistantPanel
      fetchSuggestion={({ companion }) => suggestSpecies({ photoUrl: photo.remoteUrl, companion })}
      onAccept={onAccept}
      onPickManual={onPickManual}
    />
  );
}
