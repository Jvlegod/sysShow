import { FsEventsPanel } from '../components/FsEventsPanel';
import { LogPanel } from '../components/LogPanel';
import type { DashboardData, LogEntry } from '../types/sysDetector';
import { toFsEvents } from '../utils/transformers';

export function EventsPage({ data, logs }: { data: DashboardData; logs: LogEntry[] }) {
  return (
    <section className="content-grid single-view">
      <FsEventsPanel events={toFsEvents(data.fsEvents)} full />
      <LogPanel logs={logs} />
    </section>
  );
}
