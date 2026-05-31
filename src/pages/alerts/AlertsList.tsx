import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { FilterBar } from '../../components/FilterBar';
import { Pagination } from '../../components/Pagination';
import { SEVERITY_LEVELS } from '../../data/enums';
import { AlertCard } from './AlertCard';

const PER_PAGE = 5;

export function AlertsList() {
  const { alerts, alertTypes, deleteAlert } = useApp();
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const visible = alerts.filter(a => !a.deletedAt);

  const filtered = useMemo(() => {
    return visible.filter(a => {
      if (search && !a.title.toLowerCase().includes(search.toLowerCase()) && !a.description.toLowerCase().includes(search.toLowerCase())) return false;
      if (severity && a.severityLevel !== severity) return false;
      if (status && a.status !== status) return false;
      return true;
    });
  }, [visible, search, severity, status]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const resetPage = (fn: (v: string) => void) => (v: string) => { fn(v); setPage(1); };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Service Alerts"
        subtitle="Manage and monitor transit service alerts"
        action={
          <Link
            to="/alerts/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white transition-colors hover:opacity-90"
            style={{ backgroundColor: '#1B4332' }}
          >
            <Plus size={16} /> Create Alert
          </Link>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={resetPage(setSearch)}
        searchPlaceholder="Search alerts..."
        filters={[
          {
            value: severity,
            onChange: resetPage(setSeverity),
            placeholder: 'All Severities',
            options: SEVERITY_LEVELS.map(s => ({ value: s, label: s })),
          },
          {
            value: status,
            onChange: resetPage(setStatus),
            placeholder: 'All Statuses',
            options: [
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
              { value: 'expired', label: 'Expired' },
              { value: 'scheduled', label: 'Scheduled' },
            ],
          },
        ]}
      />

      <div className="space-y-3">
        {paginated.length === 0 ? (
          <div
            className="py-12 text-center text-sm rounded-xl"
            style={{ color: '#6B7280', backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}
          >
            No alerts found.
          </div>
        ) : (
          paginated.map(alert => (
            <AlertCard
              key={alert.id}
              alert={alert}
              alertType={alertTypes.find(t => t.id === alert.alertTypeId)}
              onDelete={() => {
                if (window.confirm('Delete this alert? This action cannot be undone.')) {
                  deleteAlert(alert.id);
                }
              }}
            />
          ))
        )}
      </div>

      <Pagination
        currentPage={page}
        totalItems={filtered.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="alerts"
      />
    </div>
  );
}
