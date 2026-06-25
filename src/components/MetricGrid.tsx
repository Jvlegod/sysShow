import { Activity, AlertTriangle, Cpu, FileSearch } from 'lucide-react';
import type { DashboardData } from '../types/sysDetector';

export function MetricGrid({ data }: { data: DashboardData }) {
  return (
    <section className="metric-grid">
      <div className="metric-card highlight">
        <Activity size={22} />
        <span>Active Rules</span>
        <strong>{data.procConfigs.filter((item) => item.enabled).length + data.fsConfigs.filter((item) => item.enabled).length}</strong>
        <small>{data.procConfigs.length} proc · {data.fsConfigs.length} fs</small>
      </div>
      <div className="metric-card">
        <AlertTriangle size={22} />
        <span>Anomalies</span>
        <strong>{data.fsEvents.filter((event) => event.operation.match(/delete|remove|unlink/i)).length}</strong>
        <small>high-risk fs operations</small>
      </div>
      <div className="metric-card">
        <Cpu size={22} />
        <span>Tracked Processes</span>
        <strong>{data.procTracked.length}</strong>
        <small>from proc monitor</small>
      </div>
      <div className="metric-card">
        <FileSearch size={22} />
        <span>FS Events</span>
        <strong>{data.fsEvents.length}</strong>
        <small>latest API snapshot</small>
      </div>
    </section>
  );
}
