import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Forum from '../../components/Forum/Forum';
import BackButton from '../../components/Shared/BackButton';
import Banner from '../../components/Shared/Banner';
import Button from '../../components/Shared/Button';
import EmptyState from '../../components/Shared/EmptyState/EmptyState';
import Screen from '../../components/Shared/Screen';
import Skeleton from '../../components/Shared/Skeleton/Skeleton';
import AuthorCard from '../../components/Sightings/AuthorCard/AuthorCard';
import AiSuggestion from '../../components/Sightings/AiSuggestion/AiSuggestion';
import LocationPicker from '../../components/Sightings/LocationPicker/LocationPicker';
import SightingChips from '../../components/Sightings/SightingChips/SightingChips';
import SightingPhoto from '../../components/Sightings/SightingPhoto/SightingPhoto';
import SpeciesPicker from '../../components/Sightings/SpeciesPicker/SpeciesPicker';
import VisibilityPicker from '../../components/Sightings/VisibilityPicker/VisibilityPicker';
import {
  formatCoords,
  formatDate,
  IDENTIFICATION,
  identificationLabel,
  sightingTitle,
  SYNC,
  VISIBILITY,
} from '../../helpers/sightings';
import { useAuth } from '../../hooks/useAuth';
import { useSighting } from '../../hooks/useSighting';
import {
  applyAiSuggestion,
  changeVisibility,
  confirmIdentification,
  deleteSighting,
  setSpecies,
} from '../../services/sightingActions';
import { sightingForumApi } from '../../services/sightingService';
import { syncAll } from '../../services/sightingSync';
import styles from './SightingDetail.module.scss';

const BACK_PATH = '/app/bitacora';

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function DetailSkeleton() {
  return (
    <div className={styles.stack} aria-busy="true" aria-label="Cargando avistamiento">
      <Skeleton height={280} radius={12} />
      <Skeleton width="60%" height={32} />
      <Skeleton height={120} radius={12} />
    </div>
  );
}

function Gallery({ photos }) {
  const [index, setIndex] = useState(0);
  const current = photos[Math.min(index, photos.length - 1)];

  return (
    <div className={styles.gallery}>
      <div className={styles.hero}>
        <SightingPhoto photo={current} kind="full" alt="Foto del avistamiento" />
      </div>
      {photos.length > 1 && (
        <ul className={styles.thumbs} aria-label="Fotos">
          {photos.map((photo, position) => (
            <li key={photo.id}>
              <button
                type="button"
                className={`${styles.thumb} ${position === index ? styles.thumbActive : ''}`}
                onClick={() => setIndex(position)}
                aria-label={`Ver la foto ${position + 1}`}
                aria-current={position === index}
              >
                <SightingPhoto photo={photo} kind="thumb" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function SightingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { sighting, mine, error, loading, retry } = useSighting(id, user.uid);

  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Ejecuta una acción de la persona y muestra el error si falla
  const run = async (action) => {
    setBusy(true);
    setProblem('');
    try {
      await action();
    } catch (failure) {
      setProblem(failure.message || 'Ocurrió un error inesperado.');
    } finally {
      setBusy(false);
    }
  };

  const remove = () =>
    run(async () => {
      await deleteSighting(sighting);
      navigate(BACK_PATH, { replace: true });
    });

  const renderBody = () => {
    if (loading) return <DetailSkeleton />;

    if (error) {
      const notFound = error.status === 404;
      const offline = error.code === 'NETWORK';
      return (
        <EmptyState
          pose="triste"
          title={notFound ? 'No encontramos este avistamiento' : offline ? 'Sin conexión' : 'No pudimos cargarlo'}
          text={notFound ? 'Puede que se haya borrado o que ya no sea público.' : error.message}
          actionLabel={notFound ? undefined : 'Reintentar'}
          onAction={retry}
        />
      );
    }

    const { identification } = sighting;
    const species = sighting.species;
    const isPublic = sighting.visibility === VISIBILITY.PUBLIC;
    const approximate = sighting.locationApproximate === true;

    return (
      <div className={styles.stack}>
        <Gallery photos={sighting.photos} />

        <header className={styles.header}>
          <h1 className={styles.title}>{sightingTitle(sighting)}</h1>
          {species?.commonName && <p className={styles.scientific}>{species.scientificName}</p>}
          <p className={styles.meta}>
            {!mine && sighting.authorName ? `${sighting.authorName} · ` : ''}
            {formatDate(sighting.observedAt)}
          </p>
          <SightingChips sighting={sighting} showSync={mine} />
        </header>

        {!mine && (
          <Section title="Lo descubrió">
            <AuthorCard uid={sighting.ownerUid} fallbackName={sighting.authorName} />
          </Section>
        )}

        {mine && sighting.syncStatus === SYNC.ERROR && (
          <Banner>
            No pudimos subirlo{sighting.syncError ? `: ${sighting.syncError}` : '.'}{' '}
            <button type="button" className={styles.inlineAction} onClick={() => syncAll(user.uid).catch(() => {})}>
              Reintentar
            </button>
          </Banner>
        )}
        {mine && sighting.syncStatus === SYNC.PENDING && (
          <p className={styles.note} role="status">
            Está guardado en tu celular y se subirá cuando haya internet.{' '}
            <button type="button" className={styles.inlineAction} onClick={() => syncAll(user.uid).catch(() => {})}>
              Subir ahora
            </button>
          </p>
        )}

        {sighting.notes && (
          <Section title="Notas">
            <p className={styles.notes}>{sighting.notes}</p>
          </Section>
        )}

        <Section title="Dónde fue">
          {sighting.location ? (
            <>
              <LocationPicker value={sighting.location} readOnly approximate={approximate} height={200} />
              <p className={styles.note}>
                {approximate
                  ? 'Ubicación aproximada: esta especie está amenazada y no se muestra el punto exacto.'
                  : formatCoords(sighting.location)}
              </p>
              {mine && sighting.locationProtected && isPublic && (
                <p className={styles.note}>La comunidad ve tu punto de forma aproximada porque la especie está amenazada.</p>
              )}
            </>
          ) : (
            <p className={styles.note}>Sin ubicación.</p>
          )}
        </Section>

        <Section title="Especie">
          <p className={styles.note}>{identificationLabel(sighting, mine)}</p>

          {species && (
            <Button variant="secondary" onClick={() => navigate(`/app/especies/${species.id}`)}>
              Ver la ficha de la especie
            </Button>
          )}

          {mine && (
            <>
              <div id="species-picker">
                <SpeciesPicker value={species} disabled={busy} onChange={(next) => run(() => setSpecies(sighting, next))} />
              </div>

              {identification.status === IDENTIFICATION.AI_SUGGESTED && (
                <Button loading={busy} onClick={() => run(() => confirmIdentification(sighting))}>
                  Confirmar identificación
                </Button>
              )}

              <AiSuggestion
                photo={sighting.photos[0]}
                onAccept={(suggestion) => run(() => applyAiSuggestion(sighting, suggestion))}
                onPickManual={() => document.getElementById('species-picker')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
              />
            </>
          )}
        </Section>

        {mine && (
          <Section title="Quién puede verlo">
            <VisibilityPicker
              value={sighting.visibility}
              disabled={busy}
              onChange={(next) => run(() => changeVisibility(sighting, next))}
            />
          </Section>
        )}

        <Section title="Foro del avistamiento">
          {isPublic ? (
            <Forum
              api={sightingForumApi}
              threadId={sighting.id}
              placeholder="¿Qué opinas de este avistamiento? ¿Sabes qué es?"
              listLabel="Comentarios sobre este avistamiento"
            />
          ) : (
            <p className={styles.note}>El foro se abre cuando el avistamiento es público.</p>
          )}
        </Section>

        {problem && <Banner>{problem}</Banner>}

        {mine && (
          <Section title="Borrar">
            {confirmingDelete ? (
              <div className={styles.confirm}>
                <p className={styles.note}>
                  {sighting.visibility === VISIBILITY.DEVICE
                    ? '¿Borrar este avistamiento y sus fotos del celular?'
                    : '¿Borrar este avistamiento, sus fotos y su foro? También se quitará de tu cuenta.'}
                </p>
                <Button loading={busy} onClick={remove}>
                  Sí, borrar
                </Button>
                <Button variant="ghost" disabled={busy} onClick={() => setConfirmingDelete(false)}>
                  Cancelar
                </Button>
              </div>
            ) : (
              <Button variant="secondary" onClick={() => setConfirmingDelete(true)}>
                Borrar avistamiento
              </Button>
            )}
          </Section>
        )}
      </div>
    );
  };

  return (
    <Screen tabbed>
      <div className={styles.top}>
        <BackButton fallback={BACK_PATH} />
      </div>
      {renderBody()}
    </Screen>
  );
}
