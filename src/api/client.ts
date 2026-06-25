import type { ApiEnvelope, DashboardData, FsConfig, FsEvent, ProcConfig, ProcTrackedProcess } from '../types/sysDetector';

export const API_BASE = (import.meta.env.VITE_SYSDETECTOR_API_BASE ?? 'http://127.0.0.1:19090').replace(/\/$/, '');

async function requestApi<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, init);
  const envelope = (await response.json()) as ApiEnvelope<T>;

  if (!response.ok || !envelope.ok) {
    throw new Error(envelope.message || `Request failed: ${response.status}`);
  }

  return envelope.data;
}

export async function loadDashboard(): Promise<DashboardData> {
  const [health, procConfigs, procTracked, fsConfigs, fsEvents] = await Promise.all([
    requestApi<Record<string, string>>('/api/v1/health'),
    requestApi<ProcConfig[]>('/api/v1/proc/configs'),
    requestApi<ProcTrackedProcess[]>('/api/v1/proc/tracked'),
    requestApi<FsConfig[]>('/api/v1/fs/configs'),
    requestApi<FsEvent[]>('/api/v1/fs/events'),
  ]);

  return { health, procConfigs, procTracked, fsConfigs, fsEvents };
}

export async function switchRule(module: 'proc' | 'fs', id: number, enabled: boolean) {
  await requestApi(`/api/v1/${module}/${id}/${enabled ? 'stop' : 'start'}`, { method: 'POST' });
}
