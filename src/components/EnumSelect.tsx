interface Props {
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  placeholder?: string;
  required?: boolean;
  className?: string;
  id?: string;
}

export function EnumSelect({ value, onChange, options, placeholder, required, className, id }: Props) {
  return (
    <select
      id={id}
      value={value}
      onChange={e => onChange(e.target.value)}
      required={required}
      className={`w-full px-3 py-2 rounded-lg text-sm focus:outline-none ${className ?? ''}`}
      style={{ border: '1px solid #E5E7EB', backgroundColor: '#FFFFFF', color: value ? '#1A1A1A' : '#6B7280' }}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(opt => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  );
}
