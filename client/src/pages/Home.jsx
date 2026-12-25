import { useMemo } from 'react';
import { api } from '../lib/api';
import { useAsync } from '../hooks/useAsync';
import { useNow } from '../hooks/useNow';
import { useTitle } from '../hooks/useTitle';
import { useAuth } from '../context/AuthContext';
import { fallbackTicket } from '../components/home/stageData';
import { TicketJourney } from '../components/home/TicketJourney';
import { ImpactBand } from '../components/home/ImpactBand';
import { RolesSplit } from '../components/home/RolesSplit';

export default function Home() {
  useTitle();
  const { user } = useAuth();
  const now = useNow();
  const { data: stats } = useAsync(() => api.stats(), []);
  const { data: live } = useAsync(() => api.listings({ limit: 8, sort: 'expiring' }), []);

  const items = live?.items;
  const heroListing = useMemo(
    () => items?.[0] ?? fallbackTicket(now),
    [items, now],
  );

  const railListings = useMemo(
    () => (items && items.length > 1 ? items.slice(1) : []),
    [items],
  );

  return (
    <>
      <TicketJourney listing={heroListing} railListings={railListings} now={now} stats={stats} user={user} />
      <ImpactBand stats={stats} parcelId={heroListing._id} />
      <RolesSplit />
    </>
  );
}
