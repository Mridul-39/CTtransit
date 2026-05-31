import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, MoreVertical, Pencil, Trash2, Send } from 'lucide-react';
import type { Alert, AlertType } from '../../data/types';
import { useApp } from '../../store/AppContext';
import { SemanticBadge, StatusBadge, SystemWideBadge } from '../../components/Badges';

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface Props {
  alert: Alert;
  alertType?: AlertType;
  onDelete: () => void;
}

export function AlertCard({ alert, alertType, onDelete }: Props) {
  const { routes } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  const affectedRoutes = routes.filter(r => alert.affectedRouteIds.includes(r.id));
  const dateRange = alert.endDate
    ? `${fmtDate(alert.startDate)} – ${fmtDate(alert.endDate)}`
    : `${fmtDate(alert.startDate)} – Ongoing`;

  return (
    <div className="relative rounded-2xl p-5 shadow-sm transition-shadow hover:shadow-md" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
      <div className="flex items-start gap-2 flex-wrap mb-2 pr-8">
        {alertType && (
          <SemanticBadge label={alertType.name} bgColor={alertType.bgColor} textColor={alertType.textColor} />
        )}
        <StatusBadge status={alert.status} />
        {alert.systemWide && <SystemWideBadge />}
      </div>

      <h3 className="font-semibold text-sm mb-1.5" style={{ color: '#1A1A1A' }}>{alert.title}</h3>

      <div
        className="text-sm mb-3 prose-content"
        style={{
          color: '#6B7280',
          overflow: 'hidden',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
        } as React.CSSProperties}
        dangerouslySetInnerHTML={{ __html: alert.description }}
      />

      <div className="flex items-center gap-4 flex-wrap" style={{ fontSize: '12px', color: '#6B7280' }}>
        {affectedRoutes.length > 0 && (
          <span className="flex items-center gap-1">
            <MapPin size={12} />
            {affectedRoutes.map(r => r.shortName).join(', ')}
          </span>
        )}
        <span className="flex items-center gap-1">
          <Calendar size={12} />
          {dateRange}
        </span>
      </div>

      {/* Kebab menu */}
      <div className="absolute top-3 right-3">
        <button
          onClick={() => setMenuOpen(o => !o)}
          className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors"
          style={{ color: '#6B7280' }}
        >
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div
              className="absolute right-0 top-full mt-1 w-36 rounded-lg shadow-lg z-20 overflow-hidden"
              style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}
            >
              <Link
                to={`/alerts/${alert.id}/edit`}
                className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-[#F5F6F5] transition-colors"
                style={{ color: '#1A1A1A' }}
                onClick={() => setMenuOpen(false)}
              >
                <Pencil size={14} /> Edit
              </Link>
              <Link
                to={`/alerts/${alert.id}/delivery`}
                className="flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-[#F5F6F5] transition-colors"
                style={{ color: '#1A1A1A', borderTop: '1px solid #F3F4F6' }}
                onClick={() => setMenuOpen(false)}
              >
                <Send size={14} /> Delivery status
              </Link>
              <button
                onClick={() => { setMenuOpen(false); onDelete(); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-[#FEF2F2] transition-colors"
                style={{ color: '#EF4444', borderTop: '1px solid #F3F4F6' }}
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
