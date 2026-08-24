import { useId, useMemo, useState } from 'react';

export interface LineChartProps {
  data: Array<{ label: string; value: number }>;
  height?: number;
  color?: string;
  formatValue?: (v: number) => string;
}

/** Gráfico de linha em SVG puro, com área preenchida, animação de entrada e tooltip. */
export function LineChart({ data, height = 180, color = '#8b5cf6', formatValue = String }: LineChartProps) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const width = 600;
  const padY = 16;

  const { points, max, min } = useMemo(() => {
    const values = data.map((d) => d.value);
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = max - min || 1;
    const step = width / Math.max(1, data.length - 1);
    const points = data.map((d, i) => ({
      x: i * step,
      y: padY + (1 - (d.value - min) / range) * (height - padY * 2),
      ...d,
    }));
    return { points, max, min };
  }, [data, height]);

  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L${points[points.length - 1]?.x ?? 0},${height - padY} L0,${height - padY} Z`;
  const active = hover !== null ? points[hover] : null;

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible" preserveAspectRatio="none" role="img" aria-label="Gráfico de receita ao longo do tempo">
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={width} y1={height * f} y2={height * f} stroke="#23232f" strokeWidth="1" />
        ))}

        <path d={areaPath} fill={`url(#${id}-fill)`} className="anim-fade-in" style={{ animationDelay: '150ms' }} />
        <path
          d={linePath}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          style={{ strokeDasharray: 1, strokeDashoffset: 1, animation: 'drawLine 1.1s cubic-bezier(.16,1,.3,1) forwards' }}
        />

        {points.map((p, i) => (
          <g key={i}>
            <rect x={p.x - width / points.length / 2} y={0} width={width / points.length} height={height} fill="transparent"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
            {hover === i && <line x1={p.x} x2={p.x} y1={0} y2={height} stroke="#3f3f4a" strokeDasharray="3 3" />}
            <circle cx={p.x} cy={p.y} r={hover === i ? 4.5 : 0} fill={color} stroke="#0a0a10" strokeWidth="2" className="transition-all" />
          </g>
        ))}
      </svg>

      {active && (
        <div
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-line bg-panel px-2.5 py-1.5 text-[11px] shadow-pop"
          style={{ left: `${(active.x / width) * 100}%` }}
        >
          <p className="font-bold">{formatValue(active.value)}</p>
          <p className="text-dim">{active.label}</p>
        </div>
      )}

      <div className="mt-1 flex justify-between text-[10px] text-dim">
        <span>{formatValue(min)}</span>
        <span>{formatValue(max)}</span>
      </div>

      <style>{`@keyframes drawLine { to { stroke-dashoffset: 0 } } @media (prefers-reduced-motion: reduce) { path[style] { animation: none !important; stroke-dashoffset: 0 !important; } }`}</style>
    </div>
  );
}
