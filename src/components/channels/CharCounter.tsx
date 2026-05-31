interface Props {
  value: string;
  max: number;
}

export function CharCounter({ value, max }: Props) {
  const len = value.length;
  const over = len > max;
  return (
    <span className="text-xs font-mono" style={{ color: over ? '#EF4444' : len > max * 0.9 ? '#D97706' : '#9CA3AF' }}>
      {len} / {max}
    </span>
  );
}
