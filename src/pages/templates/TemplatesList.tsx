import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { Pagination } from '../../components/Pagination';
import { SeverityBadge } from '../../components/Badges';
import type { Template } from '../../data/types';

const PER_PAGE = 10;

export function TemplatesList() {
  const { templates, deleteTemplate } = useApp();
  const [page, setPage] = useState(1);
  const visible = templates.filter(t => !t.deletedAt);
  const paginated = visible.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const columns: Column<Template>[] = [
    {
      key: 'name',
      header: 'Name',
      render: row => (
        <div>
          <span className="font-medium" style={{ color: '#1A1A1A' }}>{row.name}</span>
          {!row.active && <span className="ml-2 text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#F3F4F6', color: '#9CA3AF' }}>Inactive</span>}
        </div>
      ),
    },
    {
      key: 'alertTitle',
      header: 'Alert Title',
      render: row => <span style={{ color: '#1A1A1A' }}>{row.alertTitle}</span>,
    },
    {
      key: 'severity',
      header: 'Severity',
      render: row => <SeverityBadge severity={row.severityLevel} />,
    },
    {
      key: 'cause',
      header: 'Cause',
      render: row => <span className="text-xs" style={{ color: '#6B7280' }}>{row.cause}</span>,
    },
    {
      key: 'effect',
      header: 'Effect',
      render: row => <span className="text-xs" style={{ color: '#6B7280' }}>{row.effect}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: row => (
        <div className="flex items-center gap-1">
          <Link to={`/templates/${row.id}/edit`}
            className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: '#6B7280' }}>
            <Pencil size={15} />
          </Link>
          <button onClick={() => {
            if (window.confirm(`Delete template "${row.name}"?`)) deleteTemplate(row.id);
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
        title="Alert Templates"
        subtitle="Create reusable templates for common alert scenarios"
        action={
          <Link to="/templates/new"
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#1B4332' }}>
            <Plus size={16} /> Create Template
          </Link>
        }
      />
      <DataTable columns={columns} data={paginated} title="Templates" emptyMessage="No templates yet." />
      <Pagination
        currentPage={page}
        totalItems={visible.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="templates"
      />
    </div>
  );
}
