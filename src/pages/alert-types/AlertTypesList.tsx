import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { Pagination } from '../../components/Pagination';
import type { AlertType } from '../../data/types';

const PER_PAGE = 10;

export function AlertTypesList() {
  const { alertTypes, deleteAlertType } = useApp();
  const [page, setPage] = useState(1);
  const visible = alertTypes.filter(t => !t.deletedAt);
  const paginated = visible.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const columns: Column<AlertType>[] = [
    {
      key: 'preview',
      header: 'Preview',
      render: row => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: row.bgColor, color: row.textColor }}>
          {row.name}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: row => <span className="font-medium" style={{ color: '#1A1A1A' }}>{row.name}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      render: row => <span style={{ color: '#6B7280' }}>{row.description}</span>,
    },
    {
      key: 'colors',
      header: 'Colors',
      render: row => (
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: row.bgColor, borderColor: '#E5E7EB' }} title={`BG: ${row.bgColor}`} />
          <span className="w-5 h-5 rounded-full border" style={{ backgroundColor: row.textColor, borderColor: '#E5E7EB' }} title={`Text: ${row.textColor}`} />
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: row => (
        <div className="flex items-center gap-1">
          <Link to={`/alert-types/${row.id}/edit`}
            className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: '#6B7280' }}>
            <Pencil size={15} />
          </Link>
          <button onClick={() => {
            if (window.confirm(`Delete "${row.name}"?`)) deleteAlertType(row.id);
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
        title="Alert Types"
        subtitle="Configure custom alert types with color coding"
        action={
          <Link to="/alert-types/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#1B4332' }}>
            <Plus size={16} /> Create Alert Type
          </Link>
        }
      />
      <DataTable columns={columns} data={paginated} title="Alert Types" emptyMessage="No alert types yet." />
      <Pagination
        currentPage={page}
        totalItems={visible.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="alert types"
      />
    </div>
  );
}
