import { ListTree } from 'lucide-react';
import type { UiFsEvent } from '../types/sysDetector';
import { SectionHeader } from './SectionHeader';

export function FsEventsPanel({ events, full = false }: { events: UiFsEvent[]; full?: boolean }) {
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
