import type { ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

export function PageHeader({ title, subtitle, action }: Props) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#1A1A1A' }}>{title}</h1>
        {subtitle && <p className="text-sm mt-1" style={{ color: '#6B7280' }}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
