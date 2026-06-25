import { CheckCircle2 } from 'lucide-react';
import type { LogEntry } from '../types/sysDetector';
import { SectionHeader } from './SectionHeader';

type LogPanelProps = {
  logs: LogEntry[];
  sources?: Array<LogEntry['source']>;
  title?: string;
  compact?: boolean;
};

export function LogPanel({ logs, sources, title = 'Live Log', compact = false }: LogPanelProps) {
  const filteredLogs = sources ? logs.filter((log) => sources.includes(log.source)) : logs;

  return (
    <div className="panel terminal-panel">
      <SectionHeader icon={<CheckCircle2 size={19} />} title={title} />
      <div className={`terminal ${compact ? '' : 'tall-terminal'}`}>
        {filteredLogs.length === 0 && <p>[empty] waiting for realtime data...</p>}
        {filteredLogs.map((log) => (
          <p className={`log-line ${log.level}`} key={log.id}>
            [{log.time}] {log.source}: {log.message}
          </p>
        ))}
      </div>
    </div>
  );
}
