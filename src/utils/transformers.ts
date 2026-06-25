import type { DashboardData, FsEvent, LogEntry, ProcRow, Service, UiFsEvent } from '../types/sysDetector';

export const emptyDashboard: DashboardData = {
  health: null,
  procConfigs: [],
  procTracked: [],
  fsConfigs: [],
  fsEvents: [],
};

export function toServices(data: DashboardData, error: string | null): Service[] {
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

export function toProcRows(data: DashboardData): ProcRow[] {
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

export function toFsEvents(events: FsEvent[]): UiFsEvent[] {
  return events.slice().reverse().map((event) => ({
    time: event.time,
    rule: event.name,
    operation: event.operation,
    path: event.path,
    severity: event.operation.match(/delete|remove|unlink/i) ? 'high' : event.operation.match(/chmod|rename|write/i) ? 'medium' : 'info',
  }));
}

export function toEventTrend(data: DashboardData) {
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

export function toLogs(data: DashboardData, lastUpdated: string, error: string | null): LogEntry[] {
  const logs: LogEntry[] = [
    {
      id: `api-${lastUpdated}-${error ?? 'ok'}`,
      time: lastUpdated,
      source: 'api',
      level: error ? 'error' : 'info',
      message: error ?? 'loaded dashboard data',
    },
    {
      id: `system-${lastUpdated}`,
      time: lastUpdated,
      source: 'system',
      level: 'info',
      message: `proc configs=${data.procConfigs.length}, tracked=${data.procTracked.length}, fs configs=${data.fsConfigs.length}, fs events=${data.fsEvents.length}`,
    },
  ];

  data.procTracked.forEach((process) => {
    logs.push({
      id: `proc-${process.pid}-${process.ppid}-${process.argv}`,
      time: process.runtime || lastUpdated,
      source: 'proc',
      level: 'info',
      message: `pid=${process.pid} ppid=${process.ppid} comm=${process.comm} argv=${process.argv}`,
    });
  });

  data.fsEvents.slice().reverse().forEach((event) => {
    logs.push({
      id: `fs-${event.time}-${event.id}-${event.operation}-${event.path}`,
      time: event.time,
      source: 'fs',
      level: event.operation.match(/delete|remove|unlink/i) ? 'warn' : 'info',
      message: `id=${event.id} rule=${event.name} op=${event.operation} path=${event.path}`,
    });
  });

  return logs;
}
