import { useState } from 'react';
import { Plus, Copy, Trash2, Eye, EyeOff, Key } from 'lucide-react';
import { useApp } from '../../store/AppContext';
import { PageHeader } from '../../components/PageHeader';
import { DataTable, type Column } from '../../components/DataTable';
import { Pagination } from '../../components/Pagination';
import { ProtectedBadge } from '../../components/Badges';
import type { ApiKey } from '../../data/types';

const PER_PAGE = 10;

function maskKey(full: string) {
  const prefix = full.startsWith('sk_live_') ? 'sk_live_' : 'sk_';
  return `${prefix}${'•'.repeat(16)}`;
}

export function ApiKeys() {
  const { apiKeys, createApiKey, deleteApiKey } = useApp();
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [newKeyName, setNewKeyName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const paginated = apiKeys.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const toggleReveal = (id: string) =>
    setRevealedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  const copyKey = (key: string, id: string) => {
    navigator.clipboard.writeText(key).then(() => {
      setCopied(id);
      setTimeout(() => setCopied(null), 1800);
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    createApiKey(newKeyName.trim());
    setNewKeyName('');
    setShowCreate(false);
  };

  const columns: Column<ApiKey>[] = [
    { key: 'name', header: 'Name', render: row => (
      <div className="flex items-center gap-2">
        <span className="font-medium" style={{ color: '#1A1A1A' }}>{row.name}</span>
        {row.protected && <ProtectedBadge />}
      </div>
    )},
    {
      key: 'key',
      header: 'API Key',
      render: row => (
        <div className="flex items-center gap-2 font-mono text-xs">
          <span style={{ color: '#1A1A1A' }}>
            {revealedIds.has(row.id) ? row.keyFull : maskKey(row.keyFull)}
          </span>
          <button onClick={() => toggleReveal(row.id)} className="p-1 rounded hover:bg-[#F5F6F5]" style={{ color: '#6B7280' }}>
            {revealedIds.has(row.id) ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
        </div>
      ),
    },
    { key: 'created', header: 'Created', render: row => <span style={{ color: '#6B7280' }}>{row.createdAt}</span> },
    { key: 'lastUsed', header: 'Last used', render: row => <span style={{ color: '#6B7280' }}>{row.lastUsed ?? '—'}</span> },
    { key: 'status', header: 'Status', render: row => (
      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: '#DCFCE7', color: '#15803D' }}>
        {row.status}
      </span>
    )},
    {
      key: 'actions',
      header: 'Actions',
      render: row => (
        <div className="flex items-center gap-1">
          <button onClick={() => copyKey(row.keyFull, row.id)}
            className="p-1.5 rounded-lg hover:bg-[#F5F6F5] transition-colors" style={{ color: copied === row.id ? '#16A34A' : '#6B7280' }}
            title="Copy API key">
            <Copy size={14} />
          </button>
          {!row.protected && (
            <button onClick={() => {
              if (window.confirm(`Delete API key "${row.name}"? This cannot be undone.`)) deleteApiKey(row.id);
            }}
              className="p-1.5 rounded-lg hover:bg-[#FEF2F2] transition-colors" style={{ color: '#EF4444' }}>
              <Trash2 size={14} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="API Keys"
        subtitle="Manage API keys for accessing the CTtransit Alerts API."
        action={
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90"
            style={{ backgroundColor: '#1B4332' }}>
            <Plus size={16} /> Create API Key
          </button>
        }
      />

      {showCreate && (
        <section className="rounded-3xl p-6 shadow-sm mb-5" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold text-base mb-3" style={{ color: '#1A1A1A' }}>New API Key</h2>
          <form onSubmit={handleCreate} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={newKeyName}
              onChange={e => setNewKeyName(e.target.value)}
              placeholder="Key name (e.g., Production, Dev)"
              className="flex-1 px-4 py-2.5 rounded-2xl text-sm focus:outline-none"
              style={{ border: '1px solid #E5E7EB', color: '#1A1A1A' }}
            />
            <button type="submit" className="px-5 py-2.5 rounded-2xl text-sm font-semibold text-white hover:opacity-90" style={{ backgroundColor: '#1B4332' }}>
              Create
            </button>
            <button type="button" onClick={() => setShowCreate(false)}
              className="px-5 py-2.5 rounded-2xl text-sm font-medium" style={{ border: '1px solid #E5E7EB', color: '#6B7280' }}>
              Cancel
            </button>
          </form>
        </section>
      )}

      <DataTable columns={columns} data={paginated} title="Your API Keys" emptyMessage="No API keys yet." />
      <Pagination
        currentPage={page}
        totalItems={apiKeys.length}
        itemsPerPage={PER_PAGE}
        onPageChange={setPage}
        itemLabel="API keys"
      />

      <div className="mt-5 rounded-3xl p-5 flex gap-3" style={{ backgroundColor: '#EAF3EC', border: '1px solid #BBF7D0' }}>
        <Key size={18} className="flex-shrink-0 mt-0.5" style={{ color: '#166534' }} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium mb-2" style={{ color: '#166534' }}>Use your API key in the Authorization header:</p>
          <code className="block text-xs px-3 py-2 rounded-xl font-mono mb-2 overflow-x-auto" style={{ backgroundColor: '#FFFFFF', color: '#1A1A1A', border: '1px solid #BBF7D0' }}>
            Authorization: ApiKey YOUR_API_KEY
          </code>
          <a href="#" className="text-sm underline" style={{ color: '#1B4332' }}>Learn more in our API documentation</a>
        </div>
      </div>

      <p className="mt-8 text-center text-xs" style={{ color: '#9CA3AF' }}>Powered by Exemplifi Transit</p>
    </div>
  );
}
