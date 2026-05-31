export function SemanticBadge({ label, bgColor, textColor }: { label: string; bgColor: string; textColor: string }) {
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: bgColor, color: textColor }}>
      {label}
    </span>
  );
}

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
  active: { bg: '#DCFCE7', text: '#15803D' },
  inactive: { bg: '#F3F4F6', text: '#6B7280' },
  expired: { bg: '#F3F4F6', text: '#9CA3AF' },
  scheduled: { bg: '#DBEAFE', text: '#1D4ED8' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.inactive;
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.text }}>
      {status}
    </span>
  );
}

const SEVERITY_STYLES: Record<string, { bg: string; text: string }> = {
  Info: { bg: '#1E3A5F', text: '#FFFFFF' },
  Warning: { bg: '#F59E0B', text: '#78350F' },
  Severe: { bg: '#EF4444', text: '#FFFFFF' },
};

export function SeverityBadge({ severity }: { severity: string }) {
  const s = SEVERITY_STYLES[severity] ?? { bg: '#6B7280', text: '#FFFFFF' };
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.text }}>
      {severity}
    </span>
  );
}

export function ImportStatusBadge({ status }: { status: 'Completed' | 'Processing' | 'Failed' }) {
  const styles = {
    Completed: { bg: '#DCFCE7', text: '#15803D' },
    Processing: { bg: '#DBEAFE', text: '#1D4ED8' },
    Failed: { bg: '#FEE2E2', text: '#B91C1C' },
  };
  const s = styles[status];
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: s.bg, color: s.text }}>
      {status}
    </span>
  );
}

export function SystemWideBadge() {
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#F3F4F6', color: '#374151' }}>
      System Wide
    </span>
  );
}

export function ProtectedBadge() {
  return (
    <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#EFF6FF', color: '#1D4ED8' }}>
      Protected
    </span>
  );
}
