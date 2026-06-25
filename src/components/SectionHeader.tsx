import type { ReactNode } from 'react';

type SectionHeaderProps = {
  icon: ReactNode;
  title: string;
  action?: ReactNode;
};

export function SectionHeader({ icon, title, action }: SectionHeaderProps) {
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
