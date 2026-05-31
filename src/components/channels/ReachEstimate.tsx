import { Users } from 'lucide-react';

function formatReach(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString();
}

export function ReachEstimate({ total }: { total: number }) {
  return (
    <div className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl" style={{ backgroundColor: '#EAF3EC', color: '#166534' }}>
      <Users size={14} />
      <span className="text-xs font-medium">
        Estimated reach: <strong>~{formatReach(total)}</strong>
      </span>
    </div>
  );
}
