import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { FilterBar } from '../../components/FilterBar';
import { Pagination } from '../../components/Pagination';
import { ROUTE_TYPES } from '../../data/enums';
import type { GtfsRoute } from '../../data/types';

const PER_PAGE = 10;

export function RoutesList() {
  const { routes, deleteRoute } = useApp();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const visible = routes.filter(r => !r.deletedAt);
  const filtered = useMemo(() => {
    return visible
      .filter(r => {
        if (search && !r.longName.toLowerCase().includes(search.toLowerCase()) && !r.shortName.toLowerCase().includes(search.toLowerCase())) return false;
        if (typeFilter && r.type !== typeFilter) return false;
        return true;
      })
      .sort((a, b) => a.longName.localeCompare(b.longName));
  }, [visible, search, typeFilter]);

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const resetPage = (fn: (v: string) => void) => (v: string) => { fn(v); setPage(1); };

  const columns: Column<GtfsRoute>[] = [
    {
      key: 'route',
      header: 'Route',
      render: row => (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: row.bgColor, color: row.textColor }}>
          {row.routeId}
        </span>
      ),
    },
    { key: 'shortName', header: 'Short Name', render: row => <span style={{ color: '#1A1A1A' }}>{row.shortName}</span> },
    { key: 'longName', header: 'Long Name', render: row => <span style={{ color: '#1A1A1A' }}>{row.longName}</span> },
    { key: 'type', header: 'Type', render: row => <span style={{ color: '#6B7280' }}>{row.type}</span> },
    { key: 'agency', header: 'Agency', render: row => <span style={{ color: '#6B7280' }}>{row.agency}</span> },
    {
      key: 'actions',
      header: 'Actions',
      render: row => (
        <div className="flex items-center gap-1">
          <Link to={`/settings/routes/${row.id}/edit`}
            className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: '#6B7280' }}>
            <Pencil size={15} />
          </Link>
          <button onClick={() => {
            if (window.confirm(`Delete route ${row.shortName}?`)) deleteRoute(row.id);
          }}
            className="p-1.5 rounded-lg hover:bg-[#FEF2F2] transition-colors" style={{ color: '#EF4444' }}>
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="GTFS Routes"
        subtitle="Manage transit routes from your GTFS feed"
        action={
          <Link to="/settings/routes/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#1B4332' }}>
            <Plus size={16} /> Add Route
          </Link>
        }
      />

      <FilterBar
        searchValue={search}
        onSearchChange={resetPage(setSearch)}
        searchPlaceholder="Search by route long name…"
        filters={[{
          value: typeFilter,
          onChange: resetPage(setTypeFilter),
          placeholder: 'All Types',
          options: ROUTE_TYPES.map(t => ({ value: t, label: t })),
        }]}
      />

      <DataTable columns={columns} data={paginated} title="GTFS Routes" emptyMessage="No routes found." />
      <Pagination
        currentPage={page}
        totalItems={filtered.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="routes"
      />
    </div>
  );
}
