import type { ReactNode } from 'react';
import { AlertTriangle, Bell, Cpu, FileSearch, Gauge, GitBranch, HardDrive, ListTree, RefreshCw, Search, ShieldCheck } from 'lucide-react';
import { API_BASE } from '../api/client';
import type { View } from '../types/sysDetector';

const navItems: Array<{ view: View; label: string; icon: ReactNode }> = [
  { view: 'proc', label: 'Proc Monitor', icon: <Cpu size={18} /> },
  { view: 'fs', label: 'FS Monitor', icon: <FileSearch size={18} /> },
  { view: 'events', label: 'Events & Logs', icon: <ListTree size={18} /> },
  { view: 'services', label: 'Services', icon: <HardDrive size={18} /> },
  { view: 'overview', label: 'Overview', icon: <Gauge size={18} /> },
  { view: 'tree', label: 'Process Tree', icon: <GitBranch size={18} /> },
];

export function getViewTitle(view: View) {
  return navItems.find((item) => item.view === view)?.label ?? 'sysDetector Dashboard';
}

type AppLayoutProps = {
  view: View;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  lastUpdated: string;
  refreshIntervalMs: number;
  onViewChange: (view: View) => void;
  onRefresh: () => void;
  children: ReactNode;
};

export function AppLayout({ view, loading, refreshing, error, lastUpdated, refreshIntervalMs, onViewChange, onRefresh, children }: AppLayoutProps) {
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
            <button key={item.view} className={view === item.view ? 'active' : ''} onClick={() => onViewChange(item.view)}>
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-card">
          <span>Runtime</span>
          <strong>{API_BASE}</strong>
          <small>{loading ? 'Loading API data...' : `Updated ${lastUpdated}`}</small>
          <small>Realtime every {Math.round(refreshIntervalMs / 1000)}s</small>
        </div>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div>
            <p className="eyebrow">Linux anomaly detection</p>
            <h1>{getViewTitle(view)}</h1>
          </div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={17} /><span>Search configs, events...</span></div>
            <button className="icon-button" onClick={onRefresh} title="Refresh API data"><RefreshCw className={refreshing ? 'spin' : ''} size={18} /></button>
            <button className="icon-button" onClick={() => onViewChange('events')} title="Open logs"><Bell size={18} /></button>
          </div>
        </header>

        {error && (
          <div className="alert-banner">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
