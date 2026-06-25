export type View = 'proc' | 'fs' | 'events' | 'services' | 'overview' | 'tree';
export type ServiceState = 'running' | 'warning' | 'stopped';

export type Service = {
  name: string;
  detail: string;
  state: ServiceState;
  uptime: string;
};

export type ProcConfig = {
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

export type ProcTrackedProcess = {
  pid: number;
  ppid: number;
  comm: string;
  file: string;
  runtime: string;
  argv: string;
};

export type FsConfig = {
  index: number;
  id: number;
  name: string;
  path: string;
  operations: string[];
  enabled: boolean;
};

export type FsEvent = {
  time: string;
  id: number;
  name: string;
  operation: string;
  path: string;
};

export type ApiEnvelope<T> = {
  ok: boolean;
  code: number;
  data: T;
  message: string;
};

export type DashboardData = {
  health: Record<string, string> | null;
  procConfigs: ProcConfig[];
  procTracked: ProcTrackedProcess[];
  fsConfigs: FsConfig[];
  fsEvents: FsEvent[];
};

export type ProcRow = {
  id: number;
  name: string;
  user: string;
  switch: 'On' | 'Off';
  tracked: number;
  lastEvent: string;
};

export type UiFsEvent = {
  time: string;
  rule: string;
  operation: string;
  path: string;
  severity: 'info' | 'medium' | 'high';
};

export type LogEntry = {
  id: string;
  time: string;
  source: 'api' | 'proc' | 'fs' | 'system';
  level: 'info' | 'warn' | 'error';
  message: string;
};
