import { Search } from 'lucide-react';

interface FilterDef {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
}

interface Props {
  searchValue: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  filters?: FilterDef[];
}

export function FilterBar({ searchValue, onSearchChange, searchPlaceholder, filters }: Props) {
  return (
    <div className="flex gap-3 mb-5 flex-wrap">
      <div className="relative min-w-52">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#6B7280' }} />
        <input
          type="text"
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder ?? 'Search…'}
          className="w-full pl-9 pr-3 py-2 rounded-2xl text-sm focus:outline-none"
          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }}
        />
      </div>
      {filters?.map((f, i) => (
        <select
          key={i}
          value={f.value}
          onChange={e => f.onChange(e.target.value)}
          className="px-3 py-2 rounded-2xl text-sm focus:outline-none"
          style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: '#1A1A1A' }}
        >
          <option value="">{f.placeholder}</option>
          {f.options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      ))}
    </div>
  );
}
