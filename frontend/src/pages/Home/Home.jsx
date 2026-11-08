import { useNavigate } from 'react-router-dom';
import NotificationBell from '../../components/Notifications/NotificationBell';
import MissionCard from '../../components/Companion/MissionCard';
import ProgressCard from '../../components/Companion/ProgressCard';
import CompanionTip from '../../components/Home/CompanionTip';
import CuriosityCard from '../../components/Home/CuriosityCard';
import NearbyDiscoveries from '../../components/Home/NearbyDiscoveries';
import Button from '../../components/Shared/Button';
import Screen from '../../components/Shared/Screen';
import { firstName } from '../../helpers/general';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import { useResource } from '../../hooks/useResource';
import { useZone } from '../../hooks/useZone';
import { fetchPublicNear } from '../../services/sightingService';
import styles from './Home.module.scss';

const RECENT_PUBLIC = 100;
const NEARBY_KM = 50;

const loadRecent = (zoneKey) => fetchPublicNear(zoneKey, { limit: RECENT_PUBLIC, radiusKm: NEARBY_KM });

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
  const progress = useProgress(user);
  const { zone, key: zoneKey, resolving } = useZone();
  const recent = useResource(loadRecent, zoneKey);

  return (
    <Screen tabbed>
      <div className={styles.page}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>¡Hola, {firstName(user?.displayName)}!</h1>
          <NotificationBell />
        </div>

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
