import { useMemo, useState } from 'react';
import { AppLayout } from './components/AppLayout';
import { MetricGrid } from './components/MetricGrid';
import { useDashboard } from './hooks/useDashboard';
import { EventsPage } from './pages/EventsPage';
import { FsPage } from './pages/FsPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProcPage } from './pages/ProcPage';
import { ServicesPage } from './pages/ServicesPage';
import type { View } from './types/sysDetector';
import { toLogs, toServices } from './utils/transformers';

export function App() {
  const [view, setView] = useState<View>('proc');
  const { data, loading, refreshing, error, lastUpdated, refresh, refreshIntervalMs } = useDashboard();
  const services = useMemo(() => toServices(data, error), [data, error]);
  const logs = useMemo(() => toLogs(data, lastUpdated, error), [data, lastUpdated, error]);

  return (
    <AppLayout
      view={view}
      loading={loading}
      refreshing={refreshing}
      error={error}
      lastUpdated={lastUpdated}
      refreshIntervalMs={refreshIntervalMs}
      onViewChange={setView}
      onRefresh={refresh}
    >
      <MetricGrid data={data} />
      {view === 'proc' && <ProcPage data={data} logs={logs} refresh={refresh} />}
      {view === 'fs' && <FsPage data={data} logs={logs} refresh={refresh} />}
      {view === 'events' && <EventsPage data={data} logs={logs} />}
      {view === 'services' && <ServicesPage services={services} />}
      {view === 'overview' && <OverviewPage data={data} services={services} logs={logs} />}
      {view === 'tree' && <ProcPage data={data} logs={logs} refresh={refresh} />}
    </AppLayout>
  );
}
