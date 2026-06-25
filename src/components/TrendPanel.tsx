import { Activity } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { DashboardData } from '../types/sysDetector';
import { toEventTrend } from '../utils/transformers';
import { SectionHeader } from './SectionHeader';

export function TrendPanel({ data }: { data: DashboardData }) {
  const eventTrend = toEventTrend(data);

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
