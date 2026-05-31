interface Props {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export function Pagination({ currentPage, totalItems, itemsPerPage, onPageChange, itemLabel = 'items' }: Props) {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  const pages: (number | '…')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('…');
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('…');
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-between mt-5 px-1">
      <p className="text-sm" style={{ color: '#6B7280' }}>
        Showing {totalItems === 0 ? 0 : start} to {end} of {totalItems} {itemLabel}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-40"
          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }}
        >
          ‹ PREVIOUS
        </button>
        {pages.map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="w-8 text-center text-sm" style={{ color: '#6B7280' }}>…</span>
          ) : (
            <button
              key={p}
              onClick={() => onPageChange(p as number)}
              className="w-8 h-8 rounded-lg text-sm transition-colors"
              style={
                p === currentPage
                  ? { backgroundColor: '#1B4332', color: '#FFFFFF' }
                  : { border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }
              }
            >
              {p}
            </button>
          )
        )}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 rounded-lg text-sm transition-colors disabled:opacity-40"
          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }}
        >
          NEXT ›
        </button>
      </div>
    </div>
  );
}
