import { useState, useRef } from 'react';
import { Upload, Trash2, Download, RefreshCw, Database, MapPin, Route as RouteIcon } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { Pagination } from '../../components/Pagination';
import { ImportStatusBadge } from '../../components/Badges';
import { GTFS_CLEAR_SCOPES } from '../../data/enums';
import type { GtfsImport } from '../../data/types';

const PER_PAGE = 10;

function fmtDateTime(iso: string) {
  return new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
}

export function GtfsData() {
  const { gtfsImports, routes, addGtfsImport, deleteRoute } = useApp();
  const [clearScope, setClearScope] = useState<string>(GTFS_CLEAR_SCOPES[0]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [page, setPage] = useState(1);
  const fileRef = useRef<HTMLInputElement>(null);
  const paginatedImports = gtfsImports.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const latestImport = gtfsImports.find(i => i.routeCount > 0);
  const totalRoutes = latestImport?.routeCount ?? routes.filter(r => !r.deletedAt).length;
  const totalStops = gtfsImports.find(i => i.stopCount > 0)?.stopCount ?? 9602;
  const totalTrips = gtfsImports.find(i => i.tripCount > 0)?.tripCount ?? 0;

  const handleImport = () => {
    if (!selectedFile) { alert('Please select a file first.'); return; }
    const newImport: Omit<GtfsImport, 'id'> = {
      status: 'Processing',
      name: selectedFile.name,
      source: 'File Import',
      importedAt: new Date().toISOString(),
      routeCount: 0, stopCount: 0, tripCount: 0,
    };
    addGtfsImport(newImport);
    setSelectedFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const columns: Column<GtfsImport>[] = [
    { key: 'status', header: 'Status', render: row => <ImportStatusBadge status={row.status} /> },
    { key: 'name', header: 'Name', render: row => <span style={{ color: '#1A1A1A' }}>{row.name}</span> },
    { key: 'source', header: 'Source', render: row => <span style={{ color: '#6B7280' }}>{row.source}</span> },
    { key: 'imported', header: 'Imported', render: row => <span style={{ color: '#6B7280' }}>{fmtDateTime(row.importedAt)}</span> },
    {
      key: 'records',
      header: 'Records',
      render: row => (
        <div className="text-xs space-y-0.5" style={{ color: '#6B7280' }}>
          <div>{row.routeCount} routes</div>
          <div>{row.stopCount} stops</div>
          <div>{row.tripCount} trips</div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: () => (
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: '#6B7280' }} title="Download">
            <Download size={15} />
          </button>
          <button className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: '#6B7280' }} title="Re-run">
            <RefreshCw size={15} />
          </button>
        </div>
      ),
    },
  ];

  const stats = [
    { label: 'Total Routes', value: totalRoutes.toLocaleString(), icon: RouteIcon },
    { label: 'Total Stops', value: totalStops.toLocaleString(), icon: MapPin },
    { label: 'Total Trips', value: totalTrips.toLocaleString(), icon: Database },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader title="GTFS Data Management" subtitle="Import and manage GTFS static and real-time data" />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {stats.map(s => (
          <div key={s.label} className="rounded-3xl p-5 shadow-sm flex items-center gap-4" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: '#EAF3EC' }}>
              <s.icon size={20} style={{ color: '#1B4332' }} />
            </div>
            <div>
              <p className="text-xs" style={{ color: '#6B7280' }}>{s.label}</p>
              <p className="text-2xl font-bold mt-0.5" style={{ color: '#1A1A1A' }}>{s.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold text-base mb-1" style={{ color: '#1A1A1A' }}>Import GTFS Data</h2>
          <p className="text-sm mb-4" style={{ color: '#6B7280' }}>Upload GTFS ZIP files or import from a URL.</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept=".zip"
              onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
              className="text-sm flex-1 min-w-0"
              style={{ color: '#1A1A1A' }}
            />
            <button
              onClick={handleImport}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90 flex-shrink-0"
              style={{ backgroundColor: '#1B4332' }}
            >
              <Upload size={15} /> Import Data
            </button>
          </div>
        </section>

        <section className="rounded-3xl p-6 shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold text-base mb-1" style={{ color: '#1A1A1A' }}>Clear GTFS Data</h2>
          <p className="text-sm mb-4" style={{ color: '#6B7280' }}>Routes are soft-deleted. Stops and Trips scopes are informational only.</p>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <select
              value={clearScope}
              onChange={e => setClearScope(e.target.value)}
              className="px-4 py-2.5 rounded-2xl text-sm focus:outline-none flex-1 min-w-0"
              style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }}
            >
              {GTFS_CLEAR_SCOPES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button
              onClick={() => {
                if (!window.confirm(`Clear GTFS data: ${clearScope}? This cannot be undone.`)) return;
                if (clearScope === 'All (routes, stops, trips)' || clearScope === 'Routes') {
                  routes.filter(r => !r.deletedAt).forEach(r => deleteRoute(r.id));
                }
              }}
              className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold hover:bg-[#FEF2F2] transition-colors flex-shrink-0"
              style={{ border: '1px solid #FCA5A5', color: '#EF4444', backgroundColor: '#FFFFFF' }}
            >
              <Trash2 size={15} /> Clear
            </button>
          </div>
        </section>
      </div>

      <DataTable columns={columns} data={paginatedImports} title="Import History" emptyMessage="No imports yet." />
      <Pagination
        currentPage={page}
        totalItems={gtfsImports.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="imports"
      />
    </div>
  );
}
