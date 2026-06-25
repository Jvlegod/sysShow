import { Power } from 'lucide-react';
import { SectionHeader } from '../components/SectionHeader';
import { StatePill } from '../components/StatePill';
import type { Service } from '../types/sysDetector';

export function ServicesPage({ services }: { services: Service[] }) {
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
