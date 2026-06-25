import type { ServiceState } from '../types/sysDetector';

export function StatePill({ state }: { state: ServiceState }) {
  return <span className={`state-pill ${state}`}>{state}</span>;
}
