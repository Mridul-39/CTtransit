import type { ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

interface Props<T extends { id: string }> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  title?: string;
}

export function DataTable<T extends { id: string }>({ columns, data, emptyMessage, title }: Props<T>) {
  return (
    <div className="rounded-3xl overflow-hidden shadow-sm" style={{ backgroundColor: '#FFFFFF', border: '1px solid #E5E7EB' }}>
      {title && (
        <div className="px-6 py-4" style={{ borderBottom: '1px solid #E5E7EB' }}>
          <h2 className="font-semibold" style={{ color: '#1A1A1A' }}>{title}</h2>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr style={{ backgroundColor: '#E8F0E9' }}>
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left text-xs font-semibold ${col.className ?? ''}`}
                  style={{ color: '#1A1A1A' }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-sm" style={{ color: '#6B7280' }}>
                  {emptyMessage ?? 'No items found.'}
                </td>
              </tr>
            ) : (
              data.map((row, i) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-[#F5F6F5]"
                  style={{ borderTop: i > 0 ? '1px solid #E5E7EB' : undefined }}
                >
                  {columns.map(col => (
                    <td key={col.key} className={`px-4 py-3 text-sm ${col.className ?? ''}`} style={{ color: '#1A1A1A' }}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
