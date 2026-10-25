import { useParams } from 'react-router-dom';
import BackButton from '../../components/Shared/BackButton';
import EmptyState from '../../components/Shared/EmptyState/EmptyState';
import Screen from '../../components/Shared/Screen';
import Skeleton from '../../components/Shared/Skeleton/Skeleton';
import Classification from '../../components/Species/Classification/Classification';
import Description from '../../components/Species/Description/Description';
import DetailSection from '../../components/Species/DetailSection/DetailSection';
import FactList from '../../components/Species/FactList/FactList';
import PhotoGallery from '../../components/Species/PhotoGallery/PhotoGallery';
import QuickFacts from '../../components/Species/QuickFacts/QuickFacts';
import RangeMap from '../../components/Species/RangeMap/RangeMap';
import SoundList from '../../components/Species/SoundList/SoundList';
import SourceList from '../../components/Species/SourceList/SourceList';
import SpeciesForum from '../../components/Species/SpeciesForum/SpeciesForum';
import SpeciesHeader from '../../components/Species/SpeciesHeader/SpeciesHeader';
import VideoList from '../../components/Species/VideoList/VideoList';
import { buildSources, displayName } from '../../helpers/species';
import { useResource } from '../../hooks/useResource';
import { getSpecies, getSpeciesMedia, getSpeciesSounds } from '../../services/speciesService';
import styles from './SpeciesDetail.module.scss';

const BACK_PATH = '/app/especies';

function DetailSkeleton() {
  return (
    <div className={styles.stack} aria-busy="true" aria-label="Cargando especie">
      <Skeleton height={240} radius={12} />
      <Skeleton width="70%" height={36} />
      <Skeleton width="45%" height={20} />
      <Skeleton height={120} radius={12} />
    </div>
  );
}

export default function SpeciesDetail() {
  const { id } = useParams();
  const species = useResource(getSpecies, id);
  const media = useResource(getSpeciesMedia, id);
  const sounds = useResource(getSpeciesSounds, id);

  const detail = species.data;
  const name = detail ? displayName(detail) : '';
  const photos = media.data?.photos ?? [];
  const videos = media.data?.videos ?? [];
  const soundItems = sounds.data?.sounds ?? [];
  const classification = detail?.classification ?? [];
  const facts = detail?.facts ?? [];

  const renderBody = () => {
    if (species.loading) return <DetailSkeleton />;

    if (species.error) {
      const notFound = species.error.status === 404;
      const offline = species.error.code === 'NETWORK';
      return (
        <EmptyState
          pose="triste"
          title={notFound ? 'No encontramos esta especie' : offline ? 'Sin conexión' : 'No pudimos cargar la ficha'}
          text={notFound ? 'Puede que ya no exista en el catálogo.' : species.error.message}
          actionLabel={notFound ? undefined : 'Reintentar'}
          onAction={species.retry}
        />
      );
    }

    return (
      <div className={styles.stack}>
        <SpeciesHeader species={detail} />

        <DetailSection title="Ficha rápida">
          <QuickFacts species={detail} />
        </DetailSection>

        <DetailSection title="Sobre esta especie" empty={!detail.description} emptyText="Aún no hay una descripción para esta especie.">
          {detail.description && <Description description={detail.description} />}
        </DetailSection>

        {facts.length > 0 && (
          <DetailSection title="Más información">
            <FactList facts={facts} sourceUrl={detail.description?.url} />
          </DetailSection>
        )}

        {classification.length > 0 && (
          <DetailSection title="Clasificación">
            <Classification items={classification} />
          </DetailSection>
        )}

        <DetailSection title="Dónde vive">
          <RangeMap map={detail.map} />
        </DetailSection>

        <DetailSection
          title="Galería"
          loading={media.loading}
          error={media.error}
          empty={photos.length === 0}
          emptyText="No hay fotos con licencia abierta para esta especie."
          skeletonHeight={200}
          onRetry={media.retry}
        >
          <PhotoGallery photos={photos} speciesName={name} />
        </DetailSection>

        <DetailSection
          title="Video"
          loading={media.loading}
          error={media.error}
          empty={videos.length === 0}
          emptyText="No hay videos con licencia abierta para esta especie."
          skeletonHeight={200}
          onRetry={media.retry}
        >
          <VideoList videos={videos} speciesName={name} />
        </DetailSection>

        <DetailSection
          title="Escuchar"
          loading={sounds.loading}
          error={sounds.error}
          empty={soundItems.length === 0}
          emptyText="Sin audio disponible."
          skeletonHeight={80}
          onRetry={sounds.retry}
        >
          <SoundList sounds={soundItems} />
        </DetailSection>

        <DetailSection title="Foro de la especie">
          <SpeciesForum speciesId={id} speciesName={name} />
        </DetailSection>

        <DetailSection title="Fuentes y créditos">
          <SourceList sources={buildSources(detail, soundItems, videos)} />
        </DetailSection>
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
