import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Screen from '../../components/Shared/Screen';
import GroupFilter from '../../components/Species/GroupFilter/GroupFilter';
import SpeciesList from '../../components/Species/SpeciesList/SpeciesList';
import SpeciesSearchBar from '../../components/Species/SpeciesSearchBar/SpeciesSearchBar';
import { useSpeciesBrowser } from '../../hooks/useSpeciesBrowser';
import { useZone } from '../../hooks/useZone';
import styles from './Species.module.scss';

export default function Species() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('todos');
  const { cell } = useZone();
  const browser = useSpeciesBrowser({ query, group, zoneKey: cell });

  return (
    <Screen tabbed>
      <div className={styles.page}>
        <h1 className={styles.title}>Especies</h1>
        <SpeciesSearchBar value={query} onChange={setQuery} />
        {!browser.searching && <GroupFilter value={group} onChange={setGroup} />}
        <SpeciesList
          items={browser.items}
          loading={browser.loading}
          loadingMore={browser.loadingMore}
          error={browser.error}
          hasMore={browser.hasMore}
          searching={browser.searching}
          onSelect={(species) => navigate(`/app/especies/${species.id}`)}
          onLoadMore={browser.loadMore}
          onRetry={browser.retry}
        />
      </div>
    </Screen>
  );
}
