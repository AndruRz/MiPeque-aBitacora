import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import Screen from '../../components/Shared/Screen';
import TextField from '../../components/Shared/TextField';
import AiAskCompanion from '../../components/Sightings/AiAskCompanion/AiAskCompanion';
import LocationPicker from '../../components/Sightings/LocationPicker/LocationPicker';
import PhotoPicker from '../../components/Sightings/PhotoPicker/PhotoPicker';
import SpeciesPicker from '../../components/Sightings/SpeciesPicker/SpeciesPicker';
import VisibilityPicker from '../../components/Sightings/VisibilityPicker/VisibilityPicker';
import { formatCoords, MAX_PHOTOS, NOTES_MAX_LENGTH, toDatetimeLocal, VISIBILITY } from '../../helpers/sightings';
import { useAuth } from '../../hooks/useAuth';
import { getCurrentPosition, pickPhoto, processImage } from '../../services/deviceCapture';
import { createSighting } from '../../services/sightingActions';
import styles from './NewSighting.module.scss';

const BACK_PATH = '/app/bitacora';

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

/**
 * Nuevo avistamiento: foto (cámara o galería) → ubicación (GPS automático, ajustable) → especie (opcional)
 * → fecha y notas → quién lo ve. Siempre se guarda primero en el celular; si es privado o público, se sube después.
 */
export default function NewSighting() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [photos, setPhotos] = useState([]);
  const [processing, setProcessing] = useState(false);
  const [photoError, setPhotoError] = useState('');

  const [location, setLocation] = useState(null);
  const [geo, setGeo] = useState({ status: 'loading', message: '' });
  const [focusToken, setFocusToken] = useState(0);

  const [species, setSpeciesValue] = useState(null);
  const [aiPicked, setAiPicked] = useState(false);
  const [observedAt, setObservedAt] = useState(() => toDatetimeLocal());
  const [notes, setNotes] = useState('');
  const [visibility, setVisibility] = useState(VISIBILITY.PRIVATE);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Las vistas previas son URLs temporales: se liberan al salir
  const previews = useRef([]);
  useEffect(
    () => () => {
      previews.current.forEach((url) => URL.revokeObjectURL(url));
    },
    []
  );

  const locate = useCallback(() => {
    setGeo({ status: 'loading', message: '' });
    getCurrentPosition()
      .then((position) => {
        // si la persona ya eligió un punto a mano, el GPS no se lo pisa
        setLocation((current) => (current?.source === 'manual' ? current : position));
        setGeo({ status: 'ok', message: '' });
        setFocusToken((token) => token + 1);
      })
      .catch((error) => setGeo({ status: 'error', message: error.message }));
  }, []);

  useEffect(() => {
    let active = true;
    getCurrentPosition()
      .then((position) => {
        if (!active) return;
        setLocation((current) => current ?? position);
        setGeo({ status: 'ok', message: '' });
        setFocusToken((token) => token + 1);
      })
      .catch((error) => active && setGeo({ status: 'error', message: error.message }));
    return () => {
      active = false;
    };
  }, []);

  const addPhoto = async (source) => {
    if (photos.length >= MAX_PHOTOS || processing) return;
    setPhotoError('');

    let original;
    try {
      original = await pickPhoto(source);
    } catch (error) {
      setPhotoError(error.message);
      return;
    }
    if (!original) return; // canceló

    setProcessing(true);
    try {
      const processed = await processImage(original);
      const previewUrl = URL.createObjectURL(processed.thumb);
      previews.current.push(previewUrl);
      setPhotos((current) => [...current, { ...processed, previewUrl }]);
    } catch (error) {
      setPhotoError(error.message);
    } finally {
      setProcessing(false);
    }
  };

  const removePhoto = (id) => {
    setPhotos((current) => {
      const removed = current.find((photo) => photo.id === id);
      if (removed) {
        URL.revokeObjectURL(removed.previewUrl);
        previews.current = previews.current.filter((url) => url !== removed.previewUrl);
      }
      return current.filter((photo) => photo.id !== id);
    });
  };

  const placePoint = (point) => {
    setLocation(point);
    setGeo((current) => (current.status === 'error' ? { status: 'ok', message: '' } : current));
  };

  const setSpecies = (next) => {
    setSpeciesValue(next);
    setAiPicked(false);
  };

  const acceptAiSuggestion = (suggestion) => {
    setSpeciesValue({
      id: suggestion.speciesId,
      scientificName: suggestion.scientificName,
      commonName: suggestion.commonName ?? null,
      group: suggestion.group ?? null,
      photoUrl: suggestion.photo?.thumb ?? null,
    });
    setAiPicked(true);
  };

  const focusSpeciesPicker = () =>
    document.getElementById('species-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' });

  const canSave = photos.length > 0 && !processing && !saving;

  const save = async (event) => {
    event.preventDefault();
    if (!canSave) return;

    setSaving(true);
    setSaveError('');
    try {
      const when = observedAt ? new Date(observedAt) : new Date();
      const record = await createSighting({
        ownerUid: user.uid,
        photos,
        location,
        species,
        aiSuggested: aiPicked,
        notes: notes.trim(),
        observedAt: (Number.isNaN(when.getTime()) ? new Date() : when).toISOString(),
        visibility,
      });
      navigate(`/app/bitacora/${record.id}`, { replace: true });
    } catch (error) {
      setSaveError(`No pudimos guardar el avistamiento en este celular. ${error.message ?? ''}`.trim());
      setSaving(false);
    }
  };

  return (
    <Screen tabbed>
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>

      <form className={styles.form} onSubmit={save}>
        <h1 className={styles.title}>Nuevo avistamiento</h1>

        <Section title="Fotos">
          <PhotoPicker photos={photos} processing={processing} onAdd={addPhoto} onRemove={removePhoto} />
          {photoError && <Banner>{photoError}</Banner>}
        </Section>

        <Section title="¿Dónde fue?">
          <LocationPicker value={location} onChange={placePoint} focusToken={focusToken} />
          <div className={styles.geoRow}>
            <p className={styles.geoText} role="status">
              {geo.status === 'loading' && 'Buscando tu ubicación…'}
              {geo.status === 'ok' && location && (
                <>
                  {location.source === 'gps' ? 'Ubicación del GPS' : 'Punto elegido en el mapa'} · {formatCoords(location)}
                </>
              )}
              {geo.status === 'error' && geo.message}
              {geo.status === 'ok' && !location && 'Toca el mapa para marcar el lugar.'}
            </p>
            <Button variant="ghost" block={false} onClick={locate} loading={geo.status === 'loading'}>
              Usar mi ubicación
            </Button>
          </div>
          <p className={styles.hint}>Toca el mapa o arrastra el pin para ajustar el punto.</p>
        </Section>

        <Section title="¿Qué viste?">
          <div id="species-picker">
            <SpeciesPicker value={species} onChange={setSpecies} />
          </div>
          {aiPicked && species && <p className={styles.hint}>Sugerido por tu compañero. Podrás confirmarlo después en el avistamiento.</p>}
          <AiAskCompanion photo={photos[0]} onAccept={acceptAiSuggestion} onPickManual={focusSpeciesPicker} />
        </Section>

        <Section title="Detalles">
          <TextField
            label="Fecha y hora"
            type="datetime-local"
            value={observedAt}
            max={toDatetimeLocal()}
            onChange={setObservedAt}
          />
          <TextField
            label="Notas (opcional)"
            multiline
            maxLength={NOTES_MAX_LENGTH}
            value={notes}
            onChange={setNotes}
            placeholder="Qué hacía, cuántos eran, el clima…"
          />
        </Section>

        <Section title="¿Quién puede verlo?">
          <VisibilityPicker value={visibility} onChange={setVisibility} />
          {visibility === VISIBILITY.PUBLIC && (
            <p className={styles.hint}>
              Si la especie está amenazada, la comunidad verá la ubicación de forma aproximada, no el punto exacto.
            </p>
          )}
        </Section>

        {saveError && <Banner>{saveError}</Banner>}

        <Button type="submit" loading={saving} disabled={!canSave}>
          Guardar avistamiento
        </Button>
        {photos.length === 0 && <p className={styles.hint}>Agrega al menos una foto para guardar.</p>}
      </form>
    </Screen>
  );
}
