export function BarSpark({ data, color = '#8b5cf6', height = 56 }: { data: number[]; color?: string; height?: number }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-[3px]" style={{ height }} aria-hidden="true">
      {data.map((v, i) => (
        <div
          key={i}
          className="w-1.5 rounded-full opacity-90 transition-all duration-500"
          style={{ height: `${Math.max(6, (v / max) * 100)}%`, background: color, transitionDelay: `${i * 12}ms` }}
        />
      ))}
    </div>
  );
}
