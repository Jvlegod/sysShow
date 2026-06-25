import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Cpu,
  FileSearch,
  Gauge,
  GitBranch,
  HardDrive,
  ListTree,
  Play,
  Power,
  RefreshCw,
  Search,
  ShieldCheck,
  Square,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import './styles.css';

type View = 'proc' | 'fs' | 'events' | 'services' | 'overview' | 'tree';
type ServiceState = 'running' | 'warning' | 'stopped';

type Service = {
  name: string;
  detail: string;
  state: ServiceState;
  uptime: string;
};

type ProcConfig = {
  index: number;
  id: number;
  name: string;
  user: string;
  recover_cmd: string;
  monitor_cmd: string;
  stop_cmd: string;
  alarm_cmd: string;
  monitor_period: number;
  enabled: boolean;
};

type ProcTrackedProcess = {
  pid: number;
  ppid: number;
  comm: string;
  file: string;
  runtime: string;
  argv: string;
};

type FsConfig = {
  index: number;
  id: number;
  name: string;
  path: string;
  operations: string[];
  enabled: boolean;
};

type FsEvent = {
  time: string;
  id: number;
  name: string;
  operation: string;
  path: string;
};

type ApiEnvelope<T> = {
  ok: boolean;
  code: number;
  data: T;
  message: string;
};

type DashboardData = {
  health: Record<string, string> | null;
  procConfigs: ProcConfig[];
  procTracked: ProcTrackedProcess[];
  fsConfigs: FsConfig[];
  fsEvents: FsEvent[];
};

type ProcRow = {
  id: number;
  name: string;
  user: string;
  switch: 'On' | 'Off';
  tracked: number;
  lastEvent: string;
};

type UiFsEvent = {
  time: string;
  rule: string;
  operation: string;
  path: string;
  severity: 'info' | 'medium' | 'high';
};

const API_BASE = (import.meta.env.VITE_SYSDETECTOR_API_BASE ?? 'http://127.0.0.1:19090').replace(/\/$/, '');

const emptyDashboard: DashboardData = {
  health: null,
  procConfigs: [],
  procTracked: [],
  fsConfigs: [],
  fsEvents: [],
};

const navItems: Array<{ view: View; label: string; icon: React.ReactNode }> = [
  { view: 'proc', label: 'Proc Monitor', icon: <Cpu size={18} /> },
  { view: 'fs', label: 'FS Monitor', icon: <FileSearch size={18} /> },
  { view: 'events', label: 'Events & Logs', icon: <ListTree size={18} /> },
  { view: 'services', label: 'Services', icon: <HardDrive size={18} /> },
  { view: 'overview', label: 'Overview', icon: <Gauge size={18} /> },
  { view: 'tree', label: 'Process Tree', icon: <GitBranch size={18} /> },
];

async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init);
  const envelope = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !envelope.ok) {
    throw new Error(envelope.message || `Request failed: ${response.status}`);
  }

  return envelope.data;
}

async function loadDashboard(): Promise<DashboardData> {
  const [health, procConfigs, procTracked, fsConfigs, fsEvents] = await Promise.all([
    requestApi<Record<string, string>>('/api/v1/health'),
    requestApi<ProcConfig[]>('/api/v1/proc/configs'),
    requestApi<ProcTrackedProcess[]>('/api/v1/proc/tracked'),
    requestApi<FsConfig[]>('/api/v1/fs/configs'),
    requestApi<FsEvent[]>('/api/v1/fs/events'),
  ]);

  return { health, procConfigs, procTracked, fsConfigs, fsEvents };
}

function useDashboard() {
  const [data, setData] = useState<DashboardData>(emptyDashboard);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('Never');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nextData = await loadDashboard();
      setData(nextData);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load sysDetector API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { data, loading, error, lastUpdated, refresh };
}

function toServices(data: DashboardData, error: string | null): Service[] {
  return [
    {
      name: 'sysDetector',
      detail: 'HTTP + RPC Gateway',
      state: error ? 'warning' : data.health?.status === 'ok' ? 'running' : 'stopped',
      uptime: data.health?.api_version ?? 'v1',
    },
    {
      name: 'sysDetector-proc',
      detail: 'eBPF Process Monitor',
      state: data.procConfigs.length > 0 || data.procTracked.length > 0 ? 'running' : 'warning',
      uptime: `${data.procConfigs.filter((item) => item.enabled).length}/${data.procConfigs.length} enabled`,
    },
    {
      name: 'sysDetector-fs',
      detail: 'File-system Monitor',
      state: data.fsConfigs.length > 0 || data.fsEvents.length > 0 ? 'running' : 'warning',
      uptime: `${data.fsConfigs.filter((item) => item.enabled).length}/${data.fsConfigs.length} enabled`,
    },
  ];
}

function toProcRows(data: DashboardData): ProcRow[] {
  return data.procConfigs.map((config) => {
    const tracked = data.procTracked.filter((process) => process.comm === config.name || process.file.includes(config.name));
    const lastTracked = tracked[0];

    return {
      id: config.id,
      name: config.name,
      user: config.user,
      switch: config.enabled ? 'On' : 'Off',
      tracked: tracked.length,
      lastEvent: lastTracked ? `${lastTracked.comm} pid ${lastTracked.pid}` : config.monitor_cmd || 'No tracked process',
    };
  });
}

function toFsEvents(events: FsEvent[]): UiFsEvent[] {
  return events.slice().reverse().map((event) => ({
    time: event.time,
    rule: event.name,
    operation: event.operation,
    path: event.path,
    severity: event.operation.match(/delete|remove|unlink/i) ? 'high' : event.operation.match(/chmod|rename|write/i) ? 'medium' : 'info',
  }));
}

function toEventTrend(data: DashboardData) {
  const buckets = new Map<string, { time: string; proc: number; fs: number }>();

  data.fsEvents.forEach((event) => {
    const time = event.time.slice(0, 5) || 'now';
    const bucket = buckets.get(time) ?? { time, proc: 0, fs: 0 };
    bucket.fs += 1;
    buckets.set(time, bucket);
  });

  data.procTracked.forEach((process) => {
    const time = process.runtime.slice(0, 5) || 'proc';
    const bucket = buckets.get(time) ?? { time, proc: 0, fs: 0 };
    bucket.proc += 1;
    buckets.set(time, bucket);
  });

  const values = Array.from(buckets.values()).slice(-8);
  return values.length > 0 ? values : [{ time: 'now', proc: data.procTracked.length, fs: data.fsEvents.length }];
}

async function switchRule(module: 'proc' | 'fs', id: number, enabled: boolean) {
  await requestApi(`/api/v1/${module}/${id}/${enabled ? 'stop' : 'start'}`, { method: 'POST' });
}

function StatePill({ state }: { state: ServiceState }) {
  return <span className={`state-pill ${state}`}>{state}</span>;
}

function SectionHeader({ icon, title, action }: { icon: React.ReactNode; title: string; action?: React.ReactNode }) {
  return (
    <div className="section-header">
      <div className="section-title">
        {icon}
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function MetricGrid({ data }: { data: DashboardData }) {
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

function TrendPanel({ data }: { data: DashboardData }) {
  const eventTrend = useMemo(() => toEventTrend(data), [data]);

  return (
    <div className="panel wide">
      <SectionHeader icon={<Activity size={19} />} title="Event Trend" />
      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={eventTrend} margin={{ left: -20, right: 8, top: 8, bottom: 0 }}>
            <defs>
              <linearGradient id="proc" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fs" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.16)" />
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(148,163,184,.18)', borderRadius: 14 }} />
            <Area type="monotone" dataKey="proc" stroke="#a78bfa" fill="url(#proc)" strokeWidth={2} />
            <Area type="monotone" dataKey="fs" stroke="#22d3ee" fill="url(#fs)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ProcView({ data, refresh }: { data: DashboardData; refresh: () => Promise<void> }) {
  const procRows = useMemo(() => toProcRows(data), [data]);

  const handleSwitchProc = async (row: ProcRow) => {
    await switchRule('proc', row.id, row.switch === 'On');
    await refresh();
  };

  return (
    <section className="content-grid single-view">
      <div className="panel wide full-span">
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

function FsView({ data, refresh }: { data: DashboardData; refresh: () => Promise<void> }) {
  const handleSwitchFs = async (config: FsConfig) => {
    await switchRule('fs', config.id, config.enabled);
    await refresh();
  };

  return (
    <section className="content-grid single-view">
      <div className="panel wide full-span">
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

      <FsEventsPanel events={toFsEvents(data.fsEvents)} full />
    </section>
  );
}

function FsEventsPanel({ events, full = false }: { events: UiFsEvent[]; full?: boolean }) {
  return (
    <div className={`panel ${full ? 'full-span' : ''}`}>
      <SectionHeader icon={<ListTree size={19} />} title="FS Events" />
      <div className={full ? 'event-table-list' : 'event-list'}>
        {events.length === 0 && <div className="empty-card">No FS events returned yet.</div>}
        {events.map((event) => (
          <div className={`event-row ${event.severity}`} key={`${event.time}-${event.path}-${event.operation}`}>
            <div className="event-dot" />
            <div>
              <strong>{event.operation}</strong>
              <span>{event.path}</span>
              <small>{event.time} · {event.rule}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventsView({ data, logs }: { data: DashboardData; logs: string[] }) {
  const fsEvents = useMemo(() => toFsEvents(data.fsEvents), [data.fsEvents]);

  return (
    <section className="content-grid single-view">
      <FsEventsPanel events={fsEvents} full />
      <div className="panel terminal-panel">
        <SectionHeader icon={<CheckCircle2 size={19} />} title="Live Log" />
        <div className="terminal tall-terminal">
          {logs.map((log) => <p key={log}>{log}</p>)}
          {data.procTracked.map((process) => (
            <p key={`${process.pid}-${process.argv}`}>[{process.runtime}] proc pid={process.pid} ppid={process.ppid} comm={process.comm} argv={process.argv}</p>
          ))}
          {data.fsEvents.slice().reverse().map((event) => (
            <p key={`${event.time}-${event.path}-${event.operation}`}>[{event.time}] fs id={event.id} rule={event.name} op={event.operation} path={event.path}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function ServicesView({ services }: { services: Service[] }) {
  return (
    <section className="content-grid single-view">
      <div className="panel full-span">
        <SectionHeader icon={<Power size={19} />} title="Services" />
        <div className="service-grid">
          {services.map((service) => (
            <div className="service-row service-card" key={service.name}>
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
    </section>
  );
}

function OverviewView({ data, services, logs }: { data: DashboardData; services: Service[]; logs: string[] }) {
  const fsEvents = useMemo(() => toFsEvents(data.fsEvents).slice(0, 8), [data.fsEvents]);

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
      <FsEventsPanel events={fsEvents} />
      <div className="panel terminal-panel">
        <SectionHeader icon={<CheckCircle2 size={19} />} title="Live Log" />
        <div className="terminal">
          {logs.map((log) => <p key={log}>{log}</p>)}
        </div>
      </div>
    </section>
  );
}

function App() {
  const [view, setView] = useState<View>('proc');
  const { data, loading, error, lastUpdated, refresh } = useDashboard();
  const services = useMemo(() => toServices(data, error), [data, error]);
  const recentLogs = useMemo(() => [
    `[${lastUpdated}] API ${error ? 'error' : 'refresh'}: ${error ?? 'loaded dashboard data'}`,
    `[${lastUpdated}] proc configs: ${data.procConfigs.length}, tracked processes: ${data.procTracked.length}`,
    `[${lastUpdated}] fs configs: ${data.fsConfigs.length}, fs events: ${data.fsEvents.length}`,
  ], [data, error, lastUpdated]);

  const title = navItems.find((item) => item.view === view)?.label ?? 'sysDetector Dashboard';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><ShieldCheck size={22} /></div>
          <div>
            <strong>sysShow</strong>
            <span>sysDetector Console</span>
          </div>
        </div>

        <nav className="nav-list">
          {navItems.map((item) => (
            <button key={item.view} className={view === item.view ? 'active' : ''} onClick={() => setView(item.view)}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-card">
          <span>Runtime</span>
          <strong>{API_BASE}</strong>
          <small>{loading ? 'Loading API data...' : `Updated ${lastUpdated}`}</small>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Linux anomaly detection</p>
            <h1>{title}</h1>
          </div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={17} /><span>Search configs, events...</span></div>
            <button className="icon-button" onClick={refresh} title="Refresh API data"><RefreshCw size={18} /></button>
            <button className="icon-button" onClick={() => setView('events')} title="Open logs"><Bell size={18} /></button>
          </div>
        </header>

        {error && (
          <div className="alert-banner">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <MetricGrid data={data} />

        {view === 'proc' && <ProcView data={data} refresh={refresh} />}
        {view === 'fs' && <FsView data={data} refresh={refresh} />}
        {view === 'events' && <EventsView data={data} logs={recentLogs} />}
        {view === 'services' && <ServicesView services={services} />}
        {view === 'overview' && <OverviewView data={data} services={services} logs={recentLogs} />}
        {view === 'tree' && <ProcView data={data} refresh={refresh} />}
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
