import { useNavigate } from 'react-router-dom';
import MissionCard from '../../components/Companion/MissionCard';
import ProgressCard from '../../components/Companion/ProgressCard';
import CompanionTip from '../../components/Home/CompanionTip';
import CuriosityCard from '../../components/Home/CuriosityCard';
import NearbyDiscoveries from '../../components/Home/NearbyDiscoveries';
import Button from '../../components/Shared/Button';
import Screen from '../../components/Shared/Screen';
import { firstName } from '../../helpers/general';
import { useAuth } from '../../hooks/useAuth';
import { useMySightings } from '../../hooks/useMySightings';
import { useMyZone } from '../../hooks/useMyZone';
import { useProgress } from '../../hooks/useProgress';
import { useResource } from '../../hooks/useResource';
import { fetchPublicSightings } from '../../services/sightingService';
import styles from './Home.module.scss';

const RECENT_PUBLIC = 100;

// Función estable para useResource: los últimos avistamientos públicos
const loadRecent = () => fetchPublicSightings({ limit: RECENT_PUBLIC }).then((data) => data.items);

function Section({ title, children }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const mine = useMySightings(user.uid);
  const progress = useProgress(user);
  const recent = useResource(loadRecent, user.uid);

  // el avistamiento más reciente con ubicación sirve de respaldo si no hay GPS
  const lastKnown = mine.items.find((item) => item.location)?.location ?? null;
  const { zone, resolving } = useMyZone(lastKnown);

  return (
    <Screen tabbed>
      <div className={styles.page}>
        <h1 className={styles.title}>¡Hola, {firstName(user?.displayName)}!</h1>

        <CompanionTip companionId={user?.companion} />

        <MissionCard progress={progress} companionId={user?.companion} />

        <ProgressCard progress={progress} companionId={user?.companion} compact />

        <Section title="Curiosidad de la naturaleza">
          <CuriosityCard />
        </Section>

        <Section title="Descubrimientos cerca de ti">
          <NearbyDiscoveries
            zone={zone}
            resolving={resolving}
            sightings={recent.data}
            loading={recent.loading}
            error={recent.error}
            myUid={user.uid}
            onRetry={recent.retry}
          />
        </Section>

        <Button onClick={() => navigate('/app/bitacora/nuevo')}>Nuevo avistamiento</Button>
      </div>
    </Screen>
  );
}
