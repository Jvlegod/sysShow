import { FileSearch, Play, RefreshCw, Square } from 'lucide-react';
import { switchRule } from '../api/client';
import { FsEventsPanel } from '../components/FsEventsPanel';
import { LogPanel } from '../components/LogPanel';
import { SectionHeader } from '../components/SectionHeader';
import type { DashboardData, FsConfig, LogEntry } from '../types/sysDetector';
import { toFsEvents } from '../utils/transformers';

type FsPageProps = {
  data: DashboardData;
  logs: LogEntry[];
  refresh: () => Promise<void>;
};

export function FsPage({ data, logs, refresh }: FsPageProps) {
  const handleSwitchFs = async (config: FsConfig) => {
    await switchRule('fs', config.id, config.enabled);
    await refresh();
  };

  return (
    <section className="content-grid realtime-view">
      <div className="panel wide">
        <SectionHeader
          icon={<FileSearch size={19} />}
          title="FS Rules"
          action={<button className="ghost-button" onClick={refresh}><RefreshCw size={16} /> Refresh</button>}
        />
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Path</th><th>Operations</th><th>Switch</th><th></th></tr>
          </thead>
          <tbody>
            {data.fsConfigs.length === 0 && <tr><td colSpan={6} className="empty-cell">No FS rules returned by sysDetector API.</td></tr>}
            {data.fsConfigs.map((config) => (
              <tr key={config.id}>
                <td>{config.id}</td>
                <td><strong>{config.name}</strong></td>
                <td>{config.path}</td>
                <td>{config.operations.join(', ')}</td>
                <td><span className={`switch ${config.enabled ? 'on' : 'off'}`}>{config.enabled ? 'On' : 'Off'}</span></td>
                <td>
                  <button className="table-action" onClick={() => handleSwitchFs(config)}>
                    {config.enabled ? <Square size={14} /> : <Play size={14} />}
                    {config.enabled ? 'Stop' : 'Start'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <LogPanel logs={logs} sources={['api', 'fs', 'system']} title="FS Live Log" />
      <FsEventsPanel events={toFsEvents(data.fsEvents)} full />
    </section>
  );
}
