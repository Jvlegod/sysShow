import { Power } from 'lucide-react';
import { FsEventsPanel } from '../components/FsEventsPanel';
import { LogPanel } from '../components/LogPanel';
import { SectionHeader } from '../components/SectionHeader';
import { StatePill } from '../components/StatePill';
import { TrendPanel } from '../components/TrendPanel';
import type { DashboardData, LogEntry, Service } from '../types/sysDetector';
import { toFsEvents } from '../utils/transformers';

export function OverviewPage({ data, services, logs }: { data: DashboardData; services: Service[]; logs: LogEntry[] }) {
  return (
    <section className="content-grid">
      <TrendPanel data={data} />
      <div className="panel">
        <SectionHeader icon={<Power size={19} />} title="Services" />
        <div className="service-list">
          {services.map((service) => (
            <div className="service-row" key={service.name}>
              <div>
                <strong>{service.name}</strong>
                <span>{service.detail}</span>
              </div>
              <div className="service-meta">
                <StatePill state={service.state} />
                <small>{service.uptime}</small>
              </div>
            </div>
          ))}
        </div>
      </div>
      <FsEventsPanel events={toFsEvents(data.fsEvents).slice(0, 8)} />
      <LogPanel logs={logs} compact />
    </section>
  );
}
