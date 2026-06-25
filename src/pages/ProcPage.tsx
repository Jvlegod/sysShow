import { Cpu, GitBranch, Play, RefreshCw, Square } from 'lucide-react';
import { switchRule } from '../api/client';
import { LogPanel } from '../components/LogPanel';
import { SectionHeader } from '../components/SectionHeader';
import type { DashboardData, LogEntry, ProcRow } from '../types/sysDetector';
import { toProcRows } from '../utils/transformers';

type ProcPageProps = {
  data: DashboardData;
  logs: LogEntry[];
  refresh: () => Promise<void>;
};

export function ProcPage({ data, logs, refresh }: ProcPageProps) {
  const procRows = toProcRows(data);

  const handleSwitchProc = async (row: ProcRow) => {
    await switchRule('proc', row.id, row.switch === 'On');
    await refresh();
  };

  return (
    <section className="content-grid realtime-view">
      <div className="panel wide">
        <SectionHeader
          icon={<Cpu size={19} />}
          title="Proc Rules"
          action={<button className="ghost-button" onClick={refresh}><RefreshCw size={16} /> Refresh</button>}
        />
        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>User</th><th>Switch</th><th>Tracked</th><th>Last Event</th><th></th></tr>
          </thead>
          <tbody>
            {procRows.length === 0 && <tr><td colSpan={7} className="empty-cell">No proc rules returned by sysDetector API.</td></tr>}
            {procRows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td><strong>{row.name}</strong></td>
                <td>{row.user}</td>
                <td><span className={`switch ${row.switch.toLowerCase()}`}>{row.switch}</span></td>
                <td>{row.tracked}</td>
                <td>{row.lastEvent}</td>
                <td>
                  <button className="table-action" onClick={() => handleSwitchProc(row)}>
                    {row.switch === 'On' ? <Square size={14} /> : <Play size={14} />}
                    {row.switch === 'On' ? 'Stop' : 'Start'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <LogPanel logs={logs} sources={['api', 'proc', 'system']} title="Proc Live Log" />

      <div className="panel full-span">
        <SectionHeader icon={<GitBranch size={19} />} title="Tracked Processes" />
        <table>
          <thead>
            <tr><th>PID</th><th>PPID</th><th>Command</th><th>File</th><th>Runtime</th><th>Argv</th></tr>
          </thead>
          <tbody>
            {data.procTracked.length === 0 && <tr><td colSpan={6} className="empty-cell">No tracked process data returned yet.</td></tr>}
            {data.procTracked.map((process) => (
              <tr key={`${process.pid}-${process.ppid}-${process.argv}`}>
                <td>{process.pid}</td>
                <td>{process.ppid}</td>
                <td><strong>{process.comm}</strong></td>
                <td>{process.file}</td>
                <td>{process.runtime}</td>
                <td className="mono-cell">{process.argv}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
